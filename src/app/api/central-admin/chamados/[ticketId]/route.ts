import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { replyTicket } from "@/lib/tickets";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(ticketId)) return NextResponse.json({ error: "Chamado inválido." }, { status: 400 });
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const result = await replyTicket(ticketId, { text: auth.body.text, status: auth.body.status }, { uid: auth.session.uid, name: "Equipe Orquestra" }, { from: "equipe" });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}
