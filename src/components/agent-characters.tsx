import { useId } from "react";
import styles from "./agent-headquarters.module.css";

/* Personagens dos andares: humanos e dois modelos de robô originais
   (protocolo humanoide e utilitário de esteiras). Mesmo viewBox 40x66 e as
   mesmas classes de animação (legL/legR/armL/armR/phone/eyes) do sprite antigo. */

export type Look =
  | { kind: "human"; hair: "short" | "long" | "bun" | "curly"; skin: string; hairColor: string; beard?: boolean; jacket?: string }
  | { kind: "protocol"; metal: "brass" | "silver" }
  | { kind: "utility" };

function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c: number) => Math.max(0, Math.min(255, Math.round(c + amount * 255)));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

export function AgentSprite({ look, color }: { look: Look; color: string }) {
  const id = useId().replace(/:/g, "");
  if (look.kind === "protocol") return <ProtocolDroid id={id} color={color} metal={look.metal} />;
  if (look.kind === "utility") return <UtilityDroid id={id} color={color} />;
  return <Human id={id} color={color} look={look} />;
}

function Human({ id, color, look }: { id: string; color: string; look: Extract<Look, { kind: "human" }> }) {
  const skin = `hs-${id}`;
  const shirt = `hsh-${id}`;
  const hair = `hh-${id}`;
  const jacket = look.jacket ?? shade(color, -0.32);
  const skinDark = shade(look.skin, -0.12);
  return (
    <svg viewBox="0 0 40 66" aria-hidden="true" className={styles.robot}>
      <defs>
        <radialGradient id={skin} cx=".4" cy=".35" r=".8">
          <stop offset="0" stopColor={shade(look.skin, 0.06)} />
          <stop offset="1" stopColor={skinDark} />
        </radialGradient>
        <linearGradient id={shirt} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={shade(color, 0.12)} />
          <stop offset="1" stopColor={shade(color, -0.12)} />
        </linearGradient>
        <linearGradient id={hair} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={shade(look.hairColor, 0.14)} />
          <stop offset="1" stopColor={look.hairColor} />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="63.6" rx="10" ry="2" fill="rgba(0,0,0,.3)" />
      {/* cabelo de trás (comprido) */}
      {look.hair === "long" ? <path d="M11.5 12 Q11 4 20 3.6 Q29 4 28.5 12 L29.5 29 Q25 31 20 30 Q15 31 10.5 29 Z" fill={`url(#${hair})`} /> : null}
      {/* pernas */}
      <g className={styles.legL}>
        <path d="M13.6 41 H19.4 L19 59 H14.2 Z" fill="#26303d" />
        <path d="M14.4 41 H16 L15.6 58.5 H14.6 Z" fill="rgba(255,255,255,.07)" />
        <path d="M12.6 58.4 H19.4 Q19.8 62 18.6 62 H12.4 Q11.6 62 12 60.2 Z" fill="#14181e" />
      </g>
      <g className={styles.legR}>
        <path d="M20.6 41 H26.4 L25.8 59 H21 Z" fill="#222b37" />
        <path d="M20.6 58.4 H27.4 Q28.4 60.2 27.6 62 H21.4 Q20.2 62 20.6 58.4 Z" fill="#14181e" />
      </g>
      {/* braço esquerdo */}
      <g className={styles.armL}>
        <path d="M8.8 24.6 Q8 23 10.6 23 L13 23.6 L12.4 38 Q10.6 39 9.2 38 Z" fill={jacket} />
        <path d="M9.6 26 L10.6 37.4" stroke="rgba(0,0,0,.18)" strokeWidth=".6" />
        <ellipse cx="10.8" cy="40" rx="1.9" ry="2.2" fill={`url(#${skin})`} />
      </g>
      {/* tronco: camisa na cor do setor e paletó */}
      <path d="M11.2 25 Q11.4 22 15 21.6 H25 Q28.6 22 28.8 25 L28.2 42.6 Q20 44.4 11.8 42.6 Z" fill={`url(#${shirt})`} />
      <path d="M11.2 25 Q11.4 22 15 21.6 H17.4 L19.4 33 L17.2 43.4 Q14 43.4 11.8 42.6 Z" fill={jacket} />
      <path d="M28.8 25 Q28.6 22 25 21.6 H22.6 L20.6 33 L22.8 43.4 Q26 43.4 28.2 42.6 Z" fill={jacket} />
      <path d="M17.4 21.6 L20 25.2 L22.6 21.6" fill="none" stroke="#f4f7fb" strokeWidth="1.1" strokeLinejoin="round" />
      <path d="M17.6 22.6 L19.4 33 M22.4 22.6 L20.6 33" stroke="rgba(0,0,0,.25)" strokeWidth=".5" />
      <rect x="23.4" y="28.4" width="3" height="1.9" rx=".4" fill="#e9eef4" opacity=".9" />
      <rect x="11.8" y="40.6" width="16.4" height="1.6" rx=".6" fill="#1a1f27" />
      <rect x="19" y="40.5" width="2" height="1.8" rx=".3" fill="#c9a24a" />
      {/* pescoço e cabeça */}
      <path d="M17.6 18 H22.4 V22.4 Q20 24 17.6 22.4 Z" fill={skinDark} />
      <ellipse cx="12.6" cy="13.4" rx="1.3" ry="2" fill={skinDark} />
      <ellipse cx="27.4" cy="13.4" rx="1.3" ry="2" fill={skinDark} />
      <path d="M12.6 11 Q12.6 4.2 20 4.2 Q27.4 4.2 27.4 11 Q27.4 18.8 20 19.6 Q12.6 18.8 12.6 11 Z" fill={`url(#${skin})`} />
      {look.beard ? <path d="M13.4 14 Q14 19.6 20 20 Q26 19.6 26.6 14 Q25 17.4 20 17.6 Q15 17.4 13.4 14 Z" fill={look.hairColor} opacity=".85" /> : null}
      <path d="M15.2 9.6 Q16.6 8.8 18 9.4 M22 9.4 Q23.4 8.8 24.8 9.6" stroke={shade(look.hairColor, -0.05)} strokeWidth=".8" fill="none" strokeLinecap="round" />
      <g className={styles.eyes}>
        <ellipse cx="16.6" cy="11.6" rx="1.05" ry="1.2" fill="#fff" />
        <ellipse cx="23.4" cy="11.6" rx="1.05" ry="1.2" fill="#fff" />
        <circle cx="16.8" cy="11.8" r=".72" fill="#2b1d14" />
        <circle cx="23.6" cy="11.8" r=".72" fill="#2b1d14" />
      </g>
      <path d="M20 12 Q19.4 14.4 20.4 14.6" stroke={shade(look.skin, -0.25)} strokeWidth=".5" fill="none" />
      <path d="M18.2 16.2 Q20 17.2 21.8 16.2" stroke="#8a3f36" strokeWidth=".7" fill="none" strokeLinecap="round" />
      {/* cabelo da frente */}
      {look.hair === "short" ? <path d="M12.2 11.4 Q11.6 3 20 3 Q28.4 3 27.8 11.4 Q27 7.2 24.6 6.8 Q21 8.6 15 7.4 Q13 8.6 12.2 11.4 Z" fill={`url(#${hair})`} /> : null}
      {look.hair === "long" ? <path d="M12.4 13 Q11.4 3.4 20 3.4 Q28.6 3.4 27.6 13 Q26.6 7 21.6 6.4 Q18 9.6 13.6 9.2 Q12.8 11 12.4 13 Z" fill={`url(#${hair})`} /> : null}
      {look.hair === "bun" ? (
        <>
          <circle cx="20" cy="2.6" r="3.2" fill={`url(#${hair})`} />
          <path d="M12.3 11 Q12 3.6 20 3.6 Q28 3.6 27.7 11 Q26.4 6.4 20 6.6 Q13.6 6.4 12.3 11 Z" fill={`url(#${hair})`} />
        </>
      ) : null}
      {look.hair === "curly" ? (
        <g fill={`url(#${hair})`}>
          <circle cx="14" cy="7" r="3.2" /><circle cx="18" cy="4.6" r="3.4" /><circle cx="22.4" cy="4.6" r="3.4" /><circle cx="26.2" cy="7.2" r="3.2" /><circle cx="12.8" cy="10.4" r="2.2" /><circle cx="27.2" cy="10.4" r="2.2" />
        </g>
      ) : null}
      {look.hair === "long" || look.hair === "bun" ? <circle cx="12.7" cy="15.6" r=".6" fill="#e8c36a" /> : null}
      {/* braço direito com celular */}
      <g className={styles.armR}>
        <path d="M31.2 24.6 Q32 23 29.4 23 L27 23.6 L27.6 38 Q29.4 39 30.8 38 Z" fill={jacket} />
        <ellipse cx="29.2" cy="40" rx="1.9" ry="2.2" fill={`url(#${skin})`} />
        <rect className={styles.phone} x="28" y="35.6" width="3.2" height="5.6" rx=".7" fill="#0e131a" stroke="#5f6b7a" strokeWidth=".3" />
      </g>
    </svg>
  );
}

/* Robô de protocolo: humanoide alto, metal gasto, cabos expostos na cintura. */
function ProtocolDroid({ id, color, metal }: { id: string; color: string; metal: "brass" | "silver" }) {
  const m = `pm-${id}`;
  const dark = `pd-${id}`;
  const glow = `pg-${id}`;
  const tones = metal === "brass" ? ["#fbe7a6", "#d7a945", "#7c5a1c"] : ["#f2f5f8", "#a9b4c0", "#4c5763"];
  return (
    <svg viewBox="0 0 40 66" aria-hidden="true" className={styles.robot}>
      <defs>
        <linearGradient id={m} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={tones[0]} />
          <stop offset=".45" stopColor={tones[1]} />
          <stop offset="1" stopColor={tones[2]} />
        </linearGradient>
        <linearGradient id={dark} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b4048" />
          <stop offset=".5" stopColor="#707884" />
          <stop offset="1" stopColor="#2a2e34" />
        </linearGradient>
        <radialGradient id={glow} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff6c8" />
          <stop offset=".5" stopColor="#ffc04a" />
          <stop offset="1" stopColor="#ff8a1a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="20" cy="63.6" rx="9.5" ry="1.9" fill="rgba(0,0,0,.32)" />
      {/* pernas segmentadas */}
      <g className={styles.legL}>
        <rect x="14.4" y="41.5" width="3.8" height="8" rx="1.4" fill={`url(#${dark})`} />
        <circle cx="16.3" cy="50" r="1.8" fill={`url(#${m})`} stroke="rgba(0,0,0,.35)" strokeWidth=".3" />
        <path d="M14 51.4 H18.6 L18.2 59.4 H14.4 Z" fill={`url(#${m})`} />
        <path d="M14.8 53 H17.8" stroke="rgba(0,0,0,.3)" strokeWidth=".4" />
        <path d="M12.6 59.2 H19.2 L19.6 62 H12 Z" fill={`url(#${m})`} stroke="rgba(0,0,0,.35)" strokeWidth=".3" />
      </g>
      <g className={styles.legR}>
        <rect x="21.8" y="41.5" width="3.8" height="8" rx="1.4" fill={`url(#${dark})`} />
        <circle cx="23.7" cy="50" r="1.8" fill={`url(#${m})`} stroke="rgba(0,0,0,.35)" strokeWidth=".3" />
        <path d="M21.4 51.4 H26 L25.6 59.4 H21.8 Z" fill={`url(#${m})`} />
        <path d="M20.8 59.2 H27.4 L28 62 H20.4 Z" fill={`url(#${m})`} stroke="rgba(0,0,0,.35)" strokeWidth=".3" />
      </g>
      {/* braço esquerdo */}
      <g className={styles.armL}>
        <circle cx="10.6" cy="24.4" r="2.4" fill={`url(#${m})`} stroke="rgba(0,0,0,.3)" strokeWidth=".3" />
        <rect x="9.3" y="25.6" width="2.6" height="6" rx="1" fill={`url(#${dark})`} />
        <circle cx="10.6" cy="32" r="1.3" fill={tones[2]} />
        <path d="M9 32.6 H12.2 L11.8 38.6 H9.4 Z" fill={`url(#${m})`} />
        <path d="M9.4 38.6 L8.8 41 M10.6 38.8 V41.4 M11.8 38.6 L12.4 41" stroke={tones[2]} strokeWidth=".9" strokeLinecap="round" />
      </g>
      {/* cintura com cabos expostos */}
      <rect x="15" y="35.5" width="10" height="6.5" fill="#1d2127" />
      <path d="M16 35.5 Q15 38.6 16.4 42 M18.2 35.5 Q19.4 38.6 17.8 42 M20.6 35.5 Q19.6 38.8 21.2 42 M23 35.5 Q24.4 38.6 22.8 42" fill="none" strokeWidth=".75" stroke="#b5442f" />
      <path d="M17 35.5 Q18 38.6 16.9 42 M22 35.5 Q21 38.6 22.2 42" fill="none" strokeWidth=".6" stroke="#4b7fb8" />
      <rect x="19.2" y="35.5" width="1.6" height="6.5" fill={`url(#${dark})`} />
      <path d="M12.6 41 Q20 39.6 27.4 41 L26.6 45.4 Q20 46.6 13.4 45.4 Z" fill={`url(#${m})`} stroke="rgba(0,0,0,.35)" strokeWidth=".3" />
      {/* peito */}
      <path d="M11.4 24 Q12 21 16 20.6 H24 Q28 21 28.6 24 L27.4 34.2 Q20 37 12.6 34.2 Z" fill={`url(#${m})`} stroke="rgba(0,0,0,.4)" strokeWidth=".35" />
      <path d="M14 24.6 Q20 23 26 24.6 L25.2 31.4 Q20 33.2 14.8 31.4 Z" fill="none" stroke="rgba(0,0,0,.28)" strokeWidth=".45" />
      <path d="M20 23.6 V32.8" stroke="rgba(0,0,0,.22)" strokeWidth=".4" />
      <rect x="21.4" y="26" width="3" height="2.6" rx=".4" fill="#20262d" />
      <circle cx="22.2" cy="27.3" r=".55" fill={color} />
      <circle cx="23.6" cy="27.3" r=".55" fill="#ffcf5a" />
      <path d="M15.4 26.4 H18.6 M15.4 27.6 H18.6 M15.4 28.8 H18.6" stroke="rgba(0,0,0,.35)" strokeWidth=".4" />
      {[13.4, 26.6, 14, 26].map((x, i) => <circle key={i} cx={x} cy={i < 2 ? 23.4 : 33} r=".35" fill="rgba(0,0,0,.45)" />)}
      <path d="M13.6 30.6 Q15 29.6 16.4 31.2" stroke="rgba(60,40,10,.45)" strokeWidth=".6" fill="none" />
      <rect x="15.6" y="33.4" width="8.8" height="1.3" rx=".5" fill={color} opacity=".85" />
      {/* pescoço */}
      <rect x="18" y="17.4" width="4" height="3.6" fill={`url(#${dark})`} />
      <path d="M18.4 18.4 H21.6 M18.4 19.6 H21.6" stroke="rgba(0,0,0,.4)" strokeWidth=".4" />
      {/* cabeça */}
      <path d="M13 9.6 Q13 2.4 20 2.4 Q27 2.4 27 9.6 L26.2 15 Q25 18.2 20 18.4 Q15 18.2 13.8 15 Z" fill={`url(#${m})`} stroke="rgba(0,0,0,.4)" strokeWidth=".35" />
      <path d="M13.4 8.4 Q20 6.6 26.6 8.4" stroke="rgba(0,0,0,.35)" strokeWidth=".5" fill="none" />
      <circle cx="13" cy="11.6" r="1.6" fill={`url(#${dark})`} />
      <circle cx="27" cy="11.6" r="1.6" fill={`url(#${dark})`} />
      <path d="M15.2 9.8 H18.6 L18.2 13 H15.6 Z M21.4 9.8 H24.8 L24.4 13 H21.8 Z" fill="#14181d" />
      <g className={styles.eyes}>
        <circle cx="16.9" cy="11.4" r="2.2" fill={`url(#${glow})`} />
        <circle cx="23.1" cy="11.4" r="2.2" fill={`url(#${glow})`} />
        <circle cx="16.9" cy="11.4" r=".75" fill="#fffbe6" />
        <circle cx="23.1" cy="11.4" r=".75" fill="#fffbe6" />
      </g>
      <rect x="17.4" y="14.8" width="5.2" height="1.8" rx=".5" fill="#1b2026" />
      <path d="M18.2 15.2 V16.2 M19.4 15.2 V16.2 M20.6 15.2 V16.2 M21.8 15.2 V16.2" stroke="#6b7480" strokeWidth=".35" />
      <path d="M24.4 4.6 Q25.8 5.6 25.6 7" stroke="rgba(255,255,255,.55)" strokeWidth=".5" fill="none" />
      <path d="M15 15.6 L16.2 14.6" stroke="rgba(60,40,10,.5)" strokeWidth=".4" />
      {/* braço direito com celular */}
      <g className={styles.armR}>
        <circle cx="29.4" cy="24.4" r="2.4" fill={`url(#${m})`} stroke="rgba(0,0,0,.3)" strokeWidth=".3" />
        <rect x="28.1" y="25.6" width="2.6" height="6" rx="1" fill={`url(#${dark})`} />
        <circle cx="29.4" cy="32" r="1.3" fill={tones[2]} />
        <path d="M27.8 32.6 H31 L30.6 38.6 H28.2 Z" fill={`url(#${m})`} />
        <path d="M28.2 38.6 L27.6 41 M29.4 38.8 V41.4 M30.6 38.6 L31.2 41" stroke={tones[2]} strokeWidth=".9" strokeLinecap="round" />
        <rect className={styles.phone} x="27.8" y="35.4" width="3.2" height="5.6" rx=".7" fill="#0e131a" stroke="#5f6b7a" strokeWidth=".3" />
      </g>
    </svg>
  );
}

/* Robô utilitário: corpo robusto, cabeça com visor, braços de pinça e esteiras. */
function UtilityDroid({ id, color }: { id: string; color: string }) {
  const body = `ub-${id}`;
  const visor = `uv-${id}`;
  return (
    <svg viewBox="0 0 40 66" aria-hidden="true" className={styles.robot}>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef1f4" />
          <stop offset=".5" stopColor="#b9c1ca" />
          <stop offset="1" stopColor="#68717c" />
        </linearGradient>
        <linearGradient id={visor} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ff6a3d" stopOpacity=".2" />
          <stop offset=".5" stopColor="#ff7b4a" />
          <stop offset="1" stopColor="#ff6a3d" stopOpacity=".2" />
        </linearGradient>
      </defs>
      <ellipse cx="20" cy="63.6" rx="13" ry="2" fill="rgba(0,0,0,.34)" />
      {/* esteiras */}
      <g className={styles.legL}>
        <rect x="9.5" y="50" width="3" height="5" fill="#3b424b" />
        <rect x="6.4" y="54" width="10.6" height="8.4" rx="4.2" fill="#22272e" />
        <circle cx="10.4" cy="58.2" r="2.4" fill="#59626d" stroke="#14181d" strokeWidth=".5" /><circle cx="10.4" cy="58.2" r=".8" fill="#14181d" />
        <circle cx="14.4" cy="58.2" r="1.6" fill="#59626d" />
      </g>
      <g className={styles.legR}>
        <rect x="27.5" y="50" width="3" height="5" fill="#3b424b" />
        <rect x="23" y="54" width="10.6" height="8.4" rx="4.2" fill="#22272e" />
        <circle cx="29.6" cy="58.2" r="2.4" fill="#59626d" stroke="#14181d" strokeWidth=".5" /><circle cx="29.6" cy="58.2" r=".8" fill="#14181d" />
        <circle cx="25.6" cy="58.2" r="1.6" fill="#59626d" />
      </g>
      {/* corpo */}
      <path d="M9.6 30 Q9.6 26.6 13 26.6 H27 Q30.4 26.6 30.4 30 V48 Q30.4 51.4 27 51.4 H13 Q9.6 51.4 9.6 48 Z" fill={`url(#${body})`} stroke="rgba(0,0,0,.4)" strokeWidth=".4" />
      <rect x="12" y="29.4" width="16" height="3" rx=".6" fill={color} />
      <rect x="12.4" y="34.6" width="7.4" height="9" rx=".8" fill="none" stroke="rgba(0,0,0,.3)" strokeWidth=".45" />
      <path d="M13.4 36.4 H18.8 M13.4 37.8 H18.8 M13.4 39.2 H18.8 M13.4 40.6 H18.8 M13.4 42 H18.8" stroke="#4a525c" strokeWidth=".5" />
      <rect x="21.4" y="34.6" width="6.2" height="4.4" rx=".6" fill="#1a1f25" />
      <circle cx="23" cy="36.8" r=".7" fill="#7fe0a0" /><circle cx="24.8" cy="36.8" r=".7" fill="#ffcf5a" /><circle cx="26.4" cy="36.8" r=".7" fill={color} />
      <rect x="21.4" y="40.6" width="6.2" height="3" rx=".5" fill="#d4dae0" stroke="rgba(0,0,0,.3)" strokeWidth=".3" />
      <path d="M12 46.6 H28" stroke="rgba(0,0,0,.3)" strokeWidth=".45" />
      {[11.2, 28.8].flatMap((x) => [28.4, 49.4].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r=".4" fill="rgba(0,0,0,.45)" />))}
      <path d="M26 47.6 Q27.6 48 28.4 49.6 M12.4 31.4 L14 33.4" stroke="rgba(90,60,30,.5)" strokeWidth=".6" fill="none" />
      {/* pescoço e cabeça */}
      <rect x="17.4" y="22.4" width="5.2" height="4.4" fill="#3b424b" />
      <path d="M17.4 23.6 H22.6 M17.4 25 H22.6" stroke="#22272e" strokeWidth=".4" />
      <path d="M11.4 13 Q11.4 10 14.4 10 H25.6 Q28.6 10 28.6 13 L27.6 21 Q27.4 23 25.4 23 H14.6 Q12.6 23 12.4 21 Z" fill={`url(#${body})`} stroke="rgba(0,0,0,.4)" strokeWidth=".4" />
      <rect x="13.4" y="14.2" width="13.2" height="4.4" rx="2.2" fill="#0d1116" />
      <g className={styles.eyes}>
        <rect x="14.4" y="15.4" width="11.2" height="2" rx="1" fill={`url(#${visor})`} />
        <circle cx="20" cy="16.4" r="1" fill="#ffd2b8" />
      </g>
      <rect x="14.6" y="20" width="4" height="1.4" rx=".4" fill="#4a525c" />
      <circle cx="25.2" cy="20.6" r=".8" fill={color} />
      <rect x="25.4" y="5" width=".9" height="5.4" fill="#4a525c" />
      <circle cx="25.85" cy="4.6" r="1.1" fill={color} />
      <rect x="10" y="14.6" width="1.8" height="4" rx=".6" fill="#4a525c" />
      {/* braço esquerdo de pinça */}
      <g className={styles.armL}>
        <rect x="5.6" y="31" width="4.4" height="3.4" rx="1" fill="#4a525c" />
        <rect x="4.2" y="34" width="2.4" height="8" fill="#8a939d" />
        <path d="M3.6 42 L2.8 45.6 L4.4 44.8 M7.2 42 L8 45.6 L6.4 44.8" stroke="#2c3238" strokeWidth="1" fill="none" strokeLinejoin="round" />
      </g>
      {/* braço direito de pinça com celular */}
      <g className={styles.armR}>
        <rect x="30" y="31" width="4.4" height="3.4" rx="1" fill="#4a525c" />
        <rect x="33.4" y="34" width="2.4" height="8" fill="#8a939d" />
        <path d="M32.8 42 L32 45.6 L33.6 44.8 M36.4 42 L37.2 45.6 L35.6 44.8" stroke="#2c3238" strokeWidth="1" fill="none" strokeLinejoin="round" />
        <rect className={styles.phone} x="33" y="38" width="3.2" height="5.6" rx=".7" fill="#0e131a" stroke="#5f6b7a" strokeWidth=".3" />
      </g>
    </svg>
  );
}
