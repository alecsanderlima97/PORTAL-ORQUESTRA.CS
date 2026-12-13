import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { cleanText, createMarketingOrder, listMarketingOrders } from "@/lib/marketing-orders";
import { ORDER_KINDS, ORDER_STATUS_LABEL, STATIONS, STUDIO_DATA, stationById, type MarketingOrder, type OrderKind, type StationId } from "@/lib/marketing-studio";
import { clientIp, consumeRateLimit } from "@/lib/rate-limit";
import { instagramConfigured } from "@/lib/instagram";

export const runtime = "nodejs";

/*
 * Rádio da sede: o dono fala (ou digita), a Bia (recepção) entende, encaminha para a bancada certa e responde.
 * Ações possíveis: consultar, criar pedido (sempre "aguardando aprovação") e propor aprovar/recusar.
 * O rádio nunca aprova sozinho: a decisão exige o toque de confirmação na tela.
 */
type Intent = { intent: "consultar" | "pedido" | "aprovar" | "recusar" | "ajuda"; station: StationId | null; kind: OrderKind | null; title: string; orderRef: string; resposta: string };

const STATION_IDS = STATIONS.map((s) => s.id);
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function contexto(orders: MarketingOrder[]) {
  const bancadas = STATIONS.map((s) => `${s.id}: ${s.agent} (${s.role}) — ${s.does} Ferramentas: ${s.tools.join(", ")}. Tempo ~${s.minutes} min. Custo: ${s.costNote}.`).join("\n");
  const pedidos = orders.slice(0, 15).map((o) => `#${o.id.slice(0, 6)} "${o.title}" → ${o.station}, ${ORDER_STATUS_LABEL[o.status]}`).join("\n") || "nenhum";
  const aprovados = STUDIO_DATA.aprovados.map((a) => `${a.titulo} (${a.data ?? "sem data"})`).join("; ");
  const livres = STUDIO_DATA.sementes.filter((s) => s.status === "livre").slice(0, 10).map((s) => s.titulo).join("; ");
  return `Bancadas:\n${bancadas}\n\nPedidos recentes:\n${pedidos}\n\nReels aprovados: ${aprovados}\nPróximas histórias livres: ${livres}\nPublicação no Instagram: ${instagramConfigured() ? "configurada, só com o clique do dono" : "não configurada"}. Execução: feita pela sessão de produção, que informa o andamento (pedido aprovado fica na fila até ela começar).`;
}

async function interpretarIA(texto: string, orders: MarketingOrder[]): Promise<Intent | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  const schema = {
    type: "object", additionalProperties: false,
    required: ["intent", "station", "kind", "title", "orderRef", "resposta"],
    properties: {
      intent: { type: "string", enum: ["consultar", "pedido", "aprovar", "recusar", "ajuda"] },
      station: { type: ["string", "null"], enum: [...STATION_IDS, null] },
      kind: { type: ["string", "null"], enum: [...ORDER_KINDS, null] },
      title: { type: "string" },
      orderRef: { type: "string" },
      resposta: { type: "string" },
    },
  };
  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5-nano",
        instructions: "Você é a Bia, recepção do estúdio de marketing da Orquestra.cs. Classifique a fala do dono e escolha a bancada responsável. " +
          "pedido = ele quer que algo seja feito (title curto em português). aprovar/recusar = decidir um pedido existente (orderRef = palavras do título ou código). consultar = pergunta sobre status, histórico, tempo ou custo. " +
          "Em 'resposta', responda em português do Brasil, em até 2 frases, usando só os dados do contexto, sem inventar números, e dizendo qual agente cuida disso. Nunca diga que algo foi executado ou publicado se o contexto não disser.\n\n" + contexto(orders),
        input: texto,
        text: { format: { type: "json_schema", name: "radio", strict: true, schema } },
      }),
    });
    if (!response.ok) return null;
    const data = await response.json() as { output_text?: string; output?: Array<{ content?: Array<{ text?: string }> }> };
    const raw = data.output_text || (data.output || []).flatMap((o) => o.content || []).map((c) => c.text || "").join("");
    const parsed = JSON.parse(raw) as Intent;
    return parsed && typeof parsed.intent === "string" ? parsed : null;
  } catch {
    return null;
  }
}

/** Sem chave de IA: regras simples por palavra-chave. */
function interpretarRegras(texto: string): Intent {
  const t = norm(texto);
  const station: StationId | null =
    /imagem|foto|ilustra/.test(t) ? "imagens" : /roteiro|historia|texto/.test(t) ? "roteiro" : /voz|narra|locu/.test(t) ? "narracao" :
    /public|postar|instagram|legenda|hashtag/.test(t) ? "publicacao" : /montag|edic|finaliz|render/.test(t) ? "edicao" :
    /anima|3d|cena|design/.test(t) ? "design" : /apresent/.test(t) ? "apresentacao" : /dire|ideia/.test(t) ? "direcao" : null;
  if (/^(aprova|aprove|pode aprovar|autoriz)/.test(t)) return { intent: "aprovar", station, kind: null, title: "", orderRef: t.replace(/^\S+\s*/, ""), resposta: "" };
  if (/^(recusa|recuse|rejeita|nao aprov)/.test(t)) return { intent: "recusar", station, kind: null, title: "", orderRef: t.replace(/^\S+\s*/, ""), resposta: "" };
  if (/(faz|faca|fazer|cria|crie|gera|gere|quero|preciso|produz)/.test(t)) {
    const kind: OrderKind = /reel|video/.test(t) ? "reel" : /imagem|foto/.test(t) ? "imagem" : /legenda|public|postar/.test(t) ? "legenda" : "ajuste";
    return { intent: "pedido", station: station ?? (kind === "reel" ? "direcao" : "direcao"), kind, title: texto.slice(0, 120), orderRef: "", resposta: "" };
  }
  return { intent: "consultar", station, kind: null, title: "", orderRef: "", resposta: "" };
}

function acharPedido(orders: MarketingOrder[], ref: string) {
  const pendentes = orders.filter((o) => o.status === "aguardando_aprovacao");
  if (!pendentes.length) return { kind: "none" } as const;
  const r = norm(ref).replace(/[#.,!?]/g, " ").trim();
  if (r) {
    const porCodigo = pendentes.find((o) => r.includes(o.id.slice(0, 6).toLowerCase()));
    if (porCodigo) return { kind: "one", order: porCodigo } as const;
    const palavras = r.split(/\s+/).filter((w) => w.length > 3);
    const pontos = pendentes.map((o) => ({ o, p: palavras.filter((w) => norm(o.title).includes(w)).length })).sort((a, b) => b.p - a.p);
    if (pontos[0]?.p) return { kind: "one", order: pontos[0].o } as const;
  }
  return pendentes.length === 1 ? ({ kind: "one", order: pendentes[0] } as const) : ({ kind: "many", many: pendentes.slice(0, 5) } as const);
}

function resumoConsulta(orders: MarketingOrder[], station: StationId | null) {
  const s = station ? stationById(station) : null;
  const abertos = orders.filter((o) => o.status === "aguardando_aprovacao").length;
  const fila = orders.filter((o) => o.status === "na_fila").length;
  const ultimo = STUDIO_DATA.aprovados[0];
  const base = `${abertos} pedido(s) aguardando sua aprovação e ${fila} na fila. Último reel aprovado: ${ultimo ? ultimo.titulo : "nenhum"}.`;
  return s ? `${s.agent}, da ${s.role}: ${s.does} Tempo médio ${s.minutes} min, ${s.costNote}. ${base}` : base;
}

export async function POST(request: Request) {
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const limit = await consumeRateLimit({ scope: "marketing-radio", ip: clientIp(request), limit: 40, windowMs: 10 * 60_000 });
  if (!limit.allowed) return NextResponse.json({ error: `Muitas mensagens. Tente de novo em ${limit.retryAfterSeconds} s.` }, { status: 429 });
  const texto = cleanText(auth.body.text, 500);
  if (texto.length < 2) return NextResponse.json({ error: "Não entendi. Fale de novo." }, { status: 400 });

  const orders = await listMarketingOrders(30).catch(() => [] as MarketingOrder[]);
  const ia = await interpretarIA(texto, orders);
  const it = ia ?? interpretarRegras(texto);
  const station = it.station && STATION_IDS.includes(it.station) ? it.station : null;
  const quem = station ? stationById(station) : null;
  const via = ia ? "ia" : "regras";

  if (it.intent === "pedido") {
    const kind = it.kind && (ORDER_KINDS as readonly string[]).includes(it.kind) ? it.kind : "ajuste";
    const alvo = station ?? "direcao";
    const result = await createMarketingOrder({ title: cleanText(it.title, 140) || texto.slice(0, 140), detail: `Pedido falado: "${texto}"`, station: alvo, kind, source: "radio" }, { uid: auth.session.uid, name: auth.session.name });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
    const a = stationById(alvo)!;
    const custo = result.costUsd > 0 ? `custo estimado de US$ ${result.costUsd.toFixed(2)}` : "sem custo";
    return NextResponse.json({ via, action: "pedido", station: alvo, orderId: result.id,
      reply: `Encaminhei para ${a.agent}, da ${a.role}. Tempo de máquina estimado: ${result.minutes} min, ${custo}. Está aguardando a sua aprovação.` });
  }
  if (it.intent === "aprovar" || it.intent === "recusar") {
    const found = acharPedido(orders, it.orderRef || texto);
    if (found.kind === "none") return NextResponse.json({ via, action: "consulta", station, reply: "Não há nenhum pedido aguardando aprovação agora." });
    if (found.kind === "many") return NextResponse.json({ via, action: "consulta", station, reply: `Há ${found.many.length} pedidos aguardando. Qual deles? ${found.many.map((o) => `"${o.title}"`).join(", ")}.` });
    const o = found.order;
    return NextResponse.json({ via, action: "proposta", station: o.station, proposal: { orderId: o.id, decision: it.intent, title: o.title, costUsd: o.costUsd },
      reply: `Entendi: ${it.intent === "aprovar" ? "aprovar" : "recusar"} "${o.title}"${o.costUsd > 0 ? `, custo estimado de US$ ${o.costUsd.toFixed(2)}` : ""}. Toque em confirmar para eu registrar.` });
  }
  const reply = cleanText(it.resposta, 400) || resumoConsulta(orders, station);
  return NextResponse.json({ via, action: "consulta", station: quem?.id ?? null, reply });
}
