// Prints de cada parte da home (d/m), do contato (cd/cm), do menu e do movimento reduzido. Filtro opcional: node telas.js "^m"
const { chromium } = require("playwright");
const { SITE, ARGS, foto } = require("./comum");

const U = SITE;
(async () => {
  const b = await chromium.launch({ args: ARGS });
  const abre = async (url, w, h, rm) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: rm ? "reduce" : "no-preference" });
    p.E = [];
    p.on("pageerror", (e) => p.E.push("ERRO " + e.message.slice(0, 200)));
    p.on(
      "console",
      (m) => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && p.E.push(m.text().slice(0, 220)),
    );
    p.on("response", (r) => r.status() > 399 && p.E.push(r.status() + " " + r.url()));
    await p.goto(U + url);
    await p.waitForSelector("[data-pronto]", { state: "attached", timeout: 45000 });
    return p;
  };
  const ini = (k) => (p) =>
    p.evaluate((k) => {
      const H = innerHeight,
        a = document.querySelector("#inicio"),
        s = document.querySelector("#solucoes");
      if (typeof k == "string") document.querySelector(k).scrollIntoView();
      else scrollTo(0, k <= 1 ? k * (a.offsetHeight - H) : s.offsetTop + (k - 1) * (s.offsetHeight - H));
    }, k);
  const via = (k) => (p) =>
    p.evaluate((k) => {
      const v = document.querySelector("#viagem");
      scrollTo(0, k * (v.offsetHeight - innerHeight));
    }, k);
  const J = [];
  for (const [n, w, h] of [
    ["d", 1366, 768],
    ["m", 390, 844],
  ]) {
    [0, 0.45, 0.76, 1.06, 1.31, "#servicos", "#planos", "#orcamento"].forEach((k, i) => J.push([`${n}${i}`, "/", w, h, 0, ini(k)]));
    [0, 0.29, 0.52, 0.69, 0.82, 1].forEach((k, i) => J.push([`c${n}${i}`, "/contato", w, h, 0, via(k)]));
  }
  J.push(
    ["rm", "/", 390, 844, 1, ini("#solucoes")],
    ["crm", "/contato", 390, 844, 1, async () => {}],
    [
      "menu",
      "/",
      390,
      844,
      0,
      async (p) => {
        await p.click(".menu");
      },
    ],
  );
  const f = process.argv[2] || ".",
    Q = J.filter((j) => new RegExp(f).test(j[0]));
  await Promise.all(
    [0, 1, 2].map(async () => {
      while (Q.length) {
        const [n, u, w, h, rm, a] = Q.shift();
        try {
          const p = await abre(u, w, h, rm);
          await a(p);
          await p.waitForTimeout(3300);
          await p.screenshot({ path: foto(n) });
          console.log(n, p.E.length ? p.E : "ok", "sobra", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
          await p.close();
        } catch (e) {
          console.log(n, "X", e.message.slice(0, 200));
        }
      }
    }),
  );
  await b.close();
})();
