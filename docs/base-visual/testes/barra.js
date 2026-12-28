// Simula a barra de endereço do celular: a cena ocupa 844 px e a janela visível, 748 px. Não pode sobrar faixa vazia
const { chromium } = require("playwright");
const { SITE, ARGS, foto } = require("./comum");

(async () => {
  const b = await chromium.launch({ args: ARGS });
  const p = await b.newPage({ viewport: { width: 390, height: 748 } });
  p.on("pageerror", (e) => console.log("ERRO", e.message));
  await p.addInitScript(() => {
    let t = performance.now();
    const o = requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (f) => o(() => f((t += 40)));
    const c = () => {
      const s = document.createElement("style");
      s.textContent =
        ".site-inicio .palco,.site-inicio .pauta{height:844px!important}.site-inicio #solucoes{margin-top:-844px!important;height:6322px!important}.site-inicio #inicio{height:5132px!important}.site-inicio .cab{height:748px!important}";
      document.head.append(s);
    };
    document.addEventListener("DOMContentLoaded", c);
  });
  await p.goto(SITE);
  await p.waitForSelector("[data-pronto]", { state: "attached", timeout: 40000 });
  await p.evaluate(() => dispatchEvent(new Event("resize")));
  const v = async (n, d) => {
    await p.evaluate((d) => {
      const s = document.querySelector("#solucoes");
      scrollTo(0, s.getBoundingClientRect().top + scrollY + d);
    }, d);
    await p.waitForTimeout(3500);
    await p.screenshot({ path: foto("barra" + n) });
    const r = await p.evaluate(() => {
      const e = document.querySelector(".pauta").getBoundingClientRect();
      return [e.top, e.bottom, innerHeight].map(Math.round);
    });
    console.log(n, r.join(" "));
  };
  await v(0, -20);
  await v(1, 5);
  await v(2, 1500);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.waitForTimeout(800);
  await v(3, 1500);
  await b.close();
})();
