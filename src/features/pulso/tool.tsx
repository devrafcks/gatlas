"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, Pause, Play, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { ToolLayout, Panel, Field, useUrlParams, replaceUrlParams, selectClass } from "@/components/expedition/tool-layout";
import { WorldMap } from "@/components/expedition/world-map";
import { DataState, type Status } from "@/components/expedition/data-state";
import { Insight, InsightGrid, ResultMeta, Caveat } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON } from "@/lib/http";
import { formatDateTime, relativeTime } from "@/lib/dates";
import { formatLatLon } from "@/lib/geo";

interface Quake {
  id: string;
  mag: number | null;
  magType: string | null;
  place: string | null;
  time: number;
  updated: number;
  url: string;
  lon: number;
  lat: number;
  depth: number | null;
  tsunami: boolean;
}

interface Feed {
  metadata: { generated: number; title: string; count: number };
  features: Array<{
    id: string;
    properties: { mag: number | null; magType: string | null; place: string | null; time: number; updated: number; url: string; tsunami: number };
    geometry: { coordinates: [number, number, number | null] };
  }>;
}

const PERIODS = [
  { v: "hour", l: "Última hora" },
  { v: "day", l: "Últimas 24 horas" },
  { v: "week", l: "Últimos 7 dias" },
  { v: "month", l: "Últimos 30 dias" },
];
const LEVELS = [
  { v: "all", l: "Todas as magnitudes" },
  { v: "1.0", l: "M1,0 ou mais" },
  { v: "2.5", l: "M2,5 ou mais" },
  { v: "4.5", l: "M4,5 ou mais" },
  { v: "significant", l: "Significativos" },
];

function depthClass(d: number | null) {
  if (d === null) return { label: "desconhecida", color: "#8790aa" };
  if (d < 70) return { label: "rasa (< 70 km)", color: "#c8642b" };
  if (d < 300) return { label: "intermediária (70–300 km)", color: "#7d5ba6" };
  return { label: "profunda (> 300 km)", color: "#3a3fc0" };
}

const fmtMag = (m: number | null) => (m === null ? "desconhecida" : m.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }));

export default function PulsoTool() {
  const url = useUrlParams();
  const [period, setPeriod] = useState(url.get("periodo") ?? "day");
  const [level, setLevel] = useState(url.get("mag") ?? "2.5");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [quakes, setQuakes] = useState<Quake[]>([]);
  const [generated, setGenerated] = useState<number | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [selected, setSelected] = useState<string | null>(null);
  const [cursor, setCursor] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [nonce, setNonce] = useState(0);

  const effectiveLevel = period === "month" && (level === "all" || level === "1.0") ? "2.5" : level;

  const load = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    const ctrl = new AbortController();
    const feed = `https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/${effectiveLevel}_${period}.geojson`;
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const data = await fetchJSON<Feed>(feed, { signal: ctrl.signal, timeoutMs: 20000, cache: nonce === 0 });
        const list: Quake[] = data.features.map((f) => ({
          id: f.id,
          mag: f.properties.mag,
          magType: f.properties.magType,
          place: f.properties.place,
          time: f.properties.time,
          updated: f.properties.updated,
          url: f.properties.url,
          lon: f.geometry.coordinates[0],
          lat: f.geometry.coordinates[1],
          depth: f.geometry.coordinates[2],
          tsunami: f.properties.tsunami === 1,
        }));
        list.sort((a, b) => a.time - b.time);
        setQuakes(list);
        setGenerated(data.metadata.generated);
        setFetchedAt(new Date().toISOString());
        setCursor(1);
        setSelected(null);
        setStatus(list.length ? "success" : "empty");
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    replaceUrlParams({ periodo: period, mag: level });
    return () => ctrl.abort();
  }, [period, effectiveLevel, level, nonce]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setCursor((c) => {
        if (c >= 1) {
          setPlaying(false);
          return 1;
        }
        return Math.min(1, c + 0.01);
      });
    }, 80);
    return () => window.clearInterval(id);
  }, [playing]);

  const t0 = quakes[0]?.time ?? 0;
  const t1 = quakes[quakes.length - 1]?.time ?? 0;
  const cutoff = t0 + (t1 - t0) * cursor;
  const visible = useMemo(() => quakes.filter((q) => q.time <= cutoff), [quakes, cutoff]);
  const byMag = useMemo(() => [...quakes].sort((a, b) => (b.mag ?? -9) - (a.mag ?? -9)), [quakes]);
  const strongest = byMag[0];
  const depthCounts = useMemo(() => {
    const c = { rasa: 0, inter: 0, prof: 0, desc: 0 };
    quakes.forEach((q) => {
      if (q.depth === null) c.desc++;
      else if (q.depth < 70) c.rasa++;
      else if (q.depth < 300) c.inter++;
      else c.prof++;
    });
    return c;
  }, [quakes]);
  const sel = quakes.find((q) => q.id === selected) ?? null;

  return (
    <ToolLayout
      aside={
        <>
          <Field label="Período" htmlFor="pulso-periodo">
            <select id="pulso-periodo" className={selectClass} value={period} onChange={(e) => setPeriod(e.target.value)}>
              {PERIODS.map((p) => (
                <option key={p.v} value={p.v}>
                  {p.l}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Magnitude mínima"
            htmlFor="pulso-mag"
            hint={effectiveLevel !== level ? "Para 30 dias usamos M2,5 ou mais, para manter a página leve." : undefined}
          >
            <select id="pulso-mag" className={selectClass} value={level} onChange={(e) => setLevel(e.target.value)}>
              {LEVELS.map((p) => (
                <option key={p.v} value={p.v}>
                  {p.l}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid gap-2">
            <p className="text-sm font-medium" id="pulso-tl">
              Reprodução cronológica
            </p>
            <Slider aria-labelledby="pulso-tl" min={0} max={1} step={0.005} value={[cursor]} onValueChange={(v) => setCursor(Array.isArray(v) ? v[0] : v)} />
            <p className="font-mono text-xs text-muted-foreground tabular">{t0 ? formatDateTime(new Date(cutoff)) : "—"}</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={!quakes.length}
                onClick={() => {
                  if (!playing && cursor >= 1) setCursor(0);
                  setPlaying((p) => !p);
                }}
                aria-pressed={playing}
              >
                {playing ? <Pause /> : <Play />} {playing ? "Pausar" : "Reproduzir"}
              </Button>
              <Button variant="ghost" size="sm" onClick={load}>
                <RotateCw /> Atualizar
              </Button>
            </div>
          </div>
          <div className="grid gap-1.5 text-xs text-muted-foreground">
            <p className="font-medium text-foreground">Profundidade</p>
            {[null, 10, 100, 400].slice(1).map((d) => {
              const c = depthClass(d);
              return (
                <p key={c.label} className="flex items-center gap-2">
                  <span className="size-3 rounded-full" style={{ background: c.color }} aria-hidden /> {c.label}
                </p>
              );
            })}
            <p>O tamanho do ponto cresce com a magnitude.</p>
          </div>
        </>
      }
    >
      <DataState status={status} error={error} onRetry={load} variant="explorador" emptyText="Nenhum evento registrado neste recorte. Tente um período maior ou magnitude menor.">
        <Panel>
          <WorldMap label={`Mapa com ${visible.length} terremotos registrados pelo USGS no período escolhido`}>
            {({ projection }) => (
              <g>
                {visible.map((q) => {
                  const p = projection([q.lon, q.lat]);
                  if (!p) return null;
                  const r = Math.max(1.6, 1.3 * Math.pow(1.55, q.mag ?? 0));
                  const fresh = playing && cutoff - q.time < (t1 - t0) * 0.03;
                  return (
                    <circle
                      key={q.id}
                      cx={p[0]}
                      cy={p[1]}
                      r={Math.min(r, 26)}
                      fill={depthClass(q.depth).color}
                      fillOpacity={q.id === selected ? 0.95 : 0.55}
                      stroke={q.id === selected ? "#ffffff" : fresh ? "#f2cf74" : "rgb(0 0 0 / 0.25)"}
                      strokeWidth={q.id === selected || fresh ? 2 : 0.6}
                      className="cursor-pointer"
                      onClick={() => setSelected(q.id)}
                    >
                      <title>{`M${fmtMag(q.mag)} · ${q.place ?? "local desconhecido"}`}</title>
                    </circle>
                  );
                })}
              </g>
            )}
          </WorldMap>
          <div className="mt-3">
            <ResultMeta
              source="USGS Earthquake Hazards Program"
              observed={generated ? `feed gerado ${relativeTime(new Date(generated))}` : undefined}
              fetchedAt={fetchedAt}
            />
          </div>
        </Panel>

        {sel && (
          <Panel title={sel.place ?? "Local desconhecido"} actions={<Button variant="ghost" size="sm" onClick={() => setSelected(null)}>Fechar</Button>}>
            <InsightGrid>
              <Insight label={`Magnitude (${sel.magType ?? "tipo desconhecido"})`} value={fmtMag(sel.mag)} />
              <Insight label="Profundidade" value={sel.depth === null ? "desconhecida" : `${sel.depth.toFixed(1)} km`}>
                {depthClass(sel.depth).label}
              </Insight>
              <Insight label="Hora UTC" value={<span className="text-lg">{new Date(sel.time).toLocaleString("pt-BR", { timeZone: "UTC" })}</span>}>
                No seu relógio: {formatDateTime(new Date(sel.time))}
              </Insight>
              <Insight label="Coordenadas" value={<span className="font-mono text-lg">{formatLatLon(sel.lat, sel.lon)}</span>} />
            </InsightGrid>
            <a href={sel.url} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
              Ficha oficial no USGS <ExternalLink className="size-3.5" aria-hidden />
            </a>
          </Panel>
        )}

        <Panel>
          <InsightGrid>
            <Insight label="Eventos registrados" value={quakes.length.toLocaleString("pt-BR")}>
              {PERIODS.find((p) => p.v === period)?.l}, {LEVELS.find((l) => l.v === effectiveLevel)?.l.toLowerCase()}.
            </Insight>
            {strongest && (
              <Insight label="Maior magnitude" value={`M${fmtMag(strongest.mag)}`}>
                {strongest.place ?? "Local desconhecido"}, {relativeTime(new Date(strongest.time))}.
              </Insight>
            )}
            <Insight label="Por profundidade" value={`${depthCounts.rasa} rasos`}>
              {depthCounts.inter} intermediários, {depthCounts.prof} profundos{depthCounts.desc ? `, ${depthCounts.desc} sem profundidade` : ""}.
            </Insight>
          </InsightGrid>
          <Caveat className="mt-5">
            Magnitude mede a energia liberada, não o dano. O Gatlas não prevê terremotos: para alertas, siga a Defesa Civil e os
            serviços sismológicos oficiais.
          </Caveat>
          {strongest && (
            <div className="mt-5">
              <ResultActions
                expedition="pulso"
                params={{ periodo: period, mag: level }}
                saveTitle={`${quakes.length} terremotos (${PERIODS.find((p) => p.v === period)?.l.toLowerCase()})`}
                saveDetail={`Maior: M${fmtMag(strongest.mag)}, ${strongest.place ?? ""}`}
                card={{
                  title: `${quakes.length.toLocaleString("pt-BR")} terremotos ${PERIODS.find((p) => p.v === period)?.l.toLowerCase()}`,
                  lines: [`Maior: M${fmtMag(strongest.mag)}`, strongest.place ?? "", `${depthCounts.rasa} rasos, ${depthCounts.prof} profundos`],
                  source: "USGS Earthquake Hazards Program",
                }}
              />
            </div>
          )}
        </Panel>

        <AccessibleDataTable
          caption="Terremotos do recorte, do maior para o menor"
          rows={byMag}
          rowKey={(q) => q.id}
          columns={[
            { key: "m", header: "Mag.", align: "right", cell: (q) => fmtMag(q.mag) },
            {
              key: "p",
              header: "Local",
              cell: (q) => (
                <button type="button" className="text-left underline-offset-4 hover:underline" onClick={() => setSelected(q.id)}>
                  {q.place ?? "desconhecido"}
                </button>
              ),
            },
            { key: "d", header: "Prof.", align: "right", cell: (q) => (q.depth === null ? "—" : `${Math.round(q.depth)} km`) },
            { key: "t", header: "Quando", cell: (q) => relativeTime(new Date(q.time)) },
          ]}
        />
      </DataState>
    </ToolLayout>
  );
}
