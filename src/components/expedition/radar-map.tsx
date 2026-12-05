"use client";

import { useMemo } from "react";
import { geoAzimuthalEquidistant } from "d3-geo";
import { EARTH_RADIUS_KM, formatKm } from "@/lib/geo";
import { cn } from "@/lib/utils";

export interface RadarPoint {
  id: string;
  latitude: number;
  longitude: number;
  label: string;
  color?: string;
}

interface RadarMapProps {
  center: { latitude: number; longitude: number };
  radiusKm: number;
  points: RadarPoint[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  label: string;
  className?: string;
}

const S = 520;
const R = S / 2 - 34;

/**
 * Field-instrument plot: an azimuthal-equidistant disc centred on the chosen
 * place, with distance rings and compass marks. True distance and bearing
 * from the centre are preserved, which is what these expeditions need.
 */
export function RadarMap({ center, radiusKm, points, activeId, onSelect, label, className }: RadarMapProps) {
  const projection = useMemo(() => {
    const angle = (radiusKm / EARTH_RADIUS_KM) * (180 / Math.PI);
    const p = geoAzimuthalEquidistant().rotate([-center.longitude, -center.latitude]).translate([S / 2, S / 2]);
    // Scale so that the ring at `radiusKm` lands on R.
    return p.scale(R / ((angle * Math.PI) / 180));
  }, [center.latitude, center.longitude, radiusKm]);

  const rings = [0.25, 0.5, 0.75, 1];
  return (
    <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={label} className={cn("h-auto w-full", className)}>
      <circle cx={S / 2} cy={S / 2} r={R + 18} className="fill-card stroke-hairline" />
      {rings.map((r) => (
        <g key={r}>
          <circle cx={S / 2} cy={S / 2} r={R * r} fill="none" className="stroke-hairline" strokeDasharray={r === 1 ? undefined : "2 4"} />
          <text x={S / 2 + 4} y={S / 2 - R * r - 4} className="fill-muted-foreground font-mono text-[10px]">
            {formatKm(radiusKm * r)}
          </text>
        </g>
      ))}
      {["N", "L", "S", "O"].map((d, i) => {
        const a = (i * Math.PI) / 2;
        const x = S / 2 + Math.sin(a) * (R + 9);
        const y = S / 2 - Math.cos(a) * (R + 9) + 4;
        return (
          <text key={d} x={x} y={y} textAnchor="middle" className="fill-gold-ink font-mono text-[11px] font-semibold">
            {d}
          </text>
        );
      })}
      <path d={`M${S / 2} ${S / 2 - 7} V${S / 2 + 7} M${S / 2 - 7} ${S / 2} H${S / 2 + 7}`} className="stroke-foreground" strokeWidth="1.4" />
      {points.map((p) => {
        const xy = projection([p.longitude, p.latitude]);
        if (!xy) return null;
        const dx = xy[0] - S / 2;
        const dy = xy[1] - S / 2;
        if (Math.hypot(dx, dy) > R + 2) return null;
        const active = p.id === activeId;
        return (
          <g
            key={p.id}
            transform={`translate(${xy[0]} ${xy[1]})`}
            onClick={() => onSelect?.(p.id)}
            className={cn(onSelect && "cursor-pointer")}
          >
            <title>{p.label}</title>
            {active && <circle r="11" fill="none" className="stroke-foreground" strokeWidth="1.2" />}
            <circle r={active ? 6 : 4.2} fill={p.color ?? "var(--gold)"} className="stroke-card" strokeWidth="1.4" opacity={active ? 1 : 0.85} />
          </g>
        );
      })}
    </svg>
  );
}
