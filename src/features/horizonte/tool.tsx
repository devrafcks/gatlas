"use client";

import { useEffect, useMemo, useState } from "react";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, Field, selectClass } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs } from "@/lib/http";
import { destination, EARTH_RADIUS_KM, formatKm, type Place } from "@/lib/geo";
import { cn } from "@/lib/utils";

const RIO: Place = { name: "Rio de Janeiro", latitude: -22.9519, longitude: -43.2105, country: "Brasil", countryCode: "BR", admin1: "Rio de Janeiro" };
const K = 0.13; // standard terrestrial refraction coefficient
const R_M = EARTH_RADIUS_KM * 1000;
const SAMPLES = 100;
const PRESETS = [
  { h: 1.7, l: "Em pé" },
  { h: 30, l: "10º andar" },
  { h: 300, l: "Torre alta" },
  { h: 10000, l: "Avião" },
];
const DIRS = [
  [0, "Norte"],
  [45, "Nordeste"],
  [90, "Leste"],
  [135, "Sudeste"],
  [180, "Sul"],
  [225, "Sudoeste"],
  [270, "Oeste"],
  [315, "Noroeste"],
] as const;

/** Distance to the horizon in km for an eye height in metres. */
export function horizonKm(h: number, k = 0) {
  const r = R_M / (1 - k);
  return Math.sqrt(2 * r * h + h * h) / 1000;
}

/** Height in metres hidden behind the curve for a target at `dKm`, given eye height. */
export function hiddenMeters(h: number, dKm: number, k = K) {
  const r = R_M / (1 - k);
  const dh = horizonKm(h, k) * 1000;
  const d = dKm * 1000;
  if (d <= dh) return 0;
  return (d - dh) ** 2 / (2 * r);
}

const fmtM = (m: number) =>
  m >= 1000 ? `${(m / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km` : `${m.toLocaleString("pt-BR", { maximumFractionDigits: m < 10 ? 1 : 0 })} m`;

export default function HorizonteTool() {
  const [height, setHeight] = useState(1.7);
  const [place, setPlace] = useState<Place>(RIO);
  const [bearing, setBearing] = useState(90);
  const [distance, setDistance] = useState(80);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [elev, setElev] = useState<number[] | null>(null);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [nonce, setNonce] = useState(0);

  const pts = useMemo(
    () =>
      Array.from({ length: SAMPLES }, (_, i) => {
        const d = (distance * i) / (SAMPLES - 1);
        return { d, ...destination(place.latitude, place.longitude, bearing, d) };
      }),
    [place, bearing, distance],
  );

  useEffect(() => {
    const ctrl = new AbortController();
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const r = await fetchJSON<{ elevation: number[] }>(
          `https://api.open-meteo.com/v1/elevation?${qs({
            latitude: pts.map((p) => p.latitude.toFixed(4)).join(","),
            longitude: pts.map((p) => p.longitude.toFixed(4)).join(","),
          })}`,
          { signal: ctrl.signal, timeoutMs: 15000 },
        );
        setElev(r.elevation.map((e) => (Number.isFinite(e) ? Math.max(e, 0) : 0)));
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
  }, [pts, nonce]);

  const profile = useMemo(() => {
    if (!elev) return null;
    const r = R_M / (1 - K);
    const eye = elev[0] + height;
    let maxAngle = -Infinity;
    let farVisible = 0;
    const rows = pts.map((p, i) => {
      const dm = p.d * 1000;
      const drop = (dm * dm) / (2 * r);
      const apparent = elev[i] - drop;
      let visible = i === 0;
      if (i > 0) {
        const angle = Math.atan2(apparent - eye, dm);
        visible = angle >= maxAngle;
        if (angle > maxAngle) maxAngle = angle;
        if (visible) farVisible = p.d;
      }
      return { d: p.d, elevation: elev[i], drop, apparent, visible };
    });
    return { rows, eye, farVisible };
  }, [elev, pts, height]);

  const geo = horizonKm(height);
  const refr = horizonKm(height, K);
  const hidden = hiddenMeters(height, distance);

  return (
    <ToolLayout
      aside={
        <>
          <Field label="Altura dos olhos acima do solo" htmlFor="hz-alt" hint="Em metros. A altitude do terreno é somada automaticamente.">
            <input
              id="hz-alt"
              type="number"
              min={0.5}
              max={20000}
              step="any"
              value={height}
              onChange={(e) => setHeight(Math.min(20000, Math.max(0.5, Number(e.target.value) || 0.5)))}
              className={selectClass}
            />
          </Field>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Alturas de exemplo">
            {PRESETS.map((p) => (
              <button
                key={p.h}
                type="button"
                onClick={() => setHeight(p.h)}
                aria-pressed={height === p.h}
                className={cn("rounded-full border border-border px-3 py-1 text-xs hover:border-foreground/40", height === p.h && "border-foreground bg-foreground text-background")}
              >
                {p.l} · {fmtM(p.h)}
              </button>
            ))}
          </div>
          <LocationPicker value={place} onChange={setPlace} label="Lugar" />
          <Field label="Direção do olhar" htmlFor="hz-dir">
            <select id="hz-dir" className={selectClass} value={bearing} onChange={(e) => setBearing(Number(e.target.value))}>
              {DIRS.map(([v, l]) => (
                <option key={v} value={v}>
                  {l} ({v}°)
                </option>
              ))}
            </select>
          </Field>
          <Field label={`Distância do perfil: ${distance} km`} htmlFor="hz-dist">
            <input id="hz-dist" type="range" min={10} max={300} step={10} value={distance} onChange={(e) => setDistance(Number(e.target.value))} className="accent-[var(--ink)]" />
          </Field>
        </>
      }
    >
      <Panel>
        <InsightGrid>
          <Insight label="Distância até o horizonte" value={formatKm(refr)}>
            Com a refração atmosférica padrão. Sem ar, seriam {formatKm(geo)}.
          </Insight>
          <Insight label={`Escondido pela curvatura a ${distance} km`} value={fmtM(hidden)}>
            A base de qualquer coisa a essa distância fica atrás da Terra até essa altura.
          </Insight>
          <Insight label="Área até o horizonte" value={`${Math.round(Math.PI * refr * refr).toLocaleString("pt-BR")} km²`}>
            Um círculo ideal, sem relevo no caminho.
          </Insight>
        </InsightGrid>
      </Panel>

      <DataState status={status} error={error} variant="explorador" loadingText="Gatlas está medindo o relevo..." onRetry={() => setNonce((n) => n + 1)}>
        {profile && (
          <>
            <Panel title={`Perfil de relevo rumo ao ${DIRS.find((d) => d[0] === bearing)?.[1].toLowerCase()}`}>
              <Profile rows={profile.rows} eye={profile.eye} distance={distance} />
              <InsightGrid className="mt-5">
                <Insight label="Terreno visível mais distante" value={formatKm(profile.farVisible)}>
                  Último ponto do perfil que não fica escondido atrás de um relevo mais próximo ou da curvatura.
                </Insight>
                <Insight label="Altitude do ponto de observação" value={fmtM(profile.rows[0].elevation)}>
                  Olhos a {fmtM(profile.eye)} acima do nível do mar.
                </Insight>
                <Insight label="Ponto mais alto do perfil" value={fmtM(Math.max(...profile.rows.map((r) => r.elevation)))} />
              </InsightGrid>
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <ResultMeta source="Open-Meteo Elevation (Copernicus DEM 90 m)" fetchedAt={fetchedAt} />
                <ResultActions
                  expedition="horizonte"
                  saveTitle={`Horizonte a ${formatKm(refr)}`}
                  saveDetail={`De ${fmtM(height)} de altura em ${place.name}; terreno visível até ${formatKm(profile.farVisible)} na direção ${bearing}°`}
                  card={{
                    title: `Daqui, o horizonte está a ${formatKm(refr)}`,
                    lines: [`Olhos a ${fmtM(height)} do solo em ${place.name}`, `A ${distance} km, ${fmtM(hidden)} ficam escondidos pela curvatura`],
                    source: "Gatlas · Open-Meteo Elevation",
                  }}
                />
              </div>
            </Panel>
            <Caveat>
              A refração varia com a temperatura e pode estender ou encurtar o horizonte em dias específicos. O modelo de relevo tem 90 m de
              resolução e não inclui prédios nem árvores. A linha de visada considera a curvatura com coeficiente de refração 0,13.
            </Caveat>
            <AccessibleDataTable
              caption="Perfil de relevo"
              rows={profile.rows.filter((_, i) => i % 5 === 0)}
              rowKey={(r) => String(r.d)}
              columns={[
                { key: "d", header: "Distância", align: "right", cell: (r) => formatKm(r.d) },
                { key: "e", header: "Altitude", align: "right", cell: (r) => fmtM(r.elevation) },
                { key: "c", header: "Queda pela curvatura", align: "right", cell: (r) => fmtM(r.drop) },
                { key: "v", header: "Visível", cell: (r) => (r.visible ? "sim" : "não") },
              ]}
            />
          </>
        )}
      </DataState>
    </ToolLayout>
  );
}

function Profile({ rows, eye, distance }: { rows: { d: number; apparent: number; visible: boolean }[]; eye: number; distance: number }) {
  const w = 900;
  const h = 300;
  const pad = { l: 56, r: 16, t: 16, b: 34 };
  const minY = Math.min(0, ...rows.map((r) => r.apparent)) - 20;
  const maxY = Math.max(eye, ...rows.map((r) => r.apparent)) * 1.12 + 20;
  const x = (d: number) => pad.l + (d / distance) * (w - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - minY) / (maxY - minY)) * (h - pad.t - pad.b);
  const area = `M${x(0)},${y(minY)} ${rows.map((r) => `L${x(r.d).toFixed(1)},${y(r.apparent).toFixed(1)}`).join(" ")} L${x(distance)},${y(minY)} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * distance);
  const yTicks = [0, 0.5, 1].map((t) => minY + 20 + t * (maxY - minY - 40));

  return (
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label="Perfil de relevo com a curvatura da Terra aplicada; trechos visíveis destacados" className="h-auto w-full">
      {yTicks.map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={w - pad.r} y1={y(v)} y2={y(v)} stroke="currentColor" strokeOpacity="0.08" />
          <text x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" className="fill-muted-foreground tabular">
            {Math.round(v)} m
          </text>
        </g>
      ))}
      <path d={area} className="fill-[#dde8cd] dark:fill-[#2b3a2c]" />
      {rows.slice(1).map((r, i) =>
        r.visible ? <line key={i} x1={x(rows[i].d)} x2={x(r.d)} y1={y(rows[i].apparent)} y2={y(r.apparent)} stroke="#3d6930" strokeWidth="3" strokeLinecap="round" /> : null,
      )}
      <path d={rows.map((r, i) => `${i ? "L" : "M"}${x(r.d).toFixed(1)},${y(r.apparent).toFixed(1)}`).join("")} fill="none" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1" />
      <circle cx={x(0)} cy={y(eye)} r="5" fill="#a48a50" />
      <text x={x(0) + 9} y={y(eye) - 8} fontSize="12" className="fill-foreground">
        Você
      </text>
      {ticks.map((d) => (
        <text key={d} x={x(d)} y={h - 10} textAnchor="middle" fontSize="11" className="fill-muted-foreground tabular">
          {Math.round(d)} km
        </text>
      ))}
    </svg>
  );
}
