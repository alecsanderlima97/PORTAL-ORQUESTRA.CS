import Link from "next/link";
import { AgentHeadquarters } from "@/components/agent-headquarters";
import { ControlHeading, ControlShell } from "@/components/control-center";
import { MorningBriefing } from "@/components/morning-briefing";
import { getControlSnapshot } from "@/lib/control-center";
import { buildHeadquartersReport } from "@/lib/headquarters-report";
import { requirePlatformAdmin } from "@/lib/session";
import { getAgentStates } from "@/lib/agent-state";
import { RunAgentsButton } from "@/components/run-agents-button";
import { SedeDesk } from "@/components/sede-desk";
import { listHqOrders } from "@/lib/hq-orders";
import { SystemCity } from "@/components/system-city";
import { buildSystemBuildings } from "@/lib/system-buildings";

export default async function AgentHeadquartersPage() {
  await requirePlatformAdmin();
  const [snapshot, live, hq] = await Promise.all([
    getControlSnapshot(),
    getAgentStates(),
    listHqOrders().then((orders) => ({ orders, loadError: false })).catch(() => ({ orders: [], loadError: true })),
  ]);
  const report = buildHeadquartersReport(snapshot);
  return (
    <ControlShell activePath="/central-admin/sede">
      <div className="space-y-5">
        <ControlHeading eyebrow="Agentes" title="Sede dos agentes" description="Um andar por departamento. Clique em um andar para ver o relatório e os agentes trabalhando." action={<div className="flex flex-wrap gap-2"><Link href="/central-admin/sede/chamados" className="inline-flex h-10 items-center rounded-md border border-[#cfd8e1] bg-white px-3 text-sm font-medium text-[#17324d]">Chamados</Link><Link href="/central-admin/sede/manual" className="inline-flex h-10 items-center rounded-md border border-[#cfd8e1] bg-white px-3 text-sm font-medium text-[#17324d]">Manual dos agentes</Link><RunAgentsButton /></div>} />
        <MorningBriefing report={report} />
        <SedeDesk initialOrders={hq.orders} loadError={hq.loadError} />
        <AgentHeadquarters report={report} live={live} />
        <SystemCity buildings={buildSystemBuildings(snapshot)} />
      </div>
    </ControlShell>
  );
}
