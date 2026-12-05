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
import { readFileSync } from "node:fs";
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
/** Domain skies: the same ink and deep pairs as THEME_STYLE[x].sky. */
const SKY = {
  universo: { ink: "#3a3fc0", deep: "#12164f" },
  planeta: { ink: "#c0520b", deep: "#5a2104" },
  natureza: { ink: "#2c7a3a", deep: "#0d3a19" },
  historia: { ink: "#b2382a", deep: "#4f130c" },
  humanidade: { ink: "#0b7381", deep: "#06353d" },
};
const FONT_CSS = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&display=block";
const STARS = readFileSync(out("public/textures/stars.svg"), "utf8");
const STARS_URL = `url("data:image/svg+xml;base64,${Buffer.from(STARS).toString("base64")}")`;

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

function ogHtml({ label, title, tagline, variant, ink, deep }) {
  const sprite = spriteSvg({ variant, outline: true }, 360);
  const long = title.length > 22;
  return `<!doctype html><html><head><link rel="stylesheet" href="${FONT_CSS}"><style>
  *{box-sizing:border-box;margin:0}
  body{width:1200px;height:630px;color:#fff;font-family:"Archivo",sans-serif;overflow:hidden;position:relative;
    background:${STARS_URL} top center / 900px auto repeat-x,linear-gradient(165deg,${deep} 0%,${ink} 100%)}
  .wrap{position:absolute;inset:0;display:grid;grid-template-columns:1fr 380px;padding:60px 56px 56px 72px}
  .left{display:flex;flex-direction:column;min-width:0}
  .word{font-size:44px;font-weight:900;letter-spacing:-.04em;font-variation-settings:"wdth" 70}
  .word b{color:#f07a1e}
  h1{margin-top:auto;font-size:${title.length > 44 ? 84 : long ? 96 : 128}px;line-height:.88;font-weight:800;letter-spacing:-.03em;font-variation-settings:"wdth" 68}
  .tag{margin-top:22px;font-size:34px;line-height:1.18;font-weight:500;color:rgba(255,255,255,.88);max-width:660px}
  .foot{margin-top:34px;display:flex;gap:14px;align-items:center;font-size:21px;font-weight:600;color:rgba(255,255,255,.8)}
  .pill{padding:9px 18px;border-radius:999px;background:linear-gradient(90deg,#ffe3a1,#ffbe63 55%,#ff9a3c);color:#2a1503}
  .cat{align-self:end;justify-self:end;margin-bottom:-56px}
  </style></head><body><div class="wrap"><div class="left">
  <div class="word">gatlas<b>.</b></div>
  <h1>${esc(title)}</h1>
  ${tagline ? `<p class="tag">${esc(tagline)}</p>` : ""}
  <p class="foot">${label ? `<span class="pill">${esc(label)}</span>` : ""}<span>dados abertos, sem conta</span></p>
  </div><div class="cat">${sprite}</div></div></body></html>`;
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
  const maskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="512" height="512"><rect width="64" height="64" fill="#08122F"/><g transform="translate(6.4 6.4) scale(.8)">${markSvg({ background: false }, 64).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</g></svg>`;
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
    title: "O mundo é maior do que a nossa curiosidade consegue alcançar.",
    tagline: "15 expedições pelo céu, pela Terra e pela memória do mundo.",
    variant: "cartografo",
    ink: "#2554d0",
    deep: "#071763",
  });
  await og(page, "gatolab", {
    label: "Gatélite · Gatlas · Gatoterra",
    title: "Gatolab",
    tagline: "Um universo de ciência aberta, criado para pessoas curiosas.",
    variant: "naturalista",
    ink: "#2c7a3a",
    deep: "#071763",
  });
  for (const t of THEMES) {
    const c = SKY[t.slug];
    const n = EXPEDITIONS.filter((e) => e.theme === t.slug).length;
    await og(page, `tema-${t.slug}`, { label: `${n} ${n === 1 ? "expedição" : "expedições"}`, title: t.name, tagline: t.question, variant: t.mascot, ...c });
  }
  for (const e of EXPEDITIONS) {
    const c = SKY[e.theme];
    const theme = THEMES.find((t) => t.slug === e.theme);
    await og(page, e.slug, { label: `Expedição ${String(e.id).padStart(2, "0")} · ${theme.name}`, title: e.title, tagline: e.tagline, variant: e.mascot, ...c });
  }
}

await browser.close();
