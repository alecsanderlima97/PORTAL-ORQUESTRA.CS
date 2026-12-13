import "server-only";

import { cookies } from "next/headers";
import { getCurrentSession } from "@/lib/session";

const writerRoles = new Set(["company_owner", "company_admin", "company_user"]);

/** Usuário de empresa (com tenantId da sessão) + token CSRF do corpo. Leitores (viewer) não gravam. */
export async function tenantFromRequest(request: Request) {
  const session = await getCurrentSession();
  if (!session || !session.tenantId) return { error: "Entre no portal para continuar.", status: 401 } as const;
  if (!writerRoles.has(session.role)) return { error: "Seu perfil não permite abrir chamados.", status: 403 } as const;
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return { error: "Pedido inválido.", status: 400 } as const;
  }
  const csrfCookie = (await cookies()).get("orquestra_csrf")?.value;
  if (typeof body.csrfToken !== "string" || !csrfCookie || body.csrfToken !== csrfCookie) return { error: "Sessão inválida. Recarregue a página.", status: 400 } as const;
  return { session: { ...session, tenantId: session.tenantId }, body } as const;
}
