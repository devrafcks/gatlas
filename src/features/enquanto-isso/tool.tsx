"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { ToolLayout, Panel, Field, selectClass, useUrlParams, replaceUrlParams } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { LineChart } from "@/components/expedition/charts";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs } from "@/lib/http";
import countryNames from "@/content/geo/country-names.json";
import { MILESTONES, THEME_LABEL } from "./milestones";

const NOW = new Date().getFullYear();
const FIRST = 1960;

const INDICATORS = [
  { id: "SP.POP.TOTL", label: "População", unit: "pessoas", color: "#205f65" },
  { id: "SP.DYN.LE00.IN", label: "Expectativa de vida ao nascer", unit: "anos", color: "#3d6930" },
  { id: "IT.NET.USER.ZS", label: "Pessoas usando a internet", unit: "%", color: "#5d3e6f" },
  { id: "SP.URB.TOTL.IN.ZS", label: "População urbana", unit: "%", color: "#8f5320" },
  { id: "EG.ELC.ACCS.ZS", label: "Acesso à eletricidade", unit: "%", color: "#8a3b2e" },
] as const;

type IndicatorId = (typeof INDICATORS)[number]["id"];

const COUNTRIES = [
  { code: "WLD", name: "Mundo" },
  ...Object.values(countryNames as Record<string, { name: string; alpha3: string | null }>)
    .filter((c): c is { name: string; alpha3: string } => !!c.alpha3)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((c) => ({ code: c.alpha3, name: c.name })),
];

interface WBRow {
  date: string;
  value: number | null;
}

const fmtPop = (v: number) =>
  v >= 1e9
    ? `${(v / 1e9).toLocaleString("pt-BR", { maximumFractionDigits: 2 })} bilhões`
    : v >= 1e6
      ? `${(v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} milhões`
      : v.toLocaleString("pt-BR");

function fmt(id: IndicatorId, v: number) {
  if (id === "SP.POP.TOTL") return fmtPop(v);
  if (id === "SP.DYN.LE00.IN") return `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} anos`;
  return `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
}

/** Nearest available value to a year, searching outward up to 5 years. */
function nearest(series: Map<number, number>, year: number) {
  for (let d = 0; d <= 5; d++) {
    for (const y of [year + d, year - d]) {
      const v = series.get(y);
      if (v !== undefined) return { year: y, value: v };
    }
  }
  return null;
}

export default function EnquantoIssoTool() {
  const url = useUrlParams();
  const [from, setFrom] = useState(() => Math.max(FIRST, Math.min(NOW - 1, Number(url.get("de")) || 1990)));
  const [to, setTo] = useState(() => Math.min(NOW, Math.max(FIRST + 1, Number(url.get("ate")) || NOW)));
  const [country, setCountry] = useState(() => url.get("pais") ?? "WLD");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [data, setData] = useState<Record<string, Map<number, number>> | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const results = await Promise.all(
          INDICATORS.map((ind) =>
            fetchJSON<[unknown, WBRow[] | null]>(
              `https://api.worldbank.org/v2/country/${country}/indicator/${ind.id}?${qs({ format: "json", date: `${FIRST}:${NOW}`, per_page: 100 })}`,
              { signal: ctrl.signal, timeoutMs: 20000 },
            ),
          ),
        );
        const map: Record<string, Map<number, number>> = {};
        INDICATORS.forEach((ind, i) => {
          const rows = results[i][1] ?? [];
          map[ind.id] = new Map(rows.filter((r) => r.value !== null).map((r) => [Number(r.date), r.value as number]));
        });
        setData(map);
        setFetchedAt(new Date().toISOString());
        setStatus(map["SP.POP.TOTL"].size ? "success" : "empty");
        replaceUrlParams({ pais: country === "WLD" ? null : country });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [country, nonce]);

  useEffect(() => {
    replaceUrlParams({ de: from, ate: to });
  }, [from, to]);

  const name = COUNTRIES.find((c) => c.code === country)?.name ?? country;
  const changes = useMemo(() => {
    if (!data) return [];
    return INDICATORS.map((ind) => {
      const s = data[ind.id];
      const a = nearest(s, from);
      const b = nearest(s, to);
      return { ...ind, a, b };
    }).filter((c) => c.a && c.b && c.a.year !== c.b.year);
  }, [data, from, to]);

  const pop = changes.find((c) => c.id === "SP.POP.TOTL");
  const popDelta = pop ? pop.b!.value - pop.a!.value : 0;
  const popDays = pop ? (pop.b!.year - pop.a!.year) * 365.25 : 1;
  const milestones = MILESTONES.filter((m) => m.year >= from && m.year <= to);
  const years = Array.from({ length: to - from + 1 }, (_, i) => from + i);

  return (
    <ToolLayout
      aside={
        <>
          <div className="grid grid-cols-2 gap-3">
            <Field label="De" htmlFor="ei-de">
              <select id="ei-de" className={selectClass} value={from} onChange={(e) => setFrom(Math.min(Number(e.target.value), to - 1))}>
                {Array.from({ length: NOW - FIRST }, (_, i) => FIRST + i).map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </Field>
            <Field label="Até" htmlFor="ei-ate">
              <select id="ei-ate" className={selectClass} value={to} onChange={(e) => setTo(Math.max(Number(e.target.value), from + 1))}>
                {Array.from({ length: NOW - FIRST }, (_, i) => FIRST + 1 + i).map((y) => (
                  <option key={y}>{y}</option>
                ))}
              </select>
            </Field>
          </div>
          <p className="-mt-2 text-xs text-muted-foreground">Use o ano em que você nasceu e o ano de hoje. Nada disso sai do seu navegador.</p>
          <Field label="Lugar" htmlFor="ei-pais">
            <select id="ei-pais" className={selectClass} value={country} onChange={(e) => setCountry(e.target.value)}>
              {COUNTRIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </>
      }
    >
      <DataState status={status} error={error} variant="filosofo" emptyText="O Banco Mundial não tem séries para este lugar. Tente o Mundo ou um país vizinho." onRetry={() => setNonce((n) => n + 1)}>
        <Panel>
          <InsightGrid>
            {pop && (
              <Insight label={`População de ${name}, ${pop.a!.year} → ${pop.b!.year}`} value={`${popDelta >= 0 ? "+" : "−"}${fmtPop(Math.abs(popDelta))}`}>
                De {fmtPop(pop.a!.value)} para {fmtPop(pop.b!.value)}. Em média, {Math.round(Math.abs(popDelta) / popDays).toLocaleString("pt-BR")} pessoas a{" "}
                {popDelta >= 0 ? "mais" : "menos"} por dia.
              </Insight>
            )}
            {changes
              .filter((c) => c.id !== "SP.POP.TOTL")
              .map((c) => (
                <Insight key={c.id} label={`${c.label}, ${c.a!.year} → ${c.b!.year}`} value={`${fmt(c.id, c.a!.value)} → ${fmt(c.id, c.b!.value)}`} />
              ))}
            <Insight label="Marcos do mundo neste intervalo" value={milestones.length}>
              Selecionados pelo Gatlas, cada um com artigo de referência.
            </Insight>
          </InsightGrid>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <ResultMeta source="World Bank Indicators" fetchedAt={fetchedAt} />
            {pop && (
              <ResultActions
                expedition="enquanto-isso"
                params={{ de: String(from), ate: String(to), ...(country !== "WLD" ? { pais: country } : {}) }}
                sensitive={["de"]}
                saveTitle={`${name}, ${from}–${to}`}
                saveDetail={`População ${fmtPop(pop.a!.value)} → ${fmtPop(pop.b!.value)}; ${milestones.length} marcos`}
                card={{
                  title: `Enquanto isso, entre ${from} e ${to}`,
                  lines: [
                    `${name}: ${fmtPop(pop.a!.value)} → ${fmtPop(pop.b!.value)} de pessoas`,
                    ...changes.filter((c) => c.id === "IT.NET.USER.ZS").map((c) => `Internet: ${fmt(c.id, c.a!.value)} → ${fmt(c.id, c.b!.value)}`),
                  ],
                  source: "World Bank",
                }}
              />
            )}
          </div>
        </Panel>

        {data && (
          <div className="grid gap-4 xl:grid-cols-2">
            {INDICATORS.filter((ind) => data[ind.id].size).map((ind) => (
              <Panel key={ind.id} title={ind.label}>
                <LineChart
                  labels={years.map(String)}
                  unit={ind.unit}
                  label={`${ind.label} em ${name}, ${from} a ${to}`}
                  series={[{ name: ind.label, color: ind.color, values: years.map((y) => data[ind.id].get(y) ?? null) }]}
                  format={(v) => fmt(ind.id, v)}
                  height={200}
                />
              </Panel>
            ))}
          </div>
        )}

        <Panel title="Enquanto isso, no mundo">
          {milestones.length ? (
            <ol className="relative grid gap-4 border-l border-hairline pl-5">
              {milestones.map((m) => (
                <li key={`${m.year}-${m.title}`} className="relative">
                  <span className="absolute top-1.5 -left-[1.6rem] size-2.5 rounded-full border-2 border-background bg-[#205f65]" aria-hidden />
                  <p className="font-mono text-xs text-muted-foreground tabular">
                    {m.year} · {THEME_LABEL[m.theme]}
                  </p>
                  <a href={m.ref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium underline-offset-4 hover:underline">
                    {m.title} <ExternalLink className="size-3.5 text-muted-foreground" aria-hidden />
                  </a>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">Nenhum marco da nossa seleção cabe neste intervalo. Amplie os anos.</p>
          )}
        </Panel>

        <Caveat>
          Indicadores anuais chegam com atraso de um a dois anos e são revisados. Quando falta o ano exato, usamos o mais próximo disponível
          e mostramos qual. Os marcos são uma seleção curta e global, não uma cronologia completa.
        </Caveat>

        {data && (
          <AccessibleDataTable
            caption={`Indicadores de ${name}`}
            rows={years.filter((y) => data["SP.POP.TOTL"].has(y)).reverse()}
            rowKey={(y) => String(y)}
            columns={[
              { key: "y", header: "Ano", cell: (y) => y },
              ...INDICATORS.map((ind) => ({
                key: ind.id,
                header: ind.label,
                align: "right" as const,
                cell: (y: number) => {
                  const v = data[ind.id].get(y);
                  return v === undefined ? "—" : fmt(ind.id, v);
                },
              })),
            ]}
          />
        )}
      </DataState>
    </ToolLayout>
  );
}
