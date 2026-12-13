import { NextResponse } from "next/server";
import { clientIp, consumeRateLimit } from "@/lib/rate-limit";
import { tenantFromRequest } from "@/lib/tenant-request";
import { createTicket } from "@/lib/tickets";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const auth = await tenantFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const limit = await consumeRateLimit({ scope: "chamado-novo", ip: clientIp(request), limit: 10, windowMs: 60 * 60_000 });
  if (!limit.allowed) return NextResponse.json({ error: `Muitos chamados seguidos. Tente de novo em ${limit.retryAfterSeconds} s.` }, { status: 429 });
  try {
    const result = await createTicket(auth.session.tenantId, auth.body.subject, auth.body.text, { uid: auth.session.uid, name: auth.session.name });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ id: result.id });
  } catch (error) {
    console.error("ticket-create", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Não foi possível abrir o chamado." }, { status: 500 });
  }
}
