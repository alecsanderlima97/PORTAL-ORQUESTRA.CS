"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, CloudRain, LocateFixed } from "lucide-react";
import styles from "./agent-headquarters.module.css";

/*
 * Sede dos agentes (Central Admin). Ilustração da cidade com um departamento por andar.
 * A luz acompanha o horário local e o clima vem da Open-Meteo (sem chave), só depois que o
 * administrador permite usar a localização. Nomes e funções dos agentes são exemplos até a
 * ligação com os agentes reais.
 */

type Agent = { name: string; role: string; task: string; mode: "pc" | "phone" | "meeting" | "walk"; status: string };
type Dept = { name: string; summary: string; color: string; agents: Agent[] };

const DEPTS: Dept[] = [
  { name: "Recepção e formação", summary: "Agentes novos aprendem os processos antes de assumir um setor.", color: "#9fb2c8", agents: [
    { name: "Bia", role: "Recepção", task: "Recebe pedidos e encaminha ao setor certo", mode: "pc", status: "Pedido recebido" },
    { name: "Leo", role: "Em formação", task: "Aprende o fluxo de cobrança", mode: "pc", status: "Lição concluída" },
    { name: "Mia", role: "Em formação", task: "Aprende o atendimento", mode: "phone", status: "Simulando ligação" },
    { name: "Gil", role: "Segurança", task: "Confere acessos ao prédio", mode: "walk", status: "Acesso liberado" },
  ] },
  { name: "Relacionamento", summary: "Acompanha cada cliente, responde dúvidas e cuida da satisfação.", color: "#5fae84", agents: [
    { name: "Davi", role: "Carteira de clientes", task: "Confere quem está ativo em cada sistema", mode: "pc", status: "Clientes conferidos" },
    { name: "Ana", role: "Suporte", task: "Responde chamados", mode: "phone", status: "Chamado resolvido" },
    { name: "Rui", role: "Pós-venda", task: "Faz contato com clientes parados", mode: "walk", status: "Contato agendado" },
    { name: "Ema", role: "E-mails", task: "Lê e classifica a caixa de entrada", mode: "pc", status: "Caixa organizada" },
  ] },
  { name: "Financeiro e cobrança", summary: "Lê o Asaas, avisa vencimentos e acompanha pagamentos.", color: "#c9a25a", agents: [
    { name: "Clara", role: "Cobrança", task: "Avisa 5 dias antes do vencimento", mode: "pc", status: "Aviso preparado" },
    { name: "Otto", role: "Conciliação", task: "Confere pagamentos confirmados", mode: "pc", status: "Pagamento conferido" },
    { name: "Bento", role: "Inadimplência", task: "Acompanha atrasos", mode: "phone", status: "Atraso em análise" },
  ] },
  { name: "Automação", summary: "Cria e mantém rotinas entre os sistemas da Orquestra.", color: "#5aa7a0", agents: [
    { name: "Kai", role: "Integrações", task: "Sincroniza o portal com cada sistema", mode: "pc", status: "Sincronizado" },
    { name: "Ivo", role: "Monitoramento", task: "Vigia erros e lentidão", mode: "walk", status: "Sistemas no ar" },
    { name: "Lis", role: "Relatórios", task: "Gera o resumo diário", mode: "pc", status: "Resumo pronto" },
  ] },
  { name: "Consultoria", summary: "Analisa a operação dos clientes e sugere melhorias.", color: "#9a88c4", agents: [
    { name: "Teo", role: "Diagnóstico", task: "Estuda processos do cliente", mode: "meeting", status: "Diagnóstico em curso" },
    { name: "Sol", role: "Propostas", task: "Monta propostas e orçamentos", mode: "pc", status: "Proposta em revisão" },
    { name: "Iara", role: "Processos", task: "Desenha fluxos de trabalho", mode: "meeting", status: "Fluxo desenhado" },
  ] },
  { name: "Marketing e Instagram", summary: "Planeja, cria e agenda as publicações da marca.", color: "#c98aa4", agents: [
    { name: "Nina", role: "Notícias", task: "Resume as notícias do setor", mode: "pc", status: "Resumo do dia" },
    { name: "Lara", role: "Instagram", task: "Cria posts e legendas", mode: "pc", status: "Post em rascunho" },
    { name: "Zeca", role: "Agenda", task: "Programa publicações", mode: "walk", status: "Agenda revisada" },
  ] },
  { name: "Comercial e prospecção", summary: "Busca empresas do perfil certo e qualifica leads.", color: "#6f93c9", agents: [
    { name: "Max", role: "Prospecção", task: "Encontra empresas do perfil ideal", mode: "pc", status: "Lista atualizada" },
    { name: "Eva", role: "Qualificação", task: "Avalia e prioriza leads", mode: "phone", status: "Lead avaliado" },
  ] },
];

/* Área de cada andar na imagem da cidade (em % de 1280×720). Índice 0 = térreo. */
const BUILDING = { left: 34.4, width: 32 };
const FLOOR_ROWS = [
  [60.6, 9], [54.6, 6], [48.7, 6], [42.8, 6], [36.9, 6], [31, 6], [25.1, 6],
] as const;
const TERRACE = { left: 51, top: 11, width: 15, height: 12 };

/* Posições no andar (em % de 1280×720). */
const SEATS = [[40.2, 37.5], [46.6, 42], [53.4, 47], [35.4, 55], [42.3, 62], [49.5, 66.5]];
const MEET = [[24, 28], [32, 21], [24.6, 21.5], [32, 28]];
const PHONE = [[17.2, 40], [70, 46]];
const PATH = [[72, 47], [64, 58], [55, 75], [44, 74], [30, 58], [44, 30], [60, 25], [72, 47]];

type Phase = "madrugada" | "manha" | "dia" | "tarde" | "noite";
type Weather = { kind: "limpo" | "nublado" | "chuva" | "tempestade" | "neblina"; temp: number | null; label: string };

const PHASE_LABEL: Record<Phase, string> = { madrugada: "Madrugada", manha: "Manhã", dia: "Dia", tarde: "Fim de tarde", noite: "Noite" };

function phaseFor(date: Date): Phase {
  const h = date.getHours() + date.getMinutes() / 60;
  if (h < 5.5) return "madrugada";
  if (h < 8) return "manha";
  if (h < 16.5) return "dia";
  if (h < 18.5) return "tarde";
  return "noite";
}

function weatherFromCode(code: number): Weather["kind"] {
  if (code >= 95) return "tempestade";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "chuva";
  if (code === 45 || code === 48) return "neblina";
  if (code >= 2) return "nublado";
  return "limpo";
}

const KIND_LABEL: Record<Weather["kind"], string> = { limpo: "Céu limpo", nublado: "Nublado", chuva: "Chuva", tempestade: "Tempestade", neblina: "Neblina" };
const LOCATION_KEY = "orq-sede-local";

function RobotSprite({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 16 20" shapeRendering="crispEdges" aria-hidden="true">
      <rect x="7" y="0" width="2" height="3" fill="#2a3346" />
      <rect x="6" y="0" width="4" height="2" fill={color} />
      <rect x="3" y="3" width="10" height="7" fill="#eef2f8" />
      <rect x="4" y="5" width="8" height="3" fill="#13203a" />
      <rect x="5" y="6" width="2" height="1" fill="#8fe3ff" />
      <rect x="9" y="6" width="2" height="1" fill="#8fe3ff" />
      <rect x="2" y="10" width="12" height="6" fill="#eef2f8" />
      <rect x="2" y="13" width="12" height="1" fill={color} />
      <rect x="0" y="10" width="2" height="5" fill="#c3ccdb" />
      <rect x="14" y="10" width="2" height="5" fill="#c3ccdb" />
      <rect x="4" y="16" width="3" height="4" fill="#2a3346" />
      <rect x="9" y="16" width="3" height="4" fill="#2a3346" />
    </svg>
  );
}

function Rain({ heavy }: { heavy: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const drops = Array.from({ length: heavy ? 260 : 140 }, () => ({ x: Math.random(), y: Math.random(), v: 0.6 + Math.random() * 0.6 }));
    let frame = 0;
    const draw = () => {
      const { clientWidth: w, clientHeight: h } = canvas;
      if (canvas.width !== w) canvas.width = w;
      if (canvas.height !== h) canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(210,225,245,.38)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const d of drops) {
        d.y += 0.012 * d.v;
        d.x -= 0.002 * d.v;
        if (d.y > 1) { d.y = -0.05; d.x = Math.random() * 1.1; }
        ctx.moveTo(d.x * w, d.y * h);
        ctx.lineTo(d.x * w - 3, d.y * h + 14);
      }
      ctx.stroke();
      frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [heavy]);
  return <canvas ref={ref} className={styles.rain} aria-hidden="true" />;
}

export function AgentHeadquarters() {
  const [selected, setSelected] = useState<number | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherState, setWeatherState] = useState<"idle" | "loading" | "error" | "denied">("idle");
  const [ping, setPing] = useState<{ floor: number; agent: number; key: number } | null>(null);
  const officeRef = useRef<HTMLDivElement>(null);

  // Relógio: atualiza a fase do dia a cada minuto.
  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const timer = window.setInterval(tick, 60_000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, []);

  const loadWeather = useCallback(async (lat: number, lon: number) => {
    setWeatherState("loading");
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(2)}&longitude=${lon.toFixed(2)}&current=temperature_2m,weather_code&timezone=auto`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("clima");
      const data = (await response.json()) as { current?: { temperature_2m?: number; weather_code?: number } };
      const kind = weatherFromCode(Number(data.current?.weather_code ?? 0));
      setWeather({ kind, temp: typeof data.current?.temperature_2m === "number" ? Math.round(data.current.temperature_2m) : null, label: KIND_LABEL[kind] });
      setWeatherState("idle");
    } catch {
      setWeatherState("error");
    }
  }, []);

  // Clima: só usa a localização se o administrador já permitiu antes (guardada neste navegador).
  useEffect(() => {
    let saved: { lat: number; lon: number } | null = null;
    try { saved = JSON.parse(window.localStorage.getItem(LOCATION_KEY) ?? "null"); } catch { saved = null; }
    if (!saved) return;
    const { lat, lon } = saved;
    const first = window.setTimeout(() => void loadWeather(lat, lon), 0);
    const timer = window.setInterval(() => void loadWeather(lat, lon), 15 * 60_000);
    return () => { window.clearTimeout(first); window.clearInterval(timer); };
  }, [loadWeather]);

  const askLocation = () => {
    if (!("geolocation" in navigator)) { setWeatherState("error"); return; }
    setWeatherState("loading");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(2));
        const lon = Number(position.coords.longitude.toFixed(2));
        try { window.localStorage.setItem(LOCATION_KEY, JSON.stringify({ lat, lon })); } catch { /* sem armazenamento */ }
        void loadWeather(lat, lon);
      },
      () => setWeatherState("denied"),
      { maximumAge: 3_600_000, timeout: 10_000 },
    );
  };

  // Avisos discretos de atividade (um por vez, espaçados).
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      const floor = selected ?? Math.floor(Math.random() * DEPTS.length);
      setPing({ floor, agent: Math.floor(Math.random() * DEPTS[floor].agents.length), key: Date.now() });
    }, 6000);
    return () => window.clearInterval(timer);
  }, [selected]);

  // Robôs que andam pelo andar (sem re-render a cada quadro).
  useEffect(() => {
    if (selected === null || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const start = performance.now();
    const step = (time: number) => {
      officeRef.current?.querySelectorAll<HTMLElement>("[data-mode='walk']").forEach((el, index) => {
        const t = (((time - start) / 1000) * 0.03 + index * 0.37) % 1;
        const n = PATH.length - 1;
        const f = t * n;
        const k = Math.floor(f);
        const u = f - k;
        const [ax, ay] = PATH[k];
        const [bx, by] = PATH[k + 1];
        el.style.left = `${ax + (bx - ax) * u}%`;
        el.style.top = `${ay + (by - ay) * u}%`;
        el.dataset.dir = bx < ax ? "left" : "right";
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [selected]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setSelected(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const phase: Phase = now ? phaseFor(now) : "dia";
  const time = now ? now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "--:--";
  const dept = selected !== null && selected >= 0 ? DEPTS[selected] : null;
  const floorLabel = (index: number) => (index === 0 ? "Térreo" : `${index + 1}º andar`);

  let seat = 0;
  let meet = 0;
  let phone = 0;
  let walker = 0;

  return (
    <div className={styles.wrap}>
      <div className={styles.view} data-phase={phase} data-weather={weather?.kind ?? "limpo"}>
        <div className={styles.scene}>
          {/* Cidade */}
          <div
            className={styles.city}
            data-zoom={selected !== null ? "true" : "false"}
            style={selected !== null ? ({ transformOrigin: selected === -1 ? "58% 16%" : `50% ${FLOOR_ROWS[selected][0] + FLOOR_ROWS[selected][1] / 2}%`, transform: selected === -1 ? "scale(2.6)" : "scale(3)" } as CSSProperties) : undefined}
          >
            <Image src="/sede/cidade-v1.webp" alt="Ilustração de um bairro comercial com a sede da Orquestra.cs no centro e o símbolo O no terraço." fill sizes="(max-width: 1024px) 100vw, 900px" priority className={styles.img} />
            <span className={styles.light} aria-hidden="true" />
            <div className={styles.windows} aria-hidden="true">
              <Image src="/sede/cidade-v1.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 900px" className={styles.windowsImg} />
            </div>
            {selected === null ? (
              <div className={styles.hotspots}>
                {DEPTS.map((item, index) => (
                  <button
                    key={item.name}
                    type="button"
                    className={styles.floor}
                    style={{ "--c": item.color, left: `${BUILDING.left}%`, width: `${BUILDING.width}%`, top: `${FLOOR_ROWS[index][0]}%`, height: `${FLOOR_ROWS[index][1]}%` } as CSSProperties}
                    onClick={() => setSelected(index)}
                    aria-label={`${floorLabel(index)}: ${item.name}`}
                  >
                    <span>{floorLabel(index)} · {item.name}</span>
                  </button>
                ))}
                <button type="button" className={styles.floor} style={{ "--c": "#9fb2c8", left: `${TERRACE.left}%`, top: `${TERRACE.top}%`, width: `${TERRACE.width}%`, height: `${TERRACE.height}%` } as CSSProperties} onClick={() => setSelected(-1)} aria-label="Terraço com o símbolo O">
                  <span>Terraço</span>
                </button>
                {ping ? (
                  <span key={ping.key} className={styles.ping} style={{ "--c": DEPTS[ping.floor].color, left: `${BUILDING.left + BUILDING.width * 0.3}%`, top: `${FLOOR_ROWS[ping.floor][0]}%` } as CSSProperties}>
                    {DEPTS[ping.floor].agents[ping.agent].name}: {DEPTS[ping.floor].agents[ping.agent].status}
                  </span>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Andar por dentro */}
          <div ref={officeRef} className={styles.office} data-on={dept ? "true" : "false"} aria-hidden={dept ? "false" : "true"} style={dept ? ({ "--c": dept.color } as CSSProperties) : undefined}>
            <Image src="/sede/andar-v1.webp" alt="Interior do andar com mesas, cadeiras e computadores." fill sizes="(max-width: 1024px) 100vw, 900px" className={styles.img} />
            <span className={styles.light} aria-hidden="true" />
            {dept
              ? dept.agents.map((agent, index) => {
                  let pos: number[];
                  if (agent.mode === "pc") pos = SEATS[seat++ % SEATS.length];
                  else if (agent.mode === "meeting") pos = MEET[meet++ % MEET.length];
                  else if (agent.mode === "phone") pos = PHONE[phone++ % PHONE.length];
                  else pos = PATH[(walker++ * 3) % PATH.length];
                  return (
                    <div
                      key={agent.name}
                      className={styles.bot}
                      data-mode={agent.mode}
                      tabIndex={0}
                      style={{ left: `${pos[0]}%`, top: `${pos[1]}%` }}
                      aria-label={`${agent.name}, ${agent.role}: ${agent.task}`}
                    >
                      <span className={styles.tip}><b>{agent.name}</b> · {agent.role}<br />{agent.task}</span>
                      {ping && ping.floor === selected && ping.agent === index ? <span key={ping.key} className={styles.botPing}>{agent.status}</span> : null}
                      <RobotSprite color={dept.color} />
                    </div>
                  );
                })
              : null}
          </div>

          {weather && (weather.kind === "chuva" || weather.kind === "tempestade") ? <Rain heavy={weather.kind === "tempestade"} /> : null}
          <span className={styles.fog} aria-hidden="true" />

          <div className={styles.hud}>
            <span className={styles.chip}>{time} · {PHASE_LABEL[phase]}</span>
            {weather ? (
              <span className={styles.chip}><CloudRain className="size-3.5" aria-hidden="true" /> {weather.label}{weather.temp !== null ? ` · ${weather.temp} °C` : ""}</span>
            ) : (
              <button type="button" className={styles.chipButton} onClick={askLocation} disabled={weatherState === "loading"}>
                <LocateFixed className="size-3.5" aria-hidden="true" />
                {weatherState === "loading" ? "Buscando clima…" : weatherState === "denied" ? "Localização negada" : weatherState === "error" ? "Clima indisponível" : "Usar clima local"}
              </button>
            )}
          </div>

          {selected !== null ? (
            <button type="button" className={styles.back} onClick={() => setSelected(null)}>
              <ArrowLeft className="size-4" aria-hidden="true" /> Voltar para a cidade
            </button>
          ) : null}
        </div>
      </div>

      <aside className={styles.panel}>
        <div className={styles.floors}>
          <button type="button" aria-pressed={selected === -1} onClick={() => setSelected(-1)}>
            <span className={styles.lv}>Topo</span><span>Terraço</span><i style={{ background: "#9fb2c8" }} />
          </button>
          {DEPTS.map((item, index) => ({ item, index })).reverse().map(({ item, index }) => (
            <button type="button" key={item.name} aria-pressed={selected === index} onClick={() => setSelected(index)}>
              <span className={styles.lv}>{index === 0 ? "Térreo" : `${index + 1}º`}</span><span>{item.name}</span><i style={{ background: item.color }} />
            </button>
          ))}
        </div>
        <div className={styles.detail} aria-live="polite">
          {dept && selected !== null ? (
            <>
              <h2>{dept.name}</h2>
              <p className={styles.sub}>{floorLabel(selected)} · {dept.summary}</p>
              {dept.agents.map((agent) => (
                <div className={styles.agent} key={agent.name}>
                  <span className={styles.av} style={{ background: dept.color }}>{agent.name[0]}</span>
                  <div><b>{agent.name} · {agent.role}</b><span>{agent.task}</span></div>
                </div>
              ))}
            </>
          ) : selected === -1 ? (
            <>
              <h2>Terraço</h2>
              <p className={styles.sub}>Deck, plantas e o símbolo O da Orquestra.cs no topo da sede.</p>
            </>
          ) : (
            <>
              <h2>Sede dos agentes</h2>
              <p className={styles.sub}>Sete andares, um departamento em cada um. Os primeiros andares recebem os agentes que estão começando.</p>
              <p className={styles.note}>A luz da cena acompanha o horário. Com a localização liberada, o clima também acompanha o tempo real.</p>
            </>
          )}
          <p className={styles.note}>Nomes e funções de exemplo até a ligação com os agentes reais.</p>
        </div>
      </aside>
    </div>
  );
}
