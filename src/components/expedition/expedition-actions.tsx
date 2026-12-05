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
      className="text-foreground/80"
    >
      <Heart className={fav ? "fill-historia text-historia" : undefined} />
      {fav ? "Nos favoritos" : "Favoritar"}
    </Button>
  );
}
