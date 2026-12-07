import Link from "next/link";
import type { HeadquartersReport, ReportTone } from "@/lib/headquarters-report";

const toneDot: Record<ReportTone, string> = {
  ok: "bg-[#3e8a5f]",
  atencao: "bg-[#c08a2e]",
  alerta: "bg-[#b4463f]",
  neutro: "bg-[#8a97a3]",
};

/* Resumo do dia da Central Admin. Dados vindos do servidor (cobranças, sistemas, uso). */
export function MorningBriefing({ report, showLink = false }: { report: HeadquartersReport; showLink?: boolean }) {
  const updated = new Date(report.generatedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
  return (
    <section aria-label="Resumo do dia" className="rounded-[14px] border border-[#d9e0e8] bg-white p-4 md:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[15px] font-semibold text-[#17212b]">{report.greeting}! Resumo de hoje</h2>
        <span className="text-xs text-[#7a8792]">
          Atualizado às {updated}
          {showLink ? (
            <>
              {" · "}
              <Link href="/central-admin/sede" className="font-medium text-[#2f5d8a] underline-offset-2 hover:underline">Abrir a sede</Link>
            </>
          ) : null}
        </span>
      </div>
      <ul className="mt-3 grid gap-x-6 gap-y-2 md:grid-cols-2">
        {report.briefing.map((item) => (
          <li key={`${item.title}-${item.detail}`} className="flex items-start gap-2.5 text-sm">
            <span className={`mt-1.5 size-2 flex-none rounded-full ${toneDot[item.tone]}`} aria-hidden="true" />
            <span><span className="font-medium text-[#1d2833]">{item.title}</span> <span className="text-[#5d6b77]">· {item.detail}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
