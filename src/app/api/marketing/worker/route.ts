import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { listQueuedMarketingOrders, reportMarketingProgress } from "@/lib/marketing-orders";
import { clientIp, consumeRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

/*
 * Fase 2: a sessão de produção (fora do navegador) lê a fila e informa o andamento.
 * Autenticação: Authorization: Bearer <MARKETING_WORKER_SECRET>. Sem a variável, fica desligado.
 * Só aceita pedidos já aprovados pelo administrador; nunca aprova nada.
 */
function authorized(request: Request) {
  const secret = process.env.MARKETING_WORKER_SECRET;
  if (!secret || secret.length < 32) return "off" as const;
  const header = request.headers.get("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const a = createHash("sha256").update(token).digest();
  const b = createHash("sha256").update(secret).digest();
  return timingSafeEqual(a, b) ? ("ok" as const) : ("denied" as const);
}

async function guard(request: Request) {
  const limit = await consumeRateLimit({ scope: "marketing-worker", ip: clientIp(request), limit: 120, windowMs: 10 * 60_000 });
  if (!limit.allowed) return NextResponse.json({ error: "Muitas chamadas." }, { status: 429 });
  const auth = authorized(request);
  if (auth === "off") return NextResponse.json({ error: "Worker não configurado." }, { status: 503 });
  if (auth === "denied") return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  return null;
}

export async function GET(request: Request) {
  const blocked = await guard(request);
  if (blocked) return blocked;
  const orders = await listQueuedMarketingOrders();
  return NextResponse.json({ orders: orders.map((o) => ({ id: o.id, title: o.title, detail: o.detail, station: o.station, kind: o.kind, status: o.status, progress: o.progress, costUsd: o.costUsd })) });
}

export async function POST(request: Request) {
  const blocked = await guard(request);
  if (blocked) return blocked;
  let body: Record<string, unknown>;
  try { body = (await request.json()) as Record<string, unknown>; } catch { return NextResponse.json({ error: "JSON inválido." }, { status: 400 }); }
  const orderId = typeof body.orderId === "string" && /^[A-Za-z0-9]{10,40}$/.test(body.orderId) ? body.orderId : null;
  if (!orderId) return NextResponse.json({ error: "orderId inválido." }, { status: 400 });
  const result = await reportMarketingProgress(orderId, { status: body.status, progress: body.progress, note: body.note, deliverableUrl: body.deliverableUrl });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.code });
  return NextResponse.json({ ok: true, status: result.status });
}
