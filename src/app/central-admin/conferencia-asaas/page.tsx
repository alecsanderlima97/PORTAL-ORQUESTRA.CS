import Link from "next/link";
import { ApplyAsaasButton } from "@/components/apply-asaas-button";
import { ControlHeading, ControlShell, EmptyState, Metric } from "@/components/control-center";
import { AsaasConfigError, AsaasRequestError, getAsaasEnvironment, isAsaasConfigured, listAsaasCustomersAndSubscriptions } from "@/lib/asaas";
import { buildAsaasReconciliation, STATE_LABELS, type ReconciliationState } from "@/lib/asaas-reconciliation";
import { getControlSnapshot } from "@/lib/control-center";
import { formatMoney, formatSnapshotDate } from "@/lib/formatters";
import { PLAN_PRICES } from "@/lib/plan-catalog";
import { requirePlatformAdmin } from "@/lib/session";

export const dynamic = "force-dynamic";

const TONE: Record<ReconciliationState, string> = {
  confere: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  valor_diferente: "bg-amber-50 text-amber-800 ring-amber-100",
  so_no_asaas: "bg-red-50 text-red-700 ring-red-100",
  cliente_sem_servico: "bg-orange-50 text-orange-700 ring-orange-100",
  so_na_central: "bg-sky-50 text-sky-700 ring-sky-100",
};

async function loadAsaas() {
  if (!isAsaasConfigured()) return { error: "O Asaas não está configurado neste ambiente." } as const;
  try {
    return { data: await listAsaasCustomersAndSubscriptions() } as const;
  } catch (error) {
    if (error instanceof AsaasConfigError) return { error: error.message } as const;
    if (error instanceof AsaasRequestError) return { error: `O Asaas recusou a consulta (código ${error.status}).` } as const;
    return { error: "Não foi possível consultar o Asaas agora." } as const;
  }
}

export default async function AsaasReconciliationPage() {
  await requirePlatformAdmin();
  const [snapshot, asaas] = await Promise.all([getControlSnapshot(), loadAsaas()]);
  const environment = getAsaasEnvironment();

  return (
    <ControlShell activePath="/central-admin/conferencia-asaas">
      <ControlHeading
        eyebrow="Financeiro"
        title="Conferência Asaas × Central"
        description="Compara as assinaturas do Asaas com os clientes e serviços da Central. Nada muda no Asaas. O botão “Aplicar Asaas” copia o valor e o vínculo para a Central, com registro na auditoria."
      />
      <section className="mt-6 rounded-lg border border-[#dfe6ee] bg-white p-5 text-sm text-[#425a70]">
        <h2 className="font-semibold text-[#173044]">Tabela de planos</h2>
        <p className="mt-2 leading-6">
          Básico {formatMoney(PLAN_PRICES.basico)} · Padrão {formatMoney(PLAN_PRICES.padrao)} · Especial a partir de {formatMoney(PLAN_PRICES.especialMinimo)} · Site {formatMoney(PLAN_PRICES.site)} sem manutenção ou {formatMoney(PLAN_PRICES.siteManutencao)} com manutenção.
        </p>
        <p className="mt-1 text-xs text-[#708198]">Ambiente do Asaas: {environment === "production" ? "produção" : "sandbox (teste)"}.</p>
      </section>

      {"error" in asaas ? (
        <div className="mt-6"><EmptyState title="Asaas indisponível" description={asaas.error ?? "Erro desconhecido."} /></div>
      ) : (() => {
        const result = buildAsaasReconciliation(snapshot, asaas.data);
        return (
          <>
            {!asaas.data.complete ? <p className="mt-4 rounded-md bg-amber-50 px-4 py-3 text-xs text-amber-800">A lista do Asaas é grande e foi lida só em parte (até 2.000 itens).</p> : null}
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
              <Metric label="Conferem" value={String(result.totals.confere)} detail="mesmo valor nos dois" tone="success" />
              <Metric label="Valor diferente" value={String(result.totals.valor_diferente)} detail="Asaas ≠ Central" tone={result.totals.valor_diferente ? "warning" : "default"} />
              <Metric label="Só no Asaas" value={String(result.totals.so_no_asaas + result.totals.cliente_sem_servico)} detail="faltam na Central" tone={result.totals.so_no_asaas + result.totals.cliente_sem_servico ? "danger" : "default"} />
              <Metric label="Só na Central" value={String(result.totals.so_na_central)} detail="sem assinatura no Asaas" />
              <Metric label="Mensal no Asaas" value={formatMoney(result.totals.asaasMonthly)} detail="assinaturas ativas" />
            </div>

            <section className="mt-6 rounded-lg border border-[#dfe6ee] bg-white">
              {result.rows.length === 0 ? <div className="p-5"><EmptyState title="Nada para comparar" description="Nenhuma assinatura no Asaas e nenhum serviço na Central." /></div> : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1160px] text-left text-sm">
                    <thead className="bg-[#f8fafc] text-xs text-[#77879a]">
                      <tr>
                        <th className="px-5 py-3">Situação</th>
                        <th className="px-5 py-3">Cliente (Asaas)</th>
                        <th className="px-5 py-3">Descrição no Asaas</th>
                        <th className="px-5 py-3">Valor Asaas</th>
                        <th className="px-5 py-3">Plano</th>
                        <th className="px-5 py-3">Na Central</th>
                        <th className="px-5 py-3">Valor Central</th>
                        <th className="px-5 py-3">Próx. venc.</th>
                        <th className="px-5 py-3">Ação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#edf1f5]">
                      {result.rows.map((row) => (
                        <tr key={row.key}>
                          <td className="px-5 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${TONE[row.state]}`}>{STATE_LABELS[row.state]}</span></td>
                          <td className="px-5 py-4 font-medium text-[#173044]">{row.customerName}{row.asaasStatus && row.asaasStatus !== "ACTIVE" ? <span className="ml-2 text-xs font-normal text-[#8593a5]">({row.asaasStatus.toLowerCase()})</span> : null}</td>
                          <td className="px-5 py-4 text-[#60738a]">{row.description || "—"}</td>
                          <td className="px-5 py-4 font-medium">{row.asaasValue == null ? "—" : formatMoney(row.asaasValue)}</td>
                          <td className="px-5 py-4 text-[#60738a]">{row.planLabel}</td>
                          <td className="px-5 py-4 text-[#60738a]">
                            {row.centralService ? <Link href={`/central-admin/servicos/${row.centralService.id}`} className="font-medium text-[#163f69] hover:underline">{row.centralService.name}</Link> : row.centralCompany ? <Link href={`/central-admin/clientes/${row.centralCompany.id}`} className="font-medium text-[#163f69] hover:underline">{row.centralCompany.name}</Link> : "Não cadastrado"}
                            {row.matchedBy ? <span className="mt-0.5 block text-xs text-[#8593a5]">ligado por {row.matchedBy}</span> : null}
                          </td>
                          <td className="px-5 py-4">{row.centralService?.monthlyFee == null ? "—" : formatMoney(row.centralService.monthlyFee)}</td>
                          <td className="px-5 py-4 text-[#60738a]">{formatSnapshotDate(row.nextDueDate)}</td>
                          <td className="px-5 py-4">
                            {row.centralService && row.asaasValue != null && (row.state !== "confere" || row.matchedBy !== "ID da assinatura" || row.centralService.plan !== row.planLabel)
                              ? <ApplyAsaasButton subscriptionId={row.key} summary={`${row.centralService.name} (${row.customerName})\nValor: ${row.centralService.monthlyFee == null ? "sem valor" : formatMoney(row.centralService.monthlyFee)} → ${formatMoney(row.asaasValue)}\nPlano: ${row.centralService.plan || "—"} → ${row.planLabel}\nLiga a assinatura do Asaas a este serviço.`} />
                              : row.state === "so_no_asaas" || row.state === "cliente_sem_servico"
                                ? <Link href="/central-admin/servicos/novo" className="text-xs font-semibold text-[#1769b0] hover:underline">Cadastrar</Link>
                                : null}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {result.customersWithoutSubscription.length ? (
              <section className="mt-6 rounded-lg border border-[#dfe6ee] bg-white p-5">
                <h2 className="font-semibold text-[#173044]">Clientes no Asaas sem assinatura</h2>
                <p className="mt-1 text-xs text-[#708198]">Podem ser clientes de cobrança avulsa ou sem preço negociado.</p>
                <p className="mt-3 text-sm leading-6 text-[#425a70]">{result.customersWithoutSubscription.join(" · ")}</p>
              </section>
            ) : null}
          </>
        );
      })()}
    </ControlShell>
  );
}
