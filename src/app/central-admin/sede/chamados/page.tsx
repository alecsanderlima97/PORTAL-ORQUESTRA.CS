import Link from "next/link";
import { ControlHeading, ControlShell } from "@/components/control-center";
import { TicketCard } from "@/components/ticket-thread";
import { requirePlatformAdmin } from "@/lib/session";
import { listAllTickets } from "@/lib/tickets";

export default async function AdminTicketsPage() {
  await requirePlatformAdmin();
  const result = await listAllTickets().then((tickets) => ({ tickets, error: false })).catch(() => ({ tickets: [], error: true }));
  const open = result.tickets.filter((t) => t.status !== "resolvido");
  const done = result.tickets.filter((t) => t.status === "resolvido");
  return (
    <ControlShell activePath="/central-admin/sede">
      <div className="space-y-5">
        <ControlHeading eyebrow="Relacionamento · Ana" title="Chamados dos clientes" description="Chamados abertos pelos clientes no portal. Responder muda o status para Respondido."
          action={<Link href="/central-admin/sede" className="inline-flex h-10 items-center rounded-md border border-[#cfd8e1] bg-white px-3 text-sm font-medium text-[#17324d]">Voltar à sede</Link>} />
        {result.error ? <p role="alert" className="rounded-md bg-[#f8e3e1] p-4 text-sm text-[#8a2f28]">Não foi possível carregar os chamados.</p> : null}
        {!result.error && result.tickets.length === 0 ? <p className="rounded-lg border border-dashed border-[#cfd8e1] bg-white p-6 text-center text-sm text-[#5b6875]">Nenhum chamado ainda.</p> : null}
        {open.length ? <section aria-label="Em aberto" className="space-y-3"><h2 className="text-[15px] font-semibold">Em aberto ({open.length})</h2>{open.map((t) => <TicketCard key={t.id} ticket={t} mode="equipe" />)}</section> : null}
        {done.length ? <section aria-label="Resolvidos" className="space-y-3"><h2 className="text-[15px] font-semibold">Resolvidos ({done.length})</h2>{done.map((t) => <TicketCard key={t.id} ticket={t} mode="equipe" />)}</section> : null}
      </div>
    </ControlShell>
  );
}
