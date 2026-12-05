"use client";

import { useEffect } from "react";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { diary, useDiary } from "@/lib/diary";

/** Marks the expedition as visited (local only) and offers a favorite toggle. */
export function ExpeditionActions({ slug }: { slug: string }) {
  const state = useDiary();
  const fav = state.favorites.includes(slug);
  useEffect(() => {
    diary.markVisited(slug);
  }, [slug]);
  return (
    <Button
      variant="ghost"
      size="sm"
      aria-pressed={fav}
      onClick={() => diary.toggleFavorite(slug)}
      className="rounded-full bg-white/12 px-3 text-white hover:bg-white/20 hover:text-white"
    >
      <Heart className={fav ? "fill-white text-white" : undefined} />
      {fav ? "Nos favoritos" : "Favoritar"}
    </Button>
  );
}
