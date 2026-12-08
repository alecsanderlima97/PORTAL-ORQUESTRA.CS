import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { runAgentRoutines } from "@/lib/agent-routines";
import { getCurrentSession } from "@/lib/session";

export const runtime = "nodejs";

const platformRoles = new Set(["platform_owner", "orquestra_admin"]);

export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || !platformRoles.has(session.role)) return NextResponse.json({ error: "Acesso administrativo necessário." }, { status: 403 });
  let body: Record<string, unknown> = {};
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }
  const csrfCookie = (await cookies()).get("orquestra_csrf")?.value;
  if (typeof body.csrfToken !== "string" || !csrfCookie || body.csrfToken !== csrfCookie) return NextResponse.json({ error: "Sessão administrativa inválida." }, { status: 400 });

  try {
    return NextResponse.json({ ok: true, runs: await runAgentRoutines("manual", session.uid) });
  } catch (error) {
    console.error("agents-run", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Não foi possível rodar os agentes agora." }, { status: 500 });
  }
}
