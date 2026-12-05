"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Download, ImageDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, Field, useUrlParams, replaceUrlParams } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { Insight, InsightGrid, Caveat } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { EXAMPLE_PLACES } from "@/lib/geocode";
import { formatDateLong, todayISO, zonedToUtc, isValidTimeZone, formatUtcOffset, tzOffsetMinutes } from "@/lib/dates";
import { moonAt } from "@/lib/astro";
import { formatLatLon, type Place } from "@/lib/geo";
import { loadSky, makeHorizonTransform, bodyPositions, sunPosition, starColor, skyLabel, CONSTELLATION_PT, STAR_PT, type SkyData } from "./sky";

const W = 800;
const H = 1040;
const CX = 400;
const CY = 410;
const R = 340;
const RAD = Math.PI / 180;
const CARDINALS = [
  { az: 0, l: "N" },
  { az: 90, l: "L" },
  { az: 180, l: "S" },
  { az: 270, l: "O" },
];

function project(alt: number, az: number) {
  const r = R * Math.tan(((90 - alt) * RAD) / 2);
  return [CX - r * Math.sin(az * RAD), CY - r * Math.cos(az * RAD)] as const;
}

function instantFor(date: string, time: string, place: Place) {
  if (place.timezone && isValidTimeZone(place.timezone)) return zonedToUtc(date, time, place.timezone);
  const off = Math.round(place.longitude / 15) * 60;
  const [y, m, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  return new Date(Date.UTC(y, m - 1, d, h, mi) - off * 60000);
}

export default function MesmoCeuTool() {
  const url = useUrlParams();
  const [date, setDate] = useState(() => url.get("data") ?? todayISO());
  const [time, setTime] = useState(() => url.get("hora") ?? "21:00");
  const [place, setPlace] = useState<Place>(EXAMPLE_PLACES[0]);
  const [caption, setCaption] = useState("");
  const [lines, setLines] = useState(true);
  const [names, setNames] = useState(true);
  const [sky, setSky] = useState<SkyData | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    let alive = true;
    loadSky()
      .then((s) => {
        if (!alive) return;
        setSky(s);
        setStatus("success");
      })
      .catch((e) => {
        if (!alive) return;
        setError(e);
        setStatus("error");
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    replaceUrlParams({ data: date, hora: time });
  }, [date, time]);

  const instant = useMemo(() => instantFor(date, time, place), [date, time, place]);

  const scene = useMemo(() => {
    if (!sky || !instant || Number.isNaN(instant.getTime())) return null;
    const tf = makeHorizonTransform(instant, place.latitude, place.longitude);
    const stars = sky.stars
      .map(([ra, dec, mag, bv, name]) => ({ ...tf(ra, dec), mag, bv, name }))
      .filter((s) => s.alt > 0);
    const segments: string[] = [];
    const labels: { id: string; name: string; x: number; y: number }[] = [];
    for (const c of sky.constellations) {
      let sx = 0;
      let sy = 0;
      let n = 0;
      for (const line of c.lines) {
        let d = "";
        let prevUp = false;
        for (const [ra, dec] of line) {
          const h = tf(ra, dec);
          const up = h.alt > -8;
          const [x, y] = project(Math.max(h.alt, -8), h.az);
          d += `${up && prevUp ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
          prevUp = up;
          if (h.alt > 3) {
            sx += x;
            sy += y;
            n++;
          }
        }
        segments.push(d);
      }
      if (n >= 2) labels.push({ id: c.id, name: CONSTELLATION_PT[c.id] ?? c.name, x: sx / n, y: sy / n });
    }
    const uniqueLabels = labels.filter((l, i) => labels.findIndex((o) => o.id === l.id) === i);
    const bodies = bodyPositions(instant, place.latitude, place.longitude);
    const sun = sunPosition(instant, place.latitude, place.longitude);
    const moon = moonAt(instant);
    return { stars, segments, labels: uniqueLabels, bodies, sun, moon };
  }, [sky, instant, place]);

  const download = async (kind: "svg" | "png") => {
    const svg = svgRef.current;
    if (!svg) return;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const font = getComputedStyle(document.body).fontFamily;
    clone.querySelectorAll("text").forEach((t) => t.setAttribute("font-family", font));
    const markup = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([markup], { type: "image/svg+xml" });
    const name = `gatlas-ceu-${date}`;
    if (kind === "svg") {
      trigger(URL.createObjectURL(blob), `${name}.svg`);
      return;
    }
    const img = new Image();
    const src = URL.createObjectURL(blob);
    await new Promise<void>((res, rej) => {
      img.onload = () => res();
      img.onerror = rej;
      img.src = src;
    });
    const scale = 2;
    const canvas = document.createElement("canvas");
    canvas.width = W * scale;
    canvas.height = H * scale;
    canvas.getContext("2d")!.drawImage(img, 0, 0, W * scale, H * scale);
    URL.revokeObjectURL(src);
    canvas.toBlob((b) => b && trigger(URL.createObjectURL(b), `${name}.png`), "image/png");
  };

  const visibleBodies = scene?.bodies.filter((b) => b.alt > 0) ?? [];
  const brightest = scene?.stars.filter((s) => s.name).sort((a, b) => a.mag - b.mag)[0];
  const tzLabel = place.timezone && instant ? formatUtcOffset(tzOffsetMinutes(instant, place.timezone)) : "fuso estimado pela longitude";
  const night = scene ? scene.sun.altitude < -6 : true;

  return (
    <ToolLayout
      aside={
        <>
          <div className="grid grid-cols-[1fr_7rem] gap-3">
            <Field label="Data" htmlFor="mc-data">
              <Input id="mc-data" type="date" min="1800-01-01" max="2200-12-31" value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
            </Field>
            <Field label="Hora local" htmlFor="mc-hora">
              <Input id="mc-hora" type="time" value={time} onChange={(e) => e.target.value && setTime(e.target.value)} />
            </Field>
          </div>
          <LocationPicker value={place} onChange={setPlace} label="Lugar" />
          <Field label="Legenda do pôster" htmlFor="mc-leg" hint="Opcional. Fica só no seu pôster, não é enviada a lugar nenhum.">
            <Input id="mc-leg" value={caption} maxLength={60} onChange={(e) => setCaption(e.target.value)} placeholder="A noite em que tudo começou" />
          </Field>
          <label className="flex items-center justify-between gap-3 text-sm font-medium">
            Linhas das constelações
            <Switch checked={lines} onCheckedChange={setLines} />
          </label>
          <label className="flex items-center justify-between gap-3 text-sm font-medium">
            Nomes
            <Switch checked={names} onCheckedChange={setNames} />
          </label>
        </>
      }
    >
      <DataState status={status} error={error} variant="astronomo" loadingText="Gatlas está alinhando as estrelas...">
        {scene && (
          <>
            <Panel className="grid gap-5 xl:grid-cols-[minmax(0,34rem)_1fr]">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={`Carta celeste de ${place.name} em ${formatDateLong(date)} às ${time}: ${scene.stars.length} estrelas acima do horizonte`}
                className="h-auto w-full rounded-2xl"
              >
                <defs>
                  <radialGradient id="mc-sky" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={night ? "#1b2447" : "#3b4f86"} />
                    <stop offset="100%" stopColor={night ? "#0f1530" : "#26335e"} />
                  </radialGradient>
                  <clipPath id="mc-clip">
                    <circle cx={CX} cy={CY} r={R} />
                  </clipPath>
                </defs>
                <rect width={W} height={H} fill="#141a33" />
                <circle cx={CX} cy={CY} r={R + 18} fill="none" stroke="#a48a50" strokeOpacity="0.5" />
                <circle cx={CX} cy={CY} r={R} fill="url(#mc-sky)" />
                <g clipPath="url(#mc-clip)">
                  {[30, 60].map((alt) => (
                    <circle key={alt} cx={CX} cy={CY} r={R * Math.tan(((90 - alt) * RAD) / 2)} fill="none" stroke="#f1ecdf" strokeOpacity="0.07" />
                  ))}
                  {lines && <path d={scene.segments.join("")} fill="none" stroke="#a9b6e0" strokeOpacity="0.38" strokeWidth="0.9" />}
                  {scene.stars.map((s, i) => {
                    const [x, y] = project(s.alt, s.az);
                    return <circle key={i} cx={x} cy={y} r={Math.max(0.55, 3.6 - s.mag * 0.62)} fill={starColor(s.bv)} />;
                  })}
                  {names &&
                    scene.labels.map((l) => (
                      <text key={l.id} x={l.x} y={l.y} fill="#c7cff0" fillOpacity="0.55" fontSize="11" textAnchor="middle" letterSpacing="1.5">
                        {l.name.toUpperCase()}
                      </text>
                    ))}
                  {names &&
                    scene.stars
                      .filter((s) => s.name && s.mag < 1.6)
                      .map((s) => {
                        const [x, y] = project(s.alt, s.az);
                        return (
                          <text key={s.name} x={x + 6} y={y - 5} fill="#f1ecdf" fillOpacity="0.85" fontSize="12">
                            {STAR_PT[s.name] ?? s.name}
                          </text>
                        );
                      })}
                  {visibleBodies.map((b) => {
                    const [x, y] = project(b.alt, b.az);
                    return (
                      <g key={b.name}>
                        <circle cx={x} cy={y} r={b.name === "Lua" ? 9 : 4.2} fill={b.color} stroke="#141a33" strokeWidth="1" />
                        {names && (
                          <text x={x + (b.name === "Lua" ? 13 : 8)} y={y + 4} fill={b.color} fontSize="13" fontWeight="600">
                            {b.name}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
                <circle cx={CX} cy={CY} r={R} fill="none" stroke="#a48a50" strokeWidth="1.5" />
                {CARDINALS.map((c) => {
                  const x = CX - (R + 9) * Math.sin(c.az * RAD);
                  const y = CY - (R + 9) * Math.cos(c.az * RAD);
                  return (
                    <text key={c.l} x={x} y={y + 4} fill="#c9ae6e" fontSize="13" fontWeight="600" textAnchor="middle">
                      {c.l}
                    </text>
                  );
                })}
                <text x={CX} y={830} fill="#f5f0e4" fontSize="34" fontWeight="600" textAnchor="middle">
                  {caption || `O céu de ${place.name}`}
                </text>
                <text x={CX} y={872} fill="#d9d3c2" fontSize="18" textAnchor="middle">
                  {formatDateLong(date)} · {time}
                </text>
                <text x={CX} y={902} fill="#aab6aa" fontSize="14" textAnchor="middle" letterSpacing="1">
                  {formatLatLon(place.latitude, place.longitude)}
                </text>
                <line x1={CX - 60} x2={CX + 60} y1={942} y2={942} stroke="#a48a50" strokeOpacity="0.6" />
                <text x={CX} y={980} fill="#a48a50" fontSize="15" textAnchor="middle">
                  gatlas.
                </text>
              </svg>
              <div className="grid content-start gap-5">
                <InsightGrid className="sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                  <Insight label="Estrelas acima do horizonte" value={scene.stars.length}>
                    Até magnitude 5, o limite de um céu escuro sem poluição luminosa.
                  </Insight>
                  <Insight label="O Sol estava" value={<span className="text-xl">{skyLabel(scene.sun.altitude)}</span>}>
                    {scene.sun.altitude > -6
                      ? "Com tanta luz, quase nenhuma estrela seria visível. O mapa mostra onde elas estavam."
                      : `${Math.abs(scene.sun.altitude).toFixed(0)}° abaixo do horizonte.`}
                  </Insight>
                  <Insight label="Lua" value={<span className="text-xl">{scene.moon.name}</span>}>
                    {Math.round(scene.moon.illumination * 100)}% iluminada
                    {scene.bodies[0].alt > 0 ? ", acima do horizonte." : ", abaixo do horizonte."}
                  </Insight>
                  {brightest && (
                    <Insight label="Estrela mais brilhante no céu" value={<span className="text-xl">{STAR_PT[brightest.name] ?? brightest.name}</span>}>
                      Magnitude {brightest.mag.toLocaleString("pt-BR")}, a {brightest.alt.toFixed(0)}° de altura.
                    </Insight>
                  )}
                </InsightGrid>
                <p className="font-mono text-[0.72rem] text-muted-foreground">
                  Horário: {time} ({tzLabel}) · Instante UTC: {instant!.toISOString().slice(0, 16).replace("T", " ")}
                </p>
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => download("png")}>
                    <ImageDown /> Baixar pôster PNG
                  </Button>
                  <Button variant="outline" onClick={() => download("svg")}>
                    <Download /> SVG
                  </Button>
                  <ResultActions
                    expedition="mesmo-ceu"
                    params={{ data: date, hora: time }}
                    sensitive={["data", "hora"]}
                    saveTitle={`O céu de ${place.name}`}
                    saveDetail={`${formatDateLong(date)}, ${time}: ${scene.stars.length} estrelas, ${scene.moon.name.toLowerCase()}`}
                    card={{
                      title: caption || `O céu de ${place.name}`,
                      lines: [`${formatDateLong(date)} · ${time}`, `${scene.stars.length} estrelas acima do horizonte · ${scene.moon.name}`],
                      source: "Astronomy Engine · d3-celestial",
                    }}
                  />
                </div>
              </div>
            </Panel>

            <Caveat>
              Cálculo local com o Astronomy Engine, incluindo precessão e refração. Não considera nuvens, relevo nem poluição luminosa; em
              cidades grandes, apenas as estrelas mais brilhantes aparecem a olho nu. Norte no topo e leste à esquerda, como se você
              olhasse para cima.
            </Caveat>

            <AccessibleDataTable
              caption="Astros acima do horizonte"
              rows={[
                ...visibleBodies.map((b) => ({ name: b.name, alt: b.alt, az: b.az, mag: b.mag })),
                ...scene.stars.filter((s) => s.name && s.mag < 2).map((s) => ({ name: STAR_PT[s.name] ?? s.name, alt: s.alt, az: s.az, mag: s.mag })),
              ]}
              rowKey={(r) => r.name}
              columns={[
                { key: "n", header: "Astro", cell: (r) => r.name },
                { key: "a", header: "Altura", align: "right", cell: (r) => `${r.alt.toFixed(0)}°` },
                { key: "z", header: "Azimute", align: "right", cell: (r) => `${r.az.toFixed(0)}°` },
                { key: "m", header: "Magnitude", align: "right", cell: (r) => r.mag.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) },
              ]}
            />
          </>
        )}
      </DataState>
    </ToolLayout>
  );
}

function trigger(href: string, name: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
