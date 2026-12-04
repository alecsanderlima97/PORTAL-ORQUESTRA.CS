"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Beer, ChevronLeft, ChevronRight, Car, Dumbbell, Factory, LayoutGrid, ScanFace, Scissors, Shirt, Truck, WalletCards, type LucideIcon } from "lucide-react";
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

const SLIDE_MS = 6500;

/**
 * "Sistemas na prática": uma tela só (sem rolagem longa). Cada sistema aparece
 * em foto de tela cheia com zoom de câmera e a placa vindo em direção à tela;
 * troca sozinho, pausa com o ponteiro/foco e aceita toque, deslize e setas.
 */
export function OperationStory() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);
  const swipeRef = useRef<{ x: number; y: number } | null>(null);

  const go = useCallback((index: number) => {
    setActive((index + stages.length) % stages.length);
  }, []);

  // Só roda a troca automática com a seção na tela.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => go(active + 1), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [active, paused, visible, go]);

  return (
    <section
      ref={sectionRef}
      className="lp-trip"
      id="operacao"
      aria-labelledby="lp-trip-title"
      aria-roledescription="carrossel"
      style={{ "--n": stages.length, "--slide-ms": `${SLIDE_MS}ms` } as CSSProperties}
      data-paused={paused || !visible ? "true" : "false"}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setPaused(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") setPaused(false); }}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={(event) => { swipeRef.current = { x: event.clientX, y: event.clientY }; }}
      onPointerUp={(event) => {
        const start = swipeRef.current;
        swipeRef.current = null;
        if (!start) return;
        const dx = event.clientX - start.x;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(event.clientY - start.y)) go(active + (dx < 0 ? 1 : -1));
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight") { event.preventDefault(); go(active + 1); }
        if (event.key === "ArrowLeft") { event.preventDefault(); go(active - 1); }
      }}
    >
      <div className="lp-trip__stage">
        <div className="lp-trip__scenes" aria-hidden="true">
          {stages.map((stage, index) => (
            <div
              key={stage.title}
              className="lp-trip__scene"
              data-active={index === active ? "true" : "false"}
              style={{ backgroundImage: `url("${stage.image}")` }}
            />
          ))}
        </div>

        <div className="lp-trip__world" aria-hidden="true">
          {stages.map((stage, index) => {
            const Icon = stage.icon;
            return index === active ? (
              <div key={`${stage.title}-${active}`} className="lp-trip__sign" style={{ "--side": stage.side } as CSSProperties}>
                <span className="lp-trip__sign-board">
                  <Icon className="size-5" />
                  <span><small>{stage.time}</small><strong>{stage.system}</strong></span>
                </span>
              </div>
            ) : null;
          })}
        </div>

        <div className="lp-container lp-trip__overlay">
          <header className="lp-trip__head">
            <p className="lp-eyebrow">Sistemas na prática</p>
            <h2 id="lp-trip-title">Uma solução para cada rotina de trabalho.</h2>
          </header>

          <ol className="lp-trip__cards" aria-live={paused ? "polite" : "off"}>
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              const href = stageHref(stage);
              const external = href.startsWith("http");
              return (
                <li key={stage.title} className="lp-trip__card" data-active={index === active ? "true" : "false"} aria-hidden={index !== active}>
                  <span className="lp-trip__meta"><span>{stage.time}</span>{stage.place}</span>
                  <h3>{stage.title}</h3>
                  <p>{stage.text}</p>
                  <a className="lp-trip__system" href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} tabIndex={index === active ? 0 : -1}>
                    <Icon className="size-4" aria-hidden="true" /> {stage.system} <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="lp-trip__controls">
          <button type="button" className="lp-trip__arrow" onClick={() => go(active - 1)} aria-label="Sistema anterior"><ChevronLeft className="size-4" /></button>
          <div className="lp-trip__timeline" role="tablist" aria-label="Escolha um sistema">
            <span className="lp-trip__progress" style={{ "--i": active } as CSSProperties} />
            {stages.map((stage, index) => {
              const Icon = stage.icon;
              return (
                <button
                  key={stage.title}
                  type="button"
                  role="tab"
                  className="lp-trip__dot"
                  aria-selected={index === active}
                  aria-label={stage.system}
                  data-active={index === active ? "true" : "false"}
                  data-done={index < active ? "true" : "false"}
                  style={{ "--i": index } as CSSProperties}
                  onClick={() => go(index)}
                >
                  <Icon className="size-3.5" />
                </button>
              );
            })}
          </div>
          <button type="button" className="lp-trip__arrow" onClick={() => go(active + 1)} aria-label="Próximo sistema"><ChevronRight className="size-4" /></button>
        </div>
      </div>
    </section>
  );
}
