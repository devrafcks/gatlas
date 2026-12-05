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
    return <div className="min-h-[18rem] animate-pulse rounded-3xl bg-muted/60" aria-hidden />;
  }

  const sun = subPoint(Astronomy.Body.Sun, now);
  const moon = subPoint(Astronomy.Body.Moon, now);
  const lunar = moonAt(now);

  return (
    <div className="grid gap-px overflow-hidden rounded-3xl border border-border bg-border md:grid-cols-2" aria-live="polite">
      <article className="flex flex-col gap-4 bg-card p-6 sm:p-8">
        <p className="text-sm text-muted-foreground">Agora, {formatTime(now)} no seu relógio</p>
        <p className="font-display text-2xl leading-snug sm:text-3xl">
          O Sol está a pino sobre <span className="whitespace-nowrap font-mono text-[0.8em] tabular">{formatLatLon(sun.latitude, sun.longitude, 1)}</span>.
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          É o ponto subsolar: ali, uma vara fincada no chão quase não faz sombra. Ele percorre cerca de 15° de longitude por
          hora e oscila entre os trópicos ao longo do ano. Cálculo local com Astronomy Engine, sem refração.
        </p>
        <Link href="/atlas/universo/ultima-luz/" className="mt-auto inline-flex w-fit items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
          Ver a fronteira entre dia e noite <ArrowRight className="size-4" aria-hidden />
        </Link>
      </article>
      <article className="flex flex-col gap-4 bg-card p-6 sm:p-8">
        <p className="text-sm text-muted-foreground">{lunar.name}, {Math.round(lunar.illumination * 100)}% iluminada</p>
        <p className="font-display text-2xl leading-snug sm:text-3xl">
          A Lua está no zênite de <span className="whitespace-nowrap font-mono text-[0.8em] tabular">{formatLatLon(moon.latitude, moon.longitude, 1)}</span>.
        </p>
        <p className="max-w-prose text-sm leading-relaxed text-muted-foreground">
          Quem estiver nesse ponto vê a Lua exatamente sobre a cabeça, se for noite e o céu estiver limpo. A fase é a mesma para
          todo o planeta; o que muda é a hora em que ela nasce.
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2">
          <Link href="/atlas/universo/mesmo-ceu/" className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
            Reconstruir o céu de hoje <ArrowRight className="size-4" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={() => setNow(new Date())}
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <RotateCw className="size-3.5" aria-hidden /> Recalcular
          </button>
        </div>
      </article>
    </div>
  );
}
