import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { createHqOrder, listHqOrders } from "@/lib/hq-orders";
import { getCurrentSession } from "@/lib/session";

export const runtime = "nodejs";
const roles = new Set(["platform_owner", "orquestra_admin"]);

export async function GET() {
  const session = await getCurrentSession();
  if (!session || !roles.has(session.role)) return NextResponse.json({ error: "Acesso administrativo necessário." }, { status: 403 });
  try {
    return NextResponse.json({ orders: await listHqOrders() });
  } catch (error) {
    console.error("hq-orders-list", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Não foi possível ler os pedidos." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  const { floor, agent, title, detail } = auth.body;
  const result = await createHqOrder({ floor, agent, title, detail, source: "tela" }, { uid: auth.session.uid, name: auth.session.name });
  if ("error" in result) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ id: result.id });
}
