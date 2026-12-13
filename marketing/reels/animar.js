// Motion graphics por código: ícones e textos animados no tempo exato da fala.
// Uso: node animar.js <animacoes.json> <pasta_saida>
// Gera PNGs transparentes 1080x1920 (f00000.png...) a 30 fps para sobrepor no vídeo (montar.py, "mg").
// Ícones: lucide-static (licença ISC). Instale fora do projeto: npm i --prefix <dir> lucide-static
// e aponte LUCIDE_DIR=<dir>/node_modules/lucide-static/icons (ou deixe o pacote resolvível pelo node).
//
// animacoes.json: {"dur": 52, "elementos": [
//   {"tipo": "icone", "icone": "alarm-clock", "t": 0.7, "ate": 3.4, "x": 540, "y": 760, "tam": 1,
//    "cor": "#8cccf2", "efeito": "balancar", "efeito_t": 1.4},
//   {"tipo": "texto", "texto": "RETRABALHO", "t": 10.3, "ate": 12.5, "x": 540, "y": 800, "tam": 130,
//    "cor": "#ff5a4f", "efeito": "carimbo", "rot": -7}]}
// Efeitos de ícone (a partir de efeito_t; padrão t+0,7 s): girar, esmagar, sumir, tremer, pulsar, balancar.
// Efeitos de texto: carimbo (bate na tela), surgir (sobe com fade).
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const [cfgPath, out] = process.argv.slice(2);
const cfg = JSON.parse(fs.readFileSync(cfgPath));
const DIR = process.env.LUCIDE_DIR || path.join(path.dirname(require.resolve('lucide-static/package.json')), 'icons');
const icones = {};
for (const e of cfg.elementos.filter(e => e.tipo === 'icone')) {
  const svg = fs.readFileSync(path.join(DIR, e.icone + '.svg'), 'utf8');
  icones[e.icone] = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>[\s\S]*$/, '');
}
fs.mkdirSync(out, { recursive: true });
const html = `<!doctype html><html><head><style>
html,body{margin:0;background:transparent}
.ic *{fill:none;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.ring{fill:rgba(3,19,35,.6);stroke-width:5}
text{font-family:'Inter Display','Inter',sans-serif;font-weight:900;letter-spacing:4px}
</style></head><body>
<svg id="s" width="1080" height="1920" viewBox="0 0 1080 1920">
<defs><filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7" result="b"/>
<feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g id="raiz"></g></svg>
<script>
const cfg=${JSON.stringify(cfg)}, icones=${JSON.stringify(icones)};
const NS='http://www.w3.org/2000/svg', raiz=document.getElementById('raiz');
const ease=p=>p<0?0:p>1?1:1-Math.pow(1-p,3);
const back=p=>{p=Math.max(0,Math.min(1,p));const c=1.7;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
const ruido=(t,k)=>Math.sin(t*91.7+k*13.1)*Math.sin(t*37.3+k*7.7);
const els=cfg.elementos.map((e,k)=>{
  const g=document.createElementNS(NS,'g'), inner=document.createElementNS(NS,'g');
  g.setAttribute('filter','url(#glow)'); g.appendChild(inner); raiz.appendChild(g);
  const cor=e.cor||'#8cccf2', tam=e.tam||1;
  if(e.tipo==='icone'){
    const R=115*tam, s=7*tam;
    inner.innerHTML=(e.anel===false?'':'<circle class="ring" r="'+R+'" style="stroke:'+cor+'"/>')+
      '<g class="ic" style="stroke:'+cor+'" transform="translate('+(-12*s)+','+(-12*s)+') scale('+s+')">'+icones[e.icone]+'</g>';
    inner.querySelectorAll('.ic *, .ring').forEach(p=>{const L=p.getTotalLength?p.getTotalLength():300;p.dataset.L=L;p.style.strokeDasharray=L;});
  } else {
    const fs=e.tam||120, w=e.texto.length*fs*0.68+fs*0.8, h=fs*1.45;
    inner.innerHTML=(e.efeito==='carimbo'?'<rect x="'+(-w/2)+'" y="'+(-h/2)+'" width="'+w+'" height="'+h+'" rx="18" style="fill:rgba(3,19,35,.35);stroke:'+cor+';stroke-width:12"/>':'')+
      '<text text-anchor="middle" dominant-baseline="central" font-size="'+fs+'" style="fill:'+(e.efeito==='carimbo'?cor:'#fff')+';stroke:rgba(3,19,35,.9);stroke-width:'+(e.efeito==='carimbo'?0:10)+';paint-order:stroke">'+e.texto+'</text>';
  }
  return {e,g,inner,k};
});
window.ativo=t=>els.some(({e})=>t>=e.t-0.05&&t<=e.ate+0.35);
window.render=t=>{
  els.forEach(({e,g,inner,k})=>{
    const p=(t-e.t), saida=ease((t-e.ate)/0.3);
    if(p<0||saida>=1){g.style.opacity=0;return;}
    let x=e.x, y=e.y, sx=1, sy=1, rot=e.rot||0, op=1-saida;
    if(e.tipo==='icone'){
      const pe=p/0.7, s=(0.6+0.4*back(pe*1.4))*(1-0.4*saida);
      sx=sy=s; y+=(1-ease(pe))*40; op*=ease(pe*2);
      inner.querySelectorAll('.ic *, .ring').forEach(q=>q.style.strokeDashoffset=q.dataset.L*(1-ease(pe)));
      const et=e.efeito_t??(e.t+0.7), q=t-et, R=115*(e.tam||1);
      if(q>=0) switch(e.efeito){
        case 'girar': rot+=q*160; break;
        case 'balancar': rot+=Math.sin(q*22)*14*Math.max(0.35,1-q/2); break;
        case 'pulsar': sx=sy=s*(1+0.07*Math.sin(q*7)); break;
        case 'tremer': x+=ruido(t,k)*14; y+=ruido(t,k+3)*8; break;
        case 'esmagar': {const a=ease(q/0.16); sy=s*(1-0.72*a); sx=s*(1+0.38*a); y+=R*0.72*a;
          inner.querySelectorAll('.ic, .ring').forEach(n=>n.style.stroke='#ff5a4f'); break;}
        case 'sumir': {const ic=inner.querySelector('.ic'); ic.style.opacity=q>0.45?0:(Math.sin(q*70)>0?1:0.15); break;}
      }
    } else if(e.efeito==='carimbo'){
      const a=Math.min(1,p/0.2); sx=sy=(2.6-1.6*a*a)*(1+0.05*Math.sin(Math.min(p,0.6)*30)*Math.max(0,1-(p-0.2)/0.4)*(p>0.2?1:0));
      op*=Math.min(1,p/0.08);
    } else { const a=ease(p/0.45); y+=(1-a)*60; op*=a; }
    g.style.opacity=op;
    g.setAttribute('transform','translate('+x+','+y+') rotate('+rot+') scale('+sx+','+sy+')');
  });
};
</script></body></html>`;
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(html);
  await pg.evaluate(() => document.fonts.ready);
  const N = Math.round(cfg.dur * 30), vazio = path.join(out, '_vazio.png');
  await pg.evaluate(() => window.render(-1));
  await pg.screenshot({ path: vazio, omitBackground: true });
  let desenhados = 0;
  for (let f = 0; f < N; f++) {
    const arq = path.join(out, `f${String(f).padStart(5, '0')}.png`), t = f / 30;
    if (await pg.evaluate(t => window.ativo(t), t)) {
      await pg.evaluate(t => window.render(t), t);
      await pg.screenshot({ path: arq, omitBackground: true }); desenhados++;
    } else fs.copyFileSync(vazio, arq);
  }
  await b.close(); console.log(N, 'quadros,', desenhados, 'com animação');
})();
