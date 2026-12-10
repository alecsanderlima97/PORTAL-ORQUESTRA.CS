"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, CloudRain, LocateFixed, Minus, Plus, ScanSearch } from "lucide-react";
import styles from "./agent-headquarters.module.css";
import type { FloorReport, HeadquartersReport } from "@/lib/headquarters-report";
import type { AgentLiveState } from "@/lib/agent-state";
import { PersonSprite, PixelFinance, type Look } from "./pixel-floor";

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
    { name: "Gil", role: "Portaria", task: "Confere quem entrou em cada sistema, no Portal e nos sites", mode: "walk", status: "Acessos conferidos" },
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
  { name: "Design e criação", summary: "Cria imagens, vídeos e telas na marca de cada cliente, sempre com o custo aprovado antes.", color: "#d08a5c", agents: [
    { name: "Íris", role: "Direção de arte", task: "Define cores, fontes e estilo de cada marca", mode: "meeting", status: "Guia de marca revisado" },
    { name: "Duda", role: "Imagens", task: "Gera imagens para os sites com custo aprovado", mode: "pc", status: "Imagem aguardando aprovação" },
    { name: "Vini", role: "Vídeos", task: "Monta vídeos curtos e reels", mode: "pc", status: "Vídeo em rascunho" },
    { name: "Gabi", role: "Interfaces", task: "Revisa telas, contraste e acessibilidade", mode: "walk", status: "Tela revisada" },
  ] },
  { name: "Comercial e prospecção", summary: "Busca empresas do perfil certo e qualifica leads.", color: "#6f93c9", agents: [
    { name: "Max", role: "Prospecção", task: "Encontra empresas do perfil ideal", mode: "pc", status: "Lista atualizada" },
    { name: "Eva", role: "Qualificação", task: "Avalia e prioriza leads", mode: "phone", status: "Lead avaliado" },
  ] },
];

/* Área de cada andar na imagem da cidade (em % de 1280×720). Índice 0 = térreo. */
const BUILDING = { left: 34.4, width: 32 };
const FLOOR_ROWS = [
  [60.6, 9], [54.5, 6], [48.5, 6], [42.5, 6], [36.4, 6], [30.4, 6], [24.4, 6], [18.4, 6],
] as const;
const TERRACE = { left: 51, top: 5, width: 15, height: 12 };

/* Posições no andar (em % de 1280×720). */
const SEATS = [[40.2, 37.5], [46.6, 42], [53.4, 47], [35.4, 55], [42.3, 62], [49.5, 66.5]];
const MEET = [[24, 28], [32, 21], [24.6, 21.5], [32, 28]];
const PHONE = [[17.2, 40], [70, 46]];
const PATH = [[72, 47], [64, 58], [55, 75], [44, 74], [30, 58], [44, 30], [60, 25], [72, 47]];

/*
 * Cenário de cada andar. Telas e banners são desenhados em vetor por cima da imagem (ficam nítidos no zoom)
 * e mostram dados reais do relatório da central. Coordenadas em px de 1280×720:
 * (x, y) = canto superior esquerdo, (ux, uy) = borda de cima, vh = altura.
 */
type Panel = { x: number; y: number; ux: number; uy: number; vh: number } & (
  | { kind: "metric"; index: number }
  | { kind: "list" }
  | { kind: "agent"; index: number }
  | { kind: "banner"; lines: string[]; fill?: string; ink: string }
);
type Scene = { pixel?: "financeiro"; img: string; alt: string; seats: number[][]; meet: number[][]; phone: number[][]; path: number[][]; panels: Panel[] };

const DEFAULT_SCENE: Scene = { img: "/sede/andar-v1.webp", alt: "Interior do andar com mesas, cadeiras e computadores.", seats: SEATS, meet: MEET, phone: PHONE, path: PATH, panels: [] };

const SCENES: Partial<Record<number, Scene>> = {
  2: {
    pixel: "financeiro",
    img: "/sede/andar-financeiro.webp",
    alt: "Andar do financeiro: três mesas com papéis, calculadoras e monitores, arquivos, cofre e uma TV na parede.",
    seats: [[16.25, 61], [83.75, 61]],
    meet: [[5.6, 89], [20.6, 89], [13, 80]],
    phone: [[50, 83], [76, 28.5]],
    path: [[30, 45], [70, 45], [92, 70], [70, 96], [30, 96], [8, 70], [30, 45]],
    panels: [
      { kind: "metric", index: 0, x: 292, y: 237, ux: 61, uy: 21, vh: 32 },
      { kind: "metric", index: 1, x: 762, y: 275, ux: 63, uy: 22, vh: 32 },
      { kind: "metric", index: 2, x: 586, y: 381, ux: 68, uy: 25, vh: 35 },
      { kind: "list", x: 720, y: 96, ux: 67, uy: 25, vh: 42 },
    ],
  },
  4: {
    img: "/sede/andar-consultoria.webp",
    alt: "Andar da consultoria: sala de reunião envidraçada com mesa longa e tela, quadro com notas, flip chart e duas mesas de trabalho.",
    seats: [[28.3, 59], [25.6, 31]],
    meet: [[44.9, 46.5], [51.2, 53.5], [48, 50.5], [57.4, 47]],
    phone: [[15.6, 35.4], [14, 41.7]],
    path: [[22, 45], [34, 62], [62, 66], [72, 50], [62, 34], [40, 30], [22, 45]],
    panels: [
      { kind: "agent", index: 0, x: 677, y: 190, ux: 75, uy: 33, vh: 52 },
      { kind: "agent", index: 1, x: 382, y: 321, ux: 36, uy: 15, vh: 21 },
      { kind: "agent", index: 2, x: 365, y: 133, ux: 35, uy: 14, vh: 21 },
    ],
  },
  5: {
    img: "/sede/andar-marketing.webp",
    alt: "Andar de marketing: pufes, sofá, estúdio com ring light, banners da Orquestra.cs, mural de fotos e mesa alta com dois monitores.",
    seats: [[40.4, 46.5], [48.2, 51]],
    meet: [[40.6, 55.6], [53.1, 58.3], [48.4, 65.3], [41.4, 63.9]],
    phone: [[18, 38.9], [32.8, 27]],
    path: [[30, 50], [36, 70], [60, 70], [66, 52], [56, 36], [30, 50]],
    panels: [
      { kind: "banner", lines: ["Orquestra", ".cs"], ink: "#eaf4ff", x: 524, y: 72, ux: 40, uy: 14, vh: 104 },
      { kind: "banner", lines: ["Tecnologia", "completa", "para sua", "operação"], ink: "#0b2a4a", x: 576, y: 97, ux: 41, uy: 14, vh: 100 },
      { kind: "banner", lines: ["Marketing", "e", "Instagram"], ink: "#eaf4ff", x: 631, y: 112, ux: 40, uy: 12, vh: 106 },
      { kind: "banner", lines: ["Orquestra.cs"], ink: "#7a3550", x: 720, y: 104, ux: 84, uy: 26, vh: 22 },
      { kind: "agent", index: 0, x: 538, y: 215, ux: 45, uy: 16, vh: 34 },
      { kind: "agent", index: 1, x: 613, y: 243, ux: 44, uy: 14, vh: 34 },
    ],
  },
};

/* Aparência de cada agente nos andares em pixel (ano 2070: humanos, ciborgues e robôs). */
const H = (hair: Look["hair"], skin: string, hairColor: string): Look => ({ kind: "human", hair, skin, hairColor });
const C = (hair: Look["hair"], skin: string, hairColor: string): Look => ({ kind: "cyborg", hair, skin, hairColor });
const ROBOT: Look = { kind: "robot", hair: "short", skin: "#e8bb92", hairColor: "#000" };
const LOOKS: Record<string, Look> = {
  Bia: C("long", "#e8bb92", "#c0743a"), Leo: H("short", "#c68e64", "#1f1410"), Mia: H("bun", "#8d5a3b", "#1f1410"), Gil: ROBOT,
  Davi: H("short", "#8d5a3b", "#1f1410"), Ana: C("long", "#e8bb92", "#3b2a1e"), Rui: ROBOT, Ema: H("long", "#f0c8a0", "#d9b15a"),
  Clara: C("long", "#e8bb92", "#5a3a22"), Otto: H("short", "#c68e64", "#2a1a12"), Bento: ROBOT,
  Kai: C("short", "#c68e64", "#1f1410"), Ivo: ROBOT, Lis: H("bun", "#e8bb92", "#7a2f22"),
  Teo: H("short", "#f0c8a0", "#5a3a22"), Sol: C("long", "#8d5a3b", "#1f1410"), Iara: H("long", "#c68e64", "#1f1410"),
  Nina: H("bun", "#8d5a3b", "#1f1410"), Lara: C("long", "#f0c8a0", "#3b2a1e"), Zeca: ROBOT,
  "Íris": C("bun", "#e8bb92", "#c0743a"), Duda: H("long", "#c68e64", "#2a1a12"), Vini: H("short", "#8d5a3b", "#1f1410"), Gabi: ROBOT,
  Max: C("short", "#e8bb92", "#3b2a1e"), Eva: H("long", "#8d5a3b", "#1f1410"),
};

const TONE_INK = { ok: "#7ee0a6", atencao: "#f2c46b", alerta: "#ff8a80", neutro: "#d7e6f5" } as const;

function cut(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/* Desenha as telas de um andar em SVG, sobre a imagem, com a mesma regra de corte (cover) da foto. */
function ScenePanels({ panels, floor, dept }: { panels: Panel[]; floor: FloorReport | undefined; dept: Dept }) {
  if (!panels.length) return null;
  return (
    <svg className={styles.panels} viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      {panels.map((p, i) => {
        const W = 200;
        const H = (W * p.vh) / Math.hypot(p.ux, p.uy);
        const transform = `matrix(${p.ux / W} ${p.uy / W} 0 ${p.vh / H} ${p.x} ${p.y})`;
        if (p.kind === "banner") {
          const size = Math.min(W / Math.max(...p.lines.map((l) => l.length)) * 1.55, (H / p.lines.length) * 0.62);
          const top = H / 2 - ((p.lines.length - 1) * size * 1.15) / 2;
          return (
            <g key={i} transform={transform}>
              {p.lines.map((line, k) => (
                <text key={k} x={W / 2} y={top + k * size * 1.15} fontSize={size} fill={p.ink} textAnchor="middle" dominantBaseline="middle" fontWeight={700}>{line}</text>
              ))}
            </g>
          );
        }
        let title = "";
        let value = "";
        let ink: string = TONE_INK.neutro;
        let lines: { text: string; ink: string }[] = [];
        if (p.kind === "metric") {
          const metric = floor?.metrics[p.index];
          title = metric?.label ?? "Sem dados";
          value = metric?.value ?? "—";
          ink = TONE_INK[metric?.tone ?? "neutro"];
        } else if (p.kind === "list") {
          title = floor?.itemsTitle ?? "Movimento";
          lines = (floor?.items ?? []).slice(0, 3).map((item) => ({ text: `${cut(item.title, 22)} · ${cut(item.detail, 16)}`, ink: TONE_INK[item.tone] }));
          if (!lines.length) lines = [{ text: cut(floor?.empty ?? "Sem movimento agora", 40), ink: TONE_INK.ok }];
        } else {
          const agent = dept.agents[p.index];
          title = agent ? `${agent.name} · ${agent.role}` : "";
          lines = agent ? [{ text: cut(agent.task, 34), ink: TONE_INK.neutro }, { text: cut(agent.status, 34), ink: TONE_INK.ok }] : [];
        }
        return (
          <g key={i} transform={transform}>
            <rect width={W} height={H} fill="#07121f" opacity={0.94} />
            <rect width={W} height={H * 0.2} fill={dept.color} opacity={0.35} />
            <text x={8} y={H * 0.13} fontSize={H * 0.11} fill="#eaf4ff" dominantBaseline="middle" fontWeight={600}>{cut(title, 30)}</text>
            {p.kind === "metric" ? (
              <text x={8} y={H * 0.6} fontSize={Math.min(H * 0.3, (W - 16) / Math.max(value.length, 6) * 1.7)} fill={ink} dominantBaseline="middle" fontWeight={700}>{value}</text>
            ) : (
              lines.map((line, k) => (
                <text key={k} x={8} y={H * (0.36 + k * 0.2)} fontSize={H * 0.1} fill={line.ink} dominantBaseline="middle">{line.text}</text>
              ))
            )}
          </g>
        );
      })}
    </svg>
  );
}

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

const MODE_LABEL: Record<Agent["mode"], string> = { pc: "No computador", phone: "Ao telefone", meeting: "Em reunião", walk: "Circulando" };
const KIND_LABEL: Record<Weather["kind"], string> = { limpo: "Céu limpo", nublado: "Nublado", chuva: "Chuva", tempestade: "Tempestade", neblina: "Neblina" };
const LOCATION_KEY = "orq-sede-local";

function RobotSprite({ color, id }: { color: string; id: string }) {
  const body = `rb-body-${id}`;
  const visor = `rb-visor-${id}`;
  return (
    <svg viewBox="0 0 40 66" aria-hidden="true" className={styles.robot}>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset=".55" stopColor="#e4e9ef" />
          <stop offset="1" stopColor="#b9c3ce" />
        </linearGradient>
        <linearGradient id={visor} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2a38" />
          <stop offset="1" stopColor="#070b10" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="63.5" rx="11" ry="2.2" fill="rgba(0,0,0,.28)" />
      {/* pernas */}
      <g className={styles.legL}><rect x="14" y="44" width="5" height="16" rx="2.5" fill="#3a4654" /><rect x="13" y="58" width="7" height="4" rx="2" fill="#26303b" /></g>
      <g className={styles.legR}><rect x="21" y="44" width="5" height="16" rx="2.5" fill="#3a4654" /><rect x="20" y="58" width="7" height="4" rx="2" fill="#26303b" /></g>
      {/* braços */}
      <g className={styles.armL}><rect x="5.5" y="26" width="5" height="15" rx="2.5" fill={`url(#${body})`} /><circle cx="8" cy="42" r="2.2" fill="#3a4654" /></g>
      <g className={styles.armR}><rect x="29.5" y="26" width="5" height="15" rx="2.5" fill={`url(#${body})`} /><circle cx="32" cy="42" r="2.2" fill="#3a4654" /><rect className={styles.phone} x="30" y="36" width="4" height="7" rx="1" fill="#111820" /></g>
      {/* tronco */}
      <path d="M11 26 Q11 23 14 23 H26 Q29 23 29 26 L28 44 Q28 47 25 47 H15 Q12 47 12 44 Z" fill={`url(#${body})`} />
      <rect x="15" y="31" width="10" height="2.4" rx="1.2" fill={color} />
      <circle cx="20" cy="38" r="1.6" fill={color} opacity=".75" />
      {/* cabeça */}
      <rect x="18.2" y="19" width="3.6" height="5" rx="1.5" fill="#3a4654" />
      <rect x="9" y="3" width="22" height="17" rx="8" fill={`url(#${body})`} />
      <rect x="11.5" y="7" width="17" height="9" rx="4.5" fill={`url(#${visor})`} />
      <g className={styles.eyes}>
        <rect x="14.5" y="10" width="3.6" height="2.6" rx="1.3" fill="#8fe8ff" />
        <rect x="21.9" y="10" width="3.6" height="2.6" rx="1.3" fill="#8fe8ff" />
      </g>
      <rect x="19.3" y="0" width="1.4" height="3.5" fill="#8794a3" />
      <circle cx="20" cy="0.9" r="1.4" fill={color} />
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

/* Vida na cidade: carros à noite, sombras de nuvens de dia e eventos no céu sorteados. */
type SkyEvent = { kind: "aves" | "aviao" | "helicoptero"; key: number; top: number; dur: number; rtl: boolean };
const LANES = [
  { from: [87.5, 41], to: [64, 101], tail: false },
  { from: [80, 101], to: [91, 40], tail: true },
] as const;

function CityLife({ phase }: { phase: Phase }) {
  const carsRef = useRef<HTMLDivElement>(null);
  const [sky, setSky] = useState<SkyEvent | null>(null);
  const night = phase === "noite" || phase === "madrugada" || phase === "tarde";

  // Carros na avenida (só com luz baixa). Posição escrita direto no DOM.
  useEffect(() => {
    const box = carsRef.current;
    if (!box || !night || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cars = Array.from(box.children) as HTMLElement[];
    const state = cars.map((_, i) => ({ lane: i % 2, t: Math.random(), speed: 0.018 + Math.random() * 0.02, wait: 0 }));
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      state.forEach((car, i) => {
        const el = cars[i];
        if (car.wait > 0) { car.wait -= dt; el.style.opacity = "0"; return; }
        car.t += car.speed * dt;
        if (car.t >= 1) { car.t = 0; car.wait = 2 + Math.random() * 9; car.speed = 0.018 + Math.random() * 0.02; }
        const lane = LANES[car.lane];
        const x = lane.from[0] + (lane.to[0] - lane.from[0]) * car.t;
        const y = lane.from[1] + (lane.to[1] - lane.from[1]) * car.t;
        const near = (y - 40) / 60;
        el.style.left = `${x}%`;
        el.style.top = `${y}%`;
        el.style.scale = String(0.35 + near * 0.9);
        el.style.opacity = String(Math.min(1, 0.4 + near));
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [night]);

  // Céu: um evento por vez, em intervalos e ordem variados.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    let lastKind = "";
    const schedule = () => {
      timer = window.setTimeout(() => {
        const options: SkyEvent["kind"][] = (night ? ["aviao", "helicoptero", "aviao"] : ["aves", "aviao", "aves", "helicoptero"]).filter((k) => k !== lastKind) as SkyEvent["kind"][];
        const kind = options[Math.floor(Math.random() * options.length)];
        lastKind = kind;
        setSky({ kind, key: Date.now(), top: 2 + Math.random() * 12, dur: kind === "aves" ? 14 + Math.random() * 8 : 22 + Math.random() * 16, rtl: Math.random() < 0.5 });
        schedule();
      }, 18_000 + Math.random() * 40_000);
    };
    const first = window.setTimeout(() => {
      setSky({ kind: night ? "aviao" : "aves", key: Date.now(), top: 6, dur: 18, rtl: false });
      schedule();
    }, 4000);
    return () => { window.clearTimeout(first); window.clearTimeout(timer); };
  }, [night]);

  return (
    <div className={styles.life} aria-hidden="true">
      {!night ? (<><span className={styles.cloudShadow} /><span className={`${styles.cloudShadow} ${styles.cloudShadow2}`} /></>) : null}
      {night ? (
        <div ref={carsRef}>
          {Array.from({ length: 7 }, (_, i) => (
            <span key={i} className={styles.car} data-tail={LANES[i % 2].tail ? "true" : "false"}><i /><i /></span>
          ))}
        </div>
      ) : null}
      {sky ? (
        <span key={sky.key} className={styles.sky} data-kind={sky.kind} data-night={night ? "true" : "false"} data-rtl={sky.rtl ? "true" : "false"} style={{ top: `${sky.top}%`, animationDuration: `${sky.dur}s` }}>
          {sky.kind === "aves" ? (
            <svg viewBox="0 0 60 20"><path d="M2 8 q4 -5 8 0 q4 -5 8 0 M24 12 q3 -4 6 0 q3 -4 6 0 M40 5 q4 -5 8 0 q4 -5 8 0 M16 16 q3 -3 6 0 q3 -3 6 0" /></svg>
          ) : sky.kind === "aviao" ? (
            <svg viewBox="0 0 40 12"><path d="M2 6 L30 5 Q38 5 38 6 Q38 7 30 7 Z M14 6 L22 0 L25 0 L20 6 Z M14 6 L22 12 L25 12 L20 6 Z M3 6 L5 2 L7 2 L7 6 Z" /><circle className={styles.blink} cx="38" cy="6" r="1.4" /></svg>
          ) : (
            <svg viewBox="0 0 40 16"><path d="M6 4 H34 M20 4 V6" /><ellipse cx="18" cy="10" rx="7" ry="4" /><path d="M24 10 H36 L38 7" /><circle className={styles.blink} cx="18" cy="14" r="1.2" /></svg>
          )}
        </span>
      ) : null}
    </div>
  );
}

const TONE_CLASS: Record<string, string> = { ok: "toneOk", atencao: "toneWarn", alerta: "toneAlert", neutro: "toneNeutral" };

function FloorReportView({ data }: { data: HeadquartersReport["floors"][number] }) {
  return (
    <div className={styles.report}>
      {data.metrics.length ? (
        <dl className={styles.metrics}>
          {data.metrics.map((m) => (
            <div key={m.label} className={m.tone ? styles[TONE_CLASS[m.tone]] : undefined}>
              <dt>{m.label}</dt>
              <dd>{m.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {data.items.length ? (
        <>
          {data.itemsTitle ? <h3 className={styles.sectionTitle}>{data.itemsTitle}</h3> : null}
          <ul className={styles.items}>
            {data.items.map((item) => (
              <li key={`${item.title}-${item.detail}`} className={styles[TONE_CLASS[item.tone]]}>
                <i aria-hidden="true" />
                <span><b>{item.title}</b>{item.detail}</span>
              </li>
            ))}
          </ul>
        </>
      ) : data.empty ? (
        <p className={styles.note}>{data.empty}</p>
      ) : null}
    </div>
  );
}

function agoLabel(iso: string | null) {
  if (!iso) return "";
  const minutes = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
  if (minutes < 1) return "agora";
  if (minutes < 60) return `há ${minutes} min`;
  const hours = Math.round(minutes / 60);
  return hours < 24 ? `há ${hours} h` : `há ${Math.round(hours / 24)} dia(s)`;
}

const LIVE_TONE = { ok: styles.screenOk, atencao: styles.screenWarn, erro: styles.screenAlert } as const;
const ITEM_TONE = { ok: styles.screenOk, atencao: styles.screenWarn, alerta: styles.screenAlert } as const;

export function AgentHeadquarters({ report, live }: { report?: HeadquartersReport; live?: Record<string, AgentLiveState> }) {
  const [selected, setSelected] = useState<number | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<Weather | null>(null);
  const [weatherState, setWeatherState] = useState<"idle" | "loading" | "error" | "denied">("idle");
  const [ping, setPing] = useState<{ floor: number; agent: number; key: number } | null>(null);
  const officeRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const panRef = useRef<HTMLDivElement>(null);
  const zoomRef = useRef({ s: 1, x: 0, y: 0 });
  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const gestureRef = useRef<{ moved: boolean; dist: number; lastX: number; lastY: number }>({ moved: false, dist: 0, lastX: 0, lastY: 0 });
  const [focus, setFocus] = useState<number | null>(null);
  const [zoomed, setZoomed] = useState(false);

  // Zoom livre: escreve o transform direto no elemento (sem re-render a cada movimento).
  const applyZoom = useCallback((next: { s: number; x: number; y: number }, animate = false) => {
    const vp = viewportRef.current;
    const pan = panRef.current;
    if (!vp || !pan) return;
    const w = vp.clientWidth;
    const h = vp.clientHeight;
    const s = Math.min(5, Math.max(1, next.s));
    const x = Math.min(0, Math.max(w - w * s, next.x));
    const y = Math.min(0, Math.max(h - h * s, next.y));
    zoomRef.current = { s, x, y };
    pan.style.transition = animate ? "transform 700ms cubic-bezier(.4, 0, .2, 1)" : "none";
    pan.style.transform = `translate(${x}px, ${y}px) scale(${s})`;
    setZoomed(s > 1.01);
  }, []);

  const zoomAt = useCallback((factor: number, px?: number, py?: number, animate = false) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const { s, x, y } = zoomRef.current;
    const cx = px ?? vp.clientWidth / 2;
    const cy = py ?? vp.clientHeight / 2;
    const s2 = Math.min(5, Math.max(1, s * factor));
    applyZoom({ s: s2, x: cx - (cx - x) * (s2 / s), y: cy - (cy - y) * (s2 / s) }, animate);
  }, [applyZoom]);

  const resetZoom = useCallback(() => applyZoom({ s: 1, x: 0, y: 0 }, true), [applyZoom]);

  // Roda do mouse (passivo desligado para não rolar a página enquanto aproxima).
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = vp.getBoundingClientRect();
      zoomAt(Math.exp(-event.deltaY * 0.0015), event.clientX - rect.left, event.clientY - rect.top);
    };
    vp.addEventListener("wheel", onWheel, { passive: false });
    return () => vp.removeEventListener("wheel", onWheel);
  }, [zoomAt]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const g = gestureRef.current;
    g.moved = false;
    g.lastX = event.clientX;
    g.lastY = event.clientY;
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      g.dist = Math.hypot(a.x - b.x, a.y - b.y);
    }
  };

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(event.pointerId)) return;
    pointersRef.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const g = gestureRef.current;
    const vp = viewportRef.current;
    if (!vp) return;
    if (pointersRef.current.size === 2) {
      const [a, b] = [...pointersRef.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const rect = vp.getBoundingClientRect();
      if (g.dist > 0) zoomAt(dist / g.dist, (a.x + b.x) / 2 - rect.left, (a.y + b.y) / 2 - rect.top);
      g.dist = dist;
      g.moved = true;
      return;
    }
    const dx = event.clientX - g.lastX;
    const dy = event.clientY - g.lastY;
    if (!g.moved && Math.hypot(dx, dy) < 4) return;
    if (!g.moved) vp.setPointerCapture(event.pointerId);
    g.moved = true;
    g.lastX = event.clientX;
    g.lastY = event.clientY;
    const { s, x, y } = zoomRef.current;
    applyZoom({ s, x: x + dx, y: y + dy });
  };

  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(event.pointerId);
    if (pointersRef.current.size < 2) gestureRef.current.dist = 0;
  };

  // Um arraste não vira clique em andar ou mesa.
  const onClickCapture = (event: React.MouseEvent) => {
    if (gestureRef.current.moved) {
      event.stopPropagation();
      event.preventDefault();
      gestureRef.current.moved = false;
    }
  };

  const onDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    zoomAt(2, event.clientX - rect.left, event.clientY - rect.top, true);
  };

  // Aproximar da mesa: centraliza o agente bem de perto.
  const focusAgent = (index: number, pos: number[]) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const s = 4.2;
    const w = vp.clientWidth;
    const h = vp.clientHeight;
    applyZoom({ s, x: w * 0.42 - (pos[0] / 100) * w * s, y: h * 0.6 - (pos[1] / 100) * h * s }, true);
    setFocus(index);
  };

  const leaveFocus = () => {
    setFocus(null);
    resetZoom();
  };

  const openFloor = (index: number | null) => {
    setFocus(null);
    applyZoom({ s: 1, x: 0, y: 0 });
    setSelected(index);
  };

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
    const path = (selected >= 0 && SCENES[selected]?.path) || PATH;
    const step = (time: number) => {
      officeRef.current?.querySelectorAll<HTMLElement>("[data-mode='walk']").forEach((el, index) => {
        const t = ((((Math.max(0, time - start) / 1000) * 0.03 + index * 0.37) % 1) + 1) % 1;
        const n = path.length - 1;
        const f = t * n;
        const k = Math.min(Math.floor(f), n - 1);
        const u = f - k;
        const [ax, ay] = path[k];
        const [bx, by] = path[k + 1];
        el.style.left = `${ax + (bx - ax) * u}%`;
        el.style.top = `${ay + (by - ay) * u}%`;
        el.dataset.dir = bx < ax ? "left" : "right";
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [selected]);

  const openFloorRef = useRef(openFloor);
  useEffect(() => { openFloorRef.current = focus !== null ? () => leaveFocus() : openFloor; });
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") openFloorRef.current(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const phase: Phase = now ? phaseFor(now) : "dia";
  const time = now ? now.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }) : "--:--";
  const dept = selected !== null && selected >= 0 ? DEPTS[selected] : null;
  const floorLabel = (index: number) => (index === 0 ? "Térreo" : `${index + 1}º andar`);

  const scene = (selected !== null && SCENES[selected]) || DEFAULT_SCENE;
  let seat = 0;
  let meet = 0;
  let phone = 0;
  let walker = 0;

  return (
    <div className={styles.wrap}>
      <div className={styles.view} data-phase={phase} data-weather={weather?.kind ?? "limpo"}>
        <div
          ref={viewportRef}
          className={styles.scene}
          data-zoomed={zoomed ? "true" : "false"}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
          onDoubleClick={onDoubleClick}
        >
          <div ref={panRef} className={styles.pan}>
          {/* Cidade */}
          <div
            className={styles.city}
            data-zoom={selected !== null ? "true" : "false"}
            style={selected !== null ? ({ transformOrigin: selected === -1 ? "58% 11%" : `50% ${FLOOR_ROWS[selected][0] + FLOOR_ROWS[selected][1] / 2}%`, transform: selected === -1 ? "scale(2.6)" : "scale(3)" } as CSSProperties) : undefined}
          >
            <Image src="/sede/cidade-v2.webp" alt="Ilustração de um bairro comercial com a sede da Orquestra.cs no centro e o símbolo O no terraço." fill sizes="(max-width: 1024px) 200vw, 1920px" priority className={styles.img} />
            <span className={styles.light} aria-hidden="true" />
            <CityLife phase={phase} />
            <div className={styles.windows} aria-hidden="true">
              <Image src="/sede/cidade-v2.webp" alt="" fill sizes="(max-width: 1024px) 200vw, 1920px" className={styles.windowsImg} />
            </div>
            {selected === null ? (
              <div className={styles.hotspots}>
                {DEPTS.map((item, index) => (
                  <button
                    key={item.name}
                    type="button"
                    className={styles.floor}
                    style={{ "--c": item.color, left: `${BUILDING.left}%`, width: `${BUILDING.width}%`, top: `${FLOOR_ROWS[index][0]}%`, height: `${FLOOR_ROWS[index][1]}%` } as CSSProperties}
                    onClick={() => openFloor(index)}
                    aria-label={`${floorLabel(index)}: ${item.name}`}
                  >
                    <span>{floorLabel(index)} · {item.name}</span>
                  </button>
                ))}
                <button type="button" className={styles.floor} style={{ "--c": "#9fb2c8", left: `${TERRACE.left}%`, top: `${TERRACE.top}%`, width: `${TERRACE.width}%`, height: `${TERRACE.height}%` } as CSSProperties} onClick={() => openFloor(-1)} aria-label="Terraço com o símbolo O">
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
            {scene.pixel && dept ? (
              <PixelFinance floor={selected !== null ? report?.floors[selected] : undefined} accent={dept.color} />
            ) : (
              <>
                <Image key={scene.img} src={scene.img} alt={scene.alt} fill sizes="(max-width: 1024px) 200vw, 1920px" className={styles.img} />
                {dept ? <ScenePanels panels={scene.panels} floor={selected !== null ? report?.floors[selected] : undefined} dept={dept} /> : null}
              </>
            )}
            <span className={styles.light} aria-hidden="true" />
            {dept
              ? dept.agents.map((agent, index) => {
                  let pos: number[];
                  if (agent.mode === "pc") pos = scene.seats[seat++ % scene.seats.length];
                  else if (agent.mode === "meeting") pos = scene.meet[meet++ % scene.meet.length];
                  else if (agent.mode === "phone") pos = scene.phone[phone++ % scene.phone.length];
                  else pos = scene.path[(walker++ * 3) % scene.path.length];
                  return (
                    <button
                      type="button"
                      key={agent.name}
                      className={styles.bot}
                      data-mode={agent.mode}
                      data-focus={focus === index ? "true" : "false"}
                      style={{ left: `${pos[0]}%`, top: `${pos[1]}%`, ...(scene.pixel ? { width: "3.4%" } : null) }}
                      onClick={() => focusAgent(index, pos)}
                      aria-label={`Aproximar da mesa de ${agent.name}, ${agent.role}: ${agent.task}`}
                    >
                      <span className={styles.tip}><b>{agent.name}</b> · {agent.role}<br />{agent.task}</span>
                      {ping && ping.floor === selected && ping.agent === index ? <span key={ping.key} className={styles.botPing}>{agent.status}</span> : null}
                      {scene.pixel ? <PersonSprite color={dept.color} look={LOOKS[agent.name] ?? ROBOT} /> : <RobotSprite color={dept.color} id={`${selected}-${index}`} />}
                    </button>
                  );
                })
              : null}
          </div>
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
            <button type="button" className={styles.back} onClick={() => (focus !== null ? leaveFocus() : openFloor(null))}>
              <ArrowLeft className="size-4" aria-hidden="true" /> {focus !== null ? "Voltar ao andar" : "Voltar para a cidade"}
            </button>
          ) : null}

          <div className={styles.zoomBar}>
            <button type="button" onClick={() => zoomAt(1.5, undefined, undefined, true)} aria-label="Aproximar"><Plus className="size-4" aria-hidden="true" /></button>
            <button type="button" onClick={() => zoomAt(1 / 1.5, undefined, undefined, true)} aria-label="Afastar" disabled={!zoomed}><Minus className="size-4" aria-hidden="true" /></button>
            <button type="button" onClick={resetZoom} aria-label="Ver tudo" disabled={!zoomed}><ScanSearch className="size-4" aria-hidden="true" /></button>
          </div>

          {dept && focus !== null && dept.agents[focus] ? (
            <div className={styles.desk} style={{ "--c": dept.color } as CSSProperties}>
              <div className={styles.deskHead}>
                <span className={styles.av} style={{ background: dept.color }}>{dept.agents[focus].name[0]}</span>
                <div><b>{dept.agents[focus].name}</b><span>{dept.agents[focus].role} · {MODE_LABEL[dept.agents[focus].mode]}</span></div>
              </div>
              {live?.[dept.agents[focus].name] ? (() => {
                const state = live[dept.agents[focus].name];
                return (
                  <>
                    <div className={styles.screen}>
                      <span className={styles.screenTitle}>Última tarefa · {agoLabel(state.finishedAt)}</span>
                      <p>{state.task}</p>
                      <p className={LIVE_TONE[state.status]}>{state.status === "ok" ? "✓" : "!"} {state.summary}</p>
                      {state.items.length ? (
                        <ul className={styles.screenList}>
                          {state.items.slice(0, 6).map((item) => <li key={`${item.label}-${item.detail}`} className={ITEM_TONE[item.tone]}><b>{item.label}</b> {item.detail}</li>)}
                        </ul>
                      ) : null}
                    </div>
                    <p className={styles.note}>Agente real: executou esta tarefa {state.trigger === "manual" ? "a seu pedido" : "na rotina automática"} em {(state.durationMs / 1000).toFixed(1)} s. Só lê dados, não envia nada.</p>
                  </>
                );
              })() : (
                <>
                  <div className={styles.screen}>
                    <span className={styles.screenTitle}>Na tela agora</span>
                    <p>{dept.agents[focus].task}</p>
                    <p className={styles.screenOk}>✓ {report?.screens[dept.agents[focus].name] ?? dept.agents[focus].status}</p>
                  </div>
                  <p className={styles.note}>{report?.screens[dept.agents[focus].name] ? "Dado real da central. Este agente ainda não executa tarefas sozinho." : "Exemplo. Quando o agente for real, aqui aparece o trabalho dele ao vivo."}</p>
                </>
              )}
            </div>
          ) : null}
        </div>
      </div>

      <aside className={styles.panel}>
        <div className={styles.floors}>
          <button type="button" aria-pressed={selected === -1} onClick={() => openFloor(-1)}>
            <span className={styles.lv}>Topo</span><span>Terraço</span><i style={{ background: "#9fb2c8" }} />
          </button>
          {DEPTS.map((item, index) => ({ item, index })).reverse().map(({ item, index }) => (
            <button type="button" key={item.name} aria-pressed={selected === index} onClick={() => openFloor(index)}>
              <span className={styles.lv}>{index === 0 ? "Térreo" : `${index + 1}º`}</span><span>{item.name}</span><i style={{ background: item.color }} />
            </button>
          ))}
        </div>
        <div className={styles.detail} aria-live="polite">
          {dept && selected !== null ? (
            <>
              <h2>{dept.name}</h2>
              <p className={styles.sub}>{floorLabel(selected)} · {dept.summary}</p>
              {report?.floors[selected] ? <FloorReportView data={report.floors[selected]} /> : null}
              <h3 className={styles.sectionTitle}>Agentes</h3>
              {dept.agents.map((agent) => (
                <div className={styles.agent} key={agent.name}>
                  <span className={styles.av} style={{ background: dept.color }}>{agent.name[0]}</span>
                  <div><b>{agent.name} · {agent.role}{live?.[agent.name] ? <em className={styles.liveTag}>real</em> : null}</b><span>{live?.[agent.name] ? `${live[agent.name].summary} · ${agoLabel(live[agent.name].finishedAt)}` : agent.task}</span></div>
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
              <p className={styles.sub}>Oito andares, um departamento em cada um. Os primeiros andares recebem os agentes que estão começando.</p>
              <p className={styles.note}>A luz da cena acompanha o horário. Com a localização liberada, o clima também acompanha o tempo real.</p>
            </>
          )}
          <p className={styles.note}>{live && Object.keys(live).length ? "Agentes com o selo “real” executam tarefas de verdade (só leitura). Os demais ainda são ilustrativos." : report ? "Números reais da central. Nomes e funções dos agentes ainda são exemplos." : "Nomes e funções de exemplo até a ligação com os agentes reais."}</p>
        </div>
      </aside>
    </div>
  );
}
