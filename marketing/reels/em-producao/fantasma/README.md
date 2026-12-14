# O fantasma do estoque (em produção)

Semente 10 do banco de histórias. Noir, preto e branco.

- Imagens: OpenAI `gpt-image-2`, 1088x1920, qualidade medium, 13/12/2026 (`tex/`, prompts em `p*.txt`, gerador `gen.py`). Imagens 2 a 7 usam a 1 como referência de estilo. Sem marcas nem pessoas reais.
- Voz: Gemini TTS `gemini-3.8-flash-tts`, uma fala por linha de `voz.tsv` (narrador Charon, dono Puck), só o texto, sem instrução de tom (o modelo lê a instrução em voz alta).
- Voz gerada em 14/12/2026. Tempos: Vosk. Trilha (chuva, baixo, trovão) e efeitos gerados por código (`build.py`, `sfx.py`). Ícones: lucide-static (ISC).
- Montagem: `python3 build.py` (na pasta com `voz/`, `R/` e as imagens), depois `animar.js` e `montar.py R`. Resultado: `reel.mp4` (55 s, 1080x1920).
- Status: aguardando aprovação. Não publicado.
