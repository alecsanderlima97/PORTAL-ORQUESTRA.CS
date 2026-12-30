// FIT-01 "Por dentro do Orquestra Fit": cena 3D (Three.js) estilo jogo, quadro a quadro.
// Uso: node fit3d.js <saida_dir> [inicio_s fim_s]   (QUADROS=1.0,2.5 para prévia)
// Celular e itens modelados em código. As telas do celular são ilustrações simplificadas
// das funções reais do app (sem dados de alunos, sem números inventados).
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
// paleta do Orquestra Fit
const NEON='#f2e94e', NEONN=0xf2e94e, BRZ='#d09a5c', BRZN=0xb68149, GRN='#b8f23a', PAPER='#f2f0eb', IRON='#0e1012', CARD='#191d20', LINE='#292d30', STEEL='#a7aeb2';
function tex(w,h,draw){ const c=document.createElement('canvas'); c.width=w; c.height=h; if(draw) draw(c.getContext('2d'),w,h); const t=new T.CanvasTexture(c); t.encoding=T.sRGBEncoding; t.anisotropy=8; return t;}
{ const t=tex(4,256,(x)=>{ const g=x.createLinearGradient(0,0,0,256); g.addColorStop(0,'#15130c'); g.addColorStop(.5,'#0b0c0d'); g.addColorStop(1,'#050606'); x.fillStyle=g; x.fillRect(0,0,4,256);}); S.background=t; }
const cam=new T.PerspectiveCamera(40,W/H,.1,200);
S.add(new T.HemisphereLight(0xfff3d6,0x101214,.55));
const key=new T.DirectionalLight(0xfff1e0,1.5); key.position.set(4,6,8); S.add(key);
const rim=new T.DirectionalLight(0xf2c46a,1.2); rim.position.set(-6,3,-5); S.add(rim);
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,p)=>a+(b-a)*p;
const eio=p=>{p=cl(p);return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}, eo=p=>1-Math.pow(1-cl(p),3), eob=p=>{p=cl(p);const c1=1.70158,c3=c1+1;return 1+c3*Math.pow(p-1,3)+c1*Math.pow(p-1,2)};
const jan=(t,a,b,fi=.3,fo=.3)=>cl((t-a)/fi)*cl((b-t)/fo);
const V=(a,b,c)=>new T.Vector3(a,b,c);
function mat(color,o={}){ return new T.MeshStandardMaterial(Object.assign({color,roughness:.5,metalness:.2,envMapIntensity:.55},o)); }
function box(w,h,d,m){ return new T.Mesh(new T.BoxGeometry(w,h,d),m);}
function rbox(w,h,d,r,m){ return new T.Mesh(new RoundedBoxGeometry(w,h,d,4,r),m);}
function cyl(r,h,m,seg=40){ return new T.Mesh(new T.CylinderGeometry(r,r,h,seg),m);}
function at(o,x,y,z){o.position.set(x,y,z); return o;}
// ---------- celular ----------
const PH=new T.Group(); S.add(PH);
const PW=.78, PHH=1.6;
{ const corpo=mat(0x16181b,{metalness:.7,roughness:.3}), borda=mat(0x8a6a45,{metalness:.9,roughness:.28});
  PH.add(rbox(PW,PHH,.085,.07,corpo)); PH.add(at(rbox(PW+.012,PHH+.012,.05,.07,borda),0,0,-.005));
  PH.add(at(box(.06,.16,.03,borda),PW/2+.005,.35,0)); PH.add(at(cyl(.06,.02,corpo),.0,.0,0).rotateX(Math.PI/2));
}
const SCW=540, SCH=1140;
const scC=document.createElement('canvas'); scC.width=SCW; scC.height=SCH; const SX=scC.getContext('2d');
const scT=new T.CanvasTexture(scC); scT.encoding=T.sRGBEncoding; scT.anisotropy=8;
const scr=new T.Mesh(new T.PlaneGeometry(PW-.05,(PW-.05)*SCH/SCW),new T.MeshBasicMaterial({map:scT,toneMapped:false}));
scr.position.z=.0435; PH.add(scr);
const SCRW=PW-.05, SCRH=(PW-.05)*SCH/SCW;
// ponto da tela (px da tela -> mundo)
function telaPt(px,py){ return scr.localToWorld(V((px/SCW-.5)*SCRW,(.5-py/SCH)*SCRH,0)); }
// ---------- itens (um por módulo) ----------
const ITENS={};
function item(nome){ const g=new T.Group(); g.visible=false; S.add(g); ITENS[nome]=g; return g; }
const aco=mat(0x2a2e33,{metalness:.85,roughness:.3}), cromo=mat(0xc9ced4,{metalness:1,roughness:.18}), bronze=mat(BRZN,{metalness:.9,roughness:.3}), neonM=mat(0x2a2608,{emissive:NEONN,emissiveIntensity:1.2}), escuro=mat(0x131517,{roughness:.6});
// halter
{ const g=item('ficha'); g.add(cyl(.045,1.1,cromo).rotateZ(Math.PI/2));
  for(const s of [-1,1]){ for(const [x,r,h] of [[.32,.24,.09],[.42,.2,.08],[.5,.15,.06]]) g.add(at(cyl(r,h,x===.32?bronze:aco,48).rotateZ(Math.PI/2),s*x,0,0)); }
  g.add(at(cyl(.052,.34,mat(0x1a1c1f,{roughness:.9})).rotateZ(Math.PI/2),0,0,0)); g.userData.s=.95; }
// cronômetro
{ const g=item('treino'); const corpo=cyl(.42,.14,aco,64); corpo.rotation.x=Math.PI/2; g.add(corpo);
  const aro=new T.Mesh(new T.TorusGeometry(.42,.04,12,64),bronze); g.add(aro);
  const face=new T.Mesh(new T.CircleGeometry(.38,64),new T.MeshBasicMaterial({map:tex(256,256,(x)=>{ x.fillStyle='#f2f0eb'; x.fillRect(0,0,256,256); x.strokeStyle='#171305'; x.lineWidth=5; for(let i=0;i<60;i++){ const a=i/60*Math.PI*2, r0=i%5?112:100; x.beginPath(); x.moveTo(128+Math.sin(a)*r0,128-Math.cos(a)*r0); x.lineTo(128+Math.sin(a)*120,128-Math.cos(a)*120); x.stroke(); } }),toneMapped:false}));
  face.position.z=.072; g.add(face);
  const pont=new T.Group(); pont.position.z=.08; const pp=box(.022,.3,.01,mat(0x2a2608,{emissive:NEONN,emissiveIntensity:1.4})); pp.position.y=.13; pont.add(pp); g.add(pont); g.userData.pont=pont;
  g.add(at(cyl(.06,.12,cromo),0,.5,0)); g.add(at(cyl(.1,.05,bronze),0,.58,0)); g.userData.s=1; }
// balança (avaliação)
{ const g=item('avaliacao'); g.add(rbox(.9,.12,.9,.05,mat(0xe9e6df,{roughness:.35,metalness:.1})));
  g.add(at(rbox(.36,.02,.2,.01,new T.MeshBasicMaterial({map:tex(256,140,(x)=>{ x.fillStyle='#0a0b0c'; x.fillRect(0,0,256,140); x.fillStyle=NEON; for(let i=0;i<3;i++) x.fillRect(40+i*62,40,44,60); }),toneMapped:false})),0,.07,-.22));
  // fita métrica enrolada
  const fita=new T.Mesh(new T.TorusGeometry(.17,.07,10,40),mat(0xf2c94e,{roughness:.5})); fita.position.set(.3,.2,.25); g.add(fita); g.userData.s=1; g.userData.rx=.55; }
// calendário
{ const g=item('agenda'); g.add(rbox(.8,.82,.08,.04,mat(0xf2f0eb,{roughness:.6})));
  g.add(at(rbox(.8,.2,.1,.04,mat(BRZN,{metalness:.4,roughness:.4})),0,.33,.01));
  const f=new T.Mesh(new T.PlaneGeometry(.72,.56),new T.MeshBasicMaterial({map:tex(360,280,(x)=>{ x.fillStyle='#f2f0eb'; x.fillRect(0,0,360,280); for(let r=0;r<4;r++) for(let c=0;c<6;c++){ x.fillStyle=(r===1&&c===3)?NEON:'#d6d2c8'; x.fillRect(16+c*56,20+r*64,44,48);} x.fillStyle='#171305'; x.font='700 28px sans-serif'; x.fillText('✓',16+3*56+10,20+64+36); }),toneMapped:false}));
  f.position.set(0,-.08,.045); g.add(f);
  for(const x of [-.22,.22]) g.add(at(new T.Mesh(new T.TorusGeometry(.05,.015,8,20),cromo),x,.45,0)); g.userData.s=1; }
// moedas + caixa (gestão)
{ const g=item('gestao'); const ouro=mat(0xd9a441,{metalness:1,roughness:.25});
  for(let i=0;i<6;i++) g.add(at(cyl(.2,.05,ouro,48),-.22+(i%2)*.012,-.3+i*.055,0));
  const cx=rbox(.5,.4,.45,.03,mat(0x8a6038,{roughness:.8})); cx.position.set(.28,-.12,-.05); g.add(cx);
  g.add(at(box(.52,.06,.47,mat(0x6b4a2b,{roughness:.8})),.28,.0,-.05));
  const c2=cyl(.2,.05,ouro,48); c2.rotation.x=Math.PI/2; c2.position.set(-.05,.25,.1); g.add(c2); g.userData.moeda=c2; g.userData.s=1; }
// quiosque (monitor no pedestal)
const KW=1.15, KH=.72;
const kC=document.createElement('canvas'); kC.width=800; kC.height=500; const KX=kC.getContext('2d'); const kT=new T.CanvasTexture(kC); kT.encoding=T.sRGBEncoding;
{ const g=item('quiosque'); g.add(rbox(KW+.08,KH+.08,.07,.03,mat(0x16181b,{metalness:.6,roughness:.35})));
  const tela=new T.Mesh(new T.PlaneGeometry(KW,KH),new T.MeshBasicMaterial({map:kT,toneMapped:false})); tela.position.z=.037; g.add(tela);
  g.add(at(box(.08,.9,.08,aco),0,-.8,-.06)); g.add(at(rbox(.55,.05,.35,.02,aco),0,-1.25,-.06)); g.userData.s=1; g.userData.tela=tela; }
// selos de acesso (3 áreas)
const SELOS=[['GESTÃO','admin'],['PROFESSOR','prof'],['ALUNO','aluno']].map(([nome,ic],i)=>{ const g=new T.Group(); g.visible=false; S.add(g);
  const d=cyl(.3,.06,mat(0x1a1c1f,{metalness:.6,roughness:.35}),64); d.rotation.x=Math.PI/2; g.add(d);
  const ar=new T.Mesh(new T.TorusGeometry(.3,.025,10,64),bronze); g.add(ar);
  const f=new T.Mesh(new T.CircleGeometry(.27,64),new T.MeshBasicMaterial({map:tex(256,256,(x)=>{ x.fillStyle='#14171a'; x.fillRect(0,0,256,256); x.strokeStyle=NEON; x.fillStyle=NEON; x.lineWidth=10; x.lineCap='round'; x.lineJoin='round';
     if(ic==='admin'){ x.strokeRect(70,90,116,84); x.beginPath(); x.moveTo(104,90); x.lineTo(104,72); x.lineTo(152,72); x.lineTo(152,90); x.stroke(); x.beginPath(); x.moveTo(70,126); x.lineTo(186,126); x.stroke(); }
     if(ic==='prof'){ x.strokeRect(80,62,96,124); x.beginPath(); x.moveTo(102,100); x.lineTo(154,100); x.moveTo(102,128); x.lineTo(154,128); x.moveTo(102,156); x.lineTo(136,156); x.stroke(); x.fillRect(106,52,44,20); }
     if(ic==='aluno'){ x.beginPath(); x.arc(128,96,30,0,7); x.stroke(); x.beginPath(); x.arc(128,196,58,Math.PI*1.08,Math.PI*1.92); x.stroke(); }
     x.font='800 30px Inter, sans-serif'; x.textAlign='center'; x.fillStyle=PAPER; x.fillText(nome,128,236); }),toneMapped:false}));
  f.position.z=.032; g.add(f); g.userData.i=i; return g; });
// ---------- tela do celular ----------
function rr(x,y,w,h,r,ctx=SX){ ctx.beginPath(); ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
function txt(s,x,y,font,cor,al='left',ctx=SX){ ctx.font=font; ctx.fillStyle=cor; ctx.textAlign=al; ctx.fillText(s,x,y); ctx.textAlign='left'; }
function chip(x,y,s,cor,fundo,ctx=SX){ ctx.font='800 19px Inter, sans-serif'; const w=ctx.measureText(s).width+26; ctx.fillStyle=fundo; rr(x,y,w,34,17,ctx); ctx.fill(); ctx.fillStyle=cor; ctx.fillText(s,x+13,y+24); return w; }
function check(x,y,ok,a=1){ SX.save(); SX.globalAlpha*=a; SX.strokeStyle=ok?GRN:LINE; SX.lineWidth=4; rr(x,y,34,34,9); SX.stroke(); if(ok){ SX.fillStyle=GRN; rr(x,y,34,34,9); SX.fill(); SX.strokeStyle='#17250f'; SX.lineWidth=5; SX.lineCap='round'; SX.beginPath(); SX.moveTo(x+8,y+18); SX.lineTo(x+15,y+25); SX.lineTo(x+27,y+10); SX.stroke(); } SX.restore(); }
// bonequinho fazendo agachamento (ilustração do GIF de exercício)
function boneco(ctx,cx,base,s,f,cor){ const q=(1-Math.cos(f*Math.PI*2))/2; const hip=[cx-6*s*q, base-62*s+30*s*q], kn=[cx+16*s*q, base-30*s+6*s*q], sh=[cx+8*s*q, hip[1]-48*s+4*s*q];
  ctx.save(); ctx.strokeStyle=cor; ctx.lineWidth=9*s; ctx.lineCap='round'; ctx.lineJoin='round';
  ctx.beginPath(); ctx.moveTo(cx-4*s,base); ctx.lineTo(kn[0],kn[1]); ctx.lineTo(hip[0],hip[1]); ctx.lineTo(sh[0],sh[1]); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sh[0],sh[1]+6*s); ctx.lineTo(sh[0]+30*s,sh[1]+8*s+6*s*q); ctx.stroke();
  ctx.fillStyle=cor; ctx.beginPath(); ctx.arc(sh[0]+2*s,sh[1]-20*s,12*s,0,7); ctx.fill();
  ctx.strokeStyle=STEEL; ctx.lineWidth=6*s; ctx.beginPath(); ctx.moveTo(sh[0]-40*s,sh[1]+2*s); ctx.lineTo(sh[0]+44*s,sh[1]+2*s); ctx.stroke();
  ctx.fillStyle=BRZ; for(const dx of [-44,40]) { rr(sh[0]+dx*s,sh[1]-16*s,8*s,36*s,3,ctx); ctx.fill(); }
  ctx.restore(); }
function topo(titulo,sub){ SX.fillStyle=IRON; SX.fillRect(0,0,SCW,SCH); txt('9:41',34,42,'600 20px Inter, sans-serif',STEEL);
  SX.fillStyle=STEEL; rr(SCW-74,28,40,18,5); SX.fill();
  txt(sub||'ORQUESTRA FIT',34,104,'800 18px Inter, sans-serif',BRZ); txt(titulo,34,148,'800 40px Inter, sans-serif',PAPER); }
function navInferior(ativo){ SX.fillStyle='#0a0b0c'; SX.fillRect(0,SCH-96,SCW,96); SX.strokeStyle=LINE; SX.lineWidth=2; SX.beginPath(); SX.moveTo(0,SCH-96); SX.lineTo(SCW,SCH-96); SX.stroke();
  ['Início','Treinos','Agenda','Perfil'].forEach((s,i)=>{ const x=SCW/8+i*SCW/4; SX.fillStyle=i===ativo?NEON:'#4a5054'; SX.beginPath(); SX.arc(x,SCH-62,9,0,7); SX.fill(); txt(s,x,SCH-24,'700 17px Inter, sans-serif',i===ativo?NEON:'#6d7478','center'); }); }
function card(x,y,w,h,borda){ SX.fillStyle=CARD; rr(x,y,w,h,20); SX.fill(); if(borda){ SX.strokeStyle=borda; SX.lineWidth=3; SX.stroke(); } }
function botao(x,y,w,h,s,ap=1){ SX.save(); SX.translate(x+w/2,y+h/2); SX.scale(ap,ap); SX.fillStyle=NEON; rr(-w/2,-h/2,w,h,h/2); SX.fill(); txt(s,0,9,'800 24px Inter, sans-serif','#171305','center'); SX.restore(); }
const TELAS={
 splash(t){ SX.fillStyle=IRON; SX.fillRect(0,0,SCW,SCH); const g=SX.createRadialGradient(SCW/2,SCH*.42,10,SCW/2,SCH*.42,360); g.addColorStop(0,'rgba(208,154,92,.35)'); g.addColorStop(1,'rgba(208,154,92,0)'); SX.fillStyle=g; SX.fillRect(0,0,SCW,SCH);
   txt('ORQUESTRA',SCW/2,SCH*.42,'800 46px Inter, sans-serif',PAPER,'center'); txt('FIT',SCW/2,SCH*.42+104,'900 118px Inter, sans-serif',NEON,'center');
   SX.fillStyle=LINE; rr(120,SCH*.62,SCW-240,10,5); SX.fill(); SX.fillStyle=NEON; rr(120,SCH*.62,(SCW-240)*cl((t-.4)/(o.n2-1.2)),10,5); SX.fill(); },
 areas(t){ topo('Quem está entrando?','ACESSO');
   const L=[['Gestão','Operação, equipe e números',C.GES],['Professor','Monta e publica treinos',C.PRO],['Aluno','Seus treinos, evolução e agenda',C.ALU]];
   L.forEach(([n,d,tt],i)=>{ const y=200+i*170, a=eob((t-tt+.25)/.4); if(t<tt-.25) return; SX.save(); SX.globalAlpha=cl((t-tt+.25)/.25); SX.translate(0,(1-a)*30);
     const on=t>tt&&t<(L[i+1]?L[i+1][2]:C.CADA); card(30,y,SCW-60,146,on?NEON:LINE); txt(n,62,y+62,'800 34px Inter, sans-serif',PAPER); txt(d,62,y+106,'500 21px Inter, sans-serif',STEEL);
     // cadeado: cada um vê só o seu
     const lk=cl((t-C.CADA-i*.15)/.3); if(lk>0){ SX.save(); SX.globalAlpha*=lk; SX.strokeStyle=GRN; SX.lineWidth=5; SX.beginPath(); SX.arc(SCW-92,y+58,14,Math.PI,0); SX.stroke(); SX.fillStyle=GRN; rr(SCW-112,y+58,40,32,6); SX.fill(); SX.restore(); }
     SX.restore(); });
   navInferior(0); },
 ficha(t){ topo('Montar ficha','PROFESSOR');
   const F=[['Aquecimento e mobilidade',C.AQU],['Força e musculação',C.FOR],['Condicionamento cardiovascular',C.CAR],['Desaceleração e recuperação',C.FIN]];
   F.forEach(([n,tt],i)=>{ const y=190+i*104, a=cl((t-tt+.3)/.3); SX.save(); SX.globalAlpha=.35+.65*a; card(30,y,SCW-60,88,a>=1&&t<tt+1.2?BRZ:null);
     txt((i+1)+'',62,y+56,'800 28px Inter, sans-serif',BRZ); txt(n,100,y+56,'700 24px Inter, sans-serif',PAPER); check(SCW-90,y+27,a>=1); SX.restore(); });
   // card do exercício com GIF
   const g=cl((t-C.GIF+.6)/.4); if(g>0){ SX.save(); SX.globalAlpha=g; const y=620; card(30,y,SCW-60,300,NEON);
     SX.fillStyle='#0a0b0c'; rr(52,y+22,210,256,14); SX.fill(); boneco(SX,157,y+250,1.05,(t-C.GIF)*.9,PAPER); chip(62,y+32,'GIF','#171305',NEON);
     txt('Agachamento',284,y+80,'800 27px Inter, sans-serif',PAPER); txt('livre',284,y+114,'800 27px Inter, sans-serif',PAPER); txt('Quadríceps, glúteos',284,y+156,'500 19px Inter, sans-serif',STEEL); SX.restore(); }
   botao(30,950,SCW-60,74,'Publicar ficha',t>o.n4-.55&&t<o.n4-.35?.94:1); },
 treino(t){ topo('Meu treino','ALUNO');
   const y=186; card(30,y,SCW-60,330,null); SX.fillStyle='#0a0b0c'; rr(52,y+22,SCW-104,220,14); SX.fill(); boneco(SX,SCW/2,y+222,1.0,(t-o.n4)*.9,PAPER); chip(62,y+32,'GIF','#171305',NEON);
   txt('Agachamento livre',52,y+290,'800 28px Inter, sans-serif',PAPER);
   const ini=t>C.INI; if(!ini) botao(30,540,SCW-60,74,'Iniciar exercício',t>C.INI-.2?.94:1);
   else { card(30,540,SCW-60,74,NEON); const s=Math.floor((t-C.INI)); txt('EM ANDAMENTO',62,586,'800 22px Inter, sans-serif',NEON); txt('00:'+String(s).padStart(2,'0'),SCW-62,587,'800 28px Inter, sans-serif',PAPER,'right'); }
   // carga e séries
   const r=cl((t-C.REG+.3)/.3); SX.save(); SX.globalAlpha=.35+.65*r; card(30,640,SCW-60,96,null); txt('Carga',62,698,'700 24px Inter, sans-serif',STEEL);
   SX.strokeStyle=r>=1?NEON:LINE; SX.lineWidth=3; rr(SCW-230,660,168,56,12); SX.stroke(); txt('kg',SCW-82,698,'700 22px Inter, sans-serif',STEEL,'right');
   if(r>=1){ const k=Math.floor((t-C.REG)*3)%2; if(k) { SX.fillStyle=NEON; SX.fillRect(SCW-206,672,3,32);} }
   card(30,756,SCW-60,150,null); txt('Séries',62,806,'700 24px Inter, sans-serif',STEEL);
   for(let i=0;i<4;i++){ const ok=t>C.REG+.5+i*.45; check(62+i*110,838,ok); txt((i+1)+'ª',104+i*110,863,'700 20px Inter, sans-serif',ok?PAPER:STEEL); }
   SX.restore(); navInferior(1); },
 avaliacao(t){ topo('Avaliação física','AVALIAÇÕES');
   const M=[['Peso','kg'],['Gordura corporal','%'],['Bíceps','cm'],['Cintura','cm'],['Peito','cm'],['Coxa','cm']];
   M.forEach(([n,u],i)=>{ const y=184+i*74, a=cl((t-C.PESO+.3-i*.22)/.3); SX.save(); SX.globalAlpha=.3+.7*a; card(30,y,SCW-60,62,null); txt(n,58,y+41,'700 23px Inter, sans-serif',PAPER); txt(u,SCW-58,y+41,'700 21px Inter, sans-serif',BRZ,'right');
     SX.fillStyle=LINE; rr(SCW-250,y+26,150,10,5); SX.fill(); SX.fillStyle=BRZ; rr(SCW-250,y+26,150*a*(.45+.1*((i*37)%5)),10,5); SX.fill(); SX.restore(); });
   const y=650; card(30,y,SCW-60,300,null); txt('Evolução',58,y+48,'800 26px Inter, sans-serif',PAPER);
   SX.strokeStyle=LINE; SX.lineWidth=2; for(let k=0;k<4;k++){ SX.beginPath(); SX.moveTo(58,y+100+k*48); SX.lineTo(SCW-58,y+100+k*48); SX.stroke(); }
   const p=cl((t-C.EVO+1.2)/1.6); const pts=[0,.18,.12,.35,.42,.58,.7].map((v,i,a)=>[58+i*(SCW-116)/(a.length-1), y+250-v*150]);
   SX.strokeStyle=NEON; SX.lineWidth=6; SX.lineCap='round'; SX.lineJoin='round'; SX.beginPath(); const n=(pts.length-1)*p;
   for(let i=0;i<=Math.floor(n);i++) i?SX.lineTo(...pts[i]):SX.moveTo(...pts[i]); if(n%1>0){ const a=pts[Math.floor(n)], b=pts[Math.ceil(n)]; SX.lineTo(mix(a[0],b[0],n%1),mix(a[1],b[1],n%1)); } SX.stroke();
   navInferior(3); },
 agenda(t){ topo('Aulas e reservas','AGENDA');
   const A=[['07:00','Funcional'],['12:00','Alongamento'],['18:30','Spinning'],['19:30','Funcional']];
   A.forEach(([h,n],i)=>{ const y=190+i*150; card(30,y,SCW-60,130,null); txt(h,58,y+56,'800 30px Inter, sans-serif',BRZ); txt(n,58,y+98,'700 24px Inter, sans-serif',PAPER);
     let st=['DISPONÍVEL',GRN,'#17250f'];
     if(i===1&&t>C.RES) st=['RESERVADA','#171305',NEON];
     if(i===2) st=t>C.ESP?['LISTA DE ESPERA','#171305',BRZ]:['LOTADA',PAPER,'#5a2a1a'];
     SX.font='800 19px Inter, sans-serif'; const w=SX.measureText(st[0]).width+26; chip(SCW-58-w,y+30,st[0],st[1],st[2]);
     if(i===1&&t>C.RES-.6&&t<C.RES+.4){ SX.strokeStyle=NEON; SX.lineWidth=3; rr(30,y,SCW-60,130,20); SX.stroke(); }
     if(i===2&&t>C.ESP-.6&&t<C.ESP+.6){ SX.strokeStyle=BRZ; SX.lineWidth=3; rr(30,y,SCW-60,130,20); SX.stroke(); } });
   navInferior(2); },
 gestao(t){ topo('Gestão','DONO DA ACADEMIA');
   const G=[['Planos e mensalidades',C.MEN,'$'],['Contas a pagar',C.CON,'≡'],['Estoque',C.EST,'▦'],['Venda no balcão',C.BAL,'✓']];
   G.forEach(([n,tt,ic],i)=>{ const x=30+(i%2)*(SCW/2-15), y=190+Math.floor(i/2)*250, w=SCW/2-45, a=eob((t-tt+.25)/.4); if(t<tt-.25) return;
     SX.save(); SX.translate(x+w/2,y+115); SX.scale(a,a); SX.translate(-x-w/2,-y-115); const on=t>tt&&t<tt+1.0; card(x,y,w,230,on?NEON:null);
     SX.fillStyle=on?NEON:'#2a2608'; SX.beginPath(); SX.arc(x+52,y+60,30,0,7); SX.fill(); txt(ic,x+52,y+72,'900 32px Inter, sans-serif',on?'#171305':NEON,'center');
     const pal=n.split(' '); let ln=[''],k=0; for(const p of pal){ if((ln[k]+' '+p).length>12&&ln[k]) {k++; ln[k]='';} ln[k]=(ln[k]?ln[k]+' ':'')+p; }
     ln.forEach((s,j)=>txt(s,x+24,y+140+j*34,'800 25px Inter, sans-serif',PAPER)); SX.restore(); });
   // barra de resumo (sem valores)
   const r=cl((t-C.MEN)/1.5); card(30,700,SCW-60,200,null); txt('Resumo financeiro',58,748,'800 24px Inter, sans-serif',PAPER);
   [[GRN,.8],[BRZ,.5],[NEON,.65]].forEach(([c,v],i)=>{ SX.fillStyle=LINE; rr(58,780+i*36,SCW-116,16,8); SX.fill(); SX.fillStyle=c; rr(58,780+i*36,(SCW-116)*v*eo(r),16,8); SX.fill(); });
   navInferior(0); },
 scan(t){ // câmera lendo o QR do quiosque, depois abre o app
   const ab=t>C.CEL+.2; if(ab){ TELAS.treino(o.n4+1.8+(t-C.CEL)*0); SX.fillStyle='rgba(184,242,58,'+cl(1-(t-C.CEL-.2)/.6)*.4+')'; SX.fillRect(0,0,SCW,SCH); return; }
   SX.fillStyle='#050606'; SX.fillRect(0,0,SCW,SCH); txt('Aponte para o QR code',SCW/2,120,'700 26px Inter, sans-serif',PAPER,'center');
   SX.strokeStyle=NEON; SX.lineWidth=8; SX.lineCap='round'; const b=110, x0=SCW/2-170, y0=SCH/2-170, s=340;
   for(const [cx,cy,sx,sy] of [[x0,y0,1,1],[x0+s,y0,-1,1],[x0,y0+s,1,-1],[x0+s,y0+s,-1,-1]]){ SX.beginPath(); SX.moveTo(cx,cy+sy*60); SX.lineTo(cx,cy); SX.lineTo(cx+sx*60,cy); SX.stroke(); }
   const vis=cl((t-C.QR+.4)/.4); if(vis>0){ SX.globalAlpha=vis; desenhaQR(SX,x0+40,y0+40,260); SX.globalAlpha=1; }
   const ly=y0+((t*1.4)%1)*s; SX.fillStyle='rgba(242,233,78,.7)'; SX.fillRect(x0+10,ly,s-20,4); },
 fim(t){ TELAS.splash(o.n2); }
};
// QR ilustrativo (padrão decorativo, não é um código lido de verdade)
const QRM=[]; { let s=11; const r=()=>{s=(s*16807)%2147483647; return s/2147483647;}; for(let i=0;i<25;i++){ QRM.push([]); for(let j=0;j<25;j++) QRM[i].push(r()<.47); } }
function desenhaQR(ctx,x,y,s){ const c=s/25; ctx.fillStyle='#f2f0eb'; ctx.fillRect(x-c,y-c,s+2*c,s+2*c); ctx.fillStyle='#0a0b0c';
  const fin=(i,j)=>(i<7&&j<7)||(i<7&&j>17)||(i>17&&j<7);
  for(let i=0;i<25;i++) for(let j=0;j<25;j++){ if(fin(i,j)) continue; if(QRM[i][j]) ctx.fillRect(x+j*c,y+i*c,c+.5,c+.5); }
  for(const [i,j] of [[0,0],[0,18],[18,0]]){ ctx.fillRect(x+j*c,y+i*c,7*c,7*c); ctx.fillStyle='#f2f0eb'; ctx.fillRect(x+(j+1)*c,y+(i+1)*c,5*c,5*c); ctx.fillStyle='#0a0b0c'; ctx.fillRect(x+(j+2)*c,y+(i+2)*c,3*c,3*c); } }
function telaQuiosque(t){ const x=KX; x.fillStyle=IRON; x.fillRect(0,0,800,500); x.fillStyle='#0a0b0c'; x.fillRect(0,0,800,70);
  txt('ORQUESTRA FIT',30,46,'800 26px Inter, sans-serif',NEON,'left',x); txt('RECEPÇÃO',770,46,'700 20px Inter, sans-serif',STEEL,'right',x);
  txt('Buscar meu treino',30,130,'800 36px Inter, sans-serif',PAPER,'left',x);
  x.strokeStyle=LINE; x.lineWidth=3; rr(30,155,440,64,14,x); x.stroke(); txt('Seu nome',54,197,'500 24px Inter, sans-serif',STEEL,'left',x);
  x.fillStyle=CARD; rr(30,245,440,220,16,x); x.fill(); txt('PROGRAMA ATUAL',54,290,'800 20px Inter, sans-serif',BRZ,'left',x);
  ['Aquecimento','Força','Cardio','Finalização'].forEach((s,i)=>{ x.fillStyle=i<2?NEON:LINE; x.fillRect(54,312+i*36,10,22); txt(s,76,331+i*36,'700 22px Inter, sans-serif',PAPER,'left',x); });
  desenhaQR(x,530,140,220); txt('Abra no celular',640,420,'700 22px Inter, sans-serif',PAPER,'center',x);
  const pul=jan(t,C.QR-.3,C.CEL+.4,.2,.3); if(pul>0){ x.strokeStyle='rgba(242,233,78,'+pul+')'; x.lineWidth=6; rr(510,120,260,260,16,x); x.stroke(); }
  kT.needsUpdate=true; }
// troca de tela com empurrão lateral
const SEQ=[['splash',-1],['areas',o.n2-.2],['ficha',o.n3-.25],['treino',o.n4-.25],['avaliacao',o.n5-.25],['agenda',o.n6-.25],['gestao',o.n7-.25],['scan',C.QR-.6],['fim',o.n9-.1]];
const tmp=document.createElement('canvas'); tmp.width=SCW; tmp.height=SCH; const TX=tmp.getContext('2d');
function desenhaTela(t){ let k=0; for(let i=0;i<SEQ.length;i++) if(t>=SEQ[i][1]) k=i;
  const p=eio((t-SEQ[k][1])/.4);
  if(k>0&&p<1){ TELAS[SEQ[k-1][0]](t); TX.drawImage(scC,0,0); TELAS[SEQ[k][0]](t); const novo=document.createElement('canvas'); }
  if(k>0&&p<1){ // compõe: antiga sai à esquerda, nova entra pela direita
    const nova=SX.getImageData(0,0,SCW,SCH); SX.fillStyle=IRON; SX.fillRect(0,0,SCW,SCH);
    SX.drawImage(tmp,-SCW*p,0); const tc=document.createElement('canvas'); tc.width=SCW; tc.height=SCH; tc.getContext('2d').putImageData(nova,0,0); SX.drawImage(tc,SCW*(1-p),0);
  } else TELAS[SEQ[k][0]](t);
  scT.needsUpdate=true; }
// ---------- câmera e celular ----------
const ITEMJ={ficha:[o.n3+.1,o.n4-.35],treino:[o.n4+.1,o.n5-.35],avaliacao:[o.n5+.1,o.n6-.35],agenda:[o.n6+.1,o.n7-.35],gestao:[o.n7+.1,o.n8-.35],quiosque:[o.n8-.05,o.n9+.2]};
const PHX=-.36;
function proj(v){ const p=v.clone().project(cam); return [(p.x+1)/2*W,(1-p.y)/2*H]; }
function cantos(obj,a,cor=NEON){ if(a<=0) return; const b=new T.Box3().setFromObject(obj); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const xx of [b.min.x,b.max.x]) for(const yy of [b.min.y,b.max.y]) for(const zz of [b.min.z,b.max.z]){ const [px,py]=proj(V(xx,yy,zz)); x0=Math.min(x0,px); y0=Math.min(y0,py); x1=Math.max(x1,px); y1=Math.max(y1,py);}
  const pad=22, L=42; x0-=pad; y0-=pad; x1+=pad; y1+=pad; X.save(); X.globalAlpha=a; X.strokeStyle=cor; X.lineWidth=6; X.lineCap='round'; X.shadowColor=cor; X.shadowBlur=14;
  for(const [cx,cy,sx,sy] of [[x0,y0,1,1],[x1,y0,-1,1],[x0,y1,1,-1],[x1,y1,-1,-1]]){ X.beginPath(); X.moveTo(cx,cy+sy*L); X.lineTo(cx,cy); X.lineTo(cx+sx*L,cy); X.stroke(); } X.restore(); }
const FICHAS=[ // [início, fim, rótulo, título, linha 1, linha 2]
 [o.n2+.3, o.n3-.45, 'ACESSO', 'TRÊS ÁREAS', 'Gestão · Professor · Aluno', 'Cada perfil vê só o que é seu'],
 [o.n3+.3, o.n4-.45, 'MÓDULO 1/6', 'FICHA DE TREINO', 'O professor monta e publica', 'Aquecimento · força · cardio · final'],
 [o.n4+.3, o.n5-.45, 'MÓDULO 2/6', 'TREINO NO CELULAR', 'O aluno inicia cada exercício', 'E registra carga e séries'],
 [o.n5+.3, o.n6-.45, 'MÓDULO 3/6', 'AVALIAÇÃO FÍSICA', 'Peso, gordura e medidas', 'Evolução ao longo do tempo'],
 [o.n6+.3, o.n7-.45, 'MÓDULO 4/6', 'AGENDA DE AULAS', 'Reserva direto pelo app', 'Lista de espera quando lota'],
 [o.n7+.3, o.n8-.45, 'MÓDULO 5/6', 'GESTÃO', 'Mensalidades e contas a pagar', 'Estoque e venda no balcão'],
 [o.n8+.3, o.n9-.4, 'MÓDULO 6/6', 'QUIOSQUE', 'O treino na tela da recepção', 'QR code abre o app no celular']];
function ficha(t){ for(const f of FICHAS){ if(t<f[0]||t>f[1]) continue;
  const a=jan(t,f[0],f[1],.35,.3), sx=mix(-80,0,eo((t-f[0])/.45)); const x=70+sx, y=300, w=W-140, h=250;
  X.save(); X.globalAlpha=a; X.fillStyle='rgba(12,13,14,.88)'; rr(x,y,w,h,26,X); X.fill(); X.strokeStyle=NEON; X.lineWidth=4; X.stroke();
  X.fillStyle=NEON; rr(x,y,14,h,7,X); X.fill();
  X.font='700 34px Inter, sans-serif'; X.fillStyle=NEON; X.fillText(f[2],x+46,y+56);
  const n=f[2].startsWith('MÓDULO')?+f[2].split(' ')[1][0]:0; if(n) for(let i=0;i<6;i++){ X.fillStyle=i<n?NEON:'rgba(242,233,78,.22)'; rr(x+w-46-(6-i)*40,y+34,30,14,5,X); X.fill(); }
  X.font='800 62px Inter, sans-serif'; X.fillStyle='#fff'; X.fillText(f[3],x+46,y+128);
  X.font='600 39px Inter, sans-serif'; X.fillStyle=PAPER; X.fillText(f[4],x+46,y+184);
  X.font='500 33px Inter, sans-serif'; X.fillStyle='rgba(225,220,205,.85)'; X.fillText(f[5],x+46,y+228);
  X.restore(); } }
// toques do cursor (tempo, ponto na tela do celular em px)
const TOQ=[[C.GES-.1,[270,270]],[o.n4-.45,[270,987]],[C.INI-.15,[270,577]],[C.RES-.1,[270,430]],[C.ESP-.1,[270,580]],[C.MEN-.1,[140,320]]];
function cursor(t){ if(t<C.GES-.9||t>C.MEN+1.2) return; let k=-1; for(let i=0;i<TOQ.length;i++) if(t>=TOQ[i][0]-.6) k=i; if(k<0) k=0;
  const c=TOQ[k]; const alvo=proj(telaPt(...c[1])); const ini=k?proj(telaPt(...TOQ[k-1][1])):[W*.82,H*.7];
  const p=eio((t-(c[0]-.6))/.45); const x=mix(ini[0],alvo[0],p), y=mix(ini[1],alvo[1],p);
  const pr=t>c[0]-.05&&t<c[0]+.12, s=pr?.88:1; const d=t-c[0];
  const fo=t>C.MEN+.6?cl(1-(t-C.MEN-.6)/.4):cl((t-C.GES+.9)/.3);
  X.save(); X.globalAlpha=fo;
  if(d>0&&d<.5){ X.strokeStyle='rgba(242,233,78,'+(1-d/.5)+')'; X.lineWidth=6; X.beginPath(); X.arc(x,y,20+d*150,0,7); X.stroke(); }
  X.translate(x,y); X.scale(s*1.3,s*1.3); X.shadowColor='rgba(0,0,0,.6)'; X.shadowBlur=10;
  X.beginPath(); X.moveTo(0,0); X.lineTo(0,52); X.lineTo(13,40); X.lineTo(23,62); X.lineTo(32,58); X.lineTo(22,37); X.lineTo(39,37); X.closePath();
  X.fillStyle='#fff'; X.fill(); X.lineWidth=3.5; X.strokeStyle='#0a0b0c'; X.stroke(); X.restore(); }
// faíscas de "item coletado"
function faiscas(t,t0,[x,y]){ const d=t-t0; if(d<0||d>.7) return; X.save(); for(let i=0;i<14;i++){ const a=i/14*Math.PI*2+i, r=40+d*320*(.6+.4*((i*7)%3)/2); X.globalAlpha=1-d/.7; X.fillStyle=i%3?NEON:BRZ; X.beginPath(); X.arc(x+Math.cos(a)*r,y+Math.sin(a)*r,7*(1-d/.7)+2,0,7); X.fill(); } X.restore(); }
window.render=(t)=>{
  // câmera: aproxima no começo, leve balanço
  const cz=mix(8.5,5.35,eio((t-.0)/1.6)); const cp=V(.12+Math.sin(t*.5)*.12, .3+Math.sin(t*.7)*.05, cz); cam.position.copy(cp); cam.fov=40; cam.updateProjectionMatrix(); cam.lookAt(V(.12,.16,0)); cam.updateMatrixWorld();
  // celular: entra girando, depois desloca para a esquerda quando há item
  const ent=eob((t-.15)/1.1); let foco=0; for(const k in ITEMJ) foco=Math.max(foco,jan(t,ITEMJ[k][0]-.1,ITEMJ[k][1]+.1,.5,.5));
  const sel=jan(t,C.GES-.5,o.n3-.3,.5,.5); foco=Math.max(foco,sel);
  PH.position.set(mix(0,PHX,Math.max(foco,0))+mix(0,0,sel), mix(-3.5,0,ent)+Math.sin(t*1.1)*.03, 0);
  PH.rotation.set(-.06+Math.sin(t*.8)*.03, mix(Math.PI*2.2,0,eo((t-.15)/1.4))+mix(.18,.32,foco)*1+Math.sin(t*.6)*.05-.18*sel, mix(.25,0,ent)*0);
  PH.updateMatrixWorld();
  desenhaTela(t); telaQuiosque(t);
  // selos das áreas: saem do celular e ficam em arco no alto
  const SEL_T=[C.GES,C.PRO,C.ALU];
  SELOS.forEach((g,i)=>{ const s0=SEL_T[i]-.35; const a=eob((t-s0)/.5), b=eio((t-(o.n3-.6))/.45); const v=a*(1-b); g.visible=v>.01;
    const alvo=V(.56, .6-i*.6, .5); const orig=PH.localToWorld(V(0,0,.1)); g.position.copy(orig.clone().lerp(alvo,v)); g.scale.setScalar(Math.max(.01,v)*.95);
    g.rotation.set(.05,-.25+Math.sin(t*1.3+i)*.25+(1-a)*3,0); });
  // itens: saem da tela do celular e ficam à direita girando
  for(const k in ITENS){ const g=ITENS[k], j=ITEMJ[k]; const a=eob((t-j[0])/.55), b=eio((t-j[1])/.4); const v=a*(1-b); g.visible=v>.01; if(!g.visible) continue;
    const alvo=k==='quiosque'?V(.5,.12,.25):V(.6,-.05,.6); const orig=PH.localToWorld(V(0,0,.1)); g.position.copy(orig.clone().lerp(alvo,cl(v)));
    g.position.y+=Math.sin(t*1.6)*.04*v; const s=(g.userData.s||1)*Math.max(.01,v)*(k==='quiosque'?.7:.9);
    g.scale.setScalar(s); g.rotation.set((g.userData.rx||.12)+Math.sin(t*.9)*.08, k==='quiosque'?-.35+Math.sin(t*.7)*.06:-.3+Math.sin((t-j[0])*1.1)*.55+(1-a)*2.5, k==='ficha'?.35:0);
    if(g.userData.pont) g.userData.pont.rotation.z=-(t-C.INI)*Math.PI*2/6*(t>C.INI?1:0);
    if(g.userData.moeda){ g.userData.moeda.rotation.z=t*4; g.userData.moeda.position.y=.25+Math.abs(Math.sin(t*3))*.12; } }
  R.render(S,cam);
  X.clearRect(0,0,W,H); X.drawImage(R.domElement,0,0);
  // feixe do QR (quiosque -> celular)
  { const a=jan(t,C.QR-.2,C.CEL+.3,.2,.3); if(a>0){ const q=ITENS.quiosque; const qp=proj(q.localToWorld(V(.25,.05,.05))), pp=proj(PH.localToWorld(V(0,.05,.05)));
    X.save(); X.globalAlpha=a*.85; const g=X.createLinearGradient(qp[0],qp[1],pp[0],pp[1]); g.addColorStop(0,'rgba(242,233,78,.0)'); g.addColorStop(.5,'rgba(242,233,78,.55)'); g.addColorStop(1,'rgba(242,233,78,.0)');
    X.fillStyle=g; X.beginPath(); X.moveTo(qp[0],qp[1]-90); X.lineTo(pp[0],pp[1]-30); X.lineTo(pp[0],pp[1]+30); X.lineTo(qp[0],qp[1]+90); X.closePath(); X.fill(); X.restore(); } }
  // abertura: SISTEMA 1 / ORQUESTRA FIT
  if(t<o.n2-.3){ const a=jan(t,.2,o.n2-.3,.2,.4); const pop=eob((t-.2)/.35);
    X.save(); X.globalAlpha=a; X.textAlign='center'; X.translate(W/2,410); X.scale(pop,pop);
    X.font='800 52px Inter, sans-serif'; X.fillStyle=NEON; X.fillText('SISTEMA 1',0,-40);
    X.font='900 104px Inter, sans-serif'; X.lineWidth=14; X.strokeStyle='rgba(8,9,10,.9)'; X.strokeText('ORQUESTRA FIT',0,72); X.fillStyle='#fff'; X.fillText('ORQUESTRA FIT',0,72); X.restore(); }
  // cantoneiras e faíscas
  for(const k in ITENS){ const j=ITEMJ[k]; const a=jan(t,j[0]+.4,j[1],.3,.3); if(a>0) cantos(ITENS[k],a); if(ITENS[k].visible) faiscas(t,j[0]+.35,proj(ITENS[k].position)); }
  SELOS.forEach((g,i)=>{ if(g.visible) faiscas(t,[C.GES,C.PRO,C.ALU][i]+.1,proj(g.position)); });
  ficha(t);
  // menu final: escolha o próximo sistema
  if(t>o.n9-.2){ const a=cl((t-o.n9+.2)/.4); X.save(); X.globalAlpha=a; X.textAlign='center';
    X.font='800 46px Inter, sans-serif'; X.fillStyle=NEON; X.fillText('ESCOLHA O PRÓXIMO SISTEMA',W/2,372);
    const ops=['ORQUESTRA ONE','ORQUESTRA HUB','FACE ID','AUTO DETAIL','ORQUESTRA BLEND','ORQUESTRA STUDIO','TRANSGESTÃO'];
    const sel=Math.floor(Math.max(0,t-o.n9-.3)/.55)%ops.length;
    ops.forEach((s,i)=>{ const row=Math.floor(i/3), nr=row<2?3:ops.length-6; const cx=W/2+((i%3)-(nr-1)/2)*318, cy=420+row*112; const ap=eob((t-o.n9-i*.07)/.35); X.save(); X.translate(cx,cy+48); X.scale(ap,ap);
      X.fillStyle=i===sel?'rgba(242,233,78,.25)':'rgba(12,13,14,.88)'; rr(-146,-46,292,92,18,X); X.fill(); X.strokeStyle=i===sel?'#fff':NEON; X.lineWidth=i===sel?5:3; X.stroke();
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
