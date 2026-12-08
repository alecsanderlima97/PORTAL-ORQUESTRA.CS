import Link from "next/link";
import { ControlHeading, ControlShell, EmptyState, Metric } from "@/components/control-center";
import { getRecentAccessEvents } from "@/lib/access-log";
import { buildSystemAccess } from "@/lib/access-report";
import { getControlSnapshot } from "@/lib/control-center";
import { requirePlatformAdmin } from "@/lib/session";
import { getSiteVisits } from "@/lib/site-visits";

export const dynamic = "force-dynamic";

const PERIODS = [1, 7, 30] as const;
const sinceFor = (days: number) => Date.now() - days * 86_400_000;
const dateTime = (iso: string | null) => (iso ? new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(iso)) : "—");

export default async function AccessPage({ searchParams }: { searchParams: Promise<{ dias?: string }> }) {
  await requirePlatformAdmin();
  const requested = Number((await searchParams).dias);
  const days = PERIODS.find((period) => period === requested) ?? 1;
  const since = sinceFor(days);
  const [snapshot, events, visits] = await Promise.all([getControlSnapshot(), getRecentAccessEvents(days, 500), getSiteVisits(days)]);
  const systems = buildSystemAccess(snapshot, since);
  const portalIn = events.filter((event) => event.outcome === "entrou");
  const denied = events.filter((event) => event.outcome === "negado");
  const systemPeople = systems.reduce((sum, system) => sum + system.rows.length, 0);
  const online = systems.reduce((sum, system) => sum + system.rows.filter((row) => row.online).length, 0);

  return (
    <ControlShell activePath="/central-admin/acessos">
      <ControlHeading
        eyebrow="Portaria"
        title="Acessos"
        description="Quem entrou no Portal e em cada sistema. Os sistemas informam o último acesso de cada usuário quando sincronizam com o Portal."
        action={(
          <div className="flex gap-2" role="group" aria-label="Período">
            {PERIODS.map((period) => (
              <Link key={period} href={`/central-admin/acessos?dias=${period}`} aria-current={period === days ? "page" : undefined}
                className={`rounded-md px-3 py-2 text-sm font-semibold ${period === days ? "bg-[#10243c] text-white" : "bg-white text-[#203752] ring-1 ring-[#d7e1ec]"}`}>
                {period === 1 ? "24 h" : `${period} dias`}
              </Link>
            ))}
          </div>
        )}
      />

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Metric label="Entradas no Portal" value={String(portalIn.length)} detail={`${new Set(portalIn.map((event) => event.email)).size} pessoa(s)`} />
        <Metric label="Tentativas negadas" value={String(denied.length)} detail="E-mails sem permissão" tone={denied.length ? "danger" : "success"} />
        <Metric label="Pessoas nos sistemas" value={String(systemPeople)} detail="Com acesso no período" />
        <Metric label="Online agora" value={String(online)} detail="Ativos nos últimos 5 minutos" tone={online ? "success" : "default"} />
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-[#10243c]">Visitas nos sites</h2>
        {visits === null ? (
          <p className="mt-3 text-sm text-[#708198]">Não foi possível ler o contador agora.</p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            {visits.map((visit) => (
              <div key={visit.site} className="rounded-lg border border-[#dfe7f0] bg-white p-4">
                <p className="text-sm font-semibold text-[#203752]">{visit.name}</p>
                <p className="mt-2 text-2xl font-semibold text-[#10243c]">{visit.visitors}</p>
                <p className="text-xs text-[#708198]">visitante(s) · {visit.pageviews} página(s) vista(s)</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-[#10243c]">Portal</h2>
        {events.length === 0 ? (
          <div className="mt-3"><EmptyState title="Nenhuma entrada registrada" description="O registro começa a partir desta versão. Cada login e cada tentativa negada aparece aqui." /></div>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-lg border border-[#dfe7f0] bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-[#f5f8fb] text-xs uppercase tracking-wide text-[#60738a]">
                <tr><th className="px-4 py-3">Quando</th><th className="px-4 py-3">E-mail</th><th className="px-4 py-3">Resultado</th><th className="px-4 py-3">Detalhe</th></tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event.id} className="border-t border-[#eef2f6]">
                    <td className="px-4 py-3 whitespace-nowrap text-[#60738a]">{dateTime(event.createdAt)}</td>
                    <td className="px-4 py-3 font-medium text-[#10243c]">{event.email || "sem e-mail"}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ring-1 ${event.outcome === "negado" ? "bg-red-50 text-red-700 ring-red-100" : "bg-emerald-50 text-emerald-700 ring-emerald-100"}`}>
                        {event.outcome === "negado" ? "Negado" : "Entrou"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-[#60738a]">{event.outcome === "negado" ? event.reason : event.destination === "/central-admin" ? "Central Admin" : "Portal do cliente"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {systems.map((system) => (
        <section key={system.sourceSystem} className="mt-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold text-[#10243c]">{system.systemName}</h2>
            <p className="text-sm text-[#60738a]">{system.rows.length} de {system.totalUsers} usuário(s) entraram no período</p>
          </div>
          {system.rows.length === 0 ? (
            <p className="mt-3 rounded-lg border border-dashed border-[#cbd7e4] bg-white px-4 py-4 text-sm text-[#708198]">Ninguém entrou neste período.</p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-lg border border-[#dfe7f0] bg-white">
              <table className="w-full min-w-[720px] text-left text-sm">
                <thead className="bg-[#f5f8fb] text-xs uppercase tracking-wide text-[#60738a]">
                  <tr><th className="px-4 py-3">Último acesso</th><th className="px-4 py-3">E-mail</th><th className="px-4 py-3">Nome</th><th className="px-4 py-3">Papel</th><th className="px-4 py-3">Cliente</th><th className="px-4 py-3">Agora</th></tr>
                </thead>
                <tbody>
                  {system.rows.map((row) => (
                    <tr key={`${row.email}-${row.company}`} className="border-t border-[#eef2f6]">
                      <td className="px-4 py-3 whitespace-nowrap text-[#60738a]">{dateTime(row.lastAccessAt)}</td>
                      <td className="px-4 py-3 font-medium text-[#10243c]">{row.email || "sem e-mail"}</td>
                      <td className="px-4 py-3 text-[#203752]">{row.name}</td>
                      <td className="px-4 py-3 text-[#60738a]">{row.role || "—"}</td>
                      <td className="px-4 py-3 text-[#60738a]">{row.company}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2 py-1 text-xs font-semibold ${row.online ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>{row.online ? "Online" : "Offline"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ))}

      <p className="mt-8 text-xs leading-5 text-[#708198]">
        Sistemas que ainda não enviam o último acesso dos usuários não aparecem aqui. Visitas são contadas sem cookie e sem dado pessoal: um visitante por navegador por dia.
      </p>
    </ControlShell>
  );
}
