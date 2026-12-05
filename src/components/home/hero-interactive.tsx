"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Shuffle } from "lucide-react";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { EXPEDITIONS, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEME_BY_SLUG } from "@/content/themes";
import { THEME_STYLE } from "@/components/theme-styles";
import { globeBus } from "./globe-bus";
import { cn } from "@/lib/utils";
import type { Expedition } from "@/content/types";

export function SurpriseButton({ className }: { className?: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        const pick = EXPEDITIONS[Math.floor(Math.random() * EXPEDITIONS.length)];
        globeBus.focus(pick.slug);
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.setTimeout(() => router.push(expeditionHref(pick)), reduced ? 0 : 900);
      }}
    >
      <Shuffle className="size-4" aria-hidden /> Surpreenda-me
    </button>
  );
}

export function FeaturedCard({ expedition }: { expedition: Expedition }) {
  const theme = THEME_BY_SLUG[expedition.theme];
  const style = THEME_STYLE[expedition.theme];
  return (
    <Link
      href={expeditionHref(expedition)}
      onMouseEnter={() => globeBus.focus(expedition.slug)}
      onMouseLeave={() => globeBus.focus(null)}
      onFocus={() => globeBus.focus(expedition.slug)}
      onBlur={() => globeBus.focus(null)}
      className="group grid grid-cols-[1fr_5.5rem] gap-3 rounded-2xl bg-white-paper p-3.5 text-ink shadow-[0_2px_4px_rgb(0_0_0/0.08),0_18px_40px_-20px_rgb(0_0_0/0.55)] transition-[transform,box-shadow] duration-500 ease-(--ease-out-expo) outline-offset-4 hover:-translate-x-1 focus-visible:-translate-x-1"
    >
      <div className="flex min-w-0 flex-col">
        <span className="font-mono text-[0.7rem] text-ink/60 tabular">
          / {formatNumber(expedition.id)} / {theme.name}
        </span>
        <span className="mt-1.5 font-display text-lg leading-tight font-medium">{expedition.title}</span>
        <span className="mt-0.5 text-[0.8rem] leading-snug text-ink/70">{expedition.tagline}</span>
        <ArrowRight
          className="mt-auto size-4 pt-1 text-ink/50 transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-1 group-hover:text-ink"
          aria-hidden
        />
      </div>
      <div className={cn("grid aspect-square place-items-center rounded-xl", style.field)}>
        <AtlasMascot variant={expedition.mascot} className="size-[4.6rem]" />
      </div>
    </Link>
  );
}
