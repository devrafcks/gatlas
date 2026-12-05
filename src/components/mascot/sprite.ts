/**
 * Gatlas sprite geometry, authored as plain SVG markup so the same drawing
 * feeds the React component, the favicon and the static brand files
 * (scripts/generate-assets.ts). No imports: Node can load this file directly.
 *
 * Coordinate system: viewBox 0 0 120 120. The cat sits on y = 112.
 */

export type SpriteVariant =
  | "cartografo"
  | "astronomo"
  | "explorador"
  | "historiador"
  | "naturalista"
  | "filosofo";

export type SpriteMood = "idle" | "loading" | "success" | "error";
export type SpriteTone = "ink" | "grey";

export interface SpriteOptions {
  variant?: SpriteVariant;
  mood?: SpriteMood;
  tone?: SpriteTone;
  /** Static output for files: no CSS classes or SMIL animation. */
  still?: boolean;
  /** Paper-coloured contour, for dark grounds. */
  outline?: boolean;
}

const C = {
  paper: "#F4F6FB",
  white: "#FFFFFF",
  gold: "#F07A1E",
  goldLight: "#FFB547",
  ink: "#0E1C4A",
  moss: "#1E3170",
  night: "#08122F",
  fern: "#5FB36D",
  khaki: "#E9C27A",
  khakiDark: "#C9963F",
};

function tones(tone: SpriteTone) {
  return tone === "grey"
    ? { body: "#66708F", shade: "#535C7A", belly: "#8891AD", inner: "#E3A86B" }
    : { body: C.ink, shade: C.night, belly: C.moss, inner: "#C9773A" };
}

const ORBIT_BACK = "M14 48 A46 12 0 0 1 106 48";
const ORBIT_FRONT = "M106 48 A46 12 0 0 1 14 48";
const ORBIT_FULL = "M14 48 A46 12 0 1 1 106 48 A46 12 0 1 1 14 48";

function eyes(mood: SpriteMood, still: boolean) {
  if (mood === "success") {
    return `<g fill="none" stroke="${C.paper}" stroke-width="2.6" stroke-linecap="round">
      <path d="M44.5 53.5 Q50 46.5 55.5 53.5"/><path d="M64.5 53.5 Q70 46.5 75.5 53.5"/></g>`;
  }
  const blink = still ? "" : ` class="gatlas-eyes"`;
  const look = mood === "loading" ? -1.6 : 0.8;
  const pupils = `<circle cx="${50 + look}" cy="${mood === "loading" ? 54 : 52.6}" r="3.3" fill="${C.night}"/>
      <circle cx="${70 + look}" cy="${mood === "loading" ? 54 : 52.6}" r="3.3" fill="${C.night}"/>
      <circle cx="${51.6 + look}" cy="${mood === "loading" ? 52.8 : 51.3}" r="1.1" fill="${C.white}"/>
      <circle cx="${71.6 + look}" cy="${mood === "loading" ? 52.8 : 51.3}" r="1.1" fill="${C.white}"/>`;
  const brows =
    mood === "error"
      ? `<g fill="none" stroke="${C.paper}" stroke-width="2" stroke-linecap="round"><path d="M44.5 43.6 L54.5 43.8"/><path d="M65.5 41.5 Q71 37 76.5 40.5"/></g>`
      : "";
  return `${brows}<g${blink}><circle cx="50" cy="52" r="6.6" fill="${C.paper}"/><circle cx="70" cy="52" r="6.6" fill="${C.paper}"/>${pupils}</g>`;
}

function face(mood: SpriteMood) {
  const mouth =
    mood === "error"
      ? `<path d="M56 66.5 Q60 64.5 64 66.5" fill="none" stroke="${C.paper}" stroke-width="1.4" stroke-linecap="round"/>`
      : `<path d="M60 63 Q57.5 66.4 54.8 64.8 M60 63 Q62.5 66.4 65.2 64.8" fill="none" stroke="${C.paper}" stroke-width="1.4" stroke-linecap="round"/>`;
  return `<path d="M57.4 59.6 L62.6 59.6 L60 62.8 Z" fill="${C.goldLight}" stroke="${C.goldLight}" stroke-width="1" stroke-linejoin="round"/>
    ${mouth}
    <g stroke="${C.paper}" stroke-width="1.1" stroke-linecap="round" opacity="0.7">
      <path d="M44 61.5 L30 59"/><path d="M44 64.5 L31 66.5"/><path d="M76 61.5 L90 59"/><path d="M76 64.5 L89 66.5"/>
    </g>`;
}

function accessoryBack(variant: SpriteVariant) {
  switch (variant) {
    case "historiador":
      return `<g transform="rotate(24 86 34)"><path d="M84 8 C 94 16, 92 34, 86 44 C 82 32, 80 18, 84 8 Z" fill="${C.white}" stroke="${C.gold}" stroke-width="1.2"/><path d="M84 12 L86 44" stroke="${C.gold}" stroke-width="1"/></g>`;
    default:
      return "";
  }
}

function accessoryFront(variant: SpriteVariant) {
  switch (variant) {
    case "cartografo":
      return `<g transform="rotate(-12 34 98)">
        <rect x="14" y="92" width="34" height="12" rx="6" fill="${C.white}" stroke="${C.gold}" stroke-width="1.4"/>
        <path d="M20 98 H42" stroke="${C.gold}" stroke-width="1.1" stroke-dasharray="2.2 2.2"/>
        <circle cx="46" cy="98" r="4.4" fill="${C.goldLight}" stroke="${C.gold}" stroke-width="1.2"/></g>`;
    case "astronomo":
      return `<g transform="rotate(-38 96 84)">
        <rect x="80" y="80" width="34" height="8" rx="2.4" fill="${C.goldLight}" stroke="${C.gold}" stroke-width="1.2"/>
        <rect x="76" y="78.6" width="7" height="10.8" rx="1.6" fill="${C.white}" stroke="${C.gold}" stroke-width="1.2"/>
        <rect x="112" y="79" width="4" height="10" rx="1.2" fill="${C.gold}"/></g>
        <path d="M60 14 L61.8 19 L67 19.4 L63 22.6 L64.4 27.6 L60 24.8 L55.6 27.6 L57 22.6 L53 19.4 L58.2 19 Z" fill="${C.goldLight}"/>`;
    case "explorador":
      return `<path d="M37 35 C 38 13, 82 13, 83 35 Z" fill="${C.khaki}" stroke="${C.khakiDark}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M41 29 C 52 26, 68 26, 79 29" fill="none" stroke="${C.khakiDark}" stroke-width="2.4"/>
        <ellipse cx="60" cy="35" rx="30" ry="5" fill="${C.khakiDark}"/>
        <circle cx="60" cy="16.5" r="2.2" fill="${C.khakiDark}"/>
        <g transform="translate(88 92)"><circle r="8" fill="${C.white}" stroke="${C.gold}" stroke-width="1.6"/>
        <path d="M0 -5.5 L2 0 L0 5.5 L-2 0 Z" fill="#A3402E"/><circle r="1.2" fill="${C.ink}"/></g>`;
    case "historiador":
      return `<g fill="none" stroke="${C.goldLight}" stroke-width="1.7"><circle cx="50" cy="52" r="9"/><circle cx="70" cy="52" r="9"/><path d="M59 51 Q60 49.4 61 51"/><path d="M41 50 L36 47"/><path d="M79 50 L84 47"/></g>
        <g transform="translate(36 96) rotate(-6)"><rect x="-14" y="-7" width="30" height="14" rx="2" fill="${C.white}" stroke="${C.gold}" stroke-width="1.2"/>
        <path d="M-10 -2 H12 M-10 2 H8" stroke="${C.gold}" stroke-width="1"/></g>`;
    case "naturalista":
      return `<path d="M60 31 C 60 24, 62 18, 66 12" fill="none" stroke="${C.fern}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M66 12 C 74 10, 78 16, 72 21 C 68 20, 65 17, 66 12 Z" fill="${C.fern}"/>
        <path d="M61.5 21 C 54 17, 50 22, 54 26 C 58 26, 61 24, 61.5 21 Z" fill="${C.fern}"/>
        <g transform="translate(92 90) rotate(-30)"><circle r="8.5" fill="${C.white}" fill-opacity="0.35" stroke="${C.goldLight}" stroke-width="2"/>
        <rect x="-1.8" y="8.5" width="3.6" height="13" rx="1.8" fill="${C.gold}"/></g>`;
    case "filosofo":
      return `<g transform="translate(60 99)"><path d="M0 -6 C -8 -10, -18 -10, -24 -7 L -24 8 C -18 5, -8 5, 0 9 Z" fill="${C.white}" stroke="${C.gold}" stroke-width="1.2"/>
        <path d="M0 -6 C 8 -10, 18 -10, 24 -7 L 24 8 C 18 5, 8 5, 0 9 Z" fill="${C.white}" stroke="${C.gold}" stroke-width="1.2"/>
        <path d="M-19 -3 H-5 M-19 1 H-5 M5 -3 H19 M5 1 H19" stroke="${C.gold}" stroke-width="0.9"/></g>
        <g fill="${C.goldLight}"><circle cx="92" cy="26" r="2.2"/><circle cx="98" cy="18" r="3.2"/><circle cx="106" cy="8" r="4.4"/></g>`;
  }
}

export function spriteMarkup(opts: SpriteOptions = {}) {
  const { variant = "cartografo", mood = "idle", tone = "ink", still = false, outline = false } = opts;
  const t = tones(tone);
  const stroke = outline ? `stroke="${C.paper}" stroke-width="2.4" stroke-linejoin="round"` : "";
  const showOrbit = variant === "cartografo" || variant === "astronomo";
  const animateOrbit = !still && mood === "loading";
  const breathe = still ? "" : ` class="gatlas-body"`;
  const planet = animateOrbit
    ? `<circle r="3.6" fill="${C.goldLight}"><animateMotion dur="2.4s" repeatCount="indefinite" path="${ORBIT_FULL}"/></circle>`
    : `<circle cx="89.6" cy="57.2" r="3.6" fill="${C.goldLight}"/>`;

  return `
  ${showOrbit ? `<g transform="rotate(-14 60 48)"><path d="${ORBIT_BACK}" fill="none" stroke="${C.gold}" stroke-width="1.6" stroke-linecap="round"/><circle cx="16.8" cy="43.9" r="2" fill="${C.gold}"/></g>` : ""}
  ${accessoryBack(variant)}
  <g${breathe}>
    <path d="M88 106 C 106 104, 110 86, 98 80" fill="none" stroke="${outline ? C.paper : t.body}" stroke-width="${outline ? 11 : 7}" stroke-linecap="round"/>
    ${outline ? `<path d="M88 106 C 106 104, 110 86, 98 80" fill="none" stroke="${t.body}" stroke-width="7" stroke-linecap="round"/>` : ""}
    <path d="M30 112 C 27 91, 37 70, 60 68 C 83 70, 93 91, 90 112 Z" fill="${t.body}" ${stroke}/>
    <ellipse cx="60" cy="97" rx="14" ry="13" fill="${t.belly}"/>
    <ellipse cx="49" cy="111" rx="7.5" ry="4" fill="${t.belly}" ${stroke}/>
    <ellipse cx="71" cy="111" rx="7.5" ry="4" fill="${t.belly}" ${stroke}/>
    <path d="M37.5 41 L35.5 17.5 L54 32 Z" fill="${t.body}" stroke="${outline ? C.paper : t.body}" stroke-width="${outline ? 2.4 : 2}" stroke-linejoin="round"/>
    <path d="M82.5 41 L84.5 17.5 L66 32 Z" fill="${t.body}" stroke="${outline ? C.paper : t.body}" stroke-width="${outline ? 2.4 : 2}" stroke-linejoin="round"/>
    <path d="M40.5 34.5 L39.8 24.5 L48.5 31.5 Z" fill="${t.inner}"/>
    <path d="M79.5 34.5 L80.2 24.5 L71.5 31.5 Z" fill="${t.inner}"/>
    <ellipse cx="60" cy="52" rx="26.5" ry="23" fill="${t.body}" ${stroke}/>
    ${eyes(mood, still)}
    ${face(mood)}
    ${accessoryFront(variant)}
  </g>
  ${showOrbit ? `<g transform="rotate(-14 60 48)"><path d="${ORBIT_FRONT}" fill="none" stroke="${C.gold}" stroke-width="1.6" stroke-linecap="round"/>${planet}</g>` : ""}
  ${mood === "error" ? `<path d="M96 22 C 96 15, 106 15, 106 21 C 106 25, 101 25.5, 101 30" fill="none" stroke="${C.goldLight}" stroke-width="2.4" stroke-linecap="round"/><circle cx="101" cy="35" r="1.6" fill="${C.goldLight}"/>` : ""}`;
}

export function spriteSvg(opts: SpriteOptions = {}, size = 120) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="${size}" height="${size}">${spriteMarkup({ ...opts, still: true })}</svg>`;
}

/** Simplified head with orbit: legible down to 16px. */
export function markMarkup({ background = true, dark = false } = {}) {
  const bg = background
    ? `<rect width="64" height="64" rx="15" fill="${dark ? C.paper : C.ink}"/>`
    : "";
  const body = dark ? C.ink : C.paper;
  const eye = dark ? C.paper : C.ink;
  return `${bg}
  <g transform="rotate(-14 32 33)"><path d="M6 33 A26 7 0 0 1 58 33" fill="none" stroke="${C.goldLight}" stroke-width="2.6" stroke-linecap="round"/></g>
  <path d="M16 31 L15 11 L28 21 Z M48 31 L49 11 L36 21 Z" fill="${body}" stroke="${body}" stroke-width="2.4" stroke-linejoin="round"/>
  <ellipse cx="32" cy="35" rx="18" ry="15.5" fill="${body}"/>
  <circle cx="25.5" cy="34.5" r="3.6" fill="${eye}"/><circle cx="38.5" cy="34.5" r="3.6" fill="${eye}"/>
  <path d="M30 41 L34 41 L32 43.4 Z" fill="${C.gold}"/>
  <g transform="rotate(-14 32 33)"><path d="M58 33 A26 7 0 0 1 6 33" fill="none" stroke="${C.goldLight}" stroke-width="2.6" stroke-linecap="round"/><circle cx="50" cy="38.2" r="3" fill="${C.goldLight}"/></g>`;
}

export function markSvg(opts: { background?: boolean; dark?: boolean } = {}, size = 64) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="${size}" height="${size}">${markMarkup(opts)}</svg>`;
}
