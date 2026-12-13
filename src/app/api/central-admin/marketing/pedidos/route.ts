import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { createMarketingOrder, listMarketingOrders } from "@/lib/marketing-orders";
import { getCurrentSession } from "@/lib/session";

export const runtime = "nodejs";
const platformRoles = new Set(["platform_owner", "orquestra_admin"]);

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !platformRoles.has(session.role)) return NextResponse.json({ error: "Acesso administrativo necessário." }, { status: 403 });
  try {
    return NextResponse.json({ orders: await listMarketingOrders() });
  } catch (error) {
    console.error("marketing-orders-list", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Não foi possível ler os pedidos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  try {
    const result = await createMarketingOrder({ title: auth.body.title, detail: auth.body.detail, station: auth.body.station, kind: auth.body.kind, source: "tela" }, { uid: auth.session.uid, name: auth.session.name });
    if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("marketing-order-create", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Não foi possível salvar o pedido." }, { status: 500 });
  }
}
