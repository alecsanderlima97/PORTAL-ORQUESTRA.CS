import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { getAgentStates, type AgentLiveState } from "@/lib/agent-state";
import { FLOORS, FLOOR_IDS, HQ_STATUS_LABEL, floorById, type FloorId, type HqOrder } from "@/lib/hq-floors";
import { createHqOrder, listHqOrders } from "@/lib/hq-orders";
import { cleanText, createMarketingOrder } from "@/lib/marketing-orders";
import { clientIp, consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/*
 * Rádio da sede: a Bia (recepção) entende a fala, consulta o último resultado real das rotinas
 * ou registra um pedido no andar certo. O rádio nunca executa a tarefa: só registra e responde.
 */
type Intent = { intent: "consultar" | "pedido" | "ajuda"; floor: FloorId | null; agent: string; title: string; resposta: string };
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function contexto(states: Record<string, AgentLiveState>, orders: HqOrder[]) {
  const andares = FLOORS.map((f) => `${f.id} (${f.name}, cuida de ${f.asks}): ${f.agents.map((a) => `${a.name} — ${a.role}`).join(", ")}`).join("\n");
  const rotinas = Object.values(states).map((s) => `${s.agent}: ${s.summary || s.task} (${s.status}${s.finishedAt ? `, ${s.finishedAt.slice(0, 16)}` : ""})`).join("\n") || "nenhuma rotina rodou ainda";
  const pedidos = orders.filter((o) => o.status === "aberto" || o.status === "em_andamento").slice(0, 15).map((o) => `"${o.title}" → ${o.floor}/${o.agent}, ${HQ_STATUS_LABEL[o.status]}`).join("\n") || "nenhum";
  return `Andares:\n${andares}\n\nÚltimo resultado real das rotinas:\n${rotinas}\n\nPedidos abertos:\n${pedidos}`;
}

async function interpretarIA(texto: string, ctx: string): Promise<Intent | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const schema = {
    type: "object", additionalProperties: false, required: ["intent", "floor", "agent", "title", "resposta"],
    properties: {
      intent: { type: "string", enum: ["consultar", "pedido", "ajuda"] },
      floor: { type: ["string", "null"], enum: [...FLOOR_IDS, null] },
      agent: { type: "string" }, title: { type: "string" }, resposta: { type: "string" },
    },
  };
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5-nano",
        instructions: "Você é a Bia, recepção da sede de agentes da Orquestra.cs. Classifique a fala do dono. pedido = ele quer que algo seja feito (title curto, floor e agent do andar responsável). " +
          "consultar = pergunta sobre clientes, cobranças, sistemas, pedidos ou o que um agente fez. Em 'resposta', responda em português do Brasil em até 3 frases, usando só os dados do contexto, sem inventar números. " +
          "Nunca diga que uma tarefa foi executada; pedidos ficam registrados para a equipe.\n\n" + ctx,
        input: texto,
        text: { format: { type: "json_schema", name: "radio_sede", strict: true, schema } },
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { output_text?: string; output?: Array<{ content?: Array<{ text?: string }> }> };
    const raw = data.output_text || (data.output || []).flatMap((o) => o.content || []).map((c) => c.text || "").join("");
    const parsed = JSON.parse(raw) as Intent;
    return parsed && typeof parsed.intent === "string" ? parsed : null;
  } catch {
    return null;
  }
}

function floorPorPalavra(t: string): FloorId | null {
  return /reel|instagram|post|marketing|legenda/.test(t) ? "marketing"
    : /cobran|boleto|pix|pagament|atras|inadimpl|financ/.test(t) ? "financeiro"
    : /imagem|banner|logo|design|tela|video/.test(t) ? "design"
    : /lead|prospec|oportunidade|venda|proposta comercial|follow/.test(t) ? "comercial"
    : /diagnost|consultor|processo|proposta/.test(t) ? "consultoria"
    : /integra|sistema|fora do ar|relatorio|automa/.test(t) ? "automacao"
    : /cliente|chamado|suporte|e-?mail|contato/.test(t) ? "relacionamento" : null;
}

function interpretarRegras(texto: string): Intent {
  const t = norm(texto);
  const floor = floorPorPalavra(t);
  if (/(faz|faca|fazer|cria|crie|gera|gere|quero|preciso|produz|manda|mande|liga|ligue|prepara)/.test(t))
    return { intent: "pedido", floor: floor ?? "recepcao", agent: "", title: texto.slice(0, 120), resposta: "" };
  return { intent: "consultar", floor, agent: "", title: "", resposta: "" };
}

function resumo(states: Record<string, AgentLiveState>, orders: HqOrder[], floor: FloorId | null) {
  const f = floor ? floorById(floor) : null;
  const abertos = orders.filter((o) => o.status === "aberto" || o.status === "em_andamento" ).filter((o) => !f || o.floor === f.id).length;
  if (f) {
    const linhas = f.agents.map((a) => states[a.name]?.summary).filter(Boolean).slice(0, 3);
    return `${f.name}: ${linhas.length ? linhas.join(" ") : "nenhuma rotina automática com resultado ainda."} ${abertos} pedido(s) aberto(s) neste andar.`;
  }
  const lis = states.Lis?.summary;
  return `${lis ? `${lis} ` : ""}${abertos} pedido(s) aberto(s) na sede.`;
}

export async function POST(request: Request) {
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const limit = await consumeRateLimit({ scope: "sede-radio", ip: clientIp(request), limit: 40, windowMs: 10 * 60_000 });
  if (!limit.allowed) return NextResponse.json({ error: `Muitas mensagens. Tente de novo em ${limit.retryAfterSeconds} s.` }, { status: 429 });
  const texto = cleanText(auth.body.text, 500);
  if (texto.length < 2) return NextResponse.json({ error: "Não entendi. Fale de novo." }, { status: 400 });

  const [states, orders] = await Promise.all([getAgentStates(), listHqOrders(40).catch(() => [] as HqOrder[])]);
  const ia = await interpretarIA(texto, contexto(states, orders));
  const it = ia ?? interpretarRegras(texto);
  const via = ia ? "ia" : "regras";
  const floor = it.floor && (FLOOR_IDS as string[]).includes(it.floor) ? it.floor : null;
  const actor = { uid: auth.session.uid, name: auth.session.name };

  if (it.intent === "pedido") {
    const title = cleanText(it.title, 140) || texto.slice(0, 140);
    if (floor === "marketing") {
      const result = await createMarketingOrder({ title, detail: `Pedido falado na sede: "${texto}"`, station: "direcao", kind: /reel|video/.test(norm(texto)) ? "reel" : "ajuste", source: "radio" }, actor);
      if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
      return NextResponse.json({ via, action: "pedido", floor, reply: "Encaminhei para o estúdio de marketing (Rafa, direção). Está aguardando a sua aprovação na página do estúdio." });
    }
    const result = await createHqOrder({ floor: floor ?? "recepcao", agent: it.agent, title, detail: `Pedido falado: "${texto}"`, source: "radio" }, actor);
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ via, action: "pedido", floor: result.floor.id, reply: `Registrei o pedido para ${result.agent.name} (${result.agent.role}), no andar ${result.floor.name}. Ele aparece no quadro de pedidos.` });
  }
  const reply = cleanText(it.resposta, 500) || resumo(states, orders, floor);
  return NextResponse.json({ via, action: "consulta", floor, reply });
}
