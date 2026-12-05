"use client";

import { useEffect, useMemo, useState } from "react";
import { twoline2satrec, propagate, gstime, eciToGeodetic, degreesLat, degreesLong, type SatRec } from "satellite.js";
import { Panel, Field, selectClass } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { WorldMap } from "@/components/expedition/world-map";
import { Insight, InsightGrid, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, fetchText } from "@/lib/http";
import { formatLatLon, oceanName } from "@/lib/geo";
import { relativeTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { geoContains } from "d3-geo";
import { useWorld } from "@/lib/world";
import countryNames from "@/content/geo/country-names.json";

const NAMES = countryNames as Record<string, { name: string }>;

export const SATELLITES = [
  { id: 25544, name: "Estação Espacial Internacional", group: "Estações espaciais", color: "#f07a1e" },
  { id: 48274, name: "Tiangong", group: "Estações espaciais", color: "#ffb547" },
  { id: 20580, name: "Telescópio Hubble", group: "Ciência", color: "#7f8fd1" },
  { id: 39084, name: "Landsat 8", group: "Observação da Terra", color: "#2c7a3a" },
  { id: 49260, name: "Landsat 9", group: "Observação da Terra", color: "#5b8a4a" },
  { id: 25994, name: "Terra (MODIS)", group: "Observação da Terra", color: "#6f9a5d" },
  { id: 27424, name: "Aqua (MODIS)", group: "Observação da Terra", color: "#0b7381" },
  { id: 40697, name: "Sentinel-2A", group: "Observação da Terra", color: "#2f7c84" },
  { id: 42063, name: "Sentinel-2B", group: "Observação da Terra", color: "#4c969d" },
  { id: 47699, name: "Amazonia-1", group: "Observação da Terra", color: "#8f5320" },
  { id: 44883, name: "CBERS-4A", group: "Observação da Terra", color: "#b26a2e" },
  { id: 43013, name: "NOAA-20", group: "Clima e tempo", color: "#5d3e6f" },
  { id: 41866, name: "GOES-16", group: "Clima e tempo", color: "#b2382a" },
] as const;

interface Tle {
  id: number;
  line1: string;
  line2: string;
  epoch: string;
  satrec: SatRec;
}

async function loadTle(id: number, signal: AbortSignal): Promise<Tle> {
  try {
    const r = await fetchJSON<{ line1: string; line2: string; date: string }>(`https://tle.ivanstanojevic.me/api/tle/${id}`, { signal, timeoutMs: 12000, retries: 1 });
    return { id, line1: r.line1, line2: r.line2, epoch: r.date, satrec: twoline2satrec(r.line1, r.line2) };
  } catch (e) {
    if (signal.aborted) throw e;
    const txt = await fetchText(`https://celestrak.org/NORAD/elements/gp.php?CATNR=${id}&FORMAT=TLE`, { signal, timeoutMs: 12000, retries: 0 });
    const lines = txt.trim().split(/\r?\n/);
    const l1 = lines.find((l) => l.startsWith("1 "))!;
    const l2 = lines.find((l) => l.startsWith("2 "))!;
    const satrec = twoline2satrec(l1, l2);
    return { id, line1: l1, line2: l2, epoch: new Date((satrec.jdsatepoch - 2440587.5) * 86400000).toISOString(), satrec };
  }
}

/**
 * The TLE mirror answers 508 when a dozen requests land at once, so ask a few
 * at a time instead of all twelve together.
 */
async function settleInBatches<T>(jobs: (() => Promise<T>)[], size: number) {
  const out: PromiseSettledResult<T>[] = [];
  for (let i = 0; i < jobs.length; i += size) {
    out.push(...(await Promise.allSettled(jobs.slice(i, i + size).map((job) => job()))));
  }
  return out;
}

function position(satrec: SatRec, date: Date) {
  const pv = propagate(satrec, date);
  if (!pv || typeof pv.position === "boolean") return null;
  const g = eciToGeodetic(pv.position, gstime(date));
  const v = pv.velocity;
  return {
    latitude: degreesLat(g.latitude),
    longitude: degreesLong(g.longitude),
    altitude: g.height,
    speed: Math.hypot(v.x, v.y, v.z),
  };
}

function periodMinutes(line2: string) {
  const n = Number(line2.slice(52, 63));
  return n ? 1440 / n : NaN;
}

export function SatellitesSection() {
  const [tles, setTles] = useState<Tle[]>([]);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [selected, setSelected] = useState<number>(25544);
  const [now, setNow] = useState(() => new Date());
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = async () => {
      setStatus("loading");
      const settled = await settleInBatches(SATELLITES.map((s) => () => loadTle(s.id, ctrl.signal)), 4);
      if (ctrl.signal.aborted) return;
      const ok = settled.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      setTles(ok);
      setFetchedAt(new Date().toISOString());
      if (ok.length) setStatus("success");
      else {
        setError((settled.find((r) => r.status === "rejected") as PromiseRejectedResult | undefined)?.reason);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [nonce]);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const positions = useMemo(
    () =>
      tles.flatMap((t) => {
        const p = position(t.satrec, now);
        const meta = SATELLITES.find((s) => s.id === t.id)!;
        return p ? [{ ...meta, ...p, tle: t }] : [];
      }),
    [tles, now],
  );

  const minute = Math.floor(now.getTime() / 60000);
  const track = useMemo(() => {
    const t = tles.find((x) => x.id === selected);
    if (!t) return null;
    const period = periodMinutes(t.line2);
    const span = Number.isFinite(period) && period < 200 ? period : 90;
    const coords: [number, number][] = [];
    for (let m = -span / 2; m <= span; m += 1) {
      const p = position(t.satrec, new Date(minute * 60000 + m * 60000));
      if (p) coords.push([p.longitude, p.latitude]);
    }
    return coords;
  }, [tles, selected, minute]);

  const sel = positions.find((p) => p.id === selected) ?? null;
  const { world } = useWorld();
  const below = useMemo(() => {
    if (!sel) return "";
    const f = world?.countries.features.find((c) => geoContains(c, [sel.longitude, sel.latitude])) as { id?: string; properties: { name: string } } | undefined;
    if (f) return (f.id && NAMES[f.id]?.name) || f.properties.name;
    return oceanName(sel.latitude, sel.longitude);
  }, [world, sel]);
  const ageH = sel ? (now.getTime() - new Date(sel.tle.epoch).getTime()) / 3600000 : 0;

  return (
    <DataState status={status} error={error} variant="astronomo" loadingText="Gatlas está apontando o telescópio..." onRetry={() => setNonce((n) => n + 1)}>
      <Panel>
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <Field label="Satélite em destaque" htmlFor="gt-sat">
            <select id="gt-sat" className={cn(selectClass, "min-w-64")} value={selected} onChange={(e) => setSelected(Number(e.target.value))}>
              {SATELLITES.filter((s) => tles.some((t) => t.id === s.id)).map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </Field>
          <p className="pb-2 font-mono text-xs text-muted-foreground tabular" aria-live="off">
            {now.toISOString().slice(11, 19)} UTC
          </p>
        </div>
        <WorldMap label={`Posição atual de ${positions.length} satélites; trajetória de ${sel?.name ?? "nenhum"} destacada`}>
          {({ projection, path }) => (
            <>
              {track && (
                <path
                  d={path({ type: "LineString", coordinates: track }) ?? ""}
                  fill="none"
                  stroke={sel?.color ?? "#f07a1e"}
                  strokeWidth="1.6"
                  strokeDasharray="5 4"
                  className="[animation:route-dash_1.2s_linear_infinite] motion-reduce:animate-none"
                />
              )}
              {positions.map((p) => {
                const xy = projection([p.longitude, p.latitude]);
                if (!xy) return null;
                const on = p.id === selected;
                return (
                  <g key={p.id} transform={`translate(${xy[0]},${xy[1]})`} className="cursor-pointer" onClick={() => setSelected(p.id)}>
                    {on && <circle r="11" fill={p.color} fillOpacity="0.2" />}
                    <circle r={on ? 5.5 : 3.6} fill={p.color} stroke="#ffffff" strokeWidth="1.2" />
                    <title>{p.name}</title>
                  </g>
                );
              })}
            </>
          )}
        </WorldMap>
        {sel && (
          <InsightGrid className="mt-5">
            <Insight label={`${sel.name} está sobre`} value={<span className="text-xl">{formatLatLon(sel.latitude, sel.longitude, 1)}</span>}>
              {below}.
            </Insight>
            <Insight label="Altitude" value={`${Math.round(sel.altitude).toLocaleString("pt-BR")} km`}>
              Velocidade de {sel.speed.toLocaleString("pt-BR", { maximumFractionDigits: 2 })} km/s, ou{" "}
              {Math.round(sel.speed * 3600).toLocaleString("pt-BR")} km/h.
            </Insight>
            <Insight label="Uma volta na Terra" value={`${Math.round(periodMinutes(sel.tle.line2)).toLocaleString("pt-BR")} min`}>
              Elementos orbitais de {relativeTime(new Date(sel.tle.epoch), now)}
              {ageH > 72 ? "; a precisão diminui com o tempo." : "."}
            </Insight>
          </InsightGrid>
        )}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <ResultMeta source="CelesTrak via TLE API · SGP4 (satellite.js)" fetchedAt={fetchedAt} />
          {sel && (
            <ResultActions
              expedition="orbita"
              saveTitle={`${sel.name} sobre ${formatLatLon(sel.latitude, sel.longitude, 1)}`}
              saveDetail={`${Math.round(sel.altitude)} km de altitude em ${now.toLocaleString("pt-BR")}`}
              card={{
                title: `${sel.name} agora`,
                lines: [`Sobre ${formatLatLon(sel.latitude, sel.longitude, 1)}`, `${Math.round(sel.altitude).toLocaleString("pt-BR")} km de altitude · ${Math.round(sel.speed * 3600).toLocaleString("pt-BR")} km/h`],
                source: "CelesTrak · SGP4",
              }}
            />
          )}
        </div>
      </Panel>
      <AccessibleDataTable
        caption="Satélites acompanhados agora"
        rows={positions}
        rowKey={(p) => String(p.id)}
        initial={13}
        columns={[
          { key: "n", header: "Satélite", cell: (p) => p.name },
          { key: "g", header: "Grupo", cell: (p) => p.group },
          { key: "p", header: "Posição", cell: (p) => formatLatLon(p.latitude, p.longitude, 1) },
          { key: "a", header: "Altitude", align: "right", cell: (p) => `${Math.round(p.altitude).toLocaleString("pt-BR")} km` },
        ]}
      />
    </DataState>
  );
}
