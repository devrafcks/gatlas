"use client";

import { useEffect, useRef } from "react";

/**
 * The footer's Gatlas: a giant cat rising from the bottom edge whose eyes
 * follow the pointer, wander when nobody moves and blink now and then.
 * Drawn in one SVG (viewBox 1200 x 700) so the eyes share its coordinates.
 */

const VB_W = 1200;
const R = 84;
const EYES = [
  { x: 482, y: 318 },
  { x: 718, y: 318 },
];
/** Share of the eye the lid covers when looking straight ahead. */
const LID = 0.16;

const INK = "#0E1C4A";
const MOSS = "#1E3170";
const PAPER = "#F4F6FB";

function lidPath(cx: number, cy: number, lid: number) {
  const y = cy - R + lid * 2 * R;
  return `M${cx - R - 4} ${cy - R - 4} H${cx + R + 4} V${y.toFixed(2)} Q${cx} ${(y + R * 0.22).toFixed(2)} ${cx - R - 4} ${y.toFixed(2)} Z`;
}

function ease(t: number) {
  return t * t * (3 - 2 * t);
}

/** A blink t ms after it starts: shut in 80, held 40, open again by 270. */
function blinkAt(t: number) {
  if (t <= 0 || t >= 270) return 0;
  if (t < 80) return ease(t / 80);
  if (t < 120) return 1;
  return 1 - ease((t - 120) / 150);
}

export function GazeCat({ children }: { children?: React.ReactNode }) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const pupils = Array.from(svg.querySelectorAll<SVGGElement>("[data-pupil]"));
    const lids = Array.from(svg.querySelectorAll<SVGPathElement>("[data-lid]"));
    const look = EYES.map(() => ({ x: 0, y: 0.15 }));
    const pointer = { x: 0, y: 0, at: -1e9 };
    let wander = { x: 0, y: 0, until: 0 };
    let blinkStart = performance.now() + 1400 + Math.random() * 2200;
    let visible = false;
    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      raf = 0;
      if (!visible || document.hidden) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const box = svg.getBoundingClientRect();
      const s = box.width / VB_W;
      const idle = now - pointer.at > 2600;
      if (idle && now > wander.until) {
        wander = {
          x: (Math.random() - 0.5) * box.width * 0.8,
          y: (Math.random() - 0.3) * box.height * 0.6,
          until: now + 1300 + Math.random() * 2200,
        };
      }
      if (now - blinkStart > 270) blinkStart = now + 2400 + Math.random() * 3800;
      const blink = blinkAt(now - blinkStart);
      const k = 1 - Math.exp(-dt / 0.11);
      EYES.forEach((eye, i) => {
        const cx = box.left + eye.x * s;
        const cy = box.top + eye.y * s;
        const dx = (idle ? cx + wander.x : pointer.x) - cx;
        const dy = (idle ? cy + wander.y : pointer.y) - cy;
        const d = Math.hypot(dx, dy);
        const m = d < 0.5 ? 0 : 1 - Math.exp(-d / (3.2 * R * s));
        const l = look[i];
        l.x += ((d ? (dx / d) * m : 0) - l.x) * k;
        l.y += ((d ? (dy / d) * m : 0) - l.y) * k;
        const px = l.x * R * 0.42;
        const py = l.y * R * (l.y < 0 ? 0.24 : 0.4);
        pupils[i].setAttribute("transform", `translate(${px.toFixed(2)} ${py.toFixed(2)})`);
        const open = LID - Math.max(-1, Math.min(1, l.y)) * (l.y > 0 ? 0.1 : 0.02);
        lids[i].setAttribute("d", lidPath(eye.x, eye.y, open + (1.04 - open) * blink));
      });
      raf = requestAnimationFrame(frame);
    };
    const wake = () => {
      if (visible && !document.hidden && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.at = performance.now();
    };
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    });
    io.observe(svg);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <div className="@container pointer-events-none relative left-1/2 aspect-[12/7] w-[max(100%,36rem)] max-w-[68rem] -translate-x-1/2 select-none">
      <svg ref={svgRef} viewBox="0 0 1200 700" className="absolute inset-0 size-full" aria-hidden focusable="false">
        <defs>
          {EYES.map((eye, i) => (
            <clipPath key={i} id={`gaze-eye-${i}`}>
              <circle cx={eye.x} cy={eye.y} r={R} />
            </clipPath>
          ))}
          <radialGradient id="gaze-ball" cx="0.46" cy="0.38" r="0.62">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.7" stopColor={PAPER} />
            <stop offset="1" stopColor="#C9D3EE" />
          </radialGradient>
        </defs>

        {/* orbit, back half */}
        <g transform="rotate(-8 600 470)">
          <path d="M40 470 A560 112 0 0 1 1160 470" fill="none" stroke="#F07A1E" strokeWidth="7" strokeLinecap="round" />
          <circle cx="68" cy="440" r="9" fill="#F07A1E" />
        </g>

        {/* shoulders and belly */}
        <path d="M70 700 C 90 560, 300 488, 600 482 C 900 488, 1110 560, 1130 700 Z" fill={INK} />
        <ellipse cx="600" cy="712" rx="300" ry="118" fill={MOSS} />

        {/* ears */}
        <path d="M338 236 L300 26 L520 150 Z" fill={INK} stroke={INK} strokeWidth="16" strokeLinejoin="round" />
        <path d="M862 236 L900 26 L680 150 Z" fill={INK} stroke={INK} strokeWidth="16" strokeLinejoin="round" />
        <path d="M362 196 L346 86 L466 152 Z" fill="#C9773A" />
        <path d="M838 196 L854 86 L734 152 Z" fill="#C9773A" />

        {/* head */}
        <ellipse cx="600" cy="330" rx="306" ry="250" fill={INK} />

        {/* eyes */}
        {EYES.map((eye, i) => (
          <g key={i} clipPath={`url(#gaze-eye-${i})`}>
            <circle cx={eye.x} cy={eye.y} r={R} fill="url(#gaze-ball)" />
            <g data-pupil transform="translate(0 6)">
              <circle cx={eye.x} cy={eye.y} r={R * 0.44} fill="#08122F" />
              <circle cx={eye.x + R * 0.16} cy={eye.y - R * 0.17} r={R * 0.12} fill="#FFFFFF" />
            </g>
            <path data-lid d={lidPath(eye.x, eye.y, LID)} fill={INK} />
          </g>
        ))}

        {/* nose, mouth, whiskers */}
        <path d="M572 438 L628 438 L600 472 Z" fill="#FFB547" stroke="#FFB547" strokeWidth="10" strokeLinejoin="round" />
        <path d="M600 474 Q 576 512 546 496 M600 474 Q 624 512 654 496" fill="none" stroke={PAPER} strokeWidth="9" strokeLinecap="round" />
        <g stroke={PAPER} strokeWidth="7" strokeLinecap="round" opacity="0.7">
          <path d="M410 452 L232 422" />
          <path d="M410 486 L240 512" />
          <path d="M790 452 L968 422" />
          <path d="M790 486 L960 512" />
        </g>

        {/* orbit, front half, with its planet */}
        <g transform="rotate(-8 600 470)">
          <path d="M1160 470 A560 112 0 0 1 40 470" fill="none" stroke="#F07A1E" strokeWidth="7" strokeLinecap="round" />
          <circle cx="1046" cy="540" r="24" fill="#FFB547" />
        </g>
      </svg>
      {children && <div className="pointer-events-auto absolute top-[91.5%] left-1/2 -translate-x-1/2 -translate-y-1/2">{children}</div>}
    </div>
  );
}
