"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, AtSign, Globe2, Mail, MessageCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createVCard, digitalContact } from "@/lib/contact-data";
import { texto, titulo } from "./fontes";
import { TRILHA_LIBERADA } from "./trilha";
import "./contato.css";

const whatsapp = `https://wa.me/${digitalContact.phoneE164.replace("+", "")}?text=${encodeURIComponent(digitalContact.whatsappMessage)}`;

const canais = [
  { href: whatsapp, Icone: MessageCircle, texto: digitalContact.phoneDisplay, rotulo: `WhatsApp ${digitalContact.phoneDisplay}` },
  { href: `mailto:${digitalContact.email}`, Icone: Mail, texto: digitalContact.email, rotulo: `E-mail ${digitalContact.email}` },
  { href: digitalContact.website, Icone: Globe2, texto: "portal.orquestracs.com", rotulo: "Site portal.orquestracs.com" },
  { href: digitalContact.instagramUrl, Icone: AtSign, texto: digitalContact.instagramHandle, rotulo: `Instagram ${digitalContact.instagramHandle}` },
];

export function SiteContato() {
  const raiz = useRef<HTMLDivElement>(null);
  const [salvo, setSalvo] = useState(false);

  useEffect(() => {
    let vivo = true;
    let desliga: (() => void) | undefined;
    import("./motor/contato")
      .then(({ inicia }) => {
        if (vivo && raiz.current) desliga = inicia(raiz.current);
      })
      .catch((erro) => console.warn("Animação indisponível", erro));
    return () => {
      vivo = false;
      desliga?.();
    };
  }, []);

  function salvaContato() {
    const url = URL.createObjectURL(new Blob([createVCard()], { type: "text/vcard;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "alecsander-lima-orquestra-cs.vcf";
    link.click();
    URL.revokeObjectURL(url);
    setSalvo(true);
    window.setTimeout(() => setSalvo(false), 2400);
  }

  return (
    <div ref={raiz} className={`site-contato ${titulo.variable} ${texto.variable}`}>
      <a className="pula" href="#cartao">Ir direto para os contatos</a>
      <header id="topo">
        <Link className="marca" href="/" aria-label="Orquestra.cs, voltar ao site"><canvas className="cristal" aria-hidden="true" /><span>orquestra<b>.cs</b></span></Link>
        <div className="guia">
          <a className="ir" href="#cartao">Ver contatos</a>
          <Link className="volta" href="/"><ArrowLeft aria-hidden="true" />Voltar ao site</Link>
        </div>
        {TRILHA_LIBERADA ? <button id="som" type="button" aria-pressed="false">Ligar som</button> : null}
      </header>
      <main>
        <h1 className="so">Contato da Orquestra.cs</h1>
        <section id="viagem" aria-label="Da Terra ao universo, até o cartão">
          <div className="palco">
            <canvas id="ceu" aria-hidden="true" />
            <div className="leg l0"><p className="g gg">Tudo começa num ponto.</p><p>Role para se afastar.</p></div>
            <div className="leg l1"><p className="g">Daqui de cima, cada luz é alguém trabalhando.</p></div>
            <div className="leg l2"><p className="g">De longe, o aperto do dia fica pequeno.</p></div>
            <div className="leg l3"><p className="g">E o que parecia solto gira em torno do mesmo centro.</p></div>
            <div className="leg l4"><p className="g">Com distância, dá para ver a ordem.</p><p>Este anel é feito de galáxias de verdade, fotografadas pelo Hubble.</p></div>
            <div className="leg l5"><p className="g">Agora, de volta para a sua empresa.</p></div>
            <div id="cartao" className="chegada" tabIndex={-1} role="group" aria-label="Contatos da Orquestra.cs">
              <div className="giro" data-verso="false">
                <section className="cracha frente" aria-labelledby="nome">
                  <Image className="arte" src="/cracha-frente-v2.webp" alt="" width={629} height={975} draggable={false} unoptimized />
                  <svg className="fio" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="43.5" x2="100" y2="65" /></svg>
                  <div className="painel">
                    <h2 id="nome">{digitalContact.name}</h2>
                    <p className="cargo">Fundador</p>
                    <p className="area">Tecnologia &amp; Sistemas</p>
                    <i className="traco" aria-hidden="true" />
                    <div className="corpo">
                      <nav aria-label="Canais de contato">
                        {canais.map(({ href, Icone, texto: rotuloVisivel, rotulo }) => (
                          <a key={href} href={href} aria-label={rotulo} target={href.startsWith("http") ? "_blank" : undefined} rel={href.startsWith("http") ? "noopener noreferrer" : undefined}>
                            <Icone aria-hidden="true" /><span>{rotuloVisivel}</span>
                          </a>
                        ))}
                      </nav>
                      <div className="qr"><Image src="/contato-qr.svg" alt="QR Code do contato" width={120} height={120} unoptimized /><span>Escaneie e<br />conecte-se</span></div>
                    </div>
                    <p className="base">Sistemas | Automação | Consultoria<br />Tecnologia | Soluções</p>
                  </div>
                  <i className="lustro" aria-hidden="true" />
                </section>
                <section className="cracha verso" aria-label="Verso do cartão: Orquestra.cs" inert>
                  <Image className="arte" src="/cracha-verso-v2.webp" alt="" width={629} height={975} draggable={false} unoptimized />
                  <i className="lustro" aria-hidden="true" />
                </section>
              </div>
              <div className="acoes">
                <a className="bt" href={whatsapp} target="_blank" rel="noopener noreferrer"><span className="lg">Chamar no&nbsp;</span>WhatsApp</a>
                <button type="button" onClick={salvaContato}>{salvo ? "Contato salvo" : "Salvar contato"}</button>
                <button type="button" id="virar">Virar</button>
              </div>
              <p id="aviso" className="so" role="status" />
            </div>
          </div>
        </section>
      </main>
      <footer>
        <p>Imagens do espaço: Terra de dia, NASA; luzes, nuvens e Lua, <a href="https://www.solarsystemscope.com/textures/" target="_blank" rel="noopener noreferrer">Solar System Scope</a> (<a href="https://creativecommons.org/licenses/by/4.0/deed.pt-br" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>); galáxia NGC 1232, ESO (CC BY 4.0), com ajustes; campo profundo, NASA e ESA, telescópio Hubble. O anel de galáxias é uma montagem da Orquestra.cs. Música: “Dark Fantasy Music”, de Lux-aeterna, via Pixabay, com ajustes.</p>
        <Link className="volta" href="/"><ArrowLeft aria-hidden="true" />Voltar ao site</Link>
      </footer>
    </div>
  );
}
