"use client";

import { useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ToolLayout, Panel, Field, useUrlParams, replaceUrlParams } from "@/components/expedition/tool-layout";
import { WorldMap } from "@/components/expedition/world-map";
import { Insight, InsightGrid, Caveat } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { cn } from "@/lib/utils";
import { ENTITIES, FIRST_YEAR, KEY_YEARS, KIND_LABEL, entitiesForYear, type EntityKind, type HistoricalEntity } from "./data";

const NOW = new Date().getFullYear();
const UNION_COLORS = ["#b2382a", "#0b7381", "#5d3e6f", "#2c7a3a", "#8f5320", "#3a3fc0", "#7a4a63"];
const KIND_COLOR: Record<EntityKind, string> = {
  uniao: "#b2382a",
  colonia: "#ffb547",
  divisao: "#b8735a",
  ocupacao: "#6d5a7a",
  nome: "#9fb3a6",
};

function unitKey(f: { id?: string | number; properties: { name: string } }) {
  return f.id !== undefined ? String(f.id) : f.properties.name;
}

function colorFor(e: HistoricalEntity) {
  if (e.kind !== "uniao") return KIND_COLOR[e.kind];
  const i = ENTITIES.filter((x) => x.kind === "uniao").findIndex((x) => x.id === e.id);
  return UNION_COLORS[i % UNION_COLORS.length];
}

function clampYear(v: number) {
  return Math.min(NOW, Math.max(FIRST_YEAR, v));
}

export default function FronteirasTool() {
  const url = useUrlParams();
  const [year, setYear] = useState(() => clampYear(Number(url.get("ano")) || 1985));
  const [compare, setCompare] = useState(() => !!url.get("comparar"));
  const [other, setOther] = useState(() => clampYear(Number(url.get("comparar")) || NOW));
  const [selected, setSelected] = useState<string | null>(null);

  const setYearUrl = (y: number) => {
    setYear(y);
    setSelected(null);
    replaceUrlParams({ ano: y });
  };

  const a = useMemo(() => entitiesForYear(year), [year]);
  const b = useMemo(() => entitiesForYear(other), [other]);
  const sel = selected ? ENTITIES.find((e) => e.id === selected) ?? null : null;

  const counts = useMemo(() => {
    const c: Partial<Record<EntityKind, number>> = {};
    for (const e of a.active) c[e.kind] = (c[e.kind] ?? 0) + 1;
    return c;
  }, [a]);

  const diff = useMemo(() => {
    if (!compare) return null;
    const ida = new Set(a.active.map((e) => e.id));
    const idb = new Set(b.active.map((e) => e.id));
    return { gone: a.active.filter((e) => !idb.has(e.id)), came: b.active.filter((e) => !ida.has(e.id)) };
  }, [compare, a, b]);

  const renderMap = (state: ReturnType<typeof entitiesForYear>, y: number) => (
    <WorldMap label={`Mapa-múndi em ${y}: ${state.active.length} entidades históricas destacadas sobre as fronteiras atuais`}>
      {({ path, world }) => (
        <>
          <defs>
            <pattern id={`hatch-${y}`} width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="5" height="5" fill="#ffe3a1" />
              <line x1="0" y1="0" x2="0" y2="5" stroke="#f07a1e" strokeWidth="1.6" />
            </pattern>
          </defs>
          {world.countries.features.map((f, i) => {
            const e = state.byUnit.get(unitKey(f as never));
            if (!e) return null;
            const on = selected === e.id;
            return (
              <path
                key={i}
                d={path(f) ?? ""}
                fill={e.kind === "colonia" ? `url(#hatch-${y})` : colorFor(e)}
                fillOpacity={selected && !on ? 0.35 : 0.9}
                stroke={on ? "#08122f" : "#ffffff"}
                strokeWidth={on ? 1.2 : 0.5}
                className="cursor-pointer transition-[fill-opacity]"
                onClick={() => setSelected(on ? null : e.id)}
              >
                <title>{e.name}</title>
              </path>
            );
          })}
        </>
      )}
    </WorldMap>
  );

  return (
    <ToolLayout
      aside={
        <>
          <Field label={`Ano: ${year}`} htmlFor="fr-ano">
            <input id="fr-ano" type="range" min={FIRST_YEAR} max={NOW} value={year} onChange={(e) => setYearUrl(Number(e.target.value))} className="accent-[var(--ink)]" />
          </Field>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Anos-chave">
            {KEY_YEARS.map((y) => (
              <button
                key={y}
                type="button"
                onClick={() => setYearUrl(y)}
                aria-pressed={y === year}
                className={cn("rounded-full border border-border px-2.5 py-1 font-mono text-xs tabular hover:border-foreground/40", y === year && "border-foreground bg-foreground text-background")}
              >
                {y}
              </button>
            ))}
          </div>
          <label className="flex items-center justify-between gap-3 text-sm font-medium">
            Comparar com outro ano
            <Switch
              checked={compare}
              onCheckedChange={(v) => {
                setCompare(v);
                replaceUrlParams({ comparar: v ? other : null });
              }}
            />
          </label>
          {compare && (
            <Field label={`Comparar com: ${other}`} htmlFor="fr-outro">
              <input
                id="fr-outro"
                type="range"
                min={FIRST_YEAR}
                max={NOW}
                value={other}
                onChange={(e) => {
                  setOther(Number(e.target.value));
                  replaceUrlParams({ comparar: e.target.value });
                }}
                className="accent-[var(--ink)]"
              />
            </Field>
          )}
          <div className="grid gap-2 border-t border-hairline pt-4 text-sm">
            <p className="font-medium">Legenda</p>
            {(Object.keys(KIND_LABEL) as EntityKind[]).map((k) => (
              <span key={k} className="flex items-center gap-2 text-muted-foreground">
                <span
                  className="size-3.5 shrink-0 rounded-sm border border-foreground/10"
                  style={{ background: k === "colonia" ? "repeating-linear-gradient(45deg,#ffe3a1 0 2px,#f07a1e 2px 3.5px)" : KIND_COLOR[k] }}
                  aria-hidden
                />
                {KIND_LABEL[k]}
              </span>
            ))}
            <span className="text-xs text-muted-foreground">Uniões recebem cores próprias para se distinguirem entre si.</span>
          </div>
        </>
      }
    >
      <Panel>
        <div className={cn("grid gap-4", compare && "xl:grid-cols-2")}>
          <figure>
            {renderMap(a, year)}
            {compare && <figcaption className="mt-2 font-mono text-sm tabular">{year}</figcaption>}
          </figure>
          {compare && (
            <figure>
              {renderMap(b, other)}
              <figcaption className="mt-2 font-mono text-sm tabular">{other}</figcaption>
            </figure>
          )}
        </div>
        <InsightGrid className="mt-5">
          <Insight label={`Entidades que não existem mais, em ${year}`} value={a.active.length}>
            {counts.uniao ?? 0} uniões, {counts.colonia ?? 0} territórios coloniais, {(counts.divisao ?? 0) + (counts.ocupacao ?? 0)} divisões ou ocupações, {counts.nome ?? 0} nomes antigos.
          </Insight>
          {a.active.some((e) => e.id === "urss") && (
            <Insight label="Maior país do mapa" value="União Soviética">
              Cerca de 22,4 milhões de km², um sexto das terras emersas.
            </Insight>
          )}
          {year === NOW && <Insight label="Este é o mapa de hoje" value="Fronteiras atuais">Escolha um ano anterior para ver o que mudou.</Insight>}
        </InsightGrid>
      </Panel>

      {sel && (
        <Panel
          title={sel.name}
          actions={
            <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
              Fechar
            </Button>
          }
        >
          <InsightGrid>
            <Insight label="Tipo" value={<span className="text-lg">{KIND_LABEL[sel.kind]}</span>} />
            <Insight label="Vigência neste mapa" value={`${sel.from}–${sel.to >= NOW ? "hoje" : sel.to}`} />
            {sel.power && <Insight label="Potência administradora" value={<span className="text-lg">{sel.power}</span>} />}
          </InsightGrid>
          <p className="mt-4 text-sm leading-relaxed">{sel.note}</p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <a href={sel.ref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
              Artigo de referência <ExternalLink className="size-3.5" aria-hidden />
            </a>
            <ResultActions
              expedition="fronteiras"
              params={{ ano: String(year) }}
              saveTitle={`${sel.name} em ${year}`}
              saveDetail={sel.note}
              card={{ title: `${sel.name}, ${year}`, lines: [KIND_LABEL[sel.kind], sel.note], source: "Natural Earth + recortes do Gatlas" }}
            />
          </div>
        </Panel>
      )}

      {diff && (
        <div className="grid gap-4 md:grid-cols-2">
          <Panel title={`Existiam em ${year} e não em ${other}`}>
            <EntityList list={diff.gone} onSelect={setSelected} />
          </Panel>
          <Panel title={`Existiam em ${other} e não em ${year}`}>
            <EntityList list={diff.came} onSelect={setSelected} />
          </Panel>
        </div>
      )}

      <Caveat>
        Recomposição didática: unimos ou renomeamos formas atuais do Natural Earth. Fronteiras internas que deixaram de existir (as duas
        Alemanhas, os dois Iêmens, os dois Vietnãs) não podem ser desenhadas assim e aparecem como país dividido. Territórios em disputa
        seguem a convenção do Natural Earth, que não é uma posição política do Gatlas.
      </Caveat>

      <AccessibleDataTable
        caption={`Entidades históricas em ${year}`}
        rows={a.active}
        rowKey={(e) => e.id}
        columns={[
          { key: "n", header: "Entidade", cell: (e) => e.name },
          { key: "k", header: "Tipo", cell: (e) => KIND_LABEL[e.kind] },
          { key: "v", header: "Vigência", cell: (e) => `${e.from}–${e.to >= NOW ? "hoje" : e.to}` },
          { key: "p", header: "Potência", cell: (e) => e.power ?? "—" },
        ]}
      />
    </ToolLayout>
  );
}

function EntityList({ list, onSelect }: { list: HistoricalEntity[]; onSelect: (id: string) => void }) {
  if (!list.length) return <p className="text-sm text-muted-foreground">Nenhuma diferença neste recorte.</p>;
  return (
    <ul className="grid gap-1.5">
      {list.map((e) => (
        <li key={e.id}>
          <button type="button" onClick={() => onSelect(e.id)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-muted">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: colorFor(e) }} aria-hidden />
            <span className="font-medium">{e.name}</span>
            <span className="ml-auto font-mono text-xs text-muted-foreground tabular">
              {e.from}–{e.to >= NOW ? "hoje" : e.to}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
