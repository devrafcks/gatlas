"use client";

/**
 * Bento of three live diagrams, adapted from the ink-orbit-saas-template
 * features section to Gatlas: open sources flowing through the atlas into
 * printed pages, the engines that run in the visitor's browser, and a real
 * computed series (day length over the year) the visitor can scrub.
 *
 * Colours come from the site tokens, so it follows the light and dark themes.
 * Motion stops under prefers-reduced-motion.
 */

import Link from "next/link";
import React from "react";
import { ArrowRight } from "lucide-react";
import { EXPEDITIONS, formatNumber } from "@/content/expeditions";
import { markMarkup } from "@/components/mascot/sprite";

export type InkFeatureCopy = { title: string; description: string };

export type InkOrbitFeaturesProps = {
  /** `*word*` sets a run in the muted tone; `\n` breaks the line. */
  title?: string;
  flow?: InkFeatureCopy;
  pages?: InkFeatureCopy;
  local?: InkFeatureCopy & { tools: string[] };
  daylight?: InkFeatureCopy & { latitude: number; place: string; href: string };
  className?: string;
};

const DEFAULTS = {
  title: "Do dado aberto\n*à página do atlas.*",
  flow: {
    title: "Fontes abertas, consultadas na hora",
    description: "Cada expedição chama a fonte direto do seu navegador: USGS, NASA, IBGE, GBIF, Open-Meteo e outras. Nenhum servidor no meio.",
  },
  pages: {
    title: "Cada resposta vira uma página",
    description: "Fato principal, o que ele significa e o que os dados não dizem, com fonte, licença e hora da consulta.",
  },
  local: {
    title: "Calculado no seu navegador",
    description: "Sol, Lua, órbitas e mapas são calculados aqui. Seu diário fica no aparelho e sai em JSON quando você quiser.",
    tools: ["Sol e Lua", "Satélites", "Mapas", "Diário"],
  },
  daylight: {
    title: "Horas de luz em São Paulo",
    description: "Duração do dia, mês a mês, calculada nesta página. Passe o cursor ou use as setas para ler cada mês.",
    latitude: -23.55,
    place: "São Paulo",
    href: "/atlas/universo/ultima-luz/",
  },
};

const MONTHS = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];

/* ------------------------------------------------------------------ logic */

function clamp(v: number, a: number, b: number) {
  return Math.min(b, Math.max(a, v));
}

/** Day length in hours on the 15th of each month (NOAA approximation, -0.833° horizon). */
function daylightByMonth(latitude: number) {
  const phi = (latitude * Math.PI) / 180;
  return MONTHS.map((_, m) => {
    const n = [15, 46, 74, 105, 135, 166, 196, 227, 258, 288, 319, 349][m];
    const decl = ((23.44 * Math.PI) / 180) * Math.sin((2 * Math.PI * (284 + n)) / 365);
    const h0 = (-0.833 * Math.PI) / 180;
    const cosW = (Math.sin(h0) - Math.sin(phi) * Math.sin(decl)) / (Math.cos(phi) * Math.cos(decl));
    const w = Math.acos(clamp(cosW, -1, 1));
    return (2 * ((w * 180) / Math.PI)) / 15;
  });
}

function formatHours(h: number) {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return `${hh}h ${String(mm === 60 ? 0 : mm).padStart(2, "0")}min`;
}

/** Smooth line + closed area through values, inside a w×h box. */
function chartPaths(values: number[], w: number, h: number, pad: number) {
  const n = values.length;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || 1;
  const pts = values.map(
    (v, i) => [pad + (n < 2 ? 0 : (i / (n - 1)) * (w - pad * 2)), h - pad - ((v - lo) / span) * (h - pad * 2)] as [number, number],
  );
  let line = "";
  pts.forEach(([x, y], i) => {
    if (i === 0) {
      line = `M${x.toFixed(1)},${y.toFixed(1)}`;
      return;
    }
    const [px, py] = pts[i - 1];
    const cx = (px + x) / 2;
    line += ` C${cx.toFixed(1)},${py.toFixed(1)} ${cx.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`;
  });
  const area = n ? `${line} L${pts[n - 1][0].toFixed(1)},${h - pad} L${pts[0][0].toFixed(1)},${h - pad} Z` : "";
  return { line, area, points: pts };
}

function nearestIndex(xs: number[], x: number) {
  let best = 0;
  for (let i = 1; i < xs.length; i++) if (Math.abs(xs[i] - x) < Math.abs(xs[best] - x)) best = i;
  return best;
}

/** "Do dado *à página*\n..." → lines of { text, muted } runs. */
function parseTitle(s: string) {
  return s.split(/\n|\\n/).map((line) =>
    line
      .split("*")
      .map((text, i) => ({ text, muted: i % 2 === 1 }))
      .filter((r) => r.text),
  );
}

function useReducedMotion() {
  const [reduced, setReduced] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);
  return reduced;
}

/** true once the element has been on screen */
function useInView<T extends Element>(threshold = 0.2) {
  const ref = React.useRef<T | null>(null);
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || inView) return;
    if (typeof IntersectionObserver !== "function") {
      const id = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(id);
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [inView, threshold]);
  return [ref, inView] as const;
}

/* --------------------------------------------------------------- component */

export default function InkOrbitFeatures({ title = DEFAULTS.title, flow, pages, local, daylight, className = "" }: InkOrbitFeaturesProps) {
  const uid = "ib" + React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const copy = {
    flow: { ...DEFAULTS.flow, ...flow },
    pages: { ...DEFAULTS.pages, ...pages },
    local: { ...DEFAULTS.local, ...local },
    daylight: { ...DEFAULTS.daylight, ...daylight },
  };
  const reduced = useReducedMotion();
  const [ref, inView] = useInView<HTMLDivElement>(0.12);

  return (
    <div className={"ib-root hatch " + className}>
      <style>{IB_CSS}</style>
      <section className="ib-sec" aria-labelledby={uid + "title"}>
        <div className="ib-reveal" ref={ref} data-in={inView}>
          <h2 className="ib-h2" id={uid + "title"}>
            {parseTitle(title).map((line, i) => (
              <span key={i}>
                {line.map((run, j) => (run.muted ? <span key={j} className="ib-muted">{run.text}</span> : <React.Fragment key={j}>{run.text}</React.Fragment>))}
              </span>
            ))}
          </h2>
          <div className="ib-bento">
            <FlowCard flow={copy.flow} pages={copy.pages} uid={uid} reduced={reduced} inView={inView} />
            <LocalCard copy={copy.local} reduced={reduced} />
            <DaylightCard copy={copy.daylight} uid={uid} reduced={reduced} />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ---------------------------------------------------------------- pieces */

function Brackets() {
  return (
    <>
      <span className="ib-c ib-c-tl" aria-hidden="true" />
      <span className="ib-c ib-c-tr" aria-hidden="true" />
      <span className="ib-c ib-c-bl" aria-hidden="true" />
      <span className="ib-c ib-c-br" aria-hidden="true" />
    </>
  );
}

/** The Gatlas mark drawn inside a diagram, `size` px square. */
function Mark({ size = 18 }: { size?: number }) {
  return <g transform={`scale(${size / 64})`} dangerouslySetInnerHTML={{ __html: markMarkup({ background: true }) }} />;
}

const SOURCES = [
  { x: 52, y: 34, code: "USGS", name: "USGS · terremotos da última hora" },
  { x: 112, y: 20, code: "NASA", name: "NASA · imagens e eventos naturais" },
  { x: 160, y: 46, code: "IBGE", name: "IBGE · nomes e malhas do Brasil" },
  { x: 44, y: 96, code: "GBIF", name: "GBIF · registros de espécies" },
  { x: 150, y: 114, code: "ERA5", name: "Open-Meteo · clima desde 1940" },
];

function FlowCard({
  flow,
  pages,
  uid,
  reduced,
  inView,
}: {
  flow: InkFeatureCopy;
  pages: InkFeatureCopy;
  uid: string;
  reduced: boolean;
  inView: boolean;
}) {
  const [page, setPage] = React.useState(6);
  const [side, setSide] = React.useState<"" | "left" | "right">("");
  React.useEffect(() => {
    if (reduced || !inView) return;
    const t = window.setInterval(() => setPage((n) => (n + 1) % EXPEDITIONS.length), 2800);
    return () => window.clearInterval(t);
  }, [reduced, inView]);
  const L1 = "M117,67 C196,67 210,100 262,100";
  const L2 = "M117,73 C186,73 206,120 262,120";
  const R1 = "M378,100 C412,100 418,86 450,86";
  const R2 = "M378,120 C412,120 418,134 450,134";
  const glow = uid + "glow";
  const rays = uid + "rays";
  return (
    <div className="ib-frame ib-frame-hover ib-wide">
      <Brackets />
      <div className="ib-card" style={{ padding: 0, overflow: "hidden" }}>
        <svg className="ib-diagram" viewBox="0 0 640 178" role="img" aria-label="Dados de fontes abertas passam pelo Gatlas e viram páginas do atlas">
          <defs>
            <radialGradient id={glow} cx="320" cy="110" r="190" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="var(--ib-raise)" stopOpacity="1" />
              <stop offset="1" stopColor="var(--ib-raise)" stopOpacity="0" />
            </radialGradient>
            <linearGradient id={rays} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--ib-line-strong)" stopOpacity=".55" />
              <stop offset="1" stopColor="var(--ib-line-strong)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="640" height="178" fill={`url(#${glow})`} />
          {[-62, -38, -14, 14, 38, 62].map((a, i) => {
            const r = (d: number) => (d * Math.PI) / 180;
            return (
              <path
                key={i}
                d={`M320,110 L${(320 + Math.sin(r(a)) * 260).toFixed(1)},${(110 - Math.cos(r(a)) * 260).toFixed(1)} L${(320 + Math.sin(r(a + 7)) * 260).toFixed(1)},${(110 - Math.cos(r(a + 7)) * 260).toFixed(1)}Z`}
                fill={`url(#${rays})`}
                opacity=".5"
              />
            );
          })}

          {/* sources */}
          <g onMouseEnter={() => setSide("left")} onMouseLeave={() => setSide("")}>
            <rect x="12" y="4" width="190" height="136" fill="transparent" />
            {SOURCES.map((m, i) => (
              <line key={"l" + i} x1={m.x} y1={m.y} x2="104" y2="70" stroke="var(--ib-line-strong)" strokeDasharray="2 3" />
            ))}
            <g transform="translate(91,57)">
              <rect width="26" height="26" rx="13" className="ib-node" />
              <circle cx="13" cy="13" r="4" fill="var(--ib-accent)" />
            </g>
            {SOURCES.map((m, i) => (
              <g key={m.code} className="ib-av" tabIndex={0} role="img" aria-label={m.name}>
                <rect x={m.x - 19} y={m.y - 9} width="38" height="18" rx="9" fill="var(--ib-raise)" stroke="var(--ib-line-strong)" />
                <text x={m.x} y={m.y + 3.2} textAnchor="middle" fontSize="8" fontWeight="600" letterSpacing=".6" fill="var(--ib-ink)" fontFamily="var(--ib-mono)">
                  {m.code}
                </text>
                <circle cx={m.x + 17} cy={m.y - 8} r="2.6" fill="#22c55e" stroke="var(--ib-paper)" className={reduced ? undefined : "ib-presence"} style={{ animationDelay: i * 0.4 + "s" }} />
                <g className="ib-av-tip" transform={`translate(${m.x},${m.y - 18})`}>
                  <rect x={-m.name.length * 2.3 - 6} y="-9" width={m.name.length * 4.6 + 12} height="14" rx="7" fill="var(--ib-inv)" />
                  <text x="0" y="1" textAnchor="middle" fontSize="7.5" fill="var(--ib-inv-ink)" fontFamily="var(--ib-sans)">
                    {m.name}
                  </text>
                </g>
              </g>
            ))}
          </g>

          {[L1, L2].map((d, i) => (
            <path key={d} d={d} className={"ib-flow" + (side === "left" ? " ib-flow-on" : "") + (i ? " ib-dash" : "")} />
          ))}
          {[R1, R2].map((d, i) => (
            <path key={d} d={d} className={"ib-flow" + (side === "right" ? " ib-flow-on" : "") + (i ? " ib-dash" : "")} />
          ))}
          {!reduced &&
            [L1, L2, R1, R2].map((d, i) => (
              <circle key={"p" + i} r="2.4" className="ib-pkt">
                <animateMotion dur={2.2 + (i % 2) * 0.6 + "s"} begin={i * 0.35 + "s"} repeatCount="indefinite" path={d} />
              </circle>
            ))}

          {/* the hub */}
          <g transform="translate(262,88)">
            <rect x="-4" y="-4" width="124" height="52" rx="26" fill="none" stroke="var(--ib-line)" className={reduced ? undefined : "ib-glow"} />
            <rect width="116" height="44" rx="22" className="ib-node" style={{ filter: "drop-shadow(0 6px 10px rgba(8,18,47,.1))" }} />
            <g transform="translate(12,11)">
              <Mark size={22} />
            </g>
            <text x="42" y="26" fontSize="10" letterSpacing="1.2" fontWeight="700" fill="var(--ib-ink)" fontFamily="var(--ib-sans)">
              GATLAS
            </text>
            <path d="M100 18l4 4-4 4" fill="none" stroke="var(--ib-muted)" strokeWidth="1.3" />
          </g>

          {/* the page stack */}
          <g onMouseEnter={() => setSide("right")} onMouseLeave={() => setSide("")}>
            {[2, 1, 0].map((k) => {
              const e = EXPEDITIONS[(page - k + EXPEDITIONS.length) % EXPEDITIONS.length];
              return (
                <g key={page - k} transform={`translate(${450 + k * 12},${40 - k * 10})`} opacity={1 - k * 0.25}>
                  <g className={"ib-sheet" + (k === 0 ? " ib-sheet-new" : "")}>
                    <rect width="138" height="102" rx="6" fill="var(--ib-raise)" stroke="var(--ib-line-strong)" />
                    {k === 0 && (
                      <>
                        <text x="10" y="16" fontSize="7" fill="var(--ib-muted)" fontFamily="var(--ib-mono)">
                          {`PÁGINA Nº ${formatNumber(e.id)}`}
                        </text>
                        <text x="10" y="31" fontSize="11.5" fontWeight="800" fill="var(--ib-ink)" fontFamily="var(--ib-sans)" style={{ fontVariationSettings: '"wdth" 72' }}>
                          {e.title}
                        </text>
                        <rect x="10" y="38" width="92" height="3" rx="1.5" fill="var(--ib-line-strong)" />
                        <rect x="10" y="44" width="76" height="3" rx="1.5" fill="var(--ib-line-strong)" />
                        {[18, 26, 14, 30, 22, 34].map((h, j) => (
                          <rect key={j} x={12 + j * 13} y={92 - h} width="8" height={h} rx="1.5" fill="var(--ib-ink)" opacity={0.22 + j * 0.12} />
                        ))}
                        <path d="M92 66h34M92 74h28M92 82h32" stroke="var(--ib-line-strong)" strokeWidth="2.5" strokeLinecap="round" />
                      </>
                    )}
                  </g>
                </g>
              );
            })}
          </g>
        </svg>
        <div className="ib-wide-copy" style={{ padding: "0 22px 20px" }}>
          <div>
            <h3>{flow.title}</h3>
            <p>{flow.description}</p>
          </div>
          <div>
            <h3>{pages.title}</h3>
            <p>{pages.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ToolGlyph({ index }: { index: number }) {
  const k = index % 4;
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      {k === 0 && (
        <>
          <circle cx="-1.5" cy="1" r="3.6" />
          <path d="M-1.5 -6v1.6M-8 1h1.6M5 1h1.6M-6.1 -3.6l1.1 1.1M3.1 -3.6l-1.1 1.1" />
          <path d="M4.2 -6.4a3 3 0 1 0 2.4 4.4a2.4 2.4 0 0 1 -2.4 -4.4z" />
        </>
      )}
      {k === 1 && (
        <>
          <rect x="-2.6" y="-2.6" width="5.2" height="5.2" rx="1" transform="rotate(45)" />
          <path d="M-3.8 -3.8l-3 -3M3.8 3.8l3 3M-7.6 -4.6l3 -3M4.6 7.6l3 -3" />
        </>
      )}
      {k === 2 && (
        <>
          <circle r="6.5" />
          <path d="M-6.5 0h13M0 -6.5c3 3.4 3 9.6 0 13M0 -6.5c-3 3.4 -3 9.6 0 13" />
        </>
      )}
      {k === 3 && (
        <>
          <path d="M-5.5 -6.5h9a2 2 0 0 1 2 2v11h-9a2 2 0 0 1 -2 -2z" />
          <path d="M-5.5 4.5a2 2 0 0 1 2 -2h9M-2.5 -3h5" />
        </>
      )}
    </g>
  );
}

function LocalCard({ copy, reduced }: { copy: InkFeatureCopy & { tools: string[] }; reduced: boolean }) {
  const [hover, setHover] = React.useState(-1);
  const [auto, setAuto] = React.useState(0);
  React.useEffect(() => {
    if (reduced || hover >= 0) return;
    const t = window.setInterval(() => setAuto((a) => (a + 1) % 4), 1700);
    return () => window.clearInterval(t);
  }, [reduced, hover]);
  const on = hover >= 0 ? hover : reduced ? -1 : auto;
  const tiles = [
    { x: 66, y: 34 },
    { x: 66, y: 116 },
    { x: 234, y: 34 },
    { x: 234, y: 116 },
  ];
  const path = (i: number) => {
    const t = tiles[i];
    const dir = t.x < 150 ? -1 : 1;
    return `M${150 + dir * 17},75 H${150 + dir * 42} V${t.y} H${t.x - dir * 15}`;
  };
  return (
    <div className="ib-frame ib-frame-hover">
      <Brackets />
      <div className="ib-card">
        <svg className="ib-diagram" viewBox="0 0 300 150" role="group" aria-label="Motores que rodam no navegador">
          {tiles.map((_, i) => (
            <path key={i} d={path(i)} className={"ib-flow" + (on === i ? " ib-flow-on" : "")} />
          ))}
          {!reduced && on >= 0 && (
            <circle key={on} r="2.4" className="ib-pkt">
              <animateMotion dur="1.1s" repeatCount="indefinite" path={path(on)} />
            </circle>
          )}
          <g transform="translate(131,56)" style={{ filter: "drop-shadow(0 4px 8px rgba(8,18,47,.12))" }}>
            <Mark size={38} />
          </g>
          {tiles.map((t, i) => (
            <g
              key={i}
              className={"ib-tool" + (on === i ? " ib-tool-on" : "")}
              tabIndex={0}
              role="img"
              aria-label={copy.tools[i] ?? ""}
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(-1)}
              onFocus={() => setHover(i)}
              onBlur={() => setHover(-1)}
            >
              <rect x={t.x - 15} y={t.y - 15} width="30" height="30" rx="15" className="ib-node" />
              <g transform={`translate(${t.x},${t.y})`} style={{ color: "var(--ib-ink)" }}>
                <ToolGlyph index={i} />
              </g>
              <text
                x={t.x}
                y={t.y + (t.y < 75 ? -21 : 28)}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="600"
                fill="var(--ib-soft)"
                fontFamily="var(--ib-sans)"
                opacity={on === i ? 1 : 0}
                style={{ transition: "opacity .25s" }}
              >
                {copy.tools[i] ?? ""}
              </text>
            </g>
          ))}
          <text x="150" y="112" textAnchor="middle" fontSize="7" fill="var(--ib-muted)" fontFamily="var(--ib-mono)">
            {on >= 0 ? "calculando · " + (copy.tools[on] ?? "").toLowerCase() : "4 motores locais"}
          </text>
        </svg>
        <div style={{ marginTop: "auto" }}>
          <h3>{copy.title}</h3>
          <p>{copy.description}</p>
        </div>
      </div>
    </div>
  );
}

function DaylightCard({ copy, uid, reduced }: { copy: (typeof DEFAULTS)["daylight"]; uid: string; reduced: boolean }) {
  const [ref, inView] = useInView<HTMLDivElement>(0.3);
  const [hover, setHover] = React.useState(-1);
  const [month, setMonth] = React.useState<number | null>(null);
  React.useEffect(() => {
    const id = window.setTimeout(() => setMonth(new Date().getMonth()), 0);
    return () => window.clearTimeout(id);
  }, []);
  const W = 300;
  const H = 130;
  const vals = React.useMemo(() => daylightByMonth(copy.latitude), [copy.latitude]);
  const { line, area, points } = chartPaths(vals, W, H, 14);
  const fill = uid + "area";
  const i = hover >= 0 ? hover : (month ?? 0);
  const p = points[i];
  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setHover(nearestIndex(points.map((q) => q[0]), ((e.clientX - r.left) / r.width) * W));
  };
  const onKey = (e: React.KeyboardEvent<SVGSVGElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    setHover((h) => clamp((h < 0 ? (month ?? 0) : h) + (e.key === "ArrowRight" ? 1 : -1), 0, 11));
  };
  return (
    <div className="ib-frame ib-frame-hover" ref={ref} data-in={inView}>
      <Brackets />
      <div className="ib-card">
        <svg
          className="ib-diagram ib-chart"
          viewBox={`0 0 ${W} ${H + 6}`}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(-1)}
          onKeyDown={onKey}
          onBlur={() => setHover(-1)}
          tabIndex={0}
          role="img"
          aria-label={`${copy.title}: ${MONTHS.map((m, k) => `${m} ${formatHours(vals[k])}`).join(", ")}`}
        >
          <defs>
            <linearGradient id={fill} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="var(--ib-accent)" stopOpacity=".28" />
              <stop offset="1" stopColor="var(--ib-accent)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {[0.25, 0.5, 0.75].map((g) => (
            <line key={g} x1="14" x2={W - 14} y1={H * g} y2={H * g} stroke="var(--ib-line)" />
          ))}
          <path d={area} fill={`url(#${fill})`} />
          <path d={line} fill="none" stroke="var(--ib-ink)" strokeWidth="1.6" pathLength={1} className="ib-line-draw" opacity=".9" />
          {month !== null && (
            <>
              <line x1={points[month][0]} x2={points[month][0]} y1="10" y2={H - 14} stroke="var(--ib-line-strong)" strokeDasharray="2 3" />
              <text x={points[month][0] + (month > 8 ? -4 : 4)} y={H - 18} textAnchor={month > 8 ? "end" : "start"} fontSize="7" fill="var(--ib-muted)" fontFamily="var(--ib-mono)">
                HOJE
              </text>
            </>
          )}
          {MONTHS.map((m, k) =>
            k % 3 === 0 ? (
              <text key={m} x={points[k][0]} y={H + 4} textAnchor="middle" fontSize="7" fill="var(--ib-muted)" fontFamily="var(--ib-mono)">
                {m.toUpperCase()}
              </text>
            ) : null,
          )}
          {hover >= 0 && <line x1={p[0]} x2={p[0]} y1="8" y2={H - 14} stroke="var(--ib-ink)" strokeOpacity=".35" />}
          {!reduced && hover < 0 && <circle cx={p[0]} cy={p[1]} r="7" fill="var(--ib-accent)" opacity=".25" className="ib-glow" />}
          <circle cx={p[0]} cy={p[1]} r="3.4" fill="var(--ib-raise)" stroke="var(--ib-accent)" strokeWidth="1.8" />
          <g transform={`translate(${clamp(p[0], 40, W - 40)},${p[1] < 34 ? p[1] + 22 : p[1] - 12})`}>
            <rect x="-34" y="-11" width="68" height="15" rx="7.5" fill="var(--ib-inv)" />
            <text x="0" y="-1" textAnchor="middle" fontSize="7.5" fill="var(--ib-inv-ink)" fontFamily="var(--ib-mono)">
              {`${MONTHS[i]} · ${formatHours(vals[i])}`}
            </text>
          </g>
        </svg>
        <div style={{ marginTop: "auto" }}>
          <h3>{copy.title}</h3>
          <p>{copy.description}</p>
          <Link href={copy.href} className="ib-link">
            Abrir a Última Luz <ArrowRight aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  );
}

const IB_CSS = `
.ib-root{--ib-page:var(--muted);--ib-paper:var(--background);--ib-card:var(--muted);--ib-raise:var(--card);--ib-ink:var(--foreground);--ib-soft:color-mix(in oklab,var(--foreground) 82%,transparent);--ib-muted:var(--muted-foreground);--ib-line:var(--border);--ib-line-strong:var(--hairline);--ib-bracket:var(--bracket);--ib-inv:var(--pill);--ib-inv-ink:var(--pill-foreground);--ib-accent:var(--sun-2);--ib-shadow:0 1px 2px rgb(8 18 47/.05),0 10px 26px -12px rgb(8 18 47/.18);--ib-sans:var(--font-sans);--ib-mono:var(--font-mono);position:relative;width:100%;color:var(--ib-ink);font-family:var(--ib-sans);font-size:15px;line-height:1.5;border-radius:1.75rem;background-color:var(--ib-page);padding:clamp(12px,2vw,24px)}
.ib-root :where(svg){display:block;max-width:none;flex:none}
.ib-sec{position:relative;background:var(--ib-paper);border:1px solid var(--ib-line);border-radius:1.25rem;padding:clamp(36px,5vw,72px) clamp(16px,3.5vw,48px);container-type:inline-size}
.ib-h2{text-align:center;font-family:var(--font-display);font-size:clamp(32px,5.4cqw,60px);line-height:.98;letter-spacing:-.025em;font-weight:800;font-variation-settings:"wdth" 70;margin:0 0 clamp(32px,4.5cqw,56px)}
.ib-h2>span{display:block}
.ib-muted{color:var(--ib-muted)}
.ib-frame{position:relative}
.ib-c{position:absolute;width:12px;height:12px;border-color:var(--ib-bracket);border-style:solid;border-width:0;pointer-events:none;transition:border-color .3s,transform .35s cubic-bezier(.2,.8,.2,1)}
.ib-c-tl{top:-6px;left:-6px;border-top-width:1.5px;border-left-width:1.5px}
.ib-c-tr{top:-6px;right:-6px;border-top-width:1.5px;border-right-width:1.5px}
.ib-c-bl{bottom:-6px;left:-6px;border-bottom-width:1.5px;border-left-width:1.5px}
.ib-c-br{bottom:-6px;right:-6px;border-bottom-width:1.5px;border-right-width:1.5px}
.ib-frame-hover:is(:hover,:focus-within)>.ib-c{border-color:var(--ib-ink)}
.ib-frame-hover:is(:hover,:focus-within)>.ib-c-tl{transform:translate(-3px,-3px)}
.ib-frame-hover:is(:hover,:focus-within)>.ib-c-tr{transform:translate(3px,-3px)}
.ib-frame-hover:is(:hover,:focus-within)>.ib-c-bl{transform:translate(-3px,3px)}
.ib-frame-hover:is(:hover,:focus-within)>.ib-c-br{transform:translate(3px,3px)}
.ib-bento{display:grid;grid-template-columns:minmax(0,1fr);gap:clamp(22px,3cqw,34px)}
@container (min-width:720px){.ib-bento{grid-template-columns:repeat(2,minmax(0,1fr))}.ib-wide{grid-column:1 / -1}}
.ib-card{background:linear-gradient(180deg,var(--ib-raise),var(--ib-card));border:1px solid var(--ib-line);border-radius:14px;padding:clamp(14px,2cqw,22px);display:flex;flex-direction:column;gap:14px;height:100%;transition:border-color .3s,box-shadow .35s}
.ib-card:hover{border-color:var(--ib-line-strong);box-shadow:var(--ib-shadow)}
.ib-card h3{font-size:17px;font-weight:700;letter-spacing:-.01em;margin:0}
.ib-card p{font-size:14px;line-height:1.55;color:var(--ib-muted);max-width:46ch;margin:4px 0 0}
.ib-link{display:inline-flex;align-items:center;gap:6px;margin-top:12px;font-size:14px;font-weight:600;color:var(--ib-ink);text-underline-offset:4px}
.ib-link:hover{text-decoration:underline}
.ib-link svg{width:16px;height:16px}
.ib-diagram{width:100%;height:auto;overflow:visible}
.ib-wide-copy{display:grid;grid-template-columns:1fr;gap:16px}
@container (min-width:560px){.ib-wide-copy{grid-template-columns:1fr 1fr}}
.ib-flow{stroke:var(--ib-line-strong);fill:none;stroke-width:1.2;transition:stroke .3s}
.ib-flow-on{stroke:var(--ib-ink)}
.ib-dash{stroke-dasharray:3 4;animation:dash-flow 1.2s linear infinite}
.ib-pkt{fill:var(--ib-accent)}
.ib-node{fill:var(--ib-raise);stroke:var(--ib-line-strong);transition:stroke .3s}
.ib-av{cursor:pointer;outline:none;transition:transform .35s cubic-bezier(.2,.8,.2,1);transform-box:fill-box;transform-origin:center}
.ib-av:hover,.ib-av:focus-visible{transform:scale(1.12)}
.ib-av:focus-visible rect:first-child{stroke:var(--ring);stroke-width:2}
.ib-av-tip{opacity:0;transition:opacity .2s;pointer-events:none}
.ib-av:hover .ib-av-tip,.ib-av:focus .ib-av-tip{opacity:1}
.ib-presence{animation:soft-pulse 2.2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
.ib-sheet-new{animation:sheet-in .7s cubic-bezier(.2,.8,.2,1) both}
.ib-tool{cursor:pointer;outline:none;transition:transform .3s cubic-bezier(.2,.8,.2,1);transform-box:fill-box;transform-origin:center}
.ib-tool:hover,.ib-tool-on{transform:translateY(-2px)}
.ib-tool-on rect.ib-node,.ib-tool:focus-visible rect.ib-node{stroke:var(--ib-ink)}
.ib-chart{cursor:crosshair;outline:none;border-radius:8px}
.ib-chart:focus-visible{box-shadow:0 0 0 2px var(--ring)}
.ib-line-draw{stroke-dasharray:1;stroke-dashoffset:0;transition:stroke-dashoffset 1.8s cubic-bezier(.4,.1,.2,1)}
[data-in="false"] .ib-line-draw{stroke-dashoffset:1}
.ib-glow{animation:soft-pulse 2s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@media (prefers-reduced-motion:reduce){
.ib-reveal{opacity:1!important;transform:none!important;transition:none}
.ib-dash,.ib-presence,.ib-glow,.ib-sheet-new{animation:none}
.ib-line-draw{transition:none;stroke-dashoffset:0!important}
}
`;
