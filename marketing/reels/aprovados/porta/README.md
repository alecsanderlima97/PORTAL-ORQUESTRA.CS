# A porta que abria para dentro (em produção, aguardando aprovação)

Semente 24 do banco de histórias. Desenho 3D, personagem cabeçudo animado por código. ~62 s.

## Estrutura
- Isca: rosto do dono esmagado no vidro (vidro trincado), escorregando.
- Calçada: dono respira, dá 3 pulinhos para trás, agacha, corre (ciclo de 2 passos, rastro, poeira, desfoque), bate na porta (achata com mola, PUM!, boing), descola e cai em arco, quica sentado zonzo.
- Fila de capacete, reunião com contador "DIAS EMPURRANDO" até 3.650, estagiária olha a maçaneta, puxa (carimbo PUXE).
- Lição, chamada (ícones), charge: consultor empurrando junto (PUM + ba-dum-tss).
- Sem boca desenhada por cima: as falas do dono entram em poses com a reação na própria imagem.

## Como remontar
Pasta de trabalho com `img/` (recortes `*_cut.png` via rembg isnet-general-use), `voz/` (t_*.wav e w_*.json) e `R/`:
1. `python3 render.py` → `R/fundo.mp4`, `R/palavras.json`, `R/voz.mp3`, `R/tempos.json`
2. `python3 sfx_porta.py` e `python3 ../sfx.py R`
3. `extras.json`/`animacoes.json` (salvos aqui), `node animar.js animacoes.json mg`, `python3 montar.py R`

## Origem
- Imagens: OpenAI `gpt-image-2` (1088x1920 e 1024x1536, qualidade medium), 14/12/2026. Personagens originais, sem pessoa real nem marca. Recorte: rembg (MIT).
- Voz: OpenAI `gpt-4o-mini-tts` (narrador onyx, dono ash), 14/12/2026. Tempos das palavras: OpenAI `whisper-1`, alinhados ao texto do roteiro.
- Trilha e efeitos: gerados por código. Ícones: lucide-static (ISC).
- Custo aproximado: imagens ≈ US$ 0,80 (16 gerações), voz e transcrição < US$ 0,05.

## Voz (v2, 14/12/2026)

Voz refeita com Gemini TTS (`gemini-3.8-flash-tts`, Google AI Studio, plano gratuito), uma chamada multi-voz: Narrador = Charon, Dono = Puck. Pedido em `gem/req.json`. O áudio foi cortado por fala e conferido com transcrição (whisper-1). Duração final: 55,2 s.
