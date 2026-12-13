// Gera src/lib/marketing-studio-data.json a partir de marketing/reels (aprovados e banco de histórias).
// Rodar depois de aprovar um reel novo: node scripts/gerar-estudio-marketing.mjs
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const raiz = new URL("..", import.meta.url).pathname;
const reels = join(raiz, "marketing/reels");

const aprovados = readdirSync(join(reels, "aprovados"))
  .filter((d) => existsSync(join(reels, "aprovados", d, "README.md")))
  .map((slug) => {
    const md = readFileSync(join(reels, "aprovados", slug, "README.md"), "utf8");
    const linhas = md.split("\n").map((l) => l.trim()).filter(Boolean);
    const titulo = linhas[0].replace(/^#\s*/, "").replace(/^Referência aprovada:\s*/, "").replace(/\s*\(.*\)\s*$/, "");
    const data = (md.match(/(\d{2}\/\d{2}\/\d{4})/) || [])[1] || null;
    const duracao = (md.match(/(\d+(?:,\d+)?)\s*s\b/) || [])[1] || null;
    const resumo = (linhas[1] || "").replace(/\*\*/g, "").slice(0, 220);
    const legenda = (md.split("## Legenda do post")[1] || "").trim().split("\n").filter((l) => l.trim() && !l.startsWith("#")).slice(0, 2).join(" ").slice(0, 200);
    const origem = (md.split("## Origem")[1] || "").split("\n## ")[0].trim().split("\n").filter((l) => l.startsWith("-")).map((l) => l.replace(/^-\s*/, "").replace(/`/g, "").slice(0, 200)).slice(0, 5);
    const temVideo = existsSync(join(reels, "aprovados", slug, "reel.mp4"));
    return { slug, titulo, data, duracao, resumo, legenda, origem, temVideo };
  })
  .sort((a, b) => dataIso(b.data).localeCompare(dataIso(a.data)) || a.slug.localeCompare(b.slug));

function dataIso(d) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(d || "");
  return m ? `${m[3]}-${m[2]}-${m[1]}` : "";
}

const banco = readFileSync(join(reels, "roteiros/banco-de-historias.md"), "utf8");
const sementes = [...banco.matchAll(/^\|\s*(\d+)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/gm)].map((m) => ({
  n: Number(m[1]), titulo: m[2], tema: m[3], status: m[4].startsWith("usada") ? "usada" : "livre",
}));

const out = { atualizadoEm: new Date().toISOString().slice(0, 10), aprovados, sementes };
writeFileSync(join(raiz, "src/lib/marketing-studio-data.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`${aprovados.length} aprovados, ${sementes.length} sementes`);
