# BLEND-01: Por dentro do Orquestra Blend (em produção)

Segundo episódio da série "Por dentro dos sistemas", no estilo jogo 3D: celular no centro; a cada módulo sai um item 3D da tela (garrafa com dosador, mesa com comanda, campainha de pedido, copão em camadas, moedas com nota de compra, roleta de prêmios, TV) e aparece a ficha "MÓDULO n/7". No fim, menu "Escolha o próximo sistema".

## O que o vídeo afirma (conferido no código do repositório orquestra-blend em 14/12/2026)
- PDV do balcão vende por unidade ou por dose (ml); a venda baixa o estoque (checkout no servidor).
- Mesas e comandas; caixa com abertura, fechamento e conferência ("Caixa batendo.").
- Pedidos do cliente pelo app com etapas: aceitar, começar preparo, pronto, saiu para entrega.
- Fichas técnicas: cada produto do cardápio com seus insumos; as vendas baixam os insumos.
- Financeiro: compras e fornecedores, custo por dose comparado ao preço de venda.
- Portal do cliente: roleta de prêmios (um giro grátis por dia) e sorteio ao vivo no telão com QR code.
- Modo TV: cardápio, produtos em destaque e campanhas publicadas pela casa.

As telas do celular e da TV são ilustrações simplificadas, sem dados de clientes, sem valores e sem marcas de bebida. O QR code é decorativo. Não cita o cliente atual do sistema.

## Origem da mídia
- 3D e telas: Three.js (MIT), tudo desenhado em código (`blend3d.js`). Sem imagem de IA. Cores do Orquestra Blend (grafite, âmbar, verde-limão).
- Voz: Gemini TTS `gemini-3.8-flash-tts`, narrador Charon, 14/12/2026 (`req.json`). Cortada por fala (`split.py`) e conferida com transcrição (whisper-1).
- Trilha (`trilha.py`) e efeitos (`sfx.py`) gerados por código.
- Duração: 52,7 s com a tela final. 1080x1920. −15,3 LUFS.
- Status: aguardando aprovação. Não publicado.

## Como remontar
1. Pasta de trabalho com `node_modules/three` (0.147), `falas.txt`, `voz/` (t_*.wav e w_*.json) e `R/`.
2. `python3 prep.py` (tempos, `R/palavras.json`, `R/voz.mp3`); `cues.json` tem o momento de cada palavra-chave.
3. `node blend3d.js fr 0 50.09` (dá para dividir em faixas paralelas), `ffmpeg -framerate 30 -i fr/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p R/fundo.mp4`.
4. `python3 trilha.py`, `python3 ../../sfx.py R`, `extras.json` em `R/`, `cenas.json` = `[]`, e `python3 ../../montar.py R`.
