import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { LogoutButton } from "@/components/logout-button";
import { NewTicketForm, TicketCard } from "@/components/ticket-thread";
import { requireTenantUser } from "@/lib/session";
import { listTenantTickets } from "@/lib/tickets";

export default async function SupportPage() {
  const session = await requireTenantUser();
  if (!session.tenantId) redirect("/login?reason=tenant_required");
  const result = await listTenantTickets(session.tenantId).then((tickets) => ({ tickets, error: false })).catch(() => ({ tickets: [], error: true }));
  const canWrite = session.role !== "viewer";
  return (
    <main className="min-h-screen bg-[#f7f8f5] text-zinc-950">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3"><BrandLogo variant="essential" size={38} /><div><p className="text-sm font-semibold">Orquestra.cs</p><p className="text-xs text-zinc-500">Portal do cliente</p></div></Link>
          <LogoutButton />
        </div>
      </header>
      <div className="mx-auto max-w-4xl space-y-6 px-5 py-8 sm:px-6 lg:px-8">
        <Link href="/portal" className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 hover:text-zinc-950"><ArrowLeft className="size-4" /> Voltar para meus sistemas</Link>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-emerald-700">Suporte</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Chamados da sua empresa</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-600">Abra um chamado e acompanhe a resposta da equipe aqui. Só pessoas da sua empresa veem estes chamados.</p>
        </div>
        {canWrite ? <NewTicketForm /> : <p className="rounded-md bg-zinc-100 p-4 text-sm text-zinc-600">Seu perfil é somente leitura. Peça ao responsável da empresa para abrir o chamado.</p>}
        {result.error ? <p role="alert" className="rounded-md bg-red-50 p-4 text-sm text-red-700">Não foi possível carregar os chamados agora. Tente recarregar a página.</p> : null}
        {!result.error && result.tickets.length === 0 ? <p className="rounded-lg border border-dashed border-zinc-300 bg-white p-6 text-center text-sm text-zinc-600">Nenhum chamado aberto até agora.</p> : null}
        <div className="space-y-4">
          {result.tickets.map((t) => <TicketCard key={t.id} ticket={t} mode="cliente" readOnly={!canWrite} />)}
        </div>
      </div>
    </main>
  );
}
