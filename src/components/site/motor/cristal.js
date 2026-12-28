// Anel da marca em cristal: faixa lapidada com um corte e tres riscos. O brilho vem de um tracado de luz dentro do proprio vidro.
import * as T from "three";
const g2 = Math.PI / 180;
export const SEC = [
  [-0.25, 0.035],
  [-0.135, 0.15],
  [0.135, 0.15],
  [0.25, 0.035],
  [0.25, -0.035],
  [0.1, -0.19],
  [-0.1, -0.19],
  [-0.25, -0.035],
];
export const RAIO = 1.75,
  ARCOS = [
    [50.4, 199],
    [201.6, 206.4],
    [209, 213.8],
    [216.4, 405.6],
  ],
  PASSO = 6;
/* lapidacao: mesa lisa na frente, coroa em zigue-zague, cintura fina e pavilhao atras */
export function geometria() {
  const v = [],
    b = [],
    s = [],
    K = SEC.length;
  let sd = 11;
  const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647,
    pt = (j, a) => {
      const [w, z] = SEC[j % K],
        R = RAIO + w;
      return [R * Math.cos(a * g2), R * Math.sin(a * g2), z];
    };
  const tri = (A, B, C, e = [1, 1, 1]) => {
    const h = rnd();
    v.push(...A, ...B, ...C);
    /* e: quais lados sao aresta (oposto a A,B,C) */ for (let i = 0; i < 3; i++) {
      for (let k = 0; k < 3; k++) b.push(i == k ? 1 : e[k] ? 0 : 1);
      s.push(h);
    }
  };
  for (const [a0, a1] of ARCOS) {
    const n = Math.max(1, Math.round((a1 - a0) / PASSO)),
      d = (a1 - a0) / n,
      at = (i, half) => (half ? Math.min(a1, Math.max(a0, a0 + (i - 0.5) * d)) : a0 + i * d),
      nh = n + 1;
    for (let j = 0; j < K; j++) {
      const ha = j == 0 || j == 3 || j == 4 || j == 7,
        hb = (j + 1) % K == 0 || (j + 1) % K == 3 || (j + 1) % K == 4 || (j + 1) % K == 7;
      if (ha == hb) {
        const m = ha ? nh : n,
          q = j == 1 ? 3 : 1;
        for (let i = 0; i < m; i++)
          for (let c = 0; c < q; c++) {
            const x0 = at(i, ha),
              x1 = at(i + 1, ha),
              y0 = x0 + ((x1 - x0) * c) / q,
              y1 = x0 + ((x1 - x0) * (c + 1)) / q;
            if (y1 - y0 < 1e-6) continue;
            const A = pt(j, y0),
              B = pt(j + 1, y0),
              C = pt(j, y1),
              D = pt(j + 1, y1),
              e = j == 1 ? 0 : 1;
            tri(A, B, C, [0, 1, e]);
            tri(B, D, C, [e, 0, 1]);
          }
      } else {
        const J = ha ? j : j + 1,
          I = ha ? j + 1 : j;
        /* J: vertices deslocados, I: inteiros */ for (let i = 0; i <= n; i++) {
          const x0 = at(i, 1),
            x1 = at(i + 1, 1);
          if (x1 - x0 > 1e-6) tri(pt(J, x0), pt(I, at(i)), pt(J, x1));
          if (i < n) tri(pt(I, at(i)), pt(I, at(i + 1)), pt(J, at(i + 1, 1)));
        }
      }
    }
    for (const [ang, o] of [
      [a0, 0],
      [a1, 1],
    ])
      for (let j = 1; j < K - 1; j++) tri(pt(0, ang), pt(o ? j : j + 1, ang), pt(o ? j + 1 : j, ang), [j == 0 ? 1 : 0, 0, 0]);
  }
  /* todas as faces para fora */
  for (let i = 0; i < v.length; i += 9) {
    const A = v.slice(i, i + 3),
      B = v.slice(i + 3, i + 6),
      C = v.slice(i + 6, i + 9),
      u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]],
      w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]],
      N = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]],
      M = [0, 1, 2].map((k) => (A[k] + B[k] + C[k]) / 3),
      r = Math.hypot(M[0], M[1]);
    const an = Math.atan2(M[1], M[0]) / g2;
    const O = [(M[0] / r) * RAIO, (M[1] / r) * RAIO, 0];
    let D = [M[0] - O[0], M[1] - O[1], M[2]];
    const plano = Math.abs((N[0] * M[0] + N[1] * M[1]) / r) < 1e-6 * Math.hypot(...N) + 1e-9 && Math.abs(N[2]) < 1e-9;
    if (plano) {
      /* tampa */ let best = 1e9,
        sg = 1;
      for (const [a0, a1] of ARCOS)
        for (const [q, g] of [
          [a0, -1],
          [a1, 1],
        ]) {
          const df = Math.abs(((((an - q) % 360) + 540) % 360) - 180);
          if (df < best) {
            best = df;
            sg = g;
          }
        }
      D = [(-M[1] / r) * sg, (M[0] / r) * sg, 0];
    }
    if (N[0] * D[0] + N[1] * D[1] + N[2] * D[2] < 0) {
      for (let k = 0; k < 3; k++) {
        [v[i + 3 + k], v[i + 6 + k]] = [v[i + 6 + k], v[i + 3 + k]];
      }
      for (let k = 0; k < 3; k++) {
        [b[i + 3 + k], b[i + 6 + k]] = [b[i + 6 + k], b[i + 3 + k]];
      }
      for (let r = 0; r < 3; r++) {
        [b[i + r * 3 + 1], b[i + r * 3 + 2]] = [b[i + r * 3 + 2], b[i + r * 3 + 1]];
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  g.setAttribute("bar", new T.Float32BufferAttribute(b, 3));
  g.setAttribute("sorte", new T.Float32BufferAttribute(s, 1));
  g.computeVertexNormals();
  return g;
}
/* planos do prisma na secao (radial,z) */
const PL = SEC.map((a, i) => {
  const b = SEC[(i + 1) % SEC.length],
    dx = b[0] - a[0],
    dy = b[1] - a[1],
    l = Math.hypot(dx, dy);
  let nx = dy / l,
    ny = -dx / l;
  if (nx * a[0] + ny * a[1] < 0) {
    nx = -nx;
    ny = -ny;
  }
  return new T.Vector3(nx, ny, nx * a[0] + ny * a[1]);
});
/* reflexo usa a foto reduzida a ~400 px de largura: suave e barato */
const nivelDe = (t) => Math.max(0, Math.log2((t.image?.width || 512) / 400));
export function material(o = {}) {
  return new T.ShaderMaterial({
    transparent: true,
    uniforms: {
      planos: { value: PL },
      op: { value: 1 },
      fundo: { value: o.fundo || null },
      temFundo: { value: o.fundo ? 1 : 0 },
      tela: { value: new T.Vector4(1, 1, 0, 0) },
      luz: { value: o.luz || 1 },
      cena: { value: o.cena || null },
      temCena: { value: o.cena ? 1 : 0 },
      nivel: { value: o.cena ? nivelDe(o.cena) : 0 },
      rm: { value: new T.Matrix3() },
    },
    vertexShader: `attribute vec3 bar;attribute float sorte;varying vec3 vP,vN,vL,vC,vB;varying float vS;varying vec4 vQ;void main(){vP=position;vB=bar;vS=sorte;vN=normal;vec4 w=modelMatrix*vec4(position,1.);vL=w.xyz;vC=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*w;vQ=gl_Position;}`,
    fragmentShader:
      `precision highp float;uniform vec3 planos[8];uniform float op,temFundo,luz,temCena,nivel;uniform sampler2D fundo,cena;uniform vec4 tela;uniform mat3 rm;varying vec3 vP,vN,vL,vC,vB;varying float vS;varying vec4 vQ;
float h1(float n){return fract(sin(n*91.17)*4375.85);}
float faixa(float x,float a,float b,float s){return smoothstep(a-s,a+s,x)*(1.-smoothstep(b-s,b+s,x));}
/* ambiente: teatro escuro com refletores e janelas de luz */
vec3 amb(vec3 d){float y=d.y,a=atan(d.x,d.z);vec3 c=mix(vec3(.003,.012,.04),vec3(.011,.05,.14),smoothstep(-.7,.9,y));
c+=vec3(4.2,4.8,5.2)*faixa(y,.52,.80,.03)*faixa(a,-1.25,-.35,.05);c+=vec3(1.3,1.9,2.6)*faixa(y,.30,.92,.03)*faixa(a,.75,1.05,.03);c+=vec3(5.,5.4,5.6)*faixa(y,.86,.97,.02);
c+=vec3(.5,1.15,2.1)*faixa(y,-.35,.22,.05)*faixa(a,1.9,2.5,.05);c+=vec3(.45,1.0,1.9)*faixa(y,-.25,.35,.05)*faixa(a,-2.7,-2.15,.05);c+=vec3(1.5,.92,.42)*faixa(y,-.16,-.06,.02)*(.5+.5*sin(a*9.));c+=vec3(.25,.6,1.2)*faixa(y,-.95,-.6,.08);
/* a foto do lugar entra no reflexo: lustres, frisos e camarotes aparecem dentro do vidro */
if(temCena>.5){vec3 f=textureLod(cena,vec2(a*.318+.5,y*.5+.5),nivel).rgb;f*=f;c=c*.8+f*f*7.+f*.55;}return c;}
vec3 tras(vec3 d,vec2 uv,float f){vec3 e=amb(d);if(temFundo<.5)return e;vec2 q=uv+d.xy*.22;vec3 t=texture2D(fundo,clamp((q-.5)*tela.xy+.5+tela.zw,.002,.998)).rgb;return mix(e,t*t*3.2+e*.3,f*smoothstep(.05,-.5,d.z));}
void main(){vec3 N=normalize(vN);vec3 V=normalize(vP-vC);bool dentro=dot(N,V)>0.;if(dentro){discard;}
/* leve bisel nas arestas */
float m=min(vB.x,min(vB.y,vB.z));vec3 fw=fwidth(vB);vec3 ab=vB/max(fw,1e-4);float ar=1.-smoothstep(.3,1.5,min(ab.x,min(ab.y,ab.z)));
float ca=-dot(N,V),F=.045+.955*pow(1.-ca,5.);
/* base local do prisma */
float r=length(vP.xy);vec3 er=vec3(vP.xy/r,0.),ez=vec3(0.,0.,1.),et=vec3(-er.y,er.x,0.);
vec3 d=refract(V,N,1./1.52);vec3 dl=vec3(dot(d,er),d.z,dot(d,et));vec2 p=vec2(r-1.75,vP.z);float ang=atan(vP.y,vP.x),cam=0.;vec3 col=vec3(0.),peso=vec3(1.);vec2 uv=vQ.xy/vQ.w*.5+.5;
for(int k=0;k<4;k++){float t=9.;vec3 pn=vec3(0.);float id=0.;for(int i=0;i<8;i++){vec3 q=planos[i];float dn=dot(q.xy,dl.xy);if(dn>1e-4){float s=(q.z*1.02-dot(q.xy,p))/dn;if(s<t&&s>-.02){t=max(s,0.);pn=vec3(q.xy,0.);id=float(i);}}}
if(t>8.)break;t=min(t,1.6);p+=dl.xy*t;ang+=dl.z*t/1.75;cam+=t;
float seg=floor(ang/.2094+.5*mod(id,2.));float a1=(mod(seg,2.)-.5)*.13+(h1(seg*1.7+id*5.3)-.5)*.17,a2=h1(seg*2.9+id*7.1)-.5;vec3 n=normalize(pn+vec3(0.,0.,a1)+vec3(-pn.y,pn.x,0.)*a2*.12);
vec3 ex=exp(-cam*vec3(2.0,.60,.10));float c1=dot(dl,n);float s2=1.52*1.52*(1.-c1*c1);
if(s2<1.){float c2=sqrt(1.-s2);float rs=pow((1.52*c1-c2)/(1.52*c1+c2),2.);vec3 R1=refract(dl,-n,1.488),G1=refract(dl,-n,1.525),B1=refract(dl,-n,1.572);if(dot(R1,R1)<.1)R1=G1;if(dot(B1,B1)<.1)B1=G1;
#define MUNDO(q) normalize((modelM*vec4(er*q.x+ez*q.y+et*q.z,0.)).xyz)
mat3 M=rm*mat3(er,ez,et);vec3 wr=M*R1,wg=M*G1,wb=M*B1;vec3 s=vec3(tras(wr,uv,1.).r,tras(wg,uv,1.).g,tras(wb,uv,1.).b);col+=peso*ex*(1.-rs)*s;peso*=rs;}
dl=reflect(dl,n);if(max(peso.r,max(peso.g,peso.b))<.03)break;}
col+=peso*exp(-cam*vec3(2.0,.60,.10))*vec3(.02,.16,.5);
vec3 Rf=rm*reflect(V,N);vec3 e=amb(Rf);col=mix(col*vec3(.80,.95,1.08),e,F);col+=ar*(.02+.20*pow(1.-ca,2.))*vec3(.6,.85,1.)*(.3+.7*vS);col*=luz;vec3 cru=col;
col.b=max(col.b,mix(col.b,max(col.r,col.g)*1.08,.9));col.g=min(col.g,mix(col.g,col.b*.90,.9));col.r=min(col.r,mix(col.r,col.g*.74+.01,.92));col=mix(col,cru,.26);col=col/(1.+max(max(col.r,col.g),col.b)*.28);gl_FragColor=vec4(pow(col,vec3(1./2.2)),op*mix(.94,1.,sat(F*2.)));}`
        .replace("sat(F*2.)", "clamp(F*2.,0.,1.)")
        .replace(/#define MUNDO.*\n/, ""),
  });
}
export function anel(o = {}) {
  const m = new T.Mesh(geometria(), material(o)),
    q = new T.Vector3(),
    g = new T.Group(),
    e = new T.Group();
  m.onBeforeRender = () =>
    m.material.uniforms.rm.value.setFromMatrix4(m.matrixWorld).multiplyScalar(1 / q.setFromMatrixColumn(m.matrixWorld, 0).length());
  e.add(m);
  g.add(e);
  g.userData = { m, gira: e };
  return g;
}
/* aneis vivos: um unico motor pequeno desenha o cristal girando e copia para cada <canvas class="cristal"> visivel */
/* solta a memória da placa de vídeo; o contexto só é encerrado se a tela saiu mesmo da página */
export function descarta(R, cena, cv) {
  cena.traverse((o) => {
    o.geometry?.dispose();
    for (const m of [].concat(o.material || [])) {
      for (const v of Object.values(m)) if (v?.isTexture) v.dispose();
      for (const u of Object.values(m.uniforms || {})) if (u.value?.isTexture) u.value.dispose();
      m.dispose();
    }
  });
  cena.environment?.dispose?.();
  R.dispose();
  setTimeout(() => {
    if (!cv || !cv.isConnected) R.forceContextLoss();
  });
}
export function vivos(calmo, raiz, sinal) {
  const L = [...raiz.querySelectorAll("canvas.cristal")].map((c) => ({ c, x: c.getContext("2d"), v: false, w: 0 }));
  if (!L.length) return () => {};
  let R;
  try {
    R = new T.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "low-power" });
  } catch {
    return () => {};
  }
  const s = new T.Scene(),
    cam = new T.PerspectiveCamera(22, 1, 0.1, 40),
    a = anel({ luz: 1.4 });
  cam.position.z = 11.2;
  s.add(a);
  new T.TextureLoader().load("/site/reflexo.webp", (t) => {
    if (sinal.aborted) return t.dispose();
    t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
    const u = a.userData.m.material.uniforms;
    u.cena.value = t;
    u.nivel.value = nivelDe(t);
    u.temCena.value = 1;
    L.forEach((l) => (l.novo = true));
  });
  const io = new IntersectionObserver((E) =>
    E.forEach((e) => {
      const l = L.find((l) => l.c == e.target);
      l.v = e.isIntersecting;
      l.novo = true;
    }),
  );
  L.forEach((l) => io.observe(l.c));
  const mede = () =>
    L.forEach((l) => {
      const w = Math.min(1300, Math.round(l.c.clientWidth * Math.min(2, devicePixelRatio)));
      if (w && w != l.w) {
        l.w = l.c.width = l.c.height = w;
        l.novo = true;
      }
    });
  mede();
  window.addEventListener("resize", mede, { signal: sinal });
  sinal.addEventListener("abort", () => {
    io.disconnect();
    descarta(R, s);
  });
  let tam = 0,
    vez = 0,
    feito = 0,
    fator = 1,
    antes = 0,
    medio = 16,
    conta = 0,
    melhor = 99,
    ref = 0,
    emVao = 0,
    y = 0,
    quieto = 0,
    sobe = true,
    desce = true;
  return (t) => {
    if (sinal.aborted) return;
    const V = L.filter((l) => l.v && l.w);
    if (!V.length) return;
    if (calmo && !V.some((l) => l.novo)) return;
    let n = Math.max(...V.map((l) => l.w));
    if (n < 200 && (vez ^= 1) && feito) return;
    /* anel grande: aparelho folgado desenha maior que a tela e reduz, para as facetas ficarem lisas; aparelho lento perde resolução antes de travar a rolagem */
    if (n >= 200) {
      const d = (t - antes) * 1000;
      if (d > 0 && d < 300) {
        medio = medio * 0.93 + d * 0.07;
        quieto = scrollY == y ? quieto + d : 0;
        y = scrollY;
        if (++conta > 40) {
          conta = 0;
          melhor = Math.min(melhor, medio);
          /* reduziu duas vezes e não ganhou velocidade: o limite é outro (modo de economia a 30 quadros). Volta à nitidez normal */
          if (ref) {
            emVao = medio > ref * 0.93 ? emVao + 1 : 0;
            ref = 0;
            if (emVao == 2) {
              desce = false;
              fator = 1;
            }
          }
          if (fator > 1 && medio > (melhor < 12 ? melhor * 1.4 : 18.5)) {
            sobe = false;
            fator = 1;
          } else if (desce && medio > 24 && fator > 0.45) {
            sobe = false;
            ref = medio;
            fator = Math.max(0.45, fator * 0.78);
          } else if (sobe && fator == 1 && medio < 18.5 && quieto > 300) fator = 1.6;
        }
      }
      n = Math.round(n * fator);
    }
    antes = t;
    if (n != tam) {
      tam = n;
      R.setSize(n, n, false);
    }
    if (calmo) t = 2;
    a.userData.gira.rotation.z = -t * 0.42;
    a.rotation.set(Math.sin(t * 0.37) * 0.2 - 0.12, Math.sin(t * 0.29 + 1) * 0.34, 0);
    R.render(s, cam);
    feito = 1;
    for (const l of V) {
      l.x.clearRect(0, 0, l.w, l.w);
      l.x.imageSmoothingQuality = "high";
      l.x.drawImage(R.domElement, 0, 0, l.w, l.w);
      if (l.novo) {
        l.novo = false;
        l.c.classList.add("pronto");
      }
    }
  };
}
