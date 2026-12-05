"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { FeatureCollection } from "geojson";
import landTopo from "world-atlas/land-110m.json";
import { EXPEDITIONS } from "@/content/expeditions";
import { THEME_STYLE } from "@/components/theme-styles";
import { globeBus } from "./globe-bus";

const SIZE = 560;
const land = feature(
  landTopo as unknown as Topology,
  (landTopo as unknown as Topology).objects.land as GeometryCollection,
) as unknown as FeatureCollection;
const graticule = geoGraticule10();

/** Route order: a dotted itinerary that visits every expedition once. */
const ROUTE = [
  "antes-de-mim", "selvagem", "memoria-climatica", "antipoda", "xara", "gatelite",
  "ontem", "frequencia", "vestigio", "fronteiras", "enquanto-isso", "horizonte", "pulso", "ultima-luz", "mesmo-ceu",
];

const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - 2 ** (-10 * t));

export function HeroGlobe() {
  const [rotation, setRotation] = useState<[number, number]>([46, 12]);
  const [active, setActive] = useState<string | null>(null);
  const rotRef = useRef(rotation);
  const interacting = useRef(false);
  const anim = useRef<number | null>(null);
  const reduced = useRef(false);

  useEffect(() => {
    rotRef.current = rotation;
  }, [rotation]);

  const projection = useMemo(
    () => geoOrthographic().scale(SIZE / 2 - 8).translate([SIZE / 2, SIZE / 2]).clipAngle(90).rotate([rotation[0], rotation[1], 0]),
    [rotation],
  );
  const path = useMemo(() => geoPath(projection), [projection]);

  const routeLine = useMemo(() => {
    const coords = ROUTE.map((s) => EXPEDITIONS.find((e) => e.slug === s)!.pin);
    return path({ type: "LineString", coordinates: coords }) ?? "";
  }, [path]);

  // Auto rotation, paused while the visitor interacts or prefers reduced motion.
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!interacting.current && anim.current === null && document.visibilityState === "visible") {
        setRotation(([l, p]) => [l + dt * 0.006, p]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // External focus requests (featured cards, Surpreenda-me).
  useEffect(
    () =>
      globeBus.subscribe((slug) => {
        setActive(slug);
        if (!slug) {
          interacting.current = false;
          return;
        }
        const exp = EXPEDITIONS.find((e) => e.slug === slug);
        if (!exp) return;
        interacting.current = true;
        const from: [number, number] = [-rotRef.current[0], -rotRef.current[1]];
        const to: [number, number] = [exp.pin[0], Math.max(-50, Math.min(50, exp.pin[1]))];
        if (reduced.current) {
          setRotation([-to[0], -to[1]]);
          return;
        }
        const interp = geoInterpolate(from, to);
        const start = performance.now();
        const dur = 1100;
        if (anim.current) cancelAnimationFrame(anim.current);
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / dur);
          const [lon, lat] = interp(easeOutExpo(t));
          setRotation([-lon, -lat]);
          anim.current = t < 1 ? requestAnimationFrame(step) : null;
        };
        anim.current = requestAnimationFrame(step);
      }),
    [],
  );

  // Drag to rotate.
  const drag = useRef<{ x: number; y: number; r: [number, number] } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, r: rotRef.current };
    interacting.current = true;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const k = 0.32;
    const { x, y, r } = drag.current;
    setRotation([r[0] + (e.clientX - x) * k, Math.max(-60, Math.min(60, r[1] - (e.clientY - y) * k))]);
  };
  const onPointerUp = () => {
    drag.current = null;
    interacting.current = false;
  };

  const center: [number, number] = [-rotation[0], -rotation[1]];

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      className="h-auto w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
      role="img"
      aria-label="Globo com a rota das quinze expedições do atlas. Arraste para girar."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <defs>
        <radialGradient id="globe-shade" cx="38%" cy="32%" r="75%">
          <stop offset="0%" stopColor="#3b5247" />
          <stop offset="70%" stopColor="#22332b" />
          <stop offset="100%" stopColor="#17231e" />
        </radialGradient>
        <radialGradient id="globe-rim" cx="50%" cy="50%" r="50%">
          <stop offset="86%" stopColor="#c9ae6e" stopOpacity="0" />
          <stop offset="100%" stopColor="#c9ae6e" stopOpacity="0.22" />
        </radialGradient>
      </defs>
      <circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2 - 8} fill="url(#globe-shade)" />
      <path d={path(graticule) ?? ""} fill="none" stroke="#c9ae6e" strokeOpacity="0.28" strokeWidth="0.7" />
      <path d={path(land) ?? ""} fill="#4e6b5a" stroke="#e8dfc9" strokeOpacity="0.55" strokeWidth="0.6" />
      <path
        d={routeLine}
        fill="none"
        stroke="#e2cf9c"
        strokeWidth="1.4"
        strokeDasharray="1 6"
        strokeLinecap="round"
        className="motion-safe:animate-[route-dash_2.4s_linear_infinite]"
      />
      <circle cx={SIZE / 2} cy={SIZE / 2} r={SIZE / 2 - 8} fill="url(#globe-rim)" stroke="#c9ae6e" strokeOpacity="0.55" strokeWidth="1" />
      {EXPEDITIONS.map((e) => {
        if (geoDistance(e.pin, center) > Math.PI / 2 - 0.05) return null;
        const p = projection(e.pin);
        if (!p) return null;
        const isActive = active === e.slug;
        return (
          <g key={e.slug} transform={`translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`}>
            {isActive && <circle r="16" fill="none" stroke="#f5f0e4" strokeWidth="1.2" strokeDasharray="2 3" />}
            <circle r={isActive ? 7 : 5} fill={THEME_STYLE[e.theme].hex} stroke="#f5f0e4" strokeWidth="1.6" />
            {isActive && (
              <text y="-24" textAnchor="middle" className="fill-[#f5f0e4] font-sans text-[15px] font-medium">
                {e.title}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
