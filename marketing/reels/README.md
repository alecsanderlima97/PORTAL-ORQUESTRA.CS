# Reels diários da Orquestra.cs

Processo do agente de conteúdo (andar de Marketing). Estilo aprovado em 11/12/2026; formato de histórias aprovado em 12/12/2026.

## Linha editorial: histórias que prendem
Objetivo: ganhar seguidores com histórias curtas. A Orquestra.cs aparece de leve, nunca como propaganda.

| Dia | Tipo |
| --- | --- |
| Seg | Parábola de negócios |
| Ter | Curiosidade de tecnologia/IA |
| Qua | Estratégia clássica (livros de gestão, Maquiavel, etc.) |
| Qui | História real de empresa (com fonte conferida) |
| Sex | Problema do dia a dia resolvido com tecnologia |
| Sáb | IA na prática |
| Dom | Reflexão curta |

## Criatividade (guia, não regra)
- **Variar o tom**: sérios, engraçados, bem-humorados, absurdos/exagerados. Não repetir o mesmo tom a semana toda.
- **1ª imagem = isca**: algo impactante ou estranho que faz parar de rolar (ex.: um mamute dentro de um carro, um gênio saindo de uma planilha).
- **2ª imagem = mistério**: deixa uma pergunta no ar.
- **Final com virada (plot twist)** em alguns vídeos: a história leva para um lado e surpreende no fim. Ex.: rapaz acha uma lâmpada, esfrega, sai o gênio… e o "desejo" era só parar de perder pedido no WhatsApp.
- Humor com tecnologia é bem-vindo, mas a história precisa ter sentido e coerência do começo ao fim.
- **Variar os problemas**: não falar só de planilha. Banco de ideias: backup que nunca foi feito, senha fraca e golpe por e-mail falso, computador travando na hora H, site fora do ar, sistema que não conversa com o outro, cliente esperando resposta no WhatsApp, relatório feito à mão, estoque que não bate, dado espalhado em mil lugares, retrabalho, atendimento sem histórico, equipe sem acesso fora do escritório.
- Só apresentar como solução da Orquestra.cs o que a empresa realmente oferece.
- A Orquestra.cs pode ser a surpresa do final, de forma leve e bem-humorada, sem virar anúncio.
- **Final em forma de charge**: depois da chamada, fechar com uma piada curta, uma sátira (pode ser crítica e ácida) sobre o problema real das empresas. Ex.: "criei um grupo no WhatsApp com a obra inteira… três mil pessoas, quinze mil áudios, a torre ainda no térreo". Nunca terminar seco na logo.
- **Limites da sátira**: rir da situação, nunca de uma pessoa ou grupo. Só arquétipos genéricos ("o gerente", "o TI", "o concorrente"), sem empresa, marca, pessoa real ou cliente identificável. Nada sobre gênero, raça, religião, origem, deficiência, idade ou classe. Sem acusar concorrente nem dizer que um setor ou profissão é incompetente; a piada é com o processo bagunçado. Na dúvida, deixa a charge mais leve.
- Formato padrão: imagens com movimento (barato). Vídeo gerado por IA só com custo aprovado antes, de preferência só na cena de abertura.

## Padrão de qualidade (regra)
Vale para todo vídeo com computação gráfica feita em código ou 3D. Se não atingir o padrão, não entrega.
- **Personagens detalhados**: rosto (olhos, sobrancelha, boca), roupa, acessórios que combinem com a história. Nada de boneco de formas primitivas.
- **Animação natural**: braços e pernas articulados nos ombros e quadris, peso no movimento, objetos presos na mão.
- **Cenário com textura e luz**: nada de superfície lisa estourada (branco) ou escura demais.
- **Coerência com o tema**: se a história passa por um lugar real (ex.: dentro da Terra), mostrar o que existe lá (camadas, materiais, cores).
- **Texto nunca cobre rosto nem a ação principal**.
- **Conferência antes de entregar**: grade de quadros de todas as cenas, duração e volume (LUFS) medidos.

## Estilo conforme a história
O visual, a voz e a entonação seguem o tema: terror com imagem e voz de terror, mistério com clima de mistério, jogo em formato de jogo, parábola oriental com cenário oriental, humor com traço leve. Imagem, roteiro e voz precisam conversar.

## Banco de histórias
`roteiros/banco-de-historias.md`: sementes de roteiro com toque criativo (isca, virada, animação e charge). Ao usar uma, marcar como usada.

## Referências aprovadas

- `aprovados/hugo-das-cavernas/`: modelo de ritmo e acabamento (personagem abre e fecha, narrador no meio, piada depois da chamada, fagulhas em todas as cenas, tela final curta com movimento).
- `aprovados/torre-de-babel/`: modelo de épico com charge ácida no final (duas vozes do Google: narrador seco e operário ingênuo).
- `aprovados/mamute/`: modelo de humor absurdo com animação por código, transições, glitch na virada e sons gerados; configs prontas para copiar.
- `aprovados/maestro/`: melhor modelo até agora (13/12/2026): 3D com Three.js em primeira pessoa, quarta parede (vídeo "pausa", maestro fala com a câmera, toque no vidro), ondas que se alinham no compasso e trilha toda gerada por código; `cena3d.js` é o motor 3D reaproveitável.
- `aprovados/dragao/`: 3D em primeira pessoa com partículas (13/12/2026): o dragão se desmancha em centenas de papéis 3D que voam para as abas da pasta; voz gravada por trechos em tempos fixos para sincronizar com a cena.
- `aprovados/engrenagem/`: modelo 100% em código (canvas, sem imagem de IA): engrenagens animadas, câmera, tique-taque sincronizado e charge; `cena.js` serve de base para novos reels sem custo de imagem.

## Animação por código (sem custo)
Para não ficar só em imagem parada: o que é falado aparece desenhado na tela, no tempo exato da palavra (tempos do `palavras.json`).
- `node marketing/reels/animar.js animacoes.json mg/`: ícones (lucide-static, ISC) desenhados em traço e textos tipo carimbo. Efeitos: `balancar` (despertador tocando), `girar` (engrenagem), `esmagar` (prazo amassado), `sumir` (arquivo que some), `tremer`, `pulsar`. Ex.: "casa" vira uma casa desenhada.
- `python3 marketing/reels/sfx.py <pasta>`: sons gerados por código (whoosh, impacto, pop, carimbo, disco arranhado, glitch, ba-dum-tss, ding). Sem banco de sons, sem licença de terceiros.
- `montar.py` com `extras.json`: transições entre cenas (slide com borrão de movimento, círculo abrindo, zoom, flash branco), glitch na virada, tremor de câmera nos impactos, sons extras posicionados e a camada `mg` por cima. Modelo de uso: `aprovados/` (quando aprovado) ou o reel do mamute.
- Coerência: cada efeito precisa ter motivo na história (impacto no "mamute", glitch na virada, círculo abrindo na casa). Efeito sem motivo cansa.

## Personagem falando (técnica de animação limitada)
`python3 marketing/reels/falar.py <pasta>` — imagem parada com a boca mexendo no ritmo da voz (fechada, meio aberta, aberta), luz oscilando, partículas e zoom lento. Pasta com `voz.mp3`, `palavras.json` e `fala.json` (`img`, `crop` [x, y, w, h] e `boca` [x, y, largura] no recorte). Antes, apagar a boca original da imagem (inpaint com OpenCV) para não sobrar o risco quando a boca abre. A boca desenhada combina com ilustração; para foto realista, gerar duas versões da mesma imagem (boca fechada e aberta) e alternar.

## Ferramentas (sempre ter alternativa)
Se uma acabar os créditos, passar para a próxima. Nunca ficar sem vídeo por falta de ferramenta.

| Etapa | 1ª opção | Alternativas |
| --- | --- | --- |
| Imagens | ElevenLabs (automático) | Google Flow, ChatGPT (modo manual), Gemini/AI Studio e OpenAI (automático quando houver chave no ambiente) |
| Voz | ElevenLabs (automático) | Google AI Studio, Gemini TTS (automático: chave já no ambiente; modelo `gemini-3.8-flash-tts`, narrador "Charon", personagem animado "Puck"), Lovo |
| Tempo das palavras (legenda) | Vem no resultado da ElevenLabs | `palavras_vosk.py` (Vosk, gratuito, roda local) para qualquer outra voz |
| Imagens (alternativa) | OpenAI `gpt-image-2` (chave no ambiente; edição com imagem de referência mantém o personagem; tamanho múltiplo de 16, ex. 1088x1920) | Figma `generate_image` (créditos de IA do plano; limite diário); Gemini API de imagem só no plano pago |

**Gemini TTS, cuidados**: não escrever instrução de estilo no meio do texto (a voz lê em voz alta); para duas vozes, cada trecho vai num `part` com `speechMetadata.speaker`. O áudio volta em WAV 24 kHz.

**Vosk**: `python3 marketing/reels/palavras_vosk.py voz.mp3 texto.txt palavras.json <pasta-do-modelo>`. Modelo `vosk-model-small-pt-0.3` (alphacephei.com, Apache-2.0). O pacote `vosk` importa `srt` só para exportar .srt; se o `srt` não instalar, um arquivo `srt.py` vazio ao lado do script resolve.

**Modo manual** (Flow e ChatGPT não têm integração direta): o agente entrega os prompts prontos, numerados; a pessoa gera as imagens no app, envia na conversa, e o agente confere erros e monta o vídeo.

## Cada vídeo
1. **Tema** da grade do dia. Não repetir temas de `historico.md` dos últimos 30 dias.
2. **Roteiro** de 35 a 50 s: gancho nos 3 primeiros segundos, história, virada, lição, chamada final ("Comenta aqui e segue pra mais histórias assim").
   - A ponte para a empresa/tecnologia continua **dentro da metáfora da história**, no mesmo tom (ex.: "toda empresa tem a sua região onde ninguém usa sapato"). Não mudar de assunto de repente nem virar anúncio.
   - Tom calmo, com ar de mistério. Escrever "Orquestra ponto cs" para a voz, quando citar.
3. **Imagens**: no mínimo 4 por vídeo (2 deixam o vídeo cansativo), todas do **mesmo contexto e época da história** (mesmos personagens, mesmo lugar, mesma luz). Vertical 9:16, sem texto e sem logo.
4. **Conferir cada imagem antes de usar**. Rejeitar e gerar de novo se houver erro em: tablet/celular/tela (lado errado, tela virada para fora), espelho/reflexo, botões e teclados, mãos e dedos, texto legível, rostos deformados, objetos flutuando.
   - Evitar pedir telas e mãos em close quando der para contar a cena de outro jeito.
5. **Voz**: ElevenLabs `eleven_v4`, voz "Davi" (`hlq7K86mwNAjLpvQ9uMz`), 1 geração; os tempos das palavras vêm no resultado. Sem crédito: Gemini TTS + `palavras_vosk.py`. Nunca estimar os tempos das palavras pelas pausas (a legenda escorrega).
6. **Montagem**: `python3 marketing/reels/montar.py <pasta>`. Um corte por frase, sempre com movimento (aproximação ou deslize suave via `zoom` e `pan`), luz oscilando de leve, granulação e vinheta para o clima de mistério.
7. **Conferir** o vídeo: quadros de cada cena, legenda igual ao roteiro, 1080x1920, legenda não cobre a tela final.
8. **Descrição do post**: curta, pergunta para comentário, 6 a 10 hashtags. Sem @ ou dado que não foi confirmado.
9. **Publicar** no horário definido e registrar em `historico.md` (data, tema, link). Se falhar, avisar o motivo e deixar o material pronto para revisão.

## Regras
- Parábola é contada como parábola ("conta-se que"). Fato real só com fonte conferida. Livro: recontar com palavras próprias e citar o autor.
- Não inventar clientes, números, resultados, depoimentos ou informações da empresa.
- Não gerar pessoa real identificável nem logo de terceiros.
- Registrar a origem das imagens e da voz (ferramenta, modelo, data) em `historico.md`.
