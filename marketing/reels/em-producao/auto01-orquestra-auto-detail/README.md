# AUTO-01: Por dentro do Orquestra Auto Detail (em observação)

> Status 14/12/2026: em observação. Vídeo e telas ok, mas a voz não foi aprovada (onyx sonolenta, echo também não ficou boa). Refazer só a voz quando houver crédito de TTS; o resto do pipeline é reaproveitado.

Quarto episódio da série "Por dentro dos sistemas", no estilo jogo 3D. Do celular sai um item 3D por módulo: borrifador e boina de polimento; folha de orçamento com balão do WhatsApp; calendário; carro; prancheta da ordem de serviço; sino; frascos e moedas. Cada item vem com a ficha "MÓDULO n/7". No fim aparece o menu "Escolha o próximo sistema".

## O que o vídeo afirma (conferido no código do repositório Orquestra-Auto-Detail, main 7de04a7, em 14/12/2026)
- Catálogo: cada serviço tem preço por porte. "Pequeno" usa o preço base e os outros portes são categorias definidas pela empresa (`src/lib/orcamento.js`, `portesDoServico`).
- Orçamento com desconto, validade (padrão 7 dias) e envio pelo WhatsApp (`OrcamentoModal.jsx`).
- Agendamento online pelo link `/agendar/:slug`: serviço, porte, horário livre, veículo e placa opcional. A equipe aprova ou recusa em `/agendamento-online` (`BookingRequests.jsx`). O link começa desligado em cada empresa.
- Agenda & Pátio: horário de entrada, duração prevista e responsável. A tela mostra "Atenção: Existem serviços com horários sobrepostos no pátio hoje!" (`Agendamentos.jsx`, `src/lib/agenda.js`).
- Ordem de serviço para imprimir com placa, "Checklist de Entrada" (itens reais do formulário) e "Avarias Identificadas" (`ImpressaoOSModal.jsx`). O checklist é preenchido no papel.
- Automação de lembretes: véspera e pouco antes do horário (0,5 a 3 h). O envio é pelo WhatsApp, com um toque (não é automático) (`AutomationReminders.jsx`).
- Estoque com reposição. Financeiro com entradas, saídas e saldo.

As telas são ilustrações simplificadas, sem dados de clientes, sem valores e sem nome de empresa. Os portes "Pequeno, Médio, Grande", a placa ABC1D23 e os nomes de serviços são exemplos.

## Origem da mídia
- 3D e telas: Three.js (MIT), tudo desenhado em código (`auto3d.js`). Sem imagem de IA. Cores verde-oliva do app.
- Voz: OpenAI TTS `gpt-4o-mini-tts`, voz echo com instrução de tom animado, 14/12/2026 (`oreq.json`). Troca da onyx (achada sonolenta). Cortada por fala (`split.py`) e conferida com transcrição whisper-1. Atenção: a transcrição ouve "Em estética" no início da fala 1 (o "T" de "Tem" sai fraco); refazer exige nova geração de voz.
- Trilha (`trilha.py`) e efeitos (`sfx.py`) gerados por código.
- Duração: 73,3 s com a tela final. 1080x1920. −15,2 LUFS.
- Status: aguardando aprovação. Não publicado.

## Como remontar
1. Pasta de trabalho com `node_modules/three` (0.147), `falas.txt`, `voz/` (t_*.wav e w_*.json) e `R/`.
2. `python3 prep.py`. `cues.json` guarda o momento de cada palavra-chave.
3. `node auto3d.js fr 0 72.83` (dá para dividir em faixas paralelas). Depois `ffmpeg -framerate 30 -i fr/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p R/fundo.mp4`.
4. `python3 trilha.py`, `python3 ../../sfx.py R`, `extras.json` em `R/`, `cenas.json` = `[]` e `python3 ../../montar.py R`.
