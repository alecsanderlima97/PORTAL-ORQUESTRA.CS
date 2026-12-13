# O mamute no carro (aprovado em 13/12/2026)

Modelo de reel com **animação por código, transições e sons gerados**. Humor absurdo, 53,6 s.

## Estrutura
| Tempo | Imagem | O que acontece |
| --- | --- | --- |
| 0–5,2 | m1 carro com mamute (isca) | despertador balançando no "sete da manhã"; impacto + tremor no "mamute" |
| 5,2–9,3 | m2 escritório (mistério) | entra com slide + borrão (whoosh); ninguém estranha |
| 9,3–20,6 | m3 mamute "ajudando" | carimbo RETRABALHO, 2X, três checks, arquivo que pisca e some, calendário esmagado no "prazo" |
| 20,6–24,3 | m5 trânsito de mamutes | "toda empresa tem um mamute" |
| 24,3–28 | m2 em cinza | virada com glitch + disco arranhado; casa desenhada no "em casa" |
| 28–29,7 | m4a mamute no sofá | círculo abrindo a partir da casa |
| 29,7–33,4 | m4b Marcos sozinho, banco vazio | engrenagens girando no "faz sozinho" + ding |
| 33,4–40,4 | m4a | flash branco na marca; chamada para comentar |
| 40,4–51 | m6 vizinho com três mamutes | charge: +1, 3X, carimbo GERENTE, ba-dum-tss |
| 51–53,6 | tela final | logo |

## Por que funcionou
- Isca absurda e fotográfica na 1ª imagem; o mamute é a metáfora do retrabalho do começo ao fim.
- Cada palavra-chave ganha um efeito com motivo (o prazo é esmagado, o arquivo some).
- A virada mostra a mudança na imagem (mamute em casa, banco vazio), não só na fala.
- Charge ácida: resolver contratando mais mamute, e um deles vira gerente.

## Como remontar
Pasta com as imagens, `voz.mp3` (narração + charge), `palavras.json`, `cenas.json`, `extras.json`, `animacoes.json` e `sfx/` (`python3 sfx.py <pasta>`).
`node animar.js animacoes.json mg` e depois `python3 montar.py <pasta>`.

## Origem
- m1, m2: Figma `generate_image` (gemini-3.1-flash-image), 13/12/2026. Placa e logos de outras marcas no fundo do m1 borradas.
- m3, m4a, m4b, m5, m6: OpenAI `gpt-image-2` (edição com m1/m2 de referência para manter personagem), 13/12/2026. m4a refeita uma vez (anatomia). Texto embaralhado no chão do m6 borrado.
- Voz: Gemini TTS `gemini-3.8-flash-tts`, narrador Charon, vizinho Puck. Tempos das palavras: Vosk (`palavras_vosk.py`).
- Ícones: lucide-static (ISC). Sons: gerados por código (`sfx.py`). Roteiro original.

## Legenda do post
Todo dia o Marcos leva o mamute pro trabalho. Ninguém estranha.
O nome dele é Retrabalho: digita o mesmo pedido duas vezes, confere o que já foi conferido, some com o arquivo na hora H… e senta em cima do prazo.

Toda empresa tem um mamute. A diferença é quem deixa ele em casa.

💬 Comenta aí: qual é o nome do mamute da sua empresa?

#orquestracs #retrabalho #produtividade #gestaoempresarial #automacao #tecnologiaparaempresas #pequenasempresas #empreendedorismo #humorcorporativo #transformacaodigital
