// Musica de fundo: entra no primeiro gesto da pessoa e respeita quem desligou. Com mais de uma faixa, aparece o botao de trocar.
export const PROGRAMA = { lux: ["Dark Fantasy Music", "Lux-aeterna"] };
export function musica(b, ordem, sinal) {
  if (!b) return { ligado: () => false, forca() {} };
  let ligado = false,
    i = 0,
    atual = null,
    forca = 1,
    falhas = 0,
    relogio = 0;
  const saindo = new Set();
  const f = document.createElement("button");
  f.id = "faixa";
  f.type = "button";
  f.hidden = true;
  f.innerHTML = "<b></b><span></span><i>Trocar</i>";
  b.closest("header").after(f);
  const aviso = document.createElement("p");
  aviso.className = "so";
  aviso.setAttribute("role", "status");
  f.after(aviso);
  const passo = () => {
    let vivo = false;
    if (atual) {
      const d = (ligado ? forca : 0) - atual.volume;
      if (Math.abs(d) > 0.004) {
        atual.volume = Math.min(1, Math.max(0, atual.volume + Math.sign(d) * Math.min(Math.abs(d), ligado ? 0.035 : 0.09)));
        vivo = true;
      } else if (!ligado) {
        atual.pause();
        vivo = false;
      }
    }
    for (const a of saindo) {
      const v = a.volume - 0.05;
      if (v <= 0) {
        a.pause();
        a.removeAttribute("src");
        a.load();
        saindo.delete(a);
      } else {
        a.volume = v;
        vivo = true;
      }
    }
    if (!vivo) {
      clearInterval(relogio);
      relogio = 0;
    }
  };
  const anda = () => {
    if (!relogio) relogio = setInterval(passo, 50);
  };
  const mostra = () => {
    const [n, o] = PROGRAMA[ordem[i]];
    f.firstChild.textContent = n;
    f.children[1].textContent = o;
    f.setAttribute("aria-label", `Tocando ${n}, de ${o}. Trocar música`);
  };
  const estado = (l, txt) => {
    ligado = l;
    b.textContent = txt || (l ? "Desligar som" : "Ligar som");
    b.setAttribute("aria-pressed", l);
    f.hidden = !l || ordem.length < 2;
    anda();
  };
  const toca = (n) => {
    i = (n + ordem.length) % ordem.length;
    if (atual) {
      saindo.add(atual);
      atual.onended = atual.onerror = null;
    }
    const a = (atual = new Audio());
    a.preload = "auto";
    a.volume = 0;
    a.src = `/site/som/${ordem[i]}.mp3`;
    a.onended = () => toca(i + 1);
    a.onplaying = () => {
      falhas = 0;
    };
    a.onerror = () => falhou(a);
    mostra();
    const r = a.play();
    r?.catch((e) => {
      if (e.name != "AbortError" && !a.error && a === atual) estado(false);
    });
    anda();
  };
  const falhou = (a) => {
    if (a !== atual) return;
    atual = null;
    if (++falhas < ordem.length) toca(i + 1);
    else estado(false, "Som indisponível");
  };
  const memoria = (v) => {
    try {
      if (v === undefined) return localStorage.getItem("som");
      localStorage.setItem("som", v);
    } catch {
      return null;
    }
  };
  /* entrada automatica: tenta na primeira rolagem; se o navegador recusar, entra no primeiro clique, toque ou tecla */
  const gestos = ["click", "pointerup", "touchend", "keydown"],
    solta = () => {
      gestos.forEach((g) => window.removeEventListener(g, entra, true));
      window.removeEventListener("scroll", rola);
    };
  let tentando = false;
  const entra = (e) => {
    if (ligado || memoria() == "nao") return solta();
    if (tentando || (e && e.target instanceof Node && b.contains(e.target))) return;
    tentando = true;
    const a = atual || new Audio();
    if (!atual) {
      a.preload = "auto";
      a.volume = 0;
      a.src = `/site/som/${ordem[i]}.mp3`;
      a.onended = () => toca(i + 1);
      a.onplaying = () => {
        falhas = 0;
      };
      a.onerror = () => falhou(a);
      atual = a;
      mostra();
    }
    a.play()
      .then(() => {
        solta();
        if (!ligado) estado(true);
      })
      .catch(() => {})
      .finally(() => {
        tentando = false;
      });
  };
  const rola = () => {
    window.removeEventListener("scroll", rola);
    entra();
  };
  if (memoria() != "nao" && !(navigator.connection && navigator.connection.saveData)) {
    gestos.forEach((g) => window.addEventListener(g, entra, true));
    window.addEventListener("scroll", rola, { passive: true });
  }
  b.onclick = () => {
    solta();
    if (ligado) {
      memoria("nao");
      return estado(false);
    }
    memoria("sim");
    falhas = 0;
    estado(true);
    if (atual) {
      atual.play().catch(() => estado(false));
      anda();
    } else toca(i);
  };
  f.onclick = () => {
    toca(i + 1);
    const [n, o] = PROGRAMA[ordem[i]];
    aviso.textContent = `Tocando ${n}, de ${o}`;
  };
  document.addEventListener(
    "visibilitychange",
    () => {
      if (ligado && atual) {
        if (document.hidden) atual.pause();
        else atual.play().catch(() => {});
      }
    },
    { signal: sinal },
  );
  sinal.addEventListener("abort", () => {
    solta();
    clearInterval(relogio);
    [atual, ...saindo].forEach((a) => a && a.pause());
    ligado = false;
    atual = null;
    f.remove();
    aviso.remove();
  });
  return {
    ligado: () => ligado,
    forca(v) {
      if (Math.abs(v - forca) > 0.01) {
        forca = v;
        if (ligado) anda();
      }
    },
  };
}
