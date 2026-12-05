"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/utils";

export interface Series {
  name: string;
  color: string;
  values: (number | null)[];
  dashed?: boolean;
}

interface ChartBase {
  labels: string[];
  series: Series[];
  unit: string;
  label: string;
  height?: number;
  className?: string;
  format?: (v: number) => string;
}

const W = 720;

function niceDomain(values: number[], zero = false) {
  let min = Math.min(...values, ...(zero ? [0] : []));
  let max = Math.max(...values, ...(zero ? [0] : []));
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const span = max - min;
  const step = 10 ** Math.floor(Math.log10(span / 4));
  const nice = [1, 2, 2.5, 5, 10].map((m) => m * step).find((s) => span / s <= 5) ?? step * 10;
  return { min: Math.floor(min / nice) * nice, max: Math.ceil(max / nice) * nice, step: nice };
}

function Legend({ series }: { series: Series[] }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {series.map((s) => (
        <li key={s.name} className="flex items-center gap-1.5">
          <svg width="18" height="6" aria-hidden>
            <line x1="0" y1="3" x2="18" y2="3" stroke={s.color} strokeWidth="2.5" strokeDasharray={s.dashed ? "4 3" : undefined} />
          </svg>
          {s.name}
        </li>
      ))}
    </ul>
  );
}

/** Line chart with hover readout. Patterns (dash) complement colour. */
export function LineChart({ labels, series, unit, label, height = 260, className, format = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) }: ChartBase) {
  const [hover, setHover] = useState<number | null>(null);
  const id = useId();
  const pad = { l: 48, r: 12, t: 12, b: 28 };
  const all = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  if (!all.length) return null;
  const d = niceDomain(all);
  const x = (i: number) => pad.l + (i / Math.max(1, labels.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (v - d.min) / (d.max - d.min)) * (height - pad.t - pad.b);
  const ticks: number[] = [];
  for (let v = d.min; v <= d.max + 1e-9; v += d.step) ticks.push(v);
  const every = Math.ceil(labels.length / 8);

  return (
    <figure className={cn("grid gap-2", className)}>
      <svg
        viewBox={`0 0 ${W} ${height}`}
        role="img"
        aria-labelledby={`${id}-t`}
        className="h-auto w-full touch-pan-y"
        onPointerMove={(e) => {
          const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * W;
          const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * (labels.length - 1));
          setHover(i >= 0 && i < labels.length ? i : null);
        }}
        onPointerLeave={() => setHover(null)}
      >
        <title id={`${id}-t`}>{label}</title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-hairline" strokeDasharray="2 4" />
            <text x={pad.l - 6} y={y(t) + 3.5} textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
              {format(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) =>
          i % every === 0 ? (
            <text key={l + i} x={x(i)} y={height - 8} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
              {l}
            </text>
          ) : null,
        )}
        {series.map((s) => {
          let dStr = "";
          let pen = false;
          s.values.forEach((v, i) => {
            if (v === null) {
              pen = false;
              return;
            }
            dStr += `${pen ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
            pen = true;
          });
          return <path key={s.name} d={dStr} fill="none" stroke={s.color} strokeWidth="2" strokeLinejoin="round" strokeDasharray={s.dashed ? "6 4" : undefined} />;
        })}
        {hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={pad.t} y2={height - pad.b} className="stroke-foreground/40" />
            {series.map((s) =>
              s.values[hover] !== null && s.values[hover] !== undefined ? (
                <circle key={s.name} cx={x(hover)} cy={y(s.values[hover]!)} r="3.5" fill={s.color} className="stroke-card" strokeWidth="1.5" />
              ) : null,
            )}
          </g>
        )}
      </svg>
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <Legend series={series} />
        <span className="font-mono text-xs text-muted-foreground tabular" aria-live="polite">
          {hover !== null
            ? `${labels[hover]}: ${series.map((s) => `${s.name} ${s.values[hover] == null ? "sem dado" : `${format(s.values[hover]!)} ${unit}`}`).join(" · ")}`
            : unit}
        </span>
      </figcaption>
    </figure>
  );
}

/** Grouped bars (e.g. monthly climatology for two periods). */
export function BarChart({ labels, series, unit, label, height = 240, className, format = (v) => v.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) }: ChartBase) {
  const id = useId();
  const pad = { l: 48, r: 8, t: 12, b: 28 };
  const all = series.flatMap((s) => s.values.filter((v): v is number => v !== null));
  if (!all.length) return null;
  const d = niceDomain(all, true);
  const y = (v: number) => pad.t + (1 - (v - d.min) / (d.max - d.min)) * (height - pad.t - pad.b);
  const band = (W - pad.l - pad.r) / labels.length;
  const bw = (band * 0.72) / series.length;
  const ticks: number[] = [];
  for (let v = d.min; v <= d.max + 1e-9; v += d.step) ticks.push(v);
  return (
    <figure className={cn("grid gap-2", className)}>
      <svg viewBox={`0 0 ${W} ${height}`} role="img" aria-labelledby={`${id}-t`} className="h-auto w-full">
        <title id={`${id}-t`}>{label}</title>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="stroke-hairline" strokeDasharray="2 4" />
            <text x={pad.l - 6} y={y(t) + 3.5} textAnchor="end" className="fill-muted-foreground font-mono text-[10px]">
              {format(t)}
            </text>
          </g>
        ))}
        {labels.map((l, i) => (
          <g key={l}>
            {series.map((s, j) => {
              const v = s.values[i];
              if (v === null || v === undefined) return null;
              const x0 = pad.l + i * band + band * 0.14 + j * bw;
              const top = Math.min(y(v), y(Math.max(0, d.min)));
              const h = Math.abs(y(v) - y(Math.max(0, d.min)));
              return (
                <rect key={s.name} x={x0} y={top} width={bw - 2} height={Math.max(1, h)} rx="2" fill={s.color} opacity={s.dashed ? 0.55 : 1}>
                  <title>{`${l} · ${s.name}: ${format(v)} ${unit}`}</title>
                </rect>
              );
            })}
            <text x={pad.l + i * band + band / 2} y={height - 8} textAnchor="middle" className="fill-muted-foreground font-mono text-[10px]">
              {l}
            </text>
          </g>
        ))}
      </svg>
      <figcaption className="flex flex-wrap items-center justify-between gap-2">
        <Legend series={series} />
        <span className="font-mono text-xs text-muted-foreground">{unit}</span>
      </figcaption>
    </figure>
  );
}
