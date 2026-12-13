import "server-only";

import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";
import { ORDER_KINDS, STATIONS, estimate, type MarketingOrder, type OrderKind, type OrderStatus, type StationId } from "@/lib/marketing-studio";

const COLLECTION = "marketingPedidos";
const STATION_IDS = new Set<string>(STATIONS.map((s) => s.id));
const KINDS = new Set<string>(ORDER_KINDS);

export function cleanText(value: unknown, max: number) {
  return typeof value === "string" ? value.replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max) : "";
}

const iso = (value: unknown) => (value instanceof Timestamp ? value.toDate().toISOString() : typeof value === "string" ? value : null);

function toOrder(id: string, raw: FirebaseFirestore.DocumentData): MarketingOrder {
  return {
    id,
    title: cleanText(raw.title, 140),
    detail: cleanText(raw.detail, 1200),
    station: STATION_IDS.has(raw.station) ? raw.station : "direcao",
    kind: KINDS.has(raw.kind) ? raw.kind : "consulta",
    source: raw.source === "radio" ? "radio" : "tela",
    status: (["aguardando_aprovacao", "na_fila", "recusado", "em_execucao", "concluido"] as const).includes(raw.status) ? raw.status : "aguardando_aprovacao",
    costUsd: typeof raw.costUsd === "number" ? raw.costUsd : 0,
    minutes: typeof raw.minutes === "number" ? raw.minutes : 0,
    createdAt: iso(raw.createdAt),
    createdBy: cleanText(raw.createdByName, 80),
    history: Array.isArray(raw.history)
      ? raw.history.slice(-20).map((h: Record<string, unknown>) => ({ at: iso(h.at) ?? "", by: cleanText(h.by, 80), action: cleanText(h.action, 60), note: cleanText(h.note, 300) || undefined }))
      : [],
  };
}

export async function listMarketingOrders(limit = 40): Promise<MarketingOrder[]> {
  const snapshot = await getFirebaseAdminDb().collection(COLLECTION).orderBy("createdAt", "desc").limit(limit).get();
  return snapshot.docs.map((doc) => toOrder(doc.id, doc.data()));
}

export type NewOrderInput = { title: unknown; detail: unknown; station: unknown; kind: unknown; source: "tela" | "radio" };

/** Cria um pedido. Campos por allowlist; custo e tempo calculados no servidor, nunca vindos do cliente. */
export async function createMarketingOrder(input: NewOrderInput, actor: { uid: string; name: string }) {
  const title = cleanText(input.title, 140);
  const detail = cleanText(input.detail, 1200);
  const station = typeof input.station === "string" && STATION_IDS.has(input.station) ? (input.station as StationId) : null;
  const kind = typeof input.kind === "string" && KINDS.has(input.kind) ? (input.kind as OrderKind) : null;
  if (title.length < 3 || !station || !kind) return { error: "Pedido incompleto: informe o título, a bancada e o tipo." } as const;
  const { minutes, costUsd } = estimate(kind, station);
  const now = Timestamp.now();
  const ref = await getFirebaseAdminDb().collection(COLLECTION).add({
    title, detail, station, kind, source: input.source,
    status: "aguardando_aprovacao" satisfies OrderStatus,
    costUsd, minutes,
    createdAt: FieldValue.serverTimestamp(),
    createdByUid: actor.uid, createdByName: actor.name,
    history: [{ at: now, by: actor.name, action: input.source === "radio" ? "Pedido pelo rádio" : "Pedido criado" }],
  });
  return { id: ref.id, minutes, costUsd } as const;
}

/** Aprova ou recusa um pedido que está aguardando. Registra quem, quando, motivo e a mudança de status. */
export async function decideMarketingOrder(id: string, decision: "aprovar" | "recusar", note: string, actor: { uid: string; name: string }) {
  const ref = getFirebaseAdminDb().collection(COLLECTION).doc(id);
  return getFirebaseAdminDb().runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) return { error: "Pedido não encontrado." } as const;
    const current = doc.data()?.status;
    if (current !== "aguardando_aprovacao") return { error: "Este pedido já foi decidido." } as const;
    const next: OrderStatus = decision === "aprovar" ? "na_fila" : "recusado";
    tx.update(ref, {
      status: next,
      decidedAt: FieldValue.serverTimestamp(),
      decidedByUid: actor.uid,
      history: FieldValue.arrayUnion({ at: Timestamp.now(), by: actor.name, action: decision === "aprovar" ? "Aprovado" : "Recusado", note: note || "", from: current, to: next }),
    });
    return { status: next } as const;
  });
}
