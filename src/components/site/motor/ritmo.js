// Controle de qualidade: começa no nível seguro, sobe até a nitidez real da tela quando o aparelho dá conta
// e desce sozinho quando engasga. Só sobe com a página parada, para a troca nunca aparecer na rolagem.
export function ritmo({ base, muda }) {
  let fator = 1,
    media = 16,
    conta = 0,
    melhor = 99,
    limite = Infinity,
    y = 0,
    quieto = 0,
    leve = false,
    antes = 0,
    emVao = 0,
    travado = false;
  /* teto: densidade real da tela, com um limite de pixels para não aquecer celular nem monitor 4K */
  const teto = () => {
    const cel = innerWidth < 900,
      px = (cel ? 3.4e6 : 7.4e6) / Math.max(1, innerWidth * innerHeight);
    return Math.max(1, Math.min(limite, Math.min(devicePixelRatio, cel ? 2.5 : 2, Math.sqrt(px)) / Math.min(devicePixelRatio, base())));
  };
  return {
    densidade: () => Math.min(devicePixelRatio, base()) * Math.min(fator, teto()),
    /* em aparelho lento, o brilho e o desfoque saem antes de a imagem perder nitidez */
    leve: () => leve,
    quadro(ms) {
      if (ms > 400) return;
      quieto = scrollY == y ? quieto + ms : 0;
      y = scrollY;
      media = media * 0.95 + ms * 0.05;
      if (++conta < 60) return;
      conta = 0;
      melhor = Math.min(melhor, media);
      /* baixou a qualidade e não ganhou velocidade: o limite é outro (ex.: modo de economia a 30 quadros). Volta à nitidez normal */
      if (antes) {
        emVao = media > antes * 0.93 ? emVao + 1 : 0;
        antes = 0;
        if (emVao == 2) {
          travado = true;
          fator = 1;
          return muda();
        }
      }
      if (travado) return;
      /* em tela de 120 Hz a fluidez vale mais que a nitidez extra */
      const aceita = melhor < 12 ? melhor * 1.4 : 18.5;
      if (fator > 1 && media > aceita) {
        limite = fator = Math.max(1, fator / 1.2);
        conta = -60;
        muda();
      } else if (fator <= 1 && media > 24 && (!leve || fator > 0.5)) {
        antes = media;
        if (!leve) leve = true;
        else fator = Math.max(0.5, fator * 0.8);
        muda();
      } else if (!leve && fator >= 1 && media < aceita && quieto > 300 && fator < teto() - 0.01) {
        fator = Math.min(teto(), fator * 1.2);
        conta = -30;
        muda();
      }
    },
  };
}
