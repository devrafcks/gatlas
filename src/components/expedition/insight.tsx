import { cn } from "@/lib/utils";

/**
 * A finding written the Gatlas way: the most relevant fact first, one line on
 * what it means, then method or caveat.
 */
export function Insight({
  label,
  value,
  children,
  className,
}: {
  label: string;
  value: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border-t border-hairline pt-3", className)}>
      <dt className="text-[0.8rem] text-muted-foreground">{label}</dt>
      <dd className="mt-1 font-display text-2xl leading-tight font-medium tabular">{value}</dd>
      {children && <dd className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{children}</dd>}
    </div>
  );
}

export function InsightGrid({ children, className }: { children: React.ReactNode; className?: string }) {
  return <dl className={cn("grid gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3", className)}>{children}</dl>;
}

export function Caveat({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("rounded-xl bg-muted px-4 py-3 text-sm leading-relaxed text-muted-foreground", className)}>{children}</p>
  );
}

export function ResultMeta({ fetchedAt, observed, source }: { fetchedAt?: string; observed?: string; source?: string }) {
  return (
    <p className="font-mono text-[0.72rem] leading-relaxed text-muted-foreground tabular">
      {source && <>Fonte: {source} · </>}
      {observed && <>Observação: {observed} · </>}
      {fetchedAt && <>Consulta: {new Date(fetchedAt).toLocaleString("pt-BR")}</>}
    </p>
  );
}
