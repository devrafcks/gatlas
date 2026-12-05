export const EARTH_RADIUS_KM = 6371.0088;
const RAD = Math.PI / 180;

export interface Place {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  countryCode?: string;
  admin1?: string;
  timezone?: string;
  elevation?: number;
}

/** Wraps any longitude into [-180, 180). */
export function normalizeLon(lon: number) {
  const l = ((((lon + 180) % 360) + 360) % 360) - 180;
  return Object.is(l, -0) ? 0 : l;
}

export function clampLat(lat: number) {
  return Math.max(-90, Math.min(90, lat));
}

/** The point diametrically opposite on a sphere. Applying it twice returns the original. */
export function antipode(lat: number, lon: number) {
  return { latitude: -lat, longitude: normalizeLon(lon + 180) };
}

/** Great-circle distance with the haversine formula, in km. */
export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const dLat = (lat2 - lat1) * RAD;
  const dLon = (lon2 - lon1) * RAD;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

/** Initial bearing from point 1 to point 2, degrees clockwise from north. */
export function bearingDeg(lat1: number, lon1: number, lat2: number, lon2: number) {
  const y = Math.sin((lon2 - lon1) * RAD) * Math.cos(lat2 * RAD);
  const x =
    Math.cos(lat1 * RAD) * Math.sin(lat2 * RAD) -
    Math.sin(lat1 * RAD) * Math.cos(lat2 * RAD) * Math.cos((lon2 - lon1) * RAD);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}

/** Destination given start, bearing (deg) and distance (km) on a sphere. */
export function destination(lat: number, lon: number, bearing: number, distanceKm: number) {
  const d = distanceKm / EARTH_RADIUS_KM;
  const b = bearing * RAD;
  const p1 = lat * RAD;
  const l1 = lon * RAD;
  const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
  const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
  return { latitude: p2 / RAD, longitude: normalizeLon(l2 / RAD) };
}

/** Bounding box (south, west, north, east) that contains a circle of radius km. */
export function boundingBox(lat: number, lon: number, radiusKm: number) {
  const dLat = (radiusKm / EARTH_RADIUS_KM) / RAD;
  const dLon = dLat / Math.max(0.01, Math.cos(lat * RAD));
  return {
    south: clampLat(lat - dLat),
    north: clampLat(lat + dLat),
    west: normalizeLon(lon - dLon),
    east: normalizeLon(lon + dLon),
  };
}

export function formatCoord(value: number, axis: "lat" | "lon", digits = 2) {
  const hemi = axis === "lat" ? (value >= 0 ? "N" : "S") : value >= 0 ? "L" : "O";
  return `${Math.abs(value).toFixed(digits)}° ${hemi}`;
}

export function formatLatLon(lat: number, lon: number, digits = 2) {
  return `${formatCoord(lat, "lat", digits)}, ${formatCoord(lon, "lon", digits)}`;
}

export function hemispheres(lat: number, lon: number) {
  const ns = lat > 0 ? "Norte" : lat < 0 ? "Sul" : "Equador";
  const ew = lon > 0 && lon < 180 ? "Oriental" : lon < 0 ? "Ocidental" : "Meridiano de referência";
  return { ns, ew };
}

export function formatKm(km: number) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  if (km < 10) return `${km.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
  return `${Math.round(km).toLocaleString("pt-BR")} km`;
}

export function placeLabel(p: Pick<Place, "name" | "admin1" | "country">) {
  return [p.name, p.admin1 && p.admin1 !== p.name ? p.admin1 : undefined, p.country].filter(Boolean).join(", ");
}

/** Rounds a coordinate before it enters a shareable link (about 1 km). */
export function coarse(n: number, digits = 2) {
  return Math.round(n * 10 ** digits) / 10 ** digits;
}

/**
 * Roughly identifies the ocean for a point already known to be water.
 * Boundaries follow the usual conventions (20°E Cape Agulhas, 146°E Tasmania,
 * the American coastline approximated by latitude band). Always labelled as
 * approximate in the UI.
 */
export function oceanName(lat: number, lon: number) {
  if (lat >= 66) return "Oceano Ártico";
  if (lat <= -60) return "Oceano Austral";
  if (lat > 30 && lat < 47 && lon > -6 && lon < 42) return lon > 27 && lat > 40 ? "Mar Negro" : "Mar Mediterrâneo";
  const americasEast =
    lat > 50 ? -66 : lat > 30 ? -82 : lat > 15 ? -98 : lat > 8 ? -84 : lat > -10 ? -52 : lat > -40 ? -60 : -70;
  if (lon >= americasEast && lon < 20) return lat > 15 && lon < -80 ? "Mar do Caribe / Golfo do México" : "Oceano Atlântico";
  if (lon >= 20 && lon < 146 && lat < 25) {
    if (lon > 100 && lat > -8) return "Oceano Pacífico (mares do Sudeste Asiático)";
    return "Oceano Índico";
  }
  return "Oceano Pacífico";
}
