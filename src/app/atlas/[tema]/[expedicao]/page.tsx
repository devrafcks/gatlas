import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense, createElement } from "react";
import { EXPEDITIONS, expeditionHref, getExpedition } from "@/content/expeditions";
import { THEME_BY_SLUG } from "@/content/themes";
import { ExpeditionShell } from "@/components/expedition/expedition-shell";
import { TOOLS } from "@/features/registry";
import { socialMeta } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return EXPEDITIONS.map((e) => ({ tema: e.theme, expedicao: e.slug }));
}

export async function generateMetadata({ params }: PageProps<"/atlas/[tema]/[expedicao]">): Promise<Metadata> {
  const { tema, expedicao } = await params;
  const e = getExpedition(tema, expedicao);
  if (!e) return {};
  const theme = THEME_BY_SLUG[e.theme];
  const title = `${e.title}: ${e.tagline.replace(/[.?]$/, "")}`;
  return {
    title,
    description: e.summary,
    keywords: [...e.keywords, theme.name, "Gatlas"],
    alternates: { canonical: expeditionHref(e) },
    ...socialMeta({ title: `${e.title} · Gatlas`, description: e.summary, path: expeditionHref(e), image: `/og/${e.slug}.png` }),
  };
}

export default async function ExpeditionPage({ params }: PageProps<"/atlas/[tema]/[expedicao]">) {
  const { tema, expedicao } = await params;
  const e = getExpedition(tema, expedicao);
  const Tool = e && TOOLS[e.slug];
  if (!e || !Tool) notFound();
  return (
    <ExpeditionShell expedition={e}>
      <Suspense fallback={<div className="min-h-[24rem] animate-pulse rounded-3xl bg-muted/50" aria-hidden />}>
        {createElement(Tool)}
      </Suspense>
    </ExpeditionShell>
  );
}
