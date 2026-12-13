# O dragão dos recibos (aprovado em 13/12/2026)

Reel em **3D (Three.js) com visão em primeira pessoa**, humor sobre burocracia. 55 s.

## Estrutura
| Tempo | O que acontece |
| --- | --- |
| 0–5 | o dragão de recibos ruge para a câmera; papéis voam na cara de quem assiste |
| 5–12,5 | "cospe multa": boletos em chamas (MULTA, JUROS) e carimbo "MULTA!" |
| 12,6–17,5 | funcionário atrás da impressora ("Eu não tô aqui!") e funcionária de guarda-chuva |
| 17,8–22,6 | a mão de quem assiste levanta a pasta com etiquetas ("arma secreta") |
| 22,7–27 | o dragão se desmancha: cada pedaço vira papel e voa para a sua aba (Notas, Recibos, Boletos, Contratos) |
| 27,8–30 | sobra uma lagartixa de papel, que dá um guincho |
| 30,6–45,3 | as luzes acendem; lição e chamada para comentar |
| 45,5–52 | charge: no arquivo morto, a gaveta está chocando um ovo; o ovo racha e a tela apaga |
| 52,2–54,8 | tela final |

## Por que funcionou
- Isca forte no primeiro segundo (dragão rugindo para a câmera) e quem assiste vira o herói.
- A virada é visual: o monstro se desfaz em papéis que vão para o lugar certo.
- Plot twist leve (o dragão era uma lagartixa) e charge com a bagunça, não com um setor.

## Como remontar
1. Imagens em `tex/`. `npm i three@0.170.0` na pasta.
2. Fundo 3D: `node cena3d.js fundo 0 52.2` (dá para dividir em faixas paralelas). Depois `ffmpeg -framerate 30 -i fundo/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p fundo.mp4`.
3. `python3 trilha.py` e `python3 sfx_dragao.py` (gravam em `R/trilha.wav` e `R/sfx/`); os demais sons com `python3 marketing/reels/sfx.py R`.
4. Pasta `R` com `fundo.mp4`, `voz.mp3`, `palavras.json`, `cenas.json` (`[]`), `extras.json`, `animacoes.json`; `node animar.js animacoes.json mg` e `python3 montar.py R`.
- Voz montada por trechos (uma geração por fala) em tempos fixos, o que facilita sincronizar a cena 3D.

## Origem
- Imagens: OpenAI `gpt-image-2` (escritório, dragão, impressora, guarda-chuva, mão com pasta, lagartixa, gaveta com ovo), 13/12/2026, todas aprovadas na primeira geração. Recorte de fundo com rembg (MIT, modelo isnet-general-use). Sem marcas nem pessoas reais.
- 3D: Three.js (MIT). Ícones: lucide-static (ISC). Trilha e efeitos: gerados por código (`trilha.py`, `sfx_dragao.py`, `sfx.py`).
- Voz: Gemini TTS `gemini-3.8-flash-tts`, narrador Charon, funcionário Puck. Tempos: Vosk.
- Roteiro original (banco de histórias, semente 25). Na charge, "gaveta do RH" virou "arquivo morto" para a piada ficar com a bagunça, não com um setor.

## Legenda do post
Toda empresa tem um dragão. 🐉
Feito de recibo, nota fiscal e boleto vencido. E quando ruge, cospe multa.
Spoiler: quase sempre o monstro é só papel fora do lugar.
A Orquestra.cs cria sistemas que colocam cada nota, cada conta e cada prazo no seu lugar.

👇 Comenta aí: qual é o dragão da sua empresa?

#orquestracs #gestaoempresarial #pequenasempresas #empreendedorismo #organizacao #financeiro #burocracia #produtividade #automacao #humorcorporativo
