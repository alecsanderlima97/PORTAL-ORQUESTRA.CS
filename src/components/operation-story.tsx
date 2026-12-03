"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight, Beer, Factory, LayoutGrid, ScanFace, Truck, WalletCards, type LucideIcon } from "lucide-react";
import { deployedProjects } from "@/lib/portal-data";

type Stage = {
  time: string;
  title: string;
  text: string;
  projectId: string | null;
  system: string;
  icon: LucideIcon;
};

// A história de um dia: cada etapa mostra o sistema que cuida daquela rotina.
const stages: Stage[] = [
  { time: "06:00", title: "A frota sai para a estrada", text: "Fretes, combustível, manutenção e motoristas organizados antes do primeiro quilômetro.", projectId: "orquestra-frotas", system: "Orquestra Frotas", icon: Truck },
  { time: "08:00", title: "A equipe chega", text: "Ponto registrado com reconhecimento facial e jornadas acompanhadas sem papel.", projectId: "orquestracs-face-id", system: "Orquestra Face ID", icon: ScanFace },
  { time: "10:00", title: "A produção ganha ritmo", text: "Estoque, madeira e produção acompanhados em tempo real.", projectId: "sistema-serraria", system: "Orquestra Mad360", icon: Factory },
  { time: "14:00", title: "O balcão vende", text: "Vendas, comandas, estoque e caixa na mesma tela.", projectId: "orquestra-blend", system: "Orquestra Blend", icon: Beer },
  { time: "18:00", title: "O dia fecha no azul", text: "Contas a pagar e a receber, fornecedores e decisões com números reais.", projectId: "orquestra-hub", system: "Orquestra Hub", icon: WalletCards },
  { time: "Sempre", title: "Tudo em um só lugar", text: "Cada sistema conversa com o Portal Orquestra.cs: acesso, cobrança e suporte centralizados.", projectId: null, system: "Portal Orquestra.cs", icon: LayoutGrid },
];

function stageHref(stage: Stage) {
  const project = stage.projectId ? deployedProjects.find((item) => item.id === stage.projectId) : null;
  return project?.url ?? "#solucoes";
}

/**
 * "Um dia na operação": rolagem conduz um caminhão pela estrada e o céu passa do
 * amanhecer à noite. Tudo por variáveis CSS (sem re-render a cada quadro).
 */
export function OperationStory() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      section.dataset.static = "true";
      return;
    }

    let frame = 0;
    let lastStage = -1;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const progress = range > 0 ? Math.min(1, Math.max(0, -rect.top / range)) : 0;
      // Céu: claro no meio do dia, escuro no começo e no fim.
      const daylight = Math.max(0, 1 - Math.abs(progress - 0.5) * 2.2);
      section.style.setProperty("--p", progress.toFixed(4));
      section.style.setProperty("--day", daylight.toFixed(3));
      const stage = Math.min(stages.length - 1, Math.floor(progress * stages.length));
      if (stage !== lastStage) {
        lastStage = stage;
        section.dataset.stage = String(stage);
        section.querySelectorAll<HTMLElement>("[data-story-index]").forEach((element) => {
          element.dataset.active = element.dataset.storyIndex === String(stage) ? "true" : "false";
          element.dataset.done = Number(element.dataset.storyIndex) < stage ? "true" : "false";
        });
      }
    };
    const schedule = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={sectionRef} className="lp-story" id="operacao" aria-labelledby="lp-story-title" style={{ "--n": stages.length } as React.CSSProperties}>
      <div className="lp-story__stage">
        <div className="lp-story__sky" aria-hidden="true"><span className="lp-story__sun" /></div>
        <div className="lp-container lp-story__layout">
          <header className="lp-story__head">
            <p className="lp-eyebrow">Um dia na operação</p>
            <h2 id="lp-story-title">Do primeiro caminhão ao fechamento do caixa.</h2>
          </header>

          <ol className="lp-story__steps">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const href = stageHref(stage);
              const external = href.startsWith("http");
              return (
                <li key={stage.title} className="lp-story__step" data-story-index={index} data-active={index === 0 ? "true" : "false"}>
                  <span className="lp-story__time">{stage.time}</span>
                  <h3>{stage.title}</h3>
                  <p>{stage.text}</p>
                  <a className="lp-story__system" href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                    <Icon className="size-4" aria-hidden="true" /> {stage.system} <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="lp-story__road" aria-hidden="true">
          <div className="lp-story__lane" />
          <div className="lp-story__stops">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              return (
                <span key={stage.title} className="lp-story__stop" data-story-index={index} style={{ "--i": index } as React.CSSProperties}>
                  <Icon className="size-4" />
                  <small>{stage.time}</small>
                </span>
              );
            })}
          </div>
          <div className="lp-story__truck">
            <svg viewBox="0 0 120 56" role="presentation">
              <rect x="2" y="6" width="70" height="34" rx="4" className="lp-story__truck-box" />
              <path d="M74 16h24l14 14v10H74z" className="lp-story__truck-cab" />
              <path d="M80 20h15l9 9H80z" className="lp-story__truck-glass" />
              <circle cx="22" cy="44" r="8" className="lp-story__truck-wheel" />
              <circle cx="58" cy="44" r="8" className="lp-story__truck-wheel" />
              <circle cx="96" cy="44" r="8" className="lp-story__truck-wheel" />
              <path d="M112 34h6" className="lp-story__truck-light" />
            </svg>
            <span className="lp-story__beam" />
          </div>
        </div>
      </div>
    </section>
  );
}
