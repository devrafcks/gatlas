"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export { randomExpeditionHref } from "./random-expedition";

const loadDialog = () => import("./search-dialog");
const SearchDialog = dynamic(loadDialog, { ssr: false });

/**
 * The search button. The palette (cmdk, the dialog and the full expedition
 * list) is fetched on first intent: hover, focus or the shortcut.
 */
export function SearchCommand({ compact, className }: { compact?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const [wanted, setWanted] = useState(false);

  useEffect(() => {
    // The header renders a wide and a compact button; only one owns the shortcut.
    if (compact) return;
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setWanted(true);
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [compact]);

  const warm = () => {
    void loadDialog();
  };

  return (
    <>
      <Button
        variant="ghost"
        size={compact ? "icon" : "default"}
        onClick={() => {
          setWanted(true);
          setOpen(true);
        }}
        onPointerEnter={warm}
        onFocus={warm}
        aria-label="Buscar expedições"
        aria-keyshortcuts="Control+K /"
        className={cn(!compact && "gap-2 px-3 text-muted-foreground", className)}
      >
        <Search />
        {!compact && (
          <>
            <span>Buscar</span>
            <kbd className="ml-1 rounded-md border border-current/25 px-1.5 font-mono text-[0.68rem] leading-5 opacity-80">
              Ctrl K
            </kbd>
          </>
        )}
      </Button>
      {wanted && <SearchDialog open={open} setOpen={setOpen} />}
    </>
  );
}
