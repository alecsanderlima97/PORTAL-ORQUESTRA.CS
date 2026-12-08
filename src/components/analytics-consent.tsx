"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID?.trim() ?? "";
const KEY = "oq_cookies";
const PRIVATE_AREA = /^\/(central-admin|portal|login|pagar)(\/|$)/;

type Choice = "aceito" | "recusado" | null;

function readChoice(): Choice {
  try {
    const value = localStorage.getItem(KEY);
    return value === "aceito" || value === "recusado" ? value : null;
  } catch {
    return null;
  }
}

/** Google Analytics só nas páginas públicas e só depois que o visitante aceita os cookies. */
export function AnalyticsConsent() {
  const pathname = usePathname() ?? "/";
  const [choice, setChoice] = useState<Choice>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lê a escolha salva só no navegador
    setChoice(readChoice());
    setReady(true);
  }, []);

  // Ao navegar para a área logada sem recarregar, o GA já carregado para de registrar.
  useEffect(() => {
    if (GA_ID) (window as unknown as Record<string, boolean>)[`ga-disable-${GA_ID}`] = PRIVATE_AREA.test(pathname);
  }, [pathname]);

  if (!GA_ID ||!/^G-[A-Z0-9]{4,20}$/.test(GA_ID) || PRIVATE_AREA.test(pathname)) return null;

  const decide = (value: Exclude<Choice, null>) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* sem armazenamento: vale só nesta visita */
    }
    setChoice(value);
  };

  return (
    <>
      {choice === "aceito" ? (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');`}
          </Script>
        </>
      ) : null}
      {ready && choice === null ? (
        <div role="dialog" aria-live="polite" aria-label="Aviso de cookies"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-xl rounded-lg border border-[#d7e1ec] bg-white p-4 text-sm text-[#203752] shadow-lg">
          <p>
            Usamos cookies do Google Analytics para saber quantas pessoas visitam o site e melhorar o conteúdo.
            Nada é ativado sem a sua permissão.
          </p>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => decide("recusado")}
              className="rounded-md px-4 py-2 font-semibold text-[#203752] ring-1 ring-[#d7e1ec] hover:bg-[#f5f8fb] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1769b0]">
              Recusar
            </button>
            <button type="button" onClick={() => decide("aceito")}
              className="rounded-md bg-[#10243c] px-4 py-2 font-semibold text-white hover:bg-[#173044] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1769b0]">
              Aceitar
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
