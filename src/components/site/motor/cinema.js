// Acabamento de cinema: brilho suave nos pontos de luz e grão fino, somados à imagem já pronta na tela.
// Não refaz a cena nem muda as cores: copia o quadro, borra só o que é claro e soma por cima.
import * as T from "three";

const VS = "varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";

export function cinema(R, { brilho = 0.5, limiar = 0.62, grao = 1.8 } = {}) {
  const cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1),
    cena = new T.Scene(),
    quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  cena.add(quad);
  const alvos = [0, 1, 2, 3].map(
    () =>
      new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }),
  );
  const mat = (fragmentShader, uniforms, o = {}) =>
    new T.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false, ...o });
  const soma = { transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor };
  /* mistura "tela": clareia sem estourar o que já é claro */
  const tela = { ...soma, blendSrc: T.OneMinusDstColorFactor };
  const desce = mat(
      `uniform sampler2D t;uniform vec2 e;uniform float lim;varying vec2 v;
vec3 le(vec2 d){vec3 c=texture2D(t,v+d*e).rgb;if(lim>0.){c*=c;float l=max(c.r,max(c.g,c.b));c*=smoothstep(lim*lim,1.,l);}return c;}
void main(){gl_FragColor=vec4(le(vec2(0.))*.25+(le(vec2(-1.,-1.))+le(vec2(1.,-1.))+le(vec2(-1.,1.))+le(vec2(1.,1.)))*.125+(le(vec2(-2.,0.))+le(vec2(2.,0.))+le(vec2(0.,-2.))+le(vec2(0.,2.)))*.0625,1.);}`,
      { t: { value: null }, e: { value: new T.Vector2() }, lim: { value: 0 } },
    ),
    sobe = mat(
      `uniform sampler2D t;uniform vec2 e;varying vec2 v;void main(){vec3 c=texture2D(t,v).rgb*4.;
c+=(texture2D(t,v+vec2(e.x,0.)).rgb+texture2D(t,v-vec2(e.x,0.)).rgb+texture2D(t,v+vec2(0.,e.y)).rgb+texture2D(t,v-vec2(0.,e.y)).rgb)*2.;
c+=texture2D(t,v+e).rgb+texture2D(t,v-e).rgb+texture2D(t,v+vec2(e.x,-e.y)).rgb+texture2D(t,v+vec2(-e.x,e.y)).rgb;gl_FragColor=vec4(c/16.*.85,1.);}`,
      { t: { value: null }, e: { value: new T.Vector2() } },
      soma,
    ),
    fim = mat(
      `uniform sampler2D t;uniform float f,g,s;varying vec2 v;
float r(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){vec3 b=texture2D(t,v).rgb*f;b=b/(1.+b*.9);vec2 p=gl_FragCoord.xy+s;gl_FragColor=vec4(b+(r(p)+r(p+17.3))*.5*g/255.,1.);}`,
      { t: { value: alvos[0].texture }, f: { value: brilho }, g: { value: grao }, s: { value: 0 } },
      tela,
    );
  let copia = null,
    n = 0;
  const passa = (m, alvo) => {
    quad.material = m;
    R.setRenderTarget(alvo);
    R.render(cena, cam);
  };
  return {
    fim() {
      copia?.dispose();
      alvos.forEach((a) => a.dispose());
      [desce, sobe, fim].forEach((m) => m.dispose());
      quad.geometry.dispose();
    },
    aplica(forca = 1) {
      if (forca < 0.02) return;
      const w = R.domElement.width,
        h = R.domElement.height;
      if (!copia || copia.image.width != w || copia.image.height != h) {
        copia?.dispose();
        copia = new T.FramebufferTexture(w, h);
        copia.minFilter = copia.magFilter = T.LinearFilter;
        copia.generateMipmaps = false;
        /* mesma malha para qualquer resolução: o brilho tem sempre o mesmo tamanho na tela */
        const b = 300 / Math.min(w, h);
        alvos.forEach((a, i) => a.setSize(Math.max(2, Math.round((w * b) / 2 ** i)), Math.max(2, Math.round((h * b) / 2 ** i))));
      }
      R.copyFramebufferToTexture(copia);
      const auto = R.autoClear;
      R.autoClear = false;
      alvos.forEach((a, i) => {
        const de = i ? alvos[i - 1] : { texture: copia, width: w, height: h };
        desce.uniforms.t.value = de.texture;
        desce.uniforms.e.value.set(i ? 1 / de.width : 0.5 / a.width, i ? 1 / de.height : 0.5 / a.height);
        desce.uniforms.lim.value = i ? 0 : limiar;
        passa(desce, a);
      });
      for (let i = alvos.length - 1; i > 0; i--) {
        sobe.uniforms.t.value = alvos[i].texture;
        sobe.uniforms.e.value.set(1 / alvos[i].width, 1 / alvos[i].height);
        passa(sobe, alvos[i - 1]);
      }
      fim.uniforms.f.value = brilho * forca;
      fim.uniforms.s.value = (n = (n + 1) % 64) * 3.7;
      passa(fim, null);
      R.autoClear = auto;
    },
  };
}

/* foto fora de foco como numa lente: disco cheio, com os pontos de luz pesando mais */
export function desfoca(R, foto, raio, prop) {
  const alvo = new T.WebGLRenderTarget(1280, Math.round(1280 / prop), { type: T.HalfFloatType, depthBuffer: false });
  const m = new T.ShaderMaterial({
    vertexShader: VS,
    fragmentShader: `uniform sampler2D t;uniform float r,k;varying vec2 v;void main(){vec4 s=vec4(0.);float pe=0.;
for(int i=0;i<96;i++){float f=float(i),a=f*2.39996,q=sqrt((f+.5)/96.)*r;vec4 c=texture2D(t,v+vec2(cos(a),sin(a)*k)*q);float l=dot(c.rgb,vec3(.3,.6,.1)),w=1.+l*l*10.;s+=c*w;pe+=w;}gl_FragColor=s/pe;}`,
    uniforms: { t: { value: foto }, r: { value: raio }, k: { value: prop } },
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const q = new T.Mesh(new T.PlaneGeometry(2, 2), m),
    c = new T.Scene();
  q.frustumCulled = false;
  c.add(q);
  R.setRenderTarget(alvo);
  R.render(c, new T.OrthographicCamera(-1, 1, 1, -1, 0, 1));
  R.setRenderTarget(null);
  m.dispose();
  q.geometry.dispose();
  return alvo;
}
