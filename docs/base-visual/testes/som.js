// Música: nada baixa antes do gesto, entra no primeiro toque e respeita quem desligou
const { chromium } = require("playwright");
const { SITE, ARGS, foto } = require("./comum");

(async () => {
  const b = await chromium.launch({ args: ARGS });
  const nova = async () => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 } });
    await c.addInitScript(() => {
      window.AS = [];
      const A = window.Audio;
      window.Audio = function () {
        const a = new A();
        window.AS.push(a);
        return a;
      };
    });
    const p = await c.newPage();
    p.E = [];
    p.R = [];
    p.on("pageerror", (e) => p.E.push(e.message));
    p.on("request", (r) => /lux\.mp3/.test(r.url()) && p.R.push(1));
    return p;
  };
  const est = (p) =>
    p.evaluate(() => ({
      b: document.querySelector("#som").textContent,
      a: AS.map((a) => [a.paused, +a.volume.toFixed(2), +a.currentTime.toFixed(1)]),
    }));
  const pr = (p) => p.waitForSelector("[data-pronto]", { state: "attached", timeout: 40000 });
  await Promise.all(
    ["/", "/contato"].map(async (u) => {
      const p = await nova();
      await p.goto(SITE + u);
      await pr(p);
      await p.waitForTimeout(800);
      console.log(u, "antes do gesto: pedidos", p.R.length, JSON.stringify(await est(p)));
      await p.mouse.click(200, 420);
      await p.waitForTimeout(4000);
      console.log(u, "apos clique", JSON.stringify(await est(p)));
      await p.click("#som");
      await p.waitForTimeout(2000);
      console.log(u, "desligou", JSON.stringify(await est(p)));
      await p.reload();
      await pr(p);
      await p.mouse.click(200, 420);
      await p.waitForTimeout(1500);
      console.log(u, "recarregou (deve ficar mudo)", JSON.stringify(await est(p)));
      await p.click("#som");
      await p.waitForTimeout(2500);
      console.log(u, "religou", JSON.stringify(await est(p)), "erros", p.E.length);
      await p.screenshot({ path: foto("som" + u.replace("/", "_")) });
      await p.close();
    }),
  );
  await b.close();
})();
