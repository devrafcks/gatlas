import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import type { MascotVariant } from "@/content/types";
import { cn } from "@/lib/utils";

/** Opening plate for non-expedition pages: one heading, one lead, optional mascot. */
export function PageIntro({
  title,
  lead,
  mascot,
  className,
  children,
}: {
  title: string;
  lead?: React.ReactNode;
  mascot?: MascotVariant;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className={cn("relative mx-auto mt-6 max-w-[88rem] overflow-hidden rounded-[1.75rem] bg-muted px-6 py-10 sm:px-10 sm:py-14", className)}>
      <div className="grid items-end gap-8 md:grid-cols-[1fr_auto]">
        <div className="max-w-3xl">
          <h1 className="font-display text-[clamp(2.6rem,6vw,5rem)] leading-[0.95] font-semibold tracking-[-0.035em] font-condensed">{title}</h1>
          {lead && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-foreground/80">{lead}</p>}
          {children}
        </div>
        {mascot && <AtlasMascot variant={mascot} className="hidden size-36 md:block lg:size-44" />}
      </div>
    </header>
  );
}
