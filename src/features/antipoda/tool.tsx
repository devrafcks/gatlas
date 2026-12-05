"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeftRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, useUrlParams } from "@/components/expedition/tool-layout";
import { WorldMap } from "@/components/expedition/world-map";
import { Insight, InsightGrid, Caveat } from "@/components/expedition/insight";
import { DiscoveryStamp } from "@/components/expedition/discovery-stamp";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { useWorld } from "@/lib/world";
import { EARTH_RADIUS_KM, coarse, formatCoord, formatKm, formatLatLon, hemispheres, placeLabel, type Place } from "@/lib/geo";
import { antipodeOf, classify, solarTime } from "./lib";

const DEFAULT: Place = { name: "Madri", latitude: 40.42, longitude: -3.7, country: "Espanha", countryCode: "ES", timezone: "Europe/Madrid" };

export default function AntipodaTool() {
  const url = useUrlParams();
  const [place, setPlace] = useState<Place>(() => {
    const lat = Number(url.get("lat"));
    const lon = Number(url.get("lon"));
    if (url.get("lat") && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180) {
      return { name: formatLatLon(lat, lon), latitude: lat, longitude: lon };
    }
    return DEFAULT;
  });
  const { world } = useWorld();
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const t = window.setTimeout(() => setNow(new Date()), 0);
    return () => window.clearTimeout(t);
  }, []);

  const anti = useMemo(() => antipodeOf(place.latitude, place.longitude), [place]);
  const origin = world ? classify(world, place.latitude, place.longitude) : null;
  const target = world ? classify(world, anti.latitude, anti.longitude) : null;

  const invert = () =>
    setPlace({ name: `Antípoda de ${place.name}`, latitude: anti.latitude, longitude: anti.longitude });

  const originLabel = placeLabel(place);
  const targetLabel = target ? (target.kind === "land" ? target.name : `${target.name} (aprox.)`) : "…";
  const hA = hemispheres(place.latitude, place.longitude);
  const hB = hemispheres(anti.latitude, anti.longitude);

  return (
    <ToolLayout
      aside={
        <>
          <LocationPicker value={place} onChange={setPlace} label="Ponto de partida" />
          <Button variant="outline" onClick={invert}>
            <ArrowLeftRight /> Inverter a travessia
          </Button>
          <p className="text-xs leading-relaxed text-muted-foreground">
            O cálculo acontece no seu navegador. O lugar escolhido só entra no link se você decidir compartilhá-lo.
          </p>
        </>
      }
    >
      <Panel>
        <WorldMap label={`Mapa com ${originLabel} e seu antípoda, ${targetLabel}`}>
          {({ projection }) => {
            const a = projection([place.longitude, place.latitude]);
            const b = projection([anti.longitude, anti.latitude]);
            if (!a || !b) return null;
            return (
              <g>
                <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} className="stroke-gold-ink" strokeWidth="1.4" strokeDasharray="2 5" strokeLinecap="round" />
                <g transform={`translate(${a[0]} ${a[1]})`}>
                  <circle r="7" className="fill-ink stroke-paper" strokeWidth="2" />
                  <text y="-13" textAnchor="middle" className="fill-foreground text-[13px] font-semibold">Partida</text>
                </g>
                <g transform={`translate(${b[0]} ${b[1]})`}>
                  <circle r="7" className="fill-planeta stroke-paper" strokeWidth="2" />
                  <circle r="13" fill="none" className="stroke-planeta" strokeWidth="1.2" strokeDasharray="2 3" />
                  <text y="-18" textAnchor="middle" className="fill-foreground text-[13px] font-semibold">Antípoda</text>
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Panel>

      <Panel>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Atravessando a Terra a partir de {originLabel}, você sairia em</p>
            <p className="mt-1 font-display text-3xl font-semibold sm:text-4xl" aria-live="polite">
              {target ? target.name : "calculando…"}
            </p>
            {target && (
              <p className="mt-1 text-muted-foreground">
                {target.kind === "land"
                  ? "Terra firme, dentro das fronteiras desse país."
                  : "Água. É o caso mais comum: só cerca de 4% da superfície do planeta é terra com terra também do outro lado."}
              </p>
            )}
          </div>
          {target && <DiscoveryStamp date={formatLatLon(anti.latitude, anti.longitude, 1)} />}
        </div>

        <InsightGrid className="mt-6">
          <Insight label="Coordenadas do antípoda" value={<span className="font-mono text-xl">{formatLatLon(anti.latitude, anti.longitude)}</span>}>
            Latitude invertida, longitude deslocada 180°.
          </Insight>
          <Insight label="Hemisférios" value={`${hA.ns} → ${hB.ns}`}>
            {hA.ew} → {hB.ew}.
          </Insight>
          <Insight label="Distância pela superfície" value={formatKm(Math.PI * EARTH_RADIUS_KM)}>
            Metade da circunferência, por qualquer caminho. Em linha reta pelo centro: {formatKm(2 * EARTH_RADIUS_KM)}.
          </Insight>
          {now && (
            <Insight label="Hora solar agora" value={`${solarTime(now, place.longitude)} → ${solarTime(now, anti.longitude)}`}>
              Hora solar média, sempre 12 h de diferença. O fuso oficial pode variar.
            </Insight>
          )}
          {origin && (
            <Insight label="Ponto de partida" value={origin.name}>
              {origin.kind === "land" ? "Em terra." : "Na água (aproximado)."}
            </Insight>
          )}
        </InsightGrid>

        {target?.approximate && (
          <Caveat className="mt-6">
            O nome do oceano é aproximado. Na escala do mapa (1:110m) ilhas pequenas não aparecem, então o ponto pode estar perto
            de terra que o mapa não mostra.
          </Caveat>
        )}

        <div className="mt-6">
          <ResultActions
            expedition="antipoda"
            params={{ lat: String(coarse(place.latitude)), lon: String(coarse(place.longitude)) }}
            sensitive={["lat", "lon"]}
            saveTitle={`Antípoda de ${place.name}`}
            saveDetail={`${targetLabel} · ${formatLatLon(anti.latitude, anti.longitude)}`}
            card={{
              title: `Do outro lado de ${place.name}: ${targetLabel}`,
              lines: [formatLatLon(anti.latitude, anti.longitude), `${formatKm(Math.PI * EARTH_RADIUS_KM)} pela superfície`],
              source: "Cálculo local · Natural Earth",
            }}
          />
        </div>
      </Panel>

      <AccessibleDataTable
        caption="Ponto de partida e antípoda"
        rows={[
          { k: "Partida", lat: place.latitude, lon: place.longitude, s: origin?.name ?? "" },
          { k: "Antípoda", lat: anti.latitude, lon: anti.longitude, s: targetLabel },
        ]}
        rowKey={(r) => r.k}
        columns={[
          { key: "k", header: "Ponto", cell: (r) => r.k },
          { key: "lat", header: "Latitude", cell: (r) => formatCoord(r.lat, "lat", 3) },
          { key: "lon", header: "Longitude", cell: (r) => formatCoord(r.lon, "lon", 3) },
          { key: "s", header: "Superfície", cell: (r) => r.s },
        ]}
      />
    </ToolLayout>
  );
}
