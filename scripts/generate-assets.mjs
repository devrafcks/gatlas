#!/usr/bin/env node
/**
 * Renders every raster brand asset from the same SVG source the site uses
 * (src/components/mascot/sprite.ts), so favicon, app icons, mascot files and
 * Open Graph cards never drift from the live drawing.
 *
 *   npm run assets
 *
 * Requires Microsoft Edge or Chrome installed (playwright-core drives the
 * system browser; no browser download). Fonts for the Open Graph cards are
 * loaded from Google Fonts at generation time only; the PNGs are committed.
 *
 * Output
 *   src/app/icon.svg, src/app/favicon.ico, src/app/apple-icon.png
 *   public/icons/icon-192.png, icon-512.png, maskable-512.png
 *   public/brand/gatlas-mark.svg|png, gatlas-mascot-<variant>.svg|png
 *   public/og/default.png, public/og/<theme>.png, public/og/<expedition>.png
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { markSvg, spriteSvg } from "../src/components/mascot/sprite.ts";
import { EXPEDITIONS } from "../src/content/expeditions.ts";
import { THEMES } from "../src/content/themes.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = (...p) => join(root, ...p);
const only = process.argv[2];

const VARIANTS = ["cartografo", "astronomo", "explorador", "naturalista", "historiador", "filosofo"];
const FIELD = {
  universo: { field: "#dde1ef", deep: "#2e3a66" },
  planeta: { field: "#f1e0c3", deep: "#8f5320" },
  natureza: { field: "#dde8cd", deep: "#3d6930" },
  historia: { field: "#f1d9cf", deep: "#8a3b2e" },
  humanidade: { field: "#d1e6e3", deep: "#205f65" },
};
const FONT_CSS =
  "https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght,GRAD,XTRA@8..144,25..151,100..1000,-200..150,323..603&family=Geist+Mono:wght@400;500&display=block";

async function save(path, data) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
  console.log("wrote", path.replace(root, ".").replaceAll("\\", "/"));
}

async function launch() {
  for (const channel of ["msedge", "chrome"]) {
    try {
      return await chromium.launch({ channel });
    } catch {
      /* try the next installed browser */
    }
  }
  throw new Error("Install Microsoft Edge or Google Chrome to render assets.");
}

async function renderSvg(page, svg, size, background = "transparent") {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(
    `<html><body style="margin:0;background:${background}">${svg.replace(/width="\d+" height="\d+"/, `width="${size}" height="${size}"`)}</body></html>`,
  );
  return page.screenshot({ omitBackground: background === "transparent", clip: { x: 0, y: 0, width: size, height: size } });
}

/** ICO container holding PNG images (supported by every modern browser). */
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const dir = Buffer.alloc(16 * pngs.length);
  let offset = 6 + dir.length;
  pngs.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...pngs.map((p) => p.data)]);
}

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function ogHtml({ kicker, title, tagline, variant, field, deep }) {
  const sprite = spriteSvg({ variant, tone: "ink" }, 300);
  const long = title.length > 22;
  return `<!doctype html><html><head><link rel="stylesheet" href="${FONT_CSS}"><style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;background:#24352e;color:#f5f0e4;font-family:"Roboto Flex",sans-serif;overflow:hidden;position:relative}
  .grid{position:absolute;inset:0;background-image:linear-gradient(rgba(245,240,228,.07) 1px,transparent 1px),linear-gradient(90deg,rgba(245,240,228,.07) 1px,transparent 1px);background-size:48px 48px}
  .wrap{position:absolute;inset:0;display:grid;grid-template-columns:1fr 400px;padding:64px 64px 56px 72px}
  .left{display:flex;flex-direction:column;min-width:0}
  .word{font-size:34px;font-weight:600;color:#c9ae6e;letter-spacing:-.01em}
  .kicker{margin-top:auto;font-family:"Geist Mono",monospace;font-size:22px;color:#b8c4b6;letter-spacing:.06em;text-transform:uppercase}
  h1{margin-top:14px;font-size:${long ? 84 : 112}px;line-height:.92;font-weight:640;letter-spacing:-.035em;font-variation-settings:"wdth" 72,"GRAD" -20,"XTRA" 430,"opsz" 144}
  .tag{margin-top:20px;font-size:36px;line-height:1.15;font-weight:500;color:${field};max-width:640px}
  .foot{margin-top:36px;font-size:20px;color:#aab6aa}
  .disc{align-self:center;justify-self:end;width:380px;height:380px;border-radius:50%;background:${field};display:grid;place-items:center;position:relative;box-shadow:0 0 0 14px rgba(245,240,228,.06)}
  .disc svg{margin-top:20px}
  .ring{position:absolute;inset:-34px;border:1.5px dashed rgba(201,174,110,.55);border-radius:50%}
  .dot{position:absolute;width:14px;height:14px;border-radius:50%;background:${deep};border:3px solid #f5f0e4;top:42px;right:30px}
  </style></head><body><div class="grid"></div><div class="wrap"><div class="left">
  <div class="word">gatlas.</div>
  ${kicker ? `<div class="kicker">${esc(kicker)}</div>` : `<div style="margin-top:auto"></div>`}
  <h1>${esc(title)}</h1>
  ${tagline ? `<p class="tag">${esc(tagline)}</p>` : ""}
  <p class="foot">gatlas.vercel.app · dados abertos, sem conta</p>
  </div><div class="disc"><div class="ring"></div><div class="dot"></div>${sprite}</div></div></body></html>`;
}

async function og(page, name, opts) {
  await page.setViewportSize({ width: 1200, height: 630 });
  await page.setContent(ogHtml(opts), { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await save(out("public/og", `${name}.png`), await page.screenshot({ type: "png" }));
}

const browser = await launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });

if (!only || only === "icons") {
  await save(out("src/app/icon.svg"), markSvg({}, 64));
  await save(out("public/brand/gatlas-mark.svg"), markSvg({}, 512));
  await save(out("public/brand/gatlas-mark.png"), await renderSvg(page, markSvg({}, 512), 512));
  const fav = [];
  for (const size of [16, 32, 48]) fav.push({ size, data: await renderSvg(page, markSvg({}, size), size) });
  await save(out("src/app/favicon.ico"), ico(fav));
  // Apple touch icon: full-bleed square (iOS rounds the corners itself).
  const square = markSvg({}, 180).replace('rx="15"', 'rx="0"');
  await save(out("src/app/apple-icon.png"), await renderSvg(page, square, 180));
  await save(out("public/icons/icon-192.png"), await renderSvg(page, markSvg({}, 192), 192));
  await save(out("public/icons/icon-512.png"), await renderSvg(page, markSvg({}, 512), 512));
  // Maskable: mark scaled into the 80% safe zone on a full ink square.
  const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512"><rect width="64" height="64" fill="#293B33"/><g transform="translate(6.4 6.4) scale(.8)">${markSvg({ background: false }, 64).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
  await save(out("public/icons/maskable-512.png"), await renderSvg(page, maskable, 512));
}

if (!only || only === "mascot") {
  for (const v of VARIANTS) {
    const svg = spriteSvg({ variant: v, tone: v === "cartografo" ? "ink" : "grey" }, 480);
    await save(out("public/brand", `gatlas-mascot-${v}.svg`), svg);
    await save(out("public/brand", `gatlas-mascot-${v}.png`), await renderSvg(page, svg, 480));
  }
}

if (!only || only === "og") {
  await og(page, "default", {
    title: "Um pequeno explorador em um mundo infinito.",
    tagline: "15 expedições pelo céu, pela Terra e pela memória do mundo.",
    variant: "cartografo",
    field: "#f1e0c3",
    deep: "#a48a50",
  });
  for (const t of THEMES) {
    const c = FIELD[t.slug];
    const n = EXPEDITIONS.filter((e) => e.theme === t.slug).length;
    await og(page, `tema-${t.slug}`, { kicker: `${n} ${n === 1 ? "expedição" : "expedições"}`, title: t.name, tagline: t.question, variant: t.mascot, ...c });
  }
  for (const e of EXPEDITIONS) {
    const c = FIELD[e.theme];
    const theme = THEMES.find((t) => t.slug === e.theme);
    await og(page, e.slug, { kicker: `Expedição ${String(e.id).padStart(2, "0")} · ${theme.name}`, title: e.title, tagline: e.tagline, variant: e.mascot, ...c });
  }
}

await browser.close();
