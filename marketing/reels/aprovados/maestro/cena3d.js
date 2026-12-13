// O maestro: cena 3D (Three.js) em primeira pessoa, quadro a quadro.
// Uso: node cena3d.js <saida_dir> [inicio_s fim_s]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const out = process.argv[2];
const T0 = +(process.argv[3] || 0), T1 = +(process.argv[4] || 56.5);
const DIR = __dirname;
fs.mkdirSync(out, { recursive: true });

const html = `<!doctype html><html><head><style>body{margin:0;background:#000}canvas{display:block}</style>
<script type="importmap">{"imports":{"three":"http://local/node_modules/three/build/three.module.min.js"}}</script></head>
<body><canvas id="c" width="1080" height="1920"></canvas>
<script type="module">
import * as T from 'three';
const W=1080,H=1920;
const cv=document.getElementById('c'), X=cv.getContext('2d');
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,alpha:false});
R.setSize(W,H,false); R.setPixelRatio(1); R.outputColorSpace=T.SRGBColorSpace; R.toneMapping=T.ACESFilmicToneMapping; R.toneMappingExposure=1.0;
const GL=R.domElement;
const off=document.createElement('canvas'); off.width=W; off.height=H; const O=off.getContext('2d');
const S=new T.Scene(); S.background=new T.Color(0x070504);
const cam=new T.PerspectiveCamera(50,W/H,.05,200); S.add(cam);
const CAMPOS=new T.Vector3(0,1.6,0); cam.position.copy(CAMPOS);
// ---------- utilidades ----------
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)), mix=(a,b,p)=>a+(b-a)*p, D2R=Math.PI/180;
const eio=p=>{p=cl(p);return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2}, eo=p=>1-Math.pow(1-cl(p),3), ei=p=>Math.pow(cl(p),3);
const janela=(t,a,b,fi=.3,fo=.3)=>cl((t-a)/fi)*cl((b-t)/fo);
const ld=new T.TextureLoader();
const tex=n=>new Promise(r=>ld.load('http://local/tex/'+n,t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;r(t)}));
// ---------- placa do palco (o que o maestro vê) ----------
const P0=-14*D2R, PV=60*D2R, PD=14, PA=1088/1920;
const tv=Math.tan(PV/2), th=tv*PA;
function dirPlaca(px,py){ // pixel da placa -> direção no mundo
  const x=(px-544)/544*th, y=(960-py)/960*tv; const v=new T.Vector3(x,y,-1).normalize();
  return v.applyAxisAngle(new T.Vector3(1,0,0),P0);}
function placa(t,yaw,espelho=true){ const h=2*PD*tv, w=h*PA;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,toneMapped:false,fog:false}));
  const g=new T.Group(); g.add(m); m.position.z=-PD;
  if(espelho){ for(const sx of [-1,1]){ const e=m.clone(); e.scale.x=-1; e.position.set(sx*w,0,-PD); g.add(e);
    for(const sy of [-1,1]){ const f=m.clone(); f.scale.set(-1,-1,1); f.position.set(sx*w,sy*h,-PD); g.add(f);} }
    for(const sy of [-1,1]){ const f=m.clone(); f.scale.y=-1; f.position.set(0,sy*h,-PD); g.add(f);} } g.rotation.order='YXZ'; g.rotation.y=yaw; g.rotation.x=P0; g.position.copy(CAMPOS); S.add(g); return m;}
// ---------- personagens recortados ----------
const MUS={};
function figura(nome,t,px,py,hpx,prof,yawBase=0){ // pés no pixel (px,py) da placa, altura hpx, a 'prof' metros
  const d=dirPlaca(px,py).applyAxisAngle(new T.Vector3(0,1,0),yawBase);
  const hW=hpx/960*tv*PD*(prof/PD); // altura em metros na profundidade
  const w=hW*t.image.width/t.image.height;
  const geo=new T.PlaneGeometry(w,hW); geo.translate(0,hW/2,0);
  const mat=new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.02,toneMapped:false,fog:false});
  const m=new T.Mesh(geo,mat); const pos=CAMPOS.clone().add(d.multiplyScalar(prof));
  m.position.copy(pos); m.lookAt(CAMPOS.x,pos.y,CAMPOS.z); S.add(m);
  // sombra de contato
  const sc=document.createElement('canvas'); sc.width=sc.height=128; const sx=sc.getContext('2d');
  const gr=sx.createRadialGradient(64,64,4,64,64,62); gr.addColorStop(0,'rgba(0,0,0,.75)'); gr.addColorStop(1,'rgba(0,0,0,0)'); sx.fillStyle=gr; sx.fillRect(0,0,128,128);
  const sh=new T.Mesh(new T.PlaneGeometry(w*1.1,w*.35),new T.MeshBasicMaterial({map:new T.CanvasTexture(sc),transparent:true,depthWrite:false,toneMapped:false}));
  sh.position.copy(pos); sh.position.y+=.01; sh.rotation.x=-Math.PI/2; sh.lookAt(sh.position.x,sh.position.y+1,sh.position.z); S.add(sh);
  const o={m,mat,base:pos.clone(),h:hW,w,nome}; MUS[nome]=o; return o;}
// ---------- fundo do canto do TI (escuro com um foco) ----------
function canto(){ const c=document.createElement('canvas'); c.width=540; c.height=960; const x=c.getContext('2d');
  x.fillStyle='#050403'; x.fillRect(0,0,540,960);
  const g=x.createRadialGradient(270,720,20,270,700,330); g.addColorStop(0,'rgba(90,70,45,.9)'); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,540,960);
  const g2=x.createLinearGradient(270,0,270,700); g2.addColorStop(0,'rgba(255,230,180,.0)'); g2.addColorStop(1,'rgba(255,230,180,.10)');
  x.fillStyle=g2; x.beginPath(); x.moveTo(230,0); x.lineTo(310,0); x.lineTo(470,720); x.lineTo(70,720); x.fill();
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return t;}
// ---------- câmera ----------
let AIM={};
function mira(nome){ const o=MUS[nome]; const p=o.base.clone(); p.y+=o.h*.55; const v=p.sub(CAMPOS);
  return [Math.atan2(-v.x,-v.z)/D2R, Math.atan2(v.y,Math.hypot(v.x,v.z))/D2R];}
// chaves: [t, alvo, fov, dur_transição]
let KEYS=[];
function camEm(t){ let k=0; while(k<KEYS.length-1&&KEYS[k+1][0]<=t) k++;
  const cur=KEYS[k], prv=KEYS[Math.max(0,k-1)];
  const val=key=>{const a=typeof key[1]==='string'?AIM[key[1]]:key[1]; return [a[0],a[1],key[2]]};
  const B=val(cur), A=val(prv); const p=k===0?1:(cur[3]? (cur[3]<.5?eio:eio)((t-cur[0])/cur[3]) : 1);
  let dy=B[0]-A[0]; if(dy>180) dy-=360; if(dy<-180) dy+=360;
  return [A[0]+dy*p, mix(A[1],B[1],p), mix(A[2],B[2],p)];}
// ---------- 2D: utilidades de projeção ----------
function proj(v){ const p=v.clone().project(cam); return [ (p.x+1)/2*W, (1-p.y)/2*H, p.z<1 ];}
let MAO, MAESTRO, BRILHO, prevYaw=null;
window.carregar=async()=>{
  const [tPalco,tPlat,tViol,tBat,tTuba,tCel,tTI,tMae,tMao]=await Promise.all(['palco.jpg','plateia.jpg','violino.png','bateria.png','tuba.png','cello.png','ti.png','maestro.png','mao.png'].map(tex));
  placa(tPalco,0); placa(tPlat,Math.PI); placa(canto(),40*D2R,false);
  figura('tuba',tTuba,300,905,330,6.2); figura('perc',tBat,850,815,330,7.0);
  figura('violino',tViol,255,1290,560,3.6); figura('cello',tCel,840,1290,560,3.6);
  figura('ti',tTI,544,1500,700,4.2,40*D2R);
  // mão (primeira pessoa) e maestro: presos à câmera
  const mk=(t,h)=>{const g=new T.PlaneGeometry(h*t.image.width/t.image.height,h); const m=new T.Mesh(g,new T.MeshBasicMaterial({map:t,transparent:true,alphaTest:.02,toneMapped:false,depthTest:false})); m.renderOrder=10; cam.add(m); return m;};
  MAO=mk(tMao,.62); MAESTRO=mk(tMae,1.25);
  const bc=document.createElement('canvas'); bc.width=bc.height=128; const bx=bc.getContext('2d'); const bg=bx.createRadialGradient(64,64,0,64,64,64);
  bg.addColorStop(0,'rgba(255,250,230,1)'); bg.addColorStop(.25,'rgba(255,220,150,.6)'); bg.addColorStop(1,'rgba(255,200,120,0)'); bx.fillStyle=bg; bx.fillRect(0,0,128,128);
  BRILHO=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(bc),transparent:true,depthTest:false,toneMapped:false,blending:T.AdditiveBlending})); BRILHO.renderOrder=11; cam.add(BRILHO);
  for(const n in MUS) AIM[n]=mira(n);
  AIM.centro=[0,P0/D2R]; AIM.plateia=[180,-6]; AIM.ti=mira('ti');
  KEYS=[[0,'centro',52,0],[3.4,'centro',47,3.2],
   [5.07,'violino',32,.38],[7.17,'perc',30,.36],[9.15,'tuba',30,.36],[11.37,'cello',32,.36],
   [14.28,'plateia',46,.42],[19.17,'centro',48,.4],
   [20.3,'violino',34,.22],[20.95,'perc',34,.2],[21.6,'tuba',34,.2],[22.25,'cello',34,.2],[22.85,'centro',50,.25],
   [23.4,'centro',44,.18],[24.6,'centro',44,.1],[27.4,'centro',41,5.6],
   [33.6,'centro',50,.5],
   [35.5,'centro',55,.6],[45.6,'centro',49,10.0],
   [51.0,'ti',36,.4],[54.4,'ti',31,1.6]];
};
// ---------- cena por tempo ----------
const COR={violino:'#ffb347',perc:'#ff5a4f',tuba:'#5fd38d',cello:'#ffd23f'};
const ROT={violino:'VENDAS',tuba:'ESTOQUE',cello:'FINANCEIRO',perc:'ENTREGA'};
const TROT={violino:35.9,tuba:36.68,cello:37.55,perc:38.57};
const SYNC=34.85, FRZ0=23.4, FRZ1=SYNC;
window.render=(t)=>{
  const congelado=t>=FRZ0&&t<FRZ1, sync=t>=SYNC;
  const tm=congelado?FRZ0:t; // tempo dos músicos (congelado)
  // músicos: balanço próprio (fora de ritmo) ou todos juntos no compasso
  const bpm=96/60;
  let i=0; for(const n in MUS){ const o=MUS[n]; i++;
    let ang, dy;
    if(!sync){ const f=[1.7,2.9,0.8,2.3,1.1][i%5]; ang=Math.sin(tm*f*Math.PI+i)*.05*(n==='perc'?2:1); dy=Math.abs(Math.sin(tm*f*Math.PI*1.3+i*2))*.03*(n==='perc'?2:1);}
    else { const b=t*bpm*Math.PI*2; ang=Math.sin(b/2)*.025; dy=Math.max(0,Math.sin(b))*.02; }
    if(n==='ti'){ang=Math.sin(t*1.3)*.01; dy=0;}
    o.m.position.y=o.base.y+dy; o.m.rotation.z=ang; }
  // câmera
  let [yaw,pitch,fov]=camEm(t);
  // respiração / passos do maestro
  const bobA=congelado?0:(t>19.9&&t<23.3?2.2:.35);
  yaw+=Math.sin(t*1.1)*.25*bobA+ (t>19.9&&t<23.3?Math.sin(t*31)*.6:0); pitch+=Math.sin(t*1.7)*.18*bobA;
  cam.position.set(CAMPOS.x+Math.sin(t*.9)*.04*bobA, CAMPOS.y+Math.sin(t*1.8)*.025*bobA, CAMPOS.z);
  cam.fov=fov; cam.updateProjectionMatrix();
  cam.rotation.order='YXZ'; cam.rotation.set(pitch*D2R, yaw*D2R, (t>19.9&&t<23.3?Math.sin(t*23)*.02:0)+Math.sin(t*.7)*.004);
  const vel=prevYaw===null?0:Math.abs(((yaw-prevYaw+540)%360)-180); prevYaw=yaw;
  // mão com batuta (HUD 3D preso à câmera)
  const dist=1.0, vh=2*dist*Math.tan(fov*D2R/2), vw=vh*W/H;
  let my=-vh*.5-.2, mx=vw*.30, mr=0;
  const sobe=eo((t-.9)/.8); my=mix(-vh*.5-.4, -vh*.36, sobe);
  if(t>19.9&&t<23.3){ my+=Math.sin(t*19)*.05; mr=Math.sin(t*14)*.35; mx+=Math.sin(t*11)*.04; }
  if(congelado) { my=mix(-vh*.36,-vh*.5-.35,eio((t-23.6)/.6)); mr=0; }
  if(t>=33.76&&t<SYNC+.4){ const p=eo((t-34.25)/.6); my=mix(-vh*.5-.35,-vh*.18,p); mr=-.18*p; }
  if(t>=SYNC+.4){ const b=t*bpm*Math.PI*2; my=-vh*.2+Math.sin(b)*.035; mr=-.15+Math.sin(b/2)*.12; }
  if(t>=50.6) my=mix(my,-vh*.5-.4,eio((t-50.6)/.5));
  MAO.position.set(mx,my,-dist); MAO.rotation.z=mr; MAO.scale.setScalar(vh/0.92);
  // brilho na ponta da batuta no "levanta"
  const pb=janela(t,34.6,36.4,.25,1.2); BRILHO.material.opacity=pb; BRILHO.scale.setScalar(.12+.5*pb*vh);
  BRILHO.position.set(mx-.14*vh*Math.cos(mr)+.05, my+.30*vh, -dist+.01);
  // maestro quebrando a quarta parede
  const me=t>=24.55&&t<33.9; MAESTRO.visible=me;
  if(me){ const ent=eo((t-24.55)/.45), sai=ei((t-33.4)/.45); const s=vh/1.25*1.02;
    MAESTRO.scale.setScalar(s); MAESTRO.position.set(mix(-vw*1.1,-vw*.12,ent)-sai*vw, -vh*.08+Math.sin(t*1.2)*.006*vh, -dist*1.0);
    MAESTRO.rotation.z=(1-ent)*.15+Math.sin(t*.9)*.01; }
  R.toneMappingExposure= (t<.9? eo(t/.9):1) * (sync? mix(1,1.18,eo((t-SYNC)/.5)) : 1);
  R.render(S,cam);
  // ---------- 2D: pós e sobreposições ----------
  X.setTransform(1,0,0,1,0,0); X.globalAlpha=1;
  let sat=1, bri=1;
  if(t<SYNC) sat=.88;
  if(congelado){ sat=mix(.88,.12,eo((t-FRZ0)/.25)); bri=.9; if(t>24.55) {sat=mix(sat,.35,eo((t-24.55)/.4)); bri=.72;} }
  if(sync) { sat=mix(.35,1.12,eo((t-SYNC)/.6)); }
  if(t>=SYNC && t<SYNC+.25) bri=1+ (1-(t-SYNC)/.25)*.9; // clarão
  X.filter='saturate('+sat+') brightness('+bri+')';
  // borrão de movimento nas viradas rápidas
  const blur=cl(vel/7,0,1);
  if(blur>.05){ X.globalAlpha=1; X.drawImage(GL,0,0); const n=6, sp=vel*9;
    for(let k=1;k<=n;k++){ X.globalAlpha=.32; X.drawImage(GL,(k/n-.5)*sp,0);} X.globalAlpha=1; }
  else X.drawImage(GL,0,0);
  X.filter='none';
  // ondas sonoras: cada setor na sua música -> mesma onda no compasso
  const temOndas=(t>5&&t<14.2)||(t>19.3&&t<23.4)||(t>=SYNC&&t<50.6);
  if(temOndas && !congelado){
    const alvo=[W/2,H*.36];
    for(const n of ['violino','perc','tuba','cello']){ const o=MUS[n]; const q=o.base.clone(); q.y+=o.h*.7; const [sx,sy,vis]=proj(q); if(!vis) continue;
      const ap=sync?eio((t-SYNC)/1.0):0; const a0=t<14.2?janela(t,{violino:5.07,perc:7.17,tuba:9.15,cello:11.37}[n],14.2,.4,.4):1;
      const fade=t>=50.2?cl((50.6-t)/.4):1;
      X.save(); X.globalAlpha=(.55+.3*ap)*a0*fade; X.lineWidth=5; X.lineCap='round';
      X.strokeStyle=sync? (ap>.6?'#8cccf2':COR[n]) : COR[n]; X.shadowColor=X.strokeStyle; X.shadowBlur=18;
      X.beginPath(); const N=60;
      for(let k=0;k<=N;k++){ const u=k/N; const x=mix(sx,alvo[0],u), y=mix(sy,alvo[1],u)-Math.sin(u*Math.PI)*120;
        const fr={violino:5,perc:9,tuba:2.5,cello:6.5}[n]; const ph={violino:0,perc:1.3,tuba:2.6,cello:4}[n];
        const caos=Math.sin(u*fr*6.28+t*fr*2+ph)*34*(1-u*.6);
        const ordem=Math.sin(u*4*6.28-t*bpm*6.28)*26*(1-u*.5);
        const off=mix(caos,ordem,ap); const nx=-(alvo[1]-sy), ny=(alvo[0]-sx), L=Math.hypot(nx,ny)||1;
        k?X.lineTo(x+nx/L*off,y+ny/L*off):X.moveTo(x+nx/L*off,y+ny/L*off);}
      X.stroke(); X.restore(); }
  }
  // nomes dos setores
  for(const n in ROT){ if(t<TROT[n]||t>45.8) continue; const o=MUS[n]; const q=o.base.clone(); q.y+=o.h*1.02; const [sx,sy,vis]=proj(q); if(!vis) continue;
    const p=eo((t-TROT[n])/.35), fade=cl((45.8-t)/.4); const txt=ROT[n];
    X.font='800 46px Inter, sans-serif'; const lw=X.measureText(txt).width+56; const lx=cl(sx,lw/2+24,W-lw/2-24);
    X.save(); X.globalAlpha=p*fade; X.translate(lx,sy-30*(1-p)); X.scale(.7+.3*p,.7+.3*p);
    X.font='800 46px Inter, sans-serif'; const tw=X.measureText(txt).width+56;
    X.fillStyle='rgba(6,18,30,.82)'; X.strokeStyle='#8cccf2'; X.lineWidth=3; X.beginPath(); X.roundRect(-tw/2,-38,tw,76,38); X.fill(); X.stroke();
    X.fillStyle='#ffffff'; X.textAlign='center'; X.textBaseline='middle'; X.fillText(txt,0,2); X.restore(); }
  // rede: todos conectados (Orquestra)
  if(t>39.0&&t<50.6){ const ord=['violino','tuba','perc','cello']; const pts=ord.map(n=>{const o=MUS[n]; const q=o.base.clone(); q.y+=o.h*.55; return proj(q);});
    const p=eio((t-39.0)/1.2), fade=t>50.2?cl((50.6-t)/.4):1;
    X.save(); X.globalAlpha=fade; X.lineWidth=4; X.strokeStyle='rgba(140,204,242,.85)'; X.shadowColor='#8cccf2'; X.shadowBlur=22;
    for(let a=0;a<4;a++) for(let b=a+1;b<4;b++){ const A=pts[a],B=pts[b]; const q=cl(p*1.6-(a+b)*.12);
      if(q<=0) continue; X.beginPath(); X.moveTo(A[0],A[1]); X.lineTo(mix(A[0],B[0],q),mix(A[1],B[1],q)); X.stroke();
      const u=((t*.6+a*.3+b*.17)%1); if(q>=1){ X.fillStyle='#ffffff'; X.beginPath(); X.arc(mix(A[0],B[0],u),mix(A[1],B[1],u),7,0,7); X.fill(); } }
    pts.forEach(P=>{ X.fillStyle='#8cccf2'; X.beginPath(); X.arc(P[0],P[1],12*p,0,7); X.fill(); });
    X.restore(); }
  // toque no vidro (quarta parede): "Você aí"
  for(const tt of [25.66]){ const d=t-tt; if(d<0||d>1.4) continue;
    for(let r=0;r<3;r++){ const q=d-r*.16; if(q<0) continue; const rad=40+q*520, al=cl(1-q/1.1)*.55;
      X.save(); X.strokeStyle='rgba(220,240,255,'+al+')'; X.lineWidth=6*(1-q/1.4)+1; X.beginPath(); X.arc(W*.58,H*.47,rad,0,7); X.stroke(); X.restore(); }
    if(d<.12){ X.fillStyle='rgba(255,255,255,'+(.25*(1-d/.12))+')'; X.fillRect(0,0,W,H);} }
  // dica de gesto: "levanta a batuta"
  if(t>33.7&&t<34.95){ const a=janela(t,33.7,34.95,.2,.2); const yy=H*.62-((t*2.2)%1)*90;
    X.save(); X.globalAlpha=a; X.strokeStyle='#ffffff'; X.lineWidth=8; X.lineCap='round'; X.lineJoin='round'; X.shadowColor='#000'; X.shadowBlur=12;
    X.beginPath(); X.moveTo(W*.74,yy+40); X.lineTo(W*.74,yy-60); X.moveTo(W*.74-34,yy-26); X.lineTo(W*.74,yy-60); X.lineTo(W*.74+34,yy-26); X.stroke(); X.restore(); }
  // vinheta
  const fortev= t>=24.55&&t<33.9 ? .78 : .55;
  const vg=X.createRadialGradient(W/2,H*.45,H*.25,W/2,H*.5,H*.8); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,'+fortev+')');
  X.fillStyle=vg; X.fillRect(0,0,W,H);
  // grão
  X.save(); X.globalAlpha=.06; for(let k=0;k<1400;k++){ const v=(Math.sin(k*12.9898+t*78.233)*43758.5453)%1; const x=Math.abs(v)*W, y=Math.abs((v*7.31)%1)*H;
    X.fillStyle=k%2?'#fff':'#000'; X.fillRect(x,y,2,2);} X.restore();
  // charge: TV desligando (tubo)
  if(t>=56.0){ const p=cl((t-56.0)/.45); O.clearRect(0,0,W,H); O.drawImage(cv,0,0); X.fillStyle='#000'; X.fillRect(0,0,W,H);
    const hy=Math.max(4,H*(1-eo(p*2))), wx=p<.5?W:Math.max(6,W*(1-eo((p-.5)*2)));
    X.globalAlpha=1; X.drawImage(off,(W-wx)/2,(H-hy)/2,wx,hy); X.fillStyle='rgba(255,255,255,'+(p*.9)+')'; X.fillRect((W-wx)/2,(H-hy)/2,wx,hy);
    if(p>=1) {X.fillStyle='#000'; X.fillRect(0,0,W,H);} }
  // abertura no preto (o foco acende)
  if(t<.25){ X.fillStyle='rgba(0,0,0,'+(1-t/.25)+')'; X.fillRect(0,0,W,H);}
};
window.pronto=true;
</script></body></html>`;

const tipos = { '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  pg.on('pageerror', e => console.error('ERRO', e.message));
  await pg.route('http://local/**', r => { const f = path.join(DIR, new URL(r.request().url()).pathname);
    r.fulfill({ body: fs.readFileSync(f), contentType: tipos[path.extname(f)] || 'application/octet-stream' }); });
  await pg.route('http://pagina/', r => r.fulfill({ body: html, contentType: 'text/html' }));
  await pg.goto('http://pagina/');
  await pg.waitForFunction('window.pronto===true');
  await pg.evaluate(() => window.carregar());
  await pg.evaluate(() => document.fonts.ready);
  const N0 = Math.round(T0 * 30), N1 = Math.round(T1 * 30);
  const lista = process.env.QUADROS ? process.env.QUADROS.split(',').map(Number) : null;
  const fr = lista ? lista.map(s => Math.round(s * 30)) : Array.from({ length: N1 - N0 }, (_, k) => N0 + k);
  for (const f of fr) {
    if (!lista && f > N0) {} // estado não depende de quadros anteriores, exceto o borrão
    await pg.evaluate(t => window.render(Math.max(0, t - 1 / 30)), f / 30);
    const d = await pg.evaluate(t => { window.render(t); return document.getElementById('c').toDataURL('image/jpeg', 0.92); }, f / 30);
    fs.writeFileSync(path.join(out, `f${String(f).padStart(5, '0')}.jpg`), Buffer.from(d.split(',')[1], 'base64'));
  }
  await b.close(); console.log(fr.length, 'quadros');
})();
