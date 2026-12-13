# A pequena engrenagem (aprovado em 13/12/2026)

Modelo de reel **100% em código**: nenhuma imagem de IA, custo de imagem zero. Parábola, 57,6 s.

## Estrutura
| Tempo | O que acontece |
| --- | --- |
| 0–8 | praça e relógio gigante; câmera entra no mecanismo |
| 8–13,8 | close na engrenagem pequena (moeda ao lado para escala) |
| 13,8–18 | "e parou": tudo dessatura, pisca e trava; ponteiro vermelho tremendo; sino com X |
| 18–23 | janelas da cidade piscam; ícones padeiro, ônibus, escola |
| 26,9 | volta a girar com onda de luz |
| 30–34 | engrenagens ganham nomes (Atendimento, Estoque, Caixa, Entrega); no "para" o Caixa fica vermelho e tudo trava |
| 36–45 | linha de energia azul conecta todas na frase da Orquestra; chamada para comentar |
| 46–55 | charge: engrenagem do gerente entra rangendo; carimbos GERENTE, NHÉÉÉC, DESDE 2019 |
| 55–57,6 | tela final |

## Por que funcionou
- A metáfora é visual o tempo todo: parar = cinza e travado; conectar = linha de luz.
- O tique-taque segue a velocidade real das engrenagens (para quando elas param).
- Charge ácida no fim, sem logo seco.

## Como remontar
1. Fundo: `node cena.js fundo 0 55.7` (Playwright + canvas; pode dividir em faixas paralelas). Precisa de `LUCIDE_DIR` com os ícones lucide-static. Depois `ffmpeg -framerate 30 -i fundo/f%05d.jpg -c:v libx264 -crf 17 -pix_fmt yuv420p fundo.mp4`.
2. Pasta com `fundo.mp4`, `voz.mp3` (narração + charge), `palavras.json`, `cenas.json` (`[]`), `extras.json` (usa `"base": "fundo.mp4"`), `animacoes.json` e `sfx/` (`python3 sfx.py <pasta>`).
3. `node animar.js animacoes.json mg` e `python3 montar.py <pasta>`.

## Origem
- Imagens: todas desenhadas por código (`cena.js`, canvas), 13/12/2026. Sem imagem de IA nem de banco.
- Voz: Gemini TTS `gemini-3.8-flash-tts`, narrador Charon, gerente Puck. Tempos das palavras: Vosk (`palavras_vosk.py`).
- Ícones: lucide-static (ISC). Sons: gerados por código (`sfx.py`: tique, rangido, clanc, carimbo etc.). Roteiro original (banco de histórias, semente 12).

## Legenda do post
Num relógio, não existe peça pequena. Na sua empresa também não. ⚙️
Atendimento, estoque, caixa, entrega: quando uma etapa para, tudo para.
A Orquestra.cs conecta cada engrenagem da sua operação.

👇 Comenta aí: qual é a engrenagem pequena que segura a sua empresa?

#gestaoempresarial #pequenasempresas #empreendedorismo #processos #automacao #produtividade #gestao #negocios #empresario #orquestracs
