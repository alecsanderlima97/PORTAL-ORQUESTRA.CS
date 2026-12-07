/**
 * Tabela de planos da Orquestra.cs (fonte única).
 * Os valores cobrados de verdade ficam no Asaas; aqui só classificamos o valor de cada mensalidade.
 */
export type PlanTier = "basico" | "padrao" | "especial" | "site" | "site_manutencao" | "sem_preco" | "fora_da_tabela";

export const PLAN_LABELS: Record<PlanTier, string> = {
  basico: "Básico",
  padrao: "Padrão",
  especial: "Especial",
  site: "Site sem manutenção",
  site_manutencao: "Site com manutenção",
  sem_preco: "Sem preço",
  fora_da_tabela: "Fora da tabela",
};

export const PLAN_PRICES = {
  basico: 89.9,
  padrao: 120,
  especialMinimo: 300,
  site: 65,
  siteManutencao: 120,
} as const;

const SITE_TYPES = new Set(["site", "landing_page"]);

function same(a: number, b: number) {
  return Math.abs(a - b) < 0.01;
}

/** Classifica uma mensalidade pela tabela. `type` diferencia site de sistema. */
export function classifyPlan(value: number | null | undefined, type?: string | null): PlanTier {
  if (value == null || !Number.isFinite(value) || value <= 0) return "sem_preco";
  if (type && SITE_TYPES.has(type)) {
    if (same(value, PLAN_PRICES.site)) return "site";
    if (same(value, PLAN_PRICES.siteManutencao)) return "site_manutencao";
  }
  if (same(value, PLAN_PRICES.basico)) return "basico";
  if (same(value, PLAN_PRICES.padrao)) return "padrao";
  if (value >= PLAN_PRICES.especialMinimo) return "especial";
  return "fora_da_tabela";
}
