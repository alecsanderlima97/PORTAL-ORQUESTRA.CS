"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { TICKET_STATUS_LABEL, type Ticket, type TicketStatus } from "@/lib/tickets-types";

/* Formulários de chamado (portal do cliente e central). O servidor confere sessão, empresa e CSRF. */
async function post(url: string, body: Record<string, unknown>) {
  const c = await fetch("/api/auth/csrf", { cache: "no-store" });
  const { csrfToken } = (await c.json()) as { csrfToken?: string };
  if (!c.ok || !csrfToken) throw new Error("Sessão inválida. Recarregue a página.");
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, csrfToken }) });
  const j = (await r.json()) as { error?: string };
  if (!r.ok) throw new Error(j.error || "Falha ao enviar.");
}
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }) : "");
const TONE: Record<TicketStatus, string> = { aberto: "bg-amber-50 text-amber-800", respondido: "bg-sky-50 text-sky-800", resolvido: "bg-emerald-50 text-emerald-700" };

export function NewTicketForm() {
  const router = useRouter();
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  async function enviar(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try { await post("/api/portal/chamados", { subject, text }); setSubject(""); setText(""); setMsg({ ok: true, text: "Chamado aberto. A equipe responde por aqui." }); router.refresh(); }
    catch (err) { setMsg({ ok: false, text: err instanceof Error ? err.message : "Falha ao abrir." }); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={enviar} className="space-y-3 rounded-lg border border-zinc-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold">Abrir chamado</h2>
      <label className="block text-sm font-medium text-zinc-700">Assunto
        <input required minLength={3} maxLength={140} value={subject} onChange={(e) => setSubject(e.target.value)} className="mt-1 h-11 w-full rounded-md border border-zinc-300 px-3 text-sm" placeholder="Ex.: Não consigo emitir relatório" />
      </label>
      <label className="block text-sm font-medium text-zinc-700">O que aconteceu
        <textarea required minLength={3} maxLength={2000} rows={4} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full rounded-md border border-zinc-300 px-3 py-2 text-sm" />
      </label>
      <p className="text-xs text-zinc-500">Não envie senhas nem dados de cartão.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={busy} className="inline-flex h-11 items-center gap-2 rounded-md bg-zinc-950 px-4 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}Enviar chamado
        </button>
        {msg ? <p role={msg.ok ? "status" : "alert"} className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-700"}`}>{msg.text}</p> : null}
      </div>
    </form>
  );
}

export function TicketCard({ ticket, mode, readOnly = false }: { ticket: Ticket; mode: "cliente" | "equipe"; readOnly?: boolean }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const url = mode === "cliente" ? `/api/portal/chamados/${ticket.id}` : `/api/central-admin/chamados/${ticket.id}`;
  async function enviar(status?: TicketStatus) {
    setBusy(true); setError(null);
    try { await post(url, { text, ...(status ? { status } : {}) }); setText(""); router.refresh(); }
    catch (err) { setError(err instanceof Error ? err.message : "Falha ao enviar."); } finally { setBusy(false); }
  }
  return (
    <article className="min-w-0 rounded-lg border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${TONE[ticket.status]}`}>{TICKET_STATUS_LABEL[ticket.status]}</span>
        {mode === "equipe" ? <span className="text-xs font-semibold text-zinc-700">{ticket.companyName || "Empresa"}</span> : null}
        <span className="text-xs text-zinc-500">aberto por {ticket.createdBy} · {when(ticket.createdAt)}</span>
      </div>
      <h3 className="mt-1 break-words font-semibold">{ticket.subject}</h3>
      <ol className="mt-3 space-y-2">
        {ticket.messages.map((m, i) => (
          <li key={i} className={`rounded-md px-3 py-2 text-sm ${m.from === "equipe" ? "bg-sky-50" : "bg-zinc-50"}`}>
            <p className="text-xs text-zinc-500"><b className="text-zinc-700">{m.from === "equipe" ? "Equipe Orquestra" : m.by}</b> · {when(m.at)}</p>
            <p className="mt-0.5 whitespace-pre-wrap break-words">{m.text}</p>
          </li>
        ))}
      </ol>
      {readOnly ? null : ticket.status !== "resolvido" || mode === "equipe" ? (
        <form className="mt-3 space-y-2" onSubmit={(e) => { e.preventDefault(); void enviar(); }}>
          <label className="sr-only" htmlFor={`resp-${ticket.id}`}>Responder</label>
          <textarea id={`resp-${ticket.id}`} maxLength={2000} rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder="Escreva uma resposta" className="w-full rounded-md border border-zinc-300 px-3 py-2 text-sm" />
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={busy || text.trim().length < 2} className="inline-flex h-10 items-center gap-2 rounded-md bg-zinc-950 px-3 text-sm font-semibold text-white disabled:opacity-50">
              {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}Responder
            </button>
            {mode === "equipe" && ticket.status !== "resolvido" ? <button type="button" disabled={busy} onClick={() => enviar("resolvido")} className="inline-flex h-10 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium disabled:opacity-50">Marcar resolvido</button> : null}
            {mode === "equipe" && ticket.status === "resolvido" ? <button type="button" disabled={busy} onClick={() => enviar("aberto")} className="inline-flex h-10 items-center rounded-md border border-zinc-300 px-3 text-sm font-medium disabled:opacity-50">Reabrir</button> : null}
          </div>
          {error ? <p role="alert" className="text-sm text-red-700">{error}</p> : null}
        </form>
      ) : <p className="mt-3 text-xs text-zinc-500">Chamado resolvido. Se precisar de algo mais, abra um novo.</p>}
    </article>
  );
}
