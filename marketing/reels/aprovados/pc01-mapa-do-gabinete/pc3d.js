// PC-01 "O mapa do gabinete": cena 3D (Three.js) estilo jogo, quadro a quadro.
// Uso: node pc3d.js <saida_dir> [inicio_s fim_s]   (QUADROS=1.0,2.5 para prévia)
// Peças modeladas em código, de forma simplificada, sem marca de fabricante.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const out = process.argv[2];
const DIR = __dirname;
const CUES = JSON.parse(fs.readFileSync(path.join(DIR, 'cues.json')));
const T0 = +(process.argv[3] || 0), T1 = +(process.argv[4] || CUES.END);
fs.mkdirSync(out, { recursive: true });

const html = `<!doctype html><html><head><meta charset="utf-8"><style>body{margin:0;background:#000}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"http://local/node_modules/three/build/three.module.js","three/addons/":"http://local/node_modules/three/examples/jsm/"}}</script></head>
<body><canvas id="c" width="1080" height="1920"></canvas>
<script type="module">
import * as T from 'three';
T.ColorManagement.legacyMode=false;
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
const C=${JSON.stringify(CUES)};
const W=1080,H=1920;
const cv=document.getElementById('c'), X=cv.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H,false); R.setPixelRatio(1); R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=.9;
const S=new T.Scene();
const pm=new T.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
// fundo: degradê escuro azulado
{const c=document.createElement('canvas'); c.width=4; c.height=256; const x=c.getContext('2d'); const g=x.createLinearGradient(0,0,0,256);
 g.addColorStop(0,'#0b1626'); g.addColorStop(.55,'#08101c'); g.addColorStop(1,'#04070c'); x.fillStyle=g; x.fillRect(0,0,4,256);
 const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; S.background=t;}
const cam=new T.PerspectiveCamera(42,W/H,.1,200);
// luzes
S.add(new T.HemisphereLight(0x9fc4ff,0x101418,.55));
const key=new T.DirectionalLight(0xfff1e0,1.5); key.position.set(6,9,10); S.add(key);
const rim=new T.DirectionalLight(0x58c8ff,1.1); rim.position.set(-8,5,-6); S.add(rim);
const fill=new T.PointLight(0x7fd8ff,.0,14); fill.position.set(0,2.5,3); S.add(fill);
// utilidades
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,p)=>a+(b-a)*p, D=Math.PI/180;
const eio=p=>{p=cl(p);return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}, eo=p=>1-Math.pow(1-cl(p),3), eob=p=>{p=cl(p);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)};
const jan=(t,a,b,fi=.3,fo=.3)=>cl((t-a)/fi)*cl((b-t)/fo);
const ACC='#5ec8f2', ACCN=0x5ec8f2;
const MATS=[]; // materiais com cor base, para escurecer
function mat(color,o={}){ const m=new T.MeshStandardMaterial(Object.assign({color,roughness:.5,metalness:.2,envMapIntensity:.55},o)); m.userData.base=m.color.clone(); m.userData.part=null; MATS.push(m); return m;}
function box(w,h,d,m){ const g=new T.BoxGeometry(w,h,d); return new T.Mesh(g,m);}
function cyl(r,h,m,seg=40){ const g=new T.CylinderGeometry(r,r,h,seg); return new T.Mesh(g,m);}
function at(o,x,y,z){o.position.set(x,y,z); return o;}
function tex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; return t;}
const PARTS={};
function part(name){ const g=new T.Group(); g.name=name; S.add(g); const p={name,g,home:new T.Vector3(),qh:new T.Quaternion(),exp:new T.Vector3(),mats:[]}; PARTS[name]=p; return p;}
function own(p,...meshes){ for(const m of meshes){ p.g.add(m); m.traverse(o=>{ if(o.material&&!p.mats.includes(o.material)) p.mats.push(o.material);});} }
// ---------- gabinete (1 unidade = 10 cm; lateral aberta em +z) ----------
const caseP=part('case');
{ const m=mat(0x1b1f25,{metalness:.55,roughness:.42}), mi=mat(0x111419,{metalness:.3,roughness:.6});
  own(caseP, at(box(4.6,4.6,.06,mi),0,2.3,-1.0), at(box(4.6,.08,2.0,m),0,.0,0), at(box(4.6,.08,2.0,m),0,4.6,0),
      at(box(.08,4.6,2.0,m),2.3,2.3,0), at(box(.08,4.6,2.0,m),-2.3,2.3,0));
  // frisos de luz na frente (detalhe de "jogo")
  const lz=mat(0x0d2230,{emissive:ACCN,emissiveIntensity:.9}); own(caseP, at(box(.04,4.2,.04,lz),2.24,2.3,.96));
  // ventoinhas (frente e traseira)
  const fr=mat(0x15181d,{roughness:.6}), bl=mat(0x2a2f37,{roughness:.5});
  caseP.fans=[];
  for(const [x,y,rx] of [[2.2,3.3,1],[2.2,1.95,1],[-2.2,3.9,-1]]){ const f=new T.Group(); f.position.set(x,y,0); f.rotation.y=Math.PI/2;
    const ring=new T.Mesh(new T.TorusGeometry(.58,.06,8,40),fr); f.add(ring);
    const rot=new T.Group(); for(let k=0;k<7;k++){ const b=box(.5,.16,.02,bl); b.position.x=.27; const a=new T.Group(); a.rotation.z=k*2*Math.PI/7; b.rotation.x=.5; a.add(b); rot.add(a);} rot.add(cyl(.13,.08,fr).rotateX(Math.PI/2)); f.add(rot); caseP.fans.push(rot); own(caseP,f);}
  // gaiola do HD (frente, embaixo)
  const gm=mat(0x23272e,{metalness:.5}); own(caseP, at(box(1.6,.06,1.2,gm),1.35,.62,0), at(box(.06,.55,1.2,gm),.55,.35,0));
  // tampa de vidro (só na abertura)
  const gl=new T.MeshPhysicalMaterial({color:0x0c1824,metalness:0,roughness:.05,transmission:0,transparent:true,opacity:.55,clearcoat:1});
  caseP.glass=at(box(4.5,4.5,.04,gl),0,2.3,1.02); S.add(caseP.glass);
}
// ---------- placa-mãe ----------
const MB=part('mobo');
const PCBW=2.44, PCBH=3.05;
const trCanvas=document.createElement('canvas'); trCanvas.width=512; trCanvas.height=640; const trX=trCanvas.getContext('2d');
const trilhas=[]; { let s=7; const r=()=>{s=(s*16807)%2147483647; return s/2147483647;};
  for(let i=0;i<120;i++){ let x=r()*512, y=r()*640; const pts=[[x,y]]; for(let k=0;k<4;k++){ if(r()<.5) x+= (r()-.5)*260; else y+=(r()-.5)*300; pts.push([x,y]); } trilhas.push(pts);} }
function desenhaTrilhas(x,cor,larg){ x.strokeStyle=cor; x.lineWidth=larg; x.lineJoin='round'; for(const p of trilhas){ x.beginPath(); x.moveTo(p[0][0],p[0][1]); for(const q of p.slice(1)) x.lineTo(q[0],q[1]); x.stroke(); } }
const pcbTex=tex(512,640,(x,w,h)=>{ x.fillStyle='#0d1714'; x.fillRect(0,0,w,h); desenhaTrilhas(x,'rgba(70,120,100,.55)',2); x.fillStyle='rgba(200,210,200,.35)'; for(let i=0;i<300;i++){ x.fillRect((i*97)%w,(i*61)%h,3,3);} });
const pcbGlow=new T.CanvasTexture(trCanvas);
function glowTrilhas(fase,forca){ trX.globalCompositeOperation='source-over'; trX.fillStyle='#000'; trX.fillRect(0,0,512,640); if(forca<=0){pcbGlow.needsUpdate=true; return;}
  desenhaTrilhas(trX,'#fff',3); trX.globalCompositeOperation='destination-in'; const y=mix(-200,840,fase); const g=trX.createLinearGradient(0,y-180,0,y+180);
  g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(.5,'rgba(0,0,0,'+forca+')'); g.addColorStop(1,'rgba(0,0,0,0)'); trX.fillStyle=g; trX.fillRect(0,0,512,640); trX.globalCompositeOperation='source-over'; pcbGlow.needsUpdate=true;}
glowTrilhas(0,0);
{ const pcb=mat(0xffffff,{map:pcbTex,roughness:.65,metalness:.1,emissive:ACCN,emissiveMap:pcbGlow,emissiveIntensity:0}); MB.pcb=pcb;
  const blk=mat(0x111316,{roughness:.55}), slot=mat(0x1c1f24,{roughness:.5}), slv=mat(0xb9bec6,{metalness:.9,roughness:.28}), hs=mat(0x2c3038,{metalness:.7,roughness:.35});
  own(MB, at(box(PCBW,PCBH,.05,pcb),0,0,0));
  own(MB, at(box(.72,.72,.05,slv),-.25,.75,.04)); // moldura do soquete
  own(MB, at(box(.55,.2,.14,hs),-.25,1.3,.08), at(box(.2,.6,.14,hs),-.75,.75,.08)); // dissipadores VRM
  own(MB, at(box(.45,.45,.1,hs),.45,-.75,.06)); // chipset
  own(MB, at(box(.3,1.25,.28,blk),-1.07,.75,.14)); // painel traseiro
  for(const y of [-.35,-1.05]) own(MB, at(box(1.75,.08,.1,slot),-.2,y,.06)); // PCIe
  for(const x of [.5,.6,.7,.8]) own(MB, at(box(.05,1.33,.08,slot),x,.75,.05)); // slots DIMM
  own(MB, at(box(.85,.24,.03,blk),-.25,-.02,.04)); // M.2
  const bat=cyl(.1,.03,slv); bat.rotation.x=Math.PI/2; own(MB, at(bat,.7,-1.25,.05)); MB.bat=bat;
  own(MB, at(box(.1,.6,.16,blk),1.12,.45,.09)); // conector 24 pinos
  own(MB, at(box(.2,.1,.12,blk),-.95,1.42,.07)); // conector CPU 8 pinos
  MB.home.set(-.88,2.93,-.94);
}
// ---------- processador ----------
const CPU=part('cpu');
{ const sub=mat(0x1f5a3a,{roughness:.6}), ihs=mat(0xc8ccd2,{metalness:.95,roughness:.22}), gold=mat(0xd6a94a,{metalness:1,roughness:.3});
  own(CPU, at(box(.5,.5,.03,sub),0,0,0), at(box(.4,.4,.04,ihs),0,0,.035));
  for(let i=0;i<4;i++) own(CPU, at(box(.03,.03,.01,gold),-.2+i*.13,-.22,.02));
  CPU.home.set(-1.13,3.68,-.86); }
// ---------- cooler ----------
const COOL=part('cooler');
{ const al=mat(0xaeb4bc,{metalness:.9,roughness:.32}), cu=mat(0xc07a4a,{metalness:1,roughness:.3}), fanm=mat(0x22262d,{roughness:.55});
  own(COOL, at(box(.5,.5,.12,cu),0,0,.06));
  for(let i=0;i<14;i++) own(COOL, at(box(.9,.02,.6,al),0,-.42+i*.065,.42));
  const ring=new T.Mesh(new T.TorusGeometry(.42,.05,8,40),fanm); ring.position.z=.78; own(COOL,ring);
  const rot=new T.Group(); rot.position.z=.78; for(let k=0;k<7;k++){ const b=box(.36,.12,.02,fanm); b.position.x=.2; const a=new T.Group(); a.rotation.z=k*2*Math.PI/7; b.rotation.x=.5; a.add(b); rot.add(a);} own(COOL,rot); COOL.fan=rot;
  COOL.home.set(-1.13,3.68,-.84); }
// ---------- memória RAM (2 pentes) ----------
const RAMS=[];
for(const [i,x] of [[0,.5],[1,.7]].map((v,k)=>[k,v[1]])){ const P=part('ram'+i);
  const pcb=mat(0x16402c,{roughness:.6}), chip=mat(0x101114,{roughness:.4}), spr=mat(0x30353e,{metalness:.75,roughness:.3}), bar=mat(0x0b1b26,{emissive:ACCN,emissiveIntensity:.6}), gold=mat(0xd6a94a,{metalness:1,roughness:.3});
  // pente em pé: comprimento em y, altura em z, espessura em x
  own(P, at(box(.03,1.33,.32,pcb),0,0,0));
  for(let k=0;k<8;k++) own(P, at(box(.012,.11,.09,chip),.022,-.55+k*.157,-.02));
  own(P, at(box(.07,1.3,.26,spr),0,0,.03), at(box(.075,1.25,.03,bar),0,0,.175), at(box(.034,1.2,.03,gold),0,0,-.17));
  P.home.set(-.88+x,2.93+.75,-.94+.2); RAMS.push(P);}
// ---------- SSD M.2 ----------
const SSD=part('ssd');
{ const pcb=mat(0x0f2a1d,{roughness:.6}), chip=mat(0x111216,{roughness:.35}), lab=mat(0x1e232b,{roughness:.5}), gold=mat(0xd6a94a,{metalness:1,roughness:.3});
  own(SSD, at(box(.8,.22,.015,pcb),0,0,0), at(box(.22,.16,.02,chip),-.18,0,.015), at(box(.22,.16,.02,chip),.12,0,.015), at(box(.1,.1,.02,chip),.32,0,.015), at(box(.04,.2,.01,gold),-.39,0,0));
  SSD.home.set(-1.13,2.91,-.88); }
// ---------- HD 3,5" (gaiola da frente) ----------
const HD=part('hd');
{ const al=mat(0x9aa1aa,{metalness:.85,roughness:.35}), pl=mat(0xd9dde3,{metalness:1,roughness:.12}), arm=mat(0x3a3f47,{metalness:.7,roughness:.35}), pcbm=mat(0x0f2a1d,{roughness:.6});
  own(HD, at(box(1.02,1.47,.2,al),0,0,-.03), at(box(1.0,1.45,.04,pcbm),0,0,-.15));
  const plat=cyl(.43,.03,pl,64); plat.rotation.x=Math.PI/2; plat.position.set(0,.22,.09); own(HD,plat); HD.plat=plat;
  const hub=cyl(.09,.05,arm); hub.rotation.x=Math.PI/2; hub.position.set(0,.22,.11); own(HD,hub);
  const piv=new T.Group(); piv.position.set(.36,-.42,.12); const a=box(.06,.7,.02,arm); a.position.y=.35; piv.add(a); own(HD,piv); HD.arm=piv;
  HD.home.set(1.4,.78,0); HD.qh.setFromEuler(new T.Euler(-Math.PI/2,0,Math.PI/2)); }
// ---------- placa de vídeo ----------
const GPU=part('gpu');
{ const sh=mat(0x22262d,{metalness:.5,roughness:.4}), bp=mat(0x15181c,{metalness:.6,roughness:.35}), fanm=mat(0x101215,{roughness:.55}), lz=mat(0x0b1b26,{emissive:ACCN,emissiveIntensity:.8}), br=mat(0xb9bec6,{metalness:.9,roughness:.3}), pcb=mat(0x10291d,{roughness:.6});
  // comprimento em x, altura em z (sai da placa-mãe), espessura em y (ventoinhas para -y)
  own(GPU, at(box(2.8,.32,1.1,sh),0,0,0), at(box(2.8,.03,1.08,pcb),0,.17,0), at(box(2.6,.02,.05,lz),0,-.05,.56), at(box(.06,.4,1.2,br),-1.42,0,0));
  GPU.fans=[];
  for(const x of [-.75,.45]){ const ring=new T.Mesh(new T.TorusGeometry(.46,.04,8,40),fanm); ring.rotation.x=Math.PI/2; ring.position.set(x,-.17,0); own(GPU,ring);
    const rot=new T.Group(); rot.position.set(x,-.18,0); rot.rotation.x=Math.PI/2; for(let k=0;k<9;k++){ const b=box(.4,.12,.015,fanm); b.position.x=.22; const a=new T.Group(); a.rotation.z=k*2*Math.PI/9; b.rotation.x=.55; a.add(b); rot.add(a);} own(GPU,rot); GPU.fans.push(rot);}
  GPU.home.set(-.6,2.38,-.35); }
// ---------- fonte ----------
const PSU=part('psu');
{ const b=mat(0x1a1d22,{metalness:.55,roughness:.4}), gr=mat(0x0e1013,{metalness:.6,roughness:.5}), lab=mat(0x262b33,{roughness:.6}), sock=mat(0x0c0d10,{roughness:.6});
  own(PSU, at(box(1.4,.86,1.5,b),0,0,0)); const g=new T.Mesh(new T.TorusGeometry(.48,.035,8,48),gr); g.rotation.x=Math.PI/2; g.position.y=.44; own(PSU,g);
  for(let i=-3;i<=3;i++){ const r=new T.Mesh(new T.TorusGeometry(Math.abs(i)*.07+.05,.012,6,36),gr); r.rotation.x=Math.PI/2; r.position.y=.435; if(i>=0) own(PSU,r);}
  own(PSU, at(box(.03,.3,.42,sock),-.71,.05,.2)); // entrada da tomada (traseira)
  PSU.home.set(-1.45,.52,0); }
// ---------- cabos de energia ----------
const CAB=[]; const cabM=mat(0x0d0e11,{roughness:.7});
function cabo(pts){ const cv=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))); const m=new T.Mesh(new T.TubeGeometry(cv,64,.035,8,false),cabM); S.add(m); CAB.push({cv,m}); return cv; }
cabo([[-1.0,.96,.35],[-.2,1.25,.5],[.45,2.2,.1],[.24,3.38,-.78]]);   // 24 pinos
cabo([[-1.8,.96,.4],[-2.15,1.6,.45],[-2.15,4.1,.0],[-1.83,4.35,-.78]]); // CPU 8 pinos
cabo([[-1.2,.96,.5],[-.2,1.5,.75],[.4,2.2,.6],[.2,2.58,.3]]);        // placa de vídeo
// ---------- posições: montado / explodido ----------
const LIST=[MB,CPU,COOL,...RAMS,SSD,GPU,PSU,HD];
for(const p of LIST){ p.g.position.copy(p.home); p.g.quaternion.copy(p.qh); }
MB.exp.set(0,.1,.4); CPU.exp.set(-.6,2.3,2.0); COOL.exp.set(-.9,1.6,1.4); RAMS[0].exp.set(2.0,1.9,1.4); RAMS[1].exp.set(2.6,1.3,1.6);
SSD.exp.set(-.9,.5,2.2); GPU.exp.set(2.2,-.4,2.0); PSU.exp.set(-.4,-1.4,1.6); HD.exp.set(.6,-1.6,1.8);
const EXPR={cpu:new T.Euler(.3,.5,.2), cooler:new T.Euler(.2,-.4,.1), ram0:new T.Euler(0,.4,.3), ram1:new T.Euler(.1,.6,-.2), ssd:new T.Euler(.4,.2,.3), gpu:new T.Euler(-.2,.3,.1), psu:new T.Euler(.1,-.3,0), hd:new T.Euler(-.3,.3,.2), mobo:new T.Euler(0,.12,0)};
// vitrine (peça na frente da câmera): orientação de exibição e escala
const SHOW={cpu:{q:new T.Euler(.25,0,0),s:2.5}, ram0:{q:new T.Euler(0,-1.25,.2),s:1.5}, ram1:{q:new T.Euler(0,-1.25,.2),s:1.5}, ssd:{q:new T.Euler(.3,0,0),s:2.0},
  hd:{q:new T.Euler(.25,0,0),s:.85}, gpu:{q:new T.Euler(-1.25,.25,0),s:.82}, psu:{q:new T.Euler(.5,.5,0),s:1.0}};
const OFFS={ram0:new T.Vector3(-.45,.7,0), ram1:new T.Vector3(.45,.7,0), ssd:new T.Vector3(-.75,.75,0), hd:new T.Vector3(.75,.7,0)};
// janelas de exibição [saida, volta]
const o=C.o;
const VIT={cpu:[o.n3+.05,o.n4-.4], ram0:[o.n4+.05,o.n5-.4], ram1:[o.n4+.2,o.n5-.35], ssd:[o.n5+.05,o.n6-.4], hd:[C.HD,o.n6-.35], gpu:[o.n6+.05,o.n7-.4]};
const COOLUP=[o.n3-.15,o.n4-.25];
// ---------- câmera (chaves) ----------
const V=(a,b,c)=>new T.Vector3(a,b,c);
const CK=[ // [t, posição, alvo, fov]
 [0, V(8.5,5.0,7.0), V(0,2.8,0), 40],
 [1.15, V(4.6,4.0,13.2), V(0,2.8,0), 42],
 [o.n1, V(-.3,4.4,18.0), V(.1,2.65,1.0), 42],
 [o.n2-.4, V(-1.8,4.4,14.0), V(-.2,2.9,.6), 42],
 [o.n2+.3, V(.2,3.8,12.6), V(-.1,2.85,-.5), 42],
 [o.n3-.5, V(.2,3.8,12.6), V(-.1,2.85,-.4), 42],
 [o.n7-.3, V(.2,3.8,12.6), V(-.1,2.85,-.4), 42],
 [o.n7+.4, V(.9,3.0,12.0), V(-.25,2.35,-.2), 44],
 [o.n8-.1, V(.9,3.0,12.0), V(-.25,2.35,-.2), 44],
 [o.n8+.9, V(-2.6,3.6,14.6), V(0,2.75,0), 42],
 [C.END, V(3.0,3.9,14.2), V(0,2.75,0), 42]];
const camDur=[0,1.1,.7,1.2,.7,.5,0,.7,0,1.0,5.0];
function camEm(t){ let k=0; while(k<CK.length-1&&CK[k+1][0]<=t) k++;
  const A=CK[Math.max(0,k-1)], B=CK[k]; const d=camDur[k]||0; const p=k===0?1:(d?eio((t-B[0])/d):1);
  if(k===CK.length-1||true){ }
  return [A[1].clone().lerp(B[1],p), A[2].clone().lerp(B[2],p), mix(A[3],B[3],p)]; }
// na última chave interpola contínuo até o fim
function camFinal(t){ const n=CK.length; const A=CK[n-2], B=CK[n-1]; const p=eio((t-A[0])/(B[0]-A[0])); return [A[1].clone().lerp(B[1],p),A[2].clone().lerp(B[2],p),mix(A[3],B[3],p)];}
// ---------- 2D ----------
function proj(v){ const p=v.clone().project(cam); return [(p.x+1)/2*W,(1-p.y)/2*H]; }
function rr(x,y,w,h,r){ X.beginPath(); X.moveTo(x+r,y); X.arcTo(x+w,y,x+w,y+h,r); X.arcTo(x+w,y+h,x,y+h,r); X.arcTo(x,y+h,x,y,r); X.arcTo(x,y,x+w,y,r); X.closePath(); }
const FICHAS=[ // [início, fim, nº, título, linha 1, linha 2, extra]
 [C.MOBO, o.n3-.45, 1, 'PLACA-MÃE', 'Liga todas as peças entre si', 'Soquete · memória · PCIe · M.2'],
 [o.n3+.3, o.n4-.45, 2, 'PROCESSADOR (CPU)', 'Executa as instruções dos programas', 'Vários núcleos trabalhando juntos'],
 [o.n4+.3, o.n5-.45, 3, 'MEMÓRIA RAM', 'Guarda o que está aberto agora', 'Apaga tudo quando desliga'],
 [o.n5+.3, o.n6-.45, 4, 'SSD  /  HD', 'Guarda o sistema e os arquivos', 'Os dados ficam mesmo desligado'],
 [o.n6+.3, o.n7-.45, 5, 'PLACA DE VÍDEO (GPU)', 'Gera a imagem da tela', 'Tem memória própria (VRAM)'],
 [o.n7+.3, o.n8-.35, 6, 'FONTE', 'Converte a energia da tomada', 'Corrente alternada → contínua', 'onda']];
function ficha(t){ for(const f of FICHAS){ if(t<f[0]||t>f[1]) continue;
  const a=jan(t,f[0],f[1],.35,.3), sx=mix(-80,0,eo((t-f[0])/.45)); const x=70+sx, y=330, w=W-140, h=262;
  X.save(); X.globalAlpha=a; X.fillStyle='rgba(6,14,24,.86)'; rr(x,y,w,h,26); X.fill(); X.strokeStyle=ACC; X.lineWidth=4; X.stroke();
  X.fillStyle=ACC; rr(x,y,14,h,7); X.fill();
  X.font='700 34px Inter, sans-serif'; X.fillStyle=ACC; X.fillText('PEÇA DESCOBERTA  '+f[2]+'/6',x+46,y+58);
  // barra de progresso
  for(let i=0;i<6;i++){ X.fillStyle=i<f[2]?ACC:'rgba(94,200,242,.22)'; rr(x+w-46-(6-i)*40,y+34,30,14,5); X.fill(); }
  X.font='800 64px Inter, sans-serif'; X.fillStyle='#fff'; X.fillText(f[3],x+46,y+132);
  X.font='600 40px Inter, sans-serif'; X.fillStyle='#e8f4fb'; X.fillText(f[4],x+46,y+192);
  X.font='500 34px Inter, sans-serif'; X.fillStyle='rgba(200,225,240,.85)'; X.fillText(f[5],x+46,y+238);
  if(f[6]==='onda'){ const bx=x+w-250, by=y+120; X.strokeStyle='#ffd23f'; X.lineWidth=6; X.lineCap='round'; X.beginPath();
    for(let i=0;i<=80;i++){ const xx=bx+i, yy=by+Math.sin(i/80*Math.PI*4-t*6)*24; i?X.lineTo(xx,yy):X.moveTo(xx,yy);} X.stroke();
    X.strokeStyle='#fff'; X.beginPath(); X.moveTo(bx+96,by); X.lineTo(bx+130,by); X.moveTo(bx+118,by-12); X.lineTo(bx+130,by); X.lineTo(bx+118,by+12); X.stroke();
    X.strokeStyle='#3ddc84'; X.beginPath(); X.moveTo(bx+146,by); X.lineTo(bx+200,by); X.stroke();
    X.font='700 24px Inter, sans-serif'; X.fillStyle='rgba(220,235,245,.9)'; X.fillText('AC',bx+28,by+58); X.fillText('DC',bx+158,by+58); }
  X.restore(); } }
// cantoneiras em volta da peça em exibição
function cantos(obj,a){ if(a<=0) return; const b=new T.Box3().setFromObject(obj); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const xx of [b.min.x,b.max.x]) for(const yy of [b.min.y,b.max.y]) for(const zz of [b.min.z,b.max.z]){ const [px,py]=proj(V(xx,yy,zz)); x0=Math.min(x0,px); y0=Math.min(y0,py); x1=Math.max(x1,px); y1=Math.max(y1,py);}
  const pad=26, L=46; x0-=pad; y0-=pad; x1+=pad; y1+=pad; X.save(); X.globalAlpha=a; X.strokeStyle=ACC; X.lineWidth=6; X.lineCap='round'; X.shadowColor=ACC; X.shadowBlur=14;
  for(const [cx,cy,sx,sy] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){ X.beginPath(); X.moveTo(cx,cy+sy*L); X.lineTo(cx,cy); X.lineTo(cx+sx*L,cy); X.stroke(); } X.restore(); }
// cursor do "jogo"
const CLIQ=[ // [t do clique, alvo (função -> Vector3)]
 [o.n3-.2, ()=>COOL.g.getWorldPosition(V()).add(V(0,0,.6))],
 [o.n4-.2, ()=>RAMS[0].g.getWorldPosition(V())],
 [o.n5-.2, ()=>SSD.g.getWorldPosition(V())],
 [C.HD-.25, ()=>HD.g.getWorldPosition(V())],
 [o.n6-.2, ()=>GPU.g.getWorldPosition(V()).add(V(.6,0,.4))],
 [o.n7-.2, ()=>PSU.g.getWorldPosition(V()).add(V(0,.3,.4))]];
let curPos=[W*.72,H*.62];
function cursor(t){ if(t<o.n3-1.2||t>o.n8-.2) return;
  let k=-1; for(let i=0;i<CLIQ.length;i++) if(t>=CLIQ[i][0]-.55) k=i; if(k<0) k=0;
  const c=CLIQ[k]; const alvo=proj(c[1]()); const ini=k?proj(CLIQ[k-1][1]()):[W*.78,H*.66];
  const p=eio((t-(c[0]-.55))/.42); let x=mix(ini[0],alvo[0],p), y=mix(ini[1],alvo[1],p);
  if(k>0&&t<c[0]-.55){ x=ini[0]; y=ini[1]; }
  const pr=t>c[0]-.05&&t<c[0]+.12; const s=pr?.88:1;
  // ondinha do clique
  const d=t-c[0]; if(d>0&&d<.5){ X.save(); X.strokeStyle='rgba(94,200,242,'+(1-d/.5)+')'; X.lineWidth=6; X.beginPath(); X.arc(x,y,20+d*160,0,7); X.stroke(); X.restore(); }
  X.save(); X.translate(x,y); X.scale(s*1.35,s*1.35); X.shadowColor='rgba(0,0,0,.6)'; X.shadowBlur=10;
  X.beginPath(); X.moveTo(0,0); X.lineTo(0,52); X.lineTo(13,40); X.lineTo(23,62); X.lineTo(32,58); X.lineTo(22,37); X.lineTo(39,37); X.closePath();
  X.fillStyle='#fff'; X.fill(); X.lineWidth=3.5; X.strokeStyle='#0a1520'; X.stroke(); X.restore(); }
// ---------- pulsos de energia (fonte) ----------
const GLOW=tex(64,64,(x)=>{ const g=x.createRadialGradient(32,32,0,32,32,32); g.addColorStop(0,'rgba(255,255,230,1)'); g.addColorStop(.3,'rgba(255,220,90,.7)'); g.addColorStop(1,'rgba(255,200,60,0)'); x.fillStyle=g; x.fillRect(0,0,64,64); });
const PULS=[]; for(let i=0;i<18;i++){ const s=new T.Sprite(new T.SpriteMaterial({map:GLOW,transparent:true,depthTest:false,blending:T.AdditiveBlending})); s.scale.set(.35,.35,1); s.visible=false; S.add(s); PULS.push(s); }
// ---------- render por tempo ----------
const tmpQ=new T.Quaternion(), tmpE=new T.Quaternion();
let pal=null;
window.render=(t)=>{
  // câmera
  let [cp,ct,fov]=t>=CK[CK.length-2][0]?camFinal(t):camEm(t);
  cp.x+=Math.sin(t*.6)*.12; cp.y+=Math.sin(t*.8)*.06;
  if(t<C.PANEL+.5&&t>C.PANEL){ const s=(1-(t-C.PANEL)/.5)*.12; cp.x+=Math.sin(t*90)*s; cp.y+=Math.cos(t*77)*s; }
  cam.position.copy(cp); cam.fov=fov; cam.updateProjectionMatrix(); cam.lookAt(ct); cam.updateMatrixWorld();
  // giro do gabinete na abertura
  const giro= t<1.15 ? mix(-1.1,0,eo(t/1.15)) : 0;
  // explosão: sobe na abertura, desce no encaixe (escalonado)
  const ordem=['psu','mobo','gpu','cpu','cooler','ram0','ram1','ssd','hd'];
  for(const p of LIST){ const i=ordem.indexOf(p.name);
    let ex=eo((t-C.EXP0-i*.04)/.55); if(t>C.SNAP) ex*=1-eob((t-C.SNAP-i*.11)/.42);
    const bob=ex*Math.sin(t*1.6+i*1.3)*.08;
    const pos=p.home.clone().addScaledVector(p.exp,ex); pos.y+=bob;
    const e=EXPR[p.name]; const qe=new T.Quaternion().setFromEuler(new T.Euler(e.x*ex,e.y*ex+Math.sin(t*.9+i)*.12*ex,e.z*ex));
    const q=p.qh.clone().premultiply(qe);
    // vitrine
    let sv=0; const vw=VIT[p.name]; if(vw){ sv=eio((t-vw[0])/.55)*(1-eio((t-vw[1])/.5)); }
    if(p.name==='cooler'){ const u=eio((t-COOLUP[0])/.4)*(1-eio((t-COOLUP[1])/.4)); pos.add(V(.5*u,.9*u,2.0*u)); q.premultiply(new T.Quaternion().setFromEuler(new T.Euler(-.5*u,.4*u,0))); }
    let sc=1;
    if(sv>0){ const fwd=V(0,0,-1).applyQuaternion(cam.quaternion), up=V(0,1,0).applyQuaternion(cam.quaternion), rt=V(1,0,0).applyQuaternion(cam.quaternion);
      const sp=cam.position.clone().addScaledVector(fwd,8.0).addScaledVector(up,.35);
      const of=OFFS[p.name]; if(of){ sp.addScaledVector(rt,of.x).addScaledVector(up,of.y-.7);}
      pos.lerp(sp,sv); const sh=SHOW[p.name]; const spin=(t-vw[0])*.55;
      const qs=cam.quaternion.clone().multiply(new T.Quaternion().setFromEuler(sh.q)).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.sin(spin)*.6));
      if(p.name==='gpu'||p.name==='psu'){ qs.copy(cam.quaternion).multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),Math.sin(spin)*.5)).multiply(new T.Quaternion().setFromEuler(sh.q)); }
      q.slerp(qs,sv); sc=mix(1,sh.s,sv); }
    p.g.position.copy(pos); p.g.quaternion.copy(q); p.g.scale.setScalar(sc); p.sv=sv;
    // gira o conjunto todo na abertura
    if(giro){ p.g.position.applyAxisAngle(V(0,1,0),giro); p.g.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),giro)); }
  }
  caseP.g.rotation.y=giro; caseP.g.position.set(0,0,0);
  for(const c of CAB) c.m.rotation.y=giro;
  // tampa de vidro sai voando
  const gp=cl((t-C.PANEL)/.55); caseP.glass.visible=gp<1; caseP.glass.position.set(Math.sin(giro)*1.02+gp*2.5, 2.3+gp*1.5, Math.cos(giro)*1.02+eo(gp)*7); caseP.glass.rotation.set(-gp*1.2,giro+gp*.8,gp*.5); caseP.glass.material.opacity=.55*(1-gp);
  // cabos somem enquanto explodido
  const exAll=eo((t-C.EXP0)/.4)*(1-eob((t-C.SNAP-.6)/.4)); for(const c of CAB) c.m.visible=exAll<.15;
  // ventoinhas e disco
  for(const f of caseP.fans) f.rotation.z=t*9; COOL.fan.rotation.z=t*11; for(const f of GPU.fans) f.rotation.z=t*(t>o.n6&&t<o.n7?16:6);
  HD.plat.rotation.y=t*(t>C.HD?30:0); HD.arm.rotation.z=t>C.HD+.4?Math.sin((t-C.HD)*5)*.35:0;
  // foco: escurece o resto
  const FW=[[C.MOBO-.2,o.n3-.3,['mobo']],[o.n3-.15,o.n4-.4,['cpu']],[o.n4-.15,o.n5-.4,['ram0','ram1']],[o.n5-.15,o.n6-.4,['ssd','hd']],[o.n6-.15,o.n7-.4,['gpu']],[o.n7-.15,o.n8-.3,['psu','mobo','gpu','cpu','cooler','ram0','ram1','ssd']]];
  let foco=0; for(const w of FW) foco=Math.max(foco,jan(t,w[0],w[1],.3,.3));
  for(const p of [caseP,...LIST]){ let dm=0; for(const w of FW) if(!w[2].includes(p.name)) dm=Math.max(dm,jan(t,w[0],w[1],.3,.3)); p.dim=dm;
    const k=1-.62*p.dim; for(const m of p.mats){ if(m.userData.base) m.color.copy(m.userData.base).multiplyScalar(k);
      if(m!==MB.pcb&&m.emissive&&m.userData.emi===undefined) m.userData.emi=m.emissiveIntensity;
      if(m!==MB.pcb&&m.emissive) m.emissiveIntensity=(m.userData.emi||0)*k; } }
  cabM.color.setHex(0x0d0e11);
  // trilhas acendendo na placa-mãe
  const tg=jan(t,C.MOBO,o.n3-.4,.3,.4); glowTrilhas(((t-C.MOBO)*.45)%1,tg); MB.pcb.emissiveIntensity=tg*1.6;
  fill.intensity=.4+.8*foco;
  // pulsos de energia pelos cabos
  const pon=t>C.TOMADA-.2&&t<o.n8-.3;
  PULS.forEach((s,i)=>{ const c=CAB[i%3]; s.visible=pon; if(!pon) return; const u=((t-C.TOMADA)*.7+i/18*3)%1; s.position.copy(c.cv.getPoint(cl(u))); s.position.applyAxisAngle(V(0,1,0),giro); s.material.opacity=jan(t,C.TOMADA-.2,o.n8-.3,.3,.3); });
  // render 3D
  R.render(S,cam);
  X.clearRect(0,0,W,H); X.drawImage(R.domElement,0,0);
  // chão: brilho suave
  // HUD
  // abertura: NÍVEL 1 / ABRA O PC
  if(t<C.EXP1+.6){ const a=jan(t,.15,C.EXP1+.6,.2,.4); const pop=eob((t-.15)/.35);
    X.save(); X.globalAlpha=a; X.textAlign='center'; X.translate(W/2,430); X.scale(pop,pop);
    X.font='800 54px Inter, sans-serif'; X.fillStyle=ACC; X.fillText('NÍVEL 1',0,-40);
    X.font='900 120px Inter, sans-serif'; X.lineWidth=14; X.strokeStyle='rgba(4,10,18,.9)'; X.strokeText('ABRA O PC',0,80); X.fillStyle='#fff'; X.fillText('ABRA O PC',0,80); X.restore(); }
  // flash da tampa
  { const d=t-C.PANEL; if(d>0&&d<.25){ X.fillStyle='rgba(220,240,255,'+(.55*(1-d/.25))+')'; X.fillRect(0,0,W,H);} }
  // clarões de encaixe
  { const d=t-C.SNAP-.35; if(d>0&&d<1.1){ for(let i=0;i<9;i++){ const q=d-i*.11; if(q<0||q>.35) continue; const p=[PSU,MB,GPU,CPU,COOL,RAMS[0],RAMS[1],SSD,HD][i]; const [x,y]=proj(p.home);
      X.save(); X.globalAlpha=1-q/.35; X.strokeStyle=ACC; X.lineWidth=5; X.beginPath(); X.arc(x,y,20+q*220,0,7); X.stroke(); X.restore(); } } }
  // cantoneiras
  for(const p of LIST) if(p.sv>.6) cantos(p.g,(p.sv-.6)/.4);
  if(t>C.MOBO&&t<o.n3-.4) cantos(MB.g,jan(t,C.MOBO,o.n3-.4,.3,.3));
  if(t>o.n7&&t<o.n8-.3) cantos(PSU.g,jan(t,o.n7,o.n8-.3,.3,.3));
  ficha(t);
  // menu final: escolha o próximo nível
  if(t>o.n8-.2){ const a=cl((t-o.n8+.2)/.4); X.save(); X.globalAlpha=a; X.textAlign='center';
    X.font='800 46px Inter, sans-serif'; X.fillStyle=ACC; X.fillText('ESCOLHA O PRÓXIMO NÍVEL',W/2,372);
    const ops=['HD x SSD','MEMÓRIA RAM','PROCESSADOR','PLACA-MÃE','FONTE','NOTEBOOK'];
    const sel=Math.floor(Math.max(0,t-o.n8-.3)/.55)%6;
    ops.forEach((s,i)=>{ const cx=W/2+((i%3)-1)*318, cy=420+Math.floor(i/3)*112; const ap=eob((t-o.n8-i*.07)/.35); X.save(); X.translate(cx,cy+48); X.scale(ap,ap);
      X.fillStyle=i===sel?'rgba(94,200,242,.28)':'rgba(6,14,24,.86)'; rr(-146,-46,292,92,18); X.fill(); X.strokeStyle=i===sel?'#fff':ACC; X.lineWidth=i===sel?5:3; X.stroke();
      X.font='700 34px Inter, sans-serif'; X.fillStyle='#fff'; X.fillText(s,0,12); X.restore(); });
    X.restore(); }
  cursor(t);
  // vinheta e grão leve
  const vg=X.createRadialGradient(W/2,H*.45,H*.28,W/2,H*.5,H*.82); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.55)'); X.fillStyle=vg; X.fillRect(0,0,W,H);
  // topo escuro para a logo
  const tp=X.createLinearGradient(0,0,0,250); tp.addColorStop(0,'rgba(2,6,12,.75)'); tp.addColorStop(1,'rgba(2,6,12,0)'); X.fillStyle=tp; X.fillRect(0,0,W,250);
  if(t<.2){ X.fillStyle='rgba(0,0,0,'+(1-t/.2)+')'; X.fillRect(0,0,W,H);}
};
window.pronto=true;
</script></body></html>`;

const tipos = { '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.error('ERRO', e.message));
  pg.on('console', m => { if (m.type() === 'error') console.error('CONSOLE', m.text()); });
  await pg.route('http://local/**', r => { const f = path.join(DIR, new URL(r.request().url()).pathname);
    r.fulfill({ body: fs.readFileSync(f), contentType: tipos[path.extname(f)] || 'application/octet-stream' }); });
  await pg.route('http://pagina/', r => r.fulfill({ body: html, contentType: 'text/html' }));
  await pg.goto('http://pagina/');
  await pg.waitForFunction('window.pronto===true', null, { timeout: 60000 });
  await pg.evaluate(() => document.fonts.ready);
  const N0 = Math.round(T0 * 30), N1 = Math.round(T1 * 30);
  const lista = process.env.QUADROS ? process.env.QUADROS.split(',').map(Number) : null;
  const fr = lista ? lista.map(s => Math.round(s * 30)) : Array.from({ length: N1 - N0 }, (_, k) => N0 + k);
  // aquece o estado (o escurecimento é suavizado entre quadros)
  for (const f of fr) {
    const d = await pg.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, f / 30);
    fs.writeFileSync(path.join(out, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    if (!lista && f % 150 === 0) console.log('quadro', f);
  }
  await b.close(); console.log(fr.length, 'quadros');
})();
