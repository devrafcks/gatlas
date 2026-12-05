"use client";

import Link from "next/link";
import { useEffect, useId, useRef } from "react";

function ease(t: number) {
  return t * t * (3 - 2 * t);
}

/** Mist timing, ms: dissolve, stay (from the last hover), re-form. */
const MIST = { rise: 500, hold: 1300, fall: 600 };

/** The footer wordmark: hover or focus turns it to cloud, then it re-forms. */
export function MistWordmark({ className }: { className?: string }) {
  const wordRef = useRef<HTMLSpanElement>(null);
  const filterRef = useRef<SVGFilterElement>(null);
  const linkRef = useRef<HTMLAnchorElement>(null);
  const filterId = "gatlas-mist-" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    const word = wordRef.current;
    const filter = filterRef.current;
    const link = linkRef.current;
    if (!word || !filter || !link || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const push = filter.querySelector("feDisplacementMap")!;
    const blur = filter.querySelector("feGaussianBlur")!;
    const mix = filter.querySelector("feComposite")!;
    let amount = 0;
    let goal = 0;
    let holdUntil = 0;
    let raf = 0;
    let last = 0;

    const paint = () => {
      if (amount <= 0.001) {
        word.style.filter = "";
        word.style.opacity = "";
        return;
      }
      const a = ease(Math.min(1, amount));
      const unit = (parseFloat(getComputedStyle(word).fontSize) || 96) / 76;
      push.setAttribute("scale", (24 * a * unit).toFixed(2));
      blur.setAttribute("stdDeviation", (4.4 * a * unit).toFixed(2));
      mix.setAttribute("k1", (1.6 * a).toFixed(3));
      mix.setAttribute("k2", (1 - 0.96 * a).toFixed(3));
      word.style.filter = `url(#${filterId})`;
      word.style.opacity = (1 - 0.5 * a).toFixed(3);
    };
    const frame = (now: number) => {
      const dt = Math.min(50, now - last);
      last = now;
      if (goal === 1 && amount >= 1 && now >= holdUntil) goal = 0;
      amount = goal === 1 ? Math.min(1, amount + dt / MIST.rise) : Math.max(0, amount - dt / MIST.fall);
      paint();
      raf = amount > 0 || goal === 1 ? requestAnimationFrame(frame) : 0;
    };
    const start = () => {
      goal = 1;
      holdUntil = performance.now() + MIST.hold;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    link.addEventListener("pointerenter", start);
    link.addEventListener("focus", start);
    return () => {
      cancelAnimationFrame(raf);
      link.removeEventListener("pointerenter", start);
      link.removeEventListener("focus", start);
      word.style.filter = "";
      word.style.opacity = "";
    };
  }, [filterId]);

  return (
    <>
      <svg className="absolute size-0 overflow-hidden" aria-hidden focusable="false">
        <filter ref={filterRef} id={filterId} x="-30%" y="-70%" width="160%" height="240%" colorInterpolationFilters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.05" numOctaves="2" seed="11" result="drift" />
          <feDisplacementMap in="SourceGraphic" in2="drift" scale="0" xChannelSelector="R" yChannelSelector="G" result="moved" />
          <feGaussianBlur in="moved" stdDeviation="0" result="soft" />
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="4" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 3 -1.05" result="grain" />
          <feComposite in="soft" in2="grain" operator="arithmetic" k1="0" k2="1" k3="0" k4="0" result="eroded" />
          <feGaussianBlur in="eroded" stdDeviation="0.5" />
        </filter>
      </svg>
      <Link ref={linkRef} href="/" aria-label="Gatlas, página inicial" className={className}>
        <span ref={wordRef} aria-hidden className="block">
          gatlas<span className="text-gold">.</span>
        </span>
      </Link>
    </>
  );
}
