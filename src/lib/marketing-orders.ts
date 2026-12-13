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
    progress: typeof raw.progress === "number" ? Math.max(0, Math.min(100, Math.round(raw.progress))) : 0,
    deliverableUrl: typeof raw.deliverableUrl === "string" && raw.deliverableUrl.startsWith("https://") ? raw.deliverableUrl : null,
    publish: {
      status: (["processando", "publicado", "erro"] as const).includes(raw.publish?.status) ? raw.publish.status : "nao_publicado",
      mediaId: typeof raw.publish?.mediaId === "string" ? raw.publish.mediaId : null,
      at: iso(raw.publish?.at),
      error: cleanText(raw.publish?.error, 200) || null,
    },
  };
}

export async function getMarketingOrder(id: string) {
  const doc = await getFirebaseAdminDb().collection(COLLECTION).doc(id).get();
  return doc.exists ? toOrder(doc.id, doc.data() ?? {}) : null;
}

export async function listQueuedMarketingOrders(): Promise<MarketingOrder[]> {
  const snapshot = await getFirebaseAdminDb().collection(COLLECTION).where("status", "in", ["na_fila", "em_execucao"]).limit(20).get();
  return snapshot.docs.map((doc) => toOrder(doc.id, doc.data()));
}

/** Link de entrega aceito: https, sem credenciais embutidas. */
export function safeDeliverableUrl(value: unknown) {
  if (typeof value !== "string" || value.length > 600) return null;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url.toString() : null;
  } catch {
    return null;
  }
}

/**
 * Fase 2: a sessão de produção informa o andamento. Transições: na_fila → em_execucao → concluido.
 * Concluir exige o link da entrega. Nunca muda pedido aguardando aprovação ou recusado.
 */
export async function reportMarketingProgress(id: string, input: { status: unknown; progress: unknown; note: unknown; deliverableUrl: unknown }) {
  const status = input.status === "em_execucao" || input.status === "concluido" ? input.status : null;
  if (!status) return { error: "Status inválido (use em_execucao ou concluido).", code: 400 } as const;
  const deliverableUrl = input.deliverableUrl == null || input.deliverableUrl === "" ? null : safeDeliverableUrl(input.deliverableUrl);
  if (input.deliverableUrl && !deliverableUrl) return { error: "Link de entrega inválido (precisa ser https).", code: 400 } as const;
  if (status === "concluido" && !deliverableUrl) return { error: "Para concluir, envie o link da entrega.", code: 400 } as const;
  const progress = status === "concluido" ? 100 : typeof input.progress === "number" && Number.isFinite(input.progress) ? Math.max(0, Math.min(99, Math.round(input.progress))) : null;
  const note = cleanText(input.note, 300);
  const db = getFirebaseAdminDb();
  const ref = db.collection(COLLECTION).doc(id);
  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) return { error: "Pedido não encontrado.", code: 404 } as const;
    const current = doc.data()?.status as OrderStatus;
    const allowed = current === "na_fila" ? status === "em_execucao" : current === "em_execucao";
    if (!allowed) return { error: `Pedido está "${current}" e não aceita "${status}".`, code: 409 } as const;
    const changed = current !== status;
    tx.update(ref, {
      status,
      ...(progress !== null ? { progress } : {}),
      ...(deliverableUrl ? { deliverableUrl } : {}),
      updatedAt: FieldValue.serverTimestamp(),
      ...(changed || note ? { history: FieldValue.arrayUnion({ at: Timestamp.now(), by: "Sessão de produção", action: changed ? (status === "concluido" ? "Concluído" : "Execução iniciada") : "Andamento", note, from: current, to: status }) } : {}),
    });
    return { status } as const;
  });
}

/** Fase 3: marca o início da publicação (impede dois cliques publicarem duas vezes). */
export async function claimMarketingPublish(id: string, actor: { uid: string; name: string }) {
  const db = getFirebaseAdminDb();
  const ref = db.collection(COLLECTION).doc(id);
  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) return { error: "Pedido não encontrado." } as const;
    const order = toOrder(doc.id, doc.data() ?? {});
    if (order.status !== "concluido" || !order.deliverableUrl) return { error: "Só dá para publicar pedido concluído e com entrega." } as const;
    if (order.publish.status === "publicado") return { error: "Este pedido já foi publicado." } as const;
    const creationId = typeof doc.data()?.publish?.creationId === "string" ? (doc.data()?.publish?.creationId as string) : null;
    const lockedAt = doc.data()?.publish?.lockedAt;
    if (lockedAt instanceof Timestamp && Date.now() - lockedAt.toMillis() < 90_000) return { error: "Publicação em andamento. Aguarde um minuto." } as const;
    tx.update(ref, { "publish.status": "processando", "publish.lockedAt": Timestamp.now(), "publish.byUid": actor.uid, "publish.error": null });
    return { order, creationId } as const;
  });
}

export async function finishMarketingPublish(id: string, result: { creationId: string | null; mediaId?: string; error?: string; pending?: boolean }, actor: { name: string }) {
  const ref = getFirebaseAdminDb().collection(COLLECTION).doc(id);
  const status = result.mediaId ? "publicado" : result.pending ? "processando" : "erro";
  await ref.update({
    "publish.status": status,
    "publish.creationId": result.creationId,
    "publish.lockedAt": null,
    "publish.error": result.error ? cleanText(result.error, 200) : null,
    ...(result.mediaId ? { "publish.mediaId": result.mediaId, "publish.at": Timestamp.now() } : {}),
    history: FieldValue.arrayUnion({ at: Timestamp.now(), by: actor.name, action: status === "publicado" ? "Publicado no Instagram" : status === "processando" ? "Instagram processando o vídeo" : "Falha ao publicar", note: result.error ? cleanText(result.error, 200) : "" }),
  });
  return status;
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
