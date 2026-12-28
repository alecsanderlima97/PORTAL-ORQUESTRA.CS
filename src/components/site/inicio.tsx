"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { digitalContact } from "@/lib/contact-data";
import { mao, texto, titulo } from "./fontes";
import type { SistemaDoSite } from "./sistemas";
import { TRILHA_LIBERADA } from "./trilha";
import "./inicio.css";

const orcamento = `https://wa.me/${digitalContact.phoneE164.replace("+", "")}?text=${encodeURIComponent("Olá, quero conversar sobre um orçamento com a Orquestra.cs.")}`;

const passos = [
  { titulo: "Consultoria", imagem: "consultoria-fio", alt: "Mesa de madeira com recados e papéis soltos; um fio de luz embolado se abre e segue em linha reta", texto: "Entendemos sua operação, identificamos gargalos e desenhamos o caminho mais inteligente." },
  { titulo: "Infraestrutura", imagem: "infra-fio", alt: "Cabos de rede alinhados em arco, com o fio de luz passando entre eles", texto: "Equipamentos, rede e ambiente preparados para a sua empresa trabalhar com segurança." },
  { titulo: "Software e automação", imagem: "software-fio", alt: "Tablet sobre a mesa: pedido novo, estoque conferido e entrega agendada, ligados pelo mesmo fio de luz", texto: "Sistemas, sites e fluxos digitais personalizados para reduzir esforço e dar clareza." },
];

const planos = [
  { nome: "Essencial", texto: "Um sistema objetivo para organizar a rotina, com suporte próximo." },
  { nome: "Profissional", texto: "Módulos, usuários e acompanhamento para uma operação em crescimento." },
  { nome: "Sob medida", texto: "Consultoria, infraestrutura e desenvolvimento integrados para o seu cenário." },
];

const secoes = [
  { href: "#solucoes", nome: "Sistemas" },
  { href: "#servicos", nome: "Consultoria" },
  { href: "#planos", nome: "Planos" },
  { href: "#sobre", nome: "Quem somos" },
];

function Marca() {
  return (
    <>
      <canvas className="cristal" aria-hidden="true" />
      orquestra<b>.cs</b>
    </>
  );
}

export function SiteInicio({ sistemas }: { sistemas: SistemaDoSite[] }) {
  const raiz = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);

  // O texto já vem pronto do servidor; o 3D entra depois, num arquivo separado.
  useEffect(() => {
    let vivo = true;
    let desliga: (() => void) | undefined;
    import("./motor/inicio")
      .then(({ inicia }) => {
        if (!vivo || !raiz.current) return;
        desliga = inicia(raiz.current, { titulo: titulo.style.fontFamily, texto: texto.style.fontFamily, mao: mao.style.fontFamily });
      })
      .catch((erro) => console.warn("Animação indisponível", erro));
    return () => {
      vivo = false;
      desliga?.();
    };
  }, []);

  useEffect(() => {
    if (!menu) return;
    const fecha = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", fecha);
    return () => window.removeEventListener("keydown", fecha);
  }, [menu]);

  return (
    <div ref={raiz} className={`site-inicio ${titulo.variable} ${texto.variable} ${mao.variable}`}>
      <a className="pula" href="#solucoes">Pular para os sistemas</a>
      <header id="topo" data-aberto={menu}>
        <a className="marca" href="#inicio" aria-label="Orquestra.cs, início"><Marca /></a>
        <nav id="menu-site" aria-label="Principal" onClick={() => setMenu(false)}>
          {secoes.map((secao) => <a key={secao.href} href={secao.href}>{secao.nome}</a>)}
          <a className="so-menu" href="#orcamento">Contato</a>
          <Link href="/contato">Cartão virtual</Link>
          <Link className="so-menu" href="/login">Área do cliente</Link>
        </nav>
        {TRILHA_LIBERADA ? <button id="som" type="button" aria-pressed="false">Ligar som</button> : null}
        <Link className="cliente" href="/login">Área do cliente</Link>
        <button type="button" className="menu" aria-expanded={menu} aria-controls="menu-site" aria-label={menu ? "Fechar menu" : "Abrir menu"} onClick={() => setMenu((aberto) => !aberto)}>
          {menu ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </header>

      <main>
        <section id="inicio" aria-label="Da bagunça à orquestra">
          <div className="palco">
            <canvas id="cena" aria-hidden="true" />
            <div className="veu" aria-hidden="true" />
            <div className="fala f0">
              <h1>Sua empresa já tem todos os instrumentos.</h1>
              <p>A Orquestra.cs cria sistemas, sites e automações que põem pedidos, estoque, equipe e caixa para tocar juntos.</p>
              <p className="acoes">
                <a className="bt" href="#orcamento">Fazer um orçamento</a>
                <a className="lk" href="#solucoes">Ver os sistemas</a>
              </p>
            </div>
            <div className="fala f1">
              <h2>Cada coisa encontra o seu lugar.</h2>
              <p>O recado do WhatsApp, a planilha e o caderno passam a seguir a mesma partitura.</p>
            </div>
            <div className="fala f2">
              <h2>Um portal para toda a sua operação.</h2>
              <p>Tecnologia em sintonia com o jeito que a sua empresa trabalha.</p>
            </div>
            {/* o título dos sistemas já aparece na travessia; o de verdade está logo abaixo, na seção */}
            <div className="cab ante" aria-hidden="true"><p>Dez sistemas. Qual é o seu?</p></div>
          </div>
        </section>

        <section id="solucoes" aria-labelledby="ts">
          <div className="pauta">
            <div className="casa" aria-hidden="true">
              <picture>
                <source media="(max-width:900px)" srcSet="/site/sala-m.webp" />
                {/* sync: a sala aparece de uma vez ao sair do 3D; com async havia um quadro escuro */}
                <img className="fundo" src="/site/sala-g.webp" alt="" decoding="sync" />
              </picture>
            </div>
            <div className="cab"><h2 id="ts">Dez sistemas. Qual é o seu?</h2></div>
            <div className="feixe" aria-hidden="true" />
            <div className="astro">
              <div className="disco">
                <canvas id="roda" aria-hidden="true" />
                <canvas id="gravado" aria-hidden="true" />
                <div className="espelho" aria-hidden="true">
                  {sistemas.map((sistema) => (
                    <div key={sistema.nome} className="v">
                      {sistema.imagem === "blend"
                        ? <Image className="ic" src="/site/blend.webp" alt="" width={760} height={760} unoptimized />
                        : <Image src={`/site/vis-${sistema.imagem}.webp`} alt="" width={620} height={620} unoptimized />}
                    </div>
                  ))}
                </div>
                <canvas className="cristal moldura" aria-hidden="true" />
              </div>
              <div id="selos" role="group" aria-label="Escolha um sistema">
                {sistemas.map((sistema) => (
                  <button key={sistema.nome} type="button" aria-label={sistema.nome}>
                    <Image src={`/site/selo-${sistema.imagem}.webp`} alt="" width={200} height={200} unoptimized />
                    <span>{sistema.nome}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="lado">
              <ul id="fichas">
                {sistemas.map((sistema) => (
                  <li key={sistema.nome}>
                    <Image className={sistema.tipo} src={`/site/${sistema.imagem}.webp`} alt="" width={760} height={760} unoptimized />
                    <h3>{sistema.nome}</h3>
                    <p>{sistema.descricao}</p>
                    {sistema.url
                      ? <a className="bt" href={sistema.url} target="_blank" rel="noopener noreferrer">Entrar no {sistema.nome}</a>
                      : <b>Em breve</b>}
                  </li>
                ))}
              </ul>
              <p className="dica">Já usa um dos sistemas? Toque no selo dele.</p>
            </div>
          </div>
        </section>

        <section id="servicos">
          <h2 className="surge">Do problema à solução, em uma única direção.</h2>
          <ol>
            {passos.map((passo) => (
              <li key={passo.titulo} className="surge">
                <div className="quadro"><Image src={`/site/${passo.imagem}.webp`} alt={passo.alt} width={1280} height={800} unoptimized /></div>
                <h3>{passo.titulo}</h3>
                <p>{passo.texto}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="planos">
          <h2 className="surge">Comece pelo que sua operação precisa hoje.</h2>
          <div className="pl">
            {planos.map((plano) => (
              <a key={plano.nome} href="#orcamento"><h3>{plano.nome}</h3><p>{plano.texto}</p><span>Solicitar proposta</span></a>
            ))}
          </div>
        </section>

        <section id="sobre" aria-label="Quem somos">
          <Image data-fundo className="atras" src="/site/opera-m.webp" alt="" fill sizes="100vw" unoptimized />
          <p className="surge">Somos uma empresa de consultoria, infraestrutura e software. Unimos visão de negócio, equipamentos e automação para transformar complexidade em uma operação mais clara, segura e eficiente.</p>
        </section>

        <section id="orcamento">
          <Image data-fundo className="atras" src="/site/escritorio.webp" alt="" fill sizes="100vw" unoptimized />
          <Link className="convite" href="/contato">
            <span className="vitrine" aria-hidden="true">
              <canvas className="cristal grande" />
              <span className="peca"><Image src="/cracha-verso-v2.webp" alt="" width={629} height={975} unoptimized /></span>
            </span>
            <span className="abre">Abrir o cartão virtual <ArrowRight size={20} aria-hidden="true" /></span>
            <span className="nota">Da Terra às galáxias, até o nosso contato.</span>
          </Link>
          <div className="surge">
            <h2>Uma operação mais clara começa com uma boa conversa.</h2>
            <p>Conte o que sua empresa precisa. Nosso suporte reúne agentes digitais e pessoas, trabalhando juntos.</p>
            <p className="acoes">
              <a className="bt" href={orcamento} target="_blank" rel="noopener noreferrer">Falar no WhatsApp</a>
            </p>
            <p className="tel">{digitalContact.phoneDisplay} · <a href={`mailto:${digitalContact.email}?subject=Suporte Orquestra.cs`}>E-mail do suporte</a></p>
          </div>
        </section>
      </main>

      <footer>
        <span className="marca"><Marca /></span>
        <span>Um portal para sua operação</span>
        <Link href="/portal">Área do cliente</Link>
      </footer>
    </div>
  );
}
