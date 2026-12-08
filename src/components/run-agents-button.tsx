"use client";

import { LoaderCircle, Play } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function RunAgentsButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setMessage(null);
    try {
      const csrfResponse = await fetch("/api/auth/csrf", { cache: "no-store" });
      const csrf = await csrfResponse.json() as { csrfToken?: string };
      if (!csrfResponse.ok || !csrf.csrfToken) throw new Error("Sessão administrativa inválida.");
      const response = await fetch("/api/central-admin/agents/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ csrfToken: csrf.csrfToken }),
      });
      const result = await response.json() as { error?: string; runs?: unknown[] };
      if (!response.ok) throw new Error(result.error ?? "Falha ao rodar os agentes.");
      setMessage(`${result.runs?.length ?? 0} agentes trabalharam agora.`);
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Falha ao rodar os agentes.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex items-center gap-3">
      {message ? <span role="status" className="text-xs text-[#60738a]">{message}</span> : null}
      <button type="button" onClick={run} disabled={loading} className="inline-flex h-10 items-center gap-2 rounded-md bg-[#10243c] px-4 text-sm font-semibold text-white hover:bg-[#173044] disabled:opacity-60">
        {loading ? <LoaderCircle className="size-4 animate-spin" /> : <Play className="size-4" />}
        {loading ? "Trabalhando..." : "Rodar agentes agora"}
      </button>
    </div>
  );
}
