"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";

/** Corner brackets for a .brackets frame (from the ink-orbit bento). */
export function Corners() {
  return (
    <>
      <span className="bk bk-tl" aria-hidden />
      <span className="bk bk-tr" aria-hidden />
      <span className="bk bk-bl" aria-hidden />
      <span className="bk bk-br" aria-hidden />
    </>
  );
}

/** Side panel for inputs, main area for results. Stacks on mobile. */
export function ToolLayout({
  aside,
  children,
  className,
  wide,
}: {
  aside: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  wide?: boolean;
}) {
  return (
    <div className={cn("grid items-start gap-4", wide ? "lg:grid-cols-[20rem_1fr]" : "lg:grid-cols-[22rem_1fr]", className)}>
      <aside className="brackets grid gap-5 rounded-[1.25rem] border border-border bg-card p-5 sm:p-6 lg:sticky lg:top-24">
        <Corners />
        {aside}
      </aside>
      <div className="grid min-w-0 gap-4">{children}</div>
    </div>
  );
}

export function Panel({ children, className, title, actions }: { children: React.ReactNode; className?: string; title?: string; actions?: React.ReactNode }) {
  return (
    <section className={cn("brackets rounded-[1.25rem] border border-border bg-card p-5 sm:p-6", className)}>
      <Corners />
      {(title || actions) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="font-display text-2xl leading-tight font-bold font-condensed">{title}</h2>}
          {actions}
        </div>
      )}
      {children}
    </section>
  );
}

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-semibold">
        {label}
      </label>
      {children}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** Writes query params without navigation (no re-render, no history entry). */
export function replaceUrlParams(params: Record<string, string | number | undefined | null>) {
  const url = new URL(window.location.href);
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === "") url.searchParams.delete(k);
    else url.searchParams.set(k, String(v));
  }
  window.history.replaceState(window.history.state, "", url.pathname + url.search);
}

/** Reads query params for initial state; use in useState initializers only. */
export function useUrlParams() {
  const search = useSearchParams();
  return useMemo(() => ({ get: (k: string) => search.get(k) ?? undefined, set: replaceUrlParams }), [search]);
}

export const selectClass =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50";
