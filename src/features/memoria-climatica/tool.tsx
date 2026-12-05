"use client";

import { useEffect, useMemo, useState } from "react";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, Field, selectClass } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { LineChart, BarChart } from "@/components/expedition/charts";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs } from "@/lib/http";
import { formatDateShort } from "@/lib/dates";
import type { Place } from "@/lib/geo";

const BRASILIA: Place = { name: "Brasília", latitude: -15.7797, longitude: -47.9297, country: "Brasil", countryCode: "BR", admin1: "Distrito Federal" };
const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const LAST_FULL_YEAR = new Date().getFullYear() - 1;
const C_A = "#0b7381";
const C_B = "#b2382a";

interface Daily {
  time: string[];
  temperature_2m_max: (number | null)[];
  temperature_2m_mean: (number | null)[];
  precipitation_sum: (number | null)[];
}

interface Summary {
  label: string;
  years: number;
  monthTemp: number[];
  monthRain: number[];
  meanTemp: number;
  annualRain: number;
  hotDays: number;
  hottest: { value: number; date: string };
  wettest: { value: number; date: string };
  annual: Map<number, number>;
}

function summarize(d: Daily, label: string, threshold: number): Summary {
  const tSum = Array(12).fill(0);
  const tN = Array(12).fill(0);
  const rainByMonthYear = new Map<string, number>();
  const yearT = new Map<number, { s: number; n: number }>();
  const years = new Set<number>();
  let hot = 0;
  let hottest = { value: -Infinity, date: "" };
  let wettest = { value: -Infinity, date: "" };
  d.time.forEach((t, i) => {
    const y = Number(t.slice(0, 4));
    const m = Number(t.slice(5, 7)) - 1;
    years.add(y);
    const tm = d.temperature_2m_mean[i];
    const tx = d.temperature_2m_max[i];
    const p = d.precipitation_sum[i];
    if (tm !== null) {
      tSum[m] += tm;
      tN[m]++;
      const yt = yearT.get(y) ?? { s: 0, n: 0 };
      yt.s += tm;
      yt.n++;
      yearT.set(y, yt);
    }
    if (tx !== null) {
      if (tx > threshold) hot++;
      if (tx > hottest.value) hottest = { value: tx, date: t };
    }
    if (p !== null) {
      rainByMonthYear.set(`${y}-${m}`, (rainByMonthYear.get(`${y}-${m}`) ?? 0) + p);
      if (p > wettest.value) wettest = { value: p, date: t };
    }
  });
  const n = years.size || 1;
  const monthRain = Array(12).fill(0);
  for (const [k, v] of rainByMonthYear) monthRain[Number(k.split("-")[1])] += v / n;
  const monthTemp = tSum.map((s, i) => (tN[i] ? s / tN[i] : NaN));
  const annual = new Map([...yearT].map(([y, v]) => [y, v.s / v.n]));
  return {
    label,
    years: n,
    monthTemp,
    monthRain,
    meanTemp: [...annual.values()].reduce((a, b) => a + b, 0) / (annual.size || 1),
    annualRain: monthRain.reduce((a, b) => a + b, 0),
    hotDays: hot / n,
    hottest,
    wettest,
    annual,
  };
}

const fmt = (v: number, d = 1) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
const signed = (v: number, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${fmt(Math.abs(v), d)}`;

export default function MemoriaClimaticaTool() {
  const [place, setPlace] = useState<Place>(BRASILIA);
  const [a, setA] = useState<[number, number]>([1961, 1990]);
  const [b, setB] = useState<[number, number]>([LAST_FULL_YEAR - 29, LAST_FULL_YEAR]);
  const [threshold, setThreshold] = useState(30);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [raw, setRaw] = useState<{ a: Daily; b: Daily; elevation: number } | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const get = (from: number, to: number) =>
      fetchJSON<{ daily: Daily; elevation: number }>(
        `https://archive-api.open-meteo.com/v1/archive?${qs({
          latitude: place.latitude.toFixed(3),
          longitude: place.longitude.toFixed(3),
          start_date: `${from}-01-01`,
          end_date: `${to}-12-31`,
          daily: "temperature_2m_max,temperature_2m_mean,precipitation_sum",
          timezone: "auto",
        })}`,
        { signal: ctrl.signal, timeoutMs: 30000 },
      );
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const [ra, rb] = await Promise.all([get(a[0], a[1]), get(b[0], b[1])]);
        setRaw({ a: ra.daily, b: rb.daily, elevation: ra.elevation });
        setFetchedAt(new Date().toISOString());
        setStatus("success");
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [place, a, b, nonce]);

  const sa = useMemo(() => (raw ? summarize(raw.a, `${a[0]}–${a[1]}`, threshold) : null), [raw, a, threshold]);
  const sb = useMemo(() => (raw ? summarize(raw.b, `${b[0]}–${b[1]}`, threshold) : null), [raw, b, threshold]);

  const annualSeries = useMemo(() => {
    if (!sa || !sb) return null;
    const first = Math.min(a[0], b[0]);
    const last = Math.max(a[1], b[1]);
    const labels: string[] = [];
    const va: (number | null)[] = [];
    const vb: (number | null)[] = [];
    for (let y = first; y <= last; y++) {
      labels.push(String(y));
      va.push(sa.annual.get(y) ?? null);
      vb.push(sb.annual.get(y) ?? null);
    }
    return { labels, va, vb };
  }, [sa, sb, a, b]);

  const yearOptions = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const PeriodField = ({ id, label, value, set }: { id: string; label: string; value: [number, number]; set: (v: [number, number]) => void }) => (
    <fieldset className="grid gap-1.5">
      <legend className="mb-1.5 text-sm font-medium">{label}</legend>
      <div className="grid grid-cols-2 gap-2">
        <select aria-label={`${label}: início`} id={`${id}-de`} className={selectClass} value={value[0]} onChange={(e) => {
          const s = Number(e.target.value);
          set([s, Math.min(Math.max(value[1], s), s + 29)]);
        }}>
          {yearOptions(1940, LAST_FULL_YEAR).map((y) => <option key={y}>{y}</option>)}
        </select>
        <select aria-label={`${label}: fim`} className={selectClass} value={value[1]} onChange={(e) => {
          const t = Number(e.target.value);
          set([Math.max(Math.min(value[0], t), t - 29), t]);
        }}>
          {yearOptions(1940, LAST_FULL_YEAR).map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>
    </fieldset>
  );

  const dT = sa && sb ? sb.meanTemp - sa.meanTemp : 0;
  const dRain = sa && sb ? ((sb.annualRain - sa.annualRain) / sa.annualRain) * 100 : 0;

  return (
    <ToolLayout
      aside={
        <>
          <LocationPicker value={place} onChange={setPlace} label="Cidade" />
          {PeriodField({ id: "mc-a", label: "Período A", value: a, set: setA })}
          {PeriodField({ id: "mc-b", label: "Período B", value: b, set: setB })}
          <p className="text-xs text-muted-foreground">Até 30 anos por período. 30 anos é a janela usada nas normais climatológicas.</p>
          <Field label={`Limiar de dia quente: ${threshold} °C`} htmlFor="mc-lim">
            <input id="mc-lim" type="range" min={20} max={40} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="accent-[var(--ink)]" />
          </Field>
        </>
      }
    >
      <DataState status={status} error={error} variant="explorador" loadingText="Gatlas está folheando décadas de registros..." onRetry={() => setNonce((n) => n + 1)}>
        {sa && sb && annualSeries && (
          <>
            <Panel>
              <InsightGrid>
                <Insight label={`Temperatura média, ${sb.label} vs ${sa.label}`} value={`${signed(dT)} °C`}>
                  {fmt(sa.meanTemp)} °C → {fmt(sb.meanTemp)} °C em {place.name}.
                </Insight>
                <Insight label={`Dias acima de ${threshold} °C por ano`} value={`${fmt(sa.hotDays, 0)} → ${fmt(sb.hotDays, 0)}`}>
                  Média anual de dias com máxima acima do limiar.
                </Insight>
                <Insight label="Chuva anual média" value={`${signed(dRain, 0)}%`}>
                  {fmt(sa.annualRain, 0)} mm → {fmt(sb.annualRain, 0)} mm.
                </Insight>
                <Insight label={`Dia mais quente em ${sb.label}`} value={`${fmt(sb.hottest.value)} °C`}>
                  {formatDateShort(sb.hottest.date)}. No período A: {fmt(sa.hottest.value)} °C em {formatDateShort(sa.hottest.date)}.
                </Insight>
                <Insight label={`Dia mais chuvoso em ${sb.label}`} value={`${fmt(sb.wettest.value, 0)} mm`}>
                  {formatDateShort(sb.wettest.date)}. No período A: {fmt(sa.wettest.value, 0)} mm.
                </Insight>
                <Insight label="Altitude da célula do modelo" value={`${fmt(raw!.elevation, 0)} m`}>
                  A grade tem cerca de 10 km; pode diferir do centro da cidade.
                </Insight>
              </InsightGrid>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <ResultMeta source="Open-Meteo Historical Weather (ERA5)" fetchedAt={fetchedAt} />
                <ResultActions
                  expedition="memoria-climatica"
                  saveTitle={`${place.name}: ${signed(dT)} °C`}
                  saveDetail={`Temperatura média ${sa.label} vs ${sb.label}; dias acima de ${threshold} °C: ${fmt(sa.hotDays, 0)} → ${fmt(sb.hotDays, 0)}`}
                  card={{
                    title: `${place.name}: ${signed(dT)} °C`,
                    lines: [`Média ${sa.label}: ${fmt(sa.meanTemp)} °C`, `Média ${sb.label}: ${fmt(sb.meanTemp)} °C`, `Dias acima de ${threshold} °C por ano: ${fmt(sa.hotDays, 0)} → ${fmt(sb.hotDays, 0)}`],
                    source: "Open-Meteo (ERA5)",
                  }}
                />
              </div>
            </Panel>

            <Panel title="Temperatura média por mês">
              <LineChart
                labels={MONTHS}
                unit="°C"
                label={`Temperatura média mensal em ${place.name}, ${sa.label} e ${sb.label}`}
                series={[
                  { name: sa.label, color: C_A, values: sa.monthTemp, dashed: true },
                  { name: sb.label, color: C_B, values: sb.monthTemp },
                ]}
              />
            </Panel>

            <div className="grid gap-4 xl:grid-cols-2">
              <Panel title="Chuva média por mês">
                <BarChart
                  labels={MONTHS}
                  unit="mm"
                  label={`Precipitação média mensal em ${place.name}`}
                  series={[
                    { name: sa.label, color: C_A, values: sa.monthRain },
                    { name: sb.label, color: C_B, values: sb.monthRain },
                  ]}
                  format={(v) => fmt(v, 0)}
                />
              </Panel>
              <Panel title="Média anual, ano a ano">
                <LineChart
                  labels={annualSeries.labels}
                  unit="°C"
                  label={`Temperatura média anual em ${place.name}`}
                  series={[
                    { name: sa.label, color: C_A, values: annualSeries.va },
                    { name: sb.label, color: C_B, values: annualSeries.vb },
                  ]}
                  height={240}
                />
              </Panel>
            </div>

            <Caveat>
              Dados de reanálise: o modelo ERA5 combina observações e física da atmosfera numa grade de cerca de 10 km. Não é a leitura de
              uma estação específica e suaviza extremos locais. Uma diferença entre dois períodos indica tendência, não explica sua causa.
            </Caveat>

            <AccessibleDataTable
              caption={`Médias mensais em ${place.name}`}
              rows={MONTHS.map((m, i) => ({ m, i }))}
              rowKey={(r) => r.m}
              initial={12}
              columns={[
                { key: "m", header: "Mês", cell: (r) => r.m },
                { key: "ta", header: `Temp. ${sa.label}`, align: "right", cell: (r) => `${fmt(sa.monthTemp[r.i])} °C` },
                { key: "tb", header: `Temp. ${sb.label}`, align: "right", cell: (r) => `${fmt(sb.monthTemp[r.i])} °C` },
                { key: "ra", header: `Chuva ${sa.label}`, align: "right", cell: (r) => `${fmt(sa.monthRain[r.i], 0)} mm` },
                { key: "rb", header: `Chuva ${sb.label}`, align: "right", cell: (r) => `${fmt(sb.monthRain[r.i], 0)} mm` },
              ]}
            />
          </>
        )}
      </DataState>
    </ToolLayout>
  );
}
