"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { deployedProjects, projectCatalogDetails, type ProjectAccent } from "@/lib/portal-data";

// Cores de destaque iguais às do catálogo do site.
const accentColors: Record<ProjectAccent, string> = {
  wood: "#d1a06a",
  teal: "#3fc6b8",
  olive: "#b4c45e",
  green: "#4fcf84",
  graphite: "#9eb0c4",
  rose: "#ec92b6",
  wine: "#d4607c",
  denim: "#6a9df0",
  slate: "#86a5c2",
};

/*
 * Salas da ilustração (em % da imagem 1280×720). Índice 0 = térreo, à esquerda.
 * Se a imagem for trocada, só estes números precisam ser ajustados.
 */
const COL = { left: { x: 18.5, w: 27.2 }, right: { x: 55.6, w: 27 } };
const ROWS = [
  { y: 78.5, h: 16.5 }, // térreo
  { y: 62, h: 14.5 }, // 2º andar
  { y: 43.5, h: 16.5 }, // 3º andar
  { y: 25, h: 16.5 }, // 4º andar
  { y: 5, h: 18 }, // 5º andar
];

const roomDefs = [
  { id: "orquestra-frotas", activity: "Frete agendado" },
  { id: "orquestracs-face-id", activity: "Ponto registrado" },
  { id: "sistema-serraria", activity: "Lote no estoque" },
  { id: "orquestra-hub", activity: "Conta conciliada" },
  { id: "orquestra-blend", activity: "Venda no caixa" },
  { id: "orquestra-moda", activity: "Pedido separado" },
  { id: "orquestra-studio", activity: "Horário confirmado" },
  { id: "orquestra-auto-detail", activity: "OS concluída" },
  { id: "orquestra-fit", activity: "Treino atualizado" },
  { id: "orquestra-one", activity: "Serviço agendado" },
];

const rooms = roomDefs.map(({ id, activity }, index) => {
  const project = deployedProjects.find((item) => item.id === id);
  const details = projectCatalogDetails[id];
  const floor = Math.floor(index / 2);
  const col = index % 2 === 0 ? COL.left : COL.right;
  const row = ROWS[floor];
  return {
    id,
    activity,
    floor,
    name: project?.name ?? id,
    audience: details?.audience ?? project?.category ?? "",
    description: project?.description ?? "",
    url: project?.url ?? null,
    color: accentColors[project?.accent ?? "slate"],
    box: { left: col.x, top: row.y, width: col.w, height: row.h },
  };
});

const PING_MS = 1900;

/**
 * Prédio da Orquestra.cs: ilustração isométrica em corte, com cada sala
 * clicável (um sistema por sala), avisos de atividade surgindo nas salas e
 * dados subindo pelo elevador. Sem WebGL: só imagem, HTML e CSS.
 */
export function OrquestraTower() {
  const sectionRef = useRef<HTMLElement>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [ping, setPing] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  // Avisos de atividade passeando pelas salas (pausa fora da tela).
  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setPing((current) => (current + 3 + Math.floor(Math.random() * 5)) % rooms.length);
    }, PING_MS);
    return () => window.clearInterval(timer);
  }, [visible]);

  const room = selected !== null ? rooms[selected] : null;

  // Câmera: aproxima da sala em foco (leve no hover, forte ao clicar) sem mostrar borda vazia.
  const focus = selected ?? hovered;
  const zoom = selected !== null ? 1.6 : hovered !== null ? 1.1 : 1.03;
  const limit = 50 - 50 / zoom;
  const clamp = (value: number) => Math.max(-limit, Math.min(limit, value));
  const focusBox = focus !== null ? rooms[focus].box : null;
  const shiftX = focusBox ? clamp(50 - (focusBox.left + focusBox.width / 2)) : 0;
  const shiftY = focusBox ? clamp(50 - (focusBox.top + focusBox.height / 2)) : 0;

  // Paralaxe com o mouse: escreve direto no CSS, sem re-render.
  const onFramePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    event.currentTarget.style.setProperty("--px", `${(-x * 14).toFixed(1)}px`);
    event.currentTarget.style.setProperty("--py", `${(-y * 10).toFixed(1)}px`);
  };
  const onFramePointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty("--px", "0px");
    event.currentTarget.style.setProperty("--py", "0px");
  };

  return (
    <section ref={sectionRef} className="lp-tower" id="predio" aria-labelledby="lp-tower-title" data-visible={visible ? "true" : "false"}>
      <div className="lp-container">
        <header className="lp-tower__copy">
          <p className="lp-eyebrow">Por dentro da Orquestra.cs</p>
          <h2 id="lp-tower-title">Um prédio inteiro trabalhando pela sua operação.</h2>
          <p>Cada sala abriga um sistema especializado. Passe o mouse ou toque em uma sala para conhecer.</p>
        </header>

        <div className="lp-tower__stage">
        <div className="lp-tower__frame" data-focus={focus !== null ? "true" : "false"} data-zoomed={selected !== null ? "true" : "false"} onPointerMove={onFramePointerMove} onPointerLeave={onFramePointerLeave}>
          <div className="lp-tower__art" style={{ "--zoom": zoom, "--sx": `${shiftX}%`, "--sy": `${shiftY}%` } as CSSProperties}>
            <Image
              src="/predio/predio-orquestra-v2.webp"
              alt="Ilustração de um prédio em corte com dez salas, cada uma representando um sistema da Orquestra.cs."
              width={1280}
              height={720}
              sizes="(max-width: 720px) 140vw, 1200px"
            />

            {/* Dados subindo e descendo pelo elevador. */}
            <span className="lp-tower__lift" aria-hidden="true"><i /><i /><i /></span>

            {rooms.map((item, index) => {
              const active = selected !== null ? selected === index : hovered === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  className="lp-tower__room"
                  data-active={active ? "true" : "false"}
                  aria-label={`${item.name}: ${item.audience}`}
                  aria-pressed={selected === index}
                  style={{
                    "--accent": item.color,
                    left: `${item.box.left}%`,
                    top: `${item.box.top}%`,
                    width: `${item.box.width}%`,
                    height: `${item.box.height}%`,
                  } as CSSProperties}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(index); }}
                  onPointerLeave={() => setHovered(null)}
                  onFocus={() => setHovered(index)}
                  onBlur={() => setHovered(null)}
                  onClick={() => setSelected(selected === index ? null : index)}
                >
                  <span className="lp-tower__tag">{item.name.replace("Orquestra ", "")}</span>
                  {ping === index && visible ? (
                    <span key={`${index}-${ping}`} className="lp-tower__ping" aria-hidden="true">{item.activity}</span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>

          {room ? (
            <aside className="lp-tower__card" style={{ "--accent": room.color } as CSSProperties} aria-live="polite">
              <button type="button" className="lp-tower__close" onClick={() => setSelected(null)} aria-label="Fechar"><X className="size-4" /></button>
              <span className="lp-tower__floor">{room.floor === 0 ? "Térreo" : `${room.floor + 1}º andar`}</span>
              <h3>{room.name}</h3>
              <p className="lp-tower__audience">{room.audience}</p>
              <p>{room.description}</p>
              {room.url ? (
                <a className="lp-tower__cta" href={room.url} target="_blank" rel="noopener noreferrer">Conhecer o sistema <ArrowUpRight className="size-4" aria-hidden="true" /></a>
              ) : (
                <a className="lp-tower__cta" href="#orcamento">Em breve · fale com a gente <ArrowUpRight className="size-4" aria-hidden="true" /></a>
              )}
            </aside>
          ) : null}
        </div>
      </div>
    </section>
  );
}
