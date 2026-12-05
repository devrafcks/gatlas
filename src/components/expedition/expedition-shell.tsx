import Link from "next/link";
import { ArrowRight, ChevronRight, ExternalLink } from "lucide-react";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { THEME_STYLE } from "@/components/theme-styles";
import { JsonLd } from "@/components/json-ld";
import { EXPEDITIONS, EXPEDITION_BY_SLUG, FRESHNESS_LABEL, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEME_BY_SLUG } from "@/content/themes";
import { METHODS } from "@/content/methods";
import type { Expedition } from "@/content/types";
import { absoluteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";
import { ExpeditionActions } from "./expedition-actions";

export function ExpeditionShell({ expedition, children }: { expedition: Expedition; children: React.ReactNode }) {
  const theme = THEME_BY_SLUG[expedition.theme];
  const style = THEME_STYLE[expedition.theme];
  const method = METHODS[expedition.slug];
  const related = expedition.related.map((s) => EXPEDITION_BY_SLUG[s]).filter(Boolean);
  const next = EXPEDITIONS[(EXPEDITIONS.findIndex((e) => e.slug === expedition.slug) + 1) % EXPEDITIONS.length];
  const url = absoluteUrl(expeditionHref(expedition));

  return (
    <article className="mx-auto max-w-[88rem] px-3 pt-6 sm:px-5">
      <nav aria-label="Trilha" className="px-1">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <li>
            <Link href="/explorar/" className="hover:text-foreground hover:underline">
              Atlas
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li>
            <Link href={`/atlas/${theme.slug}/`} className="hover:text-foreground hover:underline">
              {theme.name}
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="text-foreground">
            Expedição {formatNumber(expedition.id)}
          </li>
        </ol>
      </nav>

      <header className={cn("relative mt-4 overflow-hidden rounded-[1.75rem] px-6 pt-8 pb-6 sm:px-10 sm:pt-10", style.field)}>
        <div className="grid items-end gap-6 md:grid-cols-[1fr_auto]">
          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.95] font-semibold tracking-[-0.035em] font-condensed">
              {expedition.title}
            </h1>
            <p className={cn("mt-3 text-xl font-medium sm:text-2xl", style.text)}>{expedition.tagline}</p>
            <p className="mt-4 max-w-2xl leading-relaxed text-foreground/80">{expedition.summary}</p>
          </div>
          <figure className="flex items-end gap-3 md:flex-col md:items-end">
            <AtlasMascot variant={expedition.mascot} className="size-28 shrink-0 sm:size-36" />
            <blockquote className="max-w-[16rem] rounded-2xl rounded-bl-sm bg-card px-4 py-3 text-sm leading-snug shadow-sm md:rounded-bl-2xl md:rounded-tr-sm">
              “{expedition.quote}”
            </blockquote>
          </figure>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-foreground/10 pt-4 text-sm">
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-foreground/75">
            <span className="flex items-center gap-1.5">
              <style.icon className={cn("size-4", style.text)} aria-hidden /> {theme.name}
            </span>
            <span>{FRESHNESS_LABEL[expedition.freshness]}</span>
            {expedition.status === "beta" && <span className="rounded-full bg-card px-2 py-0.5 text-xs font-medium">Recorte inicial</span>}
          </p>
          <ExpeditionActions slug={expedition.slug} />
        </div>
      </header>

      <section aria-label="Ferramenta" className="mt-6">
        {children}
      </section>

      <section aria-labelledby="metodo" className="mt-16 grid gap-10 px-1 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 id="metodo" className="font-display text-3xl font-semibold">
            Método
          </h2>
          <div className="prose-atlas mt-4 text-foreground/85">
            {method?.method.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {method?.limits.length ? (
            <>
              <h3 className="mt-8 font-display text-xl font-semibold">O que estes dados não dizem</h3>
              <ul className="mt-3 grid gap-2 text-foreground/80">
                {method.limits.map((l, i) => (
                  <li key={i} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed">
                    <span className="mt-[0.6rem] size-1.5 rounded-full bg-gold" aria-hidden />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <div>
          <h2 className="font-display text-3xl font-semibold">Fontes</h2>
          <ul className="mt-4 grid gap-3">
            {expedition.sources.map((s) => (
              <li key={s.name} className="rounded-2xl border border-border bg-card p-4">
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1.5 font-medium underline-offset-4 hover:underline">
                  {s.name}
                  <ExternalLink className="mt-1 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
                <p className="mt-1 text-sm text-muted-foreground">Licença: {s.license}</p>
                {s.note && <p className="mt-1 text-sm text-muted-foreground">{s.note}</p>}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm text-muted-foreground">
            As consultas saem do seu navegador direto para essas fontes. Veja <Link href="/privacidade/" className="underline">privacidade</Link>.
          </p>
        </div>
      </section>

      <nav aria-labelledby="proximas" className="mt-16 px-1">
        <h2 id="proximas" className="font-display text-3xl font-semibold">
          Próxima página do atlas
        </h2>
        <ul className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {[...related, next].filter((e, i, a) => a.findIndex((x) => x.slug === e.slug) === i && e.slug !== expedition.slug).slice(0, 4).map((e) => {
            const s = THEME_STYLE[e.theme];
            return (
              <li key={e.slug}>
                <Link href={expeditionHref(e)} className={cn("group flex h-full flex-col rounded-2xl p-5 transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5", s.field)}>
                  <span className="font-mono text-xs text-foreground/60 tabular">
                    {formatNumber(e.id)} · {THEME_BY_SLUG[e.theme].name}
                  </span>
                  <span className="mt-2 font-display text-xl font-semibold">{e.title}</span>
                  <span className="mt-1 text-sm text-foreground/75">{e.tagline}</span>
                  <ArrowRight className="mt-auto size-4 pt-1 text-foreground/50 transition-transform group-hover:translate-x-1" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Atlas", item: absoluteUrl("/explorar/") },
              { "@type": "ListItem", position: 2, name: theme.name, item: absoluteUrl(`/atlas/${theme.slug}/`) },
              { "@type": "ListItem", position: 3, name: expedition.title, item: url },
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${expedition.title} · Gatlas`,
            url,
            description: expedition.summary,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any",
            inLanguage: "pt-BR",
            isAccessibleForFree: true,
            offers: { "@type": "Offer", price: "0", priceCurrency: "BRL" },
            keywords: expedition.keywords.join(", "),
            isBasedOn: expedition.sources.map((s) => ({ "@type": "Dataset", name: s.name, url: s.url, license: s.license })),
          },
        ]}
      />
    </article>
  );
}
