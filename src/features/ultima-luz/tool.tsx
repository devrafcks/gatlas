"use client";

import { useEffect, useMemo, useState } from "react";
import { geoCircle } from "d3-geo";
import * as Astronomy from "astronomy-engine";
import { Pause, Play, RotateCcw, Sun, Moon, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, Field } from "@/components/expedition/tool-layout";
import { WorldMap } from "@/components/expedition/world-map";
import { Insight, InsightGrid } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { subPoint, sunAltitude, sunDay, seasons } from "@/lib/astro";
import { formatDuration, formatTime, formatDateTime, tzOffsetMinutes } from "@/lib/dates";
import { formatLatLon, placeLabel, type Place } from "@/lib/geo";
import { EXAMPLE_PLACES } from "@/lib/geocode";

const DEFAULTS: Place[] = [EXAMPLE_PLACES[0], EXAMPLE_PLACES[3]];

function toLocalInput(d: Date) {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}

function startOfLocalDay(date: Date, timeZone: string) {
  const off = tzOffsetMinutes(date, timeZone);
  const local = new Date(date.getTime() + off * 60000);
  const midnightLocal = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate());
  return new Date(midnightLocal - off * 60000);
}

function cityState(place: Place, instant: Date) {
  const tz = place.timezone ?? "UTC";
  const alt = sunAltitude(instant, place.latitude, place.longitude);
  const day = sunDay(startOfLocalDay(instant, tz), place.latitude, place.longitude);
  const phase = alt > 0 ? "Dia" : alt > -6 ? "Crepúsculo civil" : alt > -12 ? "Crepúsculo náutico" : alt > -18 ? "Crepúsculo astronômico" : "Noite";
  return { tz, alt, day, phase };
}

export default function UltimaLuzTool() {
  const [base, setBase] = useState<Date | null>(null);
  const [offsetMin, setOffsetMin] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [cities, setCities] = useState<Place[]>(DEFAULTS);

  useEffect(() => {
    const t = window.setTimeout(() => setBase(new Date()), 0);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setOffsetMin((m) => (m >= 24 * 60 ? -24 * 60 : m + 20)), 250);
    return () => window.clearInterval(id);
  }, [playing]);

  const instant = useMemo(() => (base ? new Date(base.getTime() + offsetMin * 60000) : null), [base, offsetMin]);
  const sun = useMemo(() => (instant ? subPoint(Astronomy.Body.Sun, instant) : null), [instant]);
  const states = useMemo(() => (instant ? cities.map((c) => ({ place: c, ...cityState(c, instant) })) : []), [cities, instant]);
  const yearSeasons = useMemo(() => (instant ? seasons(instant.getUTCFullYear()) : []), [instant]);

  if (!instant || !sun) return <div className="min-h-[30rem] animate-pulse rounded-3xl bg-muted/50" aria-hidden />;

  const anti: [number, number] = [sun.longitude + 180, -sun.latitude];
  const bands = [90, 84, 78, 72].map((r) => geoCircle().center(anti).radius(r)());

  return (
    <ToolLayout
      aside={
        <>
          <Field label="Instante" htmlFor="ul-dt" hint="Hora do seu relógio. O mapa mostra o mesmo instante para o mundo todo.">
            <Input
              id="ul-dt"
              type="datetime-local"
              value={toLocalInput(instant)}
              onChange={(e) => {
                const d = new Date(e.target.value);
                if (!Number.isNaN(d.getTime())) {
                  setBase(d);
                  setOffsetMin(0);
                }
              }}
            />
          </Field>
          <div className="grid gap-2">
            <p className="text-sm font-medium" id="ul-slider">
              Avançar ou voltar ({offsetMin > 0 ? "+" : ""}
              {formatDuration(Math.abs(offsetMin) / 60)})
            </p>
            <Slider
              aria-labelledby="ul-slider"
              min={-24 * 60}
              max={24 * 60}
              step={10}
              value={[offsetMin]}
              onValueChange={(v) => setOffsetMin(Array.isArray(v) ? v[0] : v)}
            />
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => setPlaying((p) => !p)} aria-pressed={playing}>
                {playing ? <Pause /> : <Play />} {playing ? "Pausar" : "Animar o dia"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setPlaying(false);
                  setOffsetMin(0);
                  setBase(new Date());
                }}
              >
                <RotateCcw /> Agora
              </Button>
            </div>
          </div>
          <div className="grid gap-2">
            <p className="text-sm font-medium">Saltar para</p>
            <div className="flex flex-wrap gap-1.5">
              {yearSeasons.map((s) => (
                <button
                  key={s.name}
                  type="button"
                  onClick={() => {
                    setPlaying(false);
                    setOffsetMin(0);
                    setBase(s.date);
                  }}
                  className="rounded-full border border-border bg-card px-2.5 py-1 text-xs hover:border-foreground/40"
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>
          <LocationPicker
            value={null}
            label={cities.length >= 3 ? "Comparação cheia (3 cidades)" : "Adicionar cidade para comparar"}
            allowGeolocation
            onChange={(p) => setCities((c) => [...c.filter((x) => x.name !== p.name), p].slice(-3))}
          />
        </>
      }
    >
      <Panel>
        <WorldMap label={`Mapa do dia e da noite em ${formatDateTime(instant)}. O Sol está a pino sobre ${formatLatLon(sun.latitude, sun.longitude, 1)}.`}>
          {({ path, projection }) => {
            const s = projection([sun.longitude, sun.latitude]);
            return (
              <g>
                {bands.map((b, i) => (
                  <path key={i} d={path(b) ?? ""} fill="#101a16" fillOpacity={i === 3 ? 0.42 : 0.13} />
                ))}
                <path d={path(bands[0]) ?? ""} fill="none" stroke="#c9ae6e" strokeWidth="1.2" />
                {s && (
                  <g transform={`translate(${s[0]} ${s[1]})`}>
                    <circle r="11" fill="#f2cf74" fillOpacity="0.35" />
                    <circle r="6" fill="#e9b949" stroke="#fffcf4" strokeWidth="1.5" />
                  </g>
                )}
                {states.map(({ place, alt }) => {
                  const p = projection([place.longitude, place.latitude]);
                  if (!p) return null;
                  return (
                    <g key={place.name} transform={`translate(${p[0]} ${p[1]})`}>
                      <circle r="4.5" fill={alt > 0 ? "#293b33" : "#fffcf4"} stroke={alt > 0 ? "#fffcf4" : "#293b33"} strokeWidth="1.5" />
                      <text x="8" y="4" className="fill-foreground text-[12px] font-semibold [paint-order:stroke] stroke-card" strokeWidth="3">
                        {place.name}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          }}
        </WorldMap>
        <p className="mt-3 text-sm text-muted-foreground">
          {formatDateTime(instant)} no seu relógio. Faixas escuras: crepúsculos civil, náutico e astronômico. Ponto dourado: Sol a
          pino em <span className="font-mono tabular">{formatLatLon(sun.latitude, sun.longitude, 1)}</span>.
        </p>
      </Panel>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {states.map(({ place, tz, alt, day, phase }) => (
          <Panel key={place.name} className="relative">
            <button
              type="button"
              aria-label={`Remover ${place.name}`}
              onClick={() => setCities((c) => c.filter((x) => x.name !== place.name))}
              className="absolute top-4 right-4 grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              {alt > 0 ? <Sun className="size-4 text-planeta" aria-hidden /> : <Moon className="size-4 text-universo" aria-hidden />}
              {phase}
            </p>
            <h3 className="mt-1 pr-8 font-display text-2xl font-semibold">{placeLabel(place)}</h3>
            <p className="font-mono text-3xl tabular">{formatTime(instant, tz)}</p>
            <InsightGrid className="mt-4 !grid-cols-2">
              <Insight label="Nascer do Sol" value={day.sunrise ? formatTime(day.sunrise, tz) : "—"} />
              <Insight label="Pôr do Sol" value={day.sunset ? formatTime(day.sunset, tz) : "—"} />
              <Insight label="Duração do dia" value={day.dayHours ? formatDuration(day.dayHours) : day.polar === "day" ? "24 h" : day.polar === "night" ? "0 h" : "—"}>
                {day.polar === "day" && "Dia polar: o Sol não se põe."}
                {day.polar === "night" && "Noite polar: o Sol não nasce."}
              </Insight>
              <Insight label="Altura do Sol" value={`${alt.toFixed(1)}°`} />
            </InsightGrid>
          </Panel>
        ))}
      </div>

      <AccessibleDataTable
        caption="Dia e noite nas cidades escolhidas"
        rows={states}
        rowKey={(r) => r.place.name}
        columns={[
          { key: "c", header: "Cidade", cell: (r) => r.place.name },
          { key: "t", header: "Hora local", cell: (r) => formatTime(instant, r.tz) },
          { key: "s", header: "Estado", cell: (r) => r.phase },
          { key: "r", header: "Nascer", cell: (r) => (r.day.sunrise ? formatTime(r.day.sunrise, r.tz) : "—") },
          { key: "p", header: "Pôr", cell: (r) => (r.day.sunset ? formatTime(r.day.sunset, r.tz) : "—") },
        ]}
      />

      <ResultActions
        expedition="ultima-luz"
        saveTitle={`Última Luz em ${formatDateTime(instant)}`}
        saveDetail={states.map((s) => `${s.place.name}: ${s.phase}`).join(" · ")}
        card={{
          title: `Neste instante, o Sol está a pino sobre ${formatLatLon(sun.latitude, sun.longitude, 1)}`,
          lines: states.map((s) => `${s.place.name}: ${s.phase.toLowerCase()}, ${formatTime(instant, s.tz)}`),
          source: "Astronomy Engine · cálculo local",
        }}
      />
    </ToolLayout>
  );
}
