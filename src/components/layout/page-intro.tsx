import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import type { MascotVariant } from "@/content/types";
import { cn } from "@/lib/utils";

/** The white sheet every inner page sits on, laid over the navy frame. */
export function PageSheet({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("sheet mt-2 px-2.5 pt-2.5 pb-16 sm:mt-3 sm:px-4 sm:pt-4 sm:pb-24", className)}>{children}</div>;
}

export interface Crumb {
  href?: string;
  label: string;
}

/** Breadcrumb trail set on a sky band (white) or on the sheet. */
export function Breadcrumbs({ items, onSky }: { items: Crumb[]; onSky?: boolean }) {
  return (
    <nav aria-label="Trilha">
      <ol className={cn("flex flex-wrap items-center gap-1 text-sm", onSky ? "text-white/90" : "text-muted-foreground")}>
        {items.map((c, i) => (
          <li key={c.label} className="flex items-center gap-1">
            {i > 0 && <ChevronRight className="size-3.5" aria-hidden />}
            {c.href ? (
              <Link href={c.href} className={cn("hover:underline", onSky ? "hover:text-white" : "hover:text-foreground")}>
                {c.label}
              </Link>
            ) : (
              <span aria-current="page" className={onSky ? "text-white" : "text-foreground"}>
                {c.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * Opening band for inner pages: a night sky (or a domain sky) with one
 * condensed headline, one lead and the mascot standing on the horizon.
 */
export function PageIntro({
  title,
  lead,
  mascot,
  sky,
  crumbs,
  className,
  children,
}: {
  title: string;
  lead?: React.ReactNode;
  mascot?: MascotVariant;
  /** Domain sky classes (THEME_STYLE[x].sky); defaults to the night sky. */
  sky?: string;
  crumbs?: Crumb[];
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header
      className={cn(
        "relative overflow-hidden rounded-[1.5rem] px-6 pt-8 pb-10 text-white sm:rounded-[1.9rem] sm:px-12 sm:pt-10 sm:pb-14",
        sky ? cn("domain-sky", sky) : "sky-deep",
        className,
      )}
    >
      {crumbs && <Breadcrumbs items={crumbs} onSky />}
      <div className={cn("grid items-end gap-8 md:grid-cols-[1fr_auto]", crumbs ? "mt-10 sm:mt-14" : "mt-6 sm:mt-10")}>
        <div className="max-w-3xl">
          <h1 className="font-display text-[clamp(2.8rem,6.6vw,5.6rem)] leading-[0.9] font-extrabold tracking-[-0.03em] font-condensed">
            {title}
          </h1>
          {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/90">{lead}</p>}
          {children}
        </div>
        {mascot && <AtlasMascot variant={mascot} outline className="-mb-4 hidden size-40 md:block lg:size-48" />}
      </div>
    </header>
  );
}
