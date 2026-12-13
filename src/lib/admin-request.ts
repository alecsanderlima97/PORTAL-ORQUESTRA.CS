import "server-only";

import { cookies } from "next/headers";
import { getCurrentSession } from "@/lib/session";

const platformRoles = new Set(["platform_owner", "orquestra_admin"]);

/** Confere sessão de administrador da plataforma e o token CSRF do corpo. */
export async function adminFromRequest(request: Request) {
  const session = await getCurrentSession();
  if (!session || !platformRoles.has(session.role)) return { error: "Acesso administrativo necessário.", status: 403 } as const;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return { error: "Pedido inválido.", status: 400 } as const;
  }
  const csrfCookie = (await cookies()).get("orquestra_csrf")?.value;
  if (typeof body.csrfToken !== "string" || !csrfCookie || body.csrfToken !== csrfCookie) return { error: "Sessão administrativa inválida.", status: 400 } as const;
  return { session, body } as const;
}
