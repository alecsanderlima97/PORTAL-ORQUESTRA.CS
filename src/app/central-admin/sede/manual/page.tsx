import Link from "next/link";
import { ControlHeading, ControlShell } from "@/components/control-center";
import { getAgentStates } from "@/lib/agent-state";
import { AGENTS_MANUAL, MANUAL_KIND_LABEL, type ManualKind } from "@/lib/agents-manual";
import { requirePlatformAdmin } from "@/lib/session";

const TONE: Record<ManualKind, string> = {
  real: "bg-[#e6f4ec] text-[#2c6a47]", sob_demanda: "bg-[#e5f0fb] text-[#24507a]", depende_config: "bg-[#fff4dc] text-[#7a5410]",
};
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }) : null);

export default async function AgentsManualPage() {
  await requirePlatformAdmin();
  const live = await getAgentStates();
  const floors = [...new Set(AGENTS_MANUAL.map((a) => a.floor))];
  return (
    <ControlShell activePath="/central-admin/sede">
      <div className="space-y-5">
        <ControlHeading eyebrow="Agentes" title="Manual dos agentes" description="O que cada agente faz de verdade hoje, de onde vem o dado e quando rodou pela última vez."
          action={<Link href="/central-admin/sede" className="inline-flex h-10 items-center rounded-md border border-[#cfd8e1] bg-white px-3 text-sm font-medium text-[#17324d]">Voltar à sede</Link>} />
        <p className="text-sm text-[#3a4855]">
          <b>Rotina real</b>: roda sozinha de hora em hora (ou no botão Rodar agentes). <b>Sob demanda</b>: o trabalho acontece quando há um pedido registrado na sede ou no estúdio.
          <b> Depende de configuração</b>: o código existe, mas fica desligado até as credenciais serem configuradas no servidor.
        </p>
        {floors.map((floor) => (
          <section key={floor} aria-label={floor} className="rounded-[14px] border border-[#d9e0e8] bg-white p-4 md:p-5">
            <h2 className="text-[15px] font-semibold text-[#17212b]">{floor}</h2>
            <ul className="mt-3 grid gap-3 md:grid-cols-2">
              {AGENTS_MANUAL.filter((a) => a.floor === floor).map((a) => {
                const state = live[a.name];
                return (
                  <li key={a.name} className="min-w-0 rounded-lg border border-[#e3e8ee] p-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <b className="text-sm text-[#17212b]">{a.name}</b>
                      <span className="text-xs text-[#5b6875]">{a.role}</span>
                      <span className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONE[a.kind]}`}>{MANUAL_KIND_LABEL[a.kind]}</span>
                    </div>
                    <p className="mt-1 text-sm text-[#2b3946]">{a.does}</p>
                    <p className="mt-1 text-xs text-[#5b6875]">Dado: {a.source}</p>
                    {state ? <p className="mt-1 break-words text-xs text-[#2c6a47]">Última execução {when(state.finishedAt) ?? "sem data"}: {state.summary}</p> : null}
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </ControlShell>
  );
}
