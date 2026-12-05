#!/usr/bin/env node
/**
 * Captures the README screenshots from the static export.
 *
 *   npm run build && npm run screenshots
 *
 * Writes docs/screenshots/*.png. Uses the installed Edge or Chrome.
 */
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { serve } from "./serve.mjs";

const dir = join(fileURLToPath(new URL("..", import.meta.url)), "docs", "screenshots");
const PORT = 4317;
const SHOTS = [
  { name: "home", path: "/", wait: 2500 },
  { name: "home-dark", path: "/", dark: true, wait: 2500 },
  { name: "explorar", path: "/explorar/" },
  { name: "antipoda", path: "/atlas/planeta/antipoda/", wait: 4000 },
  { name: "pulso", path: "/atlas/planeta/pulso/", wait: 5000 },
  { name: "mesmo-ceu", path: "/atlas/universo/mesmo-ceu/?data=1969-07-20&hora=22:00", wait: 3000 },
  { name: "gatelite", path: "/atlas/universo/gatelite/", wait: 6000 },
  { name: "mobile", path: "/", mobile: true, wait: 2500 },
];

await mkdir(dir, { recursive: true });
const server = await serve(PORT);
let browser;
for (const channel of ["msedge", "chrome"]) {
  try {
    browser = await chromium.launch({ channel });
    break;
  } catch {
    /* next */
  }
}
if (!browser) throw new Error("Install Microsoft Edge or Google Chrome.");

for (const s of SHOTS) {
  const ctx = await browser.newContext({
    viewport: s.mobile ? { width: 390, height: 844 } : { width: 1440, height: 900 },
    deviceScaleFactor: s.mobile ? 2 : 1,
    colorScheme: s.dark ? "dark" : "light",
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.addInitScript((dark) => localStorage.setItem("theme", dark ? "dark" : "light"), !!s.dark);
  await page.goto(`http://localhost:${PORT}${s.path}`, { waitUntil: "networkidle", timeout: 60000 }).catch(() => undefined);
  await page.waitForTimeout(s.wait ?? 1500);
  const file = join(dir, `${s.name}.png`);
  await page.screenshot({ path: file, fullPage: false });
  console.log("wrote", file);
  await ctx.close();
}

await browser.close();
server.close();
