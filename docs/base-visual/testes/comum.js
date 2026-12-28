// Endereço do site e pasta dos prints. Uso: SITE=http://localhost:3000 SAIDA=/tmp/prints node telas.js
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const saida = process.env.SAIDA || path.join(os.tmpdir(), "site-prints");
fs.mkdirSync(saida, { recursive: true });
module.exports = {
  SITE: process.env.SITE || "http://localhost:3000",
  /* sem placa de vídeo: 3D por software */
  ARGS: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  foto: (nome) => path.join(saida, nome + ".png"),
};
