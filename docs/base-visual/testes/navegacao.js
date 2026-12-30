// Login desliga a animação, voltar religa, selo leva ao sistema, roda some ao subir, cartão abre, vira e salva o contato
const { chromium } = require("playwright");
const { SITE, ARGS } = require("./comum");

(async () => {
  const b = await chromium.launch({ args: ARGS });
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  const E = [];
  p.on("pageerror", (e) => E.push(e.message));
  p.on("console", (m) => /context|hydrat/i.test(m.text()) && E.push(m.text().slice(0, 200)));
  await p.addInitScript(() => {
    window.__r = 0;
    const o = requestAnimationFrame;
    window.requestAnimationFrame = (f) => {
      window.__r++;
      return o(f);
    };
  });
  const pr = () => p.waitForSelector("[data-pronto]", { state: "attached", timeout: 40000 }),
    R = [];
  await p.goto(SITE);
  await pr();
  await p.click("header .cliente");
  await p.waitForURL("**/login");
  await p.waitForTimeout(1200);
  await p.evaluate(() => (window.__r = 0));
  await p.waitForTimeout(1500);
  R.push("login, quadros por 1,5s: " + (await p.evaluate(() => window.__r)) + " faixa: " + (await p.locator("#faixa").count()));
  await p.goBack();
  await pr();
  await p.waitForTimeout(1500);
  R.push("voltou: " + (await p.evaluate(() => !!document.querySelector(".cristal.pronto"))));
  await p.click('nav a[href="#solucoes"]');
  await p.waitForTimeout(1500);
  await p.click("#selos button[aria-label=Hub]");
  await p.waitForTimeout(5000);
  R.push((await p.textContent("#fichas li.on h3")) + " " + (await p.getAttribute("#fichas li.on a", "href")));
  /* subir de uma vez não pode deixar a roda nem a ficha por cima da abertura */
  const roda = await p.evaluate(async () => {
    scrollTo({ top: 0, behavior: "instant" });
    await new Promise((r) => setTimeout(r, 800));
    return [".astro", ".lado"].map((q) => getComputedStyle(document.querySelector(q)).visibility).join();
  });
  R.push("roda e ficha no topo: " + roda);
  if (roda !== "hidden,hidden") E.push("roda visível na abertura");
  await p.evaluate(() => document.querySelector("#orcamento").scrollIntoView());
  await p.waitForTimeout(1500);
  await p.click("#orcamento .convite");
  await p.waitForURL("**/contato");
  await pr();
  await p.click(".ir");
  await p.waitForTimeout(2500);
  await p.click("#virar");
  await p.waitForTimeout(1200);
  R.push("verso: " + (await p.getAttribute(".giro", "data-verso")));
  await p.click("#virar");
  await p.waitForTimeout(1200);
  const [d] = await Promise.all([p.waitForEvent("download"), p.click("text=Salvar contato")]);
  R.push("vcf: " + d.suggestedFilename() + " verso apos salvar: " + (await p.getAttribute(".giro", "data-verso")));
  /* com o cartão na tela, o botão do topo tem de levar de volta à home */
  const volta = p.locator("header .volta");
  if (!(await volta.isVisible()) || (await p.locator(".ir").isVisible())) E.push("topo do cartão sem o botão de voltar");
  await volta.click();
  await p.waitForURL((u) => u.pathname === "/");
  await pr();
  R.push("voltar ao site: " + new URL(p.url()).pathname);
  console.log(R.join("\n"), E.length ? E : "sem erros");
  await b.close();
})();
