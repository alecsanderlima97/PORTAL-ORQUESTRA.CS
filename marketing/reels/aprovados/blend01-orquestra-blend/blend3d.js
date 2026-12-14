// BLEND-01 "Por dentro do Orquestra Blend": cena 3D (Three.js) estilo jogo, quadro a quadro.
// Uso: node blend3d.js <saida_dir> [inicio_s fim_s]   (QUADROS=1.0,2.5 para prévia)
// Celular e itens modelados em código. As telas são ilustrações simplificadas das funções
// reais do sistema (sem dados de clientes, sem valores, sem marcas de bebida).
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
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
const C=${JSON.stringify(CUES)}; const o=C.o;
const W=1080,H=1920;
const cv=document.getElementById('c'), X=cv.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
R.setSize(W,H,false); R.setPixelRatio(1); R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=.9;
const S=new T.Scene();
const pm=new T.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
// paleta do Orquestra Blend
const AMB='#e8a83a', AMBN=0xe8a83a, GOLD='#d6a84d', LIME='#a9d95b', TXT='#f5f2ea', MUT='#a3a8aa', BG='#090b0c', SURF='#141a1d', LINE='#263035', RED='#d95b55';
function tex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; if(draw) draw(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; return t;}
{ const t=tex(4,256,(x)=>{ const g=x.createLinearGradient(0,0,0,256); g.addColorStop(0,'#1a1308'); g.addColorStop(.5,'#0b0c0d'); g.addColorStop(1,'#050606'); x.fillStyle=g; x.fillRect(0,0,4,256);}); S.background=t; }
const cam=new T.PerspectiveCamera(40,W/H,.1,200);
S.add(new T.HemisphereLight(0xfff0d6,0x101214,.55));
const key=new T.DirectionalLight(0xfff1e0,1.5); key.position.set(4,6,8); S.add(key);
const rim=new T.DirectionalLight(0xe8a83a,1.3); rim.position.set(-6,3,-5); S.add(rim);
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,p)=>a+(b-a)*p;
const eio=p=>{p=cl(p);return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}, eo=p=>1-Math.pow(1-cl(p),3), eob=p=>{p=cl(p);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)};
const jan=(t,a,b,fi=.3,fo=.3)=>cl((t-a)/fi)*cl((b-t)/fo);
const V=(a,b,c)=>new T.Vector3(a,b,c);
function mat(color,o={}){ return new T.MeshStandardMaterial(Object.assign({color,roughness:.5,metalness:.2,envMapIntensity:.55},o)); }
function box(w,h,d,m){ return new T.Mesh(new T.BoxGeometry(w,h,d),m);}
function rbox(w,h,d,r,m){ return new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),m);}
function cyl(r,h,m,seg=40,r2){ return new T.Mesh(new T.CylinderGeometry(r,r2===undefined?r:r2,h,seg),m);}
function at(o,x,y,z){o.position.set(x,y,z); return o;}
function lathe(pts,m,seg=64){ return new T.Mesh(new T.LatheGeometry(pts.map(([x,y])=>new T.Vector2(x,y)),seg),m); }
// ---------- celular ----------
const PH=new T.Group(); S.add(PH);
const PW=.78, PHH=1.6;
{ const corpo=mat(0x16181b,{metalness:.7,roughness:.3}), borda=mat(0x9a7436,{metalness:.9,roughness:.28});
  PH.add(rbox(PW,PHH,.085,.07,corpo)); PH.add(at(rbox(PW+.012,PHH+.012,.05,.07,borda),0,0,-.005));
  PH.add(at(box(.06,.16,.03,borda),PW/2+.005,.35,0)); }
const SCW=540, SCH=1140;
const scC=document.createElement('canvas'); scC.width=SCW; scC.height=SCH; const SX=scC.getContext('2d');
const scT=new T.CanvasTexture(scC); scT.encoding=T.sRGBEncoding; scT.anisotropy=8;
const SCRW=PW-.05, SCRH=(PW-.05)*SCH/SCW;
const scr=new T.Mesh(new T.PlaneGeometry(SCRW,SCRH),new T.MeshBasicMaterial({map:scT,toneMapped:false}));
scr.position.z=.0435; PH.add(scr);
function telaPt(px,py){ return scr.localToWorld(V((px/SCW-.5)*SCRW,(.5-py/SCH)*SCRH,0)); }
// ---------- itens (um por módulo) ----------
const ITENS={};
function item(nome){ const g=new T.Group(); g.visible=false; S.add(g); ITENS[nome]=g; return g; }
const aco=mat(0x2a2e33,{metalness:.85,roughness:.3}), cromo=mat(0xc9ced4,{metalness:1,roughness:.18}), ouro=mat(0xd9a441,{metalness:1,roughness:.25});
const vidro=new T.MeshPhysicalMaterial({color:0xffffff,metalness:0,roughness:.05,transparent:true,opacity:.28,clearcoat:1,envMapIntensity:.8}); vidro.depthWrite=false;
// garrafa + dosador (PDV por dose)
{ const g=item('pdv');
  const garrafa=lathe([[0,0],[.2,0],[.22,.03],[.22,.55],[.19,.68],[.08,.8],[.07,1.0],[.075,1.06],[0,1.06]],new T.MeshPhysicalMaterial({color:0x6b3a12,roughness:.08,metalness:0,transmission:0,transparent:true,opacity:.92,clearcoat:1,envMapIntensity:.9}));
  garrafa.position.set(-.18,-.5,0); g.add(garrafa);
  const rot=new T.Mesh(new T.CylinderGeometry(.226,.226,.3,48,1,true),new T.MeshBasicMaterial({map:tex(256,128,(x)=>{ x.fillStyle='#f5f2ea'; x.fillRect(0,0,256,128); x.fillStyle='#090b0c'; x.fillRect(0,20,256,6); x.fillRect(0,102,256,6); x.fillStyle=AMB; x.fillRect(96,44,64,40); }),toneMapped:false,side:T.DoubleSide}));
  rot.position.set(-.18,-.2,0); g.add(rot);
  g.add(at(cyl(.08,.08,mat(0x111316,{roughness:.6})),-.18,.6,0));
  // dosador (dois cones)
  const dos=new T.Group(); dos.add(at(cyl(.12,.16,cromo,40,.04),0,.08,0)); dos.add(at(cyl(.04,.12,cromo,40,.09),0,-.06,0)); dos.position.set(.3,.05,.1); dos.rotation.z=-.25; g.add(dos);
  // copo baixo com líquido
  const copo=lathe([[0,0],[.15,0],[.17,.26],[.16,.26],[.14,.02],[0,.02]],vidro); copo.position.set(.3,-.5,.1); g.add(copo);
  const liq=cyl(.13,.1,mat(0x8a4a14,{roughness:.1,metalness:.1,transparent:true,opacity:.85}),40,.14); liq.position.set(.3,-.43,.1); g.add(liq); g.userData.liq=liq;
  g.userData.s=.95; }
// mesa com comanda
{ const g=item('mesas'); const mad=mat(0x5a3a1e,{roughness:.6}), pret=mat(0x15181b,{metalness:.6,roughness:.35});
  g.add(at(cyl(.48,.05,mad,64),0,.1,0)); g.add(at(cyl(.035,.6,pret),0,-.22,0)); g.add(at(cyl(.22,.03,pret,48),0,-.53,0));
  const com=new T.Mesh(new T.PlaneGeometry(.26,.36),new T.MeshBasicMaterial({map:tex(200,280,(x)=>{ x.fillStyle='#f5f2ea'; x.fillRect(0,0,200,280); x.fillStyle='#090b0c'; x.font='800 30px sans-serif'; x.fillText('MESA',20,48); x.fillStyle=AMB; x.font='900 64px sans-serif'; x.fillText('07',20,118); x.fillStyle='#c9c4b8'; for(let i=0;i<5;i++) x.fillRect(20,146+i*24,150-(i%2)*40,10); }),toneMapped:false,side:T.DoubleSide}));
  com.position.set(-.12,.14,.12); com.rotation.x=-Math.PI/2+.25; com.rotation.z=.2; g.add(com);
  for(const [x,z] of [[.24,-.12],[.12,.2]]){ const cp=lathe([[0,0],[.07,0],[.08,.2],[.075,.2],[.065,.01],[0,.01]],vidro); cp.position.set(x,.125,z); g.add(cp); const l=cyl(.06,.12,mat(0xe8a83a,{roughness:.15,transparent:true,opacity:.8}),24,.07); l.position.set(x,.19,z); g.add(l); }
  g.userData.s=1; g.userData.rx=.35; }
// campainha de pedido
{ const g=item('pedidos');
  const sino=new T.Mesh(new T.SphereGeometry(.3,48,24,0,Math.PI*2,0,Math.PI/2),mat(0xd6a84d,{metalness:1,roughness:.2})); sino.position.y=-.1; g.add(sino);
  g.add(at(cyl(.4,.06,mat(0x15181b,{metalness:.5,roughness:.4}),64),0,-.13,0)); g.add(at(cyl(.03,.08,cromo),0,.23,0)); g.add(at(new T.Mesh(new T.SphereGeometry(.05,20,16),cromo),0,.28,0));
  // balão de notificação
  const bal=new T.Mesh(new T.CircleGeometry(.13,40),new T.MeshBasicMaterial({map:tex(128,128,(x)=>{ x.fillStyle=LIME; x.beginPath(); x.arc(64,64,62,0,7); x.fill(); x.fillStyle='#17250f'; x.font='900 72px sans-serif'; x.textAlign='center'; x.fillText('1',64,90); }),toneMapped:false,transparent:true}));
  bal.position.set(.32,.3,.1); g.add(bal); g.userData.bal=bal; g.userData.sino=sino; g.userData.s=1.05; g.userData.rx=.3; }
// copão em camadas (ficha técnica)
{ const g=item('ficha');
  const corpo=lathe([[0,0],[.2,0],[.27,.95],[.26,.95],[.19,.02],[0,.02]],vidro); corpo.position.y=-.5; g.add(corpo);
  const cores=[0x2a1206,0xc4561a,0xe8a83a,0xf2d47a]; const alt=[.18,.24,.22,.18]; let y=-.48;
  cores.forEach((c,i)=>{ const r0=.19+.07*((y+.5)/.95), r1=.19+.07*((y+alt[i]+.5)/.95); const m=cyl(r1-.012,alt[i],mat(c,{roughness:.2,transparent:true,opacity:.88}),40,r0-.012); m.position.y=y+alt[i]/2; m.userData.y0=y+alt[i]/2; m.userData.h=alt[i]; g.add(m); (g.userData.cam=g.userData.cam||[]).push(m); y+=alt[i]; });
  // gelo
  for(let i=0;i<5;i++){ const c=rbox(.09,.09,.09,.015,new T.MeshPhysicalMaterial({color:0xffffff,roughness:.1,transparent:true,opacity:.55,clearcoat:1})); c.position.set(Math.sin(i*2.1)*.1,.3+Math.cos(i*1.7)*.04,Math.cos(i*2.1)*.1); c.rotation.set(i,i*.7,i*.3); g.add(c); }
  const can=cyl(.018,.9,mat(0x111316,{roughness:.5})); can.position.set(.1,.25,0); can.rotation.z=-.2; g.add(can);
  g.userData.s=.95; }
// moedas + nota (financeiro)
{ const g=item('financeiro');
  for(let i=0;i<7;i++) g.add(at(cyl(.2,.05,ouro,48),-.2+(i%2)*.012,-.35+i*.055,0));
  const nota=new T.Mesh(new T.PlaneGeometry(.42,.6),new T.MeshBasicMaterial({map:tex(210,300,(x)=>{ x.fillStyle='#f5f2ea'; x.fillRect(0,0,210,300); x.fillStyle='#090b0c'; x.font='800 22px sans-serif'; x.fillText('COMPRA',18,36); x.fillStyle='#c9c4b8'; for(let i=0;i<6;i++) x.fillRect(18,58+i*28,170-(i%3)*30,10); x.fillStyle=AMB; x.fillRect(18,236,174,10); x.fillStyle=LIME; x.fillRect(18,262,120,10); }),toneMapped:false,side:T.DoubleSide}));
  nota.position.set(.25,0,-.05); nota.rotation.set(0,-.25,.12); g.add(nota);
  const c2=cyl(.2,.05,ouro,48); c2.rotation.x=Math.PI/2; c2.position.set(-.05,.3,.15); g.add(c2); g.userData.moeda=c2; g.userData.s=1; }
// roleta de prêmios
{ const g=item('roleta');
  const fatias=8; const roda=new T.Group();
  const face=new T.Mesh(new T.CircleGeometry(.55,96),new T.MeshBasicMaterial({map:tex(512,512,(x)=>{ const cs=[AMB,'#141a1d',LIME,'#141a1d',GOLD,'#141a1d','#f5f2ea','#141a1d'];
     for(let i=0;i<fatias;i++){ x.fillStyle=cs[i]; x.beginPath(); x.moveTo(256,256); x.arc(256,256,256,i/fatias*Math.PI*2,(i+1)/fatias*Math.PI*2); x.fill(); }
     x.fillStyle='#090b0c'; x.beginPath(); x.arc(256,256,40,0,7); x.fill();
     x.save(); x.translate(256,256); for(let i=0;i<fatias;i++){ x.save(); x.rotate((i+.5)/fatias*Math.PI*2); x.fillStyle=i%2?AMB:'#090b0c'; x.font='900 34px sans-serif'; x.textAlign='center'; x.fillText('★',170,12); x.restore(); } x.restore(); }),toneMapped:false}));
  face.position.z=.031; roda.add(face); const disco=cyl(.56,.06,mat(0x15181b,{metalness:.5}),96); disco.rotation.x=Math.PI/2; roda.add(disco);
  for(let i=0;i<16;i++){ const a=i/16*Math.PI*2; roda.add(at(new T.Mesh(new T.SphereGeometry(.028,12,10),mat(0x2a2608,{emissive:i%2?AMBN:0xf5f2ea,emissiveIntensity:1.3})),Math.cos(a)*.6,Math.sin(a)*.6,.03)); }
  const aro=new T.Mesh(new T.TorusGeometry(.6,.035,12,96),ouro); roda.add(aro); g.add(roda); g.userData.roda=roda;
  const pino=new T.Mesh(new T.ConeGeometry(.07,.16,24),mat(0xd95b55,{roughness:.4})); pino.rotation.z=Math.PI; pino.position.set(0,.7,.05); g.add(pino);
  g.add(at(box(.08,.5,.08,aco),0,-.82,-.05)); g.add(at(rbox(.5,.05,.3,.02,aco),0,-1.07,-.05)); g.userData.s=.85; }
// TV (modo TV)
const TW=1.25, TH=.72;
const tvC=document.createElement('canvas'); tvC.width=800; tvC.height=460; const TVX=tvC.getContext('2d'); const tvT=new T.CanvasTexture(tvC); tvT.encoding=T.sRGBEncoding;
{ const g=item('tv'); g.add(rbox(TW+.06,TH+.06,.06,.02,mat(0x111316,{metalness:.6,roughness:.35})));
  const tela=new T.Mesh(new T.PlaneGeometry(TW,TH),new T.MeshBasicMaterial({map:tvT,toneMapped:false})); tela.position.z=.032; g.add(tela);
  g.add(at(box(.06,.55,.06,aco),0,-.62,-.04)); g.add(at(rbox(.6,.04,.3,.02,aco),0,-.9,-.04)); g.userData.s=1; }
// ---------- tela do celular ----------
function rr(x,y,w,h,r,ctx=SX){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function txt(s,x,y,font,cor,al='left',ctx=SX){ ctx.font=font; ctx.fillStyle=cor; ctx.textAlign=al; ctx.fillText(s,x,y); ctx.textAlign='left'; }
function chip(x,y,s,cor,fundo,ctx=SX){ ctx.font='800 19px Inter, sans-serif'; const w=ctx.measureText(s).width+26; ctx.fillStyle=fundo; rr(x,y,w,34,17,ctx); ctx.fill(); ctx.fillStyle=cor; ctx.fillText(s,x+13,y+24); return w; }
function check(x,y,ok){ SX.save(); SX.strokeStyle=ok?LIME:LINE; SX.lineWidth=4; rr(x,y,34,34,9); SX.stroke(); if(ok){ SX.fillStyle=LIME; rr(x,y,34,34,9); SX.fill(); SX.strokeStyle='#17250f'; SX.lineWidth=5; SX.lineCap='round'; SX.beginPath(); SX.moveTo(x+8,y+18); SX.lineTo(x+15,y+25); SX.lineTo(x+27,y+10); SX.stroke(); } SX.restore(); }
function topo(titulo,sub){ SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); txt('22:41',34,42,'600 20px Inter, sans-serif',MUT);
  SX.fillStyle=MUT; rr(SCW-74,28,40,18,5); SX.fill();
  txt(sub||'ORQUESTRA BLEND',34,104,'800 18px Inter, sans-serif',AMB); txt(titulo,34,148,'800 40px Inter, sans-serif',TXT); }
function card(x,y,w,h,borda){ SX.fillStyle=SURF; rr(x,y,w,h,20); SX.fill(); if(borda){ SX.strokeStyle=borda; SX.lineWidth=3; SX.stroke(); } }
function botao(x,y,w,h,s,ap=1,cor=AMB){ SX.save(); SX.translate(x+w/2,y+h/2); SX.scale(ap,ap); SX.fillStyle=cor; rr(-w/2,-h/2,w,h,h/2); SX.fill(); txt(s,0,9,'800 24px Inter, sans-serif','#090b0c','center'); SX.restore(); }
function barra(x,y,w,v,cor){ SX.fillStyle=LINE; rr(x,y,w,14,7); SX.fill(); SX.fillStyle=cor; rr(x,y,Math.max(14,w*v),14,7); SX.fill(); }
function nav(ativo){ SX.fillStyle='#060708'; SX.fillRect(0,SCH-96,SCW,96); SX.strokeStyle=LINE; SX.lineWidth=2; SX.beginPath(); SX.moveTo(0,SCH-96); SX.lineTo(SCW,SCH-96); SX.stroke();
  ['Balcão','Mesas','Pedidos','Gestão'].forEach((s,i)=>{ const x=SCW/8+i*SCW/4; SX.fillStyle=i===ativo?AMB:'#4a5054'; SX.beginPath(); SX.arc(x,SCH-62,9,0,7); SX.fill(); txt(s,x,SCH-24,'700 17px Inter, sans-serif',i===ativo?AMB:'#6d7478','center'); }); }
// QR ilustrativo (padrão decorativo, não é um código lido de verdade)
const QRM=[]; { let s=23; const r=()=>{s=(s*16807)%2147483647; return s/2147483647;}; for(let i=0;i<25;i++){ QRM.push([]); for(let j=0;j<25;j++) QRM[i].push(r()<.47); } }
function desenhaQR(ctx,x,y,s){ const c=s/25; ctx.fillStyle='#f5f2ea'; ctx.fillRect(x-c,y-c,s+2*c,s+2*c); ctx.fillStyle='#090b0c';
  const fin=(i,j)=>(i<7&&j<7)||(i<7&&j>17)||(i>17&&j<7);
  for(let i=0;i<25;i++) for(let j=0;j<25;j++){ if(fin(i,j)) continue; if(QRM[i][j]) ctx.fillRect(x+j*c,y+i*c,c+.5,c+.5); }
  for(const [i,j] of [[0,0],[0,18],[18,0]]){ ctx.fillRect(x+j*c,y+i*c,7*c,7*c); ctx.fillStyle='#f5f2ea'; ctx.fillRect(x+(j+1)*c,y+(i+1)*c,5*c,5*c); ctx.fillStyle='#090b0c'; ctx.fillRect(x+(j+2)*c,y+(i+2)*c,3*c,3*c); } }
const TELAS={
 splash(t){ SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); const g=SX.createRadialGradient(SCW/2,SCH*.42,10,SCW/2,SCH*.42,360); g.addColorStop(0,'rgba(232,168,58,.35)'); g.addColorStop(1,'rgba(232,168,58,0)'); SX.fillStyle=g; SX.fillRect(0,0,SCW,SCH);
   txt('ORQUESTRA',SCW/2,SCH*.42,'800 46px Inter, sans-serif',TXT,'center'); txt('BLEND',SCW/2,SCH*.42+100,'900 104px Inter, sans-serif',AMB,'center');
   SX.fillStyle=LINE; rr(120,SCH*.62,SCW-240,10,5); SX.fill(); SX.fillStyle=AMB; rr(120,SCH*.62,(SCW-240)*cl((t-.4)/(o.n2-1.2)),10,5); SX.fill(); },
 pdv(t){ topo('Balcão','PONTO DE VENDA');
   // alternância unidade x dose
   const dose=t>C.DOSE-.1; SX.fillStyle=SURF; rr(30,182,SCW-60,64,32); SX.fill(); SX.fillStyle=AMB; rr(dose?SCW/2:34,186,SCW/2-38,56,28); SX.fill();
   txt('Unidade',SCW/4+8,224,'800 22px Inter, sans-serif',dose?MUT:'#090b0c','center'); txt('Dose (ml)',SCW*3/4-8,224,'800 22px Inter, sans-serif',dose?'#090b0c':MUT,'center');
   const P=['Destilado','Energético','Copão','Long neck','Gelo','Narguilé'];
   P.forEach((n,i)=>{ const x=30+(i%2)*(SCW/2-15), y=272+Math.floor(i/2)*150, w=SCW/2-45; const on=i===0&&t>C.DOSE&&t<C.BAIXA+.6; card(x,y,w,132,on?AMB:null);
     SX.fillStyle=['#6b3a12','#2f5d1d','#c4561a','#3a2a12','#cfd8dc','#4a3a5a'][i]; rr(x+18,y+18,46,46,12); SX.fill();
     txt(n,x+18,y+100,'800 23px Inter, sans-serif',TXT); });
   // carrinho e estoque
   const y=740; card(30,y,SCW-60,250,null); txt('Pedido no balcão',58,y+46,'800 24px Inter, sans-serif',TXT);
   const add=t>C.DOSE+.2; if(add){ txt('1 × Destilado · dose',58,y+92,'700 22px Inter, sans-serif',TXT); }
   txt('Estoque',58,y+150,'700 21px Inter, sans-serif',MUT); const b=t>C.BAIXA?eo((t-C.BAIXA)/.5):0; barra(58,y+166,SCW-116,mix(.72,.64,b),b>0&&b<1?LIME:GOLD);
   if(b>0&&t<C.BAIXA+1.4) { SX.save(); SX.globalAlpha=cl(1-(t-C.BAIXA-.8)/.6); txt('baixa automática',SCW-58,y+150,'800 20px Inter, sans-serif',LIME,'right'); SX.restore(); }
   botao(58,y+196-8,SCW-116,52,'Confirmar venda',t>C.BAIXA-.25&&t<C.BAIXA-.05?.94:1);
   nav(0); },
 mesas(t){ topo('Mesas e comandas','SALÃO');
   for(let i=0;i<8;i++){ const x=30+(i%4)*120, y=190+Math.floor(i/4)*140; const st=[1,0,2,1,0,1,0,0][i]; const open=i===6&&t>C.MESAS+.8; const s2=open?1:st;
     SX.fillStyle=s2===1?'rgba(232,168,58,.18)':s2===2?'rgba(169,217,91,.14)':SURF; rr(x,y,108,124,18); SX.fill(); SX.strokeStyle=s2===1?AMB:s2===2?LIME:LINE; SX.lineWidth=3; SX.stroke();
     txt(String(i+1).padStart(2,'0'),x+54,y+66,'900 38px Inter, sans-serif',TXT,'center'); txt(s2===1?'ocupada':s2===2?'reservada':'livre',x+54,y+102,'700 17px Inter, sans-serif',s2===1?AMB:s2===2?LIME:MUT,'center'); }
   // caixa
   const y=500; const ab=t>C.CAIXA-.1, ok=t>C.CONF; card(30,y,SCW-60,330,ok?LIME:null);
   txt('Caixa',58,y+52,'800 30px Inter, sans-serif',TXT); chip(SCW-58-(ok?150:(ab?140:150)),y+24,ok?'CONFERIDO':ab?'ABERTO':'FECHADO',ok?'#17250f':'#090b0c',ok?LIME:ab?AMB:MUT);
   [['Dinheiro',.55],['Pix',.8],['Cartão',.6]].forEach(([n,v],i)=>{ txt(n,58,y+110+i*58,'700 21px Inter, sans-serif',MUT); barra(200,y+98+i*58,SCW-258,ab?v*eo((t-C.CAIXA)/.8):0,GOLD); });
   if(ok){ SX.save(); SX.globalAlpha=cl((t-C.CONF)/.3); txt('Caixa batendo.',58,y+296,'800 26px Inter, sans-serif',LIME); SX.restore(); }
   nav(1); },
 pedidos(t){ topo('Pedidos','PEDIDOS PELO APP');
   const chega=eob((t-C.PAINEL+.3)/.45); if(t>C.PAINEL-.3){ SX.save(); SX.translate(0,(1-chega)*-160); SX.globalAlpha=cl((t-C.PAINEL+.3)/.25);
     card(30,186,SCW-60,200,AMB); chip(58,206,'NOVO','#090b0c',LIME); txt('Pedido pelo app',58,290,'800 30px Inter, sans-serif',TXT);
     txt('2 itens · entrega',58,334,'600 21px Inter, sans-serif',MUT); SX.restore(); }
   const E=[['Aceitar pedido',C.ACE],['Começar preparo',C.PRE],['Marcar como pronto',C.PRO],['Saiu para entrega',C.ENT]];
   E.forEach(([n,tt],i)=>{ const y=420+i*118, on=t>tt; card(30,y,SCW-60,100,on&&t<(E[i+1]?E[i+1][1]:tt+1.2)?AMB:null);
     SX.fillStyle=on?AMB:LINE; SX.beginPath(); SX.arc(78,y+50,20,0,7); SX.fill(); if(on){ SX.strokeStyle='#090b0c'; SX.lineWidth=5; SX.lineCap='round'; SX.beginPath(); SX.moveTo(68,y+50); SX.lineTo(76,y+58); SX.lineTo(90,y+42); SX.stroke(); }
     txt(n,118,y+60,'800 25px Inter, sans-serif',on?TXT:MUT); if(i<3){ SX.fillStyle=t>E[i+1][1]?AMB:LINE; SX.fillRect(76,y+72,4,64); } });
   nav(2); },
 ficha(t){ topo('Ficha técnica','ESTOQUE');
   card(30,186,SCW-60,120,AMB); SX.fillStyle='#c4561a'; rr(54,208,76,76,16); SX.fill(); txt('Copão',150,252,'800 32px Inter, sans-serif',TXT); txt('produto do cardápio',150,284,'600 19px Inter, sans-serif',MUT);
   const I=[['Destilado',GOLD],['Energético',LIME],['Suco',AMB],['Gelo','#cfd8dc']];
   I.forEach(([n,c],i)=>{ const y=336+i*96, a=cl((t-C.FICHA-.2-i*.25)/.3); SX.save(); SX.globalAlpha=.25+.75*a; card(30,y,SCW-60,80,null); SX.fillStyle=c; rr(54,y+24,32,32,8); SX.fill(); txt(n,104,y+50,'700 24px Inter, sans-serif',TXT); barra(SCW-226,y+33,170,a*(.3+.15*i),c); SX.restore(); });
   const v=cl((t-C.INSUMO)/.4); if(v>0){ SX.save(); SX.globalAlpha=v; card(30,738,SCW-60,150,LIME); txt('Cada venda baixa',58,794,'800 26px Inter, sans-serif',LIME); txt('os insumos da ficha.',58,834,'800 26px Inter, sans-serif',LIME); SX.restore(); }
   nav(3); },
 financeiro(t){ topo('Compras','FINANCEIRO');
   card(30,186,SCW-60,110,null); txt('Compra de fornecedor',58,232,'800 24px Inter, sans-serif',TXT); txt('itens · nota · vencimento',58,268,'600 19px Inter, sans-serif',MUT); chip(SCW-160,214,'PAGA','#17250f',LIME);
   const y=326; card(30,y,SCW-60,420,AMB); txt('Por dose',58,y+52,'800 28px Inter, sans-serif',TXT);
   const c=cl((t-C.CUSTO+.2)/.6), p=cl((t-C.PRECO+.2)/.6);
   txt('Custo da dose',58,y+120,'700 22px Inter, sans-serif',MUT); SX.fillStyle=LINE; rr(58,y+138,SCW-116,40,12); SX.fill(); SX.fillStyle=RED; rr(58,y+138,(SCW-116)*.34*eo(c),40,12); SX.fill();
   txt('Preço de venda',58,y+230,'700 22px Inter, sans-serif',MUT); SX.fillStyle=LINE; rr(58,y+248,SCW-116,40,12); SX.fill(); SX.fillStyle=LIME; rr(58,y+248,(SCW-116)*.86*eo(p),40,12); SX.fill();
   if(p>.6){ SX.save(); SX.globalAlpha=cl((p-.6)/.4); SX.strokeStyle=AMB; SX.setLineDash([8,8]); SX.lineWidth=3; const x0=58+(SCW-116)*.34, x1=58+(SCW-116)*.86; SX.beginPath(); SX.moveTo(x0,y+330); SX.lineTo(x1,y+330); SX.stroke(); SX.setLineDash([]);
     txt('margem',(x0+x1)/2,y+372,'800 24px Inter, sans-serif',AMB,'center'); SX.restore(); }
   nav(3); },
 roleta(t){ const sort=t>C.SORTEIO-.2; topo(sort?'Sorteio ao vivo':'Roleta de prêmios','PORTAL DO CLIENTE');
   if(!sort){ card(30,190,SCW-60,520,AMB); // roleta 2D pequena
     SX.save(); SX.translate(SCW/2,420); SX.rotate((t-C.ROLETA)*(t>C.ROLETA?Math.max(0,6-(t-C.ROLETA)*3):0)); for(let i=0;i<8;i++){ SX.fillStyle=[AMB,SURF,LIME,SURF,GOLD,SURF,TXT,SURF][i]; SX.beginPath(); SX.moveTo(0,0); SX.arc(0,0,170,i/8*Math.PI*2,(i+1)/8*Math.PI*2); SX.fill(); } SX.restore();
     SX.fillStyle=RED; SX.beginPath(); SX.moveTo(SCW/2-16,230); SX.lineTo(SCW/2+16,230); SX.lineTo(SCW/2,262); SX.fill();
     txt('Um giro grátis por dia',SCW/2,650,'700 22px Inter, sans-serif',MUT,'center');
     botao(30,740,SCW-60,76,'GIRAR A ROLETA',t>C.ROLETA-.25&&t<C.ROLETA-.05?.94:1); }
   else { const q=cl((t-C.QR+.3)/.4); SX.save(); SX.globalAlpha=1; card(30,190,SCW-60,470,LIME); txt('Você está no sorteio!',SCW/2,262,'800 30px Inter, sans-serif',LIME,'center');
     txt('acompanhe no telão',SCW/2,302,'600 21px Inter, sans-serif',MUT,'center'); SX.globalAlpha=.25+.75*q; desenhaQR(SX,SCW/2-120,340,240); SX.restore();
     if(q>0){ const ly=340+((t*1.3)%1)*240; SX.fillStyle='rgba(232,168,58,.75)'; SX.fillRect(SCW/2-130,ly,260,4); } }
   SX.fillStyle='#060708'; SX.fillRect(0,SCH-96,SCW,96); },
 tv(t){ topo('Modo TV','EXPERIÊNCIA'); card(30,190,SCW-60,300,AMB); txt('Abrir o Modo TV',58,250,'800 28px Inter, sans-serif',TXT); txt('cardápio, destaques e campanhas',58,288,'600 20px Inter, sans-serif',MUT);
   SX.fillStyle='#000'; rr(58,316,SCW-116,150,12); SX.fill(); SX.strokeStyle=AMB; SX.lineWidth=3; SX.stroke(); txt('TV',SCW/2,404,'900 40px Inter, sans-serif',AMB,'center');
   nav(3); },
 fim(t){ TELAS.splash(o.n2); }
};
function telaTV(t){ const x=TVX; const fases=[['NO CARDÁPIO',C.CARD-.4],['PRODUTOS EM DESTAQUE',C.DEST],['CAMPANHA DA CASA',C.CAMP]]; let k=0; fases.forEach((f,i)=>{ if(t>=f[1]) k=i; });
  x.fillStyle=BG; x.fillRect(0,0,800,460); const g=x.createLinearGradient(0,0,800,460); g.addColorStop(0,'rgba(232,168,58,.18)'); g.addColorStop(1,'rgba(232,168,58,0)'); x.fillStyle=g; x.fillRect(0,0,800,460);
  txt('ORQUESTRA BLEND',30,46,'800 24px Inter, sans-serif',AMB,'left',x); txt('A noite começa aqui.',770,46,'600 22px Inter, sans-serif',MUT,'right',x);
  txt(fases[k][0],30,112,'900 42px Inter, sans-serif',TXT,'left',x);
  if(k===0){ ['Copão','Destilado · dose','Long neck','Narguilé'].forEach((s,i)=>{ x.fillStyle=SURF; rr(30+(i%2)*380,140+Math.floor(i/2)*150,360,130,16,x); x.fill(); x.fillStyle=['#c4561a','#6b3a12','#3a2a12','#4a3a5a'][i]; rr(50+(i%2)*380,160+Math.floor(i/2)*150,90,90,14,x); x.fill(); txt(s,160+(i%2)*380,214+Math.floor(i/2)*150,'800 28px Inter, sans-serif',TXT,'left',x); }); }
  if(k===1){ const p=eob((t-C.DEST)/.5); x.save(); x.translate(400,290); x.scale(p,p); x.fillStyle=SURF; rr(-350,-140,700,280,22,x); x.fill(); x.strokeStyle=AMB; x.lineWidth=5; x.stroke(); x.fillStyle='#c4561a'; rr(-320,-110,220,220,20,x); x.fill(); txt('Copão da casa',-70,-20,'900 46px Inter, sans-serif',TXT,'left',x); txt('destaque da noite',-70,30,'700 28px Inter, sans-serif',AMB,'left',x); x.restore(); }
  if(k===2){ const p=eob((t-C.CAMP)/.5); x.save(); x.translate(400,290); x.scale(p,p); const gg=x.createLinearGradient(-350,0,350,0); gg.addColorStop(0,'#e8a83a'); gg.addColorStop(1,'#a9d95b'); x.fillStyle=gg; rr(-350,-140,700,280,22,x); x.fill(); txt('Campanha publicada',0,-10,'900 50px Inter, sans-serif','#090b0c','center',x); txt('pela casa, no portal e na TV',0,44,'700 28px Inter, sans-serif','#090b0c','center',x); x.restore(); }
  tvT.needsUpdate=true; }
const SEQ=[['splash',-1],['pdv',o.n2-.25],['mesas',o.n3-.25],['pedidos',o.n4-.25],['ficha',o.n5-.25],['financeiro',o.n6-.25],['roleta',o.n7-.25],['tv',o.n8-.25],['fim',o.n9-.1]];
const tmp=document.createElement('canvas'); tmp.width=SCW; tmp.height=SCH; const TX=tmp.getContext('2d');
const tc=document.createElement('canvas'); tc.width=SCW; tc.height=SCH; const TC=tc.getContext('2d');
function desenhaTela(t){ let k=0; for(let i=0;i<SEQ.length;i++) if(t>=SEQ[i][1]) k=i;
  const p=eio((t-SEQ[k][1])/.4);
  if(k>0&&p<1){ TELAS[SEQ[k-1][0]](t); TX.clearRect(0,0,SCW,SCH); TX.drawImage(scC,0,0); TELAS[SEQ[k][0]](t); TC.clearRect(0,0,SCW,SCH); TC.drawImage(scC,0,0);
    SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); SX.drawImage(tmp,-SCW*p,0); SX.drawImage(tc,SCW*(1-p),0); }
  else TELAS[SEQ[k][0]](t);
  scT.needsUpdate=true; }
// ---------- câmera, HUD ----------
const ITEMJ={pdv:[o.n2+.1,o.n3-.35],mesas:[o.n3+.1,o.n4-.35],pedidos:[o.n4+.1,o.n5-.35],ficha:[o.n5+.1,o.n6-.35],financeiro:[o.n6+.1,o.n7-.35],roleta:[o.n7+.1,o.n8-.35],tv:[o.n8+.05,o.n9+.2]};
const PHX=-.36;
function proj(v){ const p=v.clone().project(cam); return [(p.x+1)/2*W,(1-p.y)/2*H]; }
function cantos(obj,a,cor=AMB){ if(a<=0) return; const b=new T.Box3().setFromObject(obj); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const xx of [b.min.x,b.max.x]) for(const yy of [b.min.y,b.max.y]) for(const zz of [b.min.z,b.max.z]){ const [px,py]=proj(V(xx,yy,zz)); x0=Math.min(x0,px); y0=Math.min(y0,py); x1=Math.max(x1,px); y1=Math.max(y1,py);}
  const pad=22, L=42; x0-=pad; y0-=pad; x1+=pad; y1+=pad; X.save(); X.globalAlpha=a; X.strokeStyle=cor; X.lineWidth=6; X.lineCap='round'; X.shadowColor=cor; X.shadowBlur=14;
  for(const [cx,cy,sx,sy] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){ X.beginPath(); X.moveTo(cx,cy+sy*L); X.lineTo(cx,cy); X.lineTo(cx+sx*L,cy); X.stroke(); } X.restore(); }
const FICHAS=[ // [início, fim, nº, título, linha 1, linha 2]
 [o.n2+.3, o.n3-.45, 1, 'PDV DO BALCÃO', 'Vende por unidade ou por dose (ml)', 'O estoque baixa na hora'],
 [o.n3+.3, o.n4-.45, 2, 'MESAS E COMANDAS', 'Comandas abertas na tela', 'Caixa aberto e fechado conferido'],
 [o.n4+.3, o.n5-.45, 3, 'PEDIDOS PELO APP', 'O pedido chega no painel', 'Aceitar · preparar · pronto · entrega'],
 [o.n5+.3, o.n6-.45, 4, 'FICHA TÉCNICA', 'Cada produto com seus insumos', 'A venda baixa o que foi usado'],
 [o.n6+.3, o.n7-.45, 5, 'FINANCEIRO', 'Compras e fornecedores', 'Custo da dose x preço de venda'],
 [o.n7+.3, o.n8-.45, 6, 'ROLETA E SORTEIO', 'Prêmios no app do cliente', 'Sorteio ao vivo no telão'],
 [o.n8+.3, o.n9-.4, 7, 'MODO TV', 'Cardápio e destaques na tela', 'Campanhas da casa']];
function ficha(t){ for(const f of FICHAS){ if(t<f[0]||t>f[1]) continue;
  const a=jan(t,f[0],f[1],.35,.3), sx=mix(-80,0,eo((t-f[0])/.45)); const x=70+sx, y=300, w=W-140, h=250;
  X.save(); X.globalAlpha=a; X.fillStyle='rgba(10,11,12,.88)'; rr(x,y,w,h,26,X); X.fill(); X.strokeStyle=AMB; X.lineWidth=4; X.stroke();
  X.fillStyle=AMB; rr(x,y,14,h,7,X); X.fill();
  X.font='700 34px Inter, sans-serif'; X.fillStyle=AMB; X.fillText('MÓDULO '+f[2]+'/7',x+46,y+56);
  for(let i=0;i<7;i++){ X.fillStyle=i<f[2]?AMB:'rgba(232,168,58,.22)'; rr(x+w-40-(7-i)*36,y+34,27,14,5,X); X.fill(); }
  X.font='800 62px Inter, sans-serif'; X.fillStyle='#fff'; X.fillText(f[3],x+46,y+128);
  X.font='600 38px Inter, sans-serif'; X.fillStyle=TXT; X.fillText(f[4],x+46,y+184);
  X.font='500 33px Inter, sans-serif'; X.fillStyle='rgba(225,220,205,.85)'; X.fillText(f[5],x+46,y+228);
  X.restore(); } }
const TOQ=[[C.DOSE-.15,[SCW*3/4,214]],[C.BAIXA-.15,[270,954]],[o.n3+1.0,[390,322]],[C.ACE-.1,[270,470]],[C.PRE-.1,[270,588]],[C.PRO-.1,[270,706]],[C.ROLETA-.15,[270,778]]];
function cursor(t){ if(t<C.DOSE-.9||t>C.ROLETA+1.0) return; let k=-1; for(let i=0;i<TOQ.length;i++) if(t>=TOQ[i][0]-.6) k=i; if(k<0) k=0;
  const c=TOQ[k]; const alvo=proj(telaPt(...c[1])); const ini=k?proj(telaPt(...TOQ[k-1][1])):[W*.82,H*.7];
  const p=eio((t-(c[0]-.6))/.45); const x=mix(ini[0],alvo[0],p), y=mix(ini[1],alvo[1],p);
  const pr=t>c[0]-.05&&t<c[0]+.12, s=pr?.88:1; const d=t-c[0];
  const fo=t>C.ROLETA+.6?cl(1-(t-C.ROLETA-.6)/.4):cl((t-C.DOSE+.9)/.3);
  X.save(); X.globalAlpha=fo;
  if(d>0&&d<.5){ X.strokeStyle='rgba(232,168,58,'+(1-d/.5)+')'; X.lineWidth=6; X.beginPath(); X.arc(x,y,20+d*150,0,7); X.stroke(); }
  X.translate(x,y); X.scale(s*1.3,s*1.3); X.shadowColor='rgba(0,0,0,.6)'; X.shadowBlur=10;
  X.beginPath(); X.moveTo(0,0); X.lineTo(0,52); X.lineTo(13,40); X.lineTo(23,62); X.lineTo(32,58); X.lineTo(22,37); X.lineTo(39,37); X.closePath();
  X.fillStyle='#fff'; X.fill(); X.lineWidth=3.5; X.strokeStyle='#0a0b0c'; X.stroke(); X.restore(); }
function faiscas(t,t0,[x,y]){ const d=t-t0; if(d<0||d>.7) return; X.save(); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2+i, r=40+d*320*(.6+.4*((i*7)%3)/2); X.globalAlpha=1-d/.7; X.fillStyle=i%3?AMB:LIME; X.beginPath(); X.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,7*(1-d/.7)+2,0,7); X.fill(); } X.restore(); }
window.render=(t)=>{
  const cz=mix(8.5,5.35,eio(t/1.6)); const cp=V(.12+Math.sin(t*.5)*.12, .3+Math.sin(t*.7)*.05, cz); cam.position.copy(cp); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(V(.12,.16,0)); cam.updateMatrixWorld();
  const ent=eob((t-.15)/1.1); let foco=0; for(const k in ITENS) foco=Math.max(foco,jan(t,ITEMJ[k][0]-.1,ITEMJ[k][1]+.1,.5,.5));
  PH.position.set(mix(0,PHX,foco), mix(-3.5,0,ent)+Math.sin(t*1.1)*.03, 0);
  PH.rotation.set(-.06+Math.sin(t*.8)*.03, mix(Math.PI*2.2,0,eo((t-.15)/1.4))+mix(.18,.32,foco)+Math.sin(t*.6)*.05-.18*foco, 0);
  PH.updateMatrixWorld();
  desenhaTela(t); telaTV(t);
  for(const k in ITENS){ const g=ITENS[k], j=ITEMJ[k]; const a=eob((t-j[0])/.55), b=eio((t-j[1])/.4); const v=a*(1-b); g.visible=v>.01; if(!g.visible) continue;
    const big=k==='tv'||k==='roleta';
    const alvo=k==='tv'?V(.5,.12,.25):k==='roleta'?V(.55,.15,.4):V(.6,-.05,.6); const orig=PH.localToWorld(V(0,0,.1)); g.position.copy(orig.clone().lerp(alvo,cl(v)));
    g.position.y+=Math.sin(t*1.6)*.04*v; const s=(g.userData.s||1)*Math.max(.01,v)*(k==='tv'?.7:.9);
    g.scale.setScalar(s); g.rotation.set((g.userData.rx||.12)+Math.sin(t*.9)*.08, big?-.35+Math.sin(t*.7)*.06:-.3+Math.sin((t-j[0])*1.1)*.55+(1-a)*2.5, 0);
    if(g.userData.roda){ const d=t-C.ROLETA; g.userData.roda.rotation.z= d>0 ? -(d*9-Math.min(d,3)*Math.min(d,3)*1.5) : -t*.4; }
    if(g.userData.liq){ const f=cl((t-C.DOSE)/.8); g.userData.liq.scale.y=.3+.7*f; g.userData.liq.position.y=-.48+.05*(.3+.7*f); }
    if(g.userData.bal){ const p=eob((t-C.PAINEL)/.4); g.userData.bal.scale.setScalar(Math.max(.01,p)); g.userData.sino.rotation.z=Math.sin((t-C.PAINEL)*22)*.2*cl(1-(t-C.PAINEL)/1.0)*(t>C.PAINEL?1:0); }
    if(g.userData.moeda){ g.userData.moeda.rotation.z=t*4; g.userData.moeda.position.y=.3+Math.abs(Math.sin(t*3))*.12; }
    if(g.userData.cam){ g.userData.cam.forEach((m,i)=>{ const f=eob((t-C.FICHA-.2-i*.25)/.4); m.scale.set(1,Math.max(.01,f),1); m.position.y=m.userData.y0-m.userData.h/2*(1-f); m.visible=f>.02; }); } }
  R.render(S,cam);
  X.clearRect(0,0,W,H); X.drawImage(R.domElement,0,0);
  // abertura: SISTEMA 2 / ORQUESTRA BLEND
  if(t<o.n2-.3){ const a=jan(t,.2,o.n2-.3,.2,.4); const pop=eob((t-.2)/.35);
    X.save(); X.globalAlpha=a; X.textAlign='center'; X.translate(W/2,410); X.scale(pop,pop);
    X.font='800 52px Inter, sans-serif'; X.fillStyle=AMB; X.fillText('SISTEMA 2',0,-40);
    X.font='900 96px Inter, sans-serif'; X.lineWidth=14; X.strokeStyle='rgba(8,9,10,.9)'; X.strokeText('ORQUESTRA BLEND',0,72); X.fillStyle='#fff'; X.fillText('ORQUESTRA BLEND',0,72); X.restore(); }
  for(const k in ITENS){ const j=ITEMJ[k]; const a=jan(t,j[0]+.4,j[1],.3,.3); if(a>0) cantos(ITENS[k],a); if(ITENS[k].visible) faiscas(t,j[0]+.35,proj(ITENS[k].position)); }
  ficha(t);
  if(t>o.n9-.2){ const a=cl((t-o.n9+.2)/.4); X.save(); X.globalAlpha=a; X.textAlign='center';
    X.font='800 46px Inter, sans-serif'; X.fillStyle=AMB; X.fillText('ESCOLHA O PRÓXIMO SISTEMA',W/2,372);
    const ops=['ORQUESTRA ONE','ORQUESTRA HUB','FACE ID','AUTO DETAIL','ORQUESTRA FIT','ORQUESTRA STUDIO','TRANSGESTÃO'];
    const sel=Math.floor(Math.max(0,t-o.n9-.3)/.55)%ops.length;
    ops.forEach((s,i)=>{ const row=Math.floor(i/3), nr=row<2?3:ops.length-6; const cx=W/2+((i%3)-(nr-1)/2)*318, cy=420+row*112; const ap=eob((t-o.n9-i*.07)/.35); X.save(); X.translate(cx,cy+48); X.scale(ap,ap);
      X.fillStyle=i===sel?'rgba(232,168,58,.25)':'rgba(10,11,12,.88)'; rr(-146,-46,292,92,18,X); X.fill(); X.strokeStyle=i===sel?'#fff':AMB; X.lineWidth=i===sel?5:3; X.stroke();
      X.font=(s.length>14?'700 27px':'700 30px')+' Inter, sans-serif'; X.fillStyle='#fff'; X.fillText(s,0,11); X.restore(); });
    X.restore(); }
  cursor(t);
  const vg=X.createRadialGradient(W/2,H*.45,H*.28,W/2,H*.5,H*.82); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.55)'); X.fillStyle=vg; X.fillRect(0,0,W,H);
  const tp=X.createLinearGradient(0,0,0,250); tp.addColorStop(0,'rgba(4,4,5,.75)'); tp.addColorStop(1,'rgba(4,4,5,0)'); X.fillStyle=tp; X.fillRect(0,0,W,250);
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
  for (const f of fr) {
    const d = await pg.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, f / 30);
    fs.writeFileSync(path.join(out, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
    if (!lista && f % 150 === 0) console.log('quadro', f);
  }
  await b.close(); console.log(fr.length, 'quadros');
})();
