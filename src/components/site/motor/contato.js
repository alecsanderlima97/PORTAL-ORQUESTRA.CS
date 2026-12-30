// Página de contato: da Terra ao universo e, pelo anel de galáxias, até o cartão digital.
// Recebe a marcação pronta do React (contato.tsx) e só anima. Devolve a função que desliga tudo ao sair da página.
import * as T from "three";
import { cinema } from "./cinema.js";
import { ritmo } from "./ritmo.js";
import { anel as cristal, descarta, vivos } from "./cristal.js";
import { musica } from "./musica.js";
export function inicia(raiz) {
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
    },
    eln = (a, b, t) => Math.exp(lerp(Math.log(a), Math.log(b), t));
  const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches,
    cel = innerWidth < 900,
    mv = cel ? "m" : "g",
    vtx = (a, b) => (innerWidth < innerHeight ? b : a),
    rd = Math.PI / 180;
  /* roteiro numa direção só: a câmera se afasta da Terra até as galáxias formarem o anel; o anel vira cristal, abre o portal e chega ao cartão.
     Medido em centésimos de tela. VIAGEM é a rolagem inteira: a altura de #viagem (contato.css) menos 100.
     Altura: 0 órbita baixa, 1 Terra inteira, 2 Lua, 3 estrelas, 4 galáxia, 5 universo */
  const VIAGEM = 416;
  const K = [
    [0, 0],
    [22, 0.12],
    [84, 1],
    [128, 2],
    [160, 3],
    [204, 4],
    [224, 4.1],
    [268, 5],
  ];
  const altura = (t) => {
    t *= VIAGEM;
    for (let i = 1; i < K.length; i++)
      if (t <= K[i][0]) {
        const [a, A] = K[i - 1],
          [b, B] = K[i];
        return lerp(A, B, (t - a) / (b - a));
      }
    return 5;
  };
  let p = calmo ? 1 : 0,
    ini = performance.now(),
    ant = ini,
    M = 1;
  const fase = (a, b) => ss(a, b, p * VIAGEM);
  /* ---------- som ---------- */
  const som = musica($("#som"), ["lux"], sinal);
  const toca = (L) => som.ligado() && som.forca(0.74 + 0.26 * ss(0.6, 4.4, L));
  /* ---------- cartão ---------- */
  const giro = $(".giro"),
    cheg = $(".chegada"),
    fr = $(".frente"),
    ve = $(".verso");
  let toque = null;
  const vira = () => {
    const v = giro.dataset.verso != "true";
    giro.classList.remove("mao");
    giro.dataset.verso = v;
    fr.inert = v;
    ve.inert = !v;
    $("#aviso").textContent = v ? "Verso do cartão" : "Frente do cartão";
  };
  $("#virar").onclick = vira;
  giro.addEventListener("pointerdown", (e) => {
    if (e.isPrimary) toque = { x: e.clientX, y: e.clientY };
  });
  giro.addEventListener("pointercancel", () => (toque = null));
  giro.addEventListener("pointerup", (e) => {
    if (!toque) return;
    const dx = e.clientX - toque.x,
      dy = e.clientY - toque.y;
    toque = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5) vira();
  });
  if (!calmo) {
    giro.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType != "mouse") return;
        const r = giro.getBoundingClientRect(),
          x = (e.clientX - r.left) / r.width - 0.5,
          y = (e.clientY - r.top) / r.height - 0.5,
          s = giro.style;
        giro.classList.add("mao");
        s.setProperty("--ry", (x * 16).toFixed(1) + "deg");
        s.setProperty("--rx", (-y * 11).toFixed(1) + "deg");
        s.setProperty("--lx", (50 + x * 110).toFixed(0) + "%");
        s.setProperty("--ly", (20 + y * 90).toFixed(0) + "%");
      },
      { passive: true },
    );
    giro.addEventListener("pointerleave", () => {
      giro.classList.remove("mao");
      ["--rx", "--ry", "--lx", "--ly"].forEach((k) => giro.style.removeProperty(k));
    });
  }
  function aoCartao(e) {
    e?.preventDefault();
    if (!calmo) {
      scrollTo({ top: M, behavior: "instant" });
      p = 1;
      textos();
    }
    cheg.focus({ preventScroll: true });
  }
  /* ---------- legendas ---------- */
  const leg = [0, 1, 2, 3, 4, 5].map((i) => $(".l" + i)),
    J = [
      [-2, -1, 12, 24],
      [26, 34, 66, 76],
      [108, 116, 142, 152],
      [190, 200, 226, 235],
      [258, 266, 300, 309],
      [324, 334, 352, 361],
    ],
    ir = $(".ir");
  const mostra = (e, o, y) => {
    const v = o.toFixed(3);
    if (e.o === v) return;
    e.o = v;
    e.style.opacity = v;
    e.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
    e.style.visibility = o < 0.01 ? "hidden" : "visible";
  };
  function textos() {
    if (!calmo)
      leg.forEach((l, i) => {
        const [a, b, c, d] = J[i],
          e = fase(a, b),
          s = fase(c, d);
        mostra(l, e * (1 - s), (1 - e) * 26 - s * 26);
      });
    const k = fase(368, 400),
      o = fase(368, 379),
      v = k.toFixed(4);
    if (cheg.v !== v) {
      cheg.v = v;
      cheg.style.opacity = o;
      cheg.style.visibility = o < 0.01 ? "hidden" : "visible";
      cheg.style.transform = k > 0.999 ? "none" : `scale(${eln(0.12, 1, k).toFixed(4)})`;
    }
    ir.classList.toggle("fora", p * VIAGEM > 366);
  }
  raiz.querySelectorAll('a[href="#cartao"]').forEach((a) => (a.onclick = aoCartao));
  /* ---------- céu ---------- */
  let render = () => {},
    redim = () => {};
  const nivel = ritmo({ base: () => (cel ? 1.7 : 1.75), muda: () => redim() });
  async function ceu() {
    const cv = $("#ceu"),
      R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: "high-performance" });
    faxina.push(() => R.dispose());
    R.outputColorSpace = T.LinearSRGBColorSpace;
    R.setClearColor("#000205");
    const sc = new T.Scene(),
      cam = new T.PerspectiveCamera(40, 1, 0.02, 60),
      TL = new T.TextureLoader(),
      tex = async (u, an = 4, f) => {
        const t = await TL.loadAsync(u);
        if (f) t.format = f;
        t.colorSpace = T.NoColorSpace;
        t.anisotropy = an;
        t.wrapS = T.RepeatWrapping;
        return t;
      };
    const tx = await Promise.all([
        tex(`/site/ceu/dia-${mv}.webp`, 8),
        tex("/site/ceu/noite-g.webp", 8, T.RedFormat),
        tex(`/site/ceu/nuvens-${mv}.webp`, 8, T.RedFormat),
        tex("/site/ceu/lua-v2.webp", 8),
        tex("/site/ceu/galaxia.webp"),
        tex("/site/ceu/atlas.webp"),
        tex(`/site/ceu/fundo-${mv}.webp`),
        tex("/site/salao.webp"),
      ]),
      [dia, noite, nuv, lua, gal, atl, fun, hall] = tx,
      est = await fetch("/site/ceu/estrelas.json").then((r) => r.json());
    if (sinal.aborted) return;
    faxina.push(() => descarta(R, sc, cv));
    hall.wrapS = hall.wrapT = T.MirroredRepeatWrapping;
    const U = { sol: { value: new T.Vector3(0, 0, 1) }, px: { value: new T.Vector2(1, 1) } },
      VS =
        "varying vec3 vN,vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}";
    const mat = (o) => new T.ShaderMaterial(o),
      ad = { transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending };
    /* Terra: dia, luzes da noite, nuvens com sombra, brilho do mar, crepúsculo e borda azul */
    const terra = new T.Mesh(
      new T.SphereGeometry(1, cel ? 96 : 160, cel ? 64 : 100),
      mat({
        transparent: true,
        uniforms: {
          ...U,
          dia: { value: dia },
          noite: { value: noite },
          nuv: { value: nuv },
          vn: { value: 0 },
          tn: { value: new T.Vector2(noite.image.width, noite.image.height) },
        },
        vertexShader: VS,
        fragmentShader: `uniform sampler2D dia,noite,nuv;uniform vec3 sol;uniform vec2 tn;uniform float vn;varying vec3 vN,vW;varying vec2 vU;
float cubo(vec2 u){u=u*tn-.5;vec2 f=fract(u);u-=f;vec2 g=1.-f,w0=g*g*g/6.,w1=(4.-6.*f*f+3.*f*f*f)/6.,w3=f*f*f/6.,w2=1.-w0-w1-w3,a=w0+w1,b=w2+w3,p=u-.5+w1/a,q=u+1.5+w3/b;return (texture2D(noite,vec2(p.x,p.y)/tn).r*a.x+texture2D(noite,vec2(q.x,p.y)/tn).r*b.x)*a.y+(texture2D(noite,vec2(p.x,q.y)/tn).r*a.x+texture2D(noite,vec2(q.x,q.y)/tn).r*b.x)*b.y;}
void main(){vec3 N=normalize(vN),V=normalize(-vW);float l=dot(N,sol),nv=max(dot(N,V),0.);vec3 d=pow(texture2D(dia,vU,-.5).rgb,vec3(2.2));float mar=smoothstep(.0,.05,d.b-d.r*1.05);d=mix(d*1.15,d*.75+vec3(.0,.006,.022),mar);
vec2 cu=vU+vec2(vn,0.);float cb=texture2D(nuv,cu).r,cf=texture2D(nuv,cu*vec2(9.,7.)+.37).r*.6+texture2D(nuv,cu*vec2(23.,17.)+.11).r*.4,c=smoothstep(.12,.95,cb+(cf-.32)*.42*smoothstep(.04,.4,cb)*(1.-cb*.5)),sb=smoothstep(.15,.95,texture2D(nuv,cu+vec2(.0012,.0009)).r),luz=pow(clamp(l*1.08+.06,0.,1.),.85);vec3 k=d*luz*2.1*(1.-sb*.35),H=normalize(sol+V);float nh=max(dot(N,H),0.);k+=mar*(1.-c)*vec3(1.,.93,.8)*(pow(nh,90.)*.9+pow(nh,14.)*.07)*smoothstep(0.,.2,l);
k=mix(k,vec3(.93,.96,1.)*luz*1.35,c*.88);float cr=(l-.035)/.085;k+=vec3(.9,.32,.09)*exp(-cr*cr)*.10*(.4+c);
float cd=cubo(vU);vec3 n=mix(vec3(1.,.55,.20),vec3(1.,.86,.62),smoothstep(.1,.7,cd))*pow(cd,1.35)*3.6,ds=pow(texture2D(dia,vU,3.).rgb,vec3(2.2));float ng=1.-smoothstep(-.16,.06,l);k+=n*ng*(1.-c*.72)+vec3(.010,.018,.034)*ng*(.35+c*1.1+ds*3.);
k+=vec3(.16,.42,1.)*pow(1.-nv,2.6)*smoothstep(-.22,.55,l)*1.05;k=1.-exp(-k*1.35);gl_FragColor=vec4(pow(k,vec3(1./2.2)),1.);}`,
      }),
    );
    terra.renderOrder = 5;
    sc.add(terra);
    const ar = new T.Mesh(
      new T.SphereGeometry(1.16, 96, 64),
      mat({
        ...ad,
        side: T.BackSide,
        uniforms: { ...U, c: { value: new T.Vector3() }, gl: { value: 0.2 } },
        vertexShader: VS,
        fragmentShader: `uniform vec3 sol,c;uniform float gl;varying vec3 vN,vW;varying vec2 vU;void main(){vec3 D=normalize(vW),q=D*dot(c,D)-c;float b=length(q),h=b-1.;vec3 n=q/b;float l=dot(n,sol),f=dot(D,sol),a=h<0.?(1.+gl)*exp(h/.006):exp(-h/.013)+exp(-h/.045)*gl,d=smoothstep(-.34,.35,l+.30*max(f,0.));vec3 k=mix(vec3(1.,.38,.12),vec3(.22,.52,1.),smoothstep(-.05,.35,l+.12*f+h*3.));k=mix(k,vec3(.75,.9,1.),exp(-max(h,0.)/.006)*.6);k*=a*d*1.5*smoothstep(.16,.10,h);gl_FragColor=vec4(pow(1.-exp(-k*1.4),vec3(1./2.2)),1.);}`,
      }),
    );
    ar.renderOrder = 6;
    sc.add(ar);
    const mLua = new T.Mesh(
      new T.SphereGeometry(0.27, 96, 64),
      mat({
        transparent: true,
        uniforms: { ...U, t: { value: lua } },
        vertexShader:
          "varying vec3 vN,vE;varying vec2 vU;void main(){vU=uv;vN=normalize(mat3(modelMatrix)*normal);vE=mat3(modelMatrix)*vec3(normal.z,0.,-normal.x);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        /* relevo: a variação de luz da foto inclina a superfície; as crateras ganham sombra perto do terminador */
        fragmentShader: `uniform sampler2D t;uniform vec3 sol;varying vec3 vN,vE;varying vec2 vU;
float al(vec2 u){return dot(texture2D(t,u).rgb,vec3(.3,.6,.1))*.6+dot(texture2D(t,u,1.5).rgb,vec3(.3,.6,.1))*.4;}
void main(){vec3 N=normalize(vN),E=normalize(vE),O=cross(N,E);vec2 e=vec2(1./2048.,1./1024.);float h=al(vU);
vec2 g=vec2(al(vU+vec2(e.x,0.))-al(vU-vec2(e.x,0.)),al(vU+vec2(0.,e.y))-al(vU-vec2(0.,e.y)));
float l0=dot(N,sol);vec3 n=normalize(N-(E*g.x+O*g.y)*2.6);float l=max(dot(n,sol),0.)*smoothstep(-.05,.10,l0);
vec3 a=pow(texture2D(t,vU,-.4).rgb,vec3(2.2));vec3 k=a*pow(l,.8)*2.5+a*vec3(.0022,.0032,.005);
gl_FragColor=vec4(pow(1.-exp(-k*1.5),vec3(1./2.2)),1.);}`,
      }),
    );
    mLua.renderOrder = 7;
    sc.add(mLua);
    /* camadas em coordenada de tela */
    const tela = (fs, u, o = {}) => {
      const m = new T.Mesh(
        new T.PlaneGeometry(2, 2),
        mat({
          depthTest: false,
          depthWrite: false,
          transparent: true,
          uniforms: { ...U, ...u },
          vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}",
          fragmentShader: fs,
          ...o,
        }),
      );
      m.frustumCulled = false;
      sc.add(m);
      return m;
    };
    const astro = tela(
      "uniform vec2 px,o;uniform float r,f;varying vec2 v;void main(){vec2 q=(v-o)*vec2(px.x/px.y,1.);float d=length(q)/r;float k=exp(-d*d*5.)*3.+.07/(d*d*1.6+.12)+exp(-d*1.1)*.18;float a=atan(q.y,q.x);k+=pow(abs(cos(a*2.)),60.)*exp(-d*.75)*.10+pow(abs(cos(a*3.+.5)),30.)*exp(-d*1.3)*.05;vec3 c=mix(vec3(1.,.72,.42),vec3(1.,.97,.92),exp(-d*.6))*k*f;gl_FragColor=vec4(1.-exp(-c),1.);}",
      { o: { value: new T.Vector2() }, r: { value: 0.1 }, f: { value: 1 } },
      ad,
    );
    astro.renderOrder = 2;
    const fundo = tela(
      "uniform sampler2D t;uniform vec2 px;uniform float o,z,g,ra,rg,ro;varying vec2 v;float vao(float a,float b,float w){return smoothstep(w*.55,w*1.25,abs(mod(a-b+180.,360.)-180.));}void main(){vec2 q=(v-.5)*vec2(px.x/px.y,1.);float rr=length(q)/ra-1.,an=degrees(atan(q.y,q.x)-rg);float lz=(exp(-rr*rr/.0035)*.6+exp(-rr*rr/.022)*.28)*vao(an,48.,6.)*vao(an,196.75,2.7)*vao(an,208.25,2.7)*vao(an,219.75,2.7);float A=1.1547,e=max(1.,px.x/px.y/A);q=mat2(cos(g),-sin(g),sin(g),cos(g))*q/(e*z*1.32);gl_FragColor=vec4(texture2D(t,q*vec2(1./A,1.)+.5).rgb*o+lz*ro*vec3(.06,.17,.34),1.);}",
      { t: { value: fun }, o: { value: 0 }, z: { value: 1 }, g: { value: 0 }, ra: { value: 1 }, rg: { value: 0 }, ro: { value: 0 } },
      ad,
    );
    fundo.renderOrder = 0;
    /* estrelas: volume infinito que passa pela câmera */
    let sd = 5;
    const rn = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
      cor = () => {
        const x = rn();
        return x < 0.12 ? [1, 0.72, 0.5] : x < 0.3 ? [1, 0.88, 0.72] : x < 0.62 ? [1, 0.97, 0.93] : [0.72, 0.84, 1];
      };
    const pts = (g, o, u, vs, fs, r, C = T.Points) => {
        const m = new C(g, mat({ ...ad, uniforms: u, vertexShader: vs, fragmentShader: fs }));
        m.frustumCulled = false;
        m.renderOrder = r;
        return m;
      },
      geo = (o) => {
        const g = new T.BufferGeometry();
        for (const k in o) g.setAttribute(k, o[k]);
        return g;
      },
      F = (a, n) => new T.Float32BufferAttribute(a, n);
    const NE = cel ? 2600 : 6000,
      eP = [],
      eC = [];
    for (let i = 0; i < NE; i++) {
      eP.push((rn() * 2 - 1) * 7, (rn() * 2 - 1) * 7, rn());
      eC.push(...cor(), Math.pow(rn(), 7));
    }
    const uE = { T: { value: 0 }, o: { value: 1 }, e: { value: 1 } },
      estr = pts(
        geo({ position: F(eP, 3), c: F(eC, 4) }),
        0,
        uE,
        "attribute vec4 c;uniform float T,o,e;varying vec4 k;void main(){float z=fract(position.z+T)*9.+.25;gl_Position=projectionMatrix*vec4(position.xy,-z,1.);gl_Position.z=0.;float f=smoothstep(9.25,6.5,z)*smoothstep(.25,.9,z);gl_PointSize=clamp((1.1+c.a*5.5)*e*(.55+2.2/z),1.,16.*e);k=vec4(c.rgb,(c.a*2.6+.22)*f*o);}",
        "varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k.rgb*(exp(-d*d*5.)+.12*max(0.,1.-d))*k.a*1.5,1.);}",
        1,
      );
    sc.add(estr);
    const NR = cel ? 260 : 620,
      rP = [],
      rA = [];
    for (let i = 0; i < NR; i++) {
      const x = (rn() * 2 - 1) * 6,
        y = (rn() * 2 - 1) * 6,
        z = rn(),
        c = cor();
      for (const a of [0, 1]) {
        rP.push(x, y, z);
        rA.push(a, ...c);
      }
    }
    const uR = { T: { value: 0 }, s: { value: 0 } },
      rast = pts(
        geo({ position: F(rP, 3), a: F(rA, 4) }),
        0,
        uR,
        "attribute vec4 a;uniform float T,s;varying vec4 k;void main(){float z=fract(position.z+T)*9.+.3,f=smoothstep(9.3,6.,z)*smoothstep(.3,1.2,z);gl_Position=projectionMatrix*vec4(position.xy,-(z+a.x*s*2.4),1.);gl_Position.z=0.;k=vec4(a.yzw,f*(1.-a.x)*min(1.,s*1.6));}",
        "varying vec4 k;void main(){gl_FragColor=vec4(k.rgb*k.a*.8,1.);}",
        1,
        T.LineSegments,
      );
    sc.add(rast);
    /* galáxia: foto real no plano e estrelas sorteadas pela luz da própria foto, com espessura */
    const via = new T.Group(),
      disco = new T.Mesh(
        new T.PlaneGeometry(2, 2),
        mat({
          ...ad,
          side: T.DoubleSide,
          uniforms: { t: { value: gal }, o: { value: 0 } },
          vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragmentShader:
            "uniform sampler2D t;uniform float o;varying vec2 v;void main(){vec3 k=texture2D(t,v).rgb;float n=length(v-.5);k+=vec3(1.,.82,.55)*exp(-n*n*900.)*.5;gl_FragColor=vec4(k*o,1.);}",
        }),
      );
    const NG = cel ? 7000 : 16000,
      gP = [],
      gC = [];
    for (let i = 0; i < NG; i++) {
      const E = est[i],
        x = E[0] / 1000,
        y = E[1] / 1000,
        r = Math.hypot(x, y);
      gP.push(x, y, (rn() + rn() + rn() - 1.5) * (0.035 + 0.1 * Math.exp(-r * r * 30)));
      for (let j = 0; j < 3; j++) gC.push(E[2 + j] / 255);
    }
    const uG = { o: { value: 0 }, e: { value: 1 } },
      sois = pts(
        geo({ position: F(gP, 3), c: F(gC, 3) }),
        0,
        uG,
        "attribute vec3 c;uniform float o,e;varying vec4 k;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;float z=-m.z,g=fract(sin(dot(position.xy,vec2(12.9,78.2)))*4375.5);gl_PointSize=clamp((.8+3.*g*g*g*g)*e*(.6+1.9/max(z,.2)),1.,9.*e);k=vec4(c,o*(.35+.8*g)*smoothstep(.1,.6,z)*smoothstep(40.,16.,z));}",
        "varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(k.rgb*exp(-d*d*4.)*k.a,1.);}",
        3,
      );
    disco.frustumCulled = false;
    disco.renderOrder = 3;
    via.add(disco, sois);
    sc.add(via);
    /* universo: galáxias do Hubble que, de longe, formam o anel com o corte e os três riscos */
    const NU = cel ? 2600 : 5600,
      ARC = [
        [54, 194],
        [199.5, 205.5],
        [211, 217],
        [222.5, 402],
      ],
      uP = [],
      uA = [],
      frio = [7, 10, 13, 15, 18, 20, 21, 23, 24, 33, 37, 40, 41, 42, 43, 44, 45, 47, 48, 49, 51, 52, 53, 55, 57, 58, 60];
    for (let i = 0; i < NU; i++) {
      const an = i < NU * 0.8;
      let x, y, z;
      if (an) {
        let a;
        do {
          a = 54 + rn() * 348;
        } while (!ARC.some(([q, w]) => a > q && a < w));
        const r = 1 + (rn() + rn() + rn() - 1.5) * 0.1;
        x = r * Math.cos(a * rd);
        y = r * Math.sin(a * rd);
        z = (rn() + rn() - 1) * 0.06;
      } else {
        x = (rn() * 2 - 1) * 4.2;
        y = (rn() * 2 - 1) * 2.6;
        z = (rn() * 2 - 1) * 1.9;
      }
      uP.push(x, y, z);
      const g = rn();
      uA.push(
        an ? frio[Math.floor(rn() * frio.length)] : Math.floor(rn() * 64),
        rn() * 6.28,
        an ? 0.013 + 0.05 * g * g * g * g : 0.02 + 0.085 * g * g * g * g,
        an ? 1 : 0,
      );
    }
    const uU = {
        px: U.px,
        t: { value: atl },
        S: { value: 1 },
        w: { value: 1 },
        R: { value: 1 },
        g: { value: 0 },
        o: { value: 0 },
        g0: { value: new T.Vector3() },
      },
      univ = pts(
        geo({ position: F(uP, 3), a: F(uA, 4) }),
        0,
        uU,
        `attribute vec4 a;uniform float S,w,R,g,o;uniform vec2 px;uniform vec3 g0;varying vec4 k;varying vec2 cs;void main(){vec3 q=position;float c=cos(g*a.w),s=sin(g*a.w);q.xy=mat2(c,s,-s,c)*q.xy;q*=mix(1.,R,a.w);vec3 P=(q-g0)*S+g0*w;P.z-=3.;gl_Position=projectionMatrix*vec4(P,1.);float d=-P.z;if(d>.01)gl_Position.z=0.;float z=a.z*S*px.y*1.37/max(d,.05),m=px.y*.16;gl_PointSize=clamp(z,1.6,m);float f=smoothstep(.15,1.,d)*(1.-smoothstep(m,m*2.6,z))*smoothstep(60.,14.,d);k=vec4(a.x,a.y,a.w,f*o*min(1.,.45+z/12.));cs=vec2(cos(a.y),sin(a.y));}`,
        "uniform sampler2D t;varying vec4 k;varying vec2 cs;void main(){if(k.w<.004)discard;vec2 q=gl_PointCoord-.5;q=mat2(cs.x,cs.y,-cs.y,cs.x)*q;if(max(abs(q.x),abs(q.y))>.48)discard;q+=.5;float i=floor(k.x+.5);vec2 u=(vec2(mod(i,8.),floor(i/8.))+q)/8.;vec3 c=texture2D(t,vec2(u.x,1.-u.y)).rgb;float l=max(c.r,max(c.g,c.b));c=mix(c,l*vec3(.45,.74,1.08),k.z*.4);gl_FragColor=vec4(c*k.w*mix(1.,.92,k.z),1.);}",
        2,
      );
    sc.add(univ);
    /* portal de cristal e o salão do outro lado */
    const passa = tela(
      "uniform sampler2D t;uniform vec2 px,o,m;uniform float r,z,a;varying vec2 v;void main(){float A=px.x/px.y,d=length((v-o)*vec2(A,1.))/r;if(d>1.)discard;vec2 u=(v-mix(o,vec2(.5),z))/mix(.62,1.,z)*vec2(A,1.);u=u/(vec2(1.777,1.)*max(1.,A/1.777)*1.06)+.5+m;vec3 k=texture2D(t,clamp(u,.001,.999)).rgb*1.12;float b=smoothstep(.75,1.,d)*(1.-z);k=k*(1.-.5*b)+vec3(.16,.42,.85)*b*.45;gl_FragColor=vec4(k,a*smoothstep(1.,.985,d));}",
      {
        t: { value: hall },
        o: { value: new T.Vector2(0.5, 0.5) },
        m: { value: new T.Vector2() },
        r: { value: 0.1 },
        z: { value: 0 },
        a: { value: 0 },
      },
    );
    passa.renderOrder = 8;
    const el = cristal({ luz: 1.15, cena: hall }),
      halo = cristal({ luz: 0.95, cena: hall });
    for (const x of [el, halo]) {
      x.userData.m.renderOrder = 9;
      x.userData.m.frustumCulled = false;
      sc.add(x);
    }
    const opE = el.userData.m.material.uniforms.op,
      opH = halo.userData.m.material.uniforms.op;
    let asp = 1,
      hh = 1,
      hw = 1;
    function mede() {
      const w = cv.clientWidth,
        h = cv.clientHeight,
        d = nivel.densidade();
      R.setPixelRatio(d);
      R.setSize(w, h, false);
      asp = w / h;
      cam.aspect = asp;
      cam.updateProjectionMatrix();
      hh = 3 * Math.tan(20 * rd);
      hw = hh * asp;
      U.px.value.set(cv.width, cv.height);
      uE.e.value = uG.e.value = d;
    }
    ouve("resize", mede);
    mede();
    redim = mede;
    const filme = cinema(R, { brilho: 0.24, limiar: 0.74 });
    faxina.push(() => filme.fim());
    await R.compileAsync(sc, cam).catch(() => {});
    tx.forEach((t) => R.initTexture(t));
    const k = { x: 0, y: 0, a: 0, b: 0 };
    if (!calmo)
      ouve(
        "pointermove",
        (e) => {
          if (e.pointerType == "mouse") {
            k.x = e.clientX / innerWidth - 0.5;
            k.y = e.clientY / innerHeight - 0.5;
          }
        },
        { passive: true },
      );
    const m0 = new T.Matrix4(),
      m1 = new T.Matrix4(),
      e = new T.Vector3(),
      n = new T.Vector3(),
      r = new T.Vector3(),
      s1 = new T.Vector3(),
      s2 = new T.Vector3(0.93, 0.28, 0.12).normalize(),
      q3 = new T.Vector3();
    /* gira o globo para que (lat,lon) fique na elevação E, com o norte para cima */
    function aponta(lat, lon, E, o) {
      const a = lat * rd,
        b = lon * rd;
      r.set(Math.cos(a) * Math.cos(b), Math.sin(a), -Math.cos(a) * Math.sin(b));
      e.set(-Math.sin(b), 0, -Math.cos(b));
      n.crossVectors(r, e);
      m0.makeBasis(e, n, r).transpose();
      r.set(0, Math.sin(E), Math.cos(E));
      n.set(0, Math.cos(E), -Math.sin(E));
      e.crossVectors(n, r);
      m1.makeBasis(e, n, r).multiply(m0);
      o.quaternion.setFromRotationMatrix(m1);
    }
    const lente = (a, b) => {
      cam.near = a;
      cam.far = b;
      cam.updateProjectionMatrix();
    };
    let ultL = altura(p),
      vel = 0,
      corte = 0;
    if (sinal.aborted) return;
    render = (t, dt) => {
      const L = altura(p);
      k.a += (k.x - k.a) * 0.05;
      k.b += (k.y - k.b) * 0.05;
      const dL = (L - ultL) / Math.max(dt, 0.004);
      ultL = L;
      vel += (Math.min(1, Math.abs(dL) / 2.2) - vel) * 0.12;
      const porta = fase(302, 336),
        entra = fase(342, 392),
        dentro = entra > 0.995;
      s1.set(vtx(0.17, 0.05), 0.062, -1).normalize();
      /* Terra */
      const d = L < 1 ? eln(1.42, 4.9, ss(0, 1, L) * 0.35 + L * 0.65) : L < 2 ? eln(4.9, 60, L - 1) : eln(60, 5200, Math.min(1, L - 2)),
        vt = !dentro && L < 2.95;
      terra.visible = ar.visible = vt;
      if (vt) {
        const q = 1 - ss(0, 0.95, L),
          El = -41.5 * q * rd;
        terra.position.set(-k.a * 0.1 * q, Math.sin(El) * d, -Math.cos(El) * d);
        ar.position.copy(terra.position);
        ar.material.uniforms.c.value.copy(terra.position);
        ar.material.uniforms.gl.value = lerp(0.07, 0.2, q);
        aponta(lerp(-8, -15, q), lerp(-62, -49, q) - t * 0.35 * q, lerp(3, 64, q) * rd, terra);
        terra.material.uniforms.vn.value = t * 0.00012;
        lente(Math.max(0.02, (d - 1.25) * 0.5), d + 4);
        U.sol.value
          .copy(s1)
          .lerp(s2, ss(0.15, 1.1, L))
          .normalize();
      } else lente(0.02, 60);
      /* Lua: a câmera passa ao lado dela no caminho */
      mLua.visible = vt && d > 19.6 && L < 2.6;
      if (mLua.visible) {
        mLua.position.set(vtx(-1.15, -0.62), 0.42, -(d - 19));
        mLua.rotation.set(0.1, -1.1 + t * 0.01, 0);
        lente(0.1, d + 4);
      }
      /* Sol: nasce atrás da Terra e, de longe, vira uma estrela entre as outras */
      {
        const u = astro.material.uniforms,
          nas = 1 - ss(0.05, 0.5, L),
          lon = ss(1.25, 2.1, L) * (1 - ss(3.1, 3.7, L));
        astro.visible = !dentro && (nas > 0.01 || lon > 0.01);
        if (astro.visible) {
          if (nas > 0.01) {
            const g = Math.tan(20 * rd) * 2;
            u.o.value.set(0.5 + s1.x / -s1.z / g / asp, 0.5 + s1.y / -s1.z / g);
            u.r.value = 0.055;
            u.f.value = nas * 0.85;
          } else {
            const c = ss(2.1, 2.75, L);
            u.o.value.set(lerp(1.02, 0.5, c), lerp(0.66, 0.5, c));
            u.r.value = lerp(0.1, 0.012, ss(1.6, 2.9, L));
            u.f.value = lon * 0.95;
          }
        }
      }
      /* estrelas */
      uE.T.value = uR.T.value = L < 1 ? L * 0.03 : L < 2 ? 0.03 + (L - 1) * 0.12 : 0.15 + (L - 2) * 1.15;
      uE.o.value = lerp(0.55, 1, ss(0.4, 1.6, L)) * (1 - ss(3.35, 4.05, L));
      estr.visible = !dentro && uE.o.value > 0.01;
      uR.s.value = vel * ss(1.7, 2.3, L) * (1 - ss(3.5, 4, L));
      rast.visible = !dentro && uR.s.value > 0.02;
      /* galáxia e universo */
      const og = ss(3.02, 3.6, L),
        s = L < 4 ? eln(34, 1.42, ss(3, 4, L) * 0.4 + sat(L - 3) * 0.6) : eln(1.42, 0.036, L - 4),
        Rr = Math.min(0.86 * hh, 0.86 * hw),
        /* o anel de galáxias e o de cristal têm o mesmo raio: encolhem juntos enquanto o portal se forma e crescem juntos na travessia */
        rr = lerp(lerp(Rr, Math.min(0.5 * hh, 0.62 * hw), porta), 4.6, entra ** 3),
        junto = rr / Rr,
        gx = uU.g0.value,
        gi = t * 0.022;
      uU.R.value = Rr;
      uU.g.value = gi;
      gx.set(Math.cos(128 * rd + gi) * Rr, Math.sin(128 * rd + gi) * Rr, 0);
      via.visible = !dentro && og > 0.005;
      if (via.visible) {
        const c = 1 - ss(3, 3.95, L),
          f = ss(4, 5, L),
          S = s * junto * Math.min(1, lerp(1, hw * 1.25, ss(3.4, 4, L)));
        via.rotation.set(lerp(-1.22, -1.02, ss(3, 4, L)), 0, 0.35);
        via.scale.setScalar(S);
        q3.set(-0.4, 0.2, 0)
          .multiplyScalar(S * c)
          .applyEuler(via.rotation);
        via.position.set(q3.x + gx.x * f * junto + k.a * 0.1, q3.y + gx.y * f * junto - k.b * 0.1 + hh * 0.17 * (1 - c) * (1 - f), -3 + q3.z);
        disco.rotation.z = sois.rotation.z = (1 - c) * t * 0.02;
        disco.material.uniforms.o.value = ss(3.45, 3.95, L) ** 1.6 * 1.1 * (1 - ss(4.6, 5, L) * 0.75);
        uG.o.value = og * lerp(1.7, 0.7, ss(3.4, 4, L)) * (1 - ss(4.05, 4.45, L));
      }
      const ou = ss(4.02, 4.5, L);
      univ.visible = fundo.visible = !dentro && ou > 0.005;
      if (univ.visible) {
        uU.S.value = eln(39.4, 1, L - 4) * junto;
        uU.w.value = ss(4, 5, L) * junto;
        uU.o.value = ou;
        const u = fundo.material.uniforms;
        u.o.value = ss(4.15, 4.9, L) * 0.62;
        u.z.value = lerp(2.6, 1, ss(4, 5, L)) * (1 + Math.sin(t * 0.05) * 0.02) * lerp(1, 1.7, entra);
        u.g.value = Math.sin(t * 0.01) * 0.12;
        u.ra.value = (rr / hh) * 0.5;
        u.rg.value = gi;
        u.ro.value = ss(4.7, 5, L);
      }
      /* portal */
      el.visible = porta > 0.002 && entra < 0.985;
      const zz = 3 - entra * 0.5;
      /* o corte da marca nasce alinhado ao das galáxias e só então o cristal começa a girar */
      corte = porta < 0.002 ? gi : corte + dt * lerp(0.022, -0.4, porta);
      if (el.visible) {
        el.position.set(0, 0, -zz);
        el.scale.setScalar(rr / 1.75);
        opE.value = ss(0, 0.6, porta);
        el.userData.gira.rotation.z = corte;
        el.rotation.set(Math.sin(t * 0.5) * 0.08 * porta * (1 - entra), Math.sin(t * 0.4) * 0.1 * porta * (1 - entra), 0);
      }
      const pu = passa.material.uniforms;
      passa.visible = porta > 0.25;
      if (passa.visible) {
        pu.r.value = dentro ? 9 : ((rr * 0.872) / zz / Math.tan(20 * rd)) * 0.5;
        pu.z.value = ss(0.2, 1, entra);
        pu.a.value = ss(0.3, 0.75, porta);
        pu.m.value.set(k.a * 0.012, -k.b * 0.01);
      }
      /* anel de cristal atrás do cartão */
      const ha = fase(390, 411);
      halo.visible = ha > 0.005;
      if (halo.visible) {
        halo.position.set(-k.a * 0.12, hh * 0.03 + k.b * 0.08, -3);
        halo.scale.setScalar(((asp < 1 ? hh * 0.6 : hh * 0.8) / 1.75) * lerp(0.86, 1, ha));
        opH.value = ha * 0.96;
        halo.userData.gira.rotation.z = -t * 0.25;
        halo.rotation.set(-0.12 + Math.sin(t * 0.37) * 0.12, Math.sin(t * 0.29) * 0.22, 0);
      }
      R.render(sc, cam);
      if (!nivel.leve()) filme.aplica(1 - fase(366, 402));
    };
  }
  /* ---------- laço ---------- */
  const v = $("#viagem"),
    mede2 = () => (M = Math.max(1, v.offsetHeight - innerHeight));
  ouve("resize", mede2);
  ouve("load", mede2);
  mede2();
  const gira = vivos(calmo, raiz, sinal);
  let parado = 0;
  function quadro(n) {
    const bruto = n - ant,
      dt = Math.min(0.05, Math.max(0.001, bruto / 1000)),
      t = (n - ini) / 1000;
    ant = n;
    const a = calmo ? 1 : sat(scrollY / M);
    /* a rolagem é curta: num gesto rápido a cena ainda leva um instante, para os efeitos aparecerem inteiros */
    const s = Math.min(0.14, Math.max(0.001, bruto / 1000)),
      teto = s * 0.5;
    p += Math.max(-teto, Math.min(teto, (a - p) * (1 - Math.exp(-s * 7))));
    if (Math.abs(a - p) < 0.00004) p = a;
    const na = scrollY < M + innerHeight;
    if (na && !calmo && raiz.dataset.pronto) nivel.quadro(bruto);
    textos();
    if (na && !parado) {
      render(calmo ? 2 : t, dt);
      if (calmo && raiz.dataset.pronto) parado = 1;
    }
    toca(altura(p));
    gira(t);
    proximo(quadro);
  }
  if (calmo) ouve("resize", () => (parado = 0));
  if (location.hash == "#cartao") requestAnimationFrame(() => aoCartao());
  ceu()
    .catch((e) => console.warn("céu indisponível", e))
    .finally(() => {
      raiz.dataset.pronto = 1;
    });
  proximo(quadro);

  return () => fim.abort();
}
