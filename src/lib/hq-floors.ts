/*
 * Andares da sede que recebem pedidos (usado no navegador e no servidor).
 * Pedidos só registram o trabalho; nada aqui executa tarefas sozinho. O status real de cada agente fica em agents-manual.ts.
 */
export type FloorId = "recepcao" | "relacionamento" | "financeiro" | "automacao" | "consultoria" | "marketing" | "design" | "comercial";
export type FloorAgent = { name: string; role: string };
export type Floor = { id: FloorId; name: string; agents: FloorAgent[]; asks: string };

export const FLOORS: Floor[] = [
  { id: "recepcao", name: "Recepção", asks: "dúvidas gerais e encaminhamentos", agents: [
    { name: "Bia", role: "Recepção" }, { name: "Gil", role: "Portaria" }] },
  { id: "relacionamento", name: "Relacionamento", asks: "contato com clientes, chamados e e-mails", agents: [
    { name: "Davi", role: "Carteira de clientes" }, { name: "Ana", role: "Suporte" },
    { name: "Rui", role: "Pós-venda" }, { name: "Ema", role: "E-mails" }] },
  { id: "financeiro", name: "Financeiro e cobrança", asks: "cobranças, pagamentos e atrasos", agents: [
    { name: "Clara", role: "Cobrança" }, { name: "Otto", role: "Conciliação" }, { name: "Bento", role: "Inadimplência" }] },
  { id: "automacao", name: "Automação", asks: "integrações, sistemas fora do ar e relatórios", agents: [
    { name: "Kai", role: "Integrações" }, { name: "Ivo", role: "Monitoramento" }, { name: "Lis", role: "Relatórios" }] },
  { id: "consultoria", name: "Consultoria", asks: "diagnósticos, propostas e desenho de processos", agents: [
    { name: "Teo", role: "Diagnóstico" }, { name: "Sol", role: "Propostas" }, { name: "Iara", role: "Processos" }] },
  { id: "marketing", name: "Marketing e Instagram", asks: "reels, imagens, legendas e publicação", agents: [
    { name: "Rafa", role: "Direção" }, { name: "Zeca", role: "Publicação" }] },
  { id: "design", name: "Design e criação", asks: "imagens, vídeos e telas na marca de cada cliente", agents: [
    { name: "Íris", role: "Direção de arte" }, { name: "Duda", role: "Imagens" },
    { name: "Vini", role: "Vídeos" }, { name: "Gabi", role: "Interfaces" }] },
  { id: "comercial", name: "Comercial e prospecção", asks: "leads, oportunidades e follow-up", agents: [
    { name: "Max", role: "Prospecção" }, { name: "Eva", role: "Qualificação" }] },
];

export const FLOOR_IDS = FLOORS.map((f) => f.id);
export const floorById = (id: string) => FLOORS.find((f) => f.id === id) ?? null;

export type HqOrderStatus = "aberto" | "em_andamento" | "concluido" | "cancelado";
export const HQ_STATUS_LABEL: Record<HqOrderStatus, string> = { aberto: "Aberto", em_andamento: "Em andamento", concluido: "Concluído", cancelado: "Cancelado" };
/** Transições permitidas (conferidas no servidor). */
export const HQ_NEXT: Record<HqOrderStatus, HqOrderStatus[]> = { aberto: ["em_andamento", "cancelado"], em_andamento: ["concluido", "cancelado"], concluido: [], cancelado: [] };

export type HqOrder = {
  id: string; floor: FloorId; agent: string; title: string; detail: string; status: HqOrderStatus; source: "tela" | "radio";
  createdAt: string | null; createdBy: string; history: { at: string; by: string; action: string; note?: string }[];
};
