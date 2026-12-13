import "server-only";

/*
 * Publicação de reels no Instagram (API Graph da Meta). Desligada sem IG_USER_ID e META_ACCESS_TOKEN.
 * Fluxo: cria o contêiner REELS com o link público do vídeo, espera o processamento e publica.
 * O token vai no cabeçalho Authorization, nunca na URL.
 */
const GRAPH = "https://graph.facebook.com/v21.0";

export function instagramConfigured() {
  return Boolean(process.env.IG_USER_ID && process.env.META_ACCESS_TOKEN);
}

async function graph(path: string, init?: { method?: "GET" | "POST"; form?: Record<string, string> }) {
  const response = await fetch(`${GRAPH}/${path}`, {
    method: init?.method ?? "GET",
    headers: { Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}`, ...(init?.form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) },
    body: init?.form ? new URLSearchParams(init.form).toString() : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const data = (await response.json().catch(() => ({}))) as Record<string, unknown> & { error?: { message?: string } };
  if (!response.ok) throw new Error(data.error?.message ? `Instagram: ${data.error.message}` : `Instagram respondeu ${response.status}`);
  return data;
}

/** Cria o contêiner (ou reaproveita um já criado) e tenta publicar em até ~40 s. */
export async function publishReel(videoUrl: string, caption: string, existingCreationId: string | null) {
  const igUser = process.env.IG_USER_ID as string;
  const creationId = existingCreationId ?? String((await graph(`${encodeURIComponent(igUser)}/media`, { method: "POST", form: { media_type: "REELS", video_url: videoUrl, caption, share_to_feed: "true" } })).id ?? "");
  if (!creationId) throw new Error("Instagram não devolveu o contêiner.");
  for (let i = 0; i < 8; i++) {
    const info = await graph(`${encodeURIComponent(creationId)}?fields=status_code,status`);
    if (info.status_code === "FINISHED") {
      const published = await graph(`${encodeURIComponent(igUser)}/media_publish`, { method: "POST", form: { creation_id: creationId } });
      return { creationId, mediaId: String(published.id ?? "") } as const;
    }
    if (info.status_code === "ERROR" || info.status_code === "EXPIRED") return { creationId: null, error: `O Instagram recusou o vídeo (${String(info.status ?? info.status_code)}).` } as const;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  return { creationId, pending: true } as const;
}
