import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { HeroGlobe } from "@/components/home/hero-globe";
import { FeaturedCard, SurpriseButton } from "@/components/home/hero-interactive";
import { MomentDiscovery } from "@/components/home/moment-discovery";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { EXPEDITIONS, EXPEDITION_BY_SLUG, FEATURED, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEMES } from "@/content/themes";
import { THEME_STYLE } from "@/components/theme-styles";
import { JsonLd } from "@/components/json-ld";
import { SITE, absoluteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { ThemeSlug } from "@/content/types";

const MOSAIC: Record<ThemeSlug, string> = {
  planeta: "lg:col-span-7",
  universo: "lg:col-span-5",
  humanidade: "lg:col-span-4",
  historia: "lg:col-span-4",
  natureza: "lg:col-span-4",
};
const ORDER: ThemeSlug[] = ["planeta", "universo", "humanidade", "historia", "natureza"];

const PROVIDERS = [
  "Astronomy Engine",
  "Open-Meteo",
  "GBIF",
  "Wikimedia Commons",
  "Wikipédia",
  "Radio Browser",
  "USGS",
  "IBGE",
  "Internet Archive",
  "Banco Mundial",
  "NASA GIBS",
  "NASA EONET",
  "CelesTrak",
  "Natural Earth",
  "d3-celestial",
];

export default function HomePage() {
  const featured = FEATURED.map((s) => EXPEDITION_BY_SLUG[s]);
  return (
    <>
      <section aria-labelledby="hero-title" className="px-3 pt-3 sm:px-5">
        <div className="relative mx-auto max-w-[88rem] overflow-hidden rounded-[2rem] bg-plate text-plate-foreground">
          <div className="hairline-grid pointer-events-none absolute inset-0 opacity-30" aria-hidden />
          <div className="relative grid items-center gap-8 px-6 pt-10 pb-6 sm:px-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-8 lg:pt-12 xl:min-h-[min(86vh,52rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,34rem)_17rem] xl:gap-6 xl:px-14">
            <div className="max-w-xl animate-[page-turn-in_0.9s_var(--ease-out-expo)_both]">
              <h1 id="hero-title" className="font-display text-[clamp(2.6rem,5.6vw,5.1rem)] leading-[0.98] font-medium tracking-[-0.035em] font-condensed">
                O mundo é maior do que a nossa curiosidade consegue alcançar.
              </h1>
              <p className="mt-6 max-w-md text-base leading-relaxed text-plate-muted sm:text-lg">
                Viaje pelo tempo, pela Terra e pelo universo com Gatlas. Cada descoberta abre uma nova página do atlas.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/explorar/"
                  className="inline-flex h-12 items-center gap-2 rounded-full bg-paper px-6 text-[0.95rem] font-medium text-ink shadow-[0_8px_24px_-10px_rgb(0_0_0/0.6)] transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5"
                >
                  Começar uma expedição <ArrowRight className="size-4" aria-hidden />
                </Link>
                <SurpriseButton className="inline-flex h-12 items-center gap-2 rounded-full border border-plate-foreground/30 px-6 text-[0.95rem] font-medium text-plate-foreground transition-colors hover:border-plate-foreground/70 hover:bg-plate-foreground/5" />
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[34rem]">
              <HeroGlobe />
              <AtlasMascot
                variant="cartografo"
                outline
                label="Gatlas, o gato cartógrafo, sentado sobre o globo"
                className="absolute top-[1%] right-[6%] w-[24%] drop-shadow-[0_10px_18px_rgb(0_0_0/0.35)]"
              />
            </div>

            <div className="flex snap-x gap-3 overflow-x-auto pb-2 lg:col-span-2 lg:grid lg:grid-cols-3 lg:overflow-visible lg:pb-0 xl:col-span-1 xl:grid-cols-1" aria-label="Expedições em destaque">
              {featured.map((e) => (
                <div key={e.slug} className="w-[17rem] shrink-0 snap-start lg:w-auto">
                  <FeaturedCard expedition={e} />
                </div>
              ))}
            </div>
          </div>
          <div className="relative mx-4 mb-4 flex flex-col gap-2 rounded-2xl bg-white-paper px-5 py-3.5 text-ink sm:mx-6 sm:mb-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium tracking-[0.04em] uppercase">{SITE.signature}</p>
            <Link href="/explorar/" className="inline-flex items-center gap-1.5 text-sm font-medium tracking-[0.04em] uppercase underline-offset-4 hover:underline">
              Explorar o atlas <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="dominios" className="mx-auto mt-24 max-w-[88rem] px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <h2 id="dominios" className="max-w-2xl font-display text-[clamp(2rem,4vw,3.4rem)] leading-[1.02] font-medium">
            Cinco domínios, quinze expedições, nenhuma resposta sem fonte.
          </h2>
          <p className="max-w-sm text-muted-foreground">
            Cada página do atlas é uma ferramenta: você pergunta, a fonte responde e Gatlas explica o que os dados mostram e o que
            eles não podem afirmar.
          </p>
        </div>
        <div className="mt-10 grid gap-3 lg:grid-cols-12">
          {ORDER.map((slug) => {
            const t = THEMES.find((x) => x.slug === slug)!;
            const style = THEME_STYLE[slug];
            const items = EXPEDITIONS.filter((e) => e.theme === slug);
            return (
              <article key={slug} className={cn("relative flex flex-col overflow-hidden rounded-3xl p-6 sm:p-8", style.field, MOSAIC[slug])}>
                <div className="flex items-start justify-between gap-6">
                  <div>
                    <h3 className="font-display text-[1.75rem] leading-tight font-medium">
                      <Link href={`/atlas/${slug}/`} className="underline-offset-4 hover:underline">
                        {t.name}
                      </Link>
                    </h3>
                    <p className={cn("mt-1 text-lg font-medium", style.text)}>{t.question}</p>
                  </div>
                  <AtlasMascot variant={t.mascot} className="-mt-2 -mr-2 size-24 shrink-0 sm:size-28" />
                </div>
                <ul className="mt-6 grid gap-px">
                  {items.map((e) => (
                    <li key={e.slug}>
                      <Link
                        href={expeditionHref(e)}
                        className="group grid grid-cols-[2.25rem_1fr_auto] items-baseline gap-2 border-t border-foreground/10 py-3 outline-offset-2"
                      >
                        <span className="font-mono text-xs text-foreground/60 tabular">{formatNumber(e.id)}</span>
                        <span>
                          <span className="font-medium group-hover:underline">{e.title}</span>
                          <span className="block text-sm text-foreground/70 sm:inline sm:before:content-['_—_']">{e.tagline}</span>
                        </span>
                        <ArrowUpRight className="size-4 text-foreground/40 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" aria-hidden />
                      </Link>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="agora" className="mx-auto mt-24 max-w-[88rem] px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <h2 id="agora" className="max-w-xl font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.05] font-medium">
            Uma página escrita agora mesmo.
          </h2>
          <p className="max-w-sm text-muted-foreground">
            Calculada no seu navegador para este minuto. Volte daqui a uma hora e o atlas terá mudado.
          </p>
        </div>
        <MomentDiscovery />
      </section>

      <section aria-labelledby="fontes" className="mx-auto mt-24 grid max-w-[88rem] gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
        <div>
          <h2 id="fontes" className="font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[1.05] font-medium">
            Como Gatlas sabe o que sabe.
          </h2>
          <div className="mt-5 space-y-4 text-muted-foreground">
            <p>
              Gatlas não inventa dados. Cada expedição consulta uma fonte aberta direto do seu navegador ou faz o cálculo
              localmente, e mostra o provedor, a licença, a data da consulta e as limitações.
            </p>
            <p>Sem dado não é zero. Sem registro não é ausência do fenômeno. Quando a fonte falha, o atlas diz.</p>
          </div>
          <Link href="/fontes/" className="mt-6 inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline">
            Ver todas as fontes e licenças <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <ul className="columns-2 gap-x-8 border-t border-border sm:columns-3" aria-label="Fontes de dados usadas">
          {PROVIDERS.map((p, i) => (
            <li key={p} className="flex break-inside-avoid items-baseline gap-3 border-b border-border py-3">
              <span className="font-mono text-xs text-muted-foreground tabular">{formatNumber(i + 1)}</span>
              <span className="font-display text-lg">{p}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="gatelite" className="mx-auto mt-24 max-w-[88rem] px-4 sm:px-6">
        <div className="grid items-center gap-8 overflow-hidden rounded-3xl bg-universo-field p-6 sm:p-10 md:grid-cols-[auto_1fr_auto]">
          <AtlasMascot variant="astronomo" className="size-32 sm:size-40" />
          <div>
            <h2 id="gatelite" className="font-display text-[clamp(1.7rem,3vw,2.5rem)] leading-tight font-medium">
              Antes de cartografar o mundo inteiro, Gatlas começou observando o céu.
            </h2>
            <p className="mt-3 max-w-xl text-foreground/75">
              O Gatélite é o observatório original do projeto: satélites calculados a partir de elementos orbitais, a Terra vista
              do espaço em duas datas e eventos naturais em curso.
            </p>
          </div>
          <Link
            href="/atlas/universo/gatelite/"
            className="inline-flex h-12 w-fit items-center gap-2 rounded-full bg-universo px-6 font-medium text-white-paper transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5 dark:text-night"
          >
            Abrir o Gatélite <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </section>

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
    </>
  );
}
