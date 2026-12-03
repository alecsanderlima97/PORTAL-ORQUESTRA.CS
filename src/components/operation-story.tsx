"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowUpRight, Beer, Car, Dumbbell, Factory, LayoutGrid, ScanFace, Scissors, Shirt, Truck, WalletCards, type LucideIcon } from "lucide-react";
import { deployedProjects } from "@/lib/portal-data";

type Stage = {
  time: string;
  place: string;
  title: string;
  text: string;
  projectId: string | null;
  system: string;
  icon: LucideIcon;
  image: string;
  side: -1 | 1;
};

// Uma história independente por sistema: o segmento atendido e a rotina que ele organiza.
const stages: Stage[] = [
  { time: "Transporte", place: "Transportadoras e frotas próprias", title: "Frota planejada antes da partida", text: "O gestor acompanha fretes, abastecimentos e manutenções de cada veículo, calcula o custo por quilômetro e recebe alertas de vencimento de documentos e de motoristas.", projectId: "orquestra-frotas", system: "Orquestra Frotas", icon: Truck, image: "/historia/frotas.webp", side: 1 },
  { time: "Recursos humanos", place: "Empresas com equipes", title: "Registro de ponto por reconhecimento facial", text: "Os colaboradores registram a jornada em segundos, e o setor administrativo acompanha entradas, saídas e escalas em um painel único.", projectId: "orquestracs-face-id", system: "Orquestra Face ID", icon: ScanFace, image: "/historia/face-id.webp", side: -1 },
  { time: "Indústria", place: "Serrarias e indústrias de madeira", title: "Produção e estoque sob controle", text: "A gestão de produção registra a entrada de matéria-prima, acompanha o beneficiamento e mantém o estoque atualizado, com a manutenção da frota no mesmo sistema.", projectId: "sistema-serraria", system: "Orquestra Mad360", icon: Factory, image: "/catalogo/mad360-industrial.jpg", side: 1 },
  { time: "Gestão financeira", place: "Empresas de todos os portes", title: "Decisões com números confiáveis", text: "Contas a pagar e a receber, fornecedores e compras organizados em uma visão administrativa que mostra a saúde financeira da empresa.", projectId: "orquestra-hub", system: "Orquestra Hub", icon: WalletCards, image: "/catalogo/orquestra-hub-natural.webp", side: -1 },
  { time: "Bebidas", place: "Bares, adegas e distribuidoras", title: "Venda, estoque e caixa no mesmo fluxo", text: "Cada venda ou comanda baixa o estoque automaticamente, e o fechamento de caixa fica pronto ao final do expediente.", projectId: "orquestra-blend", system: "Orquestra Blend", icon: Beer, image: "/catalogo/orquestra-blend-natural.webp", side: 1 },
  { time: "Varejo de moda", place: "Lojas e marcas de vestuário", title: "Do cadastro da peça à venda", text: "Produtos e catálogo organizados, atendimento acompanhado e a rotina comercial da loja reunida em um só lugar.", projectId: "orquestra-moda", system: "Orquestra Moda", icon: Shirt, image: "/catalogo/orquestra-moda-natural.webp", side: -1 },
  { time: "Beleza e serviços", place: "Studios e salões", title: "Agenda cheia e organizada", text: "Os serviços são agendados com horário e profissional definidos, e o histórico de cada cliente fica disponível para um atendimento mais próximo.", projectId: "orquestra-studio", system: "Orquestra Studio", icon: Scissors, image: "/catalogo/studio-ambiente.png", side: 1 },
  { time: "Estética automotiva", place: "Estéticas e centros de serviço", title: "Cada veículo com sua ordem de serviço", text: "Agendamentos, ordens de serviço e clientes conectados, com o acompanhamento de cada etapa até a entrega do veículo.", projectId: "orquestra-auto-detail", system: "Orquestra Auto Detail", icon: Car, image: "/catalogo/auto-detail-ambiente.png", side: -1 },
  { time: "Academias", place: "Academias e estúdios de treino", title: "Alunos, treinos e professores integrados", text: "Os professores montam e acompanham os treinos, os alunos consultam a rotina do dia, e a gestão financeira da academia fica centralizada.", projectId: "orquestra-fit", system: "Orquestra Fit", icon: Dumbbell, image: "/catalogo/fit-identidade.jpg", side: 1 },
  { time: "Orquestra.cs", place: "Portal do cliente", title: "Todos os sistemas em um só lugar", text: "Pelo Portal Orquestra.cs, cada empresa acessa seus sistemas, acompanha a assinatura e fala com o suporte, com segurança e transparência.", projectId: null, system: "Portal Orquestra.cs", icon: LayoutGrid, image: "/orquestra-portal-dimension-v2.webp", side: -1 },
];

function stageHref(stage: Stage) {
  const project = stage.projectId ? deployedProjects.find((item) => item.id === stage.projectId) : null;
  return project?.url ?? "#solucoes";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * "Sistemas na prática": câmera de frente. Cada segmento surge no fundo da cena,
 * vem na direção da tela e abre a história daquele sistema.
 * Toda a animação sai de variáveis CSS escritas a cada quadro (sem re-render).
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

    const stageNodes = Array.from(section.querySelectorAll<HTMLElement>("[data-trip-index]"));
    let frame = 0;
    let lastActive = -1;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const range = rect.height - window.innerHeight;
      const progress = range > 0 ? clamp(-rect.top / range, 0, 1) : 0;
      const position = progress * stages.length;
      const daylight = Math.max(0, 1 - Math.abs(progress - 0.45) * 2.3);
      section.style.setProperty("--p", progress.toFixed(4));
      section.style.setProperty("--day", daylight.toFixed(3));

      stageNodes.forEach((node) => {
        const index = Number(node.dataset.tripIndex);
        node.style.setProperty("--t", (position - index).toFixed(4));
      });

      // O cartão troca junto com a foto que domina a tela.
      const active = clamp(Math.floor(position + 0.1), 0, stages.length - 1);
      if (active !== lastActive) {
        lastActive = active;
        section.querySelectorAll<HTMLElement>("[data-trip-card], [data-trip-dot]").forEach((element) => {
          const index = Number(element.dataset.tripCard ?? element.dataset.tripDot);
          element.dataset.active = index === active ? "true" : "false";
          element.dataset.done = index < active ? "true" : "false";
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
    <section ref={sectionRef} className="lp-trip" id="operacao" aria-labelledby="lp-trip-title" style={{ "--n": stages.length } as CSSProperties}>
      <div className="lp-trip__stage">
        {/* Cenas da história: abrem quando o caminhão chega. */}
        <div className="lp-trip__scenes" aria-hidden="true">
          {stages.map((stage, index) => (
            <div
              key={stage.title}
              className={`lp-trip__scene${index === 0 ? " lp-trip__scene--first" : ""}${index === stages.length - 1 ? " lp-trip__scene--last" : ""}`}
              data-trip-index={index}
              style={{ backgroundImage: `url("${stage.image}")` }}
            />
          ))}
        </div>

        {/* Placas dos destinos: vêm do fundo da cena em direção à câmera. */}
        <div className="lp-trip__world" aria-hidden="true">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            return (
              <div key={stage.title} className="lp-trip__sign" data-trip-index={index} style={{ "--side": stage.side } as CSSProperties}>
                <span className="lp-trip__sign-board">
                  <Icon className="size-5" />
                  <span><small>{stage.time}</small><strong>{stage.system}</strong></span>
                </span>
                <span className="lp-trip__sign-post" />
              </div>
            );
          })}
        </div>

        <div className="lp-container lp-trip__overlay">
          <header className="lp-trip__head">
            <p className="lp-eyebrow">Sistemas na prática</p>
            <h2 id="lp-trip-title">Uma solução para cada rotina de trabalho.</h2>
          </header>

          <ol className="lp-trip__cards">
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const href = stageHref(stage);
              const external = href.startsWith("http");
              return (
                <li key={stage.title} className="lp-trip__card" data-trip-card={index} data-active={index === 0 ? "true" : "false"}>
                  <span className="lp-trip__meta"><span>{stage.time}</span>{stage.place}</span>
                  <h3>{stage.title}</h3>
                  <p>{stage.text}</p>
                  <a className="lp-trip__system" href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined}>
                    <Icon className="size-4" aria-hidden="true" /> {stage.system} <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="lp-trip__timeline" aria-hidden="true">
          <span className="lp-trip__progress" />
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            return (
              <span key={stage.title} className="lp-trip__dot" data-trip-dot={index} style={{ "--i": index } as CSSProperties}>
                <Icon className="size-3.5" />
              </span>
            );
          })}
        </div>
      </div>
    </section>
  );
}
