/*
 * Estúdio de marketing (andar de Marketing da sede). Catálogo das bancadas com as ferramentas e
 * tempos reais da esteira de reels (marketing/reels). Tempos medidos nas produções de dez/2026;
 * custos são estimativas e aparecem sempre com essa palavra na tela.
 */
import data from "./marketing-studio-data.json";

export type StationId = "direcao" | "roteiro" | "design" | "imagens" | "narracao" | "apresentacao" | "edicao" | "publicacao";

export type Station = {
  id: StationId;
  agent: string;
  role: string;
  does: string;
  delivers: string;
  tools: string[];
  minutes: number; // tempo de máquina por reel, medido
  costUsd: number; // estimativa por reel
  costNote: string;
  needsApproval: boolean;
  next: string;
};

export const STATIONS: Station[] = [
  { id: "direcao", agent: "Rafa", role: "Direção", does: "Escolhe a história, o tom e as técnicas; revisa cada etapa antes de seguir.", delivers: "Briefing com isca, virada e charge", tools: ["Banco de histórias", "Regras de sátira", "Modelos aprovados"], minutes: 3, costUsd: 0, costNote: "sem custo", needsApproval: false, next: "Escolher a próxima semente livre" },
  { id: "roteiro", agent: "Nina", role: "Roteiro", does: "Escreve a narração de 40 a 55 s e a charge final, dentro dos limites da sátira.", delivers: "texto.txt e charge.txt", tools: ["Fórmula da casa", "Banco de histórias"], minutes: 5, costUsd: 0, costNote: "sem custo", needsApproval: false, next: "Roteiro da próxima semente" },
  { id: "design", agent: "Bel", role: "Design e animação", does: "Cria a cena em código: 3D, canvas, ícones animados, transições e efeitos sincronizados à fala.", delivers: "fundo.mp4 e camada de animação", tools: ["Three.js (cena3d.js)", "Canvas (cena.js)", "animar.js + lucide", "Playwright"], minutes: 4, costUsd: 0, costNote: "sem custo (roda no computador)", needsApproval: false, next: "Reaproveitar o motor 3D no próximo reel" },
  { id: "imagens", agent: "Caio", role: "Criação de imagens", does: "Gera cenas e personagens com referência para manter o rosto; recorta o fundo; confere erros um a um.", delivers: "Imagens 9:16 e recortes", tools: ["OpenAI gpt-image-2", "rembg (recorte, MIT)"], minutes: 8, costUsd: 0.6, costNote: "estimativa: cerca de US$ 0,06 por imagem, ~10 por reel", needsApproval: true, next: "Aguardando pedido com custo aprovado" },
  { id: "narracao", agent: "Dante", role: "Narração", does: "Grava o narrador e os personagens e mede o tempo de cada palavra para as legendas.", delivers: "voz.mp3, charge.wav e palavras.json", tools: ["Gemini TTS (Charon, Puck, Algenib)", "Vosk (tempos)"], minutes: 2, costUsd: 0, costNote: "sem custo direto hoje", needsApproval: false, next: "Narrar o próximo roteiro aprovado" },
  { id: "apresentacao", agent: "Lara", role: "Apresentação", does: "Dá voz e presença aos personagens que falam com quem assiste (quarta parede) e à chamada para comentar.", delivers: "Falas de personagem e chamada final", tools: ["Vozes de personagem", "Roteiro"], minutes: 2, costUsd: 0, costNote: "sem custo", needsApproval: false, next: "Chamada do próximo reel" },
  { id: "edicao", agent: "Beto", role: "Edição e finalização", does: "Monta tudo: trilha e efeitos gerados, legenda palavra a palavra, transições, tremores, tela final e volume.", delivers: "reel.mp4 1080×1920 a −16 LUFS", tools: ["montar.py (ffmpeg)", "trilha.py", "sfx.py"], minutes: 3, costUsd: 0, costNote: "sem custo", needsApproval: false, next: "Montar o próximo reel" },
  { id: "publicacao", agent: "Zeca", role: "Publicação", does: "Prepara legenda, hashtags e horário. A publicação automática no Instagram ainda não está ligada.", delivers: "Legenda, hashtags e agenda", tools: ["Instagram (manual, por enquanto)"], minutes: 2, costUsd: 0, costNote: "sem custo", needsApproval: true, next: "Publicar só depois da sua aprovação" },
];

export const PIPELINE: { id: StationId; label: string }[] = [
  { id: "direcao", label: "Ideia" }, { id: "roteiro", label: "Roteiro" }, { id: "imagens", label: "Imagens" }, { id: "design", label: "Cena" },
  { id: "narracao", label: "Voz" }, { id: "edicao", label: "Montagem" }, { id: "publicacao", label: "Publicação" },
];

export const STUDIO_DATA = data as {
  atualizadoEm: string;
  aprovados: { slug: string; titulo: string; data: string | null; duracao: string | null; resumo: string; legenda: string; origem: string[]; temVideo: boolean }[];
  sementes: { n: number; titulo: string; tema: string; status: "livre" | "usada" }[];
};

export const ORDER_KINDS = ["reel", "ajuste", "imagem", "legenda", "consulta"] as const;
export type OrderKind = (typeof ORDER_KINDS)[number];
export const ORDER_KIND_LABEL: Record<OrderKind, string> = { reel: "Reel completo", ajuste: "Ajuste num reel", imagem: "Imagem", legenda: "Legenda e publicação", consulta: "Consulta" };

export type OrderStatus = "aguardando_aprovacao" | "na_fila" | "recusado" | "em_execucao" | "concluido";
export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  aguardando_aprovacao: "Aguardando sua aprovação",
  na_fila: "Aprovado · na fila, aguardando a sessão de produção",
  recusado: "Recusado",
  em_execucao: "Em execução",
  concluido: "Concluído",
};

export type MarketingOrder = {
  id: string;
  title: string;
  detail: string;
  station: StationId;
  kind: OrderKind;
  source: "tela" | "radio";
  status: OrderStatus;
  costUsd: number;
  minutes: number;
  createdAt: string | null;
  createdBy: string;
  history: { at: string; by: string; action: string; note?: string }[];
  /** Fase 2: progresso informado pela sessão de produção (0 a 100) e link da entrega. */
  progress: number;
  deliverableUrl: string | null;
  /** Fase 3: publicação no Instagram (só depois do clique do administrador). */
  publish: { status: "nao_publicado" | "processando" | "publicado" | "erro"; mediaId: string | null; at: string | null; error: string | null };
};

export function stationById(id: string) {
  return STATIONS.find((station) => station.id === id);
}

/** Estimativa de máquina e custo de um pedido (sem contar o tempo da sua aprovação). */
export function estimate(kind: OrderKind, station: StationId) {
  if (kind === "reel") return { minutes: STATIONS.reduce((sum, s) => sum + s.minutes, 0), costUsd: STATIONS.reduce((sum, s) => sum + s.costUsd, 0) };
  if (kind === "imagem") return { minutes: 2, costUsd: 0.06 };
  if (kind === "consulta") return { minutes: 0, costUsd: 0 };
  const s = stationById(station);
  return { minutes: s?.minutes ?? 3, costUsd: kind === "ajuste" && station === "imagens" ? 0.12 : 0 };
}
