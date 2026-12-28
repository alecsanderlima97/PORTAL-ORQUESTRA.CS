# Origem das mídias

| Arquivo | Origem | Ferramenta / modelo | Data | Observação |
|---|---|---|---|---|
| `public/sede/cidade-v2.webp` | Gerada por IA (edição de imagem anterior também gerada por IA) | ElevenLabs, gemini-3-pro-image | 2026-12-09 | Mesma cena da sede (bairro comercial realista), com o prédio central um andar mais alto. Sem texto e sem logo de terceiros. Substitui `cidade-v1.webp`. |
| `public/sede/andar-v1.webp` | Gerada por IA | ElevenLabs, gpt-image-2.5-sunburst | 2026-12-07 | Andar de escritório isométrico, vazio, sem pessoas. |
| `public/sede/andar-financeiro.webp` | Gerada por IA (edição de `andar-v1.webp`) | ElevenLabs, gpt-image-2.5-sunburst | 2026-12-09 | Andar do financeiro: 3 mesas com papéis e calculadoras, arquivos, cofre, TV. Telas vazias; os números são desenhados em HTML/SVG por cima. Sem texto e sem logo. |
| `public/sede/andar-marketing.webp` | Gerada por IA (edição de `andar-v1.webp`) | ElevenLabs, gpt-image-2.5-sunburst | 2026-12-09 | Estúdio de marketing descontraído: pufes, ring light, banners em branco. Textos da marca entram em SVG por cima. Sem texto e sem logo. |
| `public/sede/andar-consultoria.webp` | Gerada por IA (edição de `andar-v1.webp`) | ElevenLabs, gpt-image-2.5-sunburst | 2026-12-09 | Consultoria: sala de reunião envidraçada, quadro, flip chart, duas mesas. Sem texto e sem logo. |
| `public/site/{opera,sala}-*.webp`, `salao`, `escritorio`, `consultoria`, `infra`, `software` | Imagens próprias da Orquestra.cs, já usadas no portal | Recorte, tamanho e cor ajustados por script | 2026-12-28 | Não foram geradas de novo nesta versão. A origem primária dos arquivos anteriores não estava registrada aqui. |
| `public/site/{mad360,frotas,face-id,fit,auto-detail,hub,studio,blend,moda,one}.webp` e os recortes `vis-*` e `selo-*` | Imagens próprias da Orquestra.cs, já usadas no portal e nos sistemas | Recorte e tamanho ajustados por script | 2026-12-28 | Fotos, ícones e tela dos sistemas no astrolábio. Origem primária não registrada anteriormente. |
| `public/site/ceu/dia-*.webp` | Blue Marble, NASA (domínio público) | Pacote three-globe (MIT) | 2026-12-28 | Terra de dia. |
| `public/site/ceu/{noite,nuvens}-*.webp` | Solar System Scope, CC BY 4.0 | Ajuste de cor e nitidez | 2026-12-28 | Crédito no rodapé de `/contato`. |
| `public/site/ceu/lua-v2.webp` | Solar System Scope, CC BY 4.0 | Via pyvista/vtk-data (`solar_textures/moon.jpg`); convertida para WebP | 2026-12-28 | Substitui `lua.webp`, com mais crateras. Crédito no rodapé de `/contato`. |
| `public/site/reflexo.webp` | Redução de `public/site/opera-g.webp` | Tamanho ajustado por script | 2026-12-28 | Só aparece refletida no cristal. |
| `public/site/ceu/galaxia.webp`, `estrelas.json` | Galáxia NGC 1232, ESO, CC BY 4.0 | Via Stellarium; recorte e ampliação | 2026-12-28 | Crédito no rodapé de `/contato`. |
| `public/site/ceu/{fundo-*,atlas}.webp` | Hubble eXtreme Deep Field, NASA e ESA | Via scikit-image; recortes | 2026-12-28 | As galáxias do anel saem desta foto. Crédito no rodapé de `/contato`. |
| Fontes Red Hat Display, Red Hat Text e Caveat | Google Fonts, SIL OFL 1.1 | `next/font/google` | 2026-12-28 | Servidas pelo próprio portal. |
| `public/site/som/lux.mp3` | "Dark Fantasy Music", de Lux-aeterna, Pixabay, licença Pixabay Content License | Arquivo enviado pelo cliente (`lux-aeterna-dark-fantasy-music-567686.mp3`); volume, afinação (Lá em 432 Hz, cerca de 2% mais lenta) e compressão ajustados | 2026-12-28 | Identificada por artista, título, duração (1:55) e número no nome do arquivo, na listagem do Pixabay. A página da faixa não foi aberta. A licença permite uso comercial dentro de um site, mas não a distribuição do áudio isolado. Crédito no rodapé de `/contato`. |
