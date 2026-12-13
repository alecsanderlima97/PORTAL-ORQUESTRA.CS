import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { cleanText, decideMarketingOrder } from "@/lib/marketing-orders";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { orderId } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(orderId)) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const decision = auth.body.decision === "aprovar" || auth.body.decision === "recusar" ? auth.body.decision : null;
  const note = cleanText(auth.body.note, 300);
  if (!decision) return NextResponse.json({ error: "Decisão inválida." }, { status: 400 });
  if (decision === "recusar" && note.length < 3) return NextResponse.json({ error: "Diga o motivo da recusa." }, { status: 400 });
  try {
    const result = await decideMarketingOrder(orderId, decision, note, { uid: auth.session.uid, name: auth.session.name });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: 409 });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("marketing-order-decide", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Não foi possível registrar a decisão." }, { status: 500 });
  }
}
