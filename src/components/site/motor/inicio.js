// Página inicial em rolagem: ópera, papéis soltos, anel da marca, passagem do portal e astrolábio dos sistemas.
// Recebe a marcação pronta do React (inicio.tsx) e só anima. Devolve a função que desliga tudo ao sair da página.
import * as T from "three";
import { cinema, desfoca } from "./cinema.js";
import { ritmo } from "./ritmo.js";
import { anel as cristal, descarta, vivos } from "./cristal.js";
import { musica } from "./musica.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export function inicia(raiz, fontes) {
  const fim = new AbortController();
  const sinal = fim.signal,
    ouve = (t, f, o) => window.addEventListener(t, f, { ...(o === true ? { capture: true } : o), signal: sinal });
  let pedido = 0;
  const proximo = (f) => {
      if (!sinal.aborted) pedido = requestAnimationFrame(f);
    },
    faxina = [];
  sinal.addEventListener("abort", () => {
    cancelAnimationFrame(pedido);
    faxina.forEach((f) => f());
  });
  const $ = (s) => raiz.querySelector(s),
    lerp = (a, b, t) => a + (b - a) * t,
    sat = (x) => Math.min(1, Math.max(0, x)),
    ss = (a, b, x) => {
      x = sat((x - a) / (b - a));
      return x * x * (3 - 2 * x);
    };
  const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches;

  /* ---------- sistemas ---------- */
  const N = raiz.querySelectorAll("#fichas li").length,
    TAU = Math.PI * 2;
  const fichas = [...raiz.querySelectorAll("#fichas li")],
    selos = [...raiz.querySelectorAll("#selos button")],
    vis = [...raiz.querySelectorAll(".espelho .v")];

  /* ---------- som (só quando a pessoa liga) ---------- */
  const som = musica($("#som"), ["lux"], sinal);
  /* a musica cresce conforme os sistemas entram em cena */
  const conjunto = (q) =>
    som.ligado() &&
    som.forca(scrollY < M.sis - 2 ? 0.72 : scrollY < M.sis + M.hsis - innerHeight * 0.6 ? lerp(0.78, 1, sat((q + 1) / 8)) : 0.85);

  /* ---------- astrolábio dos sistemas ---------- */
  const casa = $(".casa");
  /* enquadramento da sala: a mesma conta serve para o portal 3D e para a página, por isso a passagem não tem emenda */
  function enquadra(c, z) {
    const Lw = innerWidth,
      H = alta,
      m = Lw < 900,
      w = Math.max(Lw * 1.3, H * (m ? 1.96 : 2.02)) * z,
      h = w * 0.5625;
    return { x: Math.min(0, Math.max(Lw - w, Lw / 2 - c * w)), y: m ? -h * 0.035 : -h * 0.105, w, h };
  }
  function plano(q, sobe) {
    const r = enquadra(innerWidth < 900 ? 0.5 : lerp(0.5, 0.622, sobe), 1 + q * 0.05);
    casa.style.width = M.casa + "px";
    casa.style.transform = `translate3d(${r.x.toFixed(1)}px,${r.y.toFixed(1)}px,0) scale(${(r.w / M.casa).toFixed(5)})`;
  }
  const folhaP = $(".pauta"),
    cab = $(".pauta .cab"),
    astro = $(".astro"),
    feixe = $(".feixe"),
    roda = $("#roda"),
    grav = $("#gravado"),
    lado = $(".lado");
  /* no celular a barra do navegador some e volta: a cena usa sempre a tela cheia (alta) e o conteúdo cabe na menor (baixa) */
  let alta = innerHeight,
    baixa = innerHeight;
  const altura = () => {
    alta = folhaP.clientHeight || innerHeight;
    baixa = Math.min(alta, cab.clientHeight || alta);
  };
  altura();
  ouve("resize", altura);
  /* fração da rolagem em que o primeiro sistema fica de frente, e quanto dura a volta completa */
  const ENTRA = 0.085,
    PASSO = 0.875;
  let luz = 0;
  let atual = -1,
    visto = -1,
    D = 500,
    cel = false,
    ty = 74;
  const nomes = selos.map((b) => b.lastChild);
  let larg = [];
  const olho = { x: 0, y: 0, a: 0, b: 0 };
  ouve(
    "pointermove",
    (e) => {
      if (e.pointerType == "mouse") {
        olho.x = e.clientX / innerWidth - 0.5;
        olho.y = e.clientY / innerHeight - 0.5;
      }
    },
    { passive: true },
  );
  /* sinais: um para cada sistema, feitos só de círculo, linha e triângulo */
  const SINAL = [
    (c) => {
      tri(c, 0, 0.1, 0.8);
      lin(c, -0.9, 0.72, 0.9, 0.72);
    },
    (c) => {
      circ(c, -0.45, 0.35, 0.3);
      circ(c, 0.45, 0.35, 0.3);
      lin(c, -0.45, 0.05, 0, -0.8, 0.45, 0.05);
    },
    (c) => {
      circ(c, 0, 0, 0.8);
      circ(c, 0, 0, 0.26);
    },
    (c) => {
      lin(c, -0.8, 0, 0.8, 0);
      circ(c, -0.8, 0, 0.22);
      circ(c, 0.8, 0, 0.22);
      lin(c, 0, -0.8, 0, 0.8);
    },
    (c) => {
      tri(c, 0, -0.05, 0.9);
      circ(c, 0, 0.12, 0.28);
    },
    (c) => {
      lin(c, 0, -0.9, 0.8, 0, 0, 0.9, -0.8, 0, 0, -0.9);
      lin(c, 0, -0.9, 0, 0.9);
    },
    (c) => {
      circ(c, 0, -0.35, 0.45);
      lin(c, 0, 0.1, 0, 0.95);
      lin(c, -0.4, 0.55, 0.4, 0.55);
    },
    (c) => {
      lin(c, -0.7, -0.7, 0, 0.1, 0.7, -0.7);
      lin(c, 0, 0.1, 0, 0.8);
      lin(c, -0.45, 0.8, 0.45, 0.8);
    },
    (c) => {
      circ(c, 0, -0.68, 0.2);
      lin(c, 0, -0.48, 0.85, 0.6, -0.85, 0.6, 0, -0.48);
    },
    (c) => {
      circ(c, 0, 0, 0.85);
      lin(c, 0, -0.85, 0, 0.85);
    },
  ];
  function circ(c, x, y, r) {
    c.moveTo(x + r, y);
    c.arc(x, y, r, 0, TAU);
  }
  function lin(c, ...p) {
    c.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  }
  function tri(c, x, y, r) {
    lin(c, x, y - r, x + r * 0.87, y + r * 0.5, x - r * 0.87, y + r * 0.5, x, y - r);
  }
  /* anel gravado: escala fina e o lema da marca */
  function grava() {
    const w = grav.width,
      R = w / 2,
      c = grav.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, w);
    c.translate(R, R);
    c.strokeStyle = "#a9dcff";
    c.lineCap = "round";
    for (let i = 0; i < 180; i++) {
      const a = (i / 180) * TAU,
        g = i % 18 == 0 ? 0.05 : i % 9 == 0 ? 0.035 : 0.017;
      c.globalAlpha = i % 9 ? 0.45 : 0.95;
      c.lineWidth = R * (i % 18 ? 0.0028 : 0.006);
      c.beginPath();
      c.moveTo(Math.cos(a) * R * 0.665, Math.sin(a) * R * 0.665);
      c.lineTo(Math.cos(a) * R * (0.665 + g), Math.sin(a) * R * (0.665 + g));
      c.stroke();
    }
    c.globalAlpha = 1;
    c.fillStyle = "#cfeaff";
    c.font = `700 ${R * 0.05}px ${fontes.titulo}`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    const f = "UM PORTAL PARA SUA OPERAÇÃO",
      L = [...f],
      m = L.map((x) => c.measureText(x).width + R * 0.017),
      tot = m.reduce((a, b) => a + b, 0),
      e = TAU * R * 0.748;
    for (let v = 0; v < 2; v++) {
      let x = -tot / 2;
      L.forEach((l, i) => {
        const a = ((x + m[i] / 2) / e) * TAU + v * Math.PI;
        x += m[i];
        c.save();
        c.rotate(a);
        c.fillText(l, 0, -R * 0.748);
        c.restore();
      });
      c.save();
      c.rotate(Math.PI / 2 + v * Math.PI);
      c.translate(0, -R * 0.748);
      c.lineWidth = R * 0.006;
      c.beginPath();
      circ(c, 0, 0, R * 0.026);
      circ(c, 0, 0, R * 0.007);
      c.stroke();
      c.restore();
    }
  }
  /* roda: trilha dos selos, sinais e a estrela que liga os dez sistemas */
  function traca(a) {
    const w = roda.width,
      R = w / 2,
      c = roda.getContext("2d"),
      O = R * 0.865;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, w);
    c.translate(R, R);
    c.lineCap = c.lineJoin = "round";
    const g = c.createRadialGradient(0, 0, R * 0.3, 0, 0, R);
    g.addColorStop(0, "#04142ae6");
    g.addColorStop(0.75, "#062247d0");
    g.addColorStop(1, "#04142ab0");
    c.fillStyle = g;
    c.beginPath();
    c.arc(0, 0, R * 0.985, 0, TAU);
    c.fill();
    c.strokeStyle = "#8cccf2";
    [
      [0.985, 0.007, 0.95],
      [0.965, 0.0025, 0.5],
      [0.79, 0.003, 0.6],
      [0.655, 0.003, 0.6],
    ].forEach(([r, l, o]) => {
      c.globalAlpha = o;
      c.lineWidth = R * l;
      c.beginPath();
      c.arc(0, 0, R * r, 0, TAU);
      c.stroke();
    });
    const P = (i) => [Math.cos((i * TAU) / N) * O, Math.sin((i * TAU) / N) * O];
    for (let i = 0; i < N; i++) {
      const j = (i + 3) % N,
        on = i <= a && j <= a,
        [x, y] = P(i),
        [u, v] = P(j);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(u, v);
      if (on) {
        c.globalAlpha = 0.22;
        c.strokeStyle = "#4aa3ea";
        c.lineWidth = R * 0.028;
        c.stroke();
      }
      c.globalAlpha = on ? 1 : 0.28;
      c.strokeStyle = on ? "#c4e8ff" : "#5bb9eb";
      c.lineWidth = R * (on ? 0.0065 : 0.003);
      c.stroke();
    }
    for (let i = 0; i < N; i++) {
      const t = ((i + 0.5) * TAU) / N;
      c.save();
      c.rotate(t);
      c.translate(O * 1.01, 0);
      c.rotate(Math.PI / 2);
      c.globalAlpha = i <= a ? 1 : 0.4;
      c.strokeStyle = "#cfeaff";
      c.lineWidth = 0.13;
      c.scale(R * 0.04, R * 0.04);
      c.beginPath();
      SINAL[i](c);
      c.stroke();
      c.restore();
    }
  }
  function sistema(a) {
    fichas.forEach((f, i) => f.classList.toggle("on", i == a));
    vis.forEach((f, i) => f.classList.toggle("on", i == a));
    selos.forEach((b, i) => b.setAttribute("aria-pressed", i == a));
    if (a != visto) {
      visto = a;
      traca(a);
    }
  }
  function pauta(dt) {
    const H = alta,
      s = scrollY;
    if (calmo) return;
    const den = s >= M.sis - 1;
    folhaP.classList.toggle("viva", den);
    if (!den || s > M.sis + M.hsis) return;
    const q = sat((s - M.sis) / (M.hsis - H)),
      bruto = sat((q - ENTRA) / PASSO) * (N - 1),
      fi = Math.floor(bruto),
      pos = fi + ss(0.25, 0.75, bruto - fi),
      titulo = 1 - ss(0.026, 0.05, q),
      acende = ss(0, 0.018, q),
      sobe = ss(0.028, 0.074, q),
      ap = ss(0.062, 0.08, q);
    /* título e luz acompanham o tempo, não só o dedo: rolagem rápida não faz nada piscar */
    const suave = 1 - Math.exp(-dt * 8),
      perto = (v, a) => (Math.abs(a - v) < 0.002 ? a : v + (a - v) * suave),
      tt = perto(cab.tt ?? 1, titulo);
    luz = perto(luz, acende);
    if (cab.tt !== tt) {
      cab.tt = tt;
      cab.style.setProperty("--tt", tt.toFixed(3));
    }
    if (folhaP.ap !== ap) {
      folhaP.ap = ap;
      folhaP.style.setProperty("--ap", ap.toFixed(3));
      lado.style.visibility = ap < 0.02 ? "hidden" : "visible";
    }
    olho.a += (olho.x - olho.a) * (1 - Math.exp(-dt * 5));
    olho.b += (olho.y - olho.b) * (1 - Math.exp(-dt * 5));
    /* deitado no pedestal, o disco acende, sobe e fica de frente */
    const cx = lerp(innerWidth / 2, cel ? innerWidth / 2 : innerWidth * 0.335, sobe),
      cy = lerp(H * (cel ? 0.575 : 0.525), cel ? ty + D / 2 : H * 0.5 + 32, sobe);
    astro.style.opacity = luz.toFixed(3);
    astro.style.visibility = luz < 0.01 ? "hidden" : "visible";
    astro.style.transform = `translate3d(${(cx - D / 2).toFixed(1)}px,${(cy - D / 2).toFixed(1)}px,0) perspective(${D * 2.4}px) rotateX(${(lerp(77, 0, sobe) - olho.b * 9 * sobe).toFixed(2)}deg) rotateY(${(olho.a * 11 * sobe).toFixed(2)}deg) scale(${lerp(cel ? 0.8 : 0.9, 1, sobe).toFixed(4)})`;
    feixe.style.opacity = (luz * lerp(1, 0.55, sobe)).toFixed(3);
    feixe.style.transform = `translate3d(${(cx - D / 2).toFixed(1)}px,0,0)`;
    const base = cel ? Math.PI / 2 : 0,
      gx = base - (pos * TAU) / N - (1 - sobe) * 2.4;
    roda.style.transform = `rotate(${gx.toFixed(4)}rad)`;
    grav.style.transform = `rotate(${(performance.now() / 42000 + pos * 0.35).toFixed(4)}rad)`;
    const O = (D / 2) * 0.865;
    selos.forEach((b, i) => {
      const t = gx + (i * TAU) / N,
        k = 1 - sat(Math.abs(i - pos) * 1.4),
        e = 1 + 0.42 * k * k * (3 - 2 * k);
      b.style.transform = `translate3d(${(Math.cos(t) * O).toFixed(1)}px,${(Math.sin(t) * O).toFixed(1)}px,0) scale(${e.toFixed(3)})`;
      if (!cel)
        nomes[i].style.transform =
          `translate(-50%,-50%) translate(${(Math.cos(t) * (D * 0.063 + larg[i] / 2)).toFixed(1)}px,${(Math.sin(t) * (D * 0.063 + 13)).toFixed(1)}px)`;
    });
    const a = ap > 0.3 ? Math.round(pos) : -1;
    if (a !== atual) {
      atual = a;
      sistema(Math.max(0, a));
    }
    plano(q, sobe);
  }
  const vai = (i, m = "smooth") => {
    const e = $("#solucoes");
    scrollTo({ top: e.offsetTop + (e.offsetHeight - alta) * (ENTRA + (PASSO * i) / (N - 1)), behavior: m });
  };
  selos.forEach((b, i) => (b.onclick = () => vai(i)));
  /* os atalhos caem direto no astrolábio montado */
  if (!calmo)
    raiz.querySelectorAll('a[href="#solucoes"]').forEach(
      (a) =>
        (a.onclick = (e) => {
          e.preventDefault();
          vai(0, "instant");
          if (a.className == "pula") requestAnimationFrame(() => requestAnimationFrame(() => selos[0].focus({ preventScroll: true })));
        }),
    );

  /* ---------- cena 3D ---------- */
  let render3d = () => {};
  async function cena() {
    await Promise.race([
      Promise.all([`600 40px ${fontes.mao}`, `600 40px ${fontes.texto}`, `800 40px ${fontes.titulo}`].map((f) => document.fonts.load(f))),
      new Promise((r) => setTimeout(r, 2500)),
    ]).catch(() => {});
    const cv = $("#cena"),
      R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
    R.shadowMap.enabled = true;
    R.shadowMap.type = T.PCFShadowMap;
    R.shadowMap.autoUpdate = false;
    R.toneMapping = T.NeutralToneMapping;
    R.toneMappingExposure = 1.02;
    const sc = new T.Scene(),
      cam = new T.PerspectiveCamera(35, 1, 0.05, 60),
      pm = new T.PMREMGenerator(R);
    const contra = new T.DirectionalLight("#5fb2ff", 1.7);
    contra.position.set(6, 2.5, -5);
    sc.add(contra);
    const sol = new T.DirectionalLight("#ffeed8", 2.7);
    sol.position.set(-4.5, 6.5, 8);
    sol.castShadow = true;
    sol.shadow.mapSize.setScalar(innerWidth < 900 ? 1536 : 2048);
    Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 6, bottom: -6, near: 1, far: 22 });
    sol.shadow.radius = 3.5;
    sol.shadow.bias = -0.0006;
    sol.shadow.normalBias = 0.02;
    sc.add(sol);
    const mv = innerWidth < 900 ? "m" : "g",
      CG = new T.TextureLoader(),
      [opera, sala] = await Promise.all([CG.loadAsync(`/site/opera-${mv}.webp`), CG.loadAsync(`/site/sala-${mv}.webp`)]);
    if (sinal.aborted) return R.dispose();
    faxina.push(() => descarta(R, sc, cv));
    opera.colorSpace = T.SRGBColorSpace;
    opera.anisotropy = 4;
    const operaC = opera.clone();
    operaC.colorSpace = T.NoColorSpace;
    operaC.wrapS = operaC.wrapT = T.MirroredRepeatWrapping;
    /* os objetos refletem o próprio teatro, com os refletores de estúdio por cima */
    const estudio = new RoomEnvironment(),
      volta = opera.clone();
    volta.wrapS = volta.wrapT = T.MirroredRepeatWrapping;
    volta.repeat.set(2, 1);
    estudio.traverse((o) => {
      if (o.isMesh && o.geometry.type == "BoxGeometry" && o.material.side == T.BackSide) o.visible = false;
    });
    estudio.add(
      new T.Mesh(new T.SphereGeometry(22, 32, 20), new T.MeshBasicMaterial({ map: volta, side: T.BackSide, color: new T.Color(5, 5, 5) })),
    );
    const refl = pm.fromScene(estudio, 0.015);
    sc.environment = refl.texture;
    sc.environmentIntensity = 0.38;
    pm.dispose();
    volta.dispose();
    faxina.push(() => refl.dispose());
    /* a foto da ópera vira um salão com profundidade: cada ponto vai para a distância que tem na perspectiva da imagem */
    const IA = opera.image.width / opera.image.height,
      NX = 72,
      NY = 44,
      pgo = new T.PlaneGeometry(1, 1, NX, NY),
      pm0 = new T.MeshBasicMaterial({ map: opera, toneMapped: false, fog: false, vertexColors: true }),
      parede = new T.Mesh(pgo, pm0);
    parede.frustumCulled = false;
    /* foco de câmera: no começo o teatro fica levemente fora de foco, com as luminárias em disco; depois o foco vai para ele.
       A foto é parada, então os dois níveis de desfoque são calculados uma única vez, com muitas amostras. */
    const foco = { value: 0 },
      raio = innerWidth < 900 ? 0.0016 : 0.0032,
      [meio, cheio] = [raio * 0.5, raio].map((r) => desfoca(R, opera, r, IA));
    faxina.push(() => [meio, cheio].forEach((a) => a.dispose()));
    pm0.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { foco, meio: { value: meio.texture }, cheio: { value: cheio.texture } });
      s.fragmentShader = s.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform float foco;uniform sampler2D meio,cheio;")
        .replace(
          "#include <map_fragment>",
          "vec4 mk=texture2D(meio,vMapUv);if(foco>.5)mk=mix(mk,texture2D(cheio,vMapUv),foco*2.-1.);else mk=mix(texture2D(map,vMapUv),mk,foco*2.);diffuseColor*=mk;",
        );
    };
    sc.add(parede);
    function salao() {
      const k = Math.tan((17.5 * Math.PI) / 180) * 1.13,
        mh = Math.max(k, (k * asp) / IA),
        C = new Float32Array((NX + 1) * (NY + 1) * 3),
        A = pgo.attributes.position,
        U = pgo.attributes.uv;
      for (let i = 0; i < A.count; i++) {
        const u = U.getX(i) * 2 - 1,
          v = U.getY(i) * 2 - 1,
          e = Math.pow(Math.pow(Math.abs(u), 3.2) + Math.pow(Math.abs(v + 0.06), 3.2), 1 / 3.2),
          D = Math.min(46, Math.max(12.5, 14.5 / Math.max(0.05, e)));
        A.setXYZ(i, u * mh * IA * D, v * mh * D, 10 - D);
        const x = ((u * mh * IA) / (k * asp)) * 1.13,
          y = ((v * mh) / k) * 1.13,
          l = vert ? lerp(1, 0.3, ss(-0.15, 0.45, y)) : lerp(0.26, 1, ss(-0.75, 0.35, x));
        C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = l;
      }
      A.needsUpdate = true;
      pgo.setAttribute("color", new T.BufferAttribute(C, 3));
    }
    const NP = innerWidth < 900 ? 90 : 220,
      po = new Float32Array(NP * 3),
      pf = [];
    for (let i = 0; i < NP; i++) {
      pf.push([Math.random() * 22 - 11, Math.random() * 12 - 6, -7 + Math.random() * 11, Math.random() * 6.3]);
    }
    const pg = new T.BufferGeometry();
    pg.setAttribute("position", new T.BufferAttribute(po, 3));
    const poeira = new T.Points(
      pg,
      new T.PointsMaterial({
        size: 0.05,
        color: "#ffe6c4",
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        blending: T.AdditiveBlending,
        map: (() => {
          const c = document.createElement("canvas");
          c.width = c.height = 32;
          const x = c.getContext("2d"),
            g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
          g.addColorStop(0, "#fff");
          g.addColorStop(1, "#fff0");
          x.fillStyle = g;
          x.fillRect(0, 0, 32, 32);
          return new T.CanvasTexture(c);
        })(),
      }),
    );
    poeira.frustumCulled = false;
    sc.add(poeira);
    /* matéria: fibra do papel, riscos do metal e grão do plástico, desenhados uma vez e usados por todos */
    const NT = innerWidth < 900 ? 1.5 : 2,
      trama = (rep, f) => {
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        const x = c.getContext("2d");
        x.fillStyle = "#808080";
        x.fillRect(0, 0, 512, 512);
        f(x);
        const t = new T.CanvasTexture(c);
        t.wrapS = t.wrapT = T.RepeatWrapping;
        t.repeat.set(rep, rep);
        t.anisotropy = 8;
        return t;
      },
      fio = (x, n, comp, larg, alfa, dir = 7) => {
        for (let i = 0; i < n; i++) {
          const a = Math.random() * dir,
            X = Math.random() * 512,
            Y = Math.random() * 512,
            l = comp * (0.4 + Math.random());
          x.strokeStyle = Math.random() < 0.5 ? `rgba(255,255,255,${alfa})` : `rgba(0,0,0,${alfa})`;
          x.lineWidth = larg * (0.5 + Math.random());
          x.beginPath();
          x.moveTo(X, Y);
          x.quadraticCurveTo(X + Math.cos(a) * l * 0.5 + 3, Y + Math.sin(a) * l * 0.5, X + Math.cos(a) * l, Y + Math.sin(a) * l);
          x.stroke();
        }
      },
      fibra = trama(1.6, (x) => {
        for (let i = 0; i < 60; i++) {
          const X = Math.random() * 512,
            Y = Math.random() * 512,
            r = 40 + Math.random() * 90,
            g = x.createRadialGradient(X, Y, 0, X, Y, r);
          g.addColorStop(0, i % 2 ? "#fff1" : "#0001");
          g.addColorStop(1, "#8080");
          x.fillStyle = g;
          x.fillRect(0, 0, 512, 512);
        }
        fio(x, 5200, 16, 0.9, 0.13);
      }),
      riscos = trama(1, (x) => {
        x.fillStyle = "#b0b0b0";
        x.fillRect(0, 0, 512, 512);
        fio(x, 900, 120, 0.7, 0.16, 0.5);
        fio(x, 260, 60, 1, 0.22);
      }),
      granulo = trama(3, (x) => fio(x, 9000, 2.5, 1.4, 0.16));
    faxina.push(() => [fibra, riscos, granulo].forEach((t) => t.dispose()));
    const M = (c, r = 0.5, m = 0, o = {}) =>
      new T.MeshStandardMaterial({
        color: c,
        roughness: m > 0.9 ? r * 1.45 : r,
        metalness: m,
        ...(m > 0.9 ? { roughnessMap: riscos } : { bumpMap: granulo, bumpScale: 0.35 }),
        ...o,
      });
    const tx = (w, h, f) => {
      const c = document.createElement("canvas");
      c.width = Math.round(w * NT);
      c.height = Math.round(h * NT);
      const x = c.getContext("2d");
      x.scale(NT, NT);
      f(x, w, h);
      const t = new T.CanvasTexture(c);
      t.colorSpace = T.SRGBColorSpace;
      t.anisotropy = R.capabilities.getMaxAnisotropy();
      return t;
    };
    const me = (g, m, x = 0, y = 0, z = 0) => {
      const o = new T.Mesh(g, m);
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      return o;
    };
    const gr = (...a) => {
      const g = new T.Group();
      if (a.length) g.add(...a);
      return g;
    };
    const cx3 = (w, h, d, r, m, ...p) => me(new RoundedBoxGeometry(w, h, d, 4, r), m, ...p);
    function folha(w, h, curva, f, pw = 512) {
      const g = new T.PlaneGeometry(w, h, 16, 20),
        p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i) / w,
          y = p.getY(i) / h;
        p.setZ(i, curva * (y * y * 1.4 + x * y * 0.7 + Math.sin(y * 5 + x * 2) * 0.05));
      }
      g.computeVertexNormals();
      return me(
        g,
        new T.MeshStandardMaterial({
          map: tx(pw, Math.round((pw * h) / w), f),
          roughness: 0.88,
          bumpMap: fibra,
          bumpScale: 0.9,
          side: T.DoubleSide,
        }),
      );
    }
    const mao = (x, s, t, px, py, cor = "#1d2b52") => {
        x.fillStyle = cor;
        x.font = `600 ${s}px ${fontes.mao}`;
        x.fillText(t, px, py);
      },
      txt = (x, s, t, px, py, c = "#222", w = 600) => {
        x.fillStyle = c;
        x.font = `${w} ${s}px ${fontes.texto}`;
        x.fillText(t, px, py);
      };
    const post = (cor, L) =>
      folha(0.8, 0.8, 0.22, (x, w, h) => {
        x.fillStyle = cor;
        x.fillRect(0, 0, w, h);
        const g = x.createLinearGradient(0, 0, 0, h * 0.25);
        g.addColorStop(0, "#0002");
        g.addColorStop(1, "#0000");
        x.fillStyle = g;
        x.fillRect(0, 0, w, h * 0.25);
        L.forEach((l, i) => mao(x, 96, l, 46, 175 + i * 104));
      });
    const metal = M("#dfe5ee", 0.22, 1);
    const F = {
      fone() {
        const t = tx(512, 1040, (x, w, h) => {
          x.fillStyle = "#ece5dc";
          x.fillRect(0, 0, w, h);
          x.fillStyle = "#0b6b5d";
          x.fillRect(0, 0, w, 140);
          txt(x, 38, "Clientes", 90, 96, "#fff");
          const b = (y, l, d) => {
            x.font = `600 34px ${fontes.texto}`;
            const bw = x.measureText(l).width + 48;
            x.fillStyle = d ? "#d6f7c4" : "#fff";
            x.beginPath();
            x.roundRect(d ? w - bw - 24 : 24, y, bw, 76, 18);
            x.fill();
            txt(x, 34, l, d ? w - bw : 48, y + 50);
          };
          b(190, "Oi, tem horário hoje?");
          b(290, "Chegou meu pedido?");
          b(390, "Vou ver e já falo", 1);
          b(490, "Quanto fica?");
          b(590, "Alguém aí?");
          b(690, "Pode repetir o Pix?");
          b(790, "Um minuto", 1);
        });
        const s = me(new T.PlaneGeometry(0.78, 1.6), new T.MeshPhysicalMaterial({ map: t, roughness: 0.18, clearcoat: 1 }), 0, 0, 0.052);
        s.castShadow = false;
        return gr(cx3(0.86, 1.7, 0.1, 0.05, M("#1b1e26", 0.3, 0.7)), s);
      },
      cupom: () =>
        folha(0.62, 1.65, 0.6, (x, w, h) => {
          x.fillStyle = "#fdfcf8";
          x.fillRect(0, 0, w, h);
          x.textAlign = "center";
          txt(x, 44, "CUPOM", w / 2, 90);
          x.textAlign = "left";
          for (let i = 0; i < 13; i++) {
            x.fillStyle = "#555";
            x.fillRect(44, 160 + i * 66, 130 + ((i * 67) % 150), 16);
            x.fillRect(w - 140, 160 + i * 66, 96, 16);
          }
          txt(x, 56, "TOTAL", 44, 1120);
          txt(x, 56, "?", w - 90, 1120);
        }),
      planilha: () =>
        folha(
          1.7,
          1.15,
          0.3,
          (x, w, h) => {
            x.fillStyle = "#fff";
            x.fillRect(0, 0, w, h);
            x.fillStyle = "#1d7a45";
            x.fillRect(0, 0, w, 84);
            txt(x, 38, "controle_FINAL_v3_agora_vai", 28, 56, "#fff");
            x.strokeStyle = "#c9d2cd";
            x.lineWidth = 2;
            for (let i = 0; i < 9; i++)
              for (let j = 0; j < 5; j++) {
                x.strokeRect((j * w) / 5, 84 + i * 68, w / 5, 68);
                if ((i * 7 + j * 3) % 5) {
                  x.fillStyle = (i * j) % 7 == 3 ? "#d43d3d" : "#5a6a63";
                  x.fillRect((j * w) / 5 + 20, 112 + i * 68, 50 + ((i * j * 31) % 90), 13);
                }
              }
          },
          900,
        ),
      post1: () => post("#ffd23f", ["cobrar", "a Marta!"]),
      post2: () => post("#ff9f7a", ["quem vai", "abrir sábado?"]),
      post3: () => post("#a9e3c0", ["repor", "estoque"]),
      prancheta: () =>
        gr(
          cx3(1.1, 1.5, 0.05, 0.03, M("#8a5a34", 0.7)),
          (() => {
            const f = folha(0.96, 1.24, 0.02, (x, w, h) => {
              x.fillStyle = "#fff";
              x.fillRect(0, 0, w, h);
              txt(x, 44, "Ordem de serviço", 40, 90);
              for (let i = 0; i < 6; i++) {
                x.strokeStyle = "#33415f";
                x.lineWidth = 5;
                x.strokeRect(44, 150 + i * 78, 36, 36);
                if (i < 2) {
                  x.beginPath();
                  x.moveTo(50, 168 + i * 78);
                  x.lineTo(62, 182 + i * 78);
                  x.lineTo(90, 142 + i * 78);
                  x.stroke();
                }
                x.fillStyle = "#b9c1d0";
                x.fillRect(108, 162 + i * 78, 180 + ((i * 77) % 170), 13);
              }
            });
            f.position.set(0, -0.05, 0.05);
            return f;
          })(),
          cx3(0.42, 0.15, 0.09, 0.03, metal, 0, 0.68, 0.06),
        ),
      caderno() {
        const g = gr(cx3(1, 1.3, 0.13, 0.03, M("#c8323c", 0.6)), cx3(0.96, 1.25, 0.1, 0.01, M("#f6f1e4", 0.9), 0.03, 0, 0.02));
        const f = folha(0.95, 1.24, 0, (x, w, h) => {
          x.fillStyle = "#fbf8ee";
          x.fillRect(0, 0, w, h);
          x.strokeStyle = "#a9c3e6";
          x.lineWidth = 2;
          for (let y = 110; y < h; y += 52) {
            x.beginPath();
            x.moveTo(0, y);
            x.lineTo(w, y);
            x.stroke();
          }
          ["fiado João 45,", "Ana deve 2 cx", "entrada 320,", "luz venceu!!", "ver com contador"].forEach((l, i) =>
            mao(x, 64, l, 54, 152 + i * 104),
          );
        });
        f.position.set(0.03, 0, 0.073);
        g.add(f);
        for (let i = 0; i < 13; i++) {
          const a = me(new T.TorusGeometry(0.055, 0.011, 8, 16), metal, -0.49, -0.56 + i * 0.093, 0.03);
          a.rotation.x = Math.PI / 2;
          g.add(a);
        }
        return g;
      },
      calc() {
        const g = gr(cx3(0.85, 1.25, 0.14, 0.05, M("#e9ebef", 0.45)));
        const v = me(
          new T.PlaneGeometry(0.67, 0.24),
          new T.MeshStandardMaterial({
            map: tx(512, 184, (x, w, h) => {
              x.fillStyle = "#b8c9b0";
              x.fillRect(0, 0, w, h);
              x.textAlign = "right";
              txt(x, 120, "1.284,5", w - 24, 134, "#1b2a1c");
            }),
            roughness: 0.25,
          }),
          0,
          0.42,
          0.073,
        );
        g.add(v);
        for (let i = 0; i < 4; i++)
          for (let j = 0; j < 4; j++)
            g.add(cx3(0.14, 0.14, 0.07, 0.03, j == 3 ? M("#ff7a2f", 0.5) : M("#2b303b", 0.55), -0.255 + j * 0.17, 0.17 - i * 0.19, 0.09));
        return g;
      },
      chave() {
        const g = gr();
        const l = M("#d6a33a", 0.25, 1);
        const a = me(new T.TorusGeometry(0.2, 0.065, 14, 36), l, 0, 0.42);
        g.add(
          a,
          cx3(0.09, 0.85, 0.06, 0.02, l, 0, -0.18),
          cx3(0.17, 0.07, 0.05, 0.01, l, 0.1, -0.5),
          cx3(0.13, 0.07, 0.05, 0.01, l, 0.08, -0.36),
        );
        const e = me(new T.TorusGeometry(0.17, 0.018, 10, 36), metal, 0, 0.72);
        e.rotation.y = 1;
        g.add(e, cx3(0.3, 0.42, 0.06, 0.06, M("#1450d8", 0.4), 0.05, 1.02));
        return g;
      },
      caixa() {
        const m = new T.MeshStandardMaterial({
          map: tx(512, 512, (x, w, h) => {
            x.fillStyle = "#c79a63";
            x.fillRect(0, 0, w, h);
            for (let i = 0; i < 500; i++) {
              x.fillStyle = i % 2 ? "#b5874f22" : "#e0b98422";
              x.fillRect(Math.random() * w, Math.random() * h, 60, 2);
            }
            x.fillStyle = "#e8d2a8cc";
            x.fillRect(w * 0.41, 0, w * 0.18, h);
            x.fillStyle = "#5b3d1c";
            txt(x, 46, "FRÁGIL", 40, 450, "#5b3d1c");
          }),
          roughness: 0.9,
        });
        return gr(cx3(1.05, 0.95, 1, 0.02, m));
      },
      halter() {
        const g = gr(),
          p = new T.CylinderGeometry(0.36, 0.36, 0.17, 40),
          b = me(new T.CylinderGeometry(0.055, 0.055, 1.5, 24), metal);
        b.rotation.z = Math.PI / 2;
        g.add(b);
        [-0.58, -0.4, 0.4, 0.58].forEach((x) => {
          const d = me(p, M("#22262f", 0.55), x);
          d.rotation.z = Math.PI / 2;
          if (Math.abs(x) > 0.5) d.scale.set(0.78, 0.85, 0.78);
          g.add(d);
        });
        return g;
      },
      ponto: () =>
        folha(0.72, 1.5, 0.18, (x, w, h) => {
          x.fillStyle = "#f3e3bd";
          x.fillRect(0, 0, w, h);
          txt(x, 46, "Cartão de ponto", 44, 90, "#7a2b22");
          x.strokeStyle = "#b98f6a";
          x.lineWidth = 2;
          for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) x.strokeRect(40 + j * 108, 130 + i * 80, 108, 80);
          ["07:58", "12:03", "13:01", "18:10", "08:14", "", "13:20"].forEach((t, i) =>
            txt(x, 32, t, 50 + (i % 4) * 108, 182 + Math.floor(i / 4) * 80, "#33415f"),
          );
        }),
      caneta() {
        const g = gr(
          me(new T.CylinderGeometry(0.05, 0.05, 1.05, 24), M("#1450d8", 0.3)),
          me(new T.ConeGeometry(0.05, 0.17, 24), metal, 0, -0.61),
          me(new T.CylinderGeometry(0.053, 0.053, 0.34, 24), M("#fff", 0.3), 0, 0.36),
          cx3(0.025, 0.36, 0.03, 0.01, metal, 0, 0.38, 0.065),
        );
        g.children[1].rotation.x = Math.PI;
        return g;
      },
      calend: () =>
        gr(
          cx3(1.12, 1.05, 0.06, 0.02, M("#fff", 0.8)),
          (() => {
            const f = folha(1.1, 1.03, 0, (x, w, h) => {
              x.fillStyle = "#fff";
              x.fillRect(0, 0, w, h);
              x.fillStyle = "#d8343f";
              x.fillRect(0, 0, w, 110);
              txt(x, 50, "Agenda", 36, 74, "#fff");
              for (let i = 0; i < 31; i++) {
                const X = 34 + (i % 7) * 66,
                  Y = 172 + Math.floor(i / 7) * 68;
                txt(x, 32, i + 1, X, Y, "#4a5672");
              }
              x.strokeStyle = "#d8343f";
              x.lineWidth = 6;
              [
                [2, 1],
                [4, 2],
                [5, 3],
              ].forEach(([a, b]) => {
                x.beginPath();
                x.ellipse(52 + a * 66, 160 + b * 68, 34, 28, 0.2, 0, 7);
                x.stroke();
              });
            });
            f.position.z = 0.032;
            return f;
          })(),
        ),
      etiqueta() {
        const s = new T.Shape();
        s.moveTo(-0.32, -0.55);
        s.lineTo(0.32, -0.55);
        s.lineTo(0.32, 0.35);
        s.lineTo(0.14, 0.55);
        s.lineTo(-0.14, 0.55);
        s.lineTo(-0.32, 0.35);
        s.closePath();
        const f = new T.Path();
        f.absarc(0, 0.38, 0.06, 0, 7, true);
        s.holes.push(f);
        return gr(
          me(
            new T.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }),
            M("#ffffff", 0.75),
          ),
          (() => {
            const p = folha(0.5, 0.5, 0, (x, w, h) => {
              x.fillStyle = "#fff";
              x.fillRect(0, 0, w, h);
              txt(x, 110, "R$", 30, 170, "#d8343f", 800);
              txt(x, 190, "?", 250, 330, "#d8343f", 800);
            });
            p.position.set(0, -0.18, 0.046);
            p.castShadow = false;
            return p;
          })(),
        );
      },
    };
    /* objeto, corda, escala, giro na bagunça, lugar no computador (x,y,z), lugar no celular */
    const O = [
      ["fone", 2, 0.98, [-0.15, -0.5, 0.22], [0.3, -0.08, 1.5], [0.05, -0.42, 0.9]],
      ["planilha", 1, 0.9, [0.25, 0.35, -0.2], [0.74, 0.36, 0.2], [0.62, -0.2, 0.1]],
      ["post1", 3, 0.92, [-0.2, 0.3, 0.16], [0.63, -0.02, 1.7], [-0.55, -0.3, 1.2]],
      ["caderno", 0, 1, [-0.35, 0.45, -0.28], [0.86, -0.12, 0.4], [0.66, -0.66, 0.4]],
      ["cupom", 4, 0.95, [0.3, -0.5, 0.4], [0.5, -0.52, 0.6], [-0.18, -0.82, 0.7]],
      ["caixa", 2, 0.85, [0.4, 0.7, 0.15], [0.76, -0.72, 0.1], [-0.72, -0.7, -0.1]],
      ["calc", 1, 0.9, [-0.3, -0.35, -0.35], [0.27, 0.55, 0.4], [0.8, -0.92, 0.8]],
      ["prancheta", 3, 0.95, [0.2, -0.4, 0.25], [0.3, -0.72, 0], [-0.8, -0.1, -0.2]],
      ["chave", 0, 0.8, [0.2, 0.5, 0.9], [0.55, 0.6, 1], [0.32, -0.12, 1]],
      ["halter", 4, 0.9, [0.4, 0.5, 0.5], [0.92, 0.62, 0.3], [0.25, -1, 0.2]],
      ["post2", 2, 0.92, [0.2, -0.4, -0.22], [0.93, -0.5, 1.2], [0.36, -0.74, 1.4]],
      ["ponto", 1, 0.85, [-0.25, 0.5, 0.3], [0.02, -0.88, 0.3], [-0.45, -0.98, 0.4]],
      ["calend", 3, 0.92, [0.2, 0.3, -0.12], [-0.02, 0.62, -0.2], [-0.35, -0.02, -0.4]],
      ["caneta", 0, 0.95, [0.3, 0.2, -1], [0.49, 0.2, 1.9], [-0.05, -0.68, 1.6]],
      ["etiqueta", 4, 0.85, [0.1, 0.6, -0.4], [-0.55, -0.9, 0.2], [0.9, -0.02, 0.3]],
      ["post3", 2, 0.92, [0.3, 0.2, 0.3], [-0.66, 0.7, 0.1], [-0.88, -0.44, 0.7]],
    ];
    const obj = O.map(([n, c, e, g, d, m], i) => {
      const o = F[n]();
      sc.add(o);
      return { o, c, e, g, d, m, u: (i + 0.5) / O.length, f: i * 1.7 };
    });
    /* anel da marca em cristal e, dentro dele, a passagem para a sala dos sistemas */
    const logo = cristal({ fundo: operaC, cena: operaC }),
      lm = logo.userData.m.material;
    lm.uniforms.tela.value.set(1 / 1.13, 1 / 1.13, 0, 0);
    sc.add(logo);
    const passa = new T.Mesh(
      new T.CircleGeometry(1.53, 96),
      new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { t: { value: sala }, r: { value: new T.Vector4() }, op: { value: 0 }, cl: { value: 0 } },
        vertexShader: "varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader:
          "uniform sampler2D t;uniform vec4 r;uniform float op,cl;varying vec2 v;uniform vec2 px;void main(){vec2 q=(vec2(gl_FragCoord.x,px.y-gl_FragCoord.y)-r.xy)/r.zw;vec3 c=q.y<0.||q.y>1.?vec3(.004,.012,.03):texture2D(t,vec2(q.x,1.-q.y)).rgb;float d=length(v);c*=1.-.55*smoothstep(.72,1.,d)*(1.-cl);c+=vec3(.16,.42,.85)*smoothstep(.80,1.,d)*.35*(1.-cl);gl_FragColor=vec4(c,op);}",
      }),
    );
    passa.material.uniforms.px = { value: new T.Vector2() };
    passa.position.z = -0.02;
    logo.add(passa);
    passa.renderOrder = 1;
    logo.userData.m.renderOrder = 2;
    /* cinco cordas: retas viram arcos do anel */
    const NU = 180,
      NV = 10,
      mc = new T.MeshStandardMaterial({
        color: "#8cccf2",
        roughness: 0.25,
        metalness: 0.3,
        emissive: "#4aa8ee",
        emissiveIntensity: 0.75,
        transparent: true,
      });
    const cordas = [0, 1, 2, 3, 4].map(() => {
      const g = new T.BufferGeometry(),
        n = (NU + 1) * (NV + 1);
      g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
      g.setAttribute("normal", new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage));
      const ix = [];
      for (let i = 0; i < NU; i++)
        for (let j = 0; j < NV; j++) {
          const a = i * (NV + 1) + j,
            b = a + NV + 1;
          ix.push(a, a + 1, b, b, a + 1, b + 1);
        }
      g.setIndex(ix);
      const m = me(g, mc);
      m.frustumCulled = false;
      sc.add(m);
      return m;
    });
    let qs = 0,
      asp = 1,
      hw = 5,
      hh = 3.15,
      vert = false;
    const P = { x: 0, y: 0, nx: 0, ny: 0 };
    let E;
    function curva(u, off) {
      const th = Math.max(1e-4, E.th),
        r = E.Lc / th,
        f = (u - 0.5) * th,
        q = r - off;
      let x = q * Math.sin(f),
        y = r - q * Math.cos(f) - 0;
      const nx = -Math.sin(f),
        ny = Math.cos(f);
      y -= E.b * E.R;
      const c = Math.cos(E.rot),
        s = Math.sin(E.rot);
      P.x = E.cx + x * c - y * s;
      P.y = E.cy + x * s + y * c;
      P.nx = nx * c - ny * s;
      P.ny = nx * s + ny * c;
    }
    function mede() {
      const w = cv.clientWidth,
        h = cv.clientHeight;
      R.setPixelRatio(nivel.densidade());
      R.setSize(w, h, false);
      asp = w / h;
      vert = asp < 0.95;
      cam.aspect = asp;
      cam.updateProjectionMatrix();
      salao();
      lm.uniforms.tela.value.set(Math.min(1, asp / IA) / 1.13, Math.min(1, IA / asp) / 1.13, 0, 0);
      hh = 10 * Math.tan((17.5 * Math.PI) / 180);
      hw = hh * asp;
    }
    ouve("resize", mede);
    mede();
    redim = mede;
    const filme = cinema(R, { brilho: 0.4, limiar: 0.72 });
    faxina.push(() => filme.fim());
    logo.visible = true;
    await R.compileAsync(sc, cam).catch(() => {});
    [opera, sala, operaC].forEach((x) => R.initTexture(x));
    const mouse = { x: 0, y: 0, a: 0, b: 0 };
    ouve(
      "pointermove",
      (e) => {
        if (e.pointerType == "mouse") {
          mouse.x = e.clientX / innerWidth - 0.5;
          mouse.y = e.clientY / innerHeight - 0.5;
        }
      },
      { passive: true },
    );
    const v3 = new T.Vector3(),
      q0 = new T.Quaternion(),
      q1 = new T.Quaternion(),
      eu = new T.Euler();
    if (sinal.aborted) return;
    render3d = (p, t) => {
      const chega = (i) => ss(0.09 + i * 0.008, 0.29 + i * 0.008, p),
        b = ss(0.56, 0.76, p),
        c = ss(0.8, 0.93, p);
      mouse.a += (mouse.x - mouse.a) * 0.06;
      mouse.b += (mouse.y - mouse.b) * 0.06;
      const L = vert ? 4.4 : hw * 1.02,
        Rn = vert ? hw * 0.66 : 1.75,
        pan = vert ? lerp(L - hw * 0.8, -(L - hw * 0.8), ss(0.3, 0.58, p)) : lerp(0.25, -0.25, ss(0.3, 0.58, p)),
        rx = vert ? 0 : hw * 0.42,
        ry = vert ? -0.75 : -0.05;
      E = {
        b,
        th: b * 6.2,
        Lc: lerp(2 * L, Rn * 6.2, b),
        R: Rn,
        rot: lerp(vert ? 0.0 : 0.035, -0.733, b),
        cx: lerp(pan, rx, b),
        cy: lerp(vert ? -0.75 : -0.72, ry, b),
      };
      const esp = lerp(vert ? 0.5 : 0.56, vert ? 0.055 : 0.1, b),
        raio = lerp(0.014, vert ? 0.014 : 0.024, ss(0.62, 0.8, p)),
        rev = ss(0.07, 0.27, p),
        vibr = (1 - ss(0.3, 0.5, p)) * rev * 0.05;
      cordas.forEach((m, s) => {
        m.visible = rev > 0.001;
        if (!m.visible) return;
        const A = m.geometry.attributes.position.array,
          N = m.geometry.attributes.normal.array,
          off = (s - 2) * esp;
        let k = 0;
        for (let i = 0; i <= NU; i++) {
          const K = 6,
            cp = raio / E.Lc,
            tt =
              i < K
                ? -cp * Math.cos(((i / K) * Math.PI) / 2) + cp
                : i > NU - K
                  ? 1 - cp + cp * Math.cos((((NU - i) / K) * Math.PI) / 2)
                  : lerp(cp, 1 - cp, (i - K) / (NU - 2 * K)),
            u = tt * rev;
          curva(u, off);
          const w = calmo ? 0 : vibr * Math.sin(u * 31.4 + s) * Math.sin(t * 9 + s * 2),
            ex = Math.sin((Math.min(1, Math.min(i, NU - i) / K) * Math.PI) / 2);
          for (let j = 0; j <= NV; j++) {
            const a = (j / NV) * Math.PI * 2,
              C = Math.cos(a),
              Z = Math.sin(a);
            N[k] = P.nx * C;
            N[k + 1] = P.ny * C;
            N[k + 2] = Z;
            A[k] = P.x + P.nx * (C * raio * ex + w);
            A[k + 1] = P.y + P.ny * (C * raio * ex + w);
            A[k + 2] = Z * raio * ex;
            k += 3;
          }
        }
        m.geometry.attributes.position.needsUpdate = m.geometry.attributes.normal.needsUpdate = true;
      });
      obj.forEach((k, i) => {
        const a = chega(i),
          z = ss(0.57 + (1 - Math.abs(k.u - 0.5) * 2) * 0.05, 0.69 + (1 - Math.abs(k.u - 0.5) * 2) * 0.05, p),
          s = vert ? k.m : k.d,
          fz = 1 - s[2] / 10,
          d = calmo ? 0 : 1 - a;
        const x0 = s[0] * hw * fz + Math.sin(t * 0.5 + k.f) * 0.05 * d,
          y0 = (vert ? s[1] * 0.8 - 0.2 : s[1]) * hh * fz + Math.cos(t * 0.62 + k.f) * 0.08 * d;
        curva(k.u, (k.c - 2) * esp);
        const ar = Math.sin(a * Math.PI);
        k.o.position.set(lerp(x0, P.x, a), lerp(y0, P.y, a) + ar * 0.35, lerp(s[2], 0.16, a) + ar * 0.7);
        k.o.visible = z < 0.995;
        const e0 = vert ? 0.58 : 0.92,
          e1 = vert ? 0.5 : 0.6 * Math.min(1, hw / 5.6);
        k.o.scale.setScalar(k.e * lerp(e0, e1, a) * (1 - z));
        q0.setFromEuler(eu.set(k.g[0] + Math.sin(t * 0.4 + k.f) * 0.06 * d, k.g[1] + Math.cos(t * 0.35 + k.f) * 0.09 * d, k.g[2]));
        q1.setFromEuler(eu.set(-0.05, 0.12, E.rot + b * 6.2 * (k.u - 0.5) + ((i % 3) - 1) * 0.05));
        k.o.quaternion.copy(q0).slerp(q1, a);
        if (ar > 0.01) k.o.rotateY(ar * (i % 2 ? 1 : -1) * 1.1);
      });
      const fundo = ss(0.6, 0.8, p),
        cz = lerp(10, 1.9, c * c * (c * 0.35 + 0.65));
      cam.position.set(lerp(mouse.a * 0.7, rx, c), lerp(-mouse.b * 0.45, ry, c), cz);
      cam.lookAt(lerp(0, rx, c), lerp(0, ry, c), lerp(0, -12, c));
      parede.position.z = p * 2.6;
      {
        const l = lerp(1.45, 1.1, ss(0.05, 0.5, p)) * lerp(1, 0.85, fundo);
        pm0.color.setRGB(l, l, l);
        for (let i = 0; i < NP; i++) {
          const f = pf[i];
          po[i * 3] = f[0] + Math.sin(t * 0.11 + f[3]) * 0.6;
          po[i * 3 + 1] = ((f[1] + t * 0.05 * (1 + (i % 3)) + 6) % 12) - 6;
          po[i * 3 + 2] = f[2] + p * 2;
        }
        pg.attributes.position.needsUpdate = true;
      }
      const o = ss(0.72, 0.785, p);
      logo.visible = p > 0.7;
      logo.position.set(rx, ry, 0);
      logo.scale.setScalar(Rn / 1.75);
      lm.uniforms.op.value = o;
      logo.userData.gira.rotation.z = -t * 0.22;
      logo.rotation.set(
        (-mouse.b * 0.35 + Math.sin(t * 0.5) * 0.07) * (1 - c),
        (mouse.a * 0.5 + Math.sin(t * 0.4) * 0.1) * (1 - c) + (1 - o) * 0.6,
        0,
      );
      if (logo.visible) {
        v3.set(rx, ry, 0).project(cam);
        const w = cv.width,
          h = cv.height,
          k = w / innerWidth,
          u = passa.material.uniforms,
          z = lerp(0.6, 1, ss(0, 1, c)),
          a = enquadra(0.5, 1),
          sx = (v3.x * 0.5 + 0.5) * innerWidth,
          sy = (0.5 - v3.y * 0.5) * alta,
          ox = lerp(sx, innerWidth / 2, ss(0.55, 1, c)),
          oy = lerp(sy, alta / 2, ss(0.55, 1, c));
        u.px.value.set(w, h);
        u.r.value.set((ox + (a.x - innerWidth / 2) * z) * k, (oy + (a.y - alta / 2) * z) * k, a.w * z * k, a.h * z * k);
        u.op.value = ss(0.745, 0.8, p);
        u.cl.value = ss(0.3, 0.8, c);
      }
      cordas.forEach((m) => {
        m.material.opacity = 1 - ss(0.77, 0.8, p);
        if (p > 0.8) m.visible = false;
      });
      if (p < 0.76 && (qs ^= 1)) R.shadowMap.needsUpdate = true;
      foco.value = 1 - ss(0.4, 0.68, p);
      R.render(sc, cam);
      /* o brilho entra com o anel: papel branco não deve brilhar */
      const vidro = ss(0.62, 0.78, p);
      if (!nivel.leve()) filme.aplica(vidro * (1 - ss(0.85, 0.93, p)));
    };
  }
  let redim = () => {};
  const nivel = ritmo({ base: () => (innerWidth < 900 ? 1.6 : 1.75), muda: () => redim() });
  const M = {};
  function medidas() {
    const y = (e) => {
      const r = $(e).getBoundingClientRect();
      return [r.top + scrollY, r.height];
    };
    [M.ini, M.hini] = y("#inicio");
    [M.sis, M.hsis] = y("#solucoes");
    [M.ct, M.hct] = y("#orcamento");
    M.casa = enquadra(0.5, 1).w;
  }
  const falas = [$(".f0"), $(".f1"), $(".f2")],
    veu = $(".veu"),
    ante = $(".ante"),
    topo = $("#topo");
  const mostra = (e, o, y) => {
    const v = o.toFixed(3);
    if (e.o === v) return;
    e.o = v;
    e.style.opacity = v;
    e.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    e.style.visibility = o < 0.01 ? "hidden" : "visible";
  };
  let p = 0,
    ant = 0,
    ini = performance.now();
  /* a travessia do portal termina em 0.94: a cena acaba ali, sem sobra de rolagem no salão vazio */
  const alvo = () => (calmo ? 0 : sat(scrollY / M.sis) * 0.94);
  function mede2() {
    cel = innerWidth < 900;
    D = Math.round(cel ? Math.min(innerWidth * 0.92, baixa * 0.5) : Math.min(baixa * 0.86 - 20, innerWidth * 0.5));
    ty = Math.max(74, Math.round((baixa - D - 290) * 0.42));
    folhaP.style.setProperty("--D", D + "px");
    folhaP.style.setProperty("--ty", ty + "px");
    larg = nomes.map((n) => n.offsetWidth);
    const w = Math.min(1400, Math.round(D * Math.min(2, devicePixelRatio)));
    if (roda.width != w) {
      roda.width = roda.height = grav.width = grav.height = w;
    }
    grava();
    traca(visto);
    medidas();
  }
  ouve("resize", mede2);
  mede2();
  ouve("load", medidas);
  document.fonts.ready.then(mede2);
  const ro = new ResizeObserver(medidas);
  ro.observe(document.body);
  faxina.push(() => ro.disconnect());
  sistema(0);
  const gira = vivos(calmo, raiz, sinal),
    fundos = [...raiz.querySelectorAll("[data-fundo]")];
  const io = new IntersectionObserver(
    (E) =>
      E.forEach((e) => {
        e.target.vis = e.isIntersecting;
      }),
    { rootMargin: "10%" },
  );
  fundos.forEach((f) => io.observe(f.parentNode));
  faxina.push(() => {
    io.disconnect();
    io2.disconnect();
  });
  const io2 = new IntersectionObserver(
    (E) =>
      E.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("viu");
          io2.unobserve(e.target);
        }
      }),
    { threshold: 0.18 },
  );
  raiz.querySelectorAll(".surge").forEach((e) => io2.observe(e));
  function quadro(n) {
    const bruto = n - ant,
      dt = Math.min(0.05, bruto / 1000 || 0.016);
    ant = n;
    const a = alvo(),
      t = (n - ini) / 1000;
    p += (a - p) * (1 - Math.exp(-dt * 9));
    if (Math.abs(a - p) < 0.00005) p = a;
    const no = !calmo ? scrollY < M.sis : scrollY < M.hini;
    /* a nitidez sobe em aparelho forte e desce sozinha se engasgar */
    if (no && raiz.dataset.pronto) nivel.quadro(bruto);
    if (!calmo) {
      mostra(falas[0], 1 - ss(0.05, 0.11, p), -p * 420);
      const f1 = ss(0.25, 0.31, p) * (1 - ss(0.53, 0.58, p)),
        f2 = ss(0.69, 0.735, p) * (1 - ss(0.795, 0.83, p));
      mostra(falas[1], f1, (1 - ss(0.25, 0.31, p)) * 30);
      mostra(falas[2], f2, (1 - ss(0.69, 0.735, p)) * 30);
      mostra(veu, 1 - ss(0.8, 0.87, p), 0);
      const chegando = ss(0.855, 0.905, p).toFixed(3);
      if (ante.tt !== chegando) ante.style.setProperty("--tt", (ante.tt = chegando));
    }
    if (no) render3d(p, t);
    pauta(dt);
    conjunto(atual);
    gira(t);
    if (!calmo)
      for (const f of fundos)
        if (f.parentNode.vis) {
          const r = f.parentNode.getBoundingClientRect(),
            k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          f.style.transform = `translate3d(0,${(-k * 9).toFixed(2)}%,0) scale(1.2)`;
        }
    topo.classList.toggle("cheio", scrollY > M.sis + M.hsis - 70);
    proximo(quadro);
  }
  cena()
    .catch((e) => {
      raiz.dataset.sem3d = 1;
      console.warn("3D indisponível", e);
    })
    .finally(() => {
      raiz.dataset.pronto = 1;
    });
  proximo(quadro);

  return () => fim.abort();
}
