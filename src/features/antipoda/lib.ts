import { geoContains } from "d3-geo";
import type { WorldData } from "@/lib/world";
import countryNames from "@/content/geo/country-names.json";
import { antipode, oceanName } from "@/lib/geo";

const NAMES = countryNames as Record<string, { name: string; alpha2: string | null }>;

export interface Surface {
  kind: "land" | "water";
  name: string;
  approximate: boolean;
}

export function classify(world: WorldData, lat: number, lon: number): Surface {
  for (const f of world.countries.features) {
    if (geoContains(f, [lon, lat])) {
      const id = (f as { id?: string }).id;
      return { kind: "land", name: (id && NAMES[id]?.name) || f.properties.name, approximate: false };
    }
  }
  return { kind: "water", name: oceanName(lat, lon), approximate: true };
}

export function antipodeOf(lat: number, lon: number) {
  return antipode(lat, lon);
}

/** Mean solar time difference is always 12 h; returns local solar clock string. */
export function solarTime(date: Date, lon: number) {
  const minutes = date.getUTCHours() * 60 + date.getUTCMinutes() + lon * 4;
  const m = ((Math.round(minutes) % 1440) + 1440) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}
