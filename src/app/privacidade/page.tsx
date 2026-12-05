import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro, PageSheet } from "@/components/layout/page-intro";
import { socialMeta } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacidade",
  description: "O Gatlas não tem contas, servidor de dados nem rastreamento. Veja o que fica no seu navegador e o que é enviado às fontes públicas.",
  alternates: { canonical: "/privacidade/" },
  ...socialMeta({ title: "Privacidade · Gatlas", description: "Sem contas, sem rastreamento. O que fica no seu navegador e o que vai para as fontes.", path: "/privacidade/" }),
};

const SECTIONS: { title: string; body: React.ReactNode }[] = [
  {
    title: "O que o Gatlas não faz",
    body: (
      <>
        <p>Não há contas, login, banco de dados, cookies de rastreamento, anúncios nem ferramentas de analytics de terceiros.</p>
        <p>O site é um conjunto de páginas estáticas. Não existe um servidor do Gatlas recebendo o que você digita.</p>
      </>
    ),
  },
  {
    title: "O que fica no seu navegador",
    body: (
      <>
        <p>
          O <Link href="/diario/">diário</Link> guarda expedições visitadas, favoritas e descobertas salvas no armazenamento local do navegador
          (localStorage). Você pode exportar, importar ou apagar tudo a qualquer momento.
        </p>
        <p>O histórico de rádios da expedição Frequência só é gravado se você ligar essa opção.</p>
      </>
    ),
  },
  {
    title: "O que vai para as fontes públicas",
    body: (
      <>
        <p>
          Para responder, as expedições consultam provedores abertos diretamente do seu navegador. Eles recebem apenas o necessário para a
          pergunta: coordenadas de um lugar, uma data, um nome ou um endereço de site. Como em qualquer acesso à web, também recebem seu
          endereço IP. Cada provedor tem sua própria política, listada em <Link href="/fontes/">fontes</Link>.
        </p>
        <p>Algumas expedições exibem imagens, quadros ou áudio servidos pelos próprios acervos (Wikimedia Commons, Internet Archive, NASA, emissoras de rádio).</p>
      </>
    ),
  },
  {
    title: "Painel de acessibilidade",
    body: (
      <p>
        O botão de acessibilidade (SeeB) amplia texto, aumenta contraste, lê em voz alta e simula daltonismo. Ele é carregado de
        seeb-widget.pages.dev, busca a fonte Atkinson Hyperlegible no Google Fonts e guarda suas escolhas apenas no localStorage. Não
        coleta dados nem faz rastreamento.
      </p>
    ),
  },
  {
    title: "Localização",
    body: (
      <p>
        O botão de usar sua localização só funciona se você permitir no navegador. As coordenadas são arredondadas para cerca de 1 km antes
        de qualquer uso e nunca são armazenadas.
      </p>
    ),
  },
  {
    title: "Compartilhar",
    body: (
      <p>
        Links compartilháveis reproduzem um resultado pelos parâmetros na URL. Parâmetros pessoais, como data de nascimento ou coordenadas
        exatas, ficam de fora por padrão e só entram se você marcar essa opção. Os cartões de imagem são gerados no seu navegador.
      </p>
    ),
  },
  {
    title: "Hospedagem",
    body: (
      <p>
        O site é servido como arquivos estáticos pela Vercel, que pode registrar dados técnicos de acesso, como IP e horário, para operar o
        serviço. O código é aberto em{" "}
        <a href="https://github.com/devrafcks/gatlas" target="_blank" rel="noopener noreferrer">
          github.com/devrafcks/gatlas
        </a>
        .
      </p>
    ),
  },
];

export default function PrivacidadePage() {
  return (
    <PageSheet>
      <PageIntro title="Privacidade, sem letras miúdas." lead="Curiosidade não deveria custar seus dados. Isto é tudo o que acontece com o que você faz no Gatlas." mascot="cartografo" />
      <div className="mx-auto mt-14 grid max-w-[84rem] gap-x-16 gap-y-10 px-3 sm:px-8 md:grid-cols-2">
        {SECTIONS.map((s) => (
          <section key={s.title} className="border-t border-hairline pt-5">
            <h2 className="font-display text-3xl leading-none font-bold font-condensed">{s.title}</h2>
            <div className="prose-atlas mt-3 text-foreground/85">{s.body}</div>
          </section>
        ))}
      </div>
      <p className="mx-auto mt-12 max-w-[84rem] px-3 sm:px-8 text-sm text-muted-foreground">Última revisão: dezembro de 2026.</p>
    </PageSheet>
  );
}
