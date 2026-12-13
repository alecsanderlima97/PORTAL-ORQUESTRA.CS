import { NextResponse } from "next/server";
import { clientIp, consumeRateLimit } from "@/lib/rate-limit";
import { tenantFromRequest } from "@/lib/tenant-request";
import { replyTicket } from "@/lib/tickets";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(ticketId)) return NextResponse.json({ error: "Chamado inválido." }, { status: 400 });
  const auth = await tenantFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const limit = await consumeRateLimit({ scope: "chamado-resposta", ip: clientIp(request), limit: 40, windowMs: 60 * 60_000 });
  if (!limit.allowed) return NextResponse.json({ error: `Muitas mensagens. Tente de novo em ${limit.retryAfterSeconds} s.` }, { status: 429 });
  const result = await replyTicket(ticketId, { text: auth.body.text }, { uid: auth.session.uid, name: auth.session.name }, { from: "cliente", tenantId: auth.session.tenantId });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}
