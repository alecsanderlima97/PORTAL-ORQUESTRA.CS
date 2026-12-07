import { FieldValue } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { AsaasConfigError, AsaasRequestError, getAsaasCustomer, getAsaasEnvironment, getAsaasSubscription, isAsaasConfigured } from "@/lib/asaas";
import { asaasCustomerIdUpdate } from "@/lib/asaas-environment-records";
import { buildAsaasReconciliation } from "@/lib/asaas-reconciliation";
import { getControlSnapshot } from "@/lib/control-center";
import { getFirebaseAdminDb } from "@/lib/firebase-admin";
import { getCurrentSession } from "@/lib/session";

const platformRoles = new Set(["platform_owner", "orquestra_admin"]);

/**
 * Copia o valor e o vínculo de uma assinatura do Asaas para o serviço correspondente na Central.
 * Só altera a Central. O valor vem sempre do Asaas (consultado aqui), nunca do navegador.
 */
export async function POST(request: Request) {
  const session = await getCurrentSession();
  if (!session || !platformRoles.has(session.role)) return NextResponse.json({ error: "Acesso administrativo necessário." }, { status: 403 });

  let body: Record<string, unknown>;
  try {
    body = await request.json() as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });
  }
  const csrfCookie = (await cookies()).get("orquestra_csrf")?.value;
  if (typeof body.csrfToken !== "string" || !csrfCookie || body.csrfToken !== csrfCookie) return NextResponse.json({ error: "Sessão administrativa inválida." }, { status: 400 });

  const subscriptionId = typeof body.subscriptionId === "string" ? body.subscriptionId.trim() : "";
  if (!/^sub_[A-Za-z0-9]{4,64}$/.test(subscriptionId)) return NextResponse.json({ error: "Assinatura inválida." }, { status: 400 });
  if (!isAsaasConfigured()) return NextResponse.json({ error: "O Asaas não está configurado neste ambiente." }, { status: 503 });

  try {
    const environment = getAsaasEnvironment();
    const subscription = await getAsaasSubscription(subscriptionId);
    if (!subscription.customer || typeof subscription.value !== "number" || subscription.value <= 0) {
      return NextResponse.json({ error: "A assinatura no Asaas não tem cliente ou valor." }, { status: 422 });
    }
    const customer = await getAsaasCustomer(subscription.customer) as Awaited<ReturnType<typeof getAsaasCustomer>> & { cpfCnpj?: string | null; deleted?: boolean };

    const snapshot = await getControlSnapshot();
    const { rows } = buildAsaasReconciliation(snapshot, {
      customers: [{ id: customer.id, name: customer.name, cpfCnpj: customer.cpfCnpj ?? null, email: customer.email ?? null, deleted: customer.deleted === true }],
      subscriptions: [{
        id: subscription.id,
        customer: subscription.customer,
        value: subscription.value,
        status: subscription.status ?? "DESCONHECIDO",
        cycle: null,
        description: null,
        nextDueDate: subscription.nextDueDate ?? null,
        externalReference: subscription.externalReference ?? null,
        deleted: false,
      }],
    });
    const row = rows.find((item) => item.key === subscription.id);
    if (!row?.centralService) {
      return NextResponse.json({ error: "Nenhum serviço da Central corresponde a esta assinatura. Cadastre o cliente e o serviço primeiro." }, { status: 409 });
    }
    const linkedElsewhere = snapshot.services.find((service) => service.asaasSubscriptionId === subscription.id && service.id !== row.centralService?.id);
    if (linkedElsewhere) return NextResponse.json({ error: `Esta assinatura já está ligada ao serviço "${linkedElsewhere.name}".` }, { status: 409 });

    const db = getFirebaseAdminDb();
    const serviceRef = db.collection("managedServices").doc(row.centralService.id);
    const serviceDoc = await serviceRef.get();
    if (!serviceDoc.exists) return NextResponse.json({ error: "Serviço não encontrado." }, { status: 404 });
    const before = serviceDoc.data() ?? {};

    const now = FieldValue.serverTimestamp();
    const batch = db.batch();
    batch.update(serviceRef, {
      monthlyFee: subscription.value,
      plan: row.planLabel,
      [`asaasBillingEnvironments.${environment}.subscriptionId`]: subscription.id,
      [`asaasBillingEnvironments.${environment}.customerId`]: subscription.customer,
      ...(environment === "production" ? { asaasSubscriptionId: subscription.id, asaasCustomerId: subscription.customer, billingEnvironment: environment } : {}),
      billingProvider: "asaas",
      ...(subscription.nextDueDate ? { nextDueDate: subscription.nextDueDate } : {}),
      updatedAt: now,
    });

    const tenantId = typeof before.tenantId === "string" ? before.tenantId : null;
    if (tenantId && row.centralCompany && !snapshot.companies.find((company) => company.id === tenantId)?.asaasCustomerId) {
      batch.update(db.collection("companies").doc(tenantId), { ...asaasCustomerIdUpdate(environment, subscription.customer), updatedAt: now });
    }

    batch.set(db.collection("auditLogs").doc(), {
      tenantId,
      actorUserId: session.uid,
      actorRole: session.role,
      action: "billing.reconciliation.applied",
      targetType: "managedService",
      targetId: row.centralService.id,
      createdAt: now,
      metadata: {
        provider: "asaas",
        environment,
        subscriptionId: subscription.id,
        reason: "Conferência Asaas × Central",
        before: { monthlyFee: typeof before.monthlyFee === "number" ? before.monthlyFee : null, plan: typeof before.plan === "string" ? before.plan : null, asaasSubscriptionId: typeof before.asaasSubscriptionId === "string" ? before.asaasSubscriptionId : null },
        after: { monthlyFee: subscription.value, plan: row.planLabel, asaasSubscriptionId: subscription.id },
      },
    });
    await batch.commit();

    return NextResponse.json({ ok: true, serviceId: row.centralService.id, monthlyFee: subscription.value, plan: row.planLabel });
  } catch (error) {
    if (error instanceof AsaasConfigError) return NextResponse.json({ error: error.message }, { status: 503 });
    if (error instanceof AsaasRequestError) return NextResponse.json({ error: error.status === 404 ? "Assinatura não encontrada no Asaas." : "O Asaas recusou a consulta." }, { status: 502 });
    console.error("asaas-reconciliation", error instanceof Error ? error.message : "erro");
    return NextResponse.json({ error: "Não foi possível aplicar agora." }, { status: 500 });
  }
}
