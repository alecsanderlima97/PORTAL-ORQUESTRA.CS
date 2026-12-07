import type { AsaasCustomerSummary, AsaasSubscriptionSummary } from "@/lib/asaas";
import { classifyPlan, PLAN_LABELS, type PlanTier } from "@/lib/plan-catalog";
import type { CompanyRecord, ControlSnapshot, ManagedService } from "@/lib/platform-types";

export type ReconciliationState = "confere" | "valor_diferente" | "so_no_asaas" | "cliente_sem_servico" | "so_na_central";

export type ReconciliationRow = {
  key: string;
  state: ReconciliationState;
  customerName: string;
  description: string | null;
  asaasValue: number | null;
  asaasStatus: string | null;
  nextDueDate: string | null;
  plan: PlanTier;
  planLabel: string;
  centralCompany: { id: string; name: string } | null;
  centralService: { id: string; name: string; monthlyFee: number | null; plan: string } | null;
  matchedBy: string | null;
};

export const STATE_LABELS: Record<ReconciliationState, string> = {
  confere: "Confere",
  valor_diferente: "Valor diferente",
  so_no_asaas: "Só no Asaas",
  cliente_sem_servico: "Cliente sem serviço na Central",
  so_na_central: "Só na Central",
};

const digits = (value: string | null | undefined) => (value ?? "").replace(/\D/g, "");
const normalize = (value: string | null | undefined) =>
  (value ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const companyName = (company: CompanyRecord) => company.tradeName || company.legalName;
const same = (a: number | null, b: number | null) => a != null && b != null && Math.abs(a - b) < 0.01;

function findCompany(snapshot: ControlSnapshot, customer: AsaasCustomerSummary | undefined, customerId: string) {
  const byId = snapshot.companies.find((company) => company.asaasCustomerId === customerId);
  if (byId) return { company: byId, by: "ID do cliente no Asaas" };
  if (!customer) return null;
  const doc = digits(customer.cpfCnpj);
  if (doc.length >= 11) {
    const byDoc = snapshot.companies.find((company) => [company.document, company.cpf, company.cnpj].some((value) => digits(value) === doc));
    if (byDoc) return { company: byDoc, by: "CPF/CNPJ" };
  }
  const name = normalize(customer.name);
  const byName = name ? snapshot.companies.find((company) => [company.legalName, company.tradeName].some((value) => normalize(value) === name)) : undefined;
  return byName ? { company: byName, by: "nome" } : null;
}

export function buildAsaasReconciliation(
  snapshot: ControlSnapshot,
  asaas: { customers: AsaasCustomerSummary[]; subscriptions: AsaasSubscriptionSummary[] },
) {
  const customers = new Map(asaas.customers.map((customer) => [customer.id, customer]));
  const usedServices = new Set<string>();
  const rows: ReconciliationRow[] = [];

  const subscriptions = asaas.subscriptions.filter((subscription) => !subscription.deleted);
  for (const subscription of subscriptions) {
    const customer = customers.get(subscription.customer);
    let service: ManagedService | undefined = snapshot.services.find((item) => item.asaasSubscriptionId === subscription.id);
    let matchedBy: string | null = service ? "ID da assinatura" : null;
    let company = service ? snapshot.companies.find((item) => item.id === service?.tenantId) ?? null : null;

    if (!service) {
      const found = findCompany(snapshot, customer, subscription.customer);
      company = found?.company ?? null;
      matchedBy = found?.by ?? null;
      const candidates = snapshot.services.filter(
        (item) => !usedServices.has(item.id) && (item.asaasCustomerId === subscription.customer || (company && item.tenantId === company.id)),
      );
      service = candidates.find((item) => same(item.monthlyFee, subscription.value)) ?? (candidates.length === 1 ? candidates[0] : undefined);
    }
    if (service) usedServices.add(service.id);

    const plan = classifyPlan(subscription.value, service?.type);
    const state: ReconciliationState = !company && !service ? "so_no_asaas"
      : !service ? "cliente_sem_servico"
        : same(service.monthlyFee, subscription.value) ? "confere" : "valor_diferente";

    rows.push({
      key: subscription.id,
      state,
      customerName: customer?.name ?? "Cliente não encontrado no Asaas",
      description: subscription.description,
      asaasValue: subscription.value,
      asaasStatus: subscription.status,
      nextDueDate: subscription.nextDueDate,
      plan,
      planLabel: PLAN_LABELS[plan],
      centralCompany: company ? { id: company.id, name: companyName(company) } : null,
      centralService: service ? { id: service.id, name: service.name, monthlyFee: service.monthlyFee, plan: service.plan } : null,
      matchedBy,
    });
  }

  for (const service of snapshot.services) {
    if (usedServices.has(service.id) || !service.tenantId) continue;
    const company = snapshot.companies.find((item) => item.id === service.tenantId) ?? null;
    const plan = classifyPlan(service.monthlyFee, service.type);
    rows.push({
      key: `central-${service.id}`,
      state: "so_na_central",
      customerName: company ? companyName(company) : "Cliente não vinculado",
      description: null,
      asaasValue: null,
      asaasStatus: null,
      nextDueDate: service.nextDueDate,
      plan,
      planLabel: PLAN_LABELS[plan],
      centralCompany: company ? { id: company.id, name: companyName(company) } : null,
      centralService: { id: service.id, name: service.name, monthlyFee: service.monthlyFee, plan: service.plan },
      matchedBy: null,
    });
  }

  const order: ReconciliationState[] = ["valor_diferente", "so_no_asaas", "cliente_sem_servico", "so_na_central", "confere"];
  rows.sort((a, b) => order.indexOf(a.state) - order.indexOf(b.state) || a.customerName.localeCompare(b.customerName, "pt-BR"));

  const subscribed = new Set(subscriptions.map((subscription) => subscription.customer));
  const customersWithoutSubscription = asaas.customers.filter((customer) => !customer.deleted && !subscribed.has(customer.id)).map((customer) => customer.name);

  const count = (state: ReconciliationState) => rows.filter((row) => row.state === state).length;
  return {
    rows,
    customersWithoutSubscription,
    totals: {
      confere: count("confere"),
      valor_diferente: count("valor_diferente"),
      so_no_asaas: count("so_no_asaas"),
      cliente_sem_servico: count("cliente_sem_servico"),
      so_na_central: count("so_na_central"),
      asaasMonthly: subscriptions.filter((subscription) => subscription.status === "ACTIVE").reduce((sum, subscription) => sum + subscription.value, 0),
    },
  };
}
