import "server-only";

import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getRecentAccessEvents } from "@/lib/access-log";
import { buildSystemAccess } from "@/lib/access-report";
import { getControlSnapshot } from "@/lib/control-center";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";
import { deployedProjects } from "@/lib/portal-data";
import type { ControlSnapshot } from "@/lib/platform-types";

/**
 * Rotinas reais dos agentes da sede. Só leem dados e registram o resultado:
 * nenhuma rotina envia mensagem, cobra ou bloqueia acesso.
 */
export type AgentRunStatus = "ok" | "atencao" | "erro";
export type AgentRunItem = { label: string; detail: string; tone: "ok" | "atencao" | "alerta" };
export type AgentRunResult = { agent: string; task: string; status: AgentRunStatus; summary: string; items: AgentRunItem[] };

const DAY = 86_400_000;
const money = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const todayKey = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const daysFrom = (date: string) => Math.round((Date.parse(`${date.slice(0, 10)}T00:00:00Z`) - Date.parse(`${todayKey()}T00:00:00Z`)) / DAY);
const companyName = (snapshot: ControlSnapshot, tenantId: string | null) => {
  const company = snapshot.companies.find((item) => item.id === tenantId);
  return company ? company.tradeName || company.legalName : "Cliente não vinculado";
};

/** Ivo: abre cada sistema publicado e mede o tempo de resposta. */
async function ivoMonitor(): Promise<AgentRunResult> {
  const targets = deployedProjects.filter((project) => project.url && project.status === "publicado");
  const checks = await Promise.all(targets.map(async (project) => {
    const started = Date.now();
    try {
      const response = await fetch(project.url as string, { method: "GET", redirect: "follow", cache: "no-store", signal: AbortSignal.timeout(8000) });
      return { name: project.name, ok: response.status < 500, status: response.status, ms: Date.now() - started };
    } catch {
      return { name: project.name, ok: false, status: 0, ms: Date.now() - started };
    }
  }));
  const down = checks.filter((check) => !check.ok);
  const slow = checks.filter((check) => check.ok && check.ms > 3000);
  return {
    agent: "Ivo",
    task: "Abrir cada sistema e medir o tempo de resposta",
    status: down.length ? "erro" : slow.length ? "atencao" : "ok",
    summary: down.length ? `${down.length} sistema(s) fora do ar` : slow.length ? `${slow.length} sistema(s) lento(s)` : `${checks.length} sistemas no ar`,
    items: checks
      .sort((a, b) => Number(a.ok) - Number(b.ok) || b.ms - a.ms)
      .map((check) => ({
        label: check.name,
        detail: check.ok ? `${check.ms} ms` : check.status ? `respondeu ${check.status}` : "não respondeu",
        tone: !check.ok ? "alerta" : check.ms > 3000 ? "atencao" : "ok",
      })),
  };
}

/** Kai: confere se cada sistema conectado sincronizou com o Portal. */
function kaiSync(snapshot: ControlSnapshot): AgentRunResult {
  const connected = snapshot.services.filter((service) => service.sourceSystem);
  const now = Date.now();
  const problems = connected
    .map((service) => {
      const last = service.lastSyncAt ? Date.parse(service.lastSyncAt) : NaN;
      const stale = !Number.isFinite(last) || now - last > 2 * DAY;
      const failing = service.connectorStatus === "com_falha";
      return { service, stale, failing, last };
    })
    .filter((row) => row.stale || row.failing);
  return {
    agent: "Kai",
    task: "Conferir a sincronização de cada sistema com o Portal",
    status: problems.some((row) => row.failing) ? "erro" : problems.length ? "atencao" : "ok",
    summary: problems.length ? `${problems.length} de ${connected.length} sem sincronizar` : `${connected.length} sistema(s) sincronizado(s)`,
    items: problems.slice(0, 12).map((row) => ({
      label: `${row.service.name} · ${companyName(snapshot, row.service.tenantId)}`,
      detail: row.failing ? "conector com falha" : Number.isFinite(row.last) ? `sem sincronizar há ${Math.floor((now - row.last) / DAY)} dia(s)` : "nunca sincronizou",
      tone: row.failing ? "alerta" : "atencao",
    })),
  };
}

/** Clara: lista as mensalidades que vencem nos próximos 5 dias (rascunho de aviso, nada é enviado). */
function claraDue(snapshot: ControlSnapshot): AgentRunResult {
  const due = snapshot.services
    .filter((service) => service.nextDueDate && (service.monthlyFee ?? 0) > 0)
    .map((service) => ({ service, days: daysFrom(service.nextDueDate as string) }))
    .filter((row) => row.days >= 0 && row.days <= 5)
    .sort((a, b) => a.days - b.days);
  const total = due.reduce((sum, row) => sum + (row.service.monthlyFee ?? 0), 0);
  return {
    agent: "Clara",
    task: "Separar as mensalidades que vencem em até 5 dias",
    status: due.length ? "atencao" : "ok",
    summary: due.length ? `${due.length} aviso(s) a preparar · ${money(total)}` : "Nenhum vencimento nos próximos 5 dias",
    items: due.slice(0, 12).map((row) => ({
      label: companyName(snapshot, row.service.tenantId),
      detail: `${row.service.name} · ${money(row.service.monthlyFee ?? 0)} · ${row.days === 0 ? "vence hoje" : `vence em ${row.days} dia(s)`}`,
      tone: row.days <= 1 ? "atencao" : "ok",
    })),
  };
}

/** Bento: lista cobranças em atraso e serviços bloqueados. */
function bentoOverdue(snapshot: ControlSnapshot): AgentRunResult {
  const late = snapshot.charges.filter((charge) =>
    ["vencida", "em_tolerancia", "bloqueada", "falha_pagamento"].includes(charge.status)
    || (["aberta", "pendente", "agendada"].includes(charge.status) && charge.dueDate && daysFrom(charge.dueDate) < 0));
  const blocked = snapshot.services.filter((service) => service.accessStatus === "bloqueado");
  const total = late.reduce((sum, charge) => sum + charge.amount, 0);
  return {
    agent: "Bento",
    task: "Acompanhar cobranças em atraso e acessos bloqueados",
    status: blocked.length ? "erro" : late.length ? "atencao" : "ok",
    summary: late.length || blocked.length ? `${late.length} em atraso (${money(total)}) · ${blocked.length} bloqueado(s)` : "Nenhum atraso",
    items: [
      ...late.slice(0, 10).map((charge) => ({
        label: companyName(snapshot, charge.tenantId),
        detail: `${money(charge.amount)} · venceu ${charge.dueDate ? `há ${Math.abs(daysFrom(charge.dueDate))} dia(s)` : "sem data"}`,
        tone: "alerta" as const,
      })),
      ...blocked.slice(0, 5).map((service) => ({ label: companyName(snapshot, service.tenantId), detail: `${service.name} bloqueado`, tone: "alerta" as const })),
    ],
  };
}

/** Visitas dos sites pela Vercel Web Analytics (só com token de leitura configurado). */
async function siteVisits(sinceIso: string, untilIso: string) {
  const token = process.env.VERCEL_ANALYTICS_TOKEN?.trim();
  const teamId = process.env.VERCEL_TEAM_ID?.trim();
  if (!token || !teamId) return null;
  const targets = [
    { name: "Portal", vercelName: process.env.VERCEL_PORTAL_PROJECT?.trim() || "orquestra-cs-portal" },
    ...deployedProjects.filter((project) => project.relation === "site" && project.status === "publicado"),
  ];
  return Promise.all(targets.map(async (target) => {
    const query = new URLSearchParams({ projectId: target.vercelName, teamId, since: sinceIso, until: untilIso });
    try {
      const response = await fetch(`https://api.vercel.com/v1/query/web-analytics/visits/count?${query}`, {
        headers: { Authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return { name: target.name, visitors: null, reason: response.status === 400 ? "contador desligado" : `erro ${response.status}` };
      const body = await response.json() as { data?: { visitors?: number; pageviews?: number } };
      return { name: target.name, visitors: body.data?.visitors ?? 0, pageviews: body.data?.pageviews ?? 0, reason: "" };
    } catch {
      return { name: target.name, visitors: null, reason: "não respondeu" };
    }
  }));
}

/** Gil: porteiro de todos os sistemas. Relata quem entrou, e-mails novos e tentativas negadas. */
async function gilAccess(snapshot: ControlSnapshot): Promise<AgentRunResult> {
  const now = Date.now();
  const since = now - DAY;
  const [portalEvents, visits] = await Promise.all([
    getRecentAccessEvents(1, 500),
    siteVisits(new Date(since).toISOString(), new Date(now).toISOString()),
  ]);
  const systems = buildSystemAccess(snapshot, since, now);
  const portalIn = portalEvents.filter((event) => event.outcome === "entrou");
  const denied = portalEvents.filter((event) => event.outcome === "negado");

  // E-mails vistos pela primeira vez (diretório accessDirectory, só servidor).
  const db = getFirebaseAdminDb();
  const seen = new Map<string, { system: string; email: string }>();
  for (const event of portalIn) if (event.email) seen.set(`Portal:${event.email}`, { system: "Portal", email: event.email });
  for (const system of systems) for (const row of system.rows) if (row.email) seen.set(`${system.systemName}:${row.email.toLowerCase()}`, { system: system.systemName, email: row.email.toLowerCase() });
  const entries = [...seen.entries()].map(([key, value]) => ({ ...value, ref: db.collection("accessDirectory").doc(createHash("sha256").update(key).digest("hex")) }));
  const firstRun = (await db.collection("accessDirectory").limit(1).get()).empty;
  const fresh: typeof entries = [];
  for (let index = 0; index < entries.length; index += 300) {
    const chunk = entries.slice(index, index + 300);
    const docs = chunk.length ? await db.getAll(...chunk.map((entry) => entry.ref)) : [];
    docs.forEach((doc, position) => { if (!doc.exists) fresh.push(chunk[position]); });
  }
  for (let index = 0; index < fresh.length; index += 400) {
    const batch = db.batch();
    for (const entry of fresh.slice(index, index + 400)) batch.set(entry.ref, { system: entry.system, email: entry.email, firstSeenAt: FieldValue.serverTimestamp() });
    await batch.commit();
  }
  const newcomers = firstRun ? [] : fresh;

  const people = systems.reduce((sum, system) => sum + system.rows.length, 0) + new Set(portalIn.map((event) => event.email)).size;
  const parts = [`${people} pessoa(s) entraram em 24 h`];
  if (newcomers.length) parts.push(`${newcomers.length} e-mail(s) novo(s)`);
  if (denied.length) parts.push(`${denied.length} tentativa(s) negada(s)`);
  return {
    agent: "Gil",
    task: "Conferir quem entrou em cada sistema, no Portal e nos sites",
    status: denied.length ? "erro" : newcomers.length ? "atencao" : "ok",
    summary: firstRun ? `${parts[0]} · primeira conferência, e-mails registrados` : parts.join(" · "),
    items: [
      ...denied.slice(0, 5).map((event) => ({ label: `Negado no Portal: ${event.email || "sem e-mail"}`, detail: event.reason, tone: "alerta" as const })),
      ...newcomers.slice(0, 5).map((entry) => ({ label: `Novo: ${entry.email}`, detail: `primeiro acesso em ${entry.system}`, tone: "atencao" as const })),
      { label: "Portal", detail: `${portalIn.length} entrada(s) · ${new Set(portalIn.map((event) => event.email)).size} pessoa(s)`, tone: "ok" as const },
      ...systems.map((system) => ({
        label: system.systemName,
        detail: `${system.rows.length} de ${system.totalUsers} entraram · ${system.rows.filter((row) => row.online).length} online agora`,
        tone: "ok" as const,
      })),
      ...(visits ?? []).map((visit) => ({
        label: `Visitas · ${visit.name}`,
        detail: visit.visitors === null ? visit.reason : `${visit.visitors} visitante(s) · ${visit.pageviews} página(s)`,
        tone: visit.visitors === null ? "atencao" as const : "ok" as const,
      })),
    ],
  };
}

export async function runAgentRoutines(trigger: "cron" | "manual", actorUserId: string | null) {
  const snapshot = await getControlSnapshot();
  const runs: Array<{ result: AgentRunResult; durationMs: number }> = [];

  const routines: Array<[string, () => Promise<AgentRunResult>]> = [
    ["Ivo", ivoMonitor],
    ["Kai", async () => kaiSync(snapshot)],
    ["Clara", async () => claraDue(snapshot)],
    ["Bento", async () => bentoOverdue(snapshot)],
    ["Gil", () => gilAccess(snapshot)],
  ];
  for (const [name, routine] of routines) {
    const started = Date.now();
    let result: AgentRunResult;
    try {
      result = await routine();
    } catch {
      result = { agent: name, task: "Rotina", status: "erro", summary: "A rotina falhou nesta execução", items: [] };
    }
    runs.push({ result, durationMs: Date.now() - started });
  }

  const db = getFirebaseAdminDb();
  const batch = db.batch();
  const now = FieldValue.serverTimestamp();
  for (const { result, durationMs } of runs) {
    const record = { ...result, durationMs, trigger, actorUserId, finishedAt: now };
    batch.set(db.collection("agentRuns").doc(), record);
    batch.set(db.collection("agentState").doc(result.agent), record);
  }
  await batch.commit();
  return runs.map(({ result, durationMs }) => ({ agent: result.agent, status: result.status, summary: result.summary, durationMs }));
}
