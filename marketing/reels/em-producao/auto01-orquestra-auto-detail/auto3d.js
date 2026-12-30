// AUTO-01 "Por dentro do Orquestra Auto Detail": cena 3D (Three.js) estilo jogo, quadro a quadro.
// Uso: node auto3d.js <saida_dir> [inicio_s fim_s]   (QUADROS=1.0,2.5 para prévia)
// Celular e itens modelados em código. As telas são ilustrações simplificadas das funções
// reais do sistema (sem dados de clientes, sem valores, sem nome de empresa).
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
// paleta do Orquestra Auto Detail (verde-oliva do app)
const CH='#a9bd5f', CHN=0xa9bd5f, ROSE='#d9a441', SAGE='#7fc27a', TXT='#eef0e6', MUT='#a3a897', BG='#12160e', SURF='#1e2518', LINE='#323b28', RED='#e06a62';
function tex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; if(draw) draw(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; return t;}
{ const t=tex(4,256,(x)=>{ const g=x.createLinearGradient(0,0,0,256); g.addColorStop(0,'#151b0f'); g.addColorStop(.5,'#0f1012'); g.addColorStop(1,'#060707'); x.fillStyle=g; x.fillRect(0,0,4,256);}); S.background=t; }
const cam=new T.PerspectiveCamera(40,W/H,.1,200);
S.add(new T.HemisphereLight(0xfff3e6,0x121214,.6));
const key=new T.DirectionalLight(0xfff3e8,1.5); key.position.set(4,6,8); S.add(key);
const rim=new T.DirectionalLight(0xa9bd5f,1.2); rim.position.set(-6,3,-5); S.add(rim);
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
{ const corpo=mat(0x16181b,{metalness:.7,roughness:.3}), borda=mat(0x6b7a3a,{metalness:.9,roughness:.25});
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
// borrifador + boina de polimento (catálogo)
{ const g=item('catalogo');
  const fr=new T.MeshPhysicalMaterial({color:0x8b9a46,roughness:.12,clearcoat:1,envMapIntensity:.9});
  const corpo=lathe([[0,0],[.16,0],[.17,.04],[.17,.42],[.12,.52],[.06,.56],[0,.56]],fr); corpo.position.set(-.25,-.45,0); g.add(corpo);
  g.add(at(rbox(.12,.12,.26,.03,preto),-.25,.17,.06));
  const gat=box(.04,.13,.04,preto); gat.position.set(-.25,.06,.15); gat.rotation.x=.4; g.add(gat);
  const bico=cyl(.025,.06,preto,16); bico.rotation.x=Math.PI/2; bico.position.set(-.25,.17,.21); g.add(bico);
  const rot=plano(.22,.2,tex(110,100,(x)=>{ x.fillStyle='#f1f3ea'; x.fillRect(0,0,110,100); x.fillStyle='#4a5d23'; x.fillRect(0,0,110,26); x.fillStyle='#9aa184'; x.fillRect(12,44,80,10); x.fillRect(12,66,56,10); }));
  rot.position.set(-.25,-.22,.172); g.add(rot);
  const pad=new T.Group(); pad.add(cyl(.28,.09,mat(0xe08a3c,{roughness:.9}),48)); pad.add(at(cyl(.22,.04,preto,48),0,.065,0)); pad.add(at(cyl(.04,.12,cromo,16),0,.14,0));
  pad.position.set(.27,-.08,.05); pad.rotation.set(1.1,0,.3); g.add(pad); g.userData.pad=pad; g.userData.s=1; }
// folha de orçamento + balão do WhatsApp
{ const g=item('orcamento');
  const folha=plano(.66,.9,tex(330,450,(x)=>{ x.fillStyle='#f4f5ef'; x.fillRect(0,0,330,450); x.fillStyle='#4a5d23'; x.fillRect(0,0,330,80); x.fillStyle='#fff'; x.font='900 34px sans-serif'; x.textAlign='center'; x.fillText('ORÇAMENTO',165,54); x.textAlign='left';
    for(let i=0;i<4;i++){ x.fillStyle='#cfd3c2'; x.fillRect(24,116+i*56,170-i*18,14); x.fillStyle='#8d947c'; x.fillRect(236,116+i*56,70,14); }
    x.fillStyle='#1e2518'; x.fillRect(24,352,282,4); x.font='900 30px sans-serif'; x.fillText('TOTAL',24,404); x.fillStyle='#4a5d23'; x.fillRect(196,382,110,26); }));
  folha.position.z=.017; g.add(folha); g.add(rbox(.7,.94,.03,.015,mat(0xe9ebe2,{roughness:.7})));
  const verde=mat(0x3fae5a,{roughness:.35}); const bal=new T.Group(); bal.add(rbox(.42,.28,.08,.08,verde));
  const cau=new T.Mesh(new T.ConeGeometry(.06,.14,4),verde); cau.position.set(-.15,-.16,0); cau.rotation.z=Math.PI*.82; bal.add(cau);
  bal.add(at(plano(.3,.16,tex(150,80,(x)=>{ x.fillStyle='#fff'; x.fillRect(10,14,120,12); x.fillRect(10,42,86,12); })),0,0,.045));
  bal.position.set(.38,.4,.12); g.add(bal); g.userData.bal2=bal; g.userData.s=.95; g.userData.rx=.1; }
// calendário com check (agendamento online)
{ const g=item('agendar');
  const pag=plano(.8,.8,tex(400,400,(x)=>{ x.fillStyle='#f1f3ea'; x.fillRect(0,0,400,400); x.fillStyle='#4a5d23'; x.fillRect(0,0,400,92); x.fillStyle='#fff'; x.font='900 44px sans-serif'; x.textAlign='center'; x.fillText('AGENDA',200,62);
    for(let i=0;i<5;i++) for(let j=0;j<7;j++){ const on=i===2&&j===4; x.fillStyle=on?'#a9bd5f':'#dde0d2'; x.beginPath(); x.roundRect?x.roundRect(22+j*52,112+i*54,42,42,8):x.rect(22+j*52,112+i*54,42,42); x.fill(); } }));
  pag.position.z=.031; g.add(pag); g.add(rbox(.86,.86,.06,.04,mat(0xe3e6d8,{roughness:.6})));
  for(const x of [-.22,.22]){ const an=new T.Mesh(new T.TorusGeometry(.06,.016,10,32),cromo); an.position.set(x,.44,.02); g.add(an); }
  const ck=plano(.36,.36,tex(160,160,(x)=>{ x.fillStyle=SAGE; x.beginPath(); x.arc(80,80,76,0,7); x.fill(); x.strokeStyle='#14210f'; x.lineWidth=14; x.lineCap='round'; x.beginPath(); x.moveTo(44,84); x.lineTo(70,108); x.lineTo(118,54); x.stroke(); }));
  ck.position.set(.34,-.32,.08); g.add(ck); g.userData.ck=ck; g.userData.s=.95; g.userData.rx=.1; }
// carro (agenda do pátio)
{ const g=item('carro');
  const tinta=new T.MeshPhysicalMaterial({color:0x3b4a1f,metalness:.55,roughness:.22,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.3});
  const vid=mat(0x0d1012,{metalness:.9,roughness:.08});
  g.add(rbox(1.3,.3,.62,.12,tinta));
  g.add(at(rbox(.74,.27,.56,.1,vid),-.06,.25,0));
  g.add(at(rbox(.68,.06,.58,.03,tinta),-.06,.39,0));
  for(const [x,z] of [[-.42,.3],[.42,.3],[-.42,-.3],[.42,-.3]]){ const r=new T.Group(); const pn=cyl(.15,.1,preto,32); pn.rotation.x=Math.PI/2; r.add(pn); const ar=cyl(.09,.105,cromo,24); ar.rotation.x=Math.PI/2; r.add(ar); r.position.set(x,-.15,z); g.add(r); }
  const luz=mat(0xffffff,{emissive:0xfff3c0,emissiveIntensity:1.2}), lan=mat(0x5a0d0d,{emissive:0xc0281e,emissiveIntensity:.8});
  for(const z of [.18,-.18]){ g.add(at(box(.02,.06,.14,luz),.655,.04,z)); g.add(at(box(.02,.06,.14,lan),-.655,.04,z)); }
  g.userData.s=.85; g.userData.rx=.25; }
// prancheta com ordem de serviço
{ const g=item('os');
  g.add(rbox(.72,.95,.04,.03,mat(0x2a2f22,{roughness:.6})));
  const folha=plano(.62,.8,tex(310,400,(x)=>{ x.fillStyle='#fbfbf7'; x.fillRect(0,0,310,400); x.fillStyle='#111'; x.font='900 26px sans-serif'; x.fillText('ORDEM DE',22,50); x.fillText('SERVIÇO',22,82);
    x.strokeStyle='#111'; x.lineWidth=3; x.strokeRect(22,102,266,44); x.font='900 20px sans-serif'; x.fillText('PLACA',34,131);
    for(let i=0;i<4;i++){ x.strokeStyle='#4a5d23'; x.lineWidth=4; x.strokeRect(22,170+i*44,24,24); x.fillStyle='#c9cdbd'; x.fillRect(60,178+i*44,150-i*16,10); }
    x.fillStyle='#111'; x.font='900 20px sans-serif'; x.fillText('AVARIAS',22,372); x.fillStyle='#c9cdbd'; x.fillRect(122,360,150,10); }));
  folha.position.set(0,-.04,.026); g.add(folha); g.add(at(rbox(.26,.09,.06,.02,cromo),0,.46,.03)); g.userData.s=.95; g.userData.rx=.1; }
// sino (lembretes)
{ const g=item('lembretes'); const sinoG=new T.Group();
  const sino=lathe([[0,0],[.34,0],[.33,.05],[.27,.14],[.24,.36],[.2,.5],[.12,.58],[0,.6]],mat(0xb9c46a,{metalness:1,roughness:.22})); sino.position.y=-.45; sinoG.add(sino);
  sinoG.add(at(new T.Mesh(new T.SphereGeometry(.07,20,16),cromo),0,-.5,0)); sinoG.add(at(new T.Mesh(new T.TorusGeometry(.06,.018,10,24),cromo),0,.2,0));
  g.add(sinoG); g.userData.sino=sinoG;
  const bal=plano(.26,.26,tex(128,128,(x)=>{ x.fillStyle=ROSE; x.beginPath(); x.arc(64,64,62,0,7); x.fill(); x.fillStyle='#2a1c06'; x.font='900 72px sans-serif'; x.textAlign='center'; x.fillText('2',64,90); }));
  bal.position.set(.3,.12,.12); g.add(bal); g.userData.bal=bal; g.userData.s=1.05; g.userData.rx=.15; }
// frascos + moedas (estoque e financeiro)
{ const g=item('estoque');
  [[-.28,-.25,0x8b9a46,.2],[.0,-.3,0xe3e6d8,.15],[-.12,-.05,0xd9a441,.13]].forEach(([x,y,c,r],i)=>{ g.add(at(cyl(r,.24,new T.MeshPhysicalMaterial({color:c,roughness:.15,clearcoat:1}),40),x,y,i*.1)); g.add(at(cyl(r*1.03,.07,preto,40),x,y+.15,i*.1)); });
  for(let i=0;i<6;i++) g.add(at(cyl(.16,.045,ouro,48),.32+(i%2)*.01,-.38+i*.05,.05));
  const m=cyl(.16,.045,ouro,48); m.rotation.x=Math.PI/2; m.position.set(.3,.22,.12); g.add(m); g.userData.moeda=m; g.userData.s=1; }
// ---------- tela do celular ----------
function rr(x,y,w,h,r,ctx=SX){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function txt(s,x,y,font,cor,al='left',ctx=SX){ ctx.font=font; ctx.fillStyle=cor; ctx.textAlign=al; ctx.fillText(s,x,y); ctx.textAlign='left'; }
function chip(x,y,s,cor,fundo,ctx=SX){ ctx.font='800 19px Inter, sans-serif'; const w=ctx.measureText(s).width+26; ctx.fillStyle=fundo; rr(x,y,w,34,17,ctx); ctx.fill(); ctx.fillStyle=cor; ctx.fillText(s,x+13,y+24); return w; }
function check(x,y,ok){ SX.save(); SX.strokeStyle=ok?SAGE:LINE; SX.lineWidth=4; rr(x,y,34,34,9); SX.stroke(); if(ok){ SX.fillStyle=SAGE; rr(x,y,34,34,9); SX.fill(); SX.strokeStyle='#14210f'; SX.lineWidth=5; SX.lineCap='round'; SX.beginPath(); SX.moveTo(x+8,y+18); SX.lineTo(x+15,y+25); SX.lineTo(x+27,y+10); SX.stroke(); } SX.restore(); }
function topo(titulo,sub){ SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); txt('09:12',34,42,'600 20px Inter, sans-serif',MUT);
  SX.fillStyle=MUT; rr(SCW-74,28,40,18,5); SX.fill();
  txt(sub||'ORQUESTRA AUTO DETAIL',34,104,'800 18px Inter, sans-serif',CH); txt(titulo,34,148,'800 40px Inter, sans-serif',TXT); }
function card(x,y,w,h,borda){ SX.fillStyle=SURF; rr(x,y,w,h,20); SX.fill(); if(borda){ SX.strokeStyle=borda; SX.lineWidth=3; SX.stroke(); } }
function botao(x,y,w,h,s,ap=1,cor=CH){ SX.save(); SX.translate(x+w/2,y+h/2); SX.scale(ap,ap); SX.fillStyle=cor; rr(-w/2,-h/2,w,h,h/2); SX.fill(); txt(s,0,9,'800 24px Inter, sans-serif','#111214','center'); SX.restore(); }
function barra(x,y,w,v,cor){ SX.fillStyle=LINE; rr(x,y,w,14,7); SX.fill(); SX.fillStyle=cor; rr(x,y,Math.max(14,w*v),14,7); SX.fill(); }
function nav(ativo){ SX.fillStyle='#08090a'; SX.fillRect(0,SCH-96,SCW,96); SX.strokeStyle=LINE; SX.lineWidth=2; SX.beginPath(); SX.moveTo(0,SCH-96); SX.lineTo(SCW,SCH-96); SX.stroke();
  ['Início','Agenda','Clientes','Gestão'].forEach((s,i)=>{ const x=SCW/8+i*SCW/4; SX.fillStyle=i===ativo?CH:'#4d4f53'; SX.beginPath(); SX.arc(x,SCH-62,9,0,7); SX.fill(); txt(s,x,SCH-24,'700 17px Inter, sans-serif',i===ativo?CH:'#74767a','center'); }); }
const SLOTS=['08:00','09:00','10:00','11:00','13:00','14:00','15:00','16:00','17:00'];
const TELAS={
 splash(t){ SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); const g=SX.createRadialGradient(SCW/2,SCH*.42,10,SCW/2,SCH*.42,360); g.addColorStop(0,'rgba(169,189,95,.30)'); g.addColorStop(1,'rgba(169,189,95,0)'); SX.fillStyle=g; SX.fillRect(0,0,SCW,SCH);
   txt('ORQUESTRA',SCW/2,SCH*.42,'800 46px Inter, sans-serif',TXT,'center'); txt('AUTO DETAIL',SCW/2,SCH*.42+86,'900 72px Inter, sans-serif',CH,'center');
   SX.fillStyle=LINE; rr(120,SCH*.62,SCW-240,10,5); SX.fill(); SX.fillStyle=CH; rr(120,SCH*.62,(SCW-240)*cl((t-.4)/(o.n2-1.2)),10,5); SX.fill(); },
 catalogo(t){ topo('Catálogo','SERVIÇOS');
   ['Lavagem detalhada','Polimento técnico','Higienização interna','Vitrificação'].forEach((s,i)=>{ const y=186+i*84; const sel=i===1&&t>C.CAT+.3; card(30,y,SCW-60,70,sel?CH:null);
     SX.fillStyle=[SAGE,CH,ROSE,'#6f8a99'][i]; SX.beginPath(); SX.arc(64,y+35,9,0,7); SX.fill(); txt(s,88,y+44,'700 23px Inter, sans-serif',TXT); });
   const v=cl((t-C.PORTE+.4)/.4); if(v>0){ SX.save(); SX.globalAlpha=v; SX.translate(0,(1-eo(v))*40); const y=540; card(30,y,SCW-60,420,CH);
     chip(58,y+24,'PREÇO POR PORTE','#111214',CH); txt('Polimento técnico',58,y+104,'800 30px Inter, sans-serif',TXT);
     ['Pequeno','Médio','Grande'].forEach((n,i)=>{ const a=cl((t-C.PORTE-i*.25)/.3); const yy=y+140+i*62; SX.save(); SX.globalAlpha=v*(.25+.75*a); SX.fillStyle=LINE; rr(58,yy,SCW-116,50,14); SX.fill();
       txt(n,80,yy+34,'700 22px Inter, sans-serif',TXT); txt('R$ ••••',SCW-80,yy+34,'800 22px Inter, sans-serif',CH,'right'); SX.restore(); });
     const d=cl((t-C.DEFINE+.2)/.3); SX.save(); SX.globalAlpha=v*(.3+.7*d); SX.strokeStyle=CH; SX.setLineDash([10,8]); SX.lineWidth=3; rr(58,y+338,SCW-116,54,14); SX.stroke(); SX.setLineDash([]);
     txt('+ Adicionar porte',SCW/2,y+373,'800 22px Inter, sans-serif',CH,'center'); SX.restore(); SX.restore(); }
   nav(3); },
 orcamento(t){ topo('Novo orçamento','CLIENTES');
   card(30,184,SCW-60,96,null); txt('Cliente',58,224,'800 24px Inter, sans-serif',TXT); txt('Veículo · porte Médio',58,258,'600 19px Inter, sans-serif',MUT);
   [['Polimento técnico (Médio)',C.ORC],['Higienização interna',C.ORC+.35]].forEach(([s,tt],i)=>{ const a=cl((t-tt+.1)/.3); const y=300+i*82; SX.save(); SX.globalAlpha=.2+.8*a; card(30,y,SCW-60,68,null);
     txt(s,58,y+42,'700 21px Inter, sans-serif',TXT); txt('R$ ••••',SCW-58,y+42,'800 21px Inter, sans-serif',CH,'right'); SX.restore(); });
   const dsc=cl((t-C.DESC+.1)/.3), val=cl((t-C.VALID+.1)/.3), w2=(SCW-76)/2;
   SX.save(); SX.globalAlpha=.3+.7*dsc; card(30,476,w2,90,dsc>.9?CH:null); txt('Desconto',50,510,'700 18px Inter, sans-serif',MUT); txt(dsc>.5?'- R$ ••':'—',50,548,'800 23px Inter, sans-serif',TXT); SX.restore();
   SX.save(); SX.globalAlpha=.3+.7*val; card(46+w2,476,w2,90,val>.9?CH:null); txt('Validade',66+w2,510,'700 18px Inter, sans-serif',MUT); txt(val>.5?'7 dias':'—',66+w2,548,'800 23px Inter, sans-serif',TXT); SX.restore();
   card(30,584,SCW-60,72,null); txt('Total',58,630,'800 24px Inter, sans-serif',TXT); txt('R$ ••••',SCW-58,630,'800 26px Inter, sans-serif',CH,'right');
   botao(30,676,SCW-60,64,'Enviar no WhatsApp',t>C.WPP-.25&&t<C.WPP+.05?.94:1,SAGE);
   const w=cl((t-C.WPP-.1)/.35); if(w>0){ SX.save(); SX.globalAlpha=w; SX.translate(0,(1-eo(w))*80); const y=762; SX.fillStyle='#16241a'; rr(30,y,SCW-60,236,22); SX.fill(); SX.strokeStyle=SAGE; SX.lineWidth=3; SX.stroke();
     txt('WhatsApp do cliente',58,y+44,'800 22px Inter, sans-serif',SAGE); SX.fillStyle='#e6f0df'; rr(58,y+64,SCW-150,146,18); SX.fill();
     txt('*Orçamento nº 0001*',80,y+104,'800 20px Inter, sans-serif','#24331e'); SX.fillStyle='#4f6a45'; for(let i=0;i<3;i++) SX.fillRect(80,y+124+i*26,(SCW-220)-(i%2)*60,10); SX.restore(); }
   nav(2); },
 agendar(t){ const AC='#4a5d23', TX2='#23281c', MU2='#7b8070', LN2='#d6d9cc'; SX.fillStyle='#f3f4ee'; SX.fillRect(0,0,SCW,SCH); txt('09:12',34,42,'600 20px Inter, sans-serif',MU2); SX.fillStyle=MU2; rr(SCW-74,28,40,18,5); SX.fill();
   SX.fillStyle=AC; rr(34,70,54,54,14); SX.fill(); txt('E',61,108,'900 30px Inter, sans-serif','#fff','center'); txt('Sua estética',104,94,'800 22px Inter, sans-serif',TX2); txt('Agendamento online',104,120,'600 18px Inter, sans-serif',MU2);
   const s1=t>C.SERV-.1, s2=t>C.PORTE2-.1, s3=t>C.HOR-.1;
   txt('Serviço',34,180,'800 24px Inter, sans-serif',TX2);
   ['Lavagem detalhada','Polimento técnico'].forEach((n,i)=>{ const on=s1&&i===1; const y=198+i*70; SX.fillStyle=on?'#e6ead8':'#fff'; rr(34,y,SCW-68,58,14); SX.fill(); SX.strokeStyle=on?AC:LN2; SX.lineWidth=on?3:2; SX.stroke(); txt(n,56,y+38,'700 21px Inter, sans-serif',TX2); });
   txt('Porte do veículo',34,374,'800 24px Inter, sans-serif',s1?TX2:MU2);
   ['Pequeno','Médio','Grande'].forEach((n,i)=>{ const on=s2&&i===1; const w=(SCW-68)/3-10, x=34+i*(w+15); SX.save(); SX.globalAlpha=s1?1:.4; SX.fillStyle=on?AC:'#fff'; rr(x,392,w,54,14); SX.fill(); SX.strokeStyle=on?AC:LN2; SX.lineWidth=2; SX.stroke(); txt(n,x+w/2,427,'700 20px Inter, sans-serif',on?'#fff':TX2,'center'); SX.restore(); });
   txt('Horários livres',34,500,'800 24px Inter, sans-serif',s2?TX2:MU2);
   SLOTS.forEach((h,i)=>{ const x=34+(i%3)*((SCW-68)/3), y=518+Math.floor(i/3)*66, w=(SCW-68)/3-12; const sel=s3&&i===4; const a=s2?cl((t-C.PORTE2-i*.05)/.25):0;
     SX.save(); SX.globalAlpha=.15+.85*a; SX.fillStyle=sel?AC:'#fff'; rr(x,y,w,54,14); SX.fill(); SX.strokeStyle=sel?AC:LN2; SX.lineWidth=2; SX.stroke(); txt(h,x+w/2,y+35,'800 21px Inter, sans-serif',sel?'#fff':TX2,'center'); SX.restore(); });
   [['Veículo',738],['Placa (opcional)',806]].forEach(([n,y])=>{ SX.fillStyle='#fff'; rr(34,y,SCW-68,56,14); SX.fill(); SX.strokeStyle=LN2; SX.lineWidth=2; SX.stroke(); txt(n,54,y+36,'600 19px Inter, sans-serif',MU2); });
   SX.save(); SX.globalAlpha=s3?1:.4; SX.fillStyle=AC; rr(34,884,SCW-68,68,34); SX.fill(); txt('Solicitar horário',SCW/2,927,'800 24px Inter, sans-serif','#fff','center'); SX.restore();
   const p=cl((t-C.APROVA+.9)/.4); if(p>0){ SX.save(); SX.translate(0,(1-eo(p))*SCH*.5); SX.globalAlpha=p; SX.fillStyle=BG; rr(0,SCH-520,SCW,560,30); SX.fill(); SX.strokeStyle=CH; SX.lineWidth=3; SX.stroke();
     txt('AGENDAMENTO ONLINE',34,SCH-464,'800 18px Inter, sans-serif',CH); txt('Novo pedido',34,SCH-420,'800 32px Inter, sans-serif',TXT);
     card(30,SCH-394,SCW-60,120,null); txt('Polimento técnico · Médio',58,SCH-346,'800 23px Inter, sans-serif',TXT); txt('Qui · 13:00',58,SCH-306,'600 20px Inter, sans-serif',MUT);
     const w2=(SCW-76)/2; botao(30,SCH-252,w2,62,'Aprovar',t>C.APROVA-.2&&t<C.APROVA+.05?.93:1,SAGE); botao(46+w2,SCH-252,w2,62,'Recusar',1,'#c9cdbd');
     const c=cl((t-C.APROVA-.05)/.3); if(c>0){ SX.globalAlpha=p*c; txt('Incluído na agenda',SCW/2,SCH-150,'800 22px Inter, sans-serif',SAGE,'center'); } SX.restore(); } },
 patio(t){ topo('Agenda & Pátio','HOJE');
   const L=[['08:00','Lavagem detalhada','2h','Responsável 1',0,2],['09:00','Polimento técnico','4h','Responsável 2',1,4],['10:00','Higienização interna','3h','Responsável 2',2,3]];
   const e=cl((t-C.ENTR+.2)/.3), du=cl((t-C.DUR+.2)/.4), rs=cl((t-C.RESP+.2)/.3);
   L.forEach(([h,s,d,r,st,n],i)=>{ const y=186+i*150; const a=cl((t-o.n5-.2-i*.2)/.3); const conf=i>0&&t>C.SOBRE-.1; SX.save(); SX.globalAlpha=.15+.85*a; card(30,y,SCW-60,136,conf?RED:null);
     txt(h,58,y+44,'800 26px Inter, sans-serif',e>.5?CH:MUT); txt(s,160,y+44,'800 23px Inter, sans-serif',TXT);
     SX.fillStyle=LINE; rr(58,y+66,SCW-116,16,8); SX.fill(); SX.fillStyle=conf?RED:CH; rr(58+(SCW-116)*st/9,y+66,Math.max(16,(SCW-116)*n/9*du),16,8); SX.fill();
     txt('Duração '+d,58,y+116,'700 19px Inter, sans-serif',du>.5?TXT:MUT); txt(r,SCW-58,y+116,'700 19px Inter, sans-serif',rs>.5?SAGE:MUT,'right'); SX.restore(); });
   const w=cl((t-C.SOBRE+.15)/.3); if(w>0){ SX.save(); SX.globalAlpha=w; SX.translate(0,(1-eob(w))*50); const y=660; SX.fillStyle='rgba(224,106,98,.14)'; rr(30,y,SCW-60,170,20); SX.fill(); SX.strokeStyle=RED; SX.lineWidth=3; SX.stroke();
     txt('Atenção:',58,y+52,'800 25px Inter, sans-serif',RED); txt('Existem serviços com horários',58,y+96,'700 22px Inter, sans-serif',TXT); txt('sobrepostos no pátio hoje!',58,y+130,'700 22px Inter, sans-serif',TXT); SX.restore(); }
   nav(1); },
 os(t){ SX.fillStyle='#d9dccf'; SX.fillRect(0,0,SCW,SCH); txt('09:12',34,42,'600 20px Inter, sans-serif','#555');
   SX.save(); SX.translate(0,(1-eo(cl((t-o.n6)/.6)))*140);
   SX.fillStyle='#fff'; SX.shadowColor='rgba(0,0,0,.25)'; SX.shadowBlur=24; rr(26,70,SCW-52,SCH-110,10); SX.fill(); SX.shadowBlur=0;
   txt('ORDEM DE SERVIÇO',50,128,'900 30px Inter, sans-serif','#111'); txt('Nº 0001',SCW-50,128,'800 20px Inter, sans-serif','#555','right');
   SX.fillStyle='#111'; SX.fillRect(50,146,SCW-100,3);
   const pl=cl((t-C.PLACA+.1)/.3); SX.save(); if(pl>.05&&pl<1){ SX.fillStyle='rgba(169,189,95,.35)'; rr(50,168,SCW-100,78,10); SX.fill(); }
   SX.strokeStyle='#111'; SX.lineWidth=3; rr(50,170,SCW-100,74,10); SX.stroke(); txt('VEÍCULO',72,198,'800 15px Inter, sans-serif','#555'); txt('(ABC1D23) Veículo do cliente',72,230,'800 22px Inter, sans-serif','#111'); SX.restore();
   txt('Polimento técnico · Médio',50,292,'700 20px Inter, sans-serif','#111'); txt('R$ ••••',SCW-50,292,'800 20px Inter, sans-serif','#111','right');
   SX.strokeStyle='#111'; SX.lineWidth=2; rr(50,318,SCW-100,236,10); SX.stroke(); txt('CHECKLIST DE ENTRADA',70,350,'900 16px Inter, sans-serif','#111');
   ['Tapetes','Painel OK','Porta-Objetos','Estepe/Ferram.','Antena','Nível Comb.','Quilometr.','Chave Res.'].forEach((s,i)=>{ const x=70+(i%2)*((SCW-140)/2), y=372+Math.floor(i/2)*44; const h=cl((t-C.CHECK+.1-i*.09)/.2);
     SX.save(); if(h>0){ SX.fillStyle='rgba(169,189,95,'+(.45*h)+')'; rr(x-8,y-6,(SCW-140)/2-6,36,8); SX.fill(); } SX.strokeStyle='#111'; SX.lineWidth=2; SX.strokeRect(x,y+2,20,20); txt(s,x+32,y+19,'700 17px Inter, sans-serif','#111'); SX.restore(); });
   const av=cl((t-C.AVAR+.1)/.3); SX.save(); if(av>.05&&av<1){ SX.fillStyle='rgba(169,189,95,.35)'; rr(50,572,SCW-100,120,10); SX.fill(); }
   SX.strokeStyle='#111'; SX.lineWidth=2; rr(50,574,SCW-100,116,10); SX.stroke(); txt('AVARIAS IDENTIFICADAS',70,606,'900 16px Inter, sans-serif','#111'); SX.globalAlpha=.25+.75*av; txt('Risco leve no para-choque dianteiro.',70,646,'600 18px Inter, sans-serif','#333'); SX.restore();
   SX.fillStyle='#bfc2b6'; for(let i=0;i<4;i++) SX.fillRect(50,724+i*22,SCW-100-(i%2)*80,7);
   SX.fillStyle='#111'; SX.fillRect(70,900,180,2); SX.fillRect(SCW-250,900,180,2); txt('Cliente',160,924,'600 15px Inter, sans-serif','#555','center'); txt('Responsável',SCW-160,924,'600 15px Inter, sans-serif','#555','center');
   SX.restore();
   const ip=cl((t-C.IMPR+.15)/.3); if(ip>0&&t<C.PLACA-.2){ SX.save(); SX.globalAlpha=ip*cl((C.PLACA-.2-t)/.3); botao(SCW/2-120,SCH-130,240,60,'Imprimir',t>C.IMPR-.15&&t<C.IMPR+.1?.93:1,CH); SX.restore(); } },
 lembretes(t){ topo('Lembretes','AUTOMAÇÃO DE LEMBRETES');
   const G=[['Véspera (amanhã)',C.VESP,['Amanhã 09:00 · Lavagem','Amanhã 14:00 · Polimento']],['Pouco antes do horário',C.ANTES,['Hoje 11:00 · Vitrificação']]];
   let y=190; G.forEach(([tt,tc,L],gi)=>{ const a=cl((t-tc+.15)/.3); SX.save(); SX.globalAlpha=.3+.7*a; txt(tt,34,y+30,'800 24px Inter, sans-serif',CH); SX.restore(); y+=52;
     L.forEach((s,i)=>{ const v=cl((t-C.SEPARA+.1-i*.18-gi*.36)/.3); SX.save(); SX.globalAlpha=.15+.85*v; SX.translate((1-eo(v))*60,0); card(30,y,SCW-60,92,v>.9?CH:null);
       txt(s,58,y+56,'800 21px Inter, sans-serif',TXT); chip(SCW-58-104,y+29,'Enviar','#111214',SAGE); SX.restore(); y+=108; }); y+=20; });
   const p=cl((t-C.SEPARA-1.0)/.4); if(p>0){ SX.save(); SX.globalAlpha=p; card(30,y+10,SCW-60,120,SAGE); txt('Mensagem pronta,',58,y+60,'800 24px Inter, sans-serif',SAGE); txt('você só toca em enviar.',58,y+96,'800 24px Inter, sans-serif',SAGE); SX.restore(); }
   nav(0); },
 estoque(t){ topo('Estoque','GESTÃO');
   [['Shampoo automotivo',.62],['Composto polidor',.18],['Cera',.55]].forEach(([n,v],i)=>{ const y=186+i*92; const baixo=i===1&&t>C.REPOR-.1; card(30,y,SCW-60,78,baixo?RED:null); txt(n,58,y+48,'700 22px Inter, sans-serif',TXT);
     barra(SCW-230,y+33,140,v*cl((t-C.ESTQ+.3)/.5),baixo?RED:SAGE); if(baixo) chip(SCW-58-90,y+22,'Repor','#fff',RED); });
   const f=cl((t-C.FIN+.2)/.4); if(f>0){ SX.save(); SX.globalAlpha=f; const y=486; card(30,y,SCW-60,400,CH); txt('Financeiro',58,y+50,'800 28px Inter, sans-serif',TXT);
     [['Entradas',C.ENTRF,SAGE,.82],['Saídas',C.SAI,RED,.38],['Saldo',C.SALDO,CH,.44]].forEach(([n,tt,c,v],i)=>{ const a=cl((t-tt+.15)/.5); txt(n,58,y+118+i*96,'700 22px Inter, sans-serif',MUT); SX.fillStyle=LINE; rr(58,y+134+i*96,SCW-116,30,10); SX.fill(); SX.fillStyle=c; rr(58,y+134+i*96,Math.max(12,(SCW-116)*v*eo(a)),30,10); SX.fill(); });
     SX.restore(); }
   nav(3); },
 fim(t){ TELAS.splash(o.n2); }
};
const SEQ=[['splash',-1],['catalogo',o.n2-.25],['orcamento',o.n3-.25],['agendar',o.n4-.25],['patio',o.n5-.25],['os',o.n6-.25],['lembretes',o.n7-.25],['estoque',o.n8-.25],['fim',o.n9-.1]];
const tmp=document.createElement('canvas'); tmp.width=SCW; tmp.height=SCH; const TX=tmp.getContext('2d');
const tc=document.createElement('canvas'); tc.width=SCW; tc.height=SCH; const TC=tc.getContext('2d');
function desenhaTela(t){ let k=0; for(let i=0;i<SEQ.length;i++) if(t>=SEQ[i][1]) k=i;
  const p=eio((t-SEQ[k][1])/.4);
  if(k>0&&p<1){ TELAS[SEQ[k-1][0]](t); TX.clearRect(0,0,SCW,SCH); TX.drawImage(scC,0,0); TELAS[SEQ[k][0]](t); TC.clearRect(0,0,SCW,SCH); TC.drawImage(scC,0,0);
    SX.fillStyle=BG; SX.fillRect(0,0,SCW,SCH); SX.drawImage(tmp,-SCW*p,0); SX.drawImage(tc,SCW*(1-p),0); }
  else TELAS[SEQ[k][0]](t);
  scT.needsUpdate=true; }
// ---------- câmera, HUD ----------
const ITEMJ={catalogo:[o.n2+.1,o.n3-.35],orcamento:[o.n3+.1,o.n4-.35],agendar:[o.n4+.1,o.n5-.35],carro:[o.n5+.1,o.n6-.35],os:[o.n6+.1,o.n7-.35],lembretes:[o.n7+.1,o.n8-.35],estoque:[o.n8+.1,o.n9-.25]};
const PHX=-.36;
function proj(v){ const p=v.clone().project(cam); return [(p.x+1)/2*W,(1-p.y)/2*H]; }
function cantos(obj,a,cor=CH){ if(a<=0) return; const b=new T.Box3().setFromObject(obj); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const xx of [b.min.x,b.max.x]) for(const yy of [b.min.y,b.max.y]) for(const zz of [b.min.z,b.max.z]){ const [px,py]=proj(V(xx,yy,zz)); x0=Math.min(x0,px); y0=Math.min(y0,py); x1=Math.max(x1,px); y1=Math.max(y1,py);}
  const pad=22, L=42; x0-=pad; y0-=pad; x1+=pad; y1+=pad; X.save(); X.globalAlpha=a; X.strokeStyle=cor; X.lineWidth=6; X.lineCap='round'; X.shadowColor=cor; X.shadowBlur=14;
  for(const [cx,cy,sx,sy] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){ X.beginPath(); X.moveTo(cx,cy+sy*L); X.lineTo(cx,cy); X.lineTo(cx+sx*L,cy); X.stroke(); } X.restore(); }
const FICHAS=[ // [início, fim, nº, título, linha 1, linha 2]
 [o.n2+.3, o.n3-.45, 1, 'CATÁLOGO', 'Preço por porte do veículo', 'Você define os portes'],
 [o.n3+.3, o.n4-.45, 2, 'ORÇAMENTO', 'Com desconto e validade', 'Enviado pelo WhatsApp'],
 [o.n4+.3, o.n5-.45, 3, 'AGENDAMENTO ONLINE', 'O cliente pede pelo link', 'Você aprova ou recusa'],
 [o.n5+.3, o.n6-.45, 4, 'AGENDA DO PÁTIO', 'Entrada, duração e responsável', 'Aviso de horários sobrepostos'],
 [o.n6+.3, o.n7-.45, 5, 'ORDEM DE SERVIÇO', 'Pronta para imprimir', 'Placa, checklist e avarias'],
 [o.n7+.3, o.n8-.45, 6, 'LEMBRETES', 'Na véspera e pouco antes', 'Prontos para enviar'],
 [o.n8+.3, o.n9-.4, 7, 'ESTOQUE E FINANCEIRO', 'Alerta de reposição', 'Entradas, saídas e saldo']];
function ficha(t){ for(const f of FICHAS){ if(t<f[0]||t>f[1]) continue;
  const a=jan(t,f[0],f[1],.35,.3), sx=mix(-80,0,eo((t-f[0])/.45)); const x=70+sx, y=300, w=W-140, h=250;
  X.save(); X.globalAlpha=a; X.fillStyle='rgba(12,12,13,.88)'; rr(x,y,w,h,26,X); X.fill(); X.strokeStyle=CH; X.lineWidth=4; X.stroke();
  X.fillStyle=CH; rr(x,y,14,h,7,X); X.fill();
  X.font='700 34px Inter, sans-serif'; X.fillStyle=CH; X.fillText('MÓDULO '+f[2]+'/7',x+46,y+56);
  for(let i=0;i<7;i++){ X.fillStyle=i<f[2]?CH:'rgba(169,189,95,.22)'; rr(x+w-40-(7-i)*36,y+34,27,14,5,X); X.fill(); }
  X.font='800 60px Inter, sans-serif'; X.fillStyle='#fff'; X.fillText(f[3],x+46,y+128);
  X.font='600 38px Inter, sans-serif'; X.fillStyle=TXT; X.fillText(f[4],x+46,y+184);
  X.font='500 33px Inter, sans-serif'; X.fillStyle='rgba(232,226,214,.85)'; X.fillText(f[5],x+46,y+228);
  X.restore(); } }
const TOQ=[[C.CAT+.3,[270,305]],[C.DEFINE,[270,907]],[C.DESC,[140,520]],[C.VALID,[400,520]],[C.WPP-.15,[270,708]],[C.SERV,[270,297]],[C.PORTE2,[270,419]],[C.HOR-.1,[262,611]],[C.APROVA-.15,[146,919]],[C.IMPR-.15,[270,1040]],[C.SEPARA+.3,[420,289]]];
const TFIM=C.SEPARA+1.3;
function cursor(t){ if(t<TOQ[0][0]-.9||t>TFIM+.4) return; let k=-1; for(let i=0;i<TOQ.length;i++) if(t>=TOQ[i][0]-.6) k=i; if(k<0) k=0;
  const c=TOQ[k]; const alvo=proj(telaPt(...c[1])); const ini=k?proj(telaPt(...TOQ[k-1][1])):[W*.82,H*.7];
  const p=eio((t-(c[0]-.6))/.45); const x=mix(ini[0],alvo[0],p), y=mix(ini[1],alvo[1],p);
  const pr=t>c[0]-.05&&t<c[0]+.12, s=pr?.88:1; const d=t-c[0];
  const fo=t>TFIM?cl(1-(t-TFIM)/.4):cl((t-TOQ[0][0]+.9)/.3);
  X.save(); X.globalAlpha=fo;
  if(d>0&&d<.5){ X.strokeStyle='rgba(169,189,95,'+(1-d/.5)+')'; X.lineWidth=6; X.beginPath(); X.arc(x,y,20+d*150,0,7); X.stroke(); }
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
    if(g.userData.bal2){ const p=eob((t-C.WPP)/.4); g.userData.bal2.scale.setScalar(Math.max(.01,p)); g.userData.bal2.visible=t>C.WPP; }
    if(g.userData.sino){ let sw=0; for(const tt of [C.VESP,C.ANTES]){ const d=t-tt; if(d>0&&d<1.2) sw+=Math.sin(d*18)*.35*(1-d/1.2); } g.userData.sino.rotation.z=sw; const p=eob((t-C.ANTES)/.4); g.userData.bal.scale.setScalar(Math.max(.01,p)); g.userData.bal.visible=t>C.ANTES; }
    if(g.userData.pad){ g.userData.pad.rotation.y=t*7; }
    if(g.userData.moeda){ g.userData.moeda.rotation.z=t*4; g.userData.moeda.position.y=.22+Math.abs(Math.sin(t*3))*.1; } }
  R.render(S,cam);
  X.clearRect(0,0,W,H); X.drawImage(R.domElement,0,0);
  // abertura: SISTEMA 4 / ORQUESTRA AUTO DETAIL
  if(t<o.n2-.3){ const a=jan(t,.2,o.n2-.3,.2,.4); const pop=eob((t-.2)/.35);
    X.save(); X.globalAlpha=a; X.textAlign='center'; X.translate(W/2,410); X.scale(pop,pop);
    X.font='800 52px Inter, sans-serif'; X.fillStyle=CH; X.fillText('SISTEMA 4',0,-70);
    X.lineWidth=14; X.strokeStyle='rgba(8,9,10,.9)'; X.fillStyle='#fff'; X.font='900 76px Inter, sans-serif'; X.strokeText('ORQUESTRA',0,20); X.fillText('ORQUESTRA',0,20); X.font='900 112px Inter, sans-serif'; X.strokeText('AUTO DETAIL',0,132); X.fillText('AUTO DETAIL',0,132); X.restore(); }
  for(const k in ITENS){ const j=ITEMJ[k]; const a=jan(t,j[0]+.4,j[1],.3,.3); if(a>0) cantos(ITENS[k],a); if(ITENS[k].visible) faiscas(t,j[0]+.35,proj(ITENS[k].position)); }
  ficha(t);
  if(t>o.n9-.2){ const a=cl((t-o.n9+.2)/.4); X.save(); X.globalAlpha=a; X.textAlign='center';
    X.font='800 46px Inter, sans-serif'; X.fillStyle=CH; X.fillText('ESCOLHA O PRÓXIMO SISTEMA',W/2,372);
    const ops=['ORQUESTRA ONE','ORQUESTRA HUB','FACE ID','ORQUESTRA FIT','ORQUESTRA BLEND','ORQUESTRA STUDIO','TRANSGESTÃO'];
    const sel=Math.floor(Math.max(0,t-o.n9-.3)/.55)%ops.length;
    ops.forEach((s,i)=>{ const row=Math.floor(i/3), nr=row<2?3:ops.length-6; const cx=W/2+((i%3)-(nr-1)/2)*318, cy=420+row*112; const ap=eob((t-o.n9-i*.07)/.35); X.save(); X.translate(cx,cy+48); X.scale(ap,ap);
      X.fillStyle=i===sel?'rgba(169,189,95,.28)':'rgba(12,12,13,.88)'; rr(-146,-46,292,92,18,X); X.fill(); X.strokeStyle=i===sel?'#fff':CH; X.lineWidth=i===sel?5:3; X.stroke();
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
