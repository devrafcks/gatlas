"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookmarkCheck, BookmarkPlus } from "lucide-react";
import { toast } from "sonner";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { THEME_STYLE } from "@/components/theme-styles";
import { discoveryFor } from "@/content/discoveries";
import { EXPEDITION_BY_SLUG, expeditionHref } from "@/content/expeditions";
import { formatDateLong } from "@/lib/dates";
import { diary } from "@/lib/diary";
import { cn } from "@/lib/utils";

/**
 * "A descoberta de hoje": one curated fact chosen by the date in Brasília, so
 * every visitor sees the same one and it changes at midnight. Rendered in the
 * browser because the static export would otherwise freeze the build date.
 */
export function DailyDiscovery() {
  const [now, setNow] = useState<Date | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    // Cheap check so a page left open past midnight turns the page.
    const iv = window.setInterval(() => setNow(new Date()), 60000);
    return () => {
      window.clearTimeout(id);
      window.clearInterval(iv);
    };
  }, []);

  if (!now) {
    return <div className="min-h-[26rem] animate-pulse rounded-[1.75rem] bg-muted sm:min-h-[22rem]" aria-hidden />;
  }

  const { day, discovery: d } = discoveryFor(now);
  const expedition = EXPEDITION_BY_SLUG[d.expedition];
  const style = expedition && THEME_STYLE[expedition.theme];
  const saved = savedId === `${day}:${d.id}`;

  const save = () => {
    diary.saveDiscovery({
      expedition: d.expedition,
      title: d.title,
      detail: `${d.detail} Fonte: ${d.source.name}.`,
      href: expedition ? expeditionHref(expedition) : undefined,
    });
    setSavedId(`${day}:${d.id}`);
    toast.success("Descoberta salva no seu diário local.");
  };

  return (
    <article
      className={cn(
        "domain-sky relative grid gap-8 overflow-hidden rounded-[1.75rem] px-6 py-9 text-white sm:px-12 sm:py-12 md:grid-cols-[1fr_auto] md:items-end",
        style?.sky,
      )}
    >
      <div className="relative z-10 max-w-3xl">
        <h2 id="descoberta" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm font-semibold">
          <span className="rounded-full bg-white/15 px-3 py-1 tracking-[0.04em] uppercase">A descoberta de hoje</span>
          <span className="text-white/90">
            <time dateTime={day}>{formatDateLong(day)}</time>
            {expedition && ` · ${expedition.title}`}
          </span>
        </h2>
        <p className="mt-6 font-display text-[clamp(2.1rem,4.6vw,3.9rem)] leading-[0.95] font-extrabold tracking-[-0.02em] text-balance font-condensed">
          {d.title}
        </p>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/90">{d.detail}</p>
        <p className="mt-4 text-sm text-white/90">
          Fonte:{" "}
          <a href={d.source.url} target="_blank" rel="noopener noreferrer" className="font-medium text-white underline underline-offset-2">
            {d.source.name}
          </a>
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          {expedition && (
            <Link href={expeditionHref(expedition)} className="btn-pill h-11 bg-white! text-sm text-ink!">
              {d.cta} <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
          <button
            type="button"
            onClick={save}
            disabled={saved}
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-medium text-white ring-1 ring-white/35 transition-colors ring-inset hover:bg-white/10 disabled:opacity-90"
          >
            {saved ? <BookmarkCheck className="size-4" aria-hidden /> : <BookmarkPlus className="size-4" aria-hidden />}
            {saved ? "Salva no diário" : "Salvar no diário"}
          </button>
        </div>
        <p className="mt-5 text-sm text-white/90">Volte amanhã: à meia-noite de Brasília, o atlas vira a página.</p>
      </div>
      {expedition && (
        <AtlasMascot variant={expedition.mascot} outline className="relative z-10 mx-auto size-40 sm:size-52 md:mx-0" />
      )}
    </article>
  );
}
