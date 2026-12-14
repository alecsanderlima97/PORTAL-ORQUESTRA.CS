// STUDIO-01 "Por dentro do Orquestra Studio": cena 3D (Three.js) estilo jogo, quadro a quadro.
// Uso: node studio3d.js <saida_dir> [inicio_s fim_s]   (QUADROS=1.0,2.5 para prévia)
// Celular e itens modelados em código. As telas são ilustrações simplificadas das funções
// reais do sistema (sem dados de clientes, sem valores, sem nome de studio).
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
R.setSize(W,H,false); R.setPixelRatio(1); R.outputEncoding=T.sRGBEncoding; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=.95;
const S=new T.Scene();
const pm=new T.PMREMGenerator(R); S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
// paleta do Orquestra Studio (modo Premium/Champagne do app)
const CH='#c8ad7f', CHN=0xc8ad7f, ROSE='#d49aa5', SAGE='#9fbf8f', TXT='#f5f0e8', MUT='#a8a39a', BG='#0f1113', SURF='#1b1d20', LINE='#2e3034', RED='#e06a62';
function tex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; if(draw) draw(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; return t;}
{ const t=tex(4,256,(x)=>{ const g=x.createLinearGradient(0,0,0,256); g.addColorStop(0,'#1d1710'); g.addColorStop(.5,'#0f1012'); g.addColorStop(1,'#060707'); x.fillStyle=g; x.fillRect(0,0,4,256);}); S.background=t; }
const cam=new T.PerspectiveCamera(40,W/H,.1,200);
S.add(new T.HemisphereLight(0xfff3e6,0x121214,.6));
const key=new T.DirectionalLight(0xfff3e8,1.5); key.position.set(4,6,8); S.add(key);
const rim=new T.DirectionalLight(0xd49aa5,1.2); rim.position.set(-6,3,-5); S.add(rim);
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
function plano(w,h,tx){ return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,toneMapped:false,side:T.DoubleSide,transparent:true})); }
// ---------- celular ----------
const PH=new T.Group(); S.add(PH);
const PW=.78, PHH=1.6;
{ const corpo=mat(0x16181b,{metalness:.7,roughness:.3}), borda=mat(0xb59a6e,{metalness:.9,roughness:.25});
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
const cromo=mat(0xd4d6da,{metalness:1,roughness:.18}), ouro=mat(0xd2b071,{metalness:1,roughness:.25}), preto=mat(0x15171a,{metalness:.5,roughness:.35});
// esmalte + tesoura + pente (serviços de vários nichos)
{ const g=item('servicos');
  const frasco=rbox(.3,.34,.3,.08,new T.MeshPhysicalMaterial({color:0xb4506a,roughness:.08,metalness:0,clearcoat:1,envMapIntensity:.9})); frasco.position.set(-.25,-.25,0); g.add(frasco);
  g.add(at(cyl(.07,.36,preto,32),-.25,.1,0));
  const tes=new T.Group(); for(const s of [1,-1]){ const an=new T.Mesh(new T.TorusGeometry(.08,.022,12,32),ouro); an.position.set(s*.08,-.2,0); tes.add(an);
    const lam=box(.04,.55,.015,cromo); lam.position.set(s*.02,.14,0); lam.rotation.z=-s*.16; tes.add(lam); }
  { const pino=at(cyl(.025,.03,ouro,16),0,0,.02); pino.rotation.x=Math.PI/2; tes.add(pino); } tes.position.set(.25,.05,.05); tes.rotation.z=-.35; g.add(tes); g.userData.tes=tes;
  const pente=new T.Group(); pente.add(rbox(.5,.07,.03,.015,mat(0x2a2420,{roughness:.4}))); for(let i=0;i<14;i++) pente.add(at(box(.016,.12,.025,mat(0x2a2420,{roughness:.4})),-.22+i*.034,-.09,0));
  pente.position.set(.05,-.5,.18); pente.rotation.set(-.2,0,.08); g.add(pente); g.userData.s=1; }
// calendário com check (agendamento online)
{ const g=item('agendar');
  const pag=plano(.8,.8,tex(400,400,(x)=>{ x.fillStyle='#f5f0e8'; x.fillRect(0,0,400,400); x.fillStyle='#9a8562'; x.fillRect(0,0,400,92); x.fillStyle='#fff'; x.font='900 44px sans-serif'; x.textAlign='center'; x.fillText('AGENDA',200,62);
    for(let i=0;i<5;i++) for(let j=0;j<7;j++){ const on=i===2&&j===4; x.fillStyle=on?'#d49aa5':'#e2d9ca'; x.beginPath(); x.roundRect?x.roundRect(22+j*52,112+i*54,42,42,8):x.rect(22+j*52,112+i*54,42,42); x.fill(); } }));
  pag.position.z=.031; g.add(pag); g.add(rbox(.86,.86,.06,.04,mat(0xe9e1d4,{roughness:.6})));
  for(const x of [-.22,.22]){ const an=new T.Mesh(new T.TorusGeometry(.06,.016,10,32),cromo); an.position.set(x,.44,.02); g.add(an); }
  const ck=plano(.36,.36,tex(160,160,(x)=>{ x.fillStyle=SAGE; x.beginPath(); x.arc(80,80,76,0,7); x.fill(); x.strokeStyle='#14210f'; x.lineWidth=14; x.lineCap='round'; x.beginPath(); x.moveTo(44,84); x.lineTo(70,108); x.lineTo(118,54); x.stroke(); }));
  ck.position.set(.34,-.32,.08); g.add(ck); g.userData.ck=ck; g.userData.s=.95; g.userData.rx=.1; }
// balão de mensagem com check (aprovação)
{ const g=item('aprova');
  const bal=rbox(.9,.55,.12,.12,mat(0xd9c39c,{roughness:.35,metalness:.1})); g.add(bal);
  const cauda=new T.Mesh(new T.ConeGeometry(.1,.22,4),mat(0xd9c39c,{roughness:.35,metalness:.1})); cauda.position.set(-.3,-.32,0); cauda.rotation.z=Math.PI*.82; g.add(cauda);
  const face=plano(.8,.45,tex(400,225,(x)=>{ x.fillStyle='#1b1d20'; for(let i=0;i<3;i++){ x.fillRect(30,40+i*52,300-i*70,22); } x.fillStyle='#5a7a4c'; x.fillRect(30,196,160,6); }));
  face.position.z=.061; g.add(face);
  const ck=plano(.3,.3,tex(160,160,(x)=>{ x.fillStyle=SAGE; x.beginPath(); x.arc(80,80,76,0,7); x.fill(); x.strokeStyle='#14210f'; x.lineWidth=14; x.lineCap='round'; x.beginPath(); x.moveTo(44,84); x.lineTo(70,108); x.lineTo(118,54); x.stroke(); }));
  ck.position.set(.42,.26,.09); g.add(ck); g.userData.ck2=ck; g.userData.s=1; g.userData.rx=.15; }
// sino (lembretes)
{ const g=item('lembretes'); const sinoG=new T.Group();
  const sino=lathe([[0,0],[.34,0],[.33,.05],[.27,.14],[.24,.36],[.2,.5],[.12,.58],[0,.6]],mat(0xd2b071,{metalness:1,roughness:.22})); sino.position.y=-.45; sinoG.add(sino);
  sinoG.add(at(new T.Mesh(new T.SphereGeometry(.07,20,16),ouro),0,-.5,0)); sinoG.add(at(new T.Mesh(new T.TorusGeometry(.06,.018,10,24),ouro),0,.2,0));
  g.add(sinoG); g.userData.sino=sinoG;
  const bal=plano(.26,.26,tex(128,128,(x)=>{ x.fillStyle=ROSE; x.beginPath(); x.arc(64,64,62,0,7); x.fill(); x.fillStyle='#2a1218'; x.font='900 72px sans-serif'; x.textAlign='center'; x.fillText('2',64,90); }));
  bal.position.set(.3,.12,.12); g.add(bal); g.userData.bal=bal; g.userData.s=1.05; g.userData.rx=.15; }
// prancheta (ficha da cliente)
{ const g=item('ficha');
  g.add(rbox(.72,.95,.04,.03,mat(0x7a5a3a,{roughness:.6})));
  const folha=plano(.62,.8,tex(310,400,(x)=>{ x.fillStyle='#fbf8f2'; x.fillRect(0,0,310,400); x.fillStyle='#1b1d20'; x.font='900 30px sans-serif'; x.fillText('ANAMNESE',22,70);
    for(let i=0;i<4;i++){ x.strokeStyle='#9a8562'; x.lineWidth=4; x.strokeRect(22,100+i*46,26,26); x.fillStyle='#d6cdbd'; x.fillRect(62,108+i*46,180-i*20,10); }
    x.fillStyle='#1b1d20'; x.font='900 24px sans-serif'; x.fillText('MAPPING',22,318); x.strokeStyle='#b4506a'; x.lineWidth=4; x.beginPath(); x.arc(155,390,120,Math.PI*1.15,Math.PI*1.85); x.stroke();
    for(let i=0;i<5;i++){ const a=Math.PI*(1.2+i*.15); x.beginPath(); x.moveTo(155+Math.cos(a)*120,390+Math.sin(a)*120); x.lineTo(155+Math.cos(a)*(150+((i%2)*14)),390+Math.sin(a)*(150+((i%2)*14))); x.stroke(); } }));
  folha.position.set(0,-.04,.026); g.add(folha);
  g.add(at(rbox(.26,.09,.06,.02,cromo),0,.46,.03)); g.userData.s=.95; g.userData.rx=.1; }
// potes + moedas (estoque e financeiro)
{ const g=item('estoque');
  [[-.28,-.25,0xd49aa5,.2],[.0,-.3,0xe9e1d4,.15],[-.12,-.05,0x9fbf8f,.13]].forEach(([x,y,c,r],i)=>{ g.add(at(cyl(r,.24,new T.MeshPhysicalMaterial({color:c,roughness:.15,clearcoat:1}),40),x,y,i*.1)); g.add(at(cyl(r*1.03,.07,ouro,40),x,y+.15,i*.1)); });
  for(let i=0;i<6;i++) g.add(at(cyl(.16,.045,ouro,48),.32+(i%2)*.01,-.38+i*.05,.05));
  const m=cyl(.16,.045,ouro,48); m.rotation.x=Math.PI/2; m.position.set(.3,.22,.12); g.add(m); g.userData.moeda=m; g.userData.s=1; }
// cadeira de salão (profissionais)
{ const g=item('cadeira'); const cour=mat(0xb59a6e,{roughness:.45,metalness:.05});
  g.add(at(rbox(.62,.14,.56,.06,cour),0,-.05,0)); g.add(at(rbox(.6,.62,.12,.06,cour),0,.32,-.24));
  for(const s of [1,-1]){ g.add(at(rbox(.08,.06,.46,.03,preto),s*.33,.12,0)); g.add(at(box(.04,.16,.04,cromo),s*.33,.04,.12)); }
  g.add(at(cyl(.05,.4,cromo),0,-.32,0)); g.add(at(cyl(.34,.05,cromo,48),0,-.54,0)); g.add(at(rbox(.36,.05,.14,.02,preto),0,-.28,.38));
  g.userData.s=.95; g.userData.rx=.2; }
// ---------- tela do celular ----------
function rr(x,y,w,h,r,ctx=SX){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function txt(s,x,y,font,cor,al='left',ctx=SX){ ctx.font=font; ctx.fillStyle=cor; ctx.textAlign=al; ctx.fillText(s,x,y); ctx.textAlign='left'; }
function chip(x,y,s,cor,fundo,ctx=SX){ ctx.font='800 19px Inter, sans-serif'; const w=ctx.measureText(s).width+26; ctx.fillStyle=fundo; rr(x,y,w,34,17,ctx); ctx.fill(); ctx.fillStyle=cor; ctx.fillText(s,x+13,y+24); return w; }
function check(x,y,ok){ SX.save(); SX.strokeStyle=ok?SAGE:LINE; SX.lineWidth=4; rr(x,y,34,34,9); SX.stroke(); if(ok){ SX.fillStyle=SAGE; rr(x,y,34,34,9); SX.fill(); SX.strokeStyle='#14210f'; SX.lineWidth=5; SX.lineCap='round'; SX.beginPath(); SX.moveTo(x+8,y+18); SX.lineTo(x+15,y+25); SX.lineTo(x+27,y+10); SX.stroke(); } SX.restore(); }
function topo(titulo,sub){ SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); txt('09:12',34,42,'600 20px Inter, sans-serif',MUT);
  SX.fillStyle=MUT; rr(SCW-74,28,40,18,5); SX.fill();
  txt(sub||'ORQUESTRA STUDIO',34,104,'800 18px Inter, sans-serif',CH); txt(titulo,34,148,'800 40px Inter, sans-serif',TXT); }
function card(x,y,w,h,borda){ SX.fillStyle=SURF; rr(x,y,w,h,20); SX.fill(); if(borda){ SX.strokeStyle=borda; SX.lineWidth=3; SX.stroke(); } }
function botao(x,y,w,h,s,ap=1,cor=CH){ SX.save(); SX.translate(x+w/2,y+h/2); SX.scale(ap,ap); SX.fillStyle=cor; rr(-w/2,-h/2,w,h,h/2); SX.fill(); txt(s,0,9,'800 24px Inter, sans-serif','#111214','center'); SX.restore(); }
function barra(x,y,w,v,cor){ SX.fillStyle=LINE; rr(x,y,w,14,7); SX.fill(); SX.fillStyle=cor; rr(x,y,Math.max(14,w*v),14,7); SX.fill(); }
function nav(ativo){ SX.fillStyle='#08090a'; SX.fillRect(0,SCH-96,SCW,96); SX.strokeStyle=LINE; SX.lineWidth=2; SX.beginPath(); SX.moveTo(0,SCH-96); SX.lineTo(SCW,SCH-96); SX.stroke();
  ['Início','Agenda','Clientes','Gestão'].forEach((s,i)=>{ const x=SCW/8+i*SCW/4; SX.fillStyle=i===ativo?CH:'#4d4f53'; SX.beginPath(); SX.arc(x,SCH-62,9,0,7); SX.fill(); txt(s,x,SCH-24,'700 17px Inter, sans-serif',i===ativo?CH:'#74767a','center'); }); }
const SLOTS=['09:00','09:30','10:00','10:30','11:00','13:30','14:00','15:00','16:30'];
const TELAS={
 splash(t){ SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); const g=SX.createRadialGradient(SCW/2,SCH*.42,10,SCW/2,SCH*.42,360); g.addColorStop(0,'rgba(200,173,127,.32)'); g.addColorStop(1,'rgba(200,173,127,0)'); SX.fillStyle=g; SX.fillRect(0,0,SCW,SCH);
   txt('ORQUESTRA',SCW/2,SCH*.42,'800 46px Inter, sans-serif',TXT,'center'); txt('STUDIO',SCW/2,SCH*.42+100,'900 100px Inter, sans-serif',CH,'center');
   SX.fillStyle=LINE; rr(120,SCH*.62,SCW-240,10,5); SX.fill(); SX.fillStyle=CH; rr(120,SCH*.62,(SCW-240)*cl((t-.4)/(o.n2-1.2)),10,5); SX.fill(); },
 servicos(t){ topo('Serviços','CATÁLOGO');
   const N=[['Cílios',C.CIL,ROSE],['Sobrancelha',C.SOB,CH],['Unhas',C.UNH,'#b4506a'],['Estética',C.EST,SAGE],['Barbearia',C.BARB,'#6f8a99']];
   N.forEach(([n,tt,c],i)=>{ const x=30+(i%2)*(SCW/2-15), y=186+Math.floor(i/2)*110, w=i===4?SCW-60:SCW/2-45; const on=t>tt-.1; const p=eob((t-tt+.1)/.35);
     SX.save(); SX.globalAlpha=.35+.65*cl((t-tt+.1)/.2); card(x,y,w,94,on?c:null); SX.fillStyle=c; SX.beginPath(); SX.arc(x+42,y+47,18*(on?mix(.6,1,p):.6),0,7); SX.fill(); txt(n,x+78,y+57,'800 25px Inter, sans-serif',TXT); SX.restore(); });
   const v=cl((t-C.CAD+.2)/.4); if(v>0){ SX.save(); SX.globalAlpha=v; SX.translate(0,(1-eo(v))*40); const y=530; card(30,y,SCW-60,300,CH);
     chip(58,y+24,'NOVO SERVIÇO','#111214',CH); txt('Volume brasileiro',58,y+108,'800 30px Inter, sans-serif',TXT);
     const d=cl((t-C.TEMPO+.2)/.4);
     txt('Duração',58,y+170,'700 21px Inter, sans-serif',MUT); txt(d>0?'120 min':'—',SCW-58,y+170,'800 24px Inter, sans-serif',d>0?CH:MUT,'right');
     txt('Preço',58,y+226,'700 21px Inter, sans-serif',MUT); txt(d>0?'R$ ••••':'—',SCW-58,y+226,'800 24px Inter, sans-serif',d>0?CH:MUT,'right');
     barra(58,y+258,SCW-116,d,SAGE); SX.restore(); }
   nav(3); },
 agendar(t){ SX.fillStyle='#f7f3ec'; SX.fillRect(0,0,SCW,SCH); txt('09:12',34,42,'600 20px Inter, sans-serif','#7a746a'); SX.fillStyle='#7a746a'; rr(SCW-74,28,40,18,5); SX.fill();
   SX.fillStyle='#9a8562'; rr(34,70,54,54,14); SX.fill(); txt('O',61,108,'900 30px Inter, sans-serif','#fff','center'); txt('Agendamento online',104,104,'800 22px Inter, sans-serif','#2b2824');
   txt('Reserve seu horário',34,170,'800 34px Inter, sans-serif','#2b2824');
   const step=(n,tit,y,on,done)=>{ SX.fillStyle=done?'#8fa58b':on?'#9a8562':'#d9d1c4'; SX.beginPath(); SX.arc(56,y,20,0,7); SX.fill(); txt(String(n),56,y+8,'900 22px Inter, sans-serif','#fff','center'); txt(tit,90,y+9,'800 24px Inter, sans-serif',on||done?'#2b2824':'#9a948a'); };
   const s1=t>C.PROC-.1, s2=t>C.PROF-.1, s3=t>C.HOR-.1;
   step(1,'Procedimento',226,true,s1); if(s1){ SX.fillStyle='#fff'; rr(34,254,SCW-68,70,16); SX.fill(); SX.strokeStyle='#9a8562'; SX.lineWidth=3; SX.stroke(); txt('Volume brasileiro · 120 min',56,298,'700 22px Inter, sans-serif','#2b2824'); }
   step(2,'Profissional e horário',372,s1,s3);
   if(s2){ ['Profissional 1','Profissional 2'].forEach((n,i)=>{ const on=i===0; SX.fillStyle=on?'#efe6d6':'#fff'; rr(34+i*(SCW/2-26),400,SCW/2-42,64,16); SX.fill(); if(on){ SX.strokeStyle='#9a8562'; SX.lineWidth=3; SX.stroke(); } txt(n,54+i*(SCW/2-26),440,'700 21px Inter, sans-serif','#2b2824'); }); }
   SLOTS.forEach((h,i)=>{ const x=34+(i%3)*((SCW-68)/3), y=486+Math.floor(i/3)*70, w=(SCW-68)/3-12; const sel=s3&&i===4; const a=s2?cl((t-C.PROF-i*.05)/.25):.0;
     SX.save(); SX.globalAlpha=.15+.85*a; SX.fillStyle=sel?'#9a8562':'#fff'; rr(x,y,w,56,14); SX.fill(); SX.strokeStyle=sel?'#9a8562':'#d9d1c4'; SX.lineWidth=2; SX.stroke(); txt(h,x+w/2,y+36,'800 22px Inter, sans-serif',sel?'#fff':'#2b2824','center'); SX.restore(); });
   step(3,'Seus dados',738,s3,false);
   SX.fillStyle='#fff'; rr(34,766,SCW-68,62,14); SX.fill(); txt('Nome',54,806,'600 20px Inter, sans-serif','#9a948a');
   SX.fillStyle='#fff'; rr(34,840,SCW-68,62,14); SX.fill(); txt('Telefone ou WhatsApp',54,880,'600 20px Inter, sans-serif','#9a948a');
   SX.save(); SX.globalAlpha=s3?1:.4; SX.fillStyle='#9a8562'; rr(34,930,SCW-68,72,36); SX.fill(); txt('Solicitar horário',SCW/2,975,'800 25px Inter, sans-serif','#fff','center'); SX.restore(); },
 agenda(t){ topo('Agenda','AGENDA & ATENDIMENTOS');
   const ch=eob((t-o.n4-.3)/.45); const ok=t>C.APROVA;
   SX.save(); SX.translate(0,(1-ch)*-140); SX.globalAlpha=cl((t-o.n4-.3)/.25); card(30,186,SCW-60,250,ok?SAGE:CH);
   chip(58,208,ok?'CONFIRMADO':'SOLICITADO',ok?'#14210f':'#111214',ok?SAGE:CH); chip(SCW-58-126,208,'ONLINE','#111214','#e9e1d4');
   txt('Volume brasileiro',58,292,'800 30px Inter, sans-serif',TXT); txt('Qui · 11:00 · Profissional 1',58,332,'600 21px Inter, sans-serif',MUT);
   if(!ok) botao(58,358,SCW-116,56,'Aprovar',t>C.APROVA-.25?.94:1,SAGE); else txt('Conta no financeiro',58,394,'700 21px Inter, sans-serif',SAGE); SX.restore();
   [['13:30','Design de sobrancelha'],['15:00','Manutenção']].forEach(([h,s],i)=>{ const y=460+i*96; card(30,y,SCW-60,80,null); txt(h,58,y+50,'800 24px Inter, sans-serif',CH); txt(s,150,y+50,'700 22px Inter, sans-serif',TXT); });
   const w=cl((t-C.WPP+.1)/.35); if(w>0){ SX.save(); SX.globalAlpha=w; SX.translate(0,(1-eo(w))*80); const y=660; SX.fillStyle='#16241a'; rr(30,y,SCW-60,300,22); SX.fill(); SX.strokeStyle=SAGE; SX.lineWidth=3; SX.stroke();
     txt('WhatsApp da cliente',58,y+50,'800 24px Inter, sans-serif',SAGE); SX.fillStyle='#e6f0df'; rr(58,y+76,SCW-150,150,18); SX.fill();
     SX.fillStyle='#4f6a45'; for(let i=0;i<4;i++) SX.fillRect(80,y+104+i*30,(SCW-200)-(i%2)*70-(i===3?120:0),12);
     const c=cl((t-C.CONF)/.3); if(c>0){ SX.globalAlpha=w*c; txt('confirmação pronta',SCW-58,y+270,'800 22px Inter, sans-serif',SAGE,'right'); } SX.restore(); }
   nav(1); },
 lembretes(t){ topo('Lembretes','AUTOMAÇÃO DE LEMBRETES');
   const G=[['Véspera (24h antes)',C.VESP,['Cílios · 09:00','Unhas · 14:00']],['2 horas antes',C.DUAS,['Sobrancelha · 11:00']]];
   let y=190; G.forEach(([tt,tc,L],gi)=>{ const a=cl((t-tc+.15)/.3); SX.save(); SX.globalAlpha=.3+.7*a; txt(tt,34,y+30,'800 24px Inter, sans-serif',CH); SX.restore(); y+=52;
     L.forEach((s,i)=>{ const v=cl((t-C.SEPARA+.1-i*.18-gi*.36)/.3); SX.save(); SX.globalAlpha=.15+.85*v; SX.translate((1-eo(v))*60,0); card(30,y,SCW-60,92,v>.9?CH:null);
       txt(s,58,y+56,'800 23px Inter, sans-serif',TXT); chip(SCW-58-104,y+29,'Enviar','#111214',SAGE); SX.restore(); y+=108; }); y+=20; });
   const p=cl((t-C.SEPARA-1.0)/.4); if(p>0){ SX.save(); SX.globalAlpha=p; card(30,y+10,SCW-60,120,SAGE); txt('Mensagem pronta,',58,y+60,'800 24px Inter, sans-serif',SAGE); txt('você só toca em enviar.',58,y+96,'800 24px Inter, sans-serif',SAGE); SX.restore(); }
   nav(0); },
 cliente(t){ topo('Cliente','CLIENTES');
   card(30,184,SCW-60,110,null); SX.fillStyle=ROSE; SX.beginPath(); SX.arc(90,239,34,0,7); SX.fill(); txt('C',90,250,'900 30px Inter, sans-serif','#2a1218','center'); txt('Cliente',140,232,'800 28px Inter, sans-serif',TXT); txt('ficha completa',140,266,'600 19px Inter, sans-serif',MUT);
   const tabs=[['Histórico',C.HIST],['Anamnese',C.ANAM],['Mapping',C.MAPA]]; let k=0; tabs.forEach((x,i)=>{ if(t>x[1]-.15) k=i; });
   tabs.forEach(([n],i)=>{ const x=30+i*((SCW-60)/3); SX.fillStyle=i===k?CH:SURF; rr(x+4,314,(SCW-60)/3-8,52,26); SX.fill(); txt(n,x+(SCW-60)/6,348,'800 21px Inter, sans-serif',i===k?'#111214':MUT,'center'); });
   const y=392;
   if(k===0){ ['Volume brasileiro','Manutenção','Manutenção'].forEach((s,i)=>{ const a=cl((t-C.HIST-i*.2)/.3); SX.save(); SX.globalAlpha=.2+.8*a; card(30,y+i*100,SCW-60,86,null); SX.fillStyle=CH; SX.beginPath(); SX.arc(64,y+i*100+43,8,0,7); SX.fill(); txt(s,88,y+i*100+52,'700 23px Inter, sans-serif',TXT); txt('concluído',SCW-58,y+i*100+52,'700 19px Inter, sans-serif',SAGE,'right'); SX.restore(); }); }
   if(k===1){ card(30,y,SCW-60,340,null); txt('Ficha de Anamnese',58,y+48,'800 26px Inter, sans-serif',CH);
     ['Usa lentes de contato','Tem alergia','Problema ocular','Gestante'].forEach((s,i)=>{ check(58,y+80+i*62,t>C.ANAM+.25&&i===0); txt(s,108,y+106+i*62,'700 22px Inter, sans-serif',TXT); }); }
   if(k===2){ card(30,y,SCW-60,470,null); txt('Mapping de cílios',58,y+48,'800 26px Inter, sans-serif',CH);
     const cx=SCW/2, cy=y+400; SX.strokeStyle=ROSE; SX.lineWidth=5; SX.beginPath(); SX.arc(cx,cy,190,Math.PI*1.12,Math.PI*1.88); SX.stroke();
     const tam=[8,10,11,12,10]; tam.forEach((m,i)=>{ const a=Math.PI*(1.18+i*.16); const v=eob((t-C.MAPA-i*.15)/.35); const r0=190, r1=190+(m-6)*22*Math.max(0,v);
       SX.strokeStyle=CH; SX.lineWidth=6; SX.lineCap='round'; SX.beginPath(); SX.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0); SX.lineTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1); SX.stroke();
       if(v>.5) txt(m+' mm',cx+Math.cos(a)*(r1+30),cy+Math.sin(a)*(r1+30)+8,'800 19px Inter, sans-serif',TXT,'center'); });
     txt('Volume brasileiro · curvatura C',SCW/2,y+440,'700 20px Inter, sans-serif',MUT,'center'); }
   nav(2); },
 estoque(t){ topo('Estoque','GESTÃO');
   [['Cola',.62],['Fios 0,07',.18],['Removedor',.55]].forEach(([n,v],i)=>{ const y=186+i*92; const baixo=i===1&&t>C.REPOR-.1; card(30,y,SCW-60,78,baixo?RED:null); txt(n,58,y+48,'700 23px Inter, sans-serif',TXT);
     barra(SCW-250,y+33,150,v*cl((t-C.ESTQ+.3)/.5),baixo?RED:SAGE); if(baixo) chip(SCW-58-90,y+22,'Repor','#fff',RED); });
   const f=cl((t-C.FIN+.2)/.4); if(f>0){ SX.save(); SX.globalAlpha=f; const y=486; card(30,y,SCW-60,400,CH); txt('Financeiro',58,y+50,'800 28px Inter, sans-serif',TXT);
     [['Entradas',C.ENTR,SAGE,.82],['Saídas',C.SAI,RED,.38],['Saldo',C.SALDO,CH,.44]].forEach(([n,tt,c,v],i)=>{ const a=cl((t-tt+.15)/.5); txt(n,58,y+118+i*96,'700 22px Inter, sans-serif',MUT); SX.fillStyle=LINE; rr(58,y+134+i*96,SCW-116,30,10); SX.fill(); SX.fillStyle=c; rr(58,y+134+i*96,Math.max(12,(SCW-116)*v*eo(a)),30,10); SX.fill(); });
     SX.restore(); }
   nav(3); },
 profissionais(t){ topo('Profissionais','EQUIPE');
   const D=['D','S','T','Q','Q','S','S'];
   ['Profissional 1','Profissional 2'].forEach((n,i)=>{ const y=186+i*170; card(30,y,SCW-60,150,null); SX.fillStyle=i?ROSE:CH; SX.beginPath(); SX.arc(78,y+48,24,0,7); SX.fill(); txt(n,118,y+56,'800 25px Inter, sans-serif',TXT);
     D.forEach((d,j)=>{ const on=i===0?(j>0&&j<6):(j>1); const a=cl((t-C.EXP+.3-j*.07-i*.2)/.25); const x=58+j*62; SX.fillStyle=on&&a>.5?CH:LINE; rr(x,y+86,50,44,12); SX.fill(); txt(d,x+25,y+116,'800 19px Inter, sans-serif',on&&a>.5?'#111214':MUT,'center'); }); });
   const w=cl((t-C.BATE+.15)/.3); if(w>0){ SX.save(); SX.globalAlpha=w; SX.translate(0,(1-eob(w))*50); const y=560; card(30,y,SCW-60,300,RED);
     txt('Atenção',58,y+52,'800 26px Inter, sans-serif',RED); txt('Este horário conflita com',58,y+106,'700 24px Inter, sans-serif',TXT); txt('outro agendamento:',58,y+142,'700 24px Inter, sans-serif',TXT);
     txt('11:00 · Profissional 1',58,y+196,'800 24px Inter, sans-serif',CH); botao(58,y+222,SCW-116,54,'Escolher outro horário',1,CH); SX.restore(); }
   nav(1); },
 fim(t){ TELAS.splash(o.n2); }
};
const SEQ=[['splash',-1],['servicos',o.n2-.25],['agendar',o.n3-.25],['agenda',o.n4-.25],['lembretes',o.n5-.25],['cliente',o.n6-.25],['estoque',o.n7-.25],['profissionais',o.n8-.25],['fim',o.n9-.1]];
const tmp=document.createElement('canvas'); tmp.width=SCW; tmp.height=SCH; const TX=tmp.getContext('2d');
const tc=document.createElement('canvas'); tc.width=SCW; tc.height=SCH; const TC=tc.getContext('2d');
function desenhaTela(t){ let k=0; for(let i=0;i<SEQ.length;i++) if(t>=SEQ[i][1]) k=i;
  const p=eio((t-SEQ[k][1])/.4);
  if(k>0&&p<1){ TELAS[SEQ[k-1][0]](t); TX.clearRect(0,0,SCW,SCH); TX.drawImage(scC,0,0); TELAS[SEQ[k][0]](t); TC.clearRect(0,0,SCW,SCH); TC.drawImage(scC,0,0);
    SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); SX.drawImage(tmp,-SCW*p,0); SX.drawImage(tc,SCW*(1-p),0); }
  else TELAS[SEQ[k][0]](t);
  scT.needsUpdate=true; }
// ---------- câmera, HUD ----------
const ITEMJ={servicos:[o.n2+.1,o.n3-.35],agendar:[o.n3+.1,o.n4-.35],aprova:[o.n4+.1,o.n5-.35],lembretes:[o.n5+.1,o.n6-.35],ficha:[o.n6+.1,o.n7-.35],estoque:[o.n7+.1,o.n8-.35],cadeira:[o.n8+.1,o.n9-.25]};
const PHX=-.36;
function proj(v){ const p=v.clone().project(cam); return [(p.x+1)/2*W,(1-p.y)/2*H]; }
function cantos(obj,a,cor=CH){ if(a<=0) return; const b=new T.Box3().setFromObject(obj); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const xx of [b.min.x,b.max.x]) for(const yy of [b.min.y,b.max.y]) for(const zz of [b.min.z,b.max.z]){ const [px,py]=proj(V(xx,yy,zz)); x0=Math.min(x0,px); y0=Math.min(y0,py); x1=Math.max(x1,px); y1=Math.max(y1,py);}
  const pad=22, L=42; x0-=pad; y0-=pad; x1+=pad; y1+=pad; X.save(); X.globalAlpha=a; X.strokeStyle=cor; X.lineWidth=6; X.lineCap='round'; X.shadowColor=cor; X.shadowBlur=14;
  for(const [cx,cy,sx,sy] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){ X.beginPath(); X.moveTo(cx,cy+sy*L); X.lineTo(cx,cy); X.lineTo(cx+sx*L,cy); X.stroke(); } X.restore(); }
const FICHAS=[ // [início, fim, nº, título, linha 1, linha 2]
 [o.n2+.3, o.n3-.45, 1, 'SERVIÇOS DO STUDIO', 'Para cada nicho da beleza', 'Cada serviço com tempo e preço'],
 [o.n3+.3, o.n4-.45, 2, 'AGENDAMENTO ONLINE', 'A cliente agenda por um link', 'Procedimento · profissional · horário'],
 [o.n4+.3, o.n5-.45, 3, 'APROVAÇÃO', 'O pedido chega na agenda', 'WhatsApp abre com a confirmação'],
 [o.n5+.3, o.n6-.45, 4, 'LEMBRETES', 'Na véspera e 2 horas antes', 'Prontos para enviar'],
 [o.n6+.3, o.n7-.45, 5, 'FICHA DA CLIENTE', 'Histórico e anamnese', 'Mapping de cílios'],
 [o.n7+.3, o.n8-.45, 6, 'ESTOQUE E FINANCEIRO', 'Alerta de reposição', 'Entradas, saídas e saldo'],
 [o.n8+.3, o.n9-.4, 7, 'PROFISSIONAIS', 'Expediente de cada profissional', 'Aviso de horário em conflito']];
function ficha(t){ for(const f of FICHAS){ if(t<f[0]||t>f[1]) continue;
  const a=jan(t,f[0],f[1],.35,.3), sx=mix(-80,0,eo((t-f[0])/.45)); const x=70+sx, y=300, w=W-140, h=250;
  X.save(); X.globalAlpha=a; X.fillStyle='rgba(12,12,13,.88)'; rr(x,y,w,h,26,X); X.fill(); X.strokeStyle=CH; X.lineWidth=4; X.stroke();
  X.fillStyle=CH; rr(x,y,14,h,7,X); X.fill();
  X.font='700 34px Inter, sans-serif'; X.fillStyle=CH; X.fillText('MÓDULO '+f[2]+'/7',x+46,y+56);
  for(let i=0;i<7;i++){ X.fillStyle=i<f[2]?CH:'rgba(200,173,127,.22)'; rr(x+w-40-(7-i)*36,y+34,27,14,5,X); X.fill(); }
  X.font='800 60px Inter, sans-serif'; X.fillStyle='#fff'; X.fillText(f[3],x+46,y+128);
  X.font='600 38px Inter, sans-serif'; X.fillStyle=TXT; X.fillText(f[4],x+46,y+184);
  X.font='500 33px Inter, sans-serif'; X.fillStyle='rgba(232,226,214,.85)'; X.fillText(f[5],x+46,y+228);
  X.restore(); } }
const TOQ=[[C.CIL-.15,[140,233]],[C.CAD-.15,[400,640]],[C.HOR-.15,[270,686]],[C.APROVA-.15,[270,386]],[C.SEPARA+.3,[420,289]],[C.ANAM-.15,[270,340]],[C.MAPA-.15,[440,340]]];
const TFIM=C.MAPA+1.0;
function cursor(t){ if(t<C.CIL-.9||t>TFIM+.4) return; let k=-1; for(let i=0;i<TOQ.length;i++) if(t>=TOQ[i][0]-.6) k=i; if(k<0) k=0;
  const c=TOQ[k]; const alvo=proj(telaPt(...c[1])); const ini=k?proj(telaPt(...TOQ[k-1][1])):[W*.82,H*.7];
  const p=eio((t-(c[0]-.6))/.45); const x=mix(ini[0],alvo[0],p), y=mix(ini[1],alvo[1],p);
  const pr=t>c[0]-.05&&t<c[0]+.12, s=pr?.88:1; const d=t-c[0];
  const fo=t>TFIM?cl(1-(t-TFIM)/.4):cl((t-C.CIL+.9)/.3);
  X.save(); X.globalAlpha=fo;
  if(d>0&&d<.5){ X.strokeStyle='rgba(200,173,127,'+(1-d/.5)+')'; X.lineWidth=6; X.beginPath(); X.arc(x,y,20+d*150,0,7); X.stroke(); }
  X.translate(x,y); X.scale(s*1.3,s*1.3); X.shadowColor='rgba(0,0,0,.6)'; X.shadowBlur=10;
  X.beginPath(); X.moveTo(0,0); X.lineTo(0,52); X.lineTo(13,40); X.lineTo(23,62); X.lineTo(32,58); X.lineTo(22,37); X.lineTo(39,37); X.closePath();
  X.fillStyle='#fff'; X.fill(); X.lineWidth=3.5; X.strokeStyle='#0a0b0c'; X.stroke(); X.restore(); }
function faiscas(t,t0,[x,y]){ const d=t-t0; if(d<0||d>.7) return; X.save(); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2+i, r=40+d*320*(.6+.4*((i*7)%3)/2); X.globalAlpha=1-d/.7; X.fillStyle=i%3?CH:ROSE; X.beginPath(); X.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,7*(1-d/.7)+2,0,7); X.fill(); } X.restore(); }
window.render=(t)=>{
  const cz=mix(8.5,5.35,eio(t/1.6)); const cp=V(.12+Math.sin(t*.5)*.12, .3+Math.sin(t*.7)*.05, cz); cam.position.copy(cp); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(V(.12,.16,0)); cam.updateMatrixWorld();
  const ent=eob((t-.15)/1.1); let foco=0; for(const k in ITENS) foco=Math.max(foco,jan(t,ITEMJ[k][0]-.1,ITEMJ[k][1]+.1,.5,.5));
  PH.position.set(mix(0,PHX,foco), mix(-3.5,0,ent)+Math.sin(t*1.1)*.03, 0);
  PH.rotation.set(-.06+Math.sin(t*.8)*.03, mix(Math.PI*2.2,0,eo((t-.15)/1.4))+mix(.18,.32,foco)+Math.sin(t*.6)*.05-.18*foco, 0);
  PH.updateMatrixWorld();
  desenhaTela(t);
  for(const k in ITENS){ const g=ITENS[k], j=ITEMJ[k]; const a=eob((t-j[0])/.55), b=eio((t-j[1])/.4); const v=a*(1-b); g.visible=v>.01; if(!g.visible) continue;
    const alvo=V(.6,-.05,.6); const orig=PH.localToWorld(V(0,0,.1)); g.position.copy(orig.clone().lerp(alvo,cl(v)));
    g.position.y+=Math.sin(t*1.6)*.04*v; const s=(g.userData.s||1)*Math.max(.01,v)*.9;
    g.scale.setScalar(s); g.rotation.set((g.userData.rx||.12)+Math.sin(t*.9)*.08, -.3+Math.sin((t-j[0])*1.1)*.5+(1-a)*2.5, 0);
    if(g.userData.ck){ const p=eob((t-C.HOR)/.4); g.userData.ck.scale.setScalar(Math.max(.01,p)); g.userData.ck.visible=t>C.HOR; }
    if(g.userData.ck2){ const p=eob((t-C.APROVA)/.4); g.userData.ck2.scale.setScalar(Math.max(.01,p)); g.userData.ck2.visible=t>C.APROVA; }
    if(g.userData.sino){ let sw=0; for(const tt of [C.VESP,C.DUAS]){ const d=t-tt; if(d>0&&d<1.2) sw+=Math.sin(d*18)*.35*(1-d/1.2); } g.userData.sino.rotation.z=sw; const p=eob((t-C.DUAS)/.4); g.userData.bal.scale.setScalar(Math.max(.01,p)); g.userData.bal.visible=t>C.DUAS; }
    if(g.userData.tes){ const d=t-C.BARB; g.userData.tes.rotation.z=-.35+(d>0&&d<.8?Math.sin(d*20)*.15*(1-d/.8):0); }
    if(g.userData.moeda){ g.userData.moeda.rotation.z=t*4; g.userData.moeda.position.y=.22+Math.abs(Math.sin(t*3))*.1; } }
  R.render(S,cam);
  X.clearRect(0,0,W,H); X.drawImage(R.domElement,0,0);
  // abertura: SISTEMA 3 / ORQUESTRA STUDIO
  if(t<o.n2-.3){ const a=jan(t,.2,o.n2-.3,.2,.4); const pop=eob((t-.2)/.35);
    X.save(); X.globalAlpha=a; X.textAlign='center'; X.translate(W/2,410); X.scale(pop,pop);
    X.font='800 52px Inter, sans-serif'; X.fillStyle=CH; X.fillText('SISTEMA 3',0,-40);
    X.font='900 92px Inter, sans-serif'; X.lineWidth=14; X.strokeStyle='rgba(8,9,10,.9)'; X.strokeText('ORQUESTRA STUDIO',0,72); X.fillStyle='#fff'; X.fillText('ORQUESTRA STUDIO',0,72); X.restore(); }
  for(const k in ITENS){ const j=ITEMJ[k]; const a=jan(t,j[0]+.4,j[1],.3,.3); if(a>0) cantos(ITENS[k],a); if(ITENS[k].visible) faiscas(t,j[0]+.35,proj(ITENS[k].position)); }
  ficha(t);
  if(t>o.n9-.2){ const a=cl((t-o.n9+.2)/.4); X.save(); X.globalAlpha=a; X.textAlign='center';
    X.font='800 46px Inter, sans-serif'; X.fillStyle=CH; X.fillText('ESCOLHA O PRÓXIMO SISTEMA',W/2,372);
    const ops=['ORQUESTRA ONE','ORQUESTRA HUB','FACE ID','AUTO DETAIL','ORQUESTRA FIT','ORQUESTRA BLEND','TRANSGESTÃO'];
    const sel=Math.floor(Math.max(0,t-o.n9-.3)/.55)%ops.length;
    ops.forEach((s,i)=>{ const row=Math.floor(i/3), nr=row<2?3:ops.length-6; const cx=W/2+((i%3)-(nr-1)/2)*318, cy=420+row*112; const ap=eob((t-o.n9-i*.07)/.35); X.save(); X.translate(cx,cy+48); X.scale(ap,ap);
      X.fillStyle=i===sel?'rgba(200,173,127,.28)':'rgba(12,12,13,.88)'; rr(-146,-46,292,92,18,X); X.fill(); X.strokeStyle=i===sel?'#fff':CH; X.lineWidth=i===sel?5:3; X.stroke();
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
