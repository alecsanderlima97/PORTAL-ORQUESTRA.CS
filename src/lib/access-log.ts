import "server-only";

import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";

/**
 * Registro de entradas no Portal (coleção accessEvents, gravada e lida só pelo servidor).
 * Falhar aqui nunca impede o login.
 */
export type AccessOutcome = "entrou" | "negado";
export type AccessEvent = {
  id: string;
  email: string;
  outcome: AccessOutcome;
  reason: string;
  role: string | null;
  destination: string | null;
  userAgent: string;
  createdAt: string | null;
};

export async function recordAccessEvent(input: {
  email: string | null | undefined;
  uid: string;
  outcome: AccessOutcome;
  reason: string;
  role?: string | null;
  destination?: string | null;
  userAgent?: string | null;
}) {
  try {
    await getFirebaseAdminDb().collection("accessEvents").add({
      system: "portal",
      email: (input.email ?? "").toLowerCase().slice(0, 200),
      uid: input.uid,
      outcome: input.outcome,
      reason: input.reason.slice(0, 120),
      role: input.role ?? null,
      destination: input.destination ?? null,
      userAgent: (input.userAgent ?? "").slice(0, 200),
      createdAt: FieldValue.serverTimestamp(),
    });
  } catch {
    console.error("access-log", "não foi possível registrar o acesso");
  }
}

export async function getRecentAccessEvents(days = 7, limit = 300): Promise<AccessEvent[]> {
  try {
    const since = Timestamp.fromMillis(Date.now() - days * 86_400_000);
    const snapshot = await getFirebaseAdminDb().collection("accessEvents")
      .where("createdAt", ">=", since)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .get();
    return snapshot.docs.map((doc) => {
      const raw = doc.data();
      return {
        id: doc.id,
        email: typeof raw.email === "string" ? raw.email : "",
        outcome: raw.outcome === "negado" ? "negado" : "entrou",
        reason: typeof raw.reason === "string" ? raw.reason : "",
        role: typeof raw.role === "string" ? raw.role : null,
        destination: typeof raw.destination === "string" ? raw.destination : null,
        userAgent: typeof raw.userAgent === "string" ? raw.userAgent : "",
        createdAt: raw.createdAt && typeof raw.createdAt.toDate === "function" ? raw.createdAt.toDate().toISOString() : null,
      } satisfies AccessEvent;
    });
  } catch {
    return [];
  }
}
