# Reels diários da Orquestra.cs

Processo do agente de conteúdo (andar de Marketing). Estilo aprovado em 11/12/2026.

## Cada vídeo
1. **Tema** útil para empreendedores (organização, gestão, tecnologia, automação ou serviços da Orquestra.cs). Não repetir temas de `historico.md` dos últimos 30 dias.
2. **Roteiro** de 25 a 40 s: gancho na primeira frase, linguagem simples, chamada para ação no final ("Chama a gente no direct"). Escrever "Orquestra ponto cs" para a voz.
3. **Cenas**: uma imagem por frase (6 a 8), vertical 9:16, paleta azul-marinho `#031323` e azul-claro `#8cccf2`, sem texto e sem logo na imagem.
4. **Voz**: ElevenLabs `eleven_v4`, voz "Davi" (`hlq7K86mwNAjLpvQ9uMz`), 1 geração. Os tempos das palavras vêm no resultado da geração.
5. **Montagem**: `python3 marketing/reels/montar.py <pasta>` (tela inteira, zoom leve, logo no topo, legenda em caixa-alta com a palavra falada em azul, tela final com a logo).
6. **Conferir** antes de publicar: assistir quadros, comparar legenda com o roteiro, duração e formato 1080x1920.
7. **Descrição do post**: curta, com chamada para ação e 6 a 10 hashtags.
8. **Publicar** no horário definido e registrar em `historico.md` (data, tema, link). Se falhar, avisar o motivo e deixar o material pronto para revisão.

## Regras
- Não inventar clientes, números, resultados, depoimentos ou informações da empresa.
- Não gerar pessoa real identificável nem logo de terceiros.
- Registrar a origem das imagens e da voz (ferramenta, modelo, data) em `historico.md`.
