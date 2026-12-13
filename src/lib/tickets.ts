import "server-only";

import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";
import { cleanText } from "@/lib/marketing-orders";
import type { Ticket, TicketMessage, TicketStatus } from "@/lib/tickets-types";

/*
 * Chamados: o cliente abre e responde só os da própria empresa (tenantId vem da sessão, nunca do navegador).
 * A equipe da Orquestra vê todos. Coleção lida e gravada só pelo servidor.
 */
const COLLECTION = "chamados";
const MAX_MESSAGES = 50;
const STATUSES: TicketStatus[] = ["aberto", "respondido", "resolvido"];
const iso = (value: unknown) => (value instanceof Timestamp ? value.toDate().toISOString() : null);
type Actor = { uid: string; name: string };

function toTicket(id: string, raw: FirebaseFirestore.DocumentData): Ticket {
  return {
    id,
    tenantId: typeof raw.tenantId === "string" ? raw.tenantId : "",
    companyName: cleanText(raw.companyName, 120),
    subject: cleanText(raw.subject, 140),
    status: STATUSES.includes(raw.status) ? raw.status : "aberto",
    lastFrom: raw.lastFrom === "equipe" ? "equipe" : "cliente",
    createdAt: iso(raw.createdAt),
    updatedAt: iso(raw.updatedAt),
    createdBy: cleanText(raw.createdByName, 80),
    messages: Array.isArray(raw.messages)
      ? raw.messages.slice(-MAX_MESSAGES).map((m: Record<string, unknown>): TicketMessage => ({ at: iso(m.at) ?? "", from: m.from === "equipe" ? "equipe" : "cliente", by: cleanText(m.by, 80), text: cleanText(m.text, 2000) }))
      : [],
  };
}

const byUpdated = (a: Ticket, b: Ticket) => (b.updatedAt ?? "").localeCompare(a.updatedAt ?? "");

export async function listTenantTickets(tenantId: string): Promise<Ticket[]> {
  const snapshot = await getFirebaseAdminDb().collection(COLLECTION).where("tenantId", "==", tenantId).limit(50).get();
  return snapshot.docs.map((doc) => toTicket(doc.id, doc.data())).sort(byUpdated);
}

export async function listAllTickets(limit = 80): Promise<Ticket[]> {
  const snapshot = await getFirebaseAdminDb().collection(COLLECTION).orderBy("updatedAt", "desc").limit(limit).get();
  return snapshot.docs.map((doc) => toTicket(doc.id, doc.data()));
}

export async function createTicket(tenantId: string, subjectRaw: unknown, textRaw: unknown, actor: Actor) {
  const subject = cleanText(subjectRaw, 140);
  const text = cleanText(textRaw, 2000);
  if (subject.length < 3 || text.length < 3) return { error: "Informe o assunto e descreva o que aconteceu." } as const;
  const db = getFirebaseAdminDb();
  const company = await db.collection("companies").doc(tenantId).get();
  if (!company.exists) return { error: "Empresa não encontrada." } as const;
  const data = company.data() ?? {};
  const now = Timestamp.now();
  const ref = await db.collection(COLLECTION).add({
    tenantId, companyName: cleanText(data.tradeName || data.legalName, 120), subject, status: "aberto", lastFrom: "cliente",
    createdAt: now, updatedAt: now, createdByUid: actor.uid, createdByName: actor.name,
    messages: [{ at: now, from: "cliente", by: actor.name, text }],
  });
  return { id: ref.id } as const;
}

/**
 * Nova mensagem. Para o cliente, `tenantId` é o da sessão e precisa ser igual ao do chamado (evita IDOR).
 * Para a equipe, `tenantId` é null. A equipe também pode mudar o status.
 */
export async function replyTicket(id: string, input: { text: unknown; status?: unknown }, actor: Actor, scope: { from: "cliente"; tenantId: string } | { from: "equipe" }) {
  const text = cleanText(input.text, 2000);
  const wanted = scope.from === "equipe" && typeof input.status === "string" && STATUSES.includes(input.status as TicketStatus) ? (input.status as TicketStatus) : null;
  if (text.length < 2 && !wanted) return { error: "Escreva a mensagem.", status: 400 } as const;
  const db = getFirebaseAdminDb();
  const ref = db.collection(COLLECTION).doc(id);
  return db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) return { error: "Chamado não encontrado.", status: 404 } as const;
    const ticket = toTicket(doc.id, doc.data() ?? {});
    if (scope.from === "cliente" && ticket.tenantId !== scope.tenantId) return { error: "Chamado não encontrado.", status: 404 } as const;
    if (ticket.messages.length >= MAX_MESSAGES && text.length >= 2) return { error: "Este chamado atingiu o limite de mensagens. Abra um novo.", status: 409 } as const;
    const now = Timestamp.now();
    const status: TicketStatus = wanted ?? (scope.from === "equipe" ? "respondido" : "aberto");
    tx.update(ref, {
      status, updatedAt: now,
      ...(text.length >= 2 ? { lastFrom: scope.from, messages: FieldValue.arrayUnion({ at: now, from: scope.from, by: actor.name, text }) } : {}),
    });
    return { ok: true } as const;
  });
}
