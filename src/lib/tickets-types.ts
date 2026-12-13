/* Chamados de suporte (tipos usados no navegador e no servidor). */
export type TicketStatus = "aberto" | "respondido" | "resolvido";
export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = { aberto: "Aguardando a equipe", respondido: "Respondido", resolvido: "Resolvido" };
export type TicketMessage = { at: string; from: "cliente" | "equipe"; by: string; text: string };
export type Ticket = {
  id: string; tenantId: string; companyName: string; subject: string; status: TicketStatus;
  lastFrom: "cliente" | "equipe"; createdAt: string | null; updatedAt: string | null; createdBy: string; messages: TicketMessage[];
};
