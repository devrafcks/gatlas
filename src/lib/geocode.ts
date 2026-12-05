import { fetchJSON, qs } from "./http";
import type { Place } from "./geo";

interface GeocodeResponse {
  results?: Array<{
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    admin1?: string;
    timezone?: string;
    elevation?: number;
  }>;
}

/** Open-Meteo Geocoding API (GeoNames data, CC BY 4.0). */
export async function searchPlaces(query: string, signal?: AbortSignal): Promise<Place[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?${qs({ name: q, count: 6, language: "pt", format: "json" })}`;
  const data = await fetchJSON<GeocodeResponse>(url, { signal, timeoutMs: 8000 });
  return (data.results ?? []).map((r) => ({
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
    countryCode: r.country_code,
    admin1: r.admin1,
    timezone: r.timezone,
    elevation: r.elevation,
  }));
}

/** Curated examples so every expedition works without asking for personal data. */
export const EXAMPLE_PLACES: Place[] = [
  { name: "São Paulo", latitude: -23.55, longitude: -46.63, country: "Brasil", countryCode: "BR", timezone: "America/Sao_Paulo" },
  { name: "Lisboa", latitude: 38.72, longitude: -9.14, country: "Portugal", countryCode: "PT", timezone: "Europe/Lisbon" },
  { name: "Manaus", latitude: -3.12, longitude: -60.02, country: "Brasil", countryCode: "BR", timezone: "America/Manaus" },
  { name: "Tóquio", latitude: 35.68, longitude: 139.69, country: "Japão", countryCode: "JP", timezone: "Asia/Tokyo" },
  { name: "Reykjavík", latitude: 64.15, longitude: -21.94, country: "Islândia", countryCode: "IS", timezone: "Atlantic/Reykjavik" },
  { name: "Nairóbi", latitude: -1.29, longitude: 36.82, country: "Quênia", countryCode: "KE", timezone: "Africa/Nairobi" },
];
