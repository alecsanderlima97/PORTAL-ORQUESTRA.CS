"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Clapperboard, Film, Image as ImageIcon, LoaderCircle, Megaphone, Mic, MicOff, Mic2, Palette, PenLine, Send, Sparkles, Volume2, X } from "lucide-react";
import {
  ORDER_KINDS, ORDER_KIND_LABEL, ORDER_STATUS_LABEL, PIPELINE, STATIONS, STUDIO_DATA, estimate,
  type MarketingOrder, type OrderKind, type Station, type StationId,
} from "@/lib/marketing-studio";

/*
 * Estúdio de marketing: bancadas com dados reais da esteira de reels, pedidos e aprovações
 * (Firestore, gravados só pelo servidor) e o rádio (voz do navegador -> Bia -> bancada certa).
 */
const ICON: Record<StationId, typeof Mic> = { direcao: Clapperboard, roteiro: PenLine, design: Palette, imagens: ImageIcon, narracao: Mic2, apresentacao: Sparkles, edicao: Film, publicacao: Megaphone };
const STATUS_TONE: Record<MarketingOrder["status"], string> = {
  aguardando_aprovacao: "bg-[#fff4dc] text-[#7a5410]", na_fila: "bg-[#e5f0fb] text-[#24507a]", recusado: "bg-[#f8e3e1] text-[#8a2f28]",
  em_execucao: "bg-[#e6f4ec] text-[#2c6a47]", concluido: "bg-[#e6f4ec] text-[#2c6a47]",
};
const money = (v: number) => (v > 0 ? `US$ ${v.toFixed(2)} (estimativa)` : "sem custo");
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

type SpeechRec = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onend: (() => void) | null; onerror: (() => void) | null };
type Msg = { from: "voce" | "bia"; text: string; proposal?: { orderId: string; decision: "aprovar" | "recusar"; title: string; costUsd: number }; done?: boolean };

function falar(texto: string) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const u = new SpeechSynthesisUtterance(texto);
  u.lang = "pt-BR";
  const voz = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("pt-br"));
  if (voz) u.voice = voz;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

function Radio({ onChange }: { onChange: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bia", text: "Oi! Sou a Bia, da recepção. Fale ou digite: peço para a bancada certa, respondo o status e preparo aprovações." }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [voice, setVoice] = useState(true);
  const [canListen, setCanListen] = useState(false);
  const recRef = useRef<SpeechRec | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const w = window as unknown as { SpeechRecognition?: new () => SpeechRec; webkitSpeechRecognition?: new () => SpeechRec };
    setCanListen(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition));
  }, []);
  useEffect(() => { logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" }); }, [msgs]);

  const enviar = useCallback(async (fala: string) => {
    const t = fala.trim();
    if (!t || busy) return;
    setMsgs((m) => [...m, { from: "voce", text: t }]);
    setText("");
    setBusy(true);
    try {
      const r = await post<{ reply: string; action: string; proposal?: Msg["proposal"] }>("/api/central-admin/marketing/radio", { text: t });
      setMsgs((m) => [...m, { from: "bia", text: r.reply, proposal: r.proposal }]);
      if (voice) falar(r.reply);
      if (r.action === "pedido") onChange();
    } catch (e) {
      setMsgs((m) => [...m, { from: "bia", text: e instanceof Error ? e.message : "Falha no rádio." }]);
    } finally {
      setBusy(false);
    }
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

  async function confirmar(i: number, ok: boolean) {
    const p = msgs[i].proposal;
    if (!p) return;
    setMsgs((m) => m.map((x, k) => (k === i ? { ...x, done: true } : x)));
    if (!ok) { setMsgs((m) => [...m, { from: "bia", text: "Tudo bem, não registrei nada." }]); return; }
    try {
      await post(`/api/central-admin/marketing/pedidos/${p.orderId}`, { decision: p.decision, note: p.decision === "recusar" ? "Recusado pelo rádio" : "Aprovado pelo rádio" });
      const r = p.decision === "aprovar" ? `Aprovado: "${p.title}". Entrou na fila de execução.` : `Recusado: "${p.title}".`;
      setMsgs((m) => [...m, { from: "bia", text: r }]); if (voice) falar(r); onChange();
    } catch (e) {
      setMsgs((m) => [...m, { from: "bia", text: e instanceof Error ? e.message : "Não consegui registrar." }]);
    }
  }

  return (
    <section aria-label="Rádio da sede" className="rounded-[14px] border border-[#d9e0e8] bg-[#0f2236] p-4 text-white md:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[15px] font-semibold">Rádio · fale com o estúdio</h2>
          <p className="text-xs text-[#a9bdd1]">A Bia encaminha para a bancada certa e responde. Aprovação sempre pede o seu toque.</p>
        </div>
        <button type="button" onClick={() => setVoice((v) => !v)} aria-pressed={voice} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-white/20 px-2.5 text-xs hover:bg-white/10">
          <Volume2 className="size-4" aria-hidden="true" /> {voice ? "Resposta falada" : "Só texto"}
        </button>
      </div>
      <div ref={logRef} className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1" aria-live="polite">
        {msgs.map((m, i) => (
          <div key={i} className={m.from === "voce" ? "flex justify-end" : "flex"}>
            <div className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${m.from === "voce" ? "bg-[#2f5d8a]" : "bg-white/10"}`}>
              {m.from === "bia" ? <b className="mr-1 text-[#8cccf2]">Bia:</b> : null}{m.text}
              {m.proposal && !m.done ? (
                <div className="mt-2 flex gap-2">
                  <button type="button" onClick={() => confirmar(i, true)} className="inline-flex h-9 items-center gap-1 rounded-md bg-[#3e8a5f] px-3 text-xs font-semibold"><Check className="size-4" aria-hidden="true" />Confirmar {m.proposal.decision}</button>
                  <button type="button" onClick={() => confirmar(i, false)} className="inline-flex h-9 items-center gap-1 rounded-md border border-white/30 px-3 text-xs"><X className="size-4" aria-hidden="true" />Cancelar</button>
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {busy ? <p className="flex items-center gap-2 text-xs text-[#a9bdd1]"><LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />Bia está encaminhando…</p> : null}
      </div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); void enviar(text); }}>
        <button type="button" onClick={ouvir} disabled={!canListen || busy} aria-label={listening ? "Parar de ouvir" : "Falar"} title={canListen ? "" : "Este navegador não reconhece voz; digite a mensagem."}
          className={`inline-flex size-12 flex-none items-center justify-center rounded-full ${listening ? "animate-pulse bg-[#b4463f]" : "bg-[#8cccf2] text-[#0f2236]"} disabled:opacity-40`}>
          {listening ? <MicOff className="size-5" aria-hidden="true" /> : <Mic className="size-5" aria-hidden="true" />}
        </button>
        <label htmlFor="radio-texto" className="sr-only">Mensagem para o estúdio</label>
        <input id="radio-texto" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder='Ex.: "faz um reel da aldeia dos sinos"' className="h-12 min-w-0 flex-1 rounded-md border border-white/20 bg-white/5 px-3 text-sm placeholder:text-[#7f97ad] focus:outline focus:outline-2 focus:outline-[#8cccf2]" />
        <button type="submit" disabled={busy || !text.trim()} aria-label="Enviar" className="inline-flex size-12 flex-none items-center justify-center rounded-md bg-white/15 hover:bg-white/25 disabled:opacity-40"><Send className="size-5" aria-hidden="true" /></button>
      </form>
    </section>
  );
}

function PedidoForm({ station, onDone }: { station: Station; onDone: () => void }) {
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");
  const [kind, setKind] = useState<OrderKind>(station.id === "imagens" ? "imagem" : station.id === "publicacao" ? "legenda" : "ajuste");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const est = estimate(kind, station.id);
  async function enviar(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    try {
      await post("/api/central-admin/marketing/pedidos", { title, detail, kind, station: station.id });
      setTitle(""); setDetail(""); setMsg("Pedido criado. Aguardando sua aprovação na lista ao lado."); onDone();
    } catch (err) { setMsg(err instanceof Error ? err.message : "Falha ao criar o pedido."); } finally { setBusy(false); }
  }
  return (
    <form onSubmit={enviar} className="space-y-2 rounded-lg border border-[#d9e0e8] bg-[#f7f9fb] p-3">
      <h4 className="text-sm font-semibold text-[#17212b]">Fazer pedido para {station.agent}</h4>
      <label className="block text-xs font-medium text-[#3a4855]">Tipo
        <select value={kind} onChange={(e) => setKind(e.target.value as OrderKind)} className="mt-1 h-10 w-full rounded-md border border-[#cfd8e1] bg-white px-2 text-sm">
          {ORDER_KINDS.filter((k) => k !== "consulta").map((k) => <option key={k} value={k}>{ORDER_KIND_LABEL[k]}</option>)}
        </select>
      </label>
      <label className="block text-xs font-medium text-[#3a4855]">O que você quer
        <input required minLength={3} maxLength={140} value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 h-10 w-full rounded-md border border-[#cfd8e1] bg-white px-2 text-sm" placeholder="Ex.: reel da aldeia dos sinos" />
      </label>
      <label className="block text-xs font-medium text-[#3a4855]">Detalhes (opcional)
        <textarea maxLength={1200} value={detail} onChange={(e) => setDetail(e.target.value)} rows={2} className="mt-1 w-full rounded-md border border-[#cfd8e1] bg-white px-2 py-1.5 text-sm" />
      </label>
      <p className="text-xs text-[#5d6b77]">Estimativa: {est.minutes} min de máquina · {money(est.costUsd)}. Sem contar o tempo da sua aprovação.</p>
      <button type="submit" disabled={busy} className="inline-flex h-10 items-center gap-2 rounded-md bg-[#10243c] px-4 text-sm font-semibold text-white disabled:opacity-60">
        {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}Enviar pedido
      </button>
      {msg ? <p role="status" className="text-xs text-[#2f5d8a]">{msg}</p> : null}
    </form>
  );
}

function Bancada({ station, orders, onDone, onClose }: { station: Station; orders: MarketingOrder[]; onDone: () => void; onClose: () => void }) {
  const Icon = ICON[station.id];
  const meus = orders.filter((o) => o.station === station.id);
  const proximas = station.id === "roteiro" || station.id === "direcao"
    ? STUDIO_DATA.sementes.filter((s) => s.status === "livre").slice(0, 5).map((s) => `Semente ${s.n}: ${s.titulo} (${s.tema})`)
    : [station.next];
  return (
    <section aria-label={`Bancada de ${station.agent}`} className="rounded-[14px] border border-[#d9e0e8] bg-white p-4 md:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex size-11 items-center justify-center rounded-full bg-[#c98aa4] text-white"><Icon className="size-5" aria-hidden="true" /></span>
          <div><h3 className="text-base font-semibold text-[#17212b]">{station.agent} · {station.role}</h3><p className="text-sm text-[#5d6b77]">{station.does}</p></div>
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar bancada" className="inline-flex size-9 items-center justify-center rounded-md hover:bg-[#eef2f6]"><X className="size-4" aria-hidden="true" /></button>
      </div>
      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#7a8792]">Entrega</dt><dd className="text-[#1d2833]">{station.delivers}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#7a8792]">Ferramentas</dt><dd className="text-[#1d2833]">{station.tools.join(" · ")}</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#7a8792]">Tempo por reel</dt><dd className="text-[#1d2833]">~{station.minutes} min de máquina (medido)</dd></div>
        <div><dt className="text-xs font-semibold uppercase tracking-wide text-[#7a8792]">Custo</dt><dd className="text-[#1d2833]">{station.costNote}{station.needsApproval ? " · precisa da sua aprovação" : ""}</dd></div>
      </dl>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-[#17212b]">Próximas tarefas</h4>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-[#3a4855]">{proximas.map((p) => <li key={p}>{p}</li>)}</ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#17212b]">Histórico (reels aprovados)</h4>
            <ul className="mt-1 space-y-1 text-sm">
              {STUDIO_DATA.aprovados.map((a) => (
                <li key={a.slug} className="text-[#3a4855]"><b className="text-[#1d2833]">{a.titulo}</b> · {a.data ?? "sem data"}{a.duracao ? ` · ${a.duracao} s` : ""}
                  {station.id === "imagens" || station.id === "narracao" || station.id === "design" ? <span className="block text-xs text-[#7a8792]">{a.origem.find((o) => (station.id === "imagens" ? /Imagens|imagem/i : station.id === "narracao" ? /Voz/i : /3D|código|Ícones/i).test(o)) ?? a.resumo}</span> : null}
                  {station.id === "publicacao" && a.legenda ? <span className="block text-xs text-[#7a8792]">Legenda: {a.legenda}</span> : null}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-[#17212b]">Pedidos desta bancada</h4>
            {meus.length ? (
              <ul className="mt-1 space-y-1 text-sm">{meus.map((o) => <li key={o.id}><span className={`mr-2 rounded px-1.5 py-0.5 text-[11px] font-semibold ${STATUS_TONE[o.status]}`}>{ORDER_STATUS_LABEL[o.status]}</span>{o.title}</li>)}</ul>
            ) : <p className="mt-1 text-sm text-[#7a8792]">Nenhum pedido ainda.</p>}
          </div>
        </div>
        <PedidoForm station={station} onDone={onDone} />
      </div>
    </section>
  );
}

function Aprovacoes({ orders, onDone }: { orders: MarketingOrder[]; onDone: () => void }) {
  const pend = orders.filter((o) => o.status === "aguardando_aprovacao");
  const [motivo, setMotivo] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  async function decidir(o: MarketingOrder, decision: "aprovar" | "recusar") {
    setBusy(o.id); setErro(null);
    try { await post(`/api/central-admin/marketing/pedidos/${o.id}`, { decision, note: motivo[o.id] ?? "" }); onDone(); }
    catch (e) { setErro(e instanceof Error ? e.message : "Falha."); } finally { setBusy(null); }
  }
  return (
    <section aria-label="Aprovações" className="rounded-[14px] border border-[#d9e0e8] bg-white p-4 md:p-5">
      <h2 className="text-[15px] font-semibold text-[#17212b]">Aguardando sua aprovação <span className="text-[#7a8792]">({pend.length})</span></h2>
      {erro ? <p role="alert" className="mt-2 text-sm text-[#b4463f]">{erro}</p> : null}
      {pend.length ? (
        <ul className="mt-3 space-y-3">
          {pend.map((o) => {
            const st = STATIONS.find((s) => s.id === o.station);
            return (
              <li key={o.id} className="rounded-lg border border-[#e3e8ee] p-3">
                <p className="text-sm font-medium text-[#1d2833]">{o.title}</p>
                <p className="text-xs text-[#5d6b77]">{ORDER_KIND_LABEL[o.kind]} · {st?.agent} ({st?.role}) · {o.minutes} min · {money(o.costUsd)} · {o.source === "radio" ? "pelo rádio" : "pela tela"} · {when(o.createdAt)}</p>
                <label className="mt-2 block text-xs text-[#3a4855]">Motivo (obrigatório para recusar)
                  <input value={motivo[o.id] ?? ""} onChange={(e) => setMotivo((m) => ({ ...m, [o.id]: e.target.value }))} maxLength={300} className="mt-1 h-9 w-full rounded-md border border-[#cfd8e1] px-2 text-sm" />
                </label>
                <div className="mt-2 flex gap-2">
                  <button type="button" disabled={busy === o.id} onClick={() => decidir(o, "aprovar")} className="inline-flex h-9 items-center gap-1 rounded-md bg-[#3e8a5f] px-3 text-xs font-semibold text-white disabled:opacity-60"><Check className="size-4" aria-hidden="true" />Aprovar{o.costUsd > 0 ? ` (${money(o.costUsd)})` : ""}</button>
                  <button type="button" disabled={busy === o.id} onClick={() => decidir(o, "recusar")} className="inline-flex h-9 items-center gap-1 rounded-md border border-[#cfd8e1] px-3 text-xs font-semibold text-[#8a2f28] disabled:opacity-60"><X className="size-4" aria-hidden="true" />Recusar</button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <p className="mt-2 text-sm text-[#7a8792]">Nada pendente. Novos pedidos aparecem aqui.</p>}
    </section>
  );
}

function Entregas({ orders, igReady, onDone }: { orders: MarketingOrder[]; igReady: boolean; onDone: () => void }) {
  const lista = orders.filter((o) => o.status === "na_fila" || o.status === "em_execucao" || o.status === "concluido").slice(0, 12);
  const [legenda, setLegenda] = useState<Record<string, string>>({});
  const [confirmar, setConfirmar] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<Record<string, { ok: boolean; text: string }>>({});
  async function publicar(o: MarketingOrder) {
    setBusy(o.id);
    try {
      const r = await post<{ message: string }>(`/api/central-admin/marketing/pedidos/${o.id}/publicar`, { caption: legenda[o.id] ?? "", confirm: true });
      setMsg((m) => ({ ...m, [o.id]: { ok: true, text: r.message } })); setConfirmar(null); onDone();
    } catch (e) { setMsg((m) => ({ ...m, [o.id]: { ok: false, text: e instanceof Error ? e.message : "Falha ao publicar." } })); } finally { setBusy(null); }
  }
  return (
    <section aria-label="Execução e entregas" className="rounded-[14px] border border-[#d9e0e8] bg-white p-4 md:p-5">
      <h2 className="text-[15px] font-semibold text-[#17212b]">Execução e entregas</h2>
      <p className="mt-0.5 text-xs text-[#7a8792]">O andamento vem da sessão de produção (worker autenticado). Publicar no Instagram só acontece com o seu clique{igReady ? "." : "; a publicação ainda não está configurada no servidor."}</p>
      {lista.length === 0 ? <p className="mt-3 text-sm text-[#5d6b77]">Nenhum pedido aprovado ainda.</p> : null}
      <ul className="mt-3 space-y-3">
        {lista.map((o) => (
          <li key={o.id} className="rounded-lg border border-[#e3e8ee] p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${STATUS_TONE[o.status]}`}>{ORDER_STATUS_LABEL[o.status]}</span>
              <span className="min-w-0 break-words text-sm font-medium text-[#17212b]">{o.title}</span>
            </div>
            {o.status !== "na_fila" ? (
              <div className="mt-2">
                <div className="h-2 overflow-hidden rounded-full bg-[#e9eef3]" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={o.progress} aria-label={`Andamento de ${o.title}`}>
                  <div className="h-full bg-[#3e8a5f]" style={{ width: `${o.progress}%` }} />
                </div>
                <p className="mt-1 text-xs text-[#5d6b77]">{o.progress}% informado pela produção</p>
              </div>
            ) : null}
            {o.deliverableUrl ? <a href={o.deliverableUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block break-all text-xs font-medium text-[#2f5d8a] underline">Abrir entrega</a> : null}
            {o.publish.status === "publicado" ? <p className="mt-1 text-xs font-semibold text-[#2c6a47]">Publicado no Instagram {when(o.publish.at)}</p> : null}
            {o.publish.status === "erro" && o.publish.error ? <p className="mt-1 text-xs text-[#8a2f28]">Última tentativa: {o.publish.error}</p> : null}
            {o.status === "concluido" && o.deliverableUrl && o.publish.status !== "publicado" && igReady ? (
              <div className="mt-2 space-y-2">
                <label className="block text-xs font-medium text-[#3a4855]">Legenda do post
                  <textarea maxLength={2200} rows={3} value={legenda[o.id] ?? ""} onChange={(e) => setLegenda((l) => ({ ...l, [o.id]: e.target.value }))} className="mt-1 w-full rounded-md border border-[#cfd8e1] px-2 py-1.5 text-sm" />
                </label>
                {o.publish.status === "processando" ? <p className="text-xs text-[#7a5410]">O Instagram está processando. Publicar de novo conclui com a legenda já enviada.</p> : null}
                {confirmar === o.id ? (
                  <div className="flex flex-wrap gap-2">
                    <button type="button" disabled={busy === o.id} onClick={() => publicar(o)} className="inline-flex h-9 items-center gap-1 rounded-md bg-[#b4463f] px-3 text-xs font-semibold text-white disabled:opacity-50">
                      {busy === o.id ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : null}Confirmar: publicar agora
                    </button>
                    <button type="button" onClick={() => setConfirmar(null)} className="inline-flex h-9 items-center rounded-md border border-[#cfd8e1] px-3 text-xs">Cancelar</button>
                  </div>
                ) : (
                  <button type="button" disabled={(legenda[o.id] ?? "").trim().length < 3 && o.publish.status !== "processando"} onClick={() => setConfirmar(o.id)} className="inline-flex h-9 items-center rounded-md bg-[#17324d] px-3 text-xs font-semibold text-white disabled:opacity-50">Publicar no Instagram</button>
                )}
              </div>
            ) : null}
            {msg[o.id] ? <p role={msg[o.id].ok ? "status" : "alert"} className={`mt-1 text-xs ${msg[o.id].ok ? "text-[#2c6a47]" : "text-[#8a2f28]"}`}>{msg[o.id].text}</p> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

export function MarketingStudio({ initialOrders, loadError, igReady }: { initialOrders: MarketingOrder[]; loadError: boolean; igReady: boolean }) {
  const [orders, setOrders] = useState(initialOrders);
  const [open, setOpen] = useState<StationId | null>(null);
  const [erro, setErro] = useState(loadError);
  const recarregar = useCallback(async () => {
    try {
      const r = await fetch("/api/central-admin/marketing/pedidos", { cache: "no-store" });
      const j = (await r.json()) as { orders?: MarketingOrder[] };
      if (r.ok && j.orders) { setOrders(j.orders); setErro(false); } else setErro(true);
    } catch { setErro(true); }
  }, []);
  const station = open ? STATIONS.find((s) => s.id === open) ?? null : null;
  const ativos = orders.filter((o) => o.status !== "recusado" && o.status !== "concluido");

  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr] [&>*]:min-w-0">
        <Radio onChange={recarregar} />
        <Aprovacoes orders={orders} onDone={recarregar} />
      </div>
      {erro ? <p role="alert" className="rounded-md bg-[#f8e3e1] px-3 py-2 text-sm text-[#8a2f28]">Não consegui ler os pedidos agora. Os dados das bancadas continuam valendo.</p> : null}

      <section aria-label="Esteira de produção" className="rounded-[14px] border border-[#d9e0e8] bg-white p-4 md:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-semibold text-[#17212b]">Esteira de produção</h2>
          <span className="text-xs text-[#7a8792]">Reel completo: ~{estimate("reel", "direcao").minutes} min de máquina · {money(estimate("reel", "direcao").costUsd)}</span>
        </div>
        <ol className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
          {PIPELINE.map((step, i) => {
            const st = STATIONS.find((s) => s.id === step.id)!;
            const aqui = ativos.filter((o) => o.station === step.id);
            return (
              <li key={step.id} className="rounded-lg border border-[#e3e8ee] bg-[#f7f9fb] p-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#7a8792]">{i + 1}. {step.label}</p>
                <p className="text-sm font-medium text-[#1d2833]">{st.agent}</p>
                <p className="text-xs text-[#5d6b77]">~{st.minutes} min</p>
                {aqui.length ? aqui.slice(0, 3).map((o) => <p key={o.id} className={`mt-1 truncate rounded px-1.5 py-0.5 text-[11px] font-medium ${STATUS_TONE[o.status]}`} title={o.title}>{o.title}</p>) : <p className="mt-1 text-[11px] text-[#9aa6b1]">livre</p>}
              </li>
            );
          })}
        </ol>
        <p className="mt-3 text-xs text-[#7a8792]">Pedido aprovado entra na fila. Quem executa é a sessão de produção, que informa o andamento por um canal autenticado; a tela só mostra o que ela informou.</p>
      </section>

      <Entregas orders={orders} igReady={igReady} onDone={recarregar} />

      <section aria-label="Bancadas">
        <h2 className="mb-2 text-[15px] font-semibold text-[#17212b]">Bancadas</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {STATIONS.map((s) => {
            const Icon = ICON[s.id];
            const n = ativos.filter((o) => o.station === s.id).length;
            return (
              <li key={s.id}>
                <button type="button" onClick={() => setOpen(open === s.id ? null : s.id)} aria-expanded={open === s.id}
                  className={`flex h-full w-full items-start gap-3 rounded-[12px] border bg-white p-3 text-left hover:border-[#2f5d8a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2f5d8a] ${open === s.id ? "border-[#2f5d8a]" : "border-[#d9e0e8]"}`}>
                  <span className="inline-flex size-10 flex-none items-center justify-center rounded-full bg-[#c98aa4] text-white"><Icon className="size-5" aria-hidden="true" /></span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#17212b]">{s.agent} · {s.role}</span>
                    <span className="block text-xs text-[#5d6b77]">{s.tools.slice(0, 2).join(" · ")}</span>
                    <span className="mt-1 block text-xs font-medium text-[#2f5d8a]">{n ? `${n} pedido(s) em aberto` : s.next}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>
      {station ? <Bancada station={station} orders={orders} onDone={recarregar} onClose={() => setOpen(null)} /> : null}
      <p className="text-xs text-[#7a8792]">Histórico e próximas tarefas vêm do repositório (marketing/reels), atualizados em {new Date(STUDIO_DATA.atualizadoEm + "T12:00:00").toLocaleDateString("pt-BR")}. Tempos medidos nas produções; custos são estimativas.</p>
    </div>
  );
}
