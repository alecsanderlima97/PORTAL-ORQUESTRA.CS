import "server-only";

import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { getRecentAccessEvents } from "@/lib/access-log";
import { buildSystemAccess } from "@/lib/access-report";
import { getSiteVisits } from "@/lib/site-visits";
import { getControlSnapshot } from "@/lib/control-center";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";
import { deployedProjects } from "@/lib/portal-data";
import { listAllTickets } from "@/lib/tickets";
import { INBOX_LABEL, countUnreadInbox, gmailConfigured, type InboxCategory } from "@/lib/gmail-inbox";
import type { ControlSnapshot } from "@/lib/platform-types";

/**
 * Rotinas reais dos agentes da sede (Ivo, Kai, Clara, Bento, Gil, Otto, Davi, Ana, Ema, Rui, Max, Eva e Lis).
 * Só leem dados e registram o resultado:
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

/** Gil: porteiro de todos os sistemas. Relata quem entrou, e-mails novos e tentativas negadas. */
async function gilAccess(snapshot: ControlSnapshot): Promise<AgentRunResult> {
  const now = Date.now();
  const since = now - DAY;
  const [portalEvents, visits] = await Promise.all([
    getRecentAccessEvents(1, 500),
    getSiteVisits(1),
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
        label: `Visitas hoje · ${visit.name}`,
        detail: `${visit.visitors} visitante(s) · ${visit.pageviews} página(s)`,
        tone: "ok" as const,
      })),
    ],
  };
}

const OPEN_CHARGE = new Set(["agendada", "aberta", "pendente", "em_processamento"]);
const LATE_CHARGE = new Set(["vencida", "em_tolerancia", "bloqueada", "falha_pagamento"]);
const CLOSED_OPP = new Set(["ganha", "ganho", "perdida", "perdido"]);
const ageDays = (iso: string | null | undefined) => (iso ? Math.floor((Date.now() - Date.parse(iso)) / DAY) : Infinity);

/** Otto: confere os pagamentos confirmados e o que está parado em processamento. */
function ottoPayments(snapshot: ControlSnapshot): AgentRunResult {
  const paid = snapshot.charges
    .filter((charge) => charge.status === "paga" && charge.paidAt && ageDays(charge.paidAt) <= 7)
    .sort((a, b) => (b.paidAt ?? "").localeCompare(a.paidAt ?? ""));
  const paidNoDate = snapshot.charges.filter((charge) => charge.status === "paga" && !charge.paidAt);
  const stuck = snapshot.charges.filter((charge) => charge.status === "em_processamento" && charge.dueDate && daysFrom(charge.dueDate) < -3);
  const total = paid.reduce((sum, charge) => sum + charge.amount, 0);
  return {
    agent: "Otto",
    task: "Conferir pagamentos confirmados e cobranças paradas em processamento",
    status: stuck.length || paidNoDate.length ? "atencao" : "ok",
    summary: `${paid.length} pagamento(s) em 7 dias · ${money(total)}${stuck.length ? ` · ${stuck.length} parado(s) em processamento` : ""}`,
    items: [
      ...stuck.slice(0, 5).map((charge) => ({ label: companyName(snapshot, charge.tenantId), detail: `${money(charge.amount)} em processamento desde ${charge.dueDate}`, tone: "atencao" as const })),
      ...paidNoDate.slice(0, 3).map((charge) => ({ label: companyName(snapshot, charge.tenantId), detail: `${money(charge.amount)} marcada como paga sem data de pagamento`, tone: "atencao" as const })),
      ...paid.slice(0, 8).map((charge) => ({ label: companyName(snapshot, charge.tenantId), detail: `pagou ${money(charge.amount)} em ${(charge.paidAt as string).slice(8, 10)}/${(charge.paidAt as string).slice(5, 7)}`, tone: "ok" as const })),
    ],
  };
}

/** Davi: confere a carteira (contratos e sistemas ativos de cada cliente). */
function daviPortfolio(snapshot: ControlSnapshot): AgentRunResult {
  const active = snapshot.companies.filter((company) => company.contractStatus === "ativo");
  const withoutService = active.filter((company) => !snapshot.services.some((service) => service.tenantId === company.id && service.subscriptionStatus === "ativo"));
  const orphan = snapshot.services.filter((service) => service.subscriptionStatus === "ativo" && !snapshot.companies.some((company) => company.id === service.tenantId));
  return {
    agent: "Davi",
    task: "Conferir contratos e sistemas ativos de cada cliente",
    status: withoutService.length || orphan.length ? "atencao" : "ok",
    summary: `${active.length} cliente(s) ativo(s)${withoutService.length ? ` · ${withoutService.length} sem sistema ativo` : ""}${orphan.length ? ` · ${orphan.length} sistema(s) sem cliente` : ""}`,
    items: [
      ...withoutService.slice(0, 6).map((company) => ({ label: company.tradeName || company.legalName, detail: "contrato ativo sem sistema ativo", tone: "atencao" as const })),
      ...orphan.slice(0, 4).map((service) => ({ label: service.name, detail: "sistema ativo sem cliente vinculado", tone: "atencao" as const })),
      ...active.slice(0, 8).map((company) => ({
        label: company.tradeName || company.legalName,
        detail: `${snapshot.services.filter((service) => service.tenantId === company.id && service.subscriptionStatus === "ativo").length} sistema(s) ativo(s)`,
        tone: "ok" as const,
      })),
    ],
  };
}

/** Rui: separa os clientes com sistema parado há mais de 14 dias para contato (nada é enviado). */
function ruiIdle(snapshot: ControlSnapshot): AgentRunResult {
  const idle = snapshot.services
    .filter((service) => service.subscriptionStatus === "ativo" && ageDays(service.usageSummary?.lastActivityAt) > 14)
    .sort((a, b) => ageDays(b.usageSummary?.lastActivityAt) - ageDays(a.usageSummary?.lastActivityAt));
  return {
    agent: "Rui",
    task: "Separar clientes com sistema parado para contato",
    status: idle.length ? "atencao" : "ok",
    summary: idle.length ? `${idle.length} cliente(s) para contato` : "Nenhum cliente parado",
    items: idle.slice(0, 12).map((service) => {
      const days = ageDays(service.usageSummary?.lastActivityAt);
      return { label: companyName(snapshot, service.tenantId), detail: `${service.name} · ${Number.isFinite(days) ? `sem uso há ${days} dia(s)` : "nunca usado"}`, tone: Number.isFinite(days) && days < 30 ? "atencao" as const : "alerta" as const };
    }),
  };
}

/** Max: acompanha o funil (oportunidades abertas e valor potencial). */
function maxPipeline(snapshot: ControlSnapshot): AgentRunResult {
  const open = snapshot.opportunities.filter((opp) => !CLOSED_OPP.has(opp.commercialStatus));
  const noTask = open.filter((opp) => !opp.nextTaskAt);
  const monthly = open.reduce((sum, opp) => sum + opp.potentialMonthlyFee, 0);
  const byStatus = new Map<string, number>();
  for (const opp of open) byStatus.set(opp.commercialStatus, (byStatus.get(opp.commercialStatus) ?? 0) + 1);
  return {
    agent: "Max",
    task: "Acompanhar o funil de oportunidades",
    status: noTask.length ? "atencao" : "ok",
    summary: `${open.length} oportunidade(s) aberta(s) · ${money(monthly)}/mês potencial${noTask.length ? ` · ${noTask.length} sem próxima tarefa` : ""}`,
    items: [
      ...[...byStatus.entries()].map(([status, count]) => ({ label: status, detail: `${count} oportunidade(s)`, tone: "ok" as const })),
      ...noTask.slice(0, 6).map((opp) => ({ label: opp.companyName, detail: "sem próxima tarefa marcada", tone: "atencao" as const })),
    ],
  };
}

/** Eva: lista tarefas comerciais atrasadas e as dos próximos 7 dias. */
function evaTasks(snapshot: ControlSnapshot): AgentRunResult {
  const open = snapshot.opportunities.filter((opp) => !CLOSED_OPP.has(opp.commercialStatus) && opp.nextTaskAt);
  const late = open.filter((opp) => daysFrom(opp.nextTaskAt as string) < 0).sort((a, b) => (a.nextTaskAt ?? "").localeCompare(b.nextTaskAt ?? ""));
  const soon = open.filter((opp) => { const d = daysFrom(opp.nextTaskAt as string); return d >= 0 && d <= 7; }).sort((a, b) => (a.nextTaskAt ?? "").localeCompare(b.nextTaskAt ?? ""));
  return {
    agent: "Eva",
    task: "Priorizar tarefas comerciais atrasadas e da semana",
    status: late.length ? "erro" : soon.length ? "atencao" : "ok",
    summary: late.length || soon.length ? `${late.length} atrasada(s) · ${soon.length} nos próximos 7 dias` : "Sem tarefas pendentes",
    items: [
      ...late.slice(0, 6).map((opp) => ({ label: opp.companyName, detail: `${opp.commercialStatus} · atrasada há ${Math.abs(daysFrom(opp.nextTaskAt as string))} dia(s)`, tone: "alerta" as const })),
      ...soon.slice(0, 6).map((opp) => { const d = daysFrom(opp.nextTaskAt as string); return { label: opp.companyName, detail: `${opp.commercialStatus} · ${d === 0 ? "hoje" : `em ${d} dia(s)`}`, tone: d <= 1 ? "atencao" as const : "ok" as const }; }),
    ],
  };
}

/** Lis: resumo do dia a partir do resultado de todos os outros agentes. */
function lisSummary(snapshot: ControlSnapshot, others: AgentRunResult[]): AgentRunResult {
  const today = todayKey();
  const paidToday = snapshot.charges.filter((charge) => charge.status === "paga" && charge.paidAt?.slice(0, 10) === today);
  const dueToday = snapshot.charges.filter((charge) => OPEN_CHARGE.has(charge.status) && charge.dueDate?.slice(0, 10) === today);
  const late = snapshot.charges.filter((charge) => LATE_CHARGE.has(charge.status));
  const online = snapshot.services.reduce((sum, service) => sum + (service.usageSummary?.onlineUsers ?? 0), 0);
  const problems = others.filter((run) => run.status !== "ok");
  const order = { erro: 0, atencao: 1, ok: 2 } as const;
  return {
    agent: "Lis",
    task: "Montar o resumo do dia com o que cada agente encontrou",
    status: others.some((run) => run.status === "erro") ? "erro" : problems.length ? "atencao" : "ok",
    summary: `${paidToday.length} pagamento(s) hoje · ${dueToday.length} vence(m) hoje · ${late.length} em atraso · ${online} online · ${problems.length} ponto(s) de atenção`,
    items: [...others].sort((a, b) => order[a.status] - order[b.status]).map((run) => ({
      label: run.agent,
      detail: run.summary,
      tone: run.status === "erro" ? "alerta" as const : run.status === "atencao" ? "atencao" as const : "ok" as const,
    })),
  };
}

/** Ema: conta os e-mails não lidos por categoria (só leitura, sem gravar assunto ou remetente). Só roda com o Gmail configurado. */
async function emaInbox(): Promise<AgentRunResult> {
  const inbox = await countUnreadInbox();
  const order: InboxCategory[] = ["suporte", "cobranca", "comercial", "outros"];
  return {
    agent: "Ema",
    task: "Contar e classificar os e-mails não lidos",
    status: inbox.counts.suporte + inbox.counts.cobranca > 0 ? "atencao" : "ok",
    summary: inbox.total ? `${inbox.total}${inbox.more ? "+" : ""} e-mail(s) não lido(s) em 7 dias · ${inbox.counts.suporte} de suporte · ${inbox.counts.cobranca} de cobrança` : "Caixa de entrada sem e-mails não lidos nos últimos 7 dias",
    items: order.filter((k) => inbox.counts[k] > 0).map((k) => ({ label: INBOX_LABEL[k], detail: `${inbox.counts[k]} não lido(s)`, tone: k === "suporte" || k === "cobranca" ? "atencao" : "ok" })),
  };
}

/** Ana: chamados abertos pelos clientes que estão esperando resposta da equipe. Só conta, não responde. */
async function anaTickets(): Promise<AgentRunResult> {
  const tickets = await listAllTickets(200);
  const waiting = tickets.filter((t) => t.status === "aberto" && t.lastFrom === "cliente");
  const hours = (iso: string | null) => (iso ? Math.round((Date.now() - Date.parse(iso)) / 3_600_000) : 0);
  const late = waiting.filter((t) => hours(t.updatedAt) >= 24);
  const answered = tickets.filter((t) => t.status === "respondido").length;
  return {
    agent: "Ana",
    task: "Separar chamados dos clientes sem resposta",
    status: late.length ? "atencao" : "ok",
    summary: tickets.length ? `${waiting.length} chamado(s) aguardando a equipe${late.length ? `, ${late.length} há mais de 24 h` : ""} · ${answered} respondido(s)` : "Nenhum chamado aberto pelos clientes",
    items: waiting.slice(0, 10).map((t) => ({ label: t.companyName || "Empresa", detail: `${t.subject} · há ${hours(t.updatedAt)} h`, tone: hours(t.updatedAt) >= 24 ? "alerta" : "atencao" })),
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
    ["Otto", async () => ottoPayments(snapshot)],
    ["Davi", async () => daviPortfolio(snapshot)],
    ["Ana", anaTickets],
    ...(gmailConfigured() ? ([["Ema", emaInbox]] as Array<[string, () => Promise<AgentRunResult>]>) : []),
    ["Rui", async () => ruiIdle(snapshot)],
    ["Max", async () => maxPipeline(snapshot)],
    ["Eva", async () => evaTasks(snapshot)],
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
  const lisStarted = Date.now();
  let lis: AgentRunResult;
  try {
    lis = lisSummary(snapshot, runs.map((run) => run.result));
  } catch {
    lis = { agent: "Lis", task: "Resumo do dia", status: "erro", summary: "A rotina falhou nesta execução", items: [] };
  }
  runs.push({ result: lis, durationMs: Date.now() - lisStarted });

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
