# Base visual do site Orquestra.cs

Aprovada em 28/12/2026. É o padrão para evoluir o site e para criar peças novas da marca.
Versão exata: commit `1098453fd7e5a9598231b888f2d12bf3e075be62`, na `main`. Para ver ou recuperar: `git switch --detach 1098453`.

![Telas de referência](base-visual/referencia.webp)

## O que não muda sem novo pedido

- **Ideia:** a Orquestra.cs é um orquestrador de sistemas e tecnologia. A ópera e a partitura são metáfora, não assunto; não exagerar nos instrumentos.
- **Imagem realista.** Foto, material físico, luz de cena. Nada com cara de jogo, neon ou estética genérica de IA.
- **Anel de cristal azul translúcido**, sempre girando, com o corte e os três riscos da marca.
- **Sem travar.** Fluidez vale mais que nitidez extra.
- **Música:** "Dark Fantasy Music", de Lux-aeterna. Entra no primeiro toque e respeita quem desligou.
- **Texto:** curto, concreto, sem nome pessoal na home. O nome fica só no cartão (`/contato`). O suporte é feito por agentes digitais e pessoas.

## Roteiro da home

1. **Ópera** com papéis, recados e objetos soltos: a bagunça da empresa.
2. Tudo encontra lugar e forma o **anel**.
3. A câmera **atravessa o anel** e o título já aparece na travessia. Não deixar salão vazio.
4. **Astrolábio** com os dez sistemas; a rolagem gira a roda. Só ícones, cristal e um fio de luz que acende conforme avança: sem símbolos, réguas ou frases girando.
5. **Consultoria, infraestrutura e software**: três cenas ligadas por um só fio de luz.
6. Planos, quem somos e **contatos** em destaque, com botão grande "Ver nossos contatos". Não usar "abrir cartão virtual": soa como golpe.

No contato, numa direção só: a câmera se afasta da Terra, passa pela Lua, pelas estrelas e pela galáxia até formar um anel de galáxias; esse mesmo anel vira cristal, abre o portal e chega ao cartão. Não voltar à Terra no fim: obrigava a rolar duas vezes o mesmo caminho. Com o cartão na tela, o botão azul do topo troca "Ver contatos" por "Voltar ao site".

## Rolagem

Encurtada em 30/12/2026, a pedido: rolar demais cansa. As cenas são as mesmas, em menos espaço (100vh = 1 tela).

| Trecho | Antes | Agora | Onde muda |
|---|---|---|---|
| Home: ópera, anel e travessia | 608vh | 377vh | `RITMO` em `motor/inicio.js` e `#inicio` em `inicio.css` |
| Home: astrolábio | 749vh | 430vh | `RODA` em `motor/inicio.js` e `#solucoes` em `inicio.css` |
| Contato: da Terra ao cartão | 1150vh | 516vh | `VIAGEM` em `motor/contato.js` e `#viagem` em `contato.css` |

- As passagens andam depressa; as frases ficam com a maior parte do espaço, para dar tempo de ler.
- Ao mudar um trecho, mude o JS e o CSS juntos e rode `node rolagem.js`.

## Identidade

| Item | Valor |
|---|---|
| Ícone da aba | Anel do logo, fundo transparente. Fonte em `docs/base-visual/favicon.svg`; sai em `src/app/favicon.ico` |
| Fundo | `#020b15` (noite), `#04142a` (névoa), `#061b30` (papel) |
| Azul da marca | `#0a2c5a` |
| Destaque | `#8cccf2` (gelo), `#5bb9eb` (claro) |
| Texto | `#f3f9ff` |
| Luz quente, só na cena | `#ffb872` |
| Títulos / texto / recado à mão | Red Hat Display 800 / Red Hat Text / Caveat |

## Onde está cada parte

| Parte | Arquivo |
|---|---|
| Textos e marcação | `src/components/site/inicio.tsx`, `contato.tsx` |
| Estilo | `src/components/site/inicio.css`, `contato.css` |
| Lista de sistemas | `src/components/site/sistemas.ts` |
| Cena da home e astrolábio | `src/components/site/motor/inicio.js` |
| Terra, galáxias e cartão | `src/components/site/motor/contato.js` |
| Anel de cristal | `src/components/site/motor/cristal.js` |
| Brilho, grão e desfoque de lente | `src/components/site/motor/cinema.js` |
| Qualidade que sobe e desce conforme o aparelho | `src/components/site/motor/ritmo.js` |
| Música | `src/components/site/motor/musica.js` |
| Origem de cada mídia | `MIDIA.md` |

## Regras técnicas que custaram a aprender

- O texto vem pronto do servidor; o 3D entra depois, em arquivo separado, e desliga ao sair da página.
- No celular a barra do navegador some e volta: a cena usa a tela cheia (`100lvh`) e o conteúdo cabe na menor (`100svh`).
- Título e luz acompanham o tempo, não só o dedo; assim rolagem rápida não faz nada piscar.
- A nitidez só sobe com a página parada. Se engasgar, saem primeiro o brilho e o desfoque.
- Com `prefers-reduced-motion`, a página vira estática e completa, sem blocos vazios.
- Imagens em WebP: até cerca de 120 KB; as de fundo inteiro podem passar um pouco.

## Refazer as cenas de consultoria, infraestrutura e software

Feitas em Blender (Cycles), sem IA e sem custo. Scripts em `docs/base-visual/cenas/`.

1. `npm run build` (gera as fontes usadas na tela do tablet).
2. Baixe a fonte Caveat (Google Fonts, licença OFL) como `Caveat.ttf` nessa pasta.
3. `python3 -m pip install pillow numpy fonttools brotli`; o Python do Blender precisa do pacote `bpy` 5.3.
4. Prova rápida: `BPY=/caminho/python ./renderiza.sh 240 8`. Final: `BPY=/caminho/python ./renderiza.sh`, que substitui os três arquivos em `public/site`.

## Testar antes de publicar

Precisa do Playwright com Chromium. Com o site rodando (`npm run build` e `npm start`), em `docs/base-visual/testes/`:

| Comando | Confere |
|---|---|
| `node rolagem.js` | Altura de cada trecho igual ao roteiro da cena (não abre navegador) |
| `node telas.js` | Prints da home, do contato, do menu e do movimento reduzido; erros e sobra lateral |
| `node navegacao.js` | Login, voltar, selo do sistema, cartão, virar e salvar contato |
| `node som.js` | Música só depois do primeiro toque; desligou, fica desligada |
| `node barra.js` | Barra de endereço do celular sem faixa vazia |

Os testes usam 3D por software e não medem fluidez. Antes de publicar, abra o link de teste em um celular de verdade.

## Usar em outro projeto

A técnica pode ser reaproveitada (rolagem que conta uma história, cristal, fio de luz, controle de qualidade). O anel, as cores e a música são da Orquestra.cs: site de cliente usa a marca do cliente.
