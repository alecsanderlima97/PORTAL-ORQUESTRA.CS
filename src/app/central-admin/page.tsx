import { ControlShell, Overview } from "@/components/control-center";
import { MorningBriefing } from "@/components/morning-briefing";
import { getControlSnapshot } from "@/lib/control-center";
import { buildHeadquartersReport } from "@/lib/headquarters-report";
import { requirePlatformAdmin } from "@/lib/session";

export default async function CentralAdminPage() {
  await requirePlatformAdmin();
  const snapshot = await getControlSnapshot();

  return (
    <ControlShell activePath="/central-admin">
      <Overview snapshot={snapshot} briefing={<MorningBriefing report={buildHeadquartersReport(snapshot)} showLink />} />
    </ControlShell>
  );
}
