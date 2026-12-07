"use client";

import { LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function ApplyAsaasButton({ subscriptionId, summary }: { subscriptionId: string; summary: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");
  const [error, setError] = useState<string | null>(null);

  async function apply() {
    if (!window.confirm(`Aplicar na Central?\n\n${summary}\n\nNada muda no Asaas. A alteração fica registrada na auditoria.`)) return;
    setState("loading");
    setError(null);
    try {
      const csrfResponse = await fetch("/api/auth/csrf", { cache: "no-store" });
      const csrf = await csrfResponse.json() as { csrfToken?: string };
      if (!csrfResponse.ok || !csrf.csrfToken) throw new Error("Sessão administrativa inválida.");
      const response = await fetch("/api/central-admin/asaas-reconciliation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csrfToken: csrf.csrfToken, subscriptionId }),
      });
      const result = await response.json() as { error?: string };
      if (!response.ok) throw new Error(result.error ?? "Não foi possível aplicar.");
      setState("done");
      router.refresh();
    } catch (applyError) {
      setState("idle");
      setError(applyError instanceof Error ? applyError.message : "Não foi possível aplicar.");
    }
  }

  if (state === "done") return <span role="status" className="text-xs font-semibold text-emerald-700">Aplicado</span>;
  return (
    <div className="flex flex-col items-start gap-1">
      <button type="button" onClick={apply} disabled={state === "loading"} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#10243c] px-3 text-xs font-semibold text-white hover:bg-[#173044] disabled:opacity-60">
        {state === "loading" ? <LoaderCircle className="size-3.5 animate-spin" /> : null}
        {state === "loading" ? "Aplicando..." : "Aplicar Asaas"}
      </button>
      {error ? <p role="alert" className="max-w-[220px] text-xs text-red-700">{error}</p> : null}
    </div>
  );
}
