import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { ExpeditionCard } from "@/components/catalog/expedition-card";
import { THEME_STYLE } from "@/components/theme-styles";
import { JsonLd } from "@/components/json-ld";
import { expeditionHref, expeditionsByTheme } from "@/content/expeditions";
import { THEMES, getTheme } from "@/content/themes";
import { absoluteUrl, socialMeta } from "@/lib/site";
import { cn } from "@/lib/utils";

export const dynamicParams = false;

export function generateStaticParams() {
  return THEMES.map((t) => ({ tema: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/atlas/[tema]">): Promise<Metadata> {
  const { tema } = await params;
  const t = getTheme(tema);
  if (!t) return {};
  const list = expeditionsByTheme(t.slug).map((e) => e.title);
  return {
    title: `${t.name}: ${t.question.replace(/[.?]$/, "")}`,
    description: `${t.description} Expedições: ${list.join(", ")}.`,
    alternates: { canonical: `/atlas/${t.slug}/` },
    ...socialMeta({ title: `${t.name} · Gatlas`, description: t.description, path: `/atlas/${t.slug}/`, image: `/og/tema-${t.slug}.png` }),
  };
}

export default async function ThemePage({ params }: PageProps<"/atlas/[tema]">) {
  const { tema } = await params;
  const theme = getTheme(tema);
  if (!theme) notFound();
  const style = THEME_STYLE[theme.slug];
  const list = expeditionsByTheme(theme.slug);
  const others = THEMES.filter((t) => t.slug !== theme.slug);

  return (
    <div className="mx-auto max-w-[88rem] px-3 pt-6 sm:px-5">
      <nav aria-label="Trilha" className="px-1">
        <ol className="flex items-center gap-1 text-sm text-muted-foreground">
          <li>
            <Link href="/explorar/" className="hover:text-foreground hover:underline">
              Atlas
            </Link>
          </li>
          <ChevronRight className="size-3.5" aria-hidden />
          <li aria-current="page" className="text-foreground">
            {theme.name}
          </li>
        </ol>
      </nav>

      <header className={cn("relative mt-4 overflow-hidden rounded-[1.75rem] px-6 py-10 sm:px-10 sm:py-14", style.field)}>
        <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
          <div className="max-w-3xl">
            <h1 className="font-display text-[clamp(3rem,7vw,6rem)] leading-[0.92] font-semibold tracking-[-0.04em] font-condensed">{theme.name}</h1>
            <p className={cn("mt-3 text-2xl font-medium", style.text)}>{theme.question}</p>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-foreground/80">{theme.description}</p>
            <p className="mt-6 flex items-center gap-2 text-sm text-foreground/70">
              <style.icon className={cn("size-4", style.text)} aria-hidden />
              {list.length} {list.length === 1 ? "expedição neste domínio" : "expedições neste domínio"}
            </p>
          </div>
          <AtlasMascot variant={theme.mascot} className="size-32 sm:size-44" />
        </div>
      </header>

      <ul className={cn("mt-6 grid gap-4", list.length > 1 ? "md:grid-cols-2 xl:grid-cols-3" : "max-w-xl")}>
        {list.map((e) => (
          <li key={e.slug}>
            <ExpeditionCard expedition={e} showTheme={false} />
          </li>
        ))}
      </ul>

      <nav aria-labelledby="outros" className="mt-20 px-1">
        <h2 id="outros" className="font-display text-3xl font-semibold">
          Outros domínios do atlas
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {others.map((t) => {
            const s = THEME_STYLE[t.slug];
            return (
              <li key={t.slug}>
                <Link href={`/atlas/${t.slug}/`} className={cn("group flex h-full flex-col gap-2 rounded-2xl p-5 transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5", s.field)}>
                  <s.icon className={cn("size-5", s.text)} aria-hidden />
                  <span className="font-display text-xl font-semibold">{t.name}</span>
                  <span className="text-sm text-foreground/75">{t.question}</span>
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
            "@type": "CollectionPage",
            name: `${theme.name} · Gatlas`,
            description: theme.description,
            url: absoluteUrl(`/atlas/${theme.slug}/`),
            inLanguage: "pt-BR",
            hasPart: list.map((e) => ({ "@type": "WebApplication", name: e.title, url: absoluteUrl(expeditionHref(e)) })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Atlas", item: absoluteUrl("/explorar/") },
              { "@type": "ListItem", position: 2, name: theme.name, item: absoluteUrl(`/atlas/${theme.slug}/`) },
            ],
          },
        ]}
      />
    </div>
  );
}
