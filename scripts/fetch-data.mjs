#!/usr/bin/env node
/**
 * Generates the small static datasets the expeditions read at runtime.
 * Run with `npm run data`. Output is committed so the build never depends
 * on third-party availability.
 *
 *   public/data/world/countries-110m.json  Natural Earth via world-atlas (ISC)
 *   public/data/world/land-110m.json       Natural Earth via world-atlas (ISC)
 *   public/data/sky/stars.json             d3-celestial (BSD-3-Clause), mag <= 5
 *   public/data/sky/constellations.json    d3-celestial lines + Portuguese names
 *   public/data/br/uf.json                 IBGE API de Malhas v3, qualidade minima
 *   src/content/geo/country-names.json     ISO 3166 numeric -> Portuguese name
 */
import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (...p) => join(root, ...p);
const CELESTIAL = "https://raw.githubusercontent.com/ofrohn/d3-celestial/master/data";

async function getJSON(url) {
  const res = await fetch(url, { headers: { "User-Agent": "gatlas-data-script" } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

async function write(path, data) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(data));
  console.log("wrote", path.replace(root, "."));
}

const round = (n, d = 3) => Math.round(n * 10 ** d) / 10 ** d;

async function world() {
  const dir = out("public/data/world");
  await mkdir(dir, { recursive: true });
  for (const f of ["countries-110m.json", "land-110m.json"]) {
    await copyFile(require.resolve(`world-atlas/${f}`), join(dir, f));
    console.log("copied", f);
  }
  const countries = await import("i18n-iso-countries");
  const lib = countries.default ?? countries;
  lib.registerLocale(JSON.parse(await readFile(require.resolve("i18n-iso-countries/langs/pt.json"), "utf8")));
  const topo = JSON.parse(await readFile(require.resolve("world-atlas/countries-110m.json"), "utf8"));
  const names = {};
  for (const g of topo.objects.countries.geometries) {
    if (!g.id) continue;
    const alpha2 = lib.numericToAlpha2(g.id);
    names[g.id] = {
      name: (alpha2 && lib.getName(alpha2, "pt")) || g.properties.name,
      alpha2: alpha2 ?? null,
      alpha3: (alpha2 && lib.alpha2ToAlpha3(alpha2)) ?? null,
    };
  }
  await write(out("src/content/geo/country-names.json"), names);
}

async function sky() {
  const [stars, lines, starnames, cons] = await Promise.all([
    getJSON(`${CELESTIAL}/stars.6.json`),
    getJSON(`${CELESTIAL}/constellations.lines.json`),
    getJSON(`${CELESTIAL}/starnames.json`),
    getJSON(`${CELESTIAL}/constellations.json`),
  ]);
  // [raDeg, decDeg, mag, bv, name?]
  const list = [];
  for (const f of stars.features) {
    const mag = f.properties.mag;
    if (mag > 5) continue;
    const [lon, lat] = f.geometry.coordinates;
    const ra = (lon + 360) % 360;
    const n = starnames[f.id];
    const name = n?.pt || n?.name || "";
    list.push([round(ra), round(lat), round(mag, 2), round(Number(f.properties.bv) || 0, 2), name]);
  }
  list.sort((a, b) => a[2] - b[2]);
  await write(out("public/data/sky/stars.json"), {
    source: "d3-celestial stars.6.json (Hipparcos), BSD-3-Clause",
    epoch: "J2000",
    fields: ["raDeg", "decDeg", "mag", "bv", "name"],
    stars: list,
  });

  const names = Object.fromEntries(cons.features.map((f) => [f.id, f.properties.pt || f.properties.name]));
  const constellations = lines.features.map((f) => ({
    id: f.id,
    name: names[f.id] ?? f.id,
    lines: f.geometry.coordinates.map((line) =>
      line.map(([lon, lat]) => [round((lon + 360) % 360, 2), round(lat, 2)]),
    ),
  }));
  await write(out("public/data/sky/constellations.json"), {
    source: "d3-celestial constellations.lines.json, BSD-3-Clause",
    epoch: "J2000",
    constellations,
  });
}

/** d3-geo expects clockwise exterior rings (RFC 7946 uses counterclockwise). */
function rewindForD3(geo) {
  const area = (ring) => ring.reduce((a, [x1, y1], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    return a + (x1 * y2 - x2 * y1);
  }, 0);
  const fix = (rings) => rings.map((r, i) => {
    const ccw = area(r) > 0;
    return (i === 0 ? ccw : !ccw) ? [...r].reverse() : r;
  });
  for (const f of geo.features) {
    const g = f.geometry;
    if (g.type === "Polygon") g.coordinates = fix(g.coordinates);
    if (g.type === "MultiPolygon") g.coordinates = g.coordinates.map(fix);
  }
  return geo;
}

async function brazil() {
  const geo = await getJSON(
    "https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?formato=application/vnd.geo+json&intrarregiao=UF&qualidade=minima",
  );
  await write(out("public/data/br/uf.json"), rewindForD3(geo));
}

const only = process.argv[2];
await Promise.all([world, sky, brazil].filter((f) => !only || f.name === only).map((f) => f()));
