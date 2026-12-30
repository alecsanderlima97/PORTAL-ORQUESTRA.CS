// A altura de cada trecho (CSS) tem de bater com o roteiro da cena (JS); se não bater, a cena acaba antes ou depois da rolagem. Não abre navegador
const fs = require("node:fs"),
  path = require("node:path");
const le = (f) => fs.readFileSync(path.join(__dirname, "../../../src/components/site", f), "utf8"),
  altura = (css, id) => +css.match(new RegExp(`#${id} \\{\\s*height: (\\d+)vh`))[1];
const home = le("motor/inicio.js"),
  cartao = le("motor/contato.js"),
  css = le("inicio.css"),
  sistemas = (le("sistemas.ts").match(/^\s*\{ id:/gm) || []).length;
const [chega, porSistema, saida] = home.match(/RODA = (\d+) \+ (\d+) \* \(N - 1\) \+ (\d+)/).slice(1).map(Number),
  abertura = +home.match(/sat\(scrollY \/ M\.sis\) \* (\d+)/)[1],
  viagem = +cartao.match(/VIAGEM = (\d+)/)[1];
let erro = 0;
for (const [nome, tem, pede] of [
  ["home, abertura", altura(css, "inicio"), abertura + 100],
  ["home, sistemas", altura(css, "solucoes"), chega + porSistema * (sistemas - 1) + saida + 100],
  ["contato, viagem", altura(le("contato.css"), "viagem"), viagem + 100],
]) {
  if (tem !== pede) erro = 1;
  console.log(tem === pede ? "ok" : "ERRO", nome, `${tem}vh`, tem === pede ? "" : `(o roteiro pede ${pede}vh)`);
}
process.exit(erro);
