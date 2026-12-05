import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HeroGlobe } from "@/components/home/hero-globe";
import { SurpriseButton } from "@/components/home/hero-interactive";
import { DailyDiscovery } from "@/components/home/daily-discovery";
import { MomentDiscovery } from "@/components/home/moment-discovery";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import InkOrbitFeatures from "@/components/ui/ink-orbit-features";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { EXPEDITIONS, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEMES } from "@/content/themes";
import { THEME_STYLE } from "@/components/theme-styles";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { ThemeSlug } from "@/content/types";

const ORDER: ThemeSlug[] = ["planeta", "universo", "humanidade", "historia", "natureza"];
const SPAN: Record<ThemeSlug, string> = {
  planeta: "lg:col-span-3",
  universo: "lg:col-span-3",
  humanidade: "lg:col-span-2",
  historia: "lg:col-span-2",
  natureza: "lg:col-span-2",
};

/** Distinct open data sources across the atlas (Gatlas' own curated cuts excluded). */
const OPEN_SOURCES = new Set(EXPEDITIONS.flatMap((e) => e.sources.map((s) => s.name)).filter((n) => !n.includes("Gatlas"))).size;

const FIGURES = [
  { value: String(EXPEDITIONS.length), label: "Expedições" },
  { value: String(THEMES.length), label: "Domínios" },
  { value: String(OPEN_SOURCES), label: "Fontes de dados abertas" },
  { value: "0", label: "Contas para criar" },
];

const FAQ = [
  {
    q: "Preciso criar uma conta?",
    a: "Não. O Gatlas não tem cadastro, login nem anúncio. O diário e os favoritos ficam só no seu navegador.",
  },
  {
    q: "Os dados são reais?",
    a: "Sim. Cada expedição consulta uma fonte aberta na hora ou faz o cálculo no seu aparelho, e mostra o provedor, a licença e a data da consulta. Nada é inventado.",
  },
  {
    q: "De onde vêm as informações?",
    a: "De fontes públicas como USGS, NASA, IBGE, GBIF, Open-Meteo, Wikimedia, Internet Archive e Banco Mundial, além de bibliotecas de cálculo astronômico. A lista completa, com licenças, está na página de fontes.",
  },
  {
    q: "O que fica salvo no meu aparelho?",
    a: "Só o que você pedir: páginas do diário, favoritos e, se ativar, o histórico de rádio. Tudo em localStorage, exportável em JSON. A localização é arredondada para cerca de 1 km e nunca é salva.",
  },
  {
    q: "E quando uma fonte sai do ar?",
    a: "A expedição avisa e diz o que fazer. Sem dado não é zero, e sem registro não é ausência do fenômeno: o atlas não preenche lacunas.",
  },
  {
    q: "Funciona no celular?",
    a: "Sim. O site foi feito primeiro para telas pequenas, funciona com teclado e leitor de tela, e cada mapa ou gráfico tem uma tabela equivalente.",
  },
  {
    q: "Quem é o Gatlas?",
    a: "O gato cartógrafo que guia o atlas. Ele não é um chatbot: fala por frases fixas e reage ao resultado de cada expedição.",
  },
  {
    q: "Posso usar o código?",
    a: "Pode. O código é aberto sob licença MIT. Os dados continuam pertencendo às fontes citadas em cada expedição.",
  },
];

export default function HomePage() {
  return (
    <>
      <section
        aria-labelledby="hero-title"
        className="sky on-sky relative -mt-16 overflow-hidden pt-28 text-white sm:-mt-[4.25rem] sm:pt-36"
      >
        <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-5 text-center">
          <h1
            id="hero-title"
            className="text-sky-shadow max-w-[21ch] animate-[rise-in_0.9s_var(--ease-out-expo)_both] font-display text-[clamp(2.9rem,6.6vw,5.6rem)] leading-[0.9] font-extrabold tracking-[-0.03em] font-condensed"
          >
            O mundo é maior do que a nossa curiosidade consegue alcançar.
          </h1>
          <p className="mt-6 max-w-xl animate-[rise-in_0.9s_0.08s_var(--ease-out-expo)_both] text-base leading-relaxed text-white/90 sm:text-lg">
            Viaje pelo tempo, pela Terra e pelo universo com Gatlas. Cada descoberta usa dados abertos e abre uma nova página do
            atlas.
          </p>
          <div className="mt-8 flex animate-[rise-in_0.9s_0.16s_var(--ease-out-expo)_both] flex-wrap items-center justify-center gap-3">
            <Link href="/explorar/" className="btn-sun">
              Começar uma expedição
              <span className="btn-sun-dot">
                <ArrowRight className="size-4" aria-hidden />
              </span>
            </Link>
            <SurpriseButton className="btn-pill" />
          </div>
          <div className="mt-7 flex animate-[rise-in_0.9s_0.24s_var(--ease-out-expo)_both] items-center gap-3 rounded-full bg-[#071763]/60 py-1.5 pr-4 pl-1.5 text-left ring-1 ring-white/20 backdrop-blur-sm">
            <span className="flex -space-x-2" aria-hidden>
              {THEMES.map((t) => {
                const style = THEME_STYLE[t.slug];
                return (
                  <span key={t.slug} className={cn("domain-sky grid size-8 place-items-center rounded-full ring-2 ring-white", style.sky)}>
                    <style.icon className="size-3.5" />
                  </span>
                );
              })}
            </span>
            <span className="text-[0.8rem] leading-tight">
              <span className="block font-semibold">Dados de NASA, USGS, IBGE, GBIF e mais</span>
              <Link href="/fontes/" className="text-white underline underline-offset-2">
                Ver todas as fontes
              </Link>
            </span>
          </div>
        </div>

        <div className="relative mx-auto mt-24 h-[clamp(26rem,44vw,36rem)] max-w-[90rem] sm:mt-28">
          <div className="absolute top-0 left-1/2 w-[max(46rem,118%)] -translate-x-1/2 motion-safe:animate-[globe-rise_1.6s_var(--ease-out-expo)_both] lg:w-[min(84rem,104%)]">
            <AtlasMascot
              variant="cartografo"
              outline
              label="Gatlas, o gato cartógrafo, sentado no alto do globo"
              className="absolute top-[0.6%] left-1/2 z-10 w-[9%] -translate-x-1/2 -translate-y-[86%] drop-shadow-[0_12px_20px_rgb(5_12_42/0.35)]"
            />
            <HeroGlobe />
          </div>
          <div aria-hidden className="pointer-events-none absolute bottom-0 left-1/2 h-full w-screen -translate-x-1/2 bg-[linear-gradient(to_top,rgb(4_10_40/0.92),rgb(4_10_40/0.9)_55%,transparent_85%)] sm:h-2/3 sm:bg-[linear-gradient(to_top,rgb(4_10_40/0.82),rgb(4_10_40/0.35)_55%,transparent)]" />
          <dl className="absolute inset-x-0 bottom-16 z-10 mx-auto grid max-w-5xl grid-cols-2 gap-y-6 px-6 sm:bottom-20 sm:grid-cols-4">
            {FIGURES.map((f) => (
              <div key={f.label} className="pointer-events-none text-center">
                <dt className="sr-only">{f.label}</dt>
                <dd className="font-display text-[clamp(2.8rem,6vw,4.6rem)] leading-none font-figure tabular">{f.value}</dd>
                <dd aria-hidden className="mt-2 text-[0.7rem] font-semibold tracking-[0.12em] text-white/90 uppercase">
                  {f.label}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <div className="sheet relative z-20 -mt-10 pt-16 pb-6 sm:pt-24">
        <section aria-labelledby="descoberta" className="mx-auto max-w-[84rem] px-3 sm:px-6">
          <DailyDiscovery />
        </section>

        <section aria-labelledby="dominios" className="mx-auto mt-24 max-w-[84rem] px-4 sm:mt-32 sm:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <h2 id="dominios" className="font-display text-[clamp(2.4rem,5.4vw,4.5rem)] leading-[0.92] font-extrabold tracking-[-0.025em] font-condensed">
              Cinco domínios, quinze expedições, nenhuma resposta sem fonte.
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Cada página do atlas é uma ferramenta: você pergunta, a fonte responde e Gatlas explica o que os dados mostram e o
              que eles não podem afirmar.
            </p>
          </div>

          <div className="mt-14 grid gap-5 lg:grid-cols-6">
            {ORDER.map((slug) => {
              const t = THEMES.find((x) => x.slug === slug)!;
              const style = THEME_STYLE[slug];
              const items = EXPEDITIONS.filter((e) => e.theme === slug);
              return (
                <article key={slug} className={cn("brackets flex flex-col", SPAN[slug])}>
                  <span className="bk bk-tl" aria-hidden />
                  <span className="bk bk-tr" aria-hidden />
                  <span className="bk bk-bl" aria-hidden />
                  <span className="bk bk-br" aria-hidden />
                  <div className="flex flex-1 flex-col overflow-hidden rounded-[1.5rem] border border-border bg-card">
                    <div className={cn("domain-sky relative flex items-end justify-between gap-4 overflow-hidden px-6 pt-7 pb-6", style.sky)}>
                      <div>
                        <h3 className="font-display text-[2.1rem] leading-none font-extrabold font-condensed">
                          <Link href={`/atlas/${slug}/`} className="after:absolute after:inset-0 hover:underline">
                            {t.name}
                          </Link>
                        </h3>
                        <p className="mt-2 max-w-[24ch] text-[1.02rem] leading-snug font-medium text-white/90">{t.question}</p>
                      </div>
                      <AtlasMascot variant={t.mascot} outline className="-mr-2 -mb-6 size-28 shrink-0 sm:size-32" />
                    </div>
                    <ul className="grid flex-1 content-start px-3 py-2">
                      {items.map((e, i) => (
                        <li key={e.slug}>
                          <Link
                            href={expeditionHref(e)}
                            className={cn(
                              "group grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-2 rounded-xl px-3 py-3 transition-colors hover:bg-muted",
                              i > 0 && "border-t border-border",
                            )}
                          >
                            <span className="font-mono text-xs text-muted-foreground tabular">{formatNumber(e.id)}</span>
                            <span>
                              <span className="font-semibold">{e.title}</span>
                              <span className="block text-sm leading-snug text-muted-foreground">{e.tagline}</span>
                            </span>
                            <ArrowUpRight
                              className="size-4 text-muted-foreground transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
                              aria-hidden
                            />
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section aria-label="Como o atlas funciona" className="mx-auto mt-24 max-w-[84rem] px-2 sm:mt-32 sm:px-6">
          <InkOrbitFeatures />
        </section>

        <section aria-labelledby="agora" className="mx-auto mt-24 max-w-[84rem] px-4 sm:mt-32 sm:px-8">
          <div className="mb-10 grid gap-4 md:grid-cols-[1.2fr_1fr] md:items-end">
            <h2 id="agora" className="font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.92] font-extrabold tracking-[-0.025em] font-condensed">
              Uma página escrita agora mesmo.
            </h2>
            <p className="max-w-md text-lg leading-relaxed text-muted-foreground md:justify-self-end">
              Calculada no seu navegador para este minuto. Volte daqui a uma hora e o atlas terá mudado.
            </p>
          </div>
          <MomentDiscovery />
        </section>

        <section aria-labelledby="perguntas" className="mx-auto mt-24 max-w-[84rem] px-4 sm:mt-32 sm:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 id="perguntas" className="font-display text-[clamp(2.2rem,4.6vw,3.8rem)] leading-[0.92] font-extrabold tracking-[-0.025em] font-condensed">
              Tudo o que você quer saber antes de partir.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">Respostas curtas sobre dados, privacidade e o próprio Gatlas.</p>
          </div>
          <div className="mt-12 grid gap-x-6 md:grid-cols-2">
            {[FAQ.slice(0, 4), FAQ.slice(4)].map((col, c) => (
              <Accordion key={c} className="border-t border-border">
                {col.map((f) => (
                  <AccordionItem key={f.q} value={f.q} className="border-border">
                    <AccordionTrigger className="py-5 text-left text-[1.05rem] font-semibold hover:no-underline">{f.q}</AccordionTrigger>
                    <AccordionContent className="pb-5 text-[0.98rem] leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            ))}
          </div>
        </section>

        <section aria-labelledby="origem" className="mx-auto mt-24 max-w-[84rem] px-3 sm:mt-32 sm:px-6">
          <div className="sky-deep relative grid items-center gap-8 overflow-hidden rounded-[1.75rem] px-6 py-10 text-white sm:px-12 sm:py-14 md:grid-cols-[1fr_auto]">
            <div className="relative z-10 max-w-2xl">
              <h2 id="origem" className="font-display text-[clamp(2.1rem,4.2vw,3.5rem)] leading-[0.92] font-extrabold tracking-[-0.025em] font-condensed">
                Antes de cartografar o mundo inteiro, Gatlas começou observando o céu.
              </h2>
              <p className="mt-4 max-w-xl leading-relaxed text-white/85">
                O Gatélite foi o observatório onde o projeto nasceu e hoje segue como marca própria. A expedição Órbita traz um pedaço dele
                para o atlas: satélites calculados a partir de elementos orbitais, a Terra vista do espaço em duas datas e eventos naturais em
                curso.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href="/atlas/universo/orbita/" className="btn-sun">
                  Abrir a Órbita
                  <span className="btn-sun-dot">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </Link>
                <a href={SITE.gatelite.url} target="_blank" rel="noopener noreferrer" className="btn-pill on-sky">
                  Conhecer o Gatélite
                  <ArrowUpRight className="size-4" aria-hidden />
                </a>
              </div>
            </div>
            <AtlasMascot variant="astronomo" outline className="relative z-10 mx-auto size-44 sm:size-56" />
          </div>
        </section>
      </div>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: "Expedições do Gatlas",
          numberOfItems: EXPEDITIONS.length,
          itemListElement: EXPEDITIONS.map((e, i) => ({
            "@type": "ListItem",
            position: i + 1,
            url: absoluteUrl(expeditionHref(e)),
            name: e.title,
          })),
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </>
  );
}
