import { cn } from "@/lib/utils";

/**
 * Postal-style stamp that lands on a successful result. Decorative: the
 * status itself is announced by DataState.
 */
export function DiscoveryStamp({ label = "Nova página", date, className }: { label?: string; date?: string; className?: string }) {
  const text = `${label.toUpperCase()} · GATLAS · ATLAS VIVO · `;
  return (
    <svg
      viewBox="0 0 120 120"
      aria-hidden
      className={cn("size-24 shrink-0 animate-[stamp-land_0.7s_var(--ease-out-expo)_both] text-gold-ink", className)}
    >
      <defs>
        <path id="stamp-circle" d="M60 60 m-42 0 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0" />
      </defs>
      <circle cx="60" cy="60" r="56" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="60" cy="60" r="33" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 3" />
      <text className="fill-current font-mono text-[9.5px] tracking-[0.14em]">
        <textPath href="#stamp-circle">{text}</textPath>
      </text>
      <path
        d="M60 38 L63.2 50.5 L76 52 L65.6 59.6 L69 72 L60 64.8 L51 72 L54.4 59.6 L44 52 L56.8 50.5 Z"
        fill="currentColor"
        opacity="0.85"
      />
      {date && (
        <text x="60" y="86" textAnchor="middle" className="fill-current font-mono text-[8px]">
          {date}
        </text>
      )}
    </svg>
  );
}
