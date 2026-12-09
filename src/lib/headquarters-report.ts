import type { ChargeRecord, ControlSnapshot } from "@/lib/platform-types";

/*
 * Relatório da Sede dos agentes (Central Admin). Só lê o snapshot que a central já carrega;
 * não grava nada. Datas comparadas no fuso de São Paulo.
 */

export type ReportTone = "ok" | "atencao" | "alerta" | "neutro";
export type ReportItem = { title: string; detail: string; tone: ReportTone };
export type FloorReport = {
  metrics: { label: string; value: string; tone?: ReportTone }[];
  items: ReportItem[];
  itemsTitle?: string;
  empty?: string;
};
export type HeadquartersReport = {
  generatedAt: string;
  greeting: string;
  briefing: ReportItem[];
  floors: FloorReport[];
  screens: Record<string, string>;
};

const TIME_ZONE = "America/Sao_Paulo";
const DAY = 86_400_000;
const OPEN = new Set(["agendada", "aberta", "pendente", "em_processamento"]);
const LATE = new Set(["vencida", "em_tolerancia", "bloqueada", "falha_pagamento"]);

function dayKey(date: Date) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function daysBetween(fromKey: string, toKey: string) {
  return Math.round((Date.parse(`${toKey}T00:00:00Z`) - Date.parse(`${fromKey}T00:00:00Z`)) / DAY);
}

function money(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function shortDate(key: string) {
  const [, month, day] = key.split("-");
  return `${day}/${month}`;
}

function plural(count: number, one: string, many: string) {
  return `${count} ${count === 1 ? one : many}`;
}

export function buildHeadquartersReport(snapshot: ControlSnapshot, now = new Date()): HeadquartersReport {
  const today = dayKey(now);
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hour: "numeric", hourCycle: "h23" }).format(now));
  const greeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";

  const companyName = new Map(snapshot.companies.map((c) => [c.id, c.tradeName || c.legalName]));
  const serviceById = new Map(snapshot.services.map((s) => [s.id, s]));
  const label = (charge: ChargeRecord) => {
    const company = companyName.get(charge.tenantId) ?? "Cliente";
    const service = charge.serviceId ? serviceById.get(charge.serviceId)?.name : null;
    return service ? `${company} · ${service}` : company;
  };

  // Financeiro
  const paid = snapshot.charges
    .filter((c) => c.status === "paga" && c.paidAt && daysBetween(dayKey(new Date(c.paidAt)), today) <= 7)
    .sort((a, b) => (b.paidAt ?? "").localeCompare(a.paidAt ?? ""));
  const dueSoon = snapshot.charges
    .filter((c) => OPEN.has(c.status) && c.dueDate)
    .map((c) => ({ charge: c, days: daysBetween(today, dayKey(new Date(c.dueDate as string))) }))
    .filter(({ days }) => days >= 0 && days <= 7)
    .sort((a, b) => a.days - b.days);
  const overdue = snapshot.charges
    .filter((c) => LATE.has(c.status) || (OPEN.has(c.status) && c.dueDate && daysBetween(today, dayKey(new Date(c.dueDate))) < 0))
    .sort((a, b) => (a.dueDate ?? "").localeCompare(b.dueDate ?? ""));
  const sum = (list: ChargeRecord[]) => list.reduce((total, c) => total + (c.amount || 0), 0);

  const financeItems: ReportItem[] = [
    ...paid.slice(0, 4).map((c) => ({ title: label(c), detail: `Pagou ${money(c.amount)} em ${shortDate(dayKey(new Date(c.paidAt as string)))}`, tone: "ok" as const })),
    ...dueSoon.slice(0, 4).map(({ charge, days }) => ({ title: label(charge), detail: `${money(charge.amount)} vence ${days === 0 ? "hoje" : days === 1 ? "amanhã" : `em ${days} dias (${shortDate(dayKey(new Date(charge.dueDate as string)))})`}`, tone: days <= 1 ? "atencao" as const : "neutro" as const })),
    ...overdue.slice(0, 4).map((c) => ({ title: label(c), detail: `${money(c.amount)} em atraso${c.dueDate ? ` desde ${shortDate(dayKey(new Date(c.dueDate)))}` : ""}`, tone: "alerta" as const })),
  ];

  // Relacionamento
  const byContract = (status: string) => snapshot.companies.filter((c) => c.contractStatus === status).length;
  const idleServices = snapshot.services.filter((s) => {
    const last = s.usageSummary?.lastActivityAt;
    return s.subscriptionStatus === "ativo" && (!last || now.getTime() - Date.parse(last) > 14 * DAY);
  });

  // Automação
  const offline = snapshot.services.filter((s) => s.availabilityStatus === "offline" || s.availabilityStatus === "erro");
  const connectorFail = snapshot.services.filter((s) => s.connectorStatus === "com_falha");
  const staleSync = snapshot.services.filter((s) => s.connectorStatus === "ativo" && (!s.lastSyncAt || now.getTime() - Date.parse(s.lastSyncAt) > 2 * DAY));

  // Recepção: uso da plataforma (só contagens)
  const usage = snapshot.services.reduce(
    (acc, s) => {
      const u = s.usageSummary;
      if (!u) return acc;
      acc.online += u.onlineUsers;
      acc.active += u.activeUsersLast30Days;
      acc.total += u.totalUsers;
      acc.owners += u.owners;
      acc.staff += u.staff + u.administrators;
      acc.end += u.endUsers;
      return acc;
    },
    { online: 0, active: 0, total: 0, owners: 0, staff: 0, end: 0 },
  );
  const onlineBySystem = snapshot.services
    .filter((s) => (s.usageSummary?.onlineUsers ?? 0) > 0)
    .sort((a, b) => (b.usageSummary?.onlineUsers ?? 0) - (a.usageSummary?.onlineUsers ?? 0));

  // Comercial
  const openOpps = snapshot.opportunities.filter((o) => !["ganha", "ganho", "perdida", "perdido"].includes(o.commercialStatus));
  const tasksSoon = openOpps
    .filter((o) => o.nextTaskAt && daysBetween(today, dayKey(new Date(o.nextTaskAt))) <= 7)
    .sort((a, b) => (a.nextTaskAt ?? "").localeCompare(b.nextTaskAt ?? ""));
  const pipeline = openOpps.reduce((total, o) => total + o.potentialMonthlyFee, 0);

  const floors: FloorReport[] = [
    {
      metrics: [
        { label: "Online agora", value: String(usage.online) },
        { label: "Ativos em 30 dias", value: String(usage.active) },
        { label: "Donos", value: String(usage.owners) },
        { label: "Equipes", value: String(usage.staff) },
        { label: "Usuários finais", value: String(usage.end) },
      ],
      itemsTitle: "Online por sistema",
      items: onlineBySystem.slice(0, 6).map((s) => ({ title: s.name, detail: `${plural(s.usageSummary?.onlineUsers ?? 0, "pessoa online", "pessoas online")}`, tone: "ok" })),
      empty: "Ninguém online nos sistemas agora (ou o sistema ainda não envia presença).",
    },
    {
      metrics: [
        { label: "Clientes ativos", value: String(byContract("ativo")) },
        { label: "Em teste", value: String(byContract("teste")) },
        { label: "Suspensos", value: String(byContract("suspenso")), tone: byContract("suspenso") ? "alerta" : undefined },
        { label: "Sem uso há 14 dias", value: String(idleServices.length), tone: idleServices.length ? "atencao" : undefined },
      ],
      itemsTitle: "Sistemas parados",
      items: idleServices.slice(0, 6).map((s) => ({ title: s.name, detail: `${companyName.get(s.tenantId ?? "") ?? "Cliente"} · sem atividade recente`, tone: "atencao" })),
      empty: "Todos os clientes ativos usaram o sistema nos últimos 14 dias.",
    },
    {
      metrics: [
        { label: "Pagos em 7 dias", value: `${paid.length} · ${money(sum(paid))}`, tone: "ok" },
        { label: "Vencem em 7 dias", value: `${dueSoon.length} · ${money(sum(dueSoon.map((d) => d.charge)))}`, tone: dueSoon.length ? "atencao" : undefined },
        { label: "Em atraso", value: `${overdue.length} · ${money(sum(overdue))}`, tone: overdue.length ? "alerta" : "ok" },
      ],
      itemsTitle: "Movimento",
      items: financeItems,
      empty: "Nenhum pagamento, vencimento próximo ou atraso no momento.",
    },
    {
      metrics: [
        { label: "Sistemas monitorados", value: String(snapshot.services.length) },
        { label: "Fora do ar ou com erro", value: String(offline.length), tone: offline.length ? "alerta" : "ok" },
        { label: "Conector com falha", value: String(connectorFail.length), tone: connectorFail.length ? "alerta" : "ok" },
        { label: "Sem sincronizar há 2 dias", value: String(staleSync.length), tone: staleSync.length ? "atencao" : "ok" },
      ],
      itemsTitle: "Precisa de atenção",
      items: [
        ...offline.map((s) => ({ title: s.name, detail: s.availabilityStatus === "erro" ? "Respondendo com erro" : "Fora do ar", tone: "alerta" as const })),
        ...connectorFail.map((s) => ({ title: s.name, detail: "Conector com falha", tone: "alerta" as const })),
        ...staleSync.map((s) => ({ title: s.name, detail: "Sincronização atrasada", tone: "atencao" as const })),
      ].slice(0, 6),
      empty: "Todos os sistemas no ar e sincronizados.",
    },
    { metrics: [], items: [], empty: "Ainda sem dados ligados. Entra quando a consultoria tiver agentes reais." },
    { metrics: [], items: [], empty: "Ainda sem dados ligados. Entra com a ligação do Instagram e da agenda de posts." },
    { metrics: [], items: [], empty: "Ainda sem dados ligados. Entra quando os agentes de Design gerarem mídia, sempre com o custo aprovado por você." },
    {
      metrics: [
        { label: "Oportunidades abertas", value: String(openOpps.length) },
        { label: "Potencial mensal", value: money(pipeline) },
        { label: "Tarefas em 7 dias", value: String(tasksSoon.length), tone: tasksSoon.length ? "atencao" : undefined },
      ],
      itemsTitle: "Próximas tarefas",
      items: tasksSoon.slice(0, 6).map((o) => ({ title: o.companyName, detail: `${o.commercialStatus} · ${shortDate(dayKey(new Date(o.nextTaskAt as string)))}`, tone: daysBetween(today, dayKey(new Date(o.nextTaskAt as string))) < 0 ? "alerta" : "neutro" })),
      empty: "Nenhuma tarefa comercial para os próximos 7 dias.",
    },
  ];

  // Resumo do dia ("bom dia")
  const briefing: ReportItem[] = [];
  paid.slice(0, 3).forEach((c) => briefing.push({ title: `${label(c)} pagou`, detail: money(c.amount), tone: "ok" }));
  dueSoon.slice(0, 3).forEach(({ charge, days }) => briefing.push({ title: `${label(charge)} vence ${days === 0 ? "hoje" : days === 1 ? "amanhã" : `dia ${shortDate(dayKey(new Date(charge.dueDate as string)))}`}`, detail: money(charge.amount), tone: days <= 1 ? "atencao" : "neutro" }));
  if (overdue.length) briefing.push({ title: `${plural(overdue.length, "cobrança em atraso", "cobranças em atraso")}`, detail: money(sum(overdue)), tone: "alerta" });
  if (offline.length) briefing.push({ title: `${plural(offline.length, "sistema fora do ar", "sistemas fora do ar")}`, detail: offline.map((s) => s.name).slice(0, 3).join(", "), tone: "alerta" });
  if (usage.online) briefing.push({ title: `${plural(usage.online, "pessoa usando", "pessoas usando")} seus sistemas agora`, detail: onlineBySystem.slice(0, 3).map((s) => s.name).join(", "), tone: "ok" });
  if (!briefing.length) briefing.push({ title: "Dia tranquilo", detail: "Sem pagamentos, vencimentos próximos, atrasos ou sistemas fora do ar.", tone: "ok" });

  const screens: Record<string, string> = {
    Davi: `${byContract("ativo")} clientes ativos conferidos`,
    Rui: idleServices.length ? `${plural(idleServices.length, "sistema parado", "sistemas parados")} para contato` : "Nenhum cliente parado",
    Clara: dueSoon.length ? `${plural(dueSoon.length, "cobrança vence", "cobranças vencem")} em 7 dias` : "Nada vencendo em 7 dias",
    Otto: paid.length ? `${plural(paid.length, "pagamento conferido", "pagamentos conferidos")} na semana` : "Nenhum pagamento novo na semana",
    Bento: overdue.length ? `${plural(overdue.length, "cobrança em atraso", "cobranças em atraso")}` : "Nenhum atraso",
    Kai: `${snapshot.services.length - staleSync.length} de ${snapshot.services.length} sistemas sincronizados`,
    Ivo: offline.length ? `${plural(offline.length, "sistema com problema", "sistemas com problema")}` : "Todos os sistemas no ar",
    Bia: `${plural(usage.online, "pessoa online", "pessoas online")} agora`,
    Max: `${plural(openOpps.length, "oportunidade aberta", "oportunidades abertas")}`,
    Eva: tasksSoon.length ? `${plural(tasksSoon.length, "tarefa", "tarefas")} nos próximos 7 dias` : "Sem tarefas próximas",
  };

  return { generatedAt: now.toISOString(), greeting, briefing, floors, screens };
}
