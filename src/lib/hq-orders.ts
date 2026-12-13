import "server-only";

import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";
import { FLOOR_IDS, HQ_NEXT, HQ_STATUS_LABEL, floorById, type FloorId, type HqOrder, type HqOrderStatus } from "@/lib/hq-floors";
import { cleanText } from "@/lib/marketing-orders";

const COLLECTION = "sedePedidos";
const STATUSES = Object.keys(HQ_STATUS_LABEL) as HqOrderStatus[];
const iso = (value: unknown) => (value instanceof Timestamp ? value.toDate().toISOString() : typeof value === "string" ? value : null);

function toOrder(id: string, raw: FirebaseFirestore.DocumentData): HqOrder {
  return {
    id,
    floor: (FLOOR_IDS as string[]).includes(raw.floor) ? raw.floor : "recepcao",
    agent: cleanText(raw.agent, 40),
    title: cleanText(raw.title, 140),
    detail: cleanText(raw.detail, 1200),
    status: STATUSES.includes(raw.status) ? raw.status : "aberto",
    source: raw.source === "radio" ? "radio" : "tela",
    createdAt: iso(raw.createdAt),
    createdBy: cleanText(raw.createdByName, 80),
    history: Array.isArray(raw.history)
      ? raw.history.slice(-20).map((h: Record<string, unknown>) => ({ at: iso(h.at) ?? "", by: cleanText(h.by, 80), action: cleanText(h.action, 60), note: cleanText(h.note, 300) || undefined }))
      : [],
  };
}

export async function listHqOrders(limit = 60): Promise<HqOrder[]> {
  const snapshot = await getFirebaseAdminDb().collection(COLLECTION).orderBy("createdAt", "desc").limit(limit).get();
  return snapshot.docs.map((doc) => toOrder(doc.id, doc.data()));
}

/** Cria um pedido para um andar. Campos por allowlist; o agente precisa pertencer ao andar. */
export async function createHqOrder(input: { floor: unknown; agent: unknown; title: unknown; detail: unknown; source: "tela" | "radio" }, actor: { uid: string; name: string }) {
  const floor = typeof input.floor === "string" ? floorById(input.floor) : null;
  const title = cleanText(input.title, 140);
  const detail = cleanText(input.detail, 1200);
  if (!floor || title.length < 3) return { error: "Pedido incompleto: informe o andar e o título." } as const;
  const agentName = cleanText(input.agent, 40);
  const agent = floor.agents.find((a) => a.name === agentName) ?? floor.agents[0];
  const ref = await getFirebaseAdminDb().collection(COLLECTION).add({
    floor: floor.id satisfies FloorId, agent: agent.name, title, detail, source: input.source,
    status: "aberto" satisfies HqOrderStatus,
    createdAt: FieldValue.serverTimestamp(), createdByUid: actor.uid, createdByName: actor.name,
    history: [{ at: Timestamp.now(), by: actor.name, action: input.source === "radio" ? "Pedido pelo rádio" : "Pedido criado" }],
  });
  return { id: ref.id, floor, agent } as const;
}

/** Muda o status seguindo HQ_NEXT, numa transação. */
export async function updateHqOrder(id: string, next: unknown, note: unknown, actor: { uid: string; name: string }) {
  if (typeof next !== "string" || !STATUSES.includes(next as HqOrderStatus)) return { error: "Status inválido.", status: 400 } as const;
  const db = getFirebaseAdminDb();
  const ref = db.collection(COLLECTION).doc(id);
  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) return { error: "Pedido não encontrado.", status: 404 } as const;
    const current = toOrder(doc.id, doc.data() ?? {});
    if (!HQ_NEXT[current.status].includes(next as HqOrderStatus)) return { error: `Este pedido já está ${HQ_STATUS_LABEL[current.status].toLowerCase()}.`, status: 409 } as const;
    const text = cleanText(note, 300);
    tx.update(ref, {
      status: next, updatedAt: FieldValue.serverTimestamp(), updatedByUid: actor.uid,
      history: FieldValue.arrayUnion({ at: Timestamp.now(), by: actor.name, action: HQ_STATUS_LABEL[next as HqOrderStatus], from: current.status, ...(text ? { note: text } : {}) }),
    });
    return { ok: true } as const;
  });
}
