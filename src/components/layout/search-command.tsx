"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Shuffle, BookMarked, Compass } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { EXPEDITIONS, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEMES } from "@/content/themes";
import { THEME_STYLE } from "@/components/theme-styles";
import { cn } from "@/lib/utils";

export function randomExpeditionHref(exclude?: string) {
  const pool = EXPEDITIONS.filter((e) => e.slug !== exclude);
  return expeditionHref(pool[Math.floor(Math.random() * pool.length)]);
}

export function SearchCommand({ compact, className }: { compact?: boolean; className?: string }) {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <>
      <Button
        variant="ghost"
        size={compact ? "icon" : "default"}
        onClick={() => setOpen(true)}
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
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Buscar no atlas"
        description="Procure uma expedição pelo nome, tema ou assunto."
      >
        <CommandInput placeholder="Terremotos, estrelas, meu nome..." />
        <CommandList>
          <CommandEmpty>Esta página ficou fora do mapa. Tente outra palavra.</CommandEmpty>
          <CommandGroup heading="Atalhos">
            <CommandItem onSelect={() => go(randomExpeditionHref())}>
              <Shuffle /> Surpreenda-me
            </CommandItem>
            <CommandItem onSelect={() => go("/explorar/")}>
              <Compass /> Todas as expedições
            </CommandItem>
            <CommandItem onSelect={() => go("/diario/")}>
              <BookMarked /> Meu diário
            </CommandItem>
          </CommandGroup>
          <CommandSeparator />
          {THEMES.map((t) => {
            const Icon = THEME_STYLE[t.slug].icon;
            return (
              <CommandGroup key={t.slug} heading={t.name}>
                {EXPEDITIONS.filter((e) => e.theme === t.slug).map((e) => (
                  <CommandItem
                    key={e.slug}
                    value={`${e.title} ${e.tagline} ${t.name} ${e.keywords.join(" ")}`}
                    onSelect={() => go(expeditionHref(e))}
                  >
                    <Icon className={THEME_STYLE[t.slug].text} />
                    <span className="font-medium">{e.title}</span>
                    <span className="truncate text-muted-foreground">{e.tagline}</span>
                    <span className="ml-auto font-mono text-xs text-muted-foreground">{formatNumber(e.id)}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            );
          })}
        </CommandList>
      </CommandDialog>
    </>
  );
}
