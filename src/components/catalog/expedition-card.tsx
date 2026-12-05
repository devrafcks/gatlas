import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { THEME_STYLE } from "@/components/theme-styles";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { FRESHNESS_LABEL, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEME_BY_SLUG } from "@/content/themes";
import type { Expedition } from "@/content/types";
import { cn } from "@/lib/utils";

/** A catalogue entry: a small domain sky with the mascot, then title, question, summary and data freshness. */
export function ExpeditionCard({ expedition: e, className, showTheme = true }: { expedition: Expedition; className?: string; showTheme?: boolean }) {
  const s = THEME_STYLE[e.theme];
  return (
    <Link href={expeditionHref(e)} className={cn("brackets group flex h-full flex-col", className)}>
      <span className="bk bk-tl" aria-hidden />
      <span className="bk bk-tr" aria-hidden />
      <span className="bk bk-bl" aria-hidden />
      <span className="bk bk-br" aria-hidden />
      <span className="flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-border bg-card transition-[border-color,box-shadow] duration-300 group-hover:border-hairline group-hover:shadow-[0_14px_30px_-18px_rgb(8_18_47/0.35)]">
        <span className={cn("domain-sky relative flex h-28 items-start justify-between overflow-hidden px-5 pt-4", s.sky)}>
          <span className="font-mono text-xs text-white/90 tabular">
            {formatNumber(e.id)}
            {showTheme && <> · {THEME_BY_SLUG[e.theme].name}</>}
          </span>
          <AtlasMascot
            variant={e.mascot}
            outline
            className="absolute -right-1 -bottom-7 size-28 transition-transform duration-500 ease-(--ease-out-expo) group-hover:-translate-y-1.5"
          />
        </span>
        <span className="flex flex-1 flex-col p-5">
          <span className="font-display text-[2rem] leading-[0.95] font-extrabold tracking-[-0.02em] font-condensed">{e.title}</span>
          <span className={cn("mt-2 font-semibold", s.text)}>{e.tagline}</span>
          <span className="mt-2 text-sm leading-relaxed text-muted-foreground">{e.summary}</span>
          <span className="mt-auto flex items-center justify-between gap-3 pt-6 text-xs text-muted-foreground">
            <span>
              {FRESHNESS_LABEL[e.freshness]}
              {e.status === "beta" && " · recorte inicial"}
            </span>
            <span className="grid size-9 place-items-center rounded-full bg-pill text-pill-foreground transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-45" aria-hidden>
              <ArrowRight className="size-4" />
            </span>
          </span>
        </span>
      </span>
    </Link>
  );
}
