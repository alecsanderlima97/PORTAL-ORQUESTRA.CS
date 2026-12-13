import Link from "next/link";
import { ControlHeading, ControlShell } from "@/components/control-center";
import { MarketingStudio } from "@/components/marketing-studio";
import { instagramConfigured } from "@/lib/instagram";
import { listMarketingOrders } from "@/lib/marketing-orders";
import { requirePlatformAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

export default async function MarketingStudioPage() {
  await requirePlatformAdmin();
  const result = await listMarketingOrders()
    .then((orders) => ({ orders, loadError: false }))
    .catch((error: unknown) => {
      console.error("marketing-orders-page", error instanceof Error ? error.message : "erro");
      return { orders: [], loadError: true };
    });
  return (
    <ControlShell activePath="/central-admin/sede">
      <div className="space-y-5">
        <ControlHeading
          eyebrow="Sede · 6º andar"
          title="Estúdio de marketing"
          description="Cada bancada com a sua parte da esteira de reels. Fale pelo rádio, faça pedidos e aprove ou recuse."
          action={<Link href="/central-admin/sede" className="inline-flex h-10 items-center rounded-md border border-[#cfd8e1] px-4 text-sm font-semibold text-[#10243c] hover:bg-[#eef2f6]">Voltar à sede</Link>}
        />
        <MarketingStudio initialOrders={result.orders} loadError={result.loadError} igReady={instagramConfigured()} />
      </div>
    </ControlShell>
  );
}
