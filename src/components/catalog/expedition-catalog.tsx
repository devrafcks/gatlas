"use client";

import { useMemo, useState } from "react";
import { Search, Shuffle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ExpeditionCard } from "@/components/catalog/expedition-card";
import { THEME_STYLE } from "@/components/theme-styles";
import { EXPEDITIONS, FRESHNESS_LABEL, expeditionHref } from "@/content/expeditions";
import { THEMES } from "@/content/themes";
import type { Freshness, ThemeSlug } from "@/content/types";
import { useDiary } from "@/lib/diary";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

const norm = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

export function ExpeditionCatalog() {
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useState<ThemeSlug | null>(null);
  const [freshness, setFreshness] = useState<Freshness | null>(null);
  const [unvisited, setUnvisited] = useState(false);
  const { visited } = useDiary();
  const router = useRouter();

  const list = useMemo(() => {
    const q = norm(query.trim());
    return EXPEDITIONS.filter((e) => {
      if (theme && e.theme !== theme) return false;
      if (freshness && e.freshness !== freshness) return false;
      if (unvisited && visited[e.slug]) return false;
      if (!q) return true;
      return norm([e.title, e.tagline, e.summary, ...e.keywords].join(" ")).includes(q);
    });
  }, [query, theme, freshness, unvisited, visited]);

  const chip = (active: boolean) =>
    cn(
      "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors",
      active ? "border-pill bg-pill font-semibold text-pill-foreground" : "border-border bg-card hover:border-foreground/40",
    );

  return (
    <div className="mt-3">
      <div className="hatch grid gap-4 rounded-[1.5rem] bg-muted p-4 sm:rounded-[1.9rem] sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <label className="relative min-w-64 flex-1">
            <span className="sr-only">Buscar expedição</span>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por tema, lugar ou curiosidade: estrelas, nomes, jornais..." className="h-12 rounded-full bg-card pl-10 text-base" />
          </label>
          <button
            type="button"
            className={chip(false)}
            onClick={() => {
              const pool = list.length ? list : EXPEDITIONS;
              router.push(expeditionHref(pool[Math.floor(Math.random() * pool.length)]));
            }}
          >
            <Shuffle className="size-4" aria-hidden /> Me surpreenda
          </button>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por domínio">
          <button type="button" className={chip(theme === null)} aria-pressed={theme === null} onClick={() => setTheme(null)}>
            Todos os domínios
          </button>
          {THEMES.map((t) => {
            const s = THEME_STYLE[t.slug];
            return (
              <button key={t.slug} type="button" className={chip(theme === t.slug)} aria-pressed={theme === t.slug} onClick={() => setTheme(theme === t.slug ? null : t.slug)}>
                <s.icon className="size-4" aria-hidden /> {t.name}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar por tipo de dado">
          {(Object.keys(FRESHNESS_LABEL) as Freshness[]).map((f) => (
            <button key={f} type="button" className={chip(freshness === f)} aria-pressed={freshness === f} onClick={() => setFreshness(freshness === f ? null : f)}>
              {FRESHNESS_LABEL[f]}
            </button>
          ))}
          <button type="button" className={chip(unvisited)} aria-pressed={unvisited} onClick={() => setUnvisited(!unvisited)}>
            Ainda não visitadas
          </button>
        </div>
      </div>

      <p className="mt-8 px-3 text-sm text-muted-foreground sm:px-6" role="status" aria-live="polite">
        {list.length === EXPEDITIONS.length ? `${list.length} expedições no atlas.` : `${list.length} de ${EXPEDITIONS.length} expedições.`}
      </p>

      {list.length ? (
        <ul className="mt-5 grid gap-6 px-2 sm:px-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map((e) => (
            <li key={e.slug}>
              <ExpeditionCard expedition={e} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-hairline px-6 py-12 text-center text-muted-foreground">
          Nenhuma expedição com esses filtros. Este canto do mapa ainda está em branco.
        </p>
      )}
    </div>
  );
}
