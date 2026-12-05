import * as Astronomy from "astronomy-engine";
import { normalizeLon } from "./geo";

/** Geocentric sub-point (where the body is at the zenith) for an instant. */
export function subPoint(body: Astronomy.Body, date: Date) {
  const time = Astronomy.MakeTime(date);
  const vec = Astronomy.RotateVector(Astronomy.Rotation_EQJ_EQD(time), Astronomy.GeoVector(body, time, true));
  const eq = Astronomy.EquatorFromVector(vec);
  const gst = Astronomy.SiderealTime(time);
  return { latitude: eq.dec, longitude: normalizeLon((eq.ra - gst) * 15) };
}

export function sunAltitude(date: Date, lat: number, lon: number) {
  const obs = new Astronomy.Observer(lat, lon, 0);
  const eq = Astronomy.Equator(Astronomy.Body.Sun, date, obs, true, true);
  return Astronomy.Horizon(date, obs, eq.ra, eq.dec, "normal").altitude;
}

export interface SunDay {
  sunrise: Date | null;
  sunset: Date | null;
  dayHours: number | null;
  polar: "day" | "night" | null;
}

/** Sunrise and sunset within the 24 h that start at `dayStartUtc`. */
export function sunDay(dayStartUtc: Date, lat: number, lon: number): SunDay {
  const obs = new Astronomy.Observer(lat, lon, 0);
  const start = Astronomy.MakeTime(dayStartUtc);
  const rise = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, +1, start, 1);
  const set = Astronomy.SearchRiseSet(Astronomy.Body.Sun, obs, -1, start, 1);
  const sunrise = rise ? rise.date : null;
  const sunset = set ? set.date : null;
  if (!sunrise && !sunset) {
    const noon = new Date(dayStartUtc.getTime() + 12 * 3600000);
    return { sunrise, sunset, dayHours: null, polar: sunAltitude(noon, lat, lon) > 0 ? "day" : "night" };
  }
  let dayHours: number | null = null;
  if (sunrise && sunset) {
    const diff = (sunset.getTime() - sunrise.getTime()) / 3600000;
    dayHours = diff > 0 ? diff : diff + 24;
  }
  return { sunrise, sunset, dayHours, polar: null };
}

export function moonPhaseName(angle: number) {
  if (angle < 22.5 || angle >= 337.5) return "Lua nova";
  if (angle < 67.5) return "Lua crescente";
  if (angle < 112.5) return "Quarto crescente";
  if (angle < 157.5) return "Crescente gibosa";
  if (angle < 202.5) return "Lua cheia";
  if (angle < 247.5) return "Minguante gibosa";
  if (angle < 292.5) return "Quarto minguante";
  return "Lua minguante";
}

export function moonAt(date: Date) {
  const phase = Astronomy.MoonPhase(date);
  const illumination = Astronomy.Illumination(Astronomy.Body.Moon, date).phase_fraction;
  return { phase, illumination, name: moonPhaseName(phase) };
}

export function seasons(year: number) {
  const s = Astronomy.Seasons(year);
  return [
    { name: "Equinócio de março", date: s.mar_equinox.date },
    { name: "Solstício de junho", date: s.jun_solstice.date },
    { name: "Equinócio de setembro", date: s.sep_equinox.date },
    { name: "Solstício de dezembro", date: s.dec_solstice.date },
  ];
}
