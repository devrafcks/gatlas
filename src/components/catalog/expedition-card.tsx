import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { THEME_STYLE } from "@/components/theme-styles";
import { FRESHNESS_LABEL, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEME_BY_SLUG } from "@/content/themes";
import type { Expedition } from "@/content/types";
import { cn } from "@/lib/utils";

/** A catalogue entry: number, title, tagline, summary and how fresh the data is. */
export function ExpeditionCard({ expedition: e, className, showTheme = true }: { expedition: Expedition; className?: string; showTheme?: boolean }) {
  const s = THEME_STYLE[e.theme];
  return (
    <Link
      href={expeditionHref(e)}
      className={cn(
        "group flex h-full flex-col rounded-3xl border border-border bg-card p-6 transition-[transform,border-color] duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5 hover:border-foreground/30",
        className,
      )}
    >
      <span className="flex items-center justify-between gap-3">
        <span className="font-mono text-xs text-muted-foreground tabular">
          {formatNumber(e.id)}
          {showTheme && <> · {THEME_BY_SLUG[e.theme].name}</>}
        </span>
        <span className={cn("grid size-8 place-items-center rounded-full", s.field)} aria-hidden>
          <s.icon className={cn("size-4", s.text)} />
        </span>
      </span>
      <span className="mt-6 font-display text-[1.7rem] leading-none font-semibold tracking-[-0.02em] font-condensed">{e.title}</span>
      <span className={cn("mt-2 font-medium", s.text)}>{e.tagline}</span>
      <span className="mt-3 text-sm leading-relaxed text-muted-foreground">{e.summary}</span>
      <span className="mt-auto flex items-center justify-between gap-3 pt-6 text-xs text-muted-foreground">
        <span>
          {FRESHNESS_LABEL[e.freshness]}
          {e.status === "beta" && " · recorte inicial"}
        </span>
        <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" aria-hidden />
      </span>
    </Link>
  );
}
