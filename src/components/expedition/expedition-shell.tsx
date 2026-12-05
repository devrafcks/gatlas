import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Breadcrumbs } from "@/components/layout/page-intro";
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
    <article className="sheet mt-2 px-2.5 pt-2.5 pb-16 sm:mt-3 sm:px-4 sm:pt-4 sm:pb-24">
      <header className={cn("domain-sky relative overflow-hidden rounded-[1.5rem] px-6 pt-7 pb-6 sm:rounded-[1.9rem] sm:px-12 sm:pt-9", style.sky)}>
        <Breadcrumbs
          onSky
          items={[
            { href: "/explorar/", label: "Atlas" },
            { href: `/atlas/${theme.slug}/`, label: theme.name },
            { label: `Expedição ${formatNumber(expedition.id)}` },
          ]}
        />
        <div className="mt-10 grid items-end gap-8 sm:mt-14 md:grid-cols-[1fr_auto]">
          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(3rem,7.4vw,6.2rem)] leading-[0.88] font-extrabold tracking-[-0.03em] font-condensed">
              {expedition.title}
            </h1>
            <p className="mt-4 text-xl font-semibold text-white sm:text-2xl">{expedition.tagline}</p>
            <p className="mt-3 max-w-2xl leading-relaxed text-white/90">{expedition.summary}</p>
          </div>
          <figure className="flex items-end gap-3 md:flex-col md:items-end">
            <AtlasMascot variant={expedition.mascot} outline className="size-28 shrink-0 sm:size-36" />
            <blockquote className="max-w-[16rem] rounded-2xl rounded-bl-sm bg-white px-4 py-3 text-sm leading-snug text-ink shadow-[0_8px_20px_-10px_rgb(0_0_0/0.5)] md:rounded-bl-2xl md:rounded-tr-sm">
              “{expedition.quote}”
            </blockquote>
          </figure>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-sm">
          <p className="flex flex-wrap items-center gap-2 text-white/90">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1">
              <style.icon className="size-4" aria-hidden /> {theme.name}
            </span>
            <span className="rounded-full bg-white/12 px-3 py-1">{FRESHNESS_LABEL[expedition.freshness]}</span>
            {expedition.status === "beta" && <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-ink">Recorte inicial</span>}
          </p>
          <ExpeditionActions slug={expedition.slug} />
        </div>
      </header>

      <section aria-label="Ferramenta" className="hatch mt-3 rounded-[1.5rem] bg-muted p-2.5 sm:rounded-[1.9rem] sm:p-4">
        {children}
      </section>

      <section aria-labelledby="metodo" className="mt-20 grid gap-12 px-3 sm:px-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <h2 id="metodo" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
            Método
          </h2>
          <div className="prose-atlas mt-4 text-foreground/85">
            {method?.method.map((p, i) => <p key={i}>{p}</p>)}
          </div>
          {method?.limits.length ? (
            <>
              <h3 className="mt-10 font-display text-2xl font-bold font-condensed">O que estes dados não dizem</h3>
              <ul className="mt-3 grid gap-2 text-foreground/80">
                {method.limits.map((l, i) => (
                  <li key={i} className="grid grid-cols-[1rem_1fr] gap-2 leading-relaxed">
                    <span className="mt-[0.55rem] size-2 rounded-full bg-gold" aria-hidden />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
        <div>
          <h2 className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">Fontes</h2>
          <ul className="mt-4 grid gap-3">
            {expedition.sources.map((s) => (
              <li key={s.name} className="brackets rounded-2xl border border-border bg-card p-4">
                <span className="bk bk-tl" aria-hidden />
                <span className="bk bk-tr" aria-hidden />
                <span className="bk bk-bl" aria-hidden />
                <span className="bk bk-br" aria-hidden />
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-start gap-1.5 font-semibold underline-offset-4 hover:underline">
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

      <nav aria-labelledby="proximas" className="mt-20 px-3 sm:px-8">
        <h2 id="proximas" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
          Próxima página do atlas
        </h2>
        <ul className="mt-6 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
          {[...related, next].filter((e, i, a) => a.findIndex((x) => x.slug === e.slug) === i && e.slug !== expedition.slug).slice(0, 4).map((e) => {
            const s = THEME_STYLE[e.theme];
            return (
              <li key={e.slug}>
                <Link href={expeditionHref(e)} className={cn("domain-sky group flex h-full min-h-44 flex-col rounded-[1.4rem] p-5 transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-1", s.sky)}>
                  <span className="font-mono text-xs text-white/90 tabular">
                    {formatNumber(e.id)} · {THEME_BY_SLUG[e.theme].name}
                  </span>
                  <span className="mt-3 font-display text-[1.9rem] leading-none font-extrabold font-condensed">{e.title}</span>
                  <span className="mt-2 text-sm text-white/90">{e.tagline}</span>
                  <span className="mt-auto grid size-9 place-items-center self-end rounded-full bg-white text-ink transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-45">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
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
