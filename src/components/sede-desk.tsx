"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LoaderCircle, Mic, MicOff, Send, Volume2 } from "lucide-react";
import { FLOORS, HQ_NEXT, HQ_STATUS_LABEL, floorById, type FloorId, type HqOrder, type HqOrderStatus } from "@/lib/hq-floors";

/*
 * Mesa da sede: rádio com a Bia (voz do navegador ou texto) e quadro de pedidos de todos os andares.
 * Dados no Firestore, gravados só pelo servidor (rotas /api/central-admin/sede/*).
 */
const TONE: Record<HqOrderStatus, string> = {
  aberto: "bg-[#fff4dc] text-[#7a5410]", em_andamento: "bg-[#e5f0fb] text-[#24507a]",
  concluido: "bg-[#e6f4ec] text-[#2c6a47]", cancelado: "bg-[#eef1f4] text-[#4b5866]",
};
const ACTION: Record<HqOrderStatus, string> = { aberto: "Reabrir", em_andamento: "Começar", concluido: "Concluir", cancelado: "Cancelar" };
const when = (iso: string | null) => (iso ? new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" }) : "agora");

async function csrf() {
  const r = await fetch("/api/auth/csrf", { cache: "no-store" });
  const j = (await r.json()) as { csrfToken?: string };
  if (!r.ok || !j.csrfToken) throw new Error("Sessão administrativa inválida. Entre de novo.");
  return j.csrfToken;
}
async function post<T>(url: string, body: Record<string, unknown>): Promise<T> {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...body, csrfToken: await csrf() }) });
  const j = (await r.json()) as T & { error?: string };
  if (!r.ok) throw new Error(j.error || "Falha na operação.");
  return j;
}
function falar(texto: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = "pt-BR";
  const voz = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt-br"));
  if (voz) u.voice = voz;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}
type SpeechRec = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
type Msg = { from: "voce" | "bia"; text: string };

function Radio({ onChange }: { onChange: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bia", text: "Oi! Sou a Bia. Pergunte como estão clientes, cobranças e sistemas, ou peça algo: eu registro no andar certo." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voice, setVoice] = useState(true);
  const [canListen, setCanListen] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);
  const logRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown };
    setCanListen(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [msgs]);

  const enviar = useCallback(async (fala: string) => {
    const t = fala.trim();
    if (!t || busy) return;
    setMsgs((m) => [...m, { from: "voce", text: t }]); setText(""); setBusy(true);
    try {
      const r = await post<{ reply: string; action: string }>("/api/central-admin/sede/radio", { text: t });
      setMsgs((m) => [...m, { from: "bia", text: r.reply }]);
      if (voice) falar(r.reply);
      if (r.action === "pedido") onChange();
    } catch (e) {
      setMsgs((m) => [...m, { from: "bia", text: e instanceof Error ? e.message : "Falha no rádio." }]);
    } finally { setBusy(false); }
  }, [busy, voice, onChange]);

  function ouvir() {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    const C = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!C) return;
    if (listening) { recRef.current?.stop(); return; }
    const rec = new C();
    rec.lang = "pt-BR"; rec.interimResults = false; rec.continuous = false;
    rec.onresult = (e) => { const fala = e.results[0]?.[0]?.transcript ?? ""; if (fala) void enviar(fala); };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    recRef.current = rec; setListening(true); rec.start();
  }

  return (
    <section aria-label="Rádio da sede" className="min-w-0 rounded-[14px] border border-[#d9e0e8] bg-[#0f2236] p-4 text-white md:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Rádio · fale com a sede</h2>
          <p className="text-xs text-[#a9bdd1]">A Bia responde com o último resultado real das rotinas e registra pedidos. Nada é executado pelo rádio.</p>
        </div>
        <button type="button" onClick={() => setVoice((v) => !v)} aria-pressed={voice} className="inline-flex h-9 flex-none items-center gap-1.5 rounded-md border border-white/20 px-2.5 text-xs hover:bg-white/10">
          <Volume2 className="size-4" aria-hidden="true" /> {voice ? "Falada" : "Só texto"}
        </button>
      </div>
      <div ref={logRef} className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={m.from === "voce" ? "flex justify-end" : "flex"}>
            <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.from === "voce" ? "bg-[#2f5d8a]" : "bg-white/10"}`}>
              {m.from === "bia" ? <b className="mr-1 text-[#8cccf2]">Bia:</b> : null}{m.text}
            </div>
          </div>
        ))}
        {busy ? <p className="flex items-center gap-2 text-xs text-[#a9bdd1]"><LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />Bia está verificando…</p> : null}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); void enviar(text); }}>
        <button type="button" onClick={ouvir} disabled={!canListen || busy} aria-label={listening ? "Parar de ouvir" : "Falar"} title={canListen ? "" : "Este navegador não reconhece voz; digite a mensagem."}
          className={`inline-flex size-12 flex-none items-center justify-center rounded-full ${listening ? "animate-pulse bg-[#b4463f]" : "bg-[#8cccf2] text-[#0f2236]"} disabled:opacity-40`}>
          {listening ? <MicOff className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
        </button>
        <label htmlFor="sede-radio-texto" className="sr-only">Mensagem para a sede</label>
        <input id="sede-radio-texto" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder='Ex.: "quem está com cobrança atrasada?"' className="h-12 min-w-0 flex-1 rounded-md border border-white/20 bg-white/5 px-3 text-sm placeholder:text-[#7f97ad] focus:outline focus:outline-2 focus:outline-[#8cccf2]" />
        <button type="submit" disabled={busy || !text.trim()} aria-label="Enviar" className="inline-flex size-12 flex-none items-center justify-center rounded-md bg-white/15 hover:bg-white/25 disabled:opacity-40"><Send className="size-5" aria-hidden="true" /></button>
      </form>
    </section>
  );
}

function NovoPedido({ onDone }: { onDone: () => void }) {
  const [floor, setFloor] = useState<FloorId>("relacionamento");
  const [agent, setAgent] = useState("");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const f = floorById(floor)!;
  async function enviar(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      await post("/api/central-admin/sede/pedidos", { floor, agent: agent || f.agents[0].name, title, detail });
      setTitle(""); setDetail(""); setMsg("Pedido registrado."); onDone();
    } catch (err) { setMsg(err instanceof Error ? err.message : "Falha ao registrar."); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={enviar} className="grid gap-2 rounded-lg border border-[#d9e0e8] bg-[#f7f9fb] p-3 sm:grid-cols-2">
      <label className="text-xs font-medium text-[#3a4855]">Andar
        <select value={floor} onChange={(e) => { setFloor(e.target.value as FloorId); setAgent(""); }} className="mt-1 h-10 w-full rounded-md border border-[#cfd8e1] bg-white px-2 text-sm">
          {FLOORS.filter((x) => x.id !== "marketing").map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
      </label>
      <label className="text-xs font-medium text-[#3a4855]">Agente
        <select value={agent || f.agents[0].name} onChange={(e) => setAgent(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-[#cfd8e1] bg-white px-2 text-sm">
          {f.agents.map((a) => <option key={a.name} value={a.name}>{a.name} · {a.role}</option>)}
        </select>
      </label>
      <label className="text-xs font-medium text-[#3a4855] sm:col-span-2">O que precisa ser feito
        <input required minLength={3} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-[#cfd8e1] bg-white px-2 text-sm" placeholder={`Ex.: ${f.asks}`} />
      </label>
      <label className="text-xs font-medium text-[#3a4855] sm:col-span-2">Detalhes (opcional)
        <textarea maxLength={1200} value={detail} onChange={(e) => setDetail(e.target.value)} rows={2} className="mt-1 w-full rounded-md border border-[#cfd8e1] bg-white px-2 py-1.5 text-sm" />
      </label>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-md bg-[#17324d] px-4 text-sm font-semibold text-white disabled:opacity-50">
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}Registrar pedido
        </button>
        <p className="text-xs text-[#5b6875]" role="status">{msg ?? "Pedidos de marketing vão pelo estúdio de marketing."}</p>
      </div>
    </form>
  );
}

export function SedeDesk({ initialOrders, loadError }: { initialOrders: HqOrder[]; loadError: boolean }) {
  const [orders, setOrders] = useState<HqOrder[] | null>(loadError ? null : initialOrders);
  const [error, setError] = useState<string | null>(loadError ? "Não foi possível ler os pedidos. Tente recarregar." : null);
  const [filter, setFilter] = useState<FloorId | "todos">("todos");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/central-admin/sede/pedidos", { cache: "no-store" });
      const j = (await r.json()) as { orders?: HqOrder[]; error?: string };
      if (!r.ok) throw new Error(j.error || "Falha ao carregar.");
      setOrders(j.orders ?? []); setError(null);
    } catch (e) { setError(e instanceof Error ? e.message : "Falha ao carregar."); }
  }, []);
  async function mudar(o: HqOrder, status: HqOrderStatus) {
    setBusyId(o.id);
    try { await post(`/api/central-admin/sede/pedidos/${o.id}`, { status }); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : "Falha ao atualizar."); } finally { setBusyId(null); }
  }

  const list = (orders ?? []).filter((o) => filter === "todos" || o.floor === filter);
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] [&>*]:min-w-0">
      <Radio onChange={load} />
      <section aria-label="Pedidos da sede" className="space-y-3 rounded-[14px] border border-[#d9e0e8] bg-white p-4 md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-[#17212b]">Pedidos dos andares</h2>
          <label className="text-xs text-[#3a4855]"><span className="sr-only">Filtrar por andar</span>
            <select value={filter} onChange={(e) => setFilter(e.target.value as FloorId | "todos")} className="h-9 rounded-md border border-[#cfd8e1] bg-white px-2 text-sm">
              <option value="todos">Todos os andares</option>
              {FLOORS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
        </div>
        <NovoPedido onDone={load} />
        {error ? <p role="alert" className="rounded-md bg-[#f8e3e1] px-3 py-2 text-sm text-[#8a2f28]">{error}</p> : null}
        {orders === null && !error ? <p className="flex items-center gap-2 text-sm text-[#5b6875]"><LoaderCircle className="size-4 animate-spin" aria-hidden="true" />Carregando pedidos…</p> : null}
        {orders !== null && list.length === 0 ? <p className="text-sm text-[#5b6875]">Nenhum pedido {filter === "todos" ? "ainda" : "neste andar"}.</p> : null}
        <ul className="space-y-2">
          {list.map((o) => (
            <li key={o.id} className="rounded-lg border border-[#e3e8ee] p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${TONE[o.status]}`}>{HQ_STATUS_LABEL[o.status]}</span>
                <span className="text-xs text-[#5b6875]">{floorById(o.floor)?.name} · {o.agent} · {when(o.createdAt)}{o.source === "radio" ? " · pelo rádio" : ""}</span>
              </div>
              <p className="mt-1 break-words text-sm font-medium text-[#17212b]">{o.title}</p>
              {o.detail ? <p className="mt-0.5 break-words text-xs text-[#5b6875]">{o.detail}</p> : null}
              {HQ_NEXT[o.status].length ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {HQ_NEXT[o.status].map((s) => (
                    <button key={s} type="button" disabled={busyId === o.id} onClick={() => mudar(o, s)}
                      className={`inline-flex h-9 items-center rounded-md px-3 text-xs font-semibold disabled:opacity-50 ${s === "cancelado" ? "border border-[#cfd8e1] text-[#4b5866]" : "bg-[#17324d] text-white"}`}>
                      {ACTION[s]}
                    </button>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
