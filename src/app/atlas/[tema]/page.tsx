import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageIntro, PageSheet } from "@/components/layout/page-intro";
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
    <PageSheet>
      <PageIntro
        title={theme.name}
        sky={style.sky}
        mascot={theme.mascot}
        crumbs={[{ href: "/explorar/", label: "Atlas" }, { label: theme.name }]}
      >
        <p className="mt-4 text-2xl font-semibold sm:text-3xl">{theme.question}</p>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-white/90">{theme.description}</p>
        <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-sm text-white/90">
          <style.icon className="size-4" aria-hidden />
          {list.length} {list.length === 1 ? "expedição neste domínio" : "expedições neste domínio"}
        </p>
      </PageIntro>

      <ul className={cn("mt-10 grid gap-6 px-2 sm:px-4", list.length > 1 ? "md:grid-cols-2 xl:grid-cols-3" : "max-w-xl")}>
        {list.map((e) => (
          <li key={e.slug}>
            <ExpeditionCard expedition={e} showTheme={false} />
          </li>
        ))}
      </ul>

      <nav aria-labelledby="outros" className="mt-24 px-3 sm:px-8">
        <h2 id="outros" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
          Outros domínios do atlas
        </h2>
        <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {others.map((t) => {
            const s = THEME_STYLE[t.slug];
            return (
              <li key={t.slug}>
                <Link href={`/atlas/${t.slug}/`} className={cn("domain-sky group flex h-full min-h-40 flex-col gap-2 rounded-[1.4rem] p-5 transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-1", s.sky)}>
                  <s.icon className="size-5 text-white/90" aria-hidden />
                  <span className="mt-auto font-display text-[1.9rem] leading-none font-extrabold font-condensed">{t.name}</span>
                  <span className="text-sm text-white/90">{t.question}</span>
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
    </PageSheet>
  );
}
