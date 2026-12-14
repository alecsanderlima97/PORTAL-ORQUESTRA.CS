#!/usr/bin/env node
// Copia as regras de agente (padroes/agentes.md), as skills (padroes/skills/*) e o marketplace
// de skills (padroes/claude-settings.json, mesclado em .claude/settings.json)
// para os repositórios informados. Uso: node scripts/sincronizar-padroes.mjs ../Orquestra-fit ../orquestra-blend
// Sem argumentos, atualiza só este repositório. Só substitui o bloco entre os marcadores.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const START = "<!-- orquestra-agentes:inicio (fonte: PORTAL-ORQUESTRA.CS/padroes/agentes.md; não edite este bloco) -->";
const END = "<!-- orquestra-agentes:fim -->";
const block = `${START}\n${readFileSync(join(ROOT, "padroes/agentes.md"), "utf8").trim()}\n${END}`;

function thisRepo(dir) {
  const lines = ["## Este repositório", ""];
  const pkg = join(dir, "package.json");
  if (existsSync(pkg)) {
    const scripts = Object.keys(JSON.parse(readFileSync(pkg, "utf8")).scripts ?? {});
    const checks = ["lint", "typecheck", "test", "build"].filter((name) => scripts.includes(name));
    if (checks.length) lines.push(`Checagens antes do PR: ${checks.map((name) => `\`npm run ${name}\``).join(", ")}.`);
  } else {
    lines.push("Site/app estático, sem build. Teste abrindo as páginas no navegador.");
  }
  return lines.join("\n");
}

function syncAgents(dir) {
  const file = join(dir, "AGENTS.md");
  if (!existsSync(file)) return writeFileSync(file, `${block}\n\n${thisRepo(dir)}\n`);
  const text = readFileSync(file, "utf8");
  const s = text.indexOf(START.slice(0, 30));
  const e = text.indexOf(END);
  writeFileSync(file, s !== -1 && e > s ? text.slice(0, s) + block + text.slice(e + END.length) : `${block}\n\n${text}`);
}

function syncClaude(dir) {
  const file = join(dir, "CLAUDE.md");
  if (!existsSync(file)) return writeFileSync(file, "@AGENTS.md\n");
  const text = readFileSync(file, "utf8");
  if (!text.includes("@AGENTS.md")) writeFileSync(file, `@AGENTS.md\n\n${text}`);
}

function syncSkills(dir) {
  const source = join(ROOT, "padroes/skills");
  for (const name of readdirSync(source)) {
    const target = join(dir, ".claude/skills", name);
    mkdirSync(target, { recursive: true });
    for (const f of readdirSync(join(source, name))) copyFileSync(join(source, name, f), join(target, f));
  }
}

function syncSettings(dir) {
  const base = JSON.parse(readFileSync(join(ROOT, "padroes/claude-settings.json"), "utf8"));
  const file = join(dir, ".claude/settings.json");
  const cur = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  // Mescla sem apagar o que o projeto já tem; plugin desligado no projeto continua desligado.
  cur.extraKnownMarketplaces = { ...cur.extraKnownMarketplaces, ...base.extraKnownMarketplaces };
  cur.enabledPlugins = { ...base.enabledPlugins, ...cur.enabledPlugins };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(cur, null, 2)}\n`);
}

const targets = process.argv.slice(2).length ? process.argv.slice(2) : ["."];
for (const t of targets) {
  const dir = resolve(t);
  if (!existsSync(join(dir, ".git"))) { console.error(`pulado (não é repositório): ${t}`); continue; }
  syncAgents(dir); syncClaude(dir); syncSkills(dir); syncSettings(dir);
  console.log(`ok: ${t}`);
}
