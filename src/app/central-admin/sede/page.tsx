import { AgentHeadquarters } from "@/components/agent-headquarters";
import { ControlHeading, ControlShell } from "@/components/control-center";
import { requirePlatformAdmin } from "@/lib/session";

export default async function AgentHeadquartersPage() {
  await requirePlatformAdmin();
  return (
    <ControlShell activePath="/central-admin/sede">
      <div className="space-y-5">
        <ControlHeading eyebrow="Agentes" title="Sede dos agentes" description="Um andar por departamento. Clique em um andar para ver os agentes trabalhando." />
        <AgentHeadquarters />
      </div>
    </ControlShell>
  );
}
