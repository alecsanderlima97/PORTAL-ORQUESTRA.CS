import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { updateHqOrder } from "@/lib/hq-orders";

export const runtime = "nodejs";

export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const { orderId } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(orderId)) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const result = await updateHqOrder(orderId, auth.body.status, auth.body.note, { uid: auth.session.uid, name: auth.session.name });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: result.status });
  return NextResponse.json({ ok: true });
}
