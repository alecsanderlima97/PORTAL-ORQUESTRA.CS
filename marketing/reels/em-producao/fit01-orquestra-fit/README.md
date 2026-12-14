# FIT-01: Por dentro do Orquestra Fit (em produção)

Primeiro episódio da série "Por dentro dos sistemas" (sistemas reais da Orquestra.cs), no mesmo estilo de jogo 3D do PC-01: um celular no centro; a cada módulo sai um item 3D da tela (halter, cronômetro, balança, calendário, moedas, quiosque) e aparece a ficha "MÓDULO n/6". No fim, menu "Escolha o próximo sistema".

## O que o vídeo afirma (conferido no código do repositório Orquestra-fit em 14/12/2026)
- Três áreas: gestão, professor e aluno; o aluno acessa só os próprios treinos, evolução, agenda e perfil.
- Ficha montada pelo professor nas fases aquecimento e mobilidade, força e musculação, condicionamento cardiovascular e desaceleração e recuperação, com GIF do exercício; publicação da ficha.
- Aluno inicia cada exercício e registra carga e séries.
- Avaliação física: peso, gordura corporal e medidas (bíceps, cintura, peito, coxa) e evolução.
- Agenda: aulas com reserva, status lotada e lista de espera.
- Gestão: planos e mensalidades, contas a pagar, estoque e venda no balcão.
- Quiosque da recepção ("Buscar meu treino") e QR code para abrir o app no celular.
- Fora do vídeo de propósito: catraca Control iD (integração ainda não ativada no equipamento).

As telas do celular são ilustrações simplificadas das telas reais, sem dados de alunos e sem valores. Nomes de aulas (Funcional, Spinning etc.) são só exemplos visuais. O QR code é decorativo.

## Origem da mídia
- 3D e telas: Three.js (MIT), tudo desenhado em código (`fit3d.js`). Sem imagem de IA. Cores do Orquestra Fit (grafite, bronze, amarelo neon).
- Voz: Gemini TTS `gemini-3.8-flash-tts`, narrador Charon, 14/12/2026 (`req.json`; a fala da agenda foi regravada em `req_n6.json` porque "lota" saía pouco clara). Cortada por fala (`split.py`) e conferida com transcrição (whisper-1).
- Trilha (`trilha.py`) e efeitos (`sfx.py`) gerados por código.
- Duração: 60 s com a tela final. 1080x1920. −16 LUFS.
- Status: aguardando aprovação. Não publicado.

## Como remontar
1. Pasta de trabalho com `node_modules/three` (0.147), `falas.txt`, `voz/` (t_*.wav e w_*.json) e `R/`.
2. `python3 prep.py` (tempos, `R/palavras.json`, `R/voz.mp3`); `cues.json` tem os momentos de cada palavra-chave.
3. `node fit3d.js fr 0 57.38` (dá para dividir em faixas paralelas), `ffmpeg -framerate 30 -i fr/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p R/fundo.mp4`.
4. `python3 trilha.py`, `python3 ../../sfx.py R`, `extras.json` em `R/`, `cenas.json` = `[]`, e `python3 ../../montar.py R`.
