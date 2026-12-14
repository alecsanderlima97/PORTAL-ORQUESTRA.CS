# PC-01: O mapa do gabinete (em produção)

Piloto da série "Por dentro do PC" (roteiro em `roteiros/series-tecnicas.md`). 3D em código, estilo jogo: o gabinete abre, as peças explodem e encaixam, um cursor clica em cada peça e ela vem para a frente com uma ficha ("PEÇA DESCOBERTA x/6"). No fim, menu "Escolha o próximo nível".

- 3D: Three.js (MIT), peças modeladas em código de forma simplificada, sem marca de fabricante. Render por Playwright + WebGL por software (`pc3d.js`, ~0,5 s por quadro).
- Voz: Gemini TTS `gemini-3.8-flash-tts`, narrador Charon, 14/12/2026, uma chamada (`req.json`). Cortada por fala e conferida com transcrição (whisper-1).
- Trilha (`trilha.py`) e efeitos (`sfx.py`) gerados por código. Sem imagem de IA.
- Duração: 42,8 s com a tela final. 1080x1920.
- Status: aguardando aprovação. Não publicado.

## Como remontar
1. Pasta de trabalho com `node_modules/three` (0.147), `falas.txt`, `voz/` (t_*.wav e w_*.json) e `R/`.
2. `python3 prep.py` (tempos, `R/palavras.json`, `R/voz.mp3`); `cues.json` com os momentos da ação.
3. `node pc3d.js fr 0 40.19` (dá para dividir em faixas paralelas), `ffmpeg -framerate 30 -i fr/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p R/fundo.mp4`.
4. `python3 trilha.py`, `python3 ../../sfx.py R`, `extras.json` em `R/`, `cenas.json` = `[]`, e `python3 ../../montar.py R`.
