import "server-only";

import { getFirebaseAdminDb } from "@/lib/firebase-admin";

/** Sites que podem contar visitas (o contador só aceita estes nomes). */
export const VISIT_SITES: Record<string, string> = {
  portal: "Portal",
  "porto-belo": "Site Porto Belo",
  "pr-perfumaria": "Site PR Perfumaria",
  "dama-de-ferro": "Site Dama de Ferro",
  vanmarte: "Site Vanmarte",
};

export const visitDay = (date = new Date()) => date.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });

/** Soma visitas por site nos últimos `days` dias (hoje incluso). Sem dados pessoais: só contagens por dia. */
export async function getSiteVisits(days: number) {
  const today = Date.now();
  const keys = Array.from({ length: days }, (_, index) => visitDay(new Date(today - index * 86_400_000)));
  const db = getFirebaseAdminDb();
  const refs = Object.keys(VISIT_SITES).flatMap((site) => keys.map((day) => db.collection("siteVisits").doc(`${site}_${day}`)));
  try {
    const docs = await db.getAll(...refs);
    const totals = Object.fromEntries(Object.keys(VISIT_SITES).map((site) => [site, { visitors: 0, pageviews: 0 }]));
    for (const doc of docs) {
      if (!doc.exists) continue;
      const data = doc.data() ?? {};
      const site = typeof data.site === "string" ? data.site : "";
      if (!totals[site]) continue;
      totals[site].visitors += typeof data.visitors === "number" ? data.visitors : 0;
      totals[site].pageviews += typeof data.pageviews === "number" ? data.pageviews : 0;
    }
    return Object.entries(VISIT_SITES).map(([site, name]) => ({ site, name, ...totals[site] }));
  } catch {
    return null;
  }
}
