"use client";

import { useRouter } from "next/navigation";
import { Shuffle } from "lucide-react";
import { EXPEDITIONS, expeditionHref } from "@/content/expeditions";
import { globeBus } from "./globe-bus";

/** Turns the hero globe to a random pin, then opens that expedition. */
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
        window.setTimeout(() => router.push(expeditionHref(pick)), reduced ? 0 : 1000);
      }}
    >
      <Shuffle className="size-4" aria-hidden /> Surpreenda-me
    </button>
  );
}
