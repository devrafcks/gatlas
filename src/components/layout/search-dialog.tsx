"use client";

import { useRouter } from "next/navigation";
import { Shuffle, BookMarked, Compass } from "lucide-react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { EXPEDITIONS, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEMES } from "@/content/themes";
import { THEME_STYLE } from "@/components/theme-styles";
import { randomExpeditionHref } from "./random-expedition";

const fold = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/**
 * Accent-blind word match. cmdk's default fuzzy score finds scattered letters
 * across the long item text, so "terremo" ranked half the atlas; here every
 * typed word must appear, and a hit in the title counts more than in keywords.
 */
function searchFilter(value: string, search: string, keywords?: string[]) {
  const words = fold(search).split(/\s+/).filter(Boolean);
  if (!words.length) return 1;
  const title = fold(value);
  const rest = fold((keywords ?? []).join(" "));
  let score = 0;
  for (const w of words) {
    if (title.startsWith(w) || title.includes(" " + w)) score += 3;
    else if (title.includes(w)) score += 2;
    else if (rest.includes(w)) score += 1;
    else return 0;
  }
  return score / (words.length * 3);
}

/** The search palette itself, loaded only once someone reaches for search. */
export default function SearchDialog({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const router = useRouter();
  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title="Buscar no atlas"
      description="Procure uma expedição pelo nome, tema ou assunto."
    >
      <Command filter={searchFilter}>
        <CommandInput placeholder="Terremotos, estrelas, meu nome..." />
        <CommandList>
          <CommandEmpty>Esta página ficou fora do mapa. Tente outra palavra.</CommandEmpty>
          <CommandGroup heading="Atalhos">
            <CommandItem value="Surpreenda-me" keywords={["aleatoria", "sorte"]} onSelect={() => go(randomExpeditionHref())}>
              <Shuffle /> Surpreenda-me
            </CommandItem>
            <CommandItem value="Todas as expedições" keywords={["explorar", "catalogo"]} onSelect={() => go("/explorar/")}>
              <Compass /> Todas as expedições
            </CommandItem>
            <CommandItem value="Meu diário" keywords={["favoritas", "salvas"]} onSelect={() => go("/diario/")}>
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
                    value={e.title}
                    keywords={[e.tagline, t.name, ...e.keywords]}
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
      </Command>
    </CommandDialog>
  );
}
