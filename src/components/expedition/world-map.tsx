"use client";

import { useMemo } from "react";
import { geoEqualEarth, geoGraticule10, geoPath, type GeoPath, type GeoProjection } from "d3-geo";
import { useWorld, type WorldData } from "@/lib/world";
import { cn } from "@/lib/utils";

export const MAP_W = 960;
export const MAP_H = 468;

export interface MapLayerProps {
  projection: GeoProjection;
  path: GeoPath;
  world: WorldData;
}

interface WorldMapProps {
  label: string;
  className?: string;
  /** Fill countries individually (for choropleths). */
  countryFill?: (id: string | undefined, name: string) => string | undefined;
  children?: (layer: MapLayerProps) => React.ReactNode;
}

/**
 * Engraved world plate: Equal Earth projection, Natural Earth 1:110m,
 * hairline graticule. Layers draw on top through a render prop. The map is
 * labelled for assistive tech; every expedition also renders a text table.
 */
export function WorldMap({ label, className, countryFill, children }: WorldMapProps) {
  const { world, error } = useWorld();
  const projection = useMemo(() => geoEqualEarth().fitExtent([[6, 6], [MAP_W - 6, MAP_H - 6]], { type: "Sphere" }), []);
  const path = useMemo(() => geoPath(projection), [projection]);
  const graticule = useMemo(() => path(geoGraticule10()) ?? "", [path]);
  const sphere = useMemo(() => path({ type: "Sphere" }) ?? "", [path]);

  return (
    <div className={cn("relative overflow-hidden rounded-2xl border border-border bg-[#e9efe9] dark:bg-[#1a2622]", className)}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} role="img" aria-label={label} className="block h-auto w-full">
        <path d={sphere} className="fill-[#dfe8e4] dark:fill-[#1d2d28]" />
        <path d={graticule} fill="none" className="stroke-[#a48a50]/35" strokeWidth="0.5" />
        {world &&
          (countryFill ? (
            world.countries.features.map((f, i) => (
              <path
                key={i}
                d={path(f) ?? ""}
                fill={countryFill((f as { id?: string }).id, f.properties.name) ?? "var(--map-land)"}
                className="[--map-land:#f3ecdc] dark:[--map-land:#33443c]"
                stroke="currentColor"
                strokeOpacity="0.25"
                strokeWidth="0.4"
              />
            ))
          ) : (
            <>
              <path d={path(world.land) ?? ""} className="fill-[#f3ecdc] dark:fill-[#33443c]" />
              <path d={path(world.borders) ?? ""} fill="none" className="stroke-[#293b33]/25 dark:stroke-[#f1ecdf]/20" strokeWidth="0.4" />
            </>
          ))}
        <path d={sphere} fill="none" className="stroke-[#a48a50]/70" strokeWidth="1" />
        {world && children?.({ projection, path, world })}
      </svg>
      {!world && !error && <div className="absolute inset-0 animate-pulse bg-muted/40" aria-hidden />}
      {error && (
        <p className="absolute inset-x-0 bottom-3 text-center text-xs text-muted-foreground">
          O mapa-múndi não carregou. Os resultados continuam disponíveis na tabela.
        </p>
      )}
    </div>
  );
}
