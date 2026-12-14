# STUDIO-01: Por dentro do Orquestra Studio (em produção)

Terceiro episódio da série "Por dentro dos sistemas", no estilo jogo 3D. Do celular sai um item 3D por módulo: esmalte, tesoura e pente; calendário; balão de mensagem; sino; prancheta de anamnese; potes e moedas; cadeira de salão. Cada item vem com a ficha "MÓDULO n/7". No fim aparece o menu "Escolha o próximo sistema".

## O que o vídeo afirma (conferido no código do repositório orquestra-studio em 14/12/2026)
- Catálogo de serviços com duração e preço, cadastrado por cada studio. O app tem tema "Barbearia".
- Agendamento online por link (`/agendar/:companyId`): a cliente escolhe o procedimento, a profissional e um horário livre.
- O pedido chega como solicitado. Ao aprovar, ele passa a contar no financeiro e o WhatsApp da cliente abre com a confirmação pronta.
- Automação de lembretes: separa os de véspera (18 a 30 h antes) e os de até ~2 h antes. O envio é pelo WhatsApp, com um toque (não é automático).
- Ficha da cliente: histórico de procedimentos, ficha de anamnese e mapping de cílios.
- Estoque com alerta de reposição. Financeiro com entradas, saídas e saldo.
- Expediente por profissional. A agenda avisa (não bloqueia) quando um horário conflita com outro ou fica fora do expediente.

Os nichos citados (cílios, sobrancelha, unhas, estética, barbearia) vêm da descrição do produto feita pelo dono. O catálogo é genérico. O alerta de estoque e a IA dependem do plano. As telas são ilustrações simplificadas, sem dados de clientes, sem valores e sem nome de studio.

## Origem da mídia
- 3D e telas: Three.js (MIT), tudo desenhado em código (`studio3d.js`). Sem imagem de IA. Cores do tema Premium (champagne) do app.
- Voz: Gemini TTS `gemini-3.8-flash-tts`, narrador Charon, 14/12/2026 (`req.json`). O narrador pronuncia "Studio" como "estúdio". Cortada por fala (`split.py`) e conferida com transcrição (whisper-1 e gpt-4o-transcribe).
- Trilha (`trilha.py`) e efeitos (`sfx.py`) gerados por código.
- Duração: 66,6 s com a tela final. 1080x1920. −16,1 LUFS.
- Status: aguardando aprovação. Não publicado.

## Como remontar
1. Pasta de trabalho com `node_modules/three` (0.147), `falas.txt`, `voz/` (t_*.wav e w_*.json) e `R/`.
2. `python3 prep.py`. `cues.json` guarda o momento de cada palavra-chave.
3. `node studio3d.js fr 0 64.03` (dá para dividir em faixas paralelas). Depois `ffmpeg -framerate 30 -i fr/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p R/fundo.mp4`.
4. `python3 trilha.py`, `python3 ../../sfx.py R`, `extras.json` em `R/`, `cenas.json` = `[]` e `python3 ../../montar.py R`.
