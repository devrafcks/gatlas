"use client";

import { useEffect, useMemo, useState } from "react";
import { geoMercator, geoPath, geoCentroid } from "d3-geo";
import type { FeatureCollection, Geometry } from "geojson";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ToolLayout, Panel, Field, useUrlParams, replaceUrlParams } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { LineChart } from "@/components/expedition/charts";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { DiscoveryStamp } from "@/components/expedition/discovery-stamp";
import { ResultActions } from "@/components/expedition/share";
import { UF, fetchByUf, fetchHistory, fetchRanking, normalizeName, type NameByUf, type NameHistory } from "./lib";

const EXAMPLES = ["Maria", "João", "Rafael", "Enzo", "Iracema", "Valentina"];
const SCALE = ["#d7ebe8", "#a9d2cd", "#73b2ad", "#3f8a88", "#0b7381"];
const fmt = (n: number) => n.toLocaleString("pt-BR");

interface Result {
  display: string;
  history: NameHistory;
  byUf: NameByUf[];
  rank?: number;
}

function BrazilMap({ data, label }: { data: NameByUf[]; label: string }) {
  const [geo, setGeo] = useState<FeatureCollection<Geometry, { codarea: string }> | null>(null);
  useEffect(() => {
    fetch("/data/br/uf.json")
      .then((r) => r.json())
      .then(setGeo)
      .catch(() => setGeo(null));
  }, []);
  const values = data.map((d) => d.per100k).sort((a, b) => a - b);
  const breaks = [0.2, 0.4, 0.6, 0.8].map((q) => values[Math.floor(q * (values.length - 1))] ?? 0);
  const colorOf = (v: number | undefined) => (v === undefined ? "url(#nodata)" : SCALE[breaks.filter((b) => v > b).length]);
  const byCode = Object.fromEntries(data.map((d) => [d.code, d]));
  const W = 520;
  const H = 520;
  const { path, projection } = useMemo(() => {
    const projection = geoMercator();
    if (geo) projection.fitExtent([[10, 10], [W - 10, H - 10]], geo);
    return { path: geoPath(projection), projection };
  }, [geo]);

  if (!geo) return <div className="aspect-square animate-pulse rounded-2xl bg-muted/50" aria-hidden />;
  return (
    <figure className="grid gap-3">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="h-auto w-full">
        <defs>
          <pattern id="nodata" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" className="fill-muted" />
            <line x1="0" y1="0" x2="0" y2="6" className="stroke-hairline" strokeWidth="2" />
          </pattern>
        </defs>
        {geo.features.map((f) => {
          const d = byCode[f.properties.codarea];
          const c = projection(geoCentroid(f));
          return (
            <g key={f.properties.codarea}>
              <path d={path(f) ?? ""} fill={colorOf(d?.per100k)} className="stroke-card" strokeWidth="1">
                <title>{`${UF[f.properties.codarea]?.nome}: ${d ? `${fmt(Math.round(d.per100k))} por 100 mil` : "sem dado"}`}</title>
              </path>
              {c && (
                <text x={c[0]} y={c[1] + 3} textAnchor="middle" className="pointer-events-none fill-foreground font-mono text-[9px] font-semibold [paint-order:stroke] stroke-card/70" strokeWidth="2">
                  {UF[f.properties.codarea]?.sigla}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <figcaption className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
        <span>Pessoas com o nome por 100 mil habitantes:</span>
        {SCALE.map((c, i) => (
          <span key={c} className="flex items-center gap-1">
            <span className="size-3 rounded-sm" style={{ background: c }} aria-hidden />
            {i === 0 ? `até ${fmt(Math.round(breaks[0]))}` : i === 4 ? `mais de ${fmt(Math.round(breaks[3]))}` : `${fmt(Math.round(breaks[i - 1]))}–${fmt(Math.round(breaks[i]))}`}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}

export default function XaraTool() {
  const url = useUrlParams();
  const [name, setName] = useState(url.get("nome") ?? "Rafael");
  const [compare, setCompare] = useState(url.get("comparar") ?? "");
  const [query, setQuery] = useState<{ a: string; b: string }>({ a: url.get("nome") ?? "Rafael", b: url.get("comparar") ?? "" });
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [results, setResults] = useState<Result[]>([]);
  const [missing, setMissing] = useState<string[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const names = [query.a, query.b].map((n) => n.trim()).filter(Boolean).filter((n) => normalizeName(n).length >= 2);
    if (!names.length) {
      const t = window.setTimeout(() => setStatus("idle"), 0);
      return () => window.clearTimeout(t);
    }
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const ranking = await fetchRanking(ctrl.signal).catch(() => []);
        const settled = await Promise.all(
          names.map(async (display) => {
            const key = normalizeName(display);
            const [history, byUf] = await Promise.all([fetchHistory(key, ctrl.signal), fetchByUf(key, ctrl.signal)]);
            if (!history) return { display, missing: true as const };
            const rank = ranking.find((r) => r.nome === history.name)?.ranking;
            return { display, missing: false as const, result: { display, history, byUf, rank } };
          }),
        );
        setResults(settled.flatMap((s) => (s.missing ? [] : [s.result])));
        setMissing(settled.filter((s) => s.missing).map((s) => s.display));
        setFetchedAt(new Date().toISOString());
        setStatus(settled.some((s) => !s.missing) ? "success" : "empty");
        replaceUrlParams({ nome: query.a, comparar: query.b || undefined });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [query, nonce]);

  const main = results[0];
  const peak = main ? main.history.decades.reduce((a, b) => (b.frequency > a.frequency ? b : a)) : null;
  const topUf = main ? [...main.byUf].sort((a, b) => b.per100k - a.per100k)[0] : null;
  const labels = main?.history.decades.map((d) => d.label) ?? [];

  return (
    <ToolLayout
      aside={
        <form
          className="grid gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery({ a: name, b: compare });
          }}
        >
          <Field label="Primeiro nome" htmlFor="xara-nome" hint="Acentos e espaços são ignorados na consulta.">
            <Input id="xara-nome" value={name} onChange={(e) => setName(e.target.value)} autoComplete="given-name" maxLength={40} required />
          </Field>
          <Field label="Comparar com (opcional)" htmlFor="xara-comp">
            <Input id="xara-comp" value={compare} onChange={(e) => setCompare(e.target.value)} maxLength={40} />
          </Field>
          <Button type="submit">
            <Search /> Consultar o Censo
          </Button>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-muted-foreground">Exemplos:</span>
            {EXAMPLES.map((n) => (
              <button
                key={n}
                type="button"
                className="rounded-full border border-border bg-card px-2.5 py-1 text-xs hover:border-foreground/40"
                onClick={() => {
                  setName(n);
                  setCompare("");
                  setQuery({ a: n, b: "" });
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <p className="text-xs leading-relaxed text-muted-foreground">Fonte: Censo Demográfico 2010, IBGE. É o levantamento mais recente disponível nesta API.</p>
        </form>
      }
    >
      <DataState
        status={status}
        error={error}
        variant="filosofo"
        onRetry={() => setNonce((n) => n + 1)}
        idleText="Digite um primeiro nome para ver sua geografia."
        emptyText={`O IBGE não divulga “${missing.join("” nem “")}”: nomes com menos de 20 registros são suprimidos. Isso não quer dizer que ninguém tenha esse nome.`}
      >
        {main && peak && (
          <>
            <Panel>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">No Censo 2010, o Brasil tinha</p>
                  <p className="mt-1 font-display text-4xl font-semibold tabular sm:text-5xl">{fmt(main.history.total)}</p>
                  <p className="mt-1 text-lg">
                    pessoas chamadas <strong className="font-semibold">{main.display}</strong>.
                  </p>
                </div>
                <DiscoveryStamp date="CENSO 2010" />
              </div>
              <InsightGrid className="mt-6">
                <Insight label="Década de maior número de nascidos" value={peak.label}>
                  {fmt(peak.frequency)} pessoas vivas em 2010 nasceram nessa década.
                </Insight>
                {topUf && (
                  <Insight label="Onde é mais comum" value={UF[topUf.code].nome}>
                    {fmt(Math.round(topUf.per100k))} a cada 100 mil habitantes.
                  </Insight>
                )}
                <Insight label="Ranking nacional" value={main.rank ? `${main.rank}º` : "fora dos 20 primeiros"}>
                  O IBGE publica apenas os 20 nomes mais frequentes.
                </Insight>
              </InsightGrid>
              {missing.length > 0 && (
                <Caveat className="mt-5">
                  “{missing.join(", ")}” não aparece nos dados: o IBGE suprime nomes com menos de 20 ocorrências. Sem dado não é zero.
                </Caveat>
              )}
            </Panel>

            <Panel title="Nascimentos por década">
              <LineChart
                label={`Pessoas por década de nascimento: ${results.map((r) => r.display).join(" e ")}`}
                labels={labels}
                unit="pessoas"
                series={results.map((r, i) => ({
                  name: r.display,
                  color: i === 0 ? "#0b7381" : "#a3402e",
                  dashed: i === 1,
                  values: labels.map((l) => r.history.decades.find((d) => d.label === l)?.frequency ?? null),
                }))}
                format={(v) => (v >= 1000 ? `${Math.round(v / 1000).toLocaleString("pt-BR")} mil` : String(v))}
              />
              <p className="mt-3 text-sm text-muted-foreground">
                Contagem de pessoas vivas em 2010 por década de nascimento. Décadas antigas são menores também por mortalidade.
              </p>
            </Panel>

            <div className="grid gap-4 xl:grid-cols-2">
              <Panel title={`Onde vivem os ${main.display}`}>
                <BrazilMap data={main.byUf} label={`Mapa do Brasil por estado com a proporção de pessoas chamadas ${main.display}`} />
              </Panel>
              <AccessibleDataTable
                caption={`${main.display} por Unidade da Federação`}
                rows={[...main.byUf].sort((a, b) => b.per100k - a.per100k)}
                rowKey={(r) => r.code}
                initial={9}
                columns={[
                  { key: "uf", header: "UF", cell: (r) => UF[r.code].nome },
                  { key: "f", header: "Pessoas", align: "right", cell: (r) => fmt(r.frequency) },
                  { key: "p", header: "Por 100 mil", align: "right", cell: (r) => fmt(Math.round(r.per100k)) },
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <ResultMeta source="IBGE, API de Nomes v2 (Censo 2010)" fetchedAt={fetchedAt} />
              <ResultActions
                expedition="xara"
                params={{ nome: query.a, ...(query.b ? { comparar: query.b } : {}) }}
                saveTitle={`${main.display}: ${fmt(main.history.total)} pessoas`}
                saveDetail={`Pico nos ${peak.label}${topUf ? `, mais comum em ${UF[topUf.code].nome}` : ""}`}
                card={{
                  title: `${fmt(main.history.total)} pessoas se chamam ${main.display}`,
                  lines: [`Pico de nascimentos: ${peak.label}`, topUf ? `Mais comum em ${UF[topUf.code].nome}` : "", "Censo Demográfico 2010"],
                  source: "IBGE, API de Nomes",
                }}
              />
            </div>
          </>
        )}
      </DataState>
    </ToolLayout>
  );
}
