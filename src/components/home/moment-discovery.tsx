"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as Astronomy from "astronomy-engine";
import { moonAt, subPoint } from "@/lib/astro";
import { ArrowRight, RotateCw } from "lucide-react";
import { formatLatLon } from "@/lib/geo";
import { formatTime } from "@/lib/dates";

export function MomentDiscovery() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setNow(new Date()), 0);
    const iv = window.setInterval(() => setNow(new Date()), 60000);
    return () => {
      window.clearTimeout(id);
      window.clearInterval(iv);
    };
  }, []);

  if (!now) {
    return <div className="min-h-[22rem] animate-pulse rounded-[1.75rem] bg-muted" aria-hidden />;
  }

  const sun = subPoint(Astronomy.Body.Sun, now);
  const moon = subPoint(Astronomy.Body.Moon, now);
  const lunar = moonAt(now);

  return (
    <div className="grid gap-3 md:grid-cols-2" aria-live="polite">
      <article className="relative flex min-h-[22rem] flex-col gap-4 overflow-hidden rounded-[1.75rem] bg-[linear-gradient(160deg,var(--sun-0)_0%,var(--sun-1)_55%,var(--sun-2)_100%)] p-6 text-[#2a1503] sm:p-8">
        <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-[radial-gradient(circle,rgb(255_255_255/0.75)_0%,rgb(255_255_255/0)_68%)]" />
        <p className="relative text-sm font-semibold">Agora, {formatTime(now)} no seu relógio, o Sol está a pino sobre</p>
        <p className="relative font-display text-[clamp(2.6rem,5vw,4rem)] leading-[0.92] font-figure tabular">
          {formatLatLon(sun.latitude, sun.longitude, 1)}
        </p>
        <p className="relative max-w-prose text-[0.95rem] leading-relaxed text-[#4a2a08]">
          É o ponto subsolar: ali, uma vara fincada no chão quase não faz sombra. Ele percorre cerca de 15° de longitude por
          hora e oscila entre os trópicos ao longo do ano. Cálculo local com Astronomy Engine, sem refração.
        </p>
        <Link href="/atlas/universo/ultima-luz/" className="btn-pill on-dark relative mt-auto h-11 w-fit text-sm">
          Ver a fronteira entre dia e noite <ArrowRight className="size-4" aria-hidden />
        </Link>
      </article>
      <article className="sky-deep relative flex min-h-[22rem] flex-col gap-4 overflow-hidden rounded-[1.75rem] p-6 text-white sm:p-8">
        <p className="text-sm font-semibold text-white/85">
          {lunar.name}, {Math.round(lunar.illumination * 100)}% iluminada, a Lua está no zênite de
        </p>
        <p className="font-display text-[clamp(2.6rem,5vw,4rem)] leading-[0.92] font-figure tabular">
          {formatLatLon(moon.latitude, moon.longitude, 1)}
        </p>
        <p className="max-w-prose text-[0.95rem] leading-relaxed text-white/85">
          Quem estiver nesse ponto vê a Lua exatamente sobre a cabeça, se for noite e o céu estiver limpo. A fase é a mesma para
          todo o planeta; o que muda é a hora em que ela nasce.
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3">
          <Link href="/atlas/universo/mesmo-ceu/" className="btn-pill relative h-11 bg-white! text-sm text-ink!">
            Reconstruir o céu de hoje <ArrowRight className="size-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setNow(new Date())}
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white"
          >
            <RotateCw className="size-3.5" aria-hidden /> Recalcular
          </button>
        </div>
      </article>
    </div>
  );
}
