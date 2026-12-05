"use client";

/* eslint-disable @next/next/no-img-element -- NASA GIBS snapshots, public domain, generated on request */
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Panel, Field, selectClass } from "@/components/expedition/tool-layout";
import { Input } from "@/components/ui/input";
import { Caveat } from "@/components/expedition/insight";
import { ResultActions } from "@/components/expedition/share";
import { formatDateLong, toISODate } from "@/lib/dates";

export interface Region {
  name: string;
  /** [minLat, minLon, maxLat, maxLon] */
  bbox: [number, number, number, number];
}

export const REGIONS: Region[] = [
  { name: "Arco do desmatamento, Rondônia", bbox: [-11.5, -64.5, -8.5, -60.5] },
  { name: "Pantanal", bbox: [-20, -58.5, -16, -54.5] },
  { name: "Mar de Aral", bbox: [43, 57.5, 47.2, 62.5] },
  { name: "Delta do Nilo", bbox: [29.5, 29, 32, 33] },
  { name: "Himalaia e Everest", bbox: [26.5, 84.5, 29.5, 89] },
  { name: "Lagoa dos Patos", bbox: [-32.6, -53.5, -29.5, -49.8] },
  { name: "Grande Barreira de Coral", bbox: [-20.5, 145.5, -15.5, 150.5] },
  { name: "Saara, Olho do Saara", bbox: [19.5, -13, 22.5, -9] },
];

export function daysAgo(n: number) {
  return toISODate(new Date(Date.now() - n * 86400000));
}

function dims(region: Region, width = 1024) {
  const [s, w, n, e] = region.bbox;
  const height = Math.round((width * (n - s)) / ((e - w) * Math.cos((((s + n) / 2) * Math.PI) / 180)));
  return { width, height: Math.min(Math.max(height, 256), 1400) };
}

function snapshot(region: Region, date: string) {
  const [s, w, n, e] = region.bbox;
  const { width, height } = dims(region);
  const params = new URLSearchParams({
    REQUEST: "GetSnapshot",
    TIME: date,
    BBOX: `${s},${w},${n},${e}`,
    CRS: "EPSG:4326",
    LAYERS: "MODIS_Terra_CorrectedReflectance_TrueColor,Coastlines_15m",
    WRAP: "day,x",
    FORMAT: "image/jpeg",
    WIDTH: String(width),
    HEIGHT: String(height),
  });
  return `https://wvs.earthdata.nasa.gov/api/v1/snapshot?${params}`;
}

function worldviewUrl(region: Region, date: string) {
  const [s, w, n, e] = region.bbox;
  return `https://worldview.earthdata.nasa.gov/?v=${w},${s},${e},${n}&t=${date}`;
}

export function EarthSection({ region, setRegion, dateB, setDateB }: { region: Region; setRegion: (r: Region) => void; dateB: string; setDateB: (d: string) => void }) {
  const [dateA, setDateA] = useState(() => toISODate(new Date(Date.UTC(new Date().getUTCFullYear() - 5, 7, 15))));
  const [split, setSplit] = useState(50);
  const [loaded, setLoaded] = useState<Record<string, "ok" | "error">>({});
  const srcA = snapshot(region, dateA);
  const srcB = snapshot(region, dateB);
  const max = daysAgo(1);
  const preset = REGIONS.findIndex((r) => r.name === region.name);

  return (
    <div className="grid gap-4">
      <Panel>
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="Região" htmlFor="gt-reg">
            <select id="gt-reg" className={selectClass} value={preset} onChange={(e) => setRegion(REGIONS[Number(e.target.value)])}>
              {preset === -1 && <option value={-1}>{region.name}</option>}
              {REGIONS.map((r, i) => (
                <option key={r.name} value={i}>
                  {r.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Data A (antes)" htmlFor="gt-da">
            <Input id="gt-da" type="date" min="2000-03-01" max={max} value={dateA} onChange={(e) => e.target.value && setDateA(e.target.value)} />
          </Field>
          <Field label="Data B (depois)" htmlFor="gt-db">
            <Input id="gt-db" type="date" min="2000-03-01" max={max} value={dateB} onChange={(e) => e.target.value && setDateB(e.target.value)} />
          </Field>
        </div>

        <figure className="mt-5">
          <div className="relative overflow-hidden rounded-2xl bg-[#0f1530]" style={{ aspectRatio: `${dims(region).width} / ${dims(region).height}` }}>
            <img
              src={srcB}
              alt={`Imagem de satélite de ${region.name} em ${formatDateLong(dateB)}`}
              className="absolute inset-0 size-full object-cover"
              onLoad={() => setLoaded((m) => ({ ...m, [srcB]: "ok" }))}
              onError={() => setLoaded((m) => ({ ...m, [srcB]: "error" }))}
            />
            <img
              src={srcA}
              alt={`Imagem de satélite de ${region.name} em ${formatDateLong(dateA)}`}
              className="absolute inset-0 size-full object-cover"
              style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
              onLoad={() => setLoaded((m) => ({ ...m, [srcA]: "ok" }))}
              onError={() => setLoaded((m) => ({ ...m, [srcA]: "error" }))}
            />
            <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-[#f4f6fb]" style={{ left: `${split}%` }} aria-hidden />
            <span className="absolute top-3 left-3 rounded-full bg-black/55 px-2.5 py-1 font-mono text-xs text-white tabular">{dateA}</span>
            <span className="absolute top-3 right-3 rounded-full bg-black/55 px-2.5 py-1 font-mono text-xs text-white tabular">{dateB}</span>
            {(!loaded[srcA] || !loaded[srcB]) && (
              <p className="absolute inset-x-0 bottom-3 text-center text-xs text-white/80">A NASA está montando as imagens, isso pode levar alguns segundos...</p>
            )}
          </div>
          <label className="mt-3 flex items-center gap-3 text-sm">
            <span className="shrink-0 font-medium">Comparar</span>
            <input type="range" min={0} max={100} value={split} onChange={(e) => setSplit(Number(e.target.value))} className="w-full accent-[var(--ink)]" aria-valuetext={`${split}% da data A visível`} />
          </label>
          <figcaption className="mt-2 text-xs text-muted-foreground">MODIS Terra, cor verdadeira corrigida, com linhas de costa. NASA GIBS / Worldview.</figcaption>
        </figure>

        {(loaded[srcA] === "error" || loaded[srcB] === "error") && (
          <p className="mt-3 text-sm text-destructive" role="alert">
            Uma das imagens não carregou. Talvez não haja cobertura nessa data; tente um dia próximo.
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <a href={worldviewUrl(region, dateB)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
            Abrir no NASA Worldview <ExternalLink className="size-3.5" aria-hidden />
          </a>
          <ResultActions
            expedition="gatelite"
            saveTitle={`${region.name}: ${dateA} e ${dateB}`}
            saveDetail="Comparação de imagens MODIS Terra"
            card={{ title: region.name, lines: [`Vista de cima em ${formatDateLong(dateA)} e ${formatDateLong(dateB)}`], source: "NASA GIBS" }}
          />
        </div>
      </Panel>
      <Caveat>
        Nuvens são parte da imagem: em regiões tropicais, escolha datas da estação seca. A resolução do MODIS é de 250 m por pixel, boa para
        paisagens, não para ruas. Faixas pretas indicam áreas fora da passagem do satélite naquele dia.
      </Caveat>
    </div>
  );
}
