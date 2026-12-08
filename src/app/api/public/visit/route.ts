import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";
import { clientIp, consumeRateLimit } from "@/lib/rate-limit";
import { VISIT_SITES, visitDay } from "@/lib/site-visits";

export const runtime = "nodejs";

const done = () => new Response(null, { status: 204, headers: { "Access-Control-Allow-Origin": "*" } });

/** Contador anônimo de visitas dos sites. Não grava IP, cookie nem e-mail: só soma por site e dia. */
export async function POST(request: Request) {
  let body: { site?: unknown; first?: unknown } = {};
  try {
    const raw = await request.text();
    if (raw.length > 200) return done();
    body = JSON.parse(raw) as typeof body;
  } catch {
    return done();
  }
  const site = typeof body.site === "string" ? body.site : "";
  if (!VISIT_SITES[site]) return done();
  const limit = await consumeRateLimit({ scope: `visit:${site}`, ip: clientIp(request), limit: 60, windowMs: 10 * 60_000 });
  if (!limit.allowed) return done();
  try {
    const day = visitDay();
    await getFirebaseAdminDb().collection("siteVisits").doc(`${site}_${day}`).set({
      site,
      day,
      pageviews: FieldValue.increment(1),
      visitors: FieldValue.increment(body.first === true ? 1 : 0),
      updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
  } catch {
    console.error("site-visit", "falha ao contar visita");
  }
  return done();
}
