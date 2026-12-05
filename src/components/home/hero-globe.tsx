"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { geoDistance, geoGraticule10, geoInterpolate, geoOrthographic, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import type { FeatureCollection } from "geojson";
import landTopo from "world-atlas/land-110m.json";
import { EXPEDITIONS, expeditionHref } from "@/content/expeditions";
import { THEME_STYLE } from "@/components/theme-styles";
import { globeBus } from "./globe-bus";

const SIZE = 1000;
const R = 470;
const C = SIZE / 2;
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

/**
 * The Earth rising over the hero's horizon. Tilted so the visible crown shows
 * the Americas and Africa; drag to turn it, pins open their expedition.
 */
export function HeroGlobe() {
  const router = useRouter();
  const [rotation, setRotation] = useState<[number, number]>([55, 38]);
  const [active, setActive] = useState<string | null>(null);
  const rotRef = useRef(rotation);
  const interacting = useRef(false);
  const anim = useRef<number | null>(null);
  const reduced = useRef(false);
  const moved = useRef(false);

  useEffect(() => {
    rotRef.current = rotation;
  }, [rotation]);

  const projection = useMemo(
    () => geoOrthographic().scale(R).translate([C, C]).clipAngle(90).rotate([rotation[0], rotation[1], 0]),
    [rotation],
  );
  const path = useMemo(() => geoPath(projection), [projection]);

  const routeLine = useMemo(() => {
    const coords = ROUTE.map((s) => EXPEDITIONS.find((e) => e.slug === s)!.pin);
    return path({ type: "LineString", coordinates: coords }) ?? "";
  }, [path]);

  // Slow drift, paused while the visitor interacts or prefers reduced motion.
  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced.current) return;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      if (!interacting.current && anim.current === null && document.visibilityState === "visible") {
        setRotation(([l, p]) => [l + dt * 0.005, p]);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // External focus requests (Surpreenda-me): turn the pin up to the crown.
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
        // Aim a little south of the pin so it lands on the visible crown.
        const to: [number, number] = [exp.pin[0], Math.max(-60, Math.min(20, exp.pin[1] - 30))];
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
    drag.current = { x: e.clientX, y: e.clientY, r: rotRef.current };
    moved.current = false;
    interacting.current = true;
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current) return;
    const { x, y, r } = drag.current;
    if (Math.abs(e.clientX - x) + Math.abs(e.clientY - y) > 4) {
      moved.current = true;
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    }
    const k = 0.18;
    setRotation([r[0] + (e.clientX - x) * k, Math.max(-20, Math.min(62, r[1] - (e.clientY - y) * k))]);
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
      role="group"
      aria-label="Globo com a rota das quinze expedições do atlas. Arraste para girar; cada pino abre uma expedição."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <defs>
        <radialGradient id="hg-atmo" cx="50%" cy="50%" r="50%">
          <stop offset="88%" stopColor="#bfe0ff" stopOpacity="0" />
          <stop offset="94%" stopColor="#d6ebff" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#d6ebff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hg-ocean" cx="50%" cy="16%" r="88%">
          <stop offset="0%" stopColor="#2a63e8" />
          <stop offset="42%" stopColor="#123a9e" />
          <stop offset="100%" stopColor="#06154d" />
        </radialGradient>
        <radialGradient id="hg-limb" cx="50%" cy="50%" r="50%">
          <stop offset="80%" stopColor="#9cc8ff" stopOpacity="0" />
          <stop offset="100%" stopColor="#bfe0ff" stopOpacity="0.5" />
        </radialGradient>
        <linearGradient id="hg-land" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4f8ff" />
          <stop offset="55%" stopColor="#c9dbfb" />
          <stop offset="100%" stopColor="#8fb0e8" />
        </linearGradient>
      </defs>
      <circle cx={C} cy={C} r={R + 26} fill="url(#hg-atmo)" />
      <circle cx={C} cy={C} r={R} fill="url(#hg-ocean)" />
      <path d={path(graticule) ?? ""} fill="none" stroke="#dbe9ff" strokeOpacity="0.16" strokeWidth="0.8" />
      <path d={path(land) ?? ""} fill="url(#hg-land)" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="0.7" />
      <path
        d={routeLine}
        fill="none"
        stroke="#ffb547"
        strokeWidth="2.2"
        strokeDasharray="1.5 9"
        strokeLinecap="round"
        className="motion-safe:animate-[route-dash_2.4s_linear_infinite]"
      />
      <circle cx={C} cy={C} r={R} fill="url(#hg-limb)" stroke="#e3f0ff" strokeOpacity="0.7" strokeWidth="1.4" />
      {EXPEDITIONS.map((e) => {
        if (geoDistance(e.pin, center) > Math.PI / 2 - 0.06) return null;
        const p = projection(e.pin);
        if (!p) return null;
        const isActive = active === e.slug;
        const href = expeditionHref(e);
        return (
          <a
            key={e.slug}
            href={href}
            aria-label={`${e.title}: ${e.tagline}`}
            className="cursor-pointer outline-none"
            onClick={(ev) => {
              ev.preventDefault();
              if (moved.current) return;
              router.push(href);
            }}
            onPointerEnter={() => setActive(e.slug)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive(e.slug)}
            onBlur={() => setActive(null)}
          >
            <g transform={`translate(${p[0].toFixed(2)} ${p[1].toFixed(2)})`}>
              <circle r="22" fill="transparent" />
              {isActive && <circle r="20" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeDasharray="3 4" />}
              <circle r={isActive ? 10 : 7.5} fill={THEME_STYLE[e.theme].hex} stroke="#ffffff" strokeWidth="2.6" />
              {isActive && (
                <g transform="translate(0 -34)">
                  <rect x={-(e.title.length * 6.4 + 18)} y="-17" width={e.title.length * 12.8 + 36} height="30" rx="15" fill="#05081a" />
                  <text y="4" textAnchor="middle" className="fill-white font-sans text-[17px] font-semibold">
                    {e.title}
                  </text>
                </g>
              )}
            </g>
          </a>
        );
      })}
    </svg>
  );
}
