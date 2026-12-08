import "server-only";

import { getFirebaseAdminDb } from "@/lib/firebase-admin";

export type AgentLiveState = {
  agent: string;
  task: string;
  status: "ok" | "atencao" | "erro";
  summary: string;
  items: Array<{ label: string; detail: string; tone: "ok" | "atencao" | "alerta" }>;
  finishedAt: string | null;
  durationMs: number;
  trigger: string;
};

/** Último resultado real de cada agente (coleção agentState, gravada só pelo servidor). */
export async function getAgentStates(): Promise<Record<string, AgentLiveState>> {
  try {
    const snapshot = await getFirebaseAdminDb().collection("agentState").limit(50).get();
    const states: Record<string, AgentLiveState> = {};
    for (const doc of snapshot.docs) {
      const raw = doc.data();
      const finished = raw.finishedAt && typeof raw.finishedAt.toDate === "function" ? raw.finishedAt.toDate().toISOString() : null;
      states[doc.id] = {
        agent: doc.id,
        task: typeof raw.task === "string" ? raw.task : "",
        status: raw.status === "erro" || raw.status === "atencao" ? raw.status : "ok",
        summary: typeof raw.summary === "string" ? raw.summary : "",
        items: Array.isArray(raw.items) ? raw.items.slice(0, 15) : [],
        finishedAt: finished,
        durationMs: typeof raw.durationMs === "number" ? raw.durationMs : 0,
        trigger: typeof raw.trigger === "string" ? raw.trigger : "",
      };
    }
    return states;
  } catch {
    return {};
  }
}
