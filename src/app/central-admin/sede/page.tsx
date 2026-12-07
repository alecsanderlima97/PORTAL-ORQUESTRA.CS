import { AgentHeadquarters } from "@/components/agent-headquarters";
import { ControlHeading, ControlShell } from "@/components/control-center";
import { MorningBriefing } from "@/components/morning-briefing";
import { getControlSnapshot } from "@/lib/control-center";
import { buildHeadquartersReport } from "@/lib/headquarters-report";
import { requirePlatformAdmin } from "@/lib/session";
import { getAgentStates } from "@/lib/agent-state";
import { RunAgentsButton } from "@/components/run-agents-button";
import { SystemCity } from "@/components/system-city";
import { buildSystemBuildings } from "@/lib/system-buildings";

export default async function AgentHeadquartersPage() {
  await requirePlatformAdmin();
  const [snapshot, live] = await Promise.all([getControlSnapshot(), getAgentStates()]);
  const report = buildHeadquartersReport(snapshot);
  return (
    <ControlShell activePath="/central-admin/sede">
      <div className="space-y-5">
        <ControlHeading eyebrow="Agentes" title="Sede dos agentes" description="Um andar por departamento. Clique em um andar para ver o relatório e os agentes trabalhando." action={<RunAgentsButton />} />
        <MorningBriefing report={report} />
        <AgentHeadquarters report={report} live={live} />
        <SystemCity buildings={buildSystemBuildings(snapshot)} />
      </div>
    </ControlShell>
  );
}
