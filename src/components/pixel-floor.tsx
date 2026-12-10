import type { ReactNode } from "react";
import type { FloorReport, ReportTone } from "@/lib/headquarters-report";
import styles from "./agent-headquarters.module.css";

/*
 * Andares em pixel art, desenhados em código (sem imagem gerada por IA).
 * Grade de 320×180 "pixels", ampliada sem suavizar. Os números das telas vêm do relatório da central.
 */

const INK: Record<ReportTone, string> = { ok: "#7ee0a6", atencao: "#f2c46b", alerta: "#ff8a80", neutro: "#d7e6f5" };

function cut(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function Px({ x, y, w, h, c }: { x: number; y: number; w: number; h: number; c: string }) {
  return <rect x={x} y={y} width={w} height={h} fill={c} />;
}

/* Parede de cima com janelas para a cidade à noite. */
function TopWall() {
  const windows: ReactNode[] = [];
  for (let wx = 6; wx < 300; wx += 38) {
    if (wx > 112 && wx < 204) continue;
    windows.push(
      <g key={wx}>
        <Px x={wx} y={5} w={28} h={17} c="#101c33" />
        <Px x={wx + 2} y={12} w={6} h={10} c="#1b2a47" />
        <Px x={wx + 10} y={9} w={7} h={13} c="#22355a" />
        <Px x={wx + 19} y={14} w={7} h={8} c="#1b2a47" />
        <Px x={wx + 4} y={14} w={1} h={1} c="#f6d27a" />
        <Px x={wx + 12} y={11} w={1} h={1} c="#f6d27a" />
        <Px x={wx + 14} y={15} w={1} h={1} c="#f6d27a" />
        <Px x={wx + 21} y={16} w={1} h={1} c="#f6d27a" />
        <Px x={wx} y={13} w={28} h={1} c="#3b4a66" />
        <Px x={wx + 13} y={5} w={1} h={17} c="#3b4a66" />
      </g>,
    );
  }
  return (
    <g>
      <Px x={0} y={0} w={320} h={30} c="#2b3650" />
      <Px x={0} y={0} w={320} h={2} c="#3a4868" />
      {windows}
      <Px x={0} y={27} w={320} h={3} c="#1a2133" />
    </g>
  );
}

/* Piso de tábuas de madeira. */
function WoodFloor() {
  const rows: ReactNode[] = [];
  for (let y = 30, i = 0; y < 180; y += 6, i += 1) {
    rows.push(<Px key={`r${y}`} x={0} y={y + 5} w={320} h={1} c="#6f4527" />);
    for (let x = (i % 2) * 20; x < 320; x += 40) rows.push(<Px key={`s${y}-${x}`} x={x} y={y} w={1} h={5} c="#74492a" />);
  }
  return (
    <g>
      <Px x={0} y={30} w={320} h={150} c="#8b5a33" />
      {rows}
    </g>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Px x={x + 1} y={y + 8} w={8} h={7} c="#c9cfd8" />
      <Px x={x + 1} y={y + 8} w={8} h={1} c="#e7ebf0" />
      <Px x={x + 3} y={y} w={4} h={9} c="#2f7d48" />
      <Px x={x} y={y + 2} w={4} h={5} c="#3f9a5a" />
      <Px x={x + 6} y={y + 1} w={4} h={6} c="#3f9a5a" />
      <Px x={x + 4} y={y - 2} w={2} h={3} c="#58b871" />
    </g>
  );
}

function Chair({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Px x={x} y={y} w={12} h={4} c="#1f2633" />
      <Px x={x + 1} y={y + 4} w={10} h={6} c="#2c3546" />
      <Px x={x + 5} y={y + 10} w={2} h={2} c="#151a23" />
      <Px x={x + 2} y={y + 12} w={8} h={1} c="#151a23" />
    </g>
  );
}

/* Mesa com monitor grande, papéis, calculadora e caneca. A tela mostra um número real. */
function Desk({ x, y, label, value, tone, accent }: { x: number; y: number; label: string; value: string; tone: ReportTone; accent: string }) {
  return (
    <g>
      {/* mesa */}
      <Px x={x} y={y} w={64} h={20} c="#6e4426" />
      <Px x={x} y={y} w={64} h={2} c="#8a5a36" />
      <Px x={x} y={y + 18} w={64} h={2} c="#4a2d18" />
      <Px x={x + 2} y={y + 20} w={4} h={6} c="#3b2413" />
      <Px x={x + 58} y={y + 20} w={4} h={6} c="#3b2413" />
      {/* tela holográfica (2070): projetor na mesa e painel flutuando */}
      <Px x={x + 27} y={y + 1} w={10} h={3} c="#1a1f29" />
      <Px x={x + 31} y={y + 1} w={2} h={1} c="#8fe8ff" />
      <polygon points={`${x + 29},${y + 1} ${x + 35},${y + 1} ${x + 54},${y - 3} ${x + 10},${y - 3}`} fill="#8fe8ff" opacity={0.12} />
      <g className={styles.holo}>
        <Px x={x + 9} y={y - 25} w={46} h={23} c="#8fe8ff" />
        <Px x={x + 10} y={y - 24} w={44} h={21} c="#06202c" />
        <Px x={x + 10} y={y - 24} w={44} h={5} c={accent} />
        <Px x={x + 10} y={y - 6} w={44} h={1} c="#0e3a4a" />
      </g>
      <text x={x + 12} y={y - 20.6} fontSize={3.4} fill="#0b1424" fontFamily="ui-monospace, monospace" fontWeight={700}>{cut(label.toUpperCase(), 21)}</text>
      <text x={x + 12} y={y - 9} fontSize={Math.min(5.6, 40 / (Math.min(value.length, 19) * 0.62))} fill={INK[tone]} fontFamily="ui-monospace, monospace" fontWeight={700}>{cut(value, 19)}</text>
      {/* papéis */}
      <Px x={x + 3} y={y + 4} w={11} h={8} c="#e9e4d6" />
      <Px x={x + 4} y={y + 3} w={11} h={8} c="#f7f3e8" />
      <Px x={x + 6} y={y + 5} w={7} h={1} c="#b8b1a0" />
      <Px x={x + 6} y={y + 7} w={5} h={1} c="#b8b1a0" />
      {/* calculadora */}
      <Px x={x + 44} y={y + 6} w={9} h={11} c="#3a414d" />
      <Px x={x + 45} y={y + 7} w={7} h={3} c="#a8d8b0" />
      <Px x={x + 45} y={y + 11} w={2} h={2} c="#c9ced6" />
      <Px x={x + 48} y={y + 11} w={2} h={2} c="#c9ced6" />
      <Px x={x + 45} y={y + 14} w={2} h={2} c="#c9ced6" />
      <Px x={x + 48} y={y + 14} w={2} h={2} c="#e0a050" />
      {/* caneca e bobina */}
      <Px x={x + 56} y={y + 5} w={5} h={5} c="#e8eef4" />
      <Px x={x + 61} y={y + 6} w={1} h={3} c="#e8eef4" />
      <Px x={x + 20} y={y + 10} w={6} h={4} c="#f7f3e8" />
      <Px x={x + 22} y={y + 14} w={2} h={4} c="#f7f3e8" />
      <Chair x={x + 26} y={y + 26} />
    </g>
  );
}

export function PixelFinance({ floor, accent }: { floor: FloorReport | undefined; accent: string }) {
  const metric = (i: number) => floor?.metrics[i] ?? { label: "Sem dados", value: "—", tone: "neutro" as const };
  const items = (floor?.items ?? []).slice(0, 3);

  return (
    <svg className={styles.pixel} viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" role="img" aria-label="Andar do financeiro em pixel art, com três mesas, papéis, calculadoras, arquivos, cofre e uma TV com o movimento do dia.">
      <WoodFloor />
      <TopWall />

      {/* TV na parede com o movimento */}
      <Px x={114} y={3} w={92} h={26} c="#11161f" />
      <Px x={116} y={5} w={88} h={22} c="#07121f" />
      <Px x={116} y={5} w={88} h={5} c={accent} />
      <text x={119} y={8.8} fontSize={3.4} fill="#0b1424" fontFamily="ui-monospace, monospace" fontWeight={700}>{cut((floor?.itemsTitle ?? "Movimento").toUpperCase(), 30)}</text>
      {items.length ? (
        items.map((item, k) => (
          <text key={k} x={119} y={14.4 + k * 4.6} fontSize={3.2} fill={INK[item.tone]} fontFamily="ui-monospace, monospace">{cut(`${item.title} · ${item.detail}`, 44)}</text>
        ))
      ) : (
        <text x={119} y={16} fontSize={3.2} fill={INK.ok} fontFamily="ui-monospace, monospace">{cut(floor?.empty ?? "Sem movimento agora", 44)}</text>
      )}

      {/* elevador */}
      <Px x={284} y={4} w={30} h={26} c="#59657a" />
      <Px x={287} y={7} w={12} h={23} c="#9aa6b8" />
      <Px x={299} y={7} w={12} h={23} c="#8c98aa" />
      <Px x={298} y={7} w={1} h={23} c="#59657a" />
      <Px x={296} y={1} w={6} h={3} c="#f2c46b" />

      {/* arquivos de aço com pastas */}
      {[6, 26, 46].map((fx) => (
        <g key={fx}>
          <Px x={fx} y={24} w={18} h={22} c="#2d3b57" />
          <Px x={fx} y={24} w={18} h={2} c="#3e5074" />
          {[29, 36, 43].map((dy) => (
            <g key={dy}>
              <Px x={fx + 1} y={dy} w={16} h={1} c="#1c2740" />
              <Px x={fx + 7} y={dy - 3} w={4} h={1} c="#a9b6cc" />
            </g>
          ))}
        </g>
      ))}
      <Px x={9} y={20} w={10} h={4} c="#f7f3e8" />
      <Px x={30} y={19} w={4} h={5} c="#2f6db3" />
      <Px x={35} y={19} w={4} h={5} c="#c9a25a" />
      <Px x={50} y={21} w={9} h={3} c="#e9e4d6" />

      {/* cofre */}
      <Px x={70} y={28} w={18} h={18} c="#5d6675" />
      <Px x={70} y={28} w={18} h={2} c="#7b8595" />
      <Px x={72} y={31} w={14} h={13} c="#4b5361" />
      <Px x={77} y={35} w={4} h={4} c="#c9ced6" />
      <Px x={78} y={36} w={2} h={2} c="#2b313b" />
      <Px x={84} y={36} w={1} h={4} c="#c9ced6" />

      {/* impressora e bebedouro */}
      <Px x={232} y={30} w={22} h={14} c="#3a414d" />
      <Px x={234} y={32} w={18} h={4} c="#e8eef4" />
      <Px x={236} y={27} w={14} h={4} c="#f7f3e8" />
      <Px x={240} y={40} w={6} h={1} c="#7ee0a6" />
      <Px x={262} y={30} w={10} h={18} c="#d8e0ea" />
      <Px x={263} y={25} w={8} h={6} c="#8cccf2" />
      <Px x={265} y={38} w={4} h={2} c="#2f6db3" />

      {/* tapete central */}
      <Px x={96} y={86} w={128} h={60} c="#24344f" />
      <Px x={98} y={88} w={124} h={56} c="#2c3e5c" />
      <Px x={98} y={88} w={124} h={1} c={accent} />
      <Px x={98} y={143} w={124} h={1} c={accent} />

      <Desk x={20} y={76} label={metric(0).label} value={metric(0).value} tone={metric(0).tone ?? "neutro"} accent={accent} />
      <Desk x={236} y={76} label={metric(1).label} value={metric(1).value} tone={metric(1).tone ?? "neutro"} accent={accent} />
      <Desk x={128} y={116} label={metric(2).label} value={metric(2).value} tone={metric(2).tone ?? "neutro"} accent={accent} />

      {/* mesa redonda de conferência */}
      <Px x={28} y={146} w={28} h={14} c="#6e4426" />
      <Px x={30} y={144} w={24} h={18} c="#6e4426" />
      <Px x={30} y={144} w={24} h={2} c="#8a5a36" />
      <Px x={38} y={149} w={10} h={7} c="#f7f3e8" />
      <Px x={40} y={151} w={6} h={1} c="#b8b1a0" />
      <Chair x={12} y={148} />
      <Chair x={60} y={148} />

      <Plant x={92} y={34} />
      <Plant x={220} y={32} />
      <Plant x={304} y={160} />
      <Plant x={4} y={162} />
      <Plant x={276} y={150} />

      {/* Cena de 2070: robô servindo café a uma colaboradora */}
      <PersonSprite color="#9fb2c8" look={NPC.robot} box={{ x: 102, y: 50, w: 11 }} />
      <PersonSprite color="#2f6db3" look={NPC.ana} box={{ x: 116, y: 50, w: 11 }} />
      <Px x={112} y={62} w={3} h={3} c="#f7f3e8" />
      <g className={styles.bubble}>
        <Px x={98} y={41} w={30} h={8} c="#f7f3e8" />
        <Px x={106} y={49} w={3} h={2} c="#f7f3e8" />
        <text x={100} y={46.6} fontSize={3.2} fill="#0b1424" fontFamily="ui-monospace, monospace">Café pronto</text>
      </g>

      {/* Humano e ciborgue conferindo o movimento na TV */}
      <PersonSprite color="#6f93c9" look={NPC.rafa} box={{ x: 140, y: 40, w: 11 }} />
      <PersonSprite color="#c9a25a" look={NPC.lia} box={{ x: 170, y: 40, w: 11 }} />

      {/* Drone de entrega cruzando o andar */}
      <g className={styles.drone}>
        <Px x={0} y={66} w={10} h={3} c="#3a414d" />
        <Px x={-2} y={64} w={4} h={1} c="#c9ced6" />
        <Px x={8} y={64} w={4} h={1} c="#c9ced6" />
        <Px x={3} y={69} w={4} h={3} c="#c9a25a" />
        <Px x={4} y={67} w={2} h={1} c="#7ee0a6" />
      </g>
    </svg>
  );
}

export type Look = { kind: "human" | "cyborg" | "robot"; hair: "long" | "short" | "bun"; skin: string; hairColor: string };

const NPC: Record<string, Look> = {
  robot: { kind: "robot", hair: "short", skin: "#e8bb92", hairColor: "#000" },
  ana: { kind: "human", hair: "long", skin: "#8d5a3b", hairColor: "#1f1410" },
  rafa: { kind: "human", hair: "short", skin: "#e8bb92", hairColor: "#5a3a22" },
  lia: { kind: "cyborg", hair: "bun", skin: "#c68e64", hairColor: "#2a1a12" },
};

/*
 * Personagens de 2070 em pixel: humanos, ciborgues (metade humano, metade máquina) e robôs.
 * Mantém as classes de animação (pernas, braços, olhos, telefone) usadas pelos agentes.
 */
export function PersonSprite({ color, look, box }: { color: string; look: Look; box?: { x: number; y: number; w: number } }) {
  const place = box ? { x: box.x, y: box.y, width: box.w, height: (box.w * 66) / 40 } : {};
  const metal = "#9aa6b8";
  const joint = "#5d6675";
  if (look.kind === "robot") {
    return (
      <svg {...place} viewBox="0 0 40 66" aria-hidden="true" className={styles.robot} shapeRendering="crispEdges" overflow="visible">
        <rect x="10" y="62" width="20" height="3" fill="rgba(0,0,0,.3)" />
        <g className={styles.legL}><rect x="14" y="44" width="5" height="15" fill={joint} /><rect x="13" y="58" width="7" height="4" fill="#2b313b" /></g>
        <g className={styles.legR}><rect x="21" y="44" width="5" height="15" fill={joint} /><rect x="20" y="58" width="7" height="4" fill="#2b313b" /></g>
        <g className={styles.armL}><rect x="6" y="25" width="5" height="15" fill={metal} /><rect x="6" y="39" width="5" height="3" fill={joint} /></g>
        <g className={styles.armR}><rect x="29" y="25" width="5" height="15" fill={metal} /><rect x="29" y="39" width="5" height="3" fill={joint} /><rect className={styles.phone} x="29" y="34" width="5" height="8" fill="#111820" /></g>
        <rect x="11" y="23" width="18" height="22" fill="#d7dee8" />
        <rect x="11" y="23" width="18" height="2" fill="#f1f5f9" />
        <rect x="14" y="29" width="12" height="3" fill={color} />
        <rect x="18" y="35" width="4" height="4" fill="#8fe8ff" />
        <rect x="18" y="19" width="4" height="4" fill={joint} />
        <rect x="10" y="5" width="20" height="15" fill="#e4e9ef" />
        <rect x="12" y="8" width="16" height="8" fill="#0d1520" />
        <g className={styles.eyes}><rect x="14" y="10" width="4" height="3" fill="#8fe8ff" /><rect x="22" y="10" width="4" height="3" fill="#8fe8ff" /></g>
        <rect x="19" y="1" width="2" height="4" fill="#8794a3" />
        <rect x="18" y="0" width="4" height="2" fill={color} />
      </svg>
    );
  }
  const cyborg = look.kind === "cyborg";
  const shade = "rgba(0,0,0,.18)";
  return (
    <svg {...place} viewBox="0 0 40 66" aria-hidden="true" className={styles.robot} shapeRendering="crispEdges" overflow="visible">
      <rect x="10" y="62" width="20" height="3" fill="rgba(0,0,0,.3)" />
      <g className={styles.legL}><rect x="13" y="44" width="6" height="15" fill="#2c3446" /><rect x="12" y="58" width="8" height="4" fill="#151a23" /></g>
      <g className={styles.legR}>
        <rect x="21" y="44" width="6" height="15" fill={cyborg ? metal : "#2c3446"} />
        {cyborg ? <rect x="21" y="49" width="6" height="2" fill={joint} /> : null}
        <rect x="20" y="58" width="8" height="4" fill={cyborg ? "#4b5361" : "#151a23"} />
      </g>
      <g className={styles.armL}><rect x="5" y="25" width="6" height="14" fill={color} /><rect x="5" y="38" width="6" height="4" fill={look.skin} /></g>
      <g className={styles.armR}>
        {cyborg ? (
          <>
            <rect x="29" y="25" width="6" height="15" fill={metal} />
            <rect x="29" y="30" width="6" height="2" fill={joint} />
            <rect x="31" y="34" width="2" height="2" fill="#8fe8ff" />
            <rect x="30" y="38" width="4" height="4" fill={joint} />
          </>
        ) : (
          <>
            <rect x="29" y="25" width="6" height="14" fill={color} />
            <rect x="29" y="38" width="6" height="4" fill={look.skin} />
          </>
        )}
        <rect className={styles.phone} x="30" y="34" width="5" height="8" fill="#111820" />
      </g>
      {/* tronco: roupa na cor do setor; ciborgue tem metade blindada */}
      <rect x="11" y="23" width="18" height="23" fill={color} />
      <rect x="11" y="23" width="18" height="2" fill="rgba(255,255,255,.25)" />
      <rect x="19" y="25" width="2" height="18" fill={shade} />
      {cyborg ? (
        <>
          <rect x="20" y="23" width="9" height="23" fill={metal} />
          <rect x="20" y="23" width="1" height="23" fill={joint} />
          <rect x="22" y="27" width="5" height="5" fill={joint} />
          <rect x="23" y="28" width="3" height="3" fill="#8fe8ff" />
        </>
      ) : (
        <rect x="23" y="28" width="4" height="2" fill="#8fe8ff" />
      )}
      <rect x="11" y="42" width="18" height="3" fill="#1f2633" />
      {/* cabelo comprido atrás dos ombros */}
      {look.hair === "long" ? <rect x="8" y="6" width={cyborg ? 13 : 24} height="18" fill={look.hairColor} /> : null}
      <rect x="17" y="19" width="6" height="4" fill={look.skin} />
      <rect x="10" y="4" width="20" height="16" fill={look.skin} />
      {cyborg ? (
        <>
          <rect x="20" y="4" width="10" height="16" fill="#a9b4c4" />
          <rect x="20" y="4" width="1" height="16" fill={joint} />
          <rect x="22" y="16" width="6" height="1" fill={joint} />
          <rect x="29" y="8" width="2" height="6" fill={color} />
        </>
      ) : null}
      {/* cabelo */}
      <rect x="9" y="1" width={cyborg ? 12 : 22} height="5" fill={look.hairColor} />
      <rect x="9" y="5" width="3" height={look.hair === "short" ? 5 : 9} fill={look.hairColor} />
      {!cyborg ? <rect x="28" y="5" width="3" height={look.hair === "short" ? 5 : 9} fill={look.hairColor} /> : <rect x="21" y="2" width="9" height="3" fill="#7b8595" />}
      {look.hair === "bun" ? <rect x="13" y="-2" width="7" height="4" fill={look.hairColor} /> : null}
      <g className={styles.eyes}>
        <rect x="14" y="10" width="3" height="3" fill="#1b1f27" />
        {cyborg ? (
          <><rect x="23" y="9" width="4" height="4" fill="#ff5a5a" /><rect x="24" y="10" width="2" height="2" fill="#ffd0d0" /></>
        ) : (
          <rect x="23" y="10" width="3" height="3" fill="#1b1f27" />
        )}
      </g>
      <rect x="16" y="16" width={cyborg ? 3 : 6} height="1" fill="rgba(120,60,40,.55)" />
      {!cyborg ? <rect x="9" y="10" width="2" height="4" fill="#8fe8ff" /> : null}
    </svg>
  );
}
