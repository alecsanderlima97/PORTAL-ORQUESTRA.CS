import { NextResponse } from "next/server";
import { adminFromRequest } from "@/lib/admin-request";
import { instagramConfigured, publishReel } from "@/lib/instagram";
import { claimMarketingPublish, cleanText, finishMarketingPublish } from "@/lib/marketing-orders";

export const runtime = "nodejs";
export const maxDuration = 60;

/* Fase 3: publica no Instagram só com o clique do administrador (sessão + CSRF), uma vez por pedido. */
export async function POST(request: Request, { params }: { params: Promise<{ orderId: string }> }) {
  const auth = await adminFromRequest(request);
  if ("error" in auth) return NextResponse.json({ error: auth.error }, { status: auth.status });
  if (!instagramConfigured()) return NextResponse.json({ error: "Publicação no Instagram não configurada no servidor." }, { status: 503 });
  const { orderId } = await params;
  if (!/^[A-Za-z0-9]{10,40}$/.test(orderId)) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  if (auth.body.confirm !== true) return NextResponse.json({ error: "Confirme a publicação." }, { status: 400 });
  const caption = cleanText(auth.body.caption, 2200);
  if (caption.length < 3) return NextResponse.json({ error: "Escreva a legenda." }, { status: 400 });

  const claim = await claimMarketingPublish(orderId, { uid: auth.session.uid, name: auth.session.name });
  if ("error" in claim) return NextResponse.json({ error: claim.error }, { status: 409 });
  let outcome: { creationId: string | null; mediaId?: string; error?: string; pending?: boolean };
  try {
    outcome = await publishReel(claim.order.deliverableUrl as string, caption, claim.creationId);
  } catch (error) {
    outcome = { creationId: claim.creationId, error: error instanceof Error ? error.message : "Falha ao publicar." };
  }
  const status = await finishMarketingPublish(orderId, outcome, { name: auth.session.name });
  if (status === "publicado") return NextResponse.json({ ok: true, status, message: "Publicado no Instagram." });
  if (status === "processando") return NextResponse.json({ ok: true, status, message: "O Instagram ainda está processando o vídeo. Toque em publicar de novo em 1 minuto." });
  return NextResponse.json({ error: outcome.error || "Falha ao publicar." }, { status: 502 });
}
