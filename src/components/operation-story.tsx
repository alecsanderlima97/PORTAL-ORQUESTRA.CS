"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { ArrowUpRight, Beer, Car, Dumbbell, Factory, LayoutGrid, ScanFace, Shirt, Truck, WalletCards, type LucideIcon } from "lucide-react";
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

// Um dia, uma rota: o caminhão do Seu Zé liga as pessoas, e cada uma usa o seu sistema.
const stages: Stage[] = [
  { time: "06:00", place: "Distribuidora", title: "Seu Zé pega a estrada", text: "Antes do sol, Seu Zé confere a rota no celular: bebidas para a adega, roupas para a loja e um pedido da serraria. Combustível lançado, revisão em dia.", projectId: "orquestra-frotas", system: "Orquestra Frotas", icon: Truck, image: "/historia/frotas.webp", side: 1 },
  { time: "07:30", place: "Serraria", title: "A turma chega na serraria", text: "Enquanto o caminhão se aproxima, a equipe entra e bate o ponto olhando para o tablet. Sem fila, sem cartão perdido.", projectId: "orquestracs-face-id", system: "Orquestra Face ID", icon: ScanFace, image: "/historia/face-id.webp", side: -1 },
  { time: "08:00", place: "Serraria", title: "Dona Lourdes recebe a carga", text: "Ela confere o pedido do Zé e dá entrada no estoque. A nota segue sozinha para o financeiro, sem digitar duas vezes.", projectId: "sistema-serraria", system: "Orquestra Mad360", icon: Factory, image: "/catalogo/mad360-industrial.jpg", side: 1 },
  { time: "10:00", place: "Adega do Robson", title: "Cerveja gelada no balcão", text: "Zé descarrega as caixas. Robson vê o estoque subir na hora e o balcão já vende, com comanda e caixa na mesma tela.", projectId: "orquestra-blend", system: "Orquestra Blend", icon: Beer, image: "/catalogo/orquestra-blend-natural.webp", side: -1 },
  { time: "13:00", place: "Loja da Dona Maria", title: "Coleção nova na vitrine", text: "As peças chegam, Dona Maria fotografa, cadastra e avisa as clientes no mesmo dia.", projectId: "orquestra-moda", system: "Orquestra Moda", icon: Shirt, image: "/catalogo/orquestra-moda-natural.webp", side: 1 },
  { time: "16:00", place: "Estética do Diego", title: "Hora de deixar o caminhão brilhando", text: "Entregas feitas, Zé passa na estética do Diego. O horário estava marcado e o serviço aberto na ordem antes de ele chegar.", projectId: "orquestra-auto-detail", system: "Orquestra Auto Detail", icon: Car, image: "/catalogo/auto-detail-ambiente.png", side: -1 },
  { time: "18:00", place: "Distribuidora", title: "Patrícia fecha o dia", text: "Entregas recebidas, contas conferidas e fornecedores em dia. No financeiro, o dia fecha sem planilha.", projectId: "orquestra-hub", system: "Orquestra Hub", icon: WalletCards, image: "/catalogo/hub-identidade.png", side: 1 },
  { time: "19:00", place: "Academia do bairro", title: "Seu Zé vai treinar", text: "Depois do volante, o treino do dia já está no celular, montado pelo professor.", projectId: "orquestra-fit", system: "Orquestra Fit", icon: Dumbbell, image: "/catalogo/fit-identidade.jpg", side: -1 },
  { time: "Noite", place: "Orquestra.cs", title: "Cada um no seu sistema, todos conectados", text: "E o Edson, do marketing, usa o site para trazer o próximo cliente. Acesso, cobrança e suporte de tudo isso num só lugar.", projectId: null, system: "Portal Orquestra.cs", icon: LayoutGrid, image: "/orquestra-portal-dimension-v2.webp", side: 1 },
];

function stageHref(stage: Stage) {
  const project = stage.projectId ? deployedProjects.find((item) => item.id === stage.projectId) : null;
  return project?.url ?? "#solucoes";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

/**
 * "Um dia na operação": câmera de frente para a estrada. Cada destino surge no
 * horizonte, vem na direção da tela e, ao chegar, abre a cena da história.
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
                  <span><small>{stage.time}</small><strong>{stage.place}</strong></span>
                </span>
                <span className="lp-trip__sign-post" />
              </div>
            );
          })}
        </div>

        <div className="lp-container lp-trip__overlay">
          <header className="lp-trip__head">
            <p className="lp-eyebrow">Um dia na operação</p>
            <h2 id="lp-trip-title">Uma rota, várias empresas, tudo conectado.</h2>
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
          <span className="lp-trip__marker"><Truck className="size-4" /></span>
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
