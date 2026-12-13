import "server-only";

/*
 * Ema: lê a caixa de entrada do Gmail em modo só leitura (escopo gmail.metadata: cabeçalhos, sem corpo).
 * Desligada sem GMAIL_CLIENT_ID, GMAIL_CLIENT_SECRET e GMAIL_REFRESH_TOKEN.
 * Guarda só contagens por categoria: nenhum assunto, remetente ou conteúdo é gravado.
 */
export function gmailConfigured() {
  return Boolean(process.env.GMAIL_CLIENT_ID && process.env.GMAIL_CLIENT_SECRET && process.env.GMAIL_REFRESH_TOKEN);
}

async function accessToken() {
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.GMAIL_CLIENT_ID as string,
      client_secret: process.env.GMAIL_CLIENT_SECRET as string,
      refresh_token: process.env.GMAIL_REFRESH_TOKEN as string,
      grant_type: "refresh_token",
    }).toString(),
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  const data = (await response.json().catch(() => ({}))) as { access_token?: string };
  if (!response.ok || !data.access_token) throw new Error(`Gmail recusou a autorização (${response.status})`);
  return data.access_token;
}

export type InboxCategory = "cobranca" | "suporte" | "comercial" | "outros";
export const INBOX_LABEL: Record<InboxCategory, string> = { cobranca: "Cobrança e pagamentos", suporte: "Suporte e problemas", comercial: "Comercial e orçamentos", outros: "Outros" };

export function classifySubject(subject: string): InboxCategory {
  const t = subject.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (/boleto|pix|pagament|fatura|cobranc|nota fiscal|nf-?e|vencimento|recibo/.test(t)) return "cobranca";
  if (/erro|problema|nao consigo|suporte|ajuda|bug|fora do ar|acesso|senha/.test(t)) return "suporte";
  if (/orcamento|proposta|cotacao|reuniao|contrat|interesse|parceria/.test(t)) return "comercial";
  return "outros";
}

/** Não lidos da caixa de entrada nos últimos 7 dias, contados por categoria (até 40 mensagens). */
export async function countUnreadInbox() {
  const token = await accessToken();
  const headers = { Authorization: `Bearer ${token}` };
  const list = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages?" + new URLSearchParams({ q: "in:inbox is:unread newer_than:7d", maxResults: "40" }), { headers, cache: "no-store", signal: AbortSignal.timeout(10000) });
  const listData = (await list.json().catch(() => ({}))) as { messages?: Array<{ id: string }>; resultSizeEstimate?: number };
  if (!list.ok) throw new Error(`Gmail respondeu ${list.status}`);
  const ids = (listData.messages ?? []).map((m) => m.id).filter((id) => /^[A-Za-z0-9]+$/.test(id));
  const counts: Record<InboxCategory, number> = { cobranca: 0, suporte: 0, comercial: 0, outros: 0 };
  for (let i = 0; i < ids.length; i += 10) {
    const subjects = await Promise.all(ids.slice(i, i + 10).map(async (id) => {
      const r = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=Subject`, { headers, cache: "no-store", signal: AbortSignal.timeout(8000) });
      if (!r.ok) return "";
      const m = (await r.json()) as { payload?: { headers?: Array<{ name: string; value: string }> } };
      return m.payload?.headers?.find((h) => h.name.toLowerCase() === "subject")?.value ?? "";
    }));
    for (const subject of subjects) counts[classifySubject(subject)] += 1;
  }
  return { total: ids.length, more: (listData.resultSizeEstimate ?? 0) > ids.length, counts };
}
