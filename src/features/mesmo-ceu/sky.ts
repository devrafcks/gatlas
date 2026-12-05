import * as Astronomy from "astronomy-engine";

export const CONSTELLATION_PT: Record<string, string> = {
  And: "Andrômeda", Ant: "Máquina Pneumática", Aps: "Ave do Paraíso", Aqr: "Aquário", Aql: "Águia", Ara: "Altar", Ari: "Áries",
  Aur: "Cocheiro", Boo: "Boieiro", Cae: "Cinzel", Cam: "Girafa", Cnc: "Câncer", CVn: "Cães de Caça", CMa: "Cão Maior",
  CMi: "Cão Menor", Cap: "Capricórnio", Car: "Quilha", Cas: "Cassiopeia", Cen: "Centauro", Cep: "Cefeu", Cet: "Baleia",
  Cha: "Camaleão", Cir: "Compasso", Col: "Pomba", Com: "Cabeleira de Berenice", CrA: "Coroa Austral", CrB: "Coroa Boreal",
  Crv: "Corvo", Crt: "Taça", Cru: "Cruzeiro do Sul", Cyg: "Cisne", Del: "Golfinho", Dor: "Dourado", Dra: "Dragão",
  Equ: "Cavalo Menor", Eri: "Erídano", For: "Fornalha", Gem: "Gêmeos", Gru: "Grou", Her: "Hércules", Hor: "Relógio",
  Hya: "Hidra", Hyi: "Hidra Macho", Ind: "Índio", Lac: "Lagarto", Leo: "Leão", LMi: "Leão Menor", Lep: "Lebre",
  Lib: "Libra", Lup: "Lobo", Lyn: "Lince", Lyr: "Lira", Men: "Mesa", Mic: "Microscópio", Mon: "Unicórnio", Mus: "Mosca",
  Nor: "Régua", Oct: "Oitante", Oph: "Ofiúco", Ori: "Órion", Pav: "Pavão", Peg: "Pégaso", Per: "Perseu", Phe: "Fênix",
  Pic: "Pintor", Psc: "Peixes", PsA: "Peixe Austral", Pup: "Popa", Pyx: "Bússola", Ret: "Retículo", Sge: "Flecha",
  Sgr: "Sagitário", Sco: "Escorpião", Scl: "Escultor", Sct: "Escudo", Ser: "Serpente", Sex: "Sextante", Tau: "Touro",
  Tel: "Telescópio", Tri: "Triângulo", TrA: "Triângulo Austral", Tuc: "Tucano", UMa: "Ursa Maior", UMi: "Ursa Menor",
  Vel: "Vela", Vir: "Virgem", Vol: "Peixe Voador", Vul: "Raposa",
};

export const STAR_PT: Record<string, string> = {
  Sirius: "Sírius",
  Canopus: "Canopus",
  Arcturus: "Arcturo",
  "Rigil Kentaurus": "Alfa Centauri",
  Vega: "Vega",
  Capella: "Capela",
  Rigel: "Rigel",
  Procyon: "Prócion",
  Achernar: "Achernar",
  Betelgeuse: "Betelgeuse",
  Hadar: "Hadar",
  Altair: "Altair",
  Acrux: "Acrux",
  Aldebaran: "Aldebarã",
  Antares: "Antares",
  Spica: "Espiga",
  Pollux: "Pólux",
  Fomalhaut: "Fomalhaut",
  Deneb: "Deneb",
  Mimosa: "Mimosa",
  Regulus: "Régulo",
  Polaris: "Polaris",
  Castor: "Castor",
};

export interface SkyData {
  stars: [number, number, number, number, string][];
  constellations: { id: string; name: string; lines: [number, number][][] }[];
}

let pending: Promise<SkyData> | null = null;

export function loadSky() {
  if (!pending) {
    pending = Promise.all([fetch("/data/sky/stars.json").then((r) => r.json()), fetch("/data/sky/constellations.json").then((r) => r.json())]).then(
      ([s, c]) => ({ stars: s.stars, constellations: c.constellations }),
    );
    pending.catch(() => (pending = null));
  }
  return pending;
}

/** Converts J2000 equatorial coordinates (degrees) to horizon coordinates for an observer. */
export function makeHorizonTransform(date: Date, lat: number, lon: number) {
  const time = Astronomy.MakeTime(date);
  const obs = new Astronomy.Observer(lat, lon, 0);
  const rot = Astronomy.Rotation_EQJ_HOR(time, obs);
  return (raDeg: number, decDeg: number) => {
    const v = Astronomy.VectorFromSphere(new Astronomy.Spherical(decDeg, raDeg, 1), time);
    const h = Astronomy.HorizonFromVector(Astronomy.RotateVector(rot, v), "normal");
    return { alt: h.lat, az: h.lon };
  };
}

export const BODIES = [
  { body: Astronomy.Body.Moon, name: "Lua", color: "#eef2fb" },
  { body: Astronomy.Body.Mercury, name: "Mercúrio", color: "#c9d2e4" },
  { body: Astronomy.Body.Venus, name: "Vênus", color: "#fff3c9" },
  { body: Astronomy.Body.Mars, name: "Marte", color: "#e3876a" },
  { body: Astronomy.Body.Jupiter, name: "Júpiter", color: "#f0dcb4" },
  { body: Astronomy.Body.Saturn, name: "Saturno", color: "#e8d39a" },
] as const;

export function bodyPositions(date: Date, lat: number, lon: number) {
  const obs = new Astronomy.Observer(lat, lon, 0);
  return BODIES.map((b) => {
    const eq = Astronomy.Equator(b.body, date, obs, true, true);
    const h = Astronomy.Horizon(date, obs, eq.ra, eq.dec, "normal");
    const mag = Astronomy.Illumination(b.body, date).mag;
    return { ...b, alt: h.altitude, az: h.azimuth, mag };
  });
}

export function sunPosition(date: Date, lat: number, lon: number) {
  const obs = new Astronomy.Observer(lat, lon, 0);
  const eq = Astronomy.Equator(Astronomy.Body.Sun, date, obs, true, true);
  return Astronomy.Horizon(date, obs, eq.ra, eq.dec, "normal");
}

/** B-V colour index to a gentle display colour. */
export function starColor(bv: number) {
  if (bv < 0) return "#cfe0ff";
  if (bv < 0.3) return "#eef3ff";
  if (bv < 0.6) return "#fffaf0";
  if (bv < 1.0) return "#ffe9c4";
  if (bv < 1.4) return "#ffd29a";
  return "#ffb98a";
}

export function skyLabel(sunAlt: number) {
  if (sunAlt > 0) return "dia";
  if (sunAlt > -6) return "crepúsculo civil";
  if (sunAlt > -12) return "crepúsculo náutico";
  if (sunAlt > -18) return "crepúsculo astronômico";
  return "noite completa";
}
