// A pequena engrenagem: cena 100% em código (canvas), renderizada quadro a quadro.
// Uso: node cena.js <saida_dir> [inicio_s fim_s]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const out = process.argv[2];
const T0 = +(process.argv[3] || 0), T1 = +(process.argv[4] || 55.3);
const ICDIR = process.env.LUCIDE_DIR || 'node_modules/lucide-static/icons';
const icones = {};
for (const n of ['headset', 'package', 'wallet', 'truck']) icones[n] = fs.readFileSync(path.join(ICDIR, n + '.svg'), 'utf8');
fs.mkdirSync(out, { recursive: true });

const html = `<!doctype html><html><body style="margin:0;background:#000">
<canvas id="c" width="1080" height="1920"></canvas>
<script>
const W=1080,H=1920, cv=document.getElementById('c'), X=cv.getContext('2d');
const off=document.createElement('canvas'); off.width=W; off.height=H; const O=off.getContext('2d');
const ICS=${JSON.stringify(icones)}, img={};
window.carregar=async()=>{for(const k in ICS){const s=ICS[k].replace(/stroke="currentColor"/,'stroke="#cfeeff"').replace(/stroke-width="2"/,'stroke-width="1.7"');
  const im=new Image(); im.src='data:image/svg+xml;base64,'+btoa(s); await im.decode(); img[k]=im;}};
// ---------- utilidades ----------
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,p)=>a+(b-a)*p;
const eio=p=>{p=cl(p);return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}, eo=p=>1-Math.pow(1-cl(p),3);
const janela=(t,a,b,fi=.3,fo=.3)=>cl((t-a)/fi)*cl((b-t)/fo);
let semente=7; const rnd=()=>{semente=(semente*16807)%2147483647;return (semente-1)/2147483646};
// ---------- engrenagens (mundo) ----------
const M=8;
const G=[ // nome, dentes, pai, ângulo da ligação (graus)
 {n:'A',T:44},{n:'B',T:20,p:0,a:35},{n:'P',T:10,p:1,a:100},{n:'C',T:32,p:2,a:160},
 {n:'D',T:24,p:3,a:120},{n:'E',T:36,p:4,a:30},{n:'F',T:18,p:5,a:150},{n:'G',T:40,p:5,a:-20,ger:1}];
G[0].x=540; G[0].y=520;
G.forEach((g,i)=>{g.r=M*g.T/2; if(i){const q=G[g.p], th=g.a*Math.PI/180, d=q.r+g.r; g.x=q.x+d*Math.cos(th); g.y=q.y+d*Math.sin(th); g.th=th;}});
const ROT={C:'headset',D:'package',E:'wallet',F:'truck'}, NOMES={C:'ATENDIMENTO',D:'ESTOQUE',E:'CAIXA',F:'ENTREGA'};
const TFALA={C:30.0,D:30.66,E:31.23,F:31.8}, LADO={C:1,D:-1,E:1,F:-1};
function perfil(g){ // caminho da engrenagem com raios vazados
  const p=new Path2D(), T=g.T, ro=g.r+M, rr=g.r-1.25*M;
  for(let k=0;k<T;k++){const a=k*2*Math.PI/T, s=Math.PI/T;
    const pts=[[rr,a-s*.62],[ro,a-s*.32],[ro,a+s*.32],[rr,a+s*.62]];
    pts.forEach(([r,an],j)=>{const x=r*Math.cos(an),y=r*Math.sin(an); (k||j)?p.lineTo(x,y):p.moveTo(x,y)});
    const a2=a+s*.62, a3=(k+1)*2*Math.PI/T-s*.62; p.arc(0,0,rr,a2,a3);}
  p.closePath();
  const aro=rr-1.6*M, cubo=Math.max(g.r*.24,M*1.6), nr=g.T>=24?6:g.T>=16?5:0;
  if(nr){const w=Math.max(M*.9,g.r*.09);
    for(let k=0;k<nr;k++){const a0=k*2*Math.PI/nr, a1=(k+1)*2*Math.PI/nr, da=w/aro, db=w/(cubo+M);
      p.moveTo((cubo+M*.6)*Math.cos(a0+db),(cubo+M*.6)*Math.sin(a0+db));
      p.arc(0,0,aro,a0+da,a1-da); p.arc(0,0,cubo+M*.6,a1-db,a0+db,true); p.closePath();}}
  p.moveTo(M*.9,0); p.arc(0,0,M*.9,0,Math.PI*2); // furo do eixo
  return p;
}
G.forEach(g=>g.path=perfil(g));
// fase inicial para os dentes encaixarem
G.forEach((g,i)=>{g.ang=0; if(i){const q=G[g.p]; g.fase=(q.T/g.T); }});
function angulos(base){G.forEach((g,i)=>{if(!i){g.ang=base;return;} const q=G[g.p];
  g.ang=-(q.T/g.T)*(q.ang-g.th)+g.th+Math.PI+Math.PI/g.T;});}
function metal(ctx,g,cor){ // gradientes fixos em relação à luz (não giram com a peça)
  const c=cor||{hi:'#ffe3a1',mid:'#c99543',lo:'#6b4718'};
  const r=ctx.createRadialGradient(-g.r*.35,-g.r*.45,g.r*.1,0,0,g.r*1.25);
  r.addColorStop(0,c.hi); r.addColorStop(.45,c.mid); r.addColorStop(1,c.lo); return r;
}
function desenharEng(ctx,g,o){
  ctx.save(); ctx.translate(g.x+(o.dx||0),g.y+(o.dy||0));
  ctx.shadowColor='rgba(0,0,0,.6)'; ctx.shadowBlur=28; ctx.shadowOffsetX=10; ctx.shadowOffsetY=16;
  ctx.save(); ctx.rotate(g.ang+(o.wob||0)); ctx.fillStyle=metal(ctx,g,o.cor); ctx.fill(g.path,'evenodd'); ctx.restore();
  ctx.shadowColor='transparent';
  // brilho escovado (cônico) fixo na luz
  ctx.save(); ctx.rotate(g.ang+(o.wob||0)); ctx.clip(g.path,'evenodd'); ctx.rotate(-g.ang-(o.wob||0));
  const cg=ctx.createConicGradient(-0.9,0,0);
  [[0,'rgba(255,255,255,.28)'],[.12,'rgba(255,255,255,0)'],[.5,'rgba(255,255,255,.16)'],[.62,'rgba(255,255,255,0)'],[1,'rgba(255,255,255,.28)']].forEach(([a,b])=>cg.addColorStop(a,b));
  ctx.fillStyle=cg; ctx.fillRect(-g.r-M*2,-g.r-M*2,2*g.r+M*4,2*g.r+M*4);
  if(o.tinta){ctx.fillStyle=o.tinta; ctx.fillRect(-g.r-M*2,-g.r-M*2,2*g.r+M*4,2*g.r+M*4);}
  ctx.restore();
  ctx.save(); ctx.rotate(g.ang+(o.wob||0)); ctx.lineWidth=1.6; ctx.strokeStyle='rgba(40,22,4,.75)'; ctx.stroke(g.path);
  if(o.aro){ctx.shadowColor=o.aro; ctx.shadowBlur=26; ctx.strokeStyle=o.aro; ctx.lineWidth=3.2; ctx.globalAlpha=o.aroA??1; ctx.stroke(g.path);}
  ctx.restore();
  // cubo central
  const cr=Math.max(g.r*.24,M*1.6), hg=ctx.createRadialGradient(-cr*.3,-cr*.3,1,0,0,cr);
  hg.addColorStop(0,'#fff1c8'); hg.addColorStop(1,'#8a5f22'); ctx.fillStyle=hg;
  ctx.beginPath(); ctx.arc(0,0,cr*.55,0,Math.PI*2); ctx.fill();
  ctx.fillStyle='#1b1006'; ctx.beginPath(); ctx.arc(0,0,cr*.18,0,Math.PI*2); ctx.fill();
  ctx.restore();
}
// ---------- câmera ----------
const CAM=[[0,540,700,.42],[2.4,540,640,.6],[4.6,600,800,1.0],[6.2,700,790,1.15],[7.4,760,830,2.5],[9.8,765,830,2.75],[13.5,765,830,2.95],
 [13.95,765,830,2.9],[14.7,580,650,1.0],[15.4,540,520,1.3],[17.5,540,380,1.15],[18.4,540,700,.42],[22.7,540,700,.42],[24.1,660,770,1.25],
 [25.9,760,830,2.5],[27.3,760,830,2.3],[28.8,600,900,1.12],[35.8,600,900,1.12],[37.2,600,890,1.06],[41.3,600,890,1.06],[42.6,540,700,.5],
 [45.7,540,700,.47],[46.6,790,900,1.0],[54.3,800,900,1.06],[56,800,900,1.06]];
function camera(t){let i=0; while(i<CAM.length-2&&CAM[i+1][0]<=t)i++; const a=CAM[i],b=CAM[i+1], p=eio((t-a[0])/(b[0]-a[0]));
  return [mix(a[1],b[1],p),mix(a[2],b[2],p),Math.exp(mix(Math.log(a[3]),Math.log(b[3]),p))];}
// ---------- velocidade do mecanismo ----------
function vel(t){
  if(t<11.4) return 1; if(t<13.83) return mix(1,.3,eio((t-11.4)/2.3));
  if(t<26.9) return 0; if(t<28.3) return eio((t-26.9)/1.4);
  if(t<33.66) return 1; if(t<36.06) return 0; if(t<37.2) return 1.15*eio((t-36.06)/1.1); return 1.15;
}
let angBase=0, tAnt=null;
// ---------- cenário ----------
const estrelas=Array.from({length:140},()=>[rnd()*3600-1300,rnd()*2600-1700,rnd()*1.6+.4,rnd()*6]);
const predios=[]; {let x=-1500; while(x<2600){const w=120+rnd()*190, h=500+rnd()*1300; if(x+w<150||x>930) predios.push([x,w,h,rnd()]); x+=w+8+rnd()*30;}}
const poeira=Array.from({length:90},()=>[rnd()*900+200,rnd()*1300+150,rnd()*2+.6,rnd()*6]);
const fagulhas=Array.from({length:60},()=>[rnd(),rnd(),rnd()]);
function ceu(t){const g=X.createLinearGradient(0,-2200,0,3200); g.addColorStop(0,'#02060d'); g.addColorStop(.55,'#0b1d31'); g.addColorStop(1,'#13304a');
  X.fillStyle=g; X.fillRect(-3000,-3000,7000,8000);
  estrelas.forEach(([x,y,r,f])=>{X.globalAlpha=.35+.35*Math.sin(t*1.3+f); X.fillStyle='#dfefff'; X.beginPath(); X.arc(x,y,r,0,7); X.fill();}); X.globalAlpha=1;
  // lua com halo
  const lg=X.createRadialGradient(-520,-900,10,-520,-900,420); lg.addColorStop(0,'rgba(220,235,255,.9)'); lg.addColorStop(.12,'rgba(200,225,255,.35)'); lg.addColorStop(1,'rgba(120,170,220,0)');
  X.fillStyle=lg; X.beginPath(); X.arc(-520,-900,420,0,7); X.fill();
}
function cidade(t,atraso){
  predios.forEach(([x,w,h,s])=>{const y=3000-h; const g=X.createLinearGradient(0,y,0,3000); g.addColorStop(0,'#13263b'); g.addColorStop(1,'#08121e');
    X.fillStyle=g; X.fillRect(x,y,w,h+400);
    X.fillStyle='rgba(140,204,242,.10)'; X.fillRect(x,y,2,h);
    for(let yy=y+40;yy<2960;yy+=70) for(let xx=x+22;xx<x+w-30;xx+=48){const k=Math.sin(xx*12.9+yy*7.3+s*99);
      if(k>.15){let a=.55+.35*Math.sin(t*.7+k*20); if(atraso>0&&k>.6) a*=1-atraso*(.5+.5*Math.sin(t*14+k*30));
        X.fillStyle='rgba(255,'+(196+Math.round(k*40))+',120,'+a.toFixed(3)+')'; X.fillRect(xx,yy,20,30);}}});
  X.fillStyle='#050b13'; X.fillRect(-3000,3000,7000,2000);
}
const JAN={x:250,y:190,w:720,h:1210,r:70};
function torre(t){
  X.save(); const g=X.createLinearGradient(80,0,1000,0); g.addColorStop(0,'#0c1a2a'); g.addColorStop(.5,'#1a3047'); g.addColorStop(1,'#0a1622');
  const p=new Path2D(); p.moveTo(70,-120); p.lineTo(540,-560); p.lineTo(1010,-120); p.lineTo(1010,3100); p.lineTo(70,3100); p.closePath();
  const jan=new Path2D(); jan.roundRect(JAN.x,JAN.y,JAN.w,JAN.h,JAN.r); p.addPath(jan);
  const sino=new Path2D(); sino.roundRect(400,-210,280,250,[140,140,0,0]); p.addPath(sino);
  X.fillStyle=g; X.fill(p,'evenodd');
  X.strokeStyle='rgba(140,204,242,.16)'; X.lineWidth=4; X.stroke(p);
  X.strokeStyle='rgba(255,214,140,.35)'; X.lineWidth=6; X.stroke(jan);
  X.restore();
}
function sino(t){ // dentro do arco do campanário
  const tocou=t<13.83?Math.sin(t*2.2)*.05:0;
  X.save(); X.translate(540,-170); X.rotate(tocou);
  const g=X.createLinearGradient(-90,0,90,0); g.addColorStop(0,'#6b4718'); g.addColorStop(.4,'#ffe3a1'); g.addColorStop(1,'#7a5520');
  X.fillStyle=g; X.beginPath(); X.moveTo(-18,8); X.quadraticCurveTo(-30,60,-60,120); X.quadraticCurveTo(-90,175,-100,190); X.lineTo(100,190);
  X.quadraticCurveTo(90,175,60,120); X.quadraticCurveTo(30,60,18,8); X.closePath(); X.fill();
  X.fillStyle='#3a250c'; X.beginPath(); X.arc(0,198,16,0,7); X.fill(); X.restore();
  const x=janela(t,16.25,17.9,.18,.4);
  if(x>0){X.save(); X.globalAlpha=x; X.strokeStyle='#ff5a4f'; X.lineWidth=16; X.lineCap='round'; X.shadowColor='#ff5a4f'; X.shadowBlur=30;
    const s=60*(.6+.4*eo((t-16.25)/.25)); X.beginPath(); X.moveTo(540-s,-80-s); X.lineTo(540+s,-80+s); X.moveTo(540+s,-80-s); X.lineTo(540-s,-80+s); X.stroke(); X.restore();}
}
function mostrador(t,trava){
  X.save(); X.translate(540,520);
  const vidro=X.createRadialGradient(-80,-120,20,0,0,300); vidro.addColorStop(0,'rgba(200,230,255,.10)'); vidro.addColorStop(1,'rgba(10,25,40,.18)');
  X.fillStyle=vidro; X.beginPath(); X.arc(0,0,300,0,7); X.fill();
  X.lineWidth=46; const ar=X.createLinearGradient(-300,-300,300,300); ar.addColorStop(0,'#ffe3a1'); ar.addColorStop(.5,'#a87430'); ar.addColorStop(1,'#5c3c12');
  X.strokeStyle=ar; X.beginPath(); X.arc(0,0,278,0,7); X.stroke();
  X.strokeStyle='rgba(30,15,2,.8)'; X.lineWidth=3; X.beginPath(); X.arc(0,0,255,0,7); X.stroke(); X.beginPath(); X.arc(0,0,301,0,7); X.stroke();
  for(let k=0;k<60;k++){const a=k*Math.PI/30, l=k%5?10:26; X.strokeStyle=k%5?'rgba(40,22,4,.7)':'#2a1704'; X.lineWidth=k%5?2.5:7;
    X.beginPath(); X.moveTo(Math.cos(a)*(298-l),Math.sin(a)*(298-l)); X.lineTo(Math.cos(a)*294,Math.sin(a)*294); X.stroke();}
  const tremor=trava?Math.sin(t*60)*.035*janela(t,14.9,16.0,.05,.3):0;
  const min=-Math.PI/2+angBase*.25+tremor, hor=-Math.PI/2+angBase*.25/12+2.1;
  const ponteiro=(a,l,w,c)=>{X.save(); X.rotate(a); X.shadowColor='rgba(0,0,0,.6)'; X.shadowBlur=14; X.shadowOffsetY=6; X.fillStyle=c;
    X.beginPath(); X.moveTo(-30,-w); X.lineTo(l,-w*.35); X.lineTo(l+18,0); X.lineTo(l,w*.35); X.lineTo(-30,w); X.closePath(); X.fill(); X.restore();};
  ponteiro(hor,150,12,'#2b1a07'); ponteiro(min,225,8,trava&&t>14.9&&t<16.2?'#ff5a4f':'#2b1a07');
  X.fillStyle='#ffe3a1'; X.beginPath(); X.arc(0,0,18,0,7); X.fill(); X.restore();
}
function luz(t,brilho){ // feixe diagonal com poeira
  X.save(); X.globalCompositeOperation='lighter';
  const g=X.createLinearGradient(150,150,900,1400); g.addColorStop(0,'rgba(255,200,120,'+(.16*brilho)+')'); g.addColorStop(1,'rgba(255,200,120,0)');
  X.fillStyle=g; X.beginPath(); X.moveTo(260,190); X.lineTo(560,190); X.lineTo(980,1400); X.lineTo(560,1400); X.closePath(); X.fill();
  poeira.forEach(([x,y,r,f])=>{const yy=y+Math.sin(t*.4+f)*40, xx=x+Math.cos(t*.3+f)*30; const a=(.25+.25*Math.sin(t+f))*brilho;
    const pg=X.createRadialGradient(xx,yy,0,xx,yy,r*4); pg.addColorStop(0,'rgba(255,230,180,'+a+')'); pg.addColorStop(1,'rgba(255,230,180,0)');
    X.fillStyle=pg; X.beginPath(); X.arc(xx,yy,r*4,0,7); X.fill();});
  X.restore();
}
const FUNDO=[{T:60,x:330,y:420},{T:52,x:900,y:1000},{T:40,x:330,y:1250},{T:30,x:880,y:330}].map(g=>{g.r=M*g.T/2; g.path=perfil(g); return g;});
function fundoMecanismo(){
  const g=X.createRadialGradient(620,780,50,620,780,900); g.addColorStop(0,'#2a2014'); g.addColorStop(1,'#0b0a08');
  X.fillStyle=g; X.fillRect(JAN.x,JAN.y,JAN.w,JAN.h);
  X.strokeStyle='rgba(255,214,140,.05)'; X.lineWidth=2; for(let y=JAN.y;y<JAN.y+JAN.h;y+=60){X.beginPath(); X.moveTo(JAN.x,y); X.lineTo(JAN.x+JAN.w,y); X.stroke();}
  X.save(); X.beginPath(); X.rect(JAN.x,JAN.y,JAN.w,JAN.h); X.clip(); X.filter='blur(5px) brightness(.45)';
  FUNDO.forEach((g,i)=>{X.save(); X.translate(g.x,g.y); X.rotate(angBase*(i%2?-.4:.3)*(30/g.T)); X.fillStyle=metal(X,g,{hi:'#b08a55',mid:'#6e5230',lo:'#2a1d0e'}); X.fill(g.path,'evenodd'); X.restore();});
  X.filter='none'; X.restore();
}
function moeda(t){const a=janela(t,8.85,10.0,.25,.4); if(a<=0)return; const P=G[2];
  X.save(); X.globalAlpha=a; X.translate(P.x+92,P.y+(1-eo((t-8.85)/.35))*60);
  const g=X.createRadialGradient(-12,-14,2,0,0,P.r+M); g.addColorStop(0,'#fff4c4'); g.addColorStop(.6,'#d6a54a'); g.addColorStop(1,'#7b5216');
  X.fillStyle=g; X.shadowColor='rgba(0,0,0,.6)'; X.shadowBlur=18; X.beginPath(); X.arc(0,0,P.r+M,0,7); X.fill(); X.shadowColor='transparent';
  X.strokeStyle='rgba(90,55,10,.8)'; X.lineWidth=2.5; X.beginPath(); X.arc(0,0,P.r+M-7,0,7); X.stroke();
  for(let k=0;k<40;k++){const an=k*Math.PI/20; X.beginPath(); X.moveTo(Math.cos(an)*(P.r+M-2),Math.sin(an)*(P.r+M-2)); X.lineTo(Math.cos(an)*(P.r+M),Math.sin(an)*(P.r+M)); X.stroke();}
  X.restore();
}
function energia(t){ // linha azul que liga todas as etapas (Orquestra)
  const p=eo((t-36.0)/1.4); if(p<=0||t>46.2) return; const a=cl((46.2-t)/.5);
  const ord=[0,1,2,3,4,5,6]; X.save(); X.globalAlpha=a; X.globalCompositeOperation='lighter';
  X.lineCap='round'; X.lineJoin='round';
  let L=0; const seg=[]; for(let i=0;i<ord.length-1;i++){const u=G[ord[i]],v=G[ord[i+1]]; const d=Math.hypot(v.x-u.x,v.y-u.y); seg.push([u,v,d]); L+=d;}
  const ate=L*p; X.setLineDash([26,22]); X.lineDashOffset=-t*120;
  for(const w of [[22,'rgba(140,204,242,.18)'],[8,'rgba(140,204,242,.55)'],[3,'#e8f7ff']]){X.lineWidth=w[0]; X.strokeStyle=w[1]; X.beginPath(); let acc=0;
    X.moveTo(G[0].x,G[0].y); for(const [u,v,d] of seg){if(acc+d<=ate){X.lineTo(v.x,v.y);} else {const f=(ate-acc)/d; if(f>0) X.lineTo(u.x+(v.x-u.x)*f,u.y+(v.y-u.y)*f); break;} acc+=d;} X.stroke();}
  X.restore();
}
function rotulos(t){
  if(t<29.6||t>36.1) return; const sai=cl((36.1-t)/.4);
  ['C','D','E','F'].forEach(k=>{const g=G.find(x=>x.n===k), a=eo((t-TFALA[k])/.45)*sai; if(a<=0)return;
    const parado=t>=33.66&&t<36.06, verm=k==='E'&&parado;
    X.save(); X.translate(g.x,g.y); X.globalAlpha=a;
    const rr=g.r*.6*(.7+.3*eo((t-TFALA[k])/.35));
    X.fillStyle='rgba(4,16,28,.82)'; X.shadowColor=verm?'#ff5a4f':'#8cccf2'; X.shadowBlur=30; X.beginPath(); X.arc(0,0,rr,0,7); X.fill();
    X.strokeStyle=verm?'#ff5a4f':'#8cccf2'; X.lineWidth=4; X.stroke(); X.shadowBlur=0;
    const s=rr*1.15; X.drawImage(img[ROT[k]],-s/2,-s/2,s,s);
    X.font='800 40px "Inter Display", Inter, sans-serif'; X.textAlign=LADO[k]>0?'left':'right'; X.lineWidth=9; X.strokeStyle='rgba(3,12,22,.92)';
    const tx=LADO[k]*(g.r+M+18); X.strokeText(NOMES[k],tx,14); X.fillStyle=verm?'#ff8a80':'#ffffff'; X.fillText(NOMES[k],tx,14);
    X.restore();});
}
function onda(t,g,i){ // pulso de luz que percorre a corrente quando volta a girar
  const hop=[2,1,0,1,2,3,4,0][i]; const p=(t-26.95-hop*.22)/.6; if(p<0||p>1) return null;
  return {aro:'#ffd27a',aroA:Math.sin(p*Math.PI)};
}
function faiscas(t,G0){ if(t<47.2) return; const E=G[5], g=G[7]; const mx=(E.x*g.r+g.x*E.r)/(E.r+g.r), my=(E.y*g.r+g.y*E.r)/(E.r+g.r);
  X.save(); X.globalCompositeOperation='lighter';
  fagulhas.forEach(([a,b,c],k)=>{const fase=((t*1.6+a)%1), ang=-Math.PI/2+(b-.5)*2.4, v=260+c*420; const x=mx+Math.cos(ang)*v*fase, y=my+Math.sin(ang)*v*fase+600*fase*fase;
    X.fillStyle='rgba(255,'+(170+Math.round(c*70))+',80,'+(1-fase)+')'; X.beginPath(); X.arc(x,y,2.5+3*(1-fase),0,7); X.fill();});
  X.restore();}
// ---------- quadro ----------
window.render=t=>{
  if(tAnt===null) tAnt=t; angBase+=vel(t)*(t-tAnt)*0.55; tAnt=t;
  let base=angBase; if(t>=13.83&&t<14.3) base+=Math.sin((t-13.83)*40)*.02*(1-(t-13.83)/.47); // tranco ao parar
  if(t>=33.66&&t<34.0) base+=Math.sin((t-33.66)*40)*.015;
  angulos(base);
  const ger=G[7]; ger.ang+=0;
  const [cx,cy,z]=camera(t);
  let sx=0, sy=0; const choque=(t0,d,A)=>{if(t>=t0&&t<t0+d){const k=Math.exp(-(t-t0)*6); sx+=Math.sin(t*71)*A*k; sy+=Math.sin(t*57+1)*A*.7*k;}};
  choque(13.83,.6,26); choque(33.66,.5,16); choque(49.9,.4,12);
  X.setTransform(1,0,0,1,0,0); X.fillStyle='#000'; X.fillRect(0,0,W,H);
  X.setTransform(z,0,0,z,W/2-z*cx+sx,H/2-z*cy+sy);
  const parado=(t>=13.83&&t<27.2);
  ceu(t); cidade(t,janela(t,18.6,23,.6,.8));
  fundoMecanismo();
  // charge: engrenagem do gerente range e balança
  const nG=t>=45.9;
  G.forEach((g,i)=>{ if(g.ger) return;
    const o={}; const w=onda(t,g,i); if(w) Object.assign(o,w);
    if(i===2){ o.cor={hi:'#ffd7b0',mid:'#c8743c',lo:'#5e2c10'}; if(t>5.9&&t<27.5) {o.aro='#8cccf2'; o.aroA=.45+.35*Math.sin(t*3)*(parado?.4:1);} }
    if(t>=33.66&&t<36.06&&g.n==='E'){o.tinta='rgba(255,60,50,.28)';}
    if(t>=36.06&&t<46){const p=eo((t-36.2-[0,1,2,3,4,5,6][i]*.17)/.5); if(p>0){o.aro='#8cccf2'; o.aroA=.85*p*cl((46-t)/.5);}}
    desenharEng(X,g,o);});
  energia(t); moeda(t);
  luz(t,parado?.35:1);
  torre(t); sino(t); mostrador(t,true); rotulos(t);
  if(nG){const g=G[7], ent=eo((t-45.9)/.9); const wob=Math.sin(t*9)*.06+Math.sin(t*23)*.03;
    desenharEng(X,g,{dx:(1-ent)*700,wob,cor:{hi:'#e2b48a',mid:'#8a5a34',lo:'#3a210f'},tinta:'rgba(120,60,20,.25)'});
    faiscas(t);}
  // pós: saturação e brilho (parada = cinza e escuro, piscando)
  let sat=1, bri=1;
  if(t>=13.83&&t<28.2){sat=mix(1,.22,eo((t-13.83)/1.0)); if(t>26.9) sat=mix(.22,1,eio((t-26.9)/1.3)); bri=t<14.4?.65+.35*Math.abs(Math.sin(t*38)):.82; if(t>26.9) bri=mix(.82,1,eio((t-26.9)/1.3));}
  if(t>=33.66&&t<37){sat=t<36.06?.55:mix(.55,1,eio((t-36.06)/.9));}
  X.setTransform(1,0,0,1,0,0);
  if(sat<.999||bri<.999){O.clearRect(0,0,W,H); O.drawImage(cv,0,0); X.filter='saturate('+sat+') brightness('+bri+')'; X.drawImage(off,0,0); X.filter='none';}
  // vinheta + grão
  const vg=X.createRadialGradient(W/2,H*.45,H*.28,W/2,H*.5,H*.78); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,.55)');
  X.fillStyle=vg; X.fillRect(0,0,W,H);
};
</script></body></html>`;

(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(html);
  await pg.evaluate(() => window.carregar());
  await pg.evaluate(() => document.fonts.ready);
  // integra a rotação desde 0 para o estado ficar igual em renders parciais
  await pg.evaluate(T0 => { for (let t = 0; t < T0; t += 1 / 30) window.render(t); }, T0);
  const N0 = Math.round(T0 * 30), N1 = Math.round(T1 * 30);
  for (let f = N0; f < N1; f++) {
    const d = await pg.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, f / 30);
    fs.writeFileSync(path.join(out, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); console.log(N1 - N0, 'quadros');
})();
