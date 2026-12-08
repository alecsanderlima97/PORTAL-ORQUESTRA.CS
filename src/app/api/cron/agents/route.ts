import { NextResponse } from "next/server";
import { runAgentRoutines } from "@/lib/agent-routines";

export const runtime = "nodejs";

function isAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  return request.headers.get("authorization") === `Bearer ${secret}` || request.headers.get("x-cron-secret") === secret;
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  try {
    return NextResponse.json({ ok: true, runs: await runAgentRoutines("cron", null) });
  } catch (error) {
    console.error("cron-agents", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Falha ao rodar os agentes." }, { status: 500 });
  }
}
