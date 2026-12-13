// O dragão dos recibos: cena 3D (Three.js) em primeira pessoa, quadro a quadro.
// Uso: node cena3d.js <saida_dir> [inicio_s fim_s]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const out = process.argv[2];
const T0 = +(process.argv[3] || 0), T1 = +(process.argv[4] || 52.2);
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
let prevYaw=null;
// ---------- utilidades extras ----------
let SEED=1; const rnd=()=>{SEED=(SEED*16807)%2147483647; return (SEED-1)/2147483646;};
function papelTex(fogo,palavra){ const c=document.createElement('canvas'); c.width=96; c.height=128; const x=c.getContext('2d');
  if(!fogo){ x.fillStyle='#e9e3d4'; x.fillRect(0,0,96,128); x.fillStyle='rgba(60,60,70,.35)'; for(let i=0;i<9;i++) x.fillRect(10,14+i*12,i%3==2?40:72,3);
    x.strokeStyle='rgba(0,0,0,.25)'; x.strokeRect(1,1,94,126); }
  else { const g=x.createLinearGradient(0,128,0,0); g.addColorStop(0,'#ff3b0a'); g.addColorStop(.5,'#ff9a1f'); g.addColorStop(1,'#ffe27a');
    x.fillStyle='#f3e6c8'; x.fillRect(0,0,96,128); x.globalAlpha=.85; x.fillStyle=g; x.fillRect(0,0,96,128); x.globalAlpha=1;
    x.fillStyle='#3a0d00'; x.font='900 26px Inter, sans-serif'; x.textAlign='center'; x.fillText(palavra,48,74);
    x.strokeStyle='rgba(60,10,0,.6)'; x.lineWidth=4; x.strokeRect(2,2,92,124); }
  const t=new T.CanvasTexture(c); t.colorSpace=T.SRGBColorSpace; return t;}
function brilhoTex(c0,c1){ const c=document.createElement('canvas'); c.width=c.height=128; const x=c.getContext('2d'); const g=x.createRadialGradient(64,64,0,64,64,64);
  g.addColorStop(0,c0); g.addColorStop(.3,c1); g.addColorStop(1,'rgba(0,0,0,0)'); x.fillStyle=g; x.fillRect(0,0,128,128); return new T.CanvasTexture(c);}
// ---------- estado ----------
let DRAG, DMAT, LAG, IMP, GUA, EGG, MAO, PAP=[], NOISE, AMOSTRAS=[], FOGO=[];
const BOCA=[.63,.35]; // boca na imagem do dragão (u,v)
const ABAS=[[.193,.165,'NOTAS','#2f6fd6'],[.385,.175,'RECIBOS','#2e9a4a'],[.575,.165,'BOLETOS','#d9a514'],[.745,.155,'CONTRATOS','#d1372c']];
const ABA_T=[23.66,24.86,26.09,26.75];
const DIS0=22.75, DIS1=26.9; // dragão se desmonta
function ptFig(o,u,v){ return o.m.localToWorld(new T.Vector3((u-.5)*o.w,(1-v)*o.h,0)); }
let PAP_N=0;
window.carregar=async()=>{
  const [tEsc,tGav,tDra,tImp,tGua,tMao,tLag]=await Promise.all(['escritorio.jpg','gaveta.jpg','dragao.png','impressora.png','guarda.png','mao.png','lagartixa.png'].map(tex));
  placa(tEsc,0); placa(tGav,Math.PI);
  DRAG=figura('dragao',tDra,560,1330,900,6.0);
  IMP=figura('impressora',tImp,170,1540,430,3.6);
  GUA=figura('guarda',tGua,915,1610,470,3.4);
  LAG=figura('lagartixa',tLag,560,1330,150,6.0); LAG.m.visible=false;
  // máscara de dissolução (manchas) no dragão
  const nc=document.createElement('canvas'); nc.width=64; nc.height=48; const nx=nc.getContext('2d');
  for(let i=0;i<64*48;i++){ const x=i%64,y=(i/64)|0; const v=.15+.6*(1-y/48)*.0+ .85*rnd(); nx.fillStyle='rgb('+(v*255|0)+','+(v*255|0)+','+(v*255|0)+')'; nx.fillRect(x,y,1,1);}
  const nb=document.createElement('canvas'); nb.width=256; nb.height=192; const bx=nb.getContext('2d'); bx.filter='blur(5px)'; bx.drawImage(nc,0,0,256,192); bx.filter='none';
  // gradiente: a cauda (esquerda) sai primeiro, a cabeça por último
  const id=bx.getImageData(0,0,256,192); for(let i=0;i<256*192;i++){ const x=i%256; const v=id.data[i*4]/255; const w=cl(.08+.55*(x/256)+.5*(v-.5),.03,.99)*255; id.data[i*4]=id.data[i*4+1]=id.data[i*4+2]=w; } bx.putImageData(id,0,0);
  NOISE=bx.getImageData(0,0,256,192).data;
  const at=new T.CanvasTexture(nb); DMAT=DRAG.mat; DMAT.alphaMap=at; DMAT.transparent=false; DMAT.needsUpdate=true;
  // amostras da silhueta do dragão (de onde saem os papéis)
  const ic=document.createElement('canvas'); ic.width=200; ic.height=Math.round(200*tDra.image.height/tDra.image.width); const ix=ic.getContext('2d'); ix.drawImage(tDra.image,0,0,ic.width,ic.height);
  const dd=ix.getImageData(0,0,ic.width,ic.height).data; const pts=[];
  for(let y=0;y<ic.height;y++) for(let x=0;x<ic.width;x++) if(dd[(y*ic.width+x)*4+3]>140) pts.push([x/ic.width,y/ic.height]);
  SEED=7; for(let k=0;k<380;k++){ const p=pts[(rnd()*pts.length)|0]; const nv=NOISE[(((p[1]*191)|0)*256+((p[0]*255)|0))*4]/255; AMOSTRAS.push([p[0],p[1],nv]); }
  // papéis 3D
  const texs=[papelTex(false),papelTex(false),papelTex(true,'MULTA'),papelTex(true,'JUROS')];
  const geo=new T.PlaneGeometry(.17,.22);
  const mk=(k)=>{const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:texs[k],side:T.DoubleSide,transparent:true,toneMapped:false})); m.visible=false; S.add(m); return m;};
  for(let i=0;i<520;i++) PAP.push(mk(i%2));
  for(let i=0;i<70;i++) FOGO.push(mk(2+(i%2)));
  // brilho do fogo e do ovo
  const fb=new T.Sprite(new T.SpriteMaterial({map:brilhoTex('rgba(255,240,180,1)','rgba(255,120,20,.55)'),transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending})); S.add(fb); window.FB=fb;
  const eg=new T.Sprite(new T.SpriteMaterial({map:brilhoTex('rgba(255,230,160,1)','rgba(255,140,40,.5)'),transparent:true,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending})); S.add(eg); EGG=eg;
  const ed=dirPlaca(592,1080).applyAxisAngle(new T.Vector3(0,1,0),Math.PI); EGG.position.copy(CAMPOS.clone().add(ed.multiplyScalar(13.5)));
  // mão com a pasta (primeira pessoa)
  const g=new T.PlaneGeometry(.62*tMao.image.width/tMao.image.height,.62); MAO=new T.Mesh(g,new T.MeshBasicMaterial({map:tMao,transparent:true,alphaTest:.02,toneMapped:false,depthTest:false})); MAO.renderOrder=10; cam.add(MAO);
  const CAMV=CAMPOS.clone(); CAMV.z-=.5;
  const miraDe=(p,c)=>{const v=p.clone().sub(c); return [Math.atan2(-v.x,-v.z)/D2R, Math.atan2(v.y,Math.hypot(v.x,v.z))/D2R];};
  for(const n in MUS){ const o=MUS[n]; const p=o.base.clone(); p.y+=o.h*.55; AIM[n]=miraDe(p,CAMV); }
  const CAML=CAMPOS.clone(); CAML.z-=.8; const lp=LAG.base.clone(); lp.y+=LAG.h*.5; AIM.lag=miraDe(lp,CAML); AIM.lag[1]-=4.5;
  const bw=ptFig(DRAG,BOCA[0],BOCA[1]).sub(CAMPOS); AIM.boca=[Math.atan2(-bw.x,-bw.z)/D2R, Math.atan2(bw.y,Math.hypot(bw.x,bw.z))/D2R];
  const ew=EGG.position.clone().sub(CAMPOS); AIM.ovo=[Math.atan2(-ew.x,-ew.z)/D2R, Math.atan2(ew.y,Math.hypot(ew.x,ew.z))/D2R];
  AIM.centro=[0,0];
  KEYS=[[0,'dragao',58,0],[1.4,'dragao',52,1.2],[5.8,'dragao',49,3.0],
   [9.9,'boca',40,.9],[11.2,'boca',46,.25],
   [12.65,'impressora',36,.42],[15.45,'guarda',36,.42],[17.75,'dragao',54,.5],[20.4,'dragao',58,1.0],
   [22.7,'dragao',62,1.0],[27.6,'lag',17,1.2],[30.7,'lag',36,3.0],[33.8,'centro',50,6.0],[41.8,'lag',24,2.0],
   [45.55,'ovo',46,.45],[46.4,'ovo',30,4.8]];
};
// trajetória de um papel solto no ar (ambiente)
function boiar(i,t){ SEED=1000+i*7; const a=rnd(),b=rnd(),c=rnd(),d=rnd();
  const per=7+4*a, ph=(t/per+b)%1; const x=(c-.5)*7, z=-3.5-d*5, y=3.6-ph*3.6;
  return [x+Math.sin(t*1.3+i)*.35, y, z+Math.cos(t*.9+i)*.3, t*2+i, t*1.4+i*2];}
window.render=(t)=>{
  // câmera
  let [yaw,pitch,fov]=camEm(t);
  const rugido=t<1.6?(1-t/1.6):0;
  yaw+=Math.sin(t*1.1)*.3+Math.sin(t*37)*1.2*rugido; pitch+=Math.sin(t*1.6)*.2+Math.sin(t*41)*.8*rugido;
  const andar=eo(t/5)*.5;
  cam.position.set(CAMPOS.x+Math.sin(t*.8)*.03, CAMPOS.y+Math.sin(t*1.9)*.02, CAMPOS.z-andar+(t>27.4&&t<45.5?-.3*eio((t-27.4)/2):0));
  cam.fov=fov; cam.updateProjectionMatrix();
  cam.rotation.order='YXZ'; cam.rotation.set(pitch*D2R,yaw*D2R,Math.sin(t*.7)*.004);
  cam.updateMatrixWorld(true);
  const vel=prevYaw===null?0:Math.abs(((yaw-prevYaw+540)%360)-180); prevYaw=yaw;
  // dragão: respira, ruge, dissolve
  const resp=Math.sin(t*2.2)*.012, rg=(t<1.4?eo(t/.5)*(1-eo((t-.9)/.5)):0)+(t>10.1&&t<12.6?janela(t,10.2,12.4,.3,.5):0);
  DRAG.m.scale.set(1+resp*.5+rg*.04,1+resp+rg*.06,1); DRAG.m.rotation.z=Math.sin(t*.9)*.012+(rg?Math.sin(t*30)*.006:0);
  const dp=cl((t-DIS0)/(DIS1-DIS0)); DMAT.alphaTest=t<DIS0?.02:mix(.02,1.0,dp); DRAG.m.visible=dp<.999;
  // funcionários
  IMP.m.position.y=IMP.base.y+(t>14.25&&t<15.3?Math.sin((t-14.25)/1.05*Math.PI)*.12:0)-(t>15.3&&t<16?eo((t-15.3)/.3)*.0:0);
  GUA.m.rotation.z=Math.sin(t*9)*.015*(t<22.7?1:.2);
  // lagartixa
  LAG.m.visible=t>26.6; if(LAG.m.visible){ const ap=eo((t-26.6)/.5); const hop=t>29.75&&t<30.25?Math.sin((t-29.75)/.5*Math.PI)*.12:0;
    const acen=t>42&&t<45.4?Math.sin((t-42)*6)*.05:0; LAG.m.scale.setScalar(.6+.4*ap); LAG.m.position.y=LAG.base.y+hop; LAG.m.rotation.z=acen; LAG.mat.opacity=ap; LAG.mat.transparent=true;}
  // mão com a pasta
  const dist=1.0, vh=2*dist*Math.tan(fov*D2R/2), vw=vh*W/H;
  let my=-vh*.5-.4, mx=vw*.06, mr=0;
  let ms=1; if(t>20.4){ const p=eo((t-20.45)/.6); my=mix(-vh*.5-.4,-vh*.2,p); mr=mix(.15,-.02,p); }
  if(t>22.4){ const q=eio((t-22.4)/.7); my=mix(my,-vh*.47,q); mx=mix(mx,vw*.2,q); ms=mix(1,.72,q); mr=mix(mr,-.08,q); }
  if(t>22.6&&t<27.4){ my+=Math.sin(t*5)*.008*vh; }
  if(t>27.3) my=mix(my,-vh*.5-.45,eio((t-27.3)/.6));
  MAO.position.set(mx,my,-dist); MAO.rotation.z=mr; MAO.scale.setScalar(vh/0.92*ms);
  MAO.updateMatrixWorld(true);
  const abaW=k=>{ const a=ABAS[k]; const gw=MAO.geometry.parameters.width, gh=MAO.geometry.parameters.height; return MAO.localToWorld(new T.Vector3((a[0]-.5)*gw,(.5-a[1])*gh-.01,0)); };
  // papéis
  let n=0; const usa=()=>PAP[n++];
  // (a) rugido: papéis voando na cara
  if(t<3.2){ const M=ptFig(DRAG,BOCA[0],BOCA[1]); for(let i=0;i<110;i++){ SEED=50+i*13; const ts=.1+rnd()*1.1, sp=3+rnd()*4; const dx=(rnd()-.5)*6.5, dy=(rnd()-.35)*3.4;
      const dt=t-ts; if(dt<0) continue; const m=usa(); const dir=cam.position.clone().sub(M).normalize();
      m.position.set(M.x+(dir.x*sp+dx)*dt, M.y+(dir.y*sp+dy)*dt-1.2*dt*dt, M.z+dir.z*sp*dt+ (rnd()-.5)*dt);
      m.rotation.set(dt*7+i, dt*5+i*2, dt*3); m.visible=true; m.material.opacity=1; } }
  // (b) papéis boiando no escritório até a virada
  if(t<27.5){ const fa=t<DIS0?1:1-cl((t-DIS0)/2); for(let i=0;i<70;i++){ const m=usa(); const [x,y,z,r1,r2]=boiar(i,t); m.position.set(x,y,z); m.rotation.set(r1,r2,0); m.visible=fa>0; m.material.opacity=fa; } }
  // (c) desmonte: cada pedaço do dragão vira papel e voa para a sua aba
  if(t>DIS0-.1&&t<28.6){ for(let i=0;i<AMOSTRAS.length;i++){ const [u,v,nv]=AMOSTRAS[i]; const ts=DIS0+nv*(DIS1-DIS0)*.98; const dt=t-ts; if(dt<0) continue;
      const k=Math.min(3,ABA_T.findIndex((x,j)=>j===3||ts<ABA_T[j+1]-.35)); const D=1.05; const p=cl(dt/D); if(p>=1) continue;
      const A=ptFig(DRAG,u,v), B=abaW(Math.max(0,k)); const mid=A.clone().lerp(B,.5); mid.y+=1.2+ (i%5)*.15; mid.x+=((i%7)-3)*.25;
      const e=eio(p); const q=A.clone().multiplyScalar((1-e)*(1-e)).add(mid.multiplyScalar(2*e*(1-e))).add(B.clone().multiplyScalar(e*e));
      const m=usa(); m.position.copy(q); m.rotation.set(dt*9+i,dt*6+i,dt*4); m.scale.setScalar(mix(1,.35,e)); m.visible=true; m.material.opacity=1; } }
  for(;n<PAP.length;n++){ PAP[n].visible=false; PAP[n].scale.setScalar(1); }
  // (d) fogo: boletos em chamas (MULTA, JUROS)
  const M=ptFig(DRAG,BOCA[0],BOCA[1]); let fogoN=0;
  for(let i=0;i<FOGO.length;i++){ const m=FOGO[i]; SEED=900+i*11; const ts=11.2+rnd()*1.3, sp=2.5+rnd()*3; const dt=t-ts; if(dt<0||dt>2.2){m.visible=false; continue;}
    const dir=cam.position.clone().sub(M).normalize(); const sx=(rnd()-.5)*6, sy=(rnd()-.25)*3;
    m.position.set(M.x+(dir.x*sp+sx)*dt, M.y+(dir.y*sp+sy)*dt-.6*dt*dt, M.z+dir.z*sp*dt); m.rotation.set(dt*4+i,dt*3,dt*2); m.visible=true; fogoN++; }
  const fp=t>11.1&&t<12.9?janela(t,11.15,12.8,.12,.6):0; FB.position.copy(M); FB.material.opacity=fp; FB.scale.setScalar(.5+3.2*fp);
  // ovo brilhando (charge)
  const ep=t>45.4?(.55+.25*Math.sin(t*5)+ (t>51.1?cl(1-(t-51.1)/.4)*1.5:0)):0; EGG.material.opacity=cl(ep); EGG.scale.setScalar(2.2+ep*1.6);
  // luz: escritório escuro -> luzes acendem na lição
  const luz=t>30.6?eo((t-30.6)/.6):0;
  R.toneMappingExposure=(t<.35?eo(t/.35):1)*(1+.32*luz*(t<45.5?1:0))*(1+.35*fp);
  R.render(S,cam);
  // ---------- 2D ----------
  X.setTransform(1,0,0,1,0,0); X.globalAlpha=1;
  let sat=t<30.6?.86:mix(.86,1.08,luz); if(t>=45.5) sat=.9;
  X.filter='saturate('+sat+')';
  const blur=cl(vel/7,0,1);
  if(blur>.05){ X.drawImage(GL,0,0); const nn=6, sp=vel*9; for(let k=1;k<=nn;k++){ X.globalAlpha=.32; X.drawImage(GL,(k/nn-.5)*sp,0);} X.globalAlpha=1; }
  else X.drawImage(GL,0,0);
  X.filter='none';
  // luz quente quando as luzes acendem
  if(luz>0&&t<45.5){ X.fillStyle='rgba(255,214,150,'+(.10*luz)+')'; X.fillRect(0,0,W,H); }
  // clarão do fogo
  if(fp>0){ X.fillStyle='rgba(255,120,30,'+(.18*fp)+')'; X.fillRect(0,0,W,H); }
  // etiquetas das abas
  if(t>ABA_T[0]-.05&&t<27.5){ for(let k=0;k<4;k++){ if(t<ABA_T[k]) continue; const [sx,sy,vis]=proj(abaW(k)); if(!vis) continue;
      const p=eo((t-ABA_T[k])/.3), fade=cl((27.45-t)/.3); const txt=ABAS[k][2];
      X.save(); X.globalAlpha=p*fade; X.translate(cl(sx,90,W-90),sy-60-(k%2)*58-26*(1-p)); X.scale(.6+.4*p,.6+.4*p);
      X.font='800 28px Inter, sans-serif'; const tw=X.measureText(txt).width+40;
      X.fillStyle='#ffffff'; X.strokeStyle=ABAS[k][3]; X.lineWidth=5; X.beginPath(); X.roundRect(-tw/2,-24,tw,48,10); X.fill(); X.stroke();
      X.fillStyle='#10243c'; X.textAlign='center'; X.textBaseline='middle'; X.fillText(txt,0,2); X.restore(); } }
  // vinheta e grão
  const fortev=t<30.6?.62:mix(.62,.42,luz);
  const vg=X.createRadialGradient(W/2,H*.45,H*.25,W/2,H*.5,H*.8); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(1,'rgba(0,0,0,'+(t>=45.5?.75:fortev)+')');
  X.fillStyle=vg; X.fillRect(0,0,W,H);
  X.save(); X.globalAlpha=.06; for(let k=0;k<1400;k++){ const v=(Math.sin(k*12.9898+t*78.233)*43758.5453)%1; const x=Math.abs(v)*W, y=Math.abs((v*7.31)%1)*H;
    X.fillStyle=k%2?'#fff':'#000'; X.fillRect(x,y,2,2);} X.restore();
  // ovo racha: clarão e a tela apaga (TV de tubo)
  if(t>=51.1&&t<51.3){ X.fillStyle='rgba(255,230,170,'+(.6*(1-(t-51.1)/.2))+')'; X.fillRect(0,0,W,H); }
  if(t>=51.55){ const p=cl((t-51.55)/.45); O.clearRect(0,0,W,H); O.drawImage(cv,0,0); X.fillStyle='#000'; X.fillRect(0,0,W,H);
    const hy=Math.max(4,H*(1-eo(p*2))), wx=p<.5?W:Math.max(6,W*(1-eo((p-.5)*2)));
    X.drawImage(off,(W-wx)/2,(H-hy)/2,wx,hy); X.fillStyle='rgba(255,255,255,'+(p*.9)+')'; X.fillRect((W-wx)/2,(H-hy)/2,wx,hy);
    if(p>=1){X.fillStyle='#000'; X.fillRect(0,0,W,H);} }
  if(t<.3){ X.fillStyle='rgba(0,0,0,'+(1-t/.3)+')'; X.fillRect(0,0,W,H);}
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
