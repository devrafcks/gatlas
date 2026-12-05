"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => React.ReactNode;
  align?: "left" | "right";
}

interface Props<T> {
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T, i: number) => string;
  initial?: number;
  className?: string;
  /** Visually hide the caption when a heading already introduces the table. */
  captionHidden?: boolean;
}

/** Text equivalent for maps and charts (WCAG 1.1.1). */
export function AccessibleDataTable<T>({ caption, columns, rows, rowKey, initial = 10, className, captionHidden }: Props<T>) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, initial);
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-border bg-card", className)}>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <caption className={cn("px-4 pt-3 text-left text-sm font-medium", captionHidden && "sr-only")}>{caption}</caption>
          <thead>
            <tr className="border-b border-border text-muted-foreground">
              {columns.map((c) => (
                <th key={c.key} scope="col" className={cn("px-4 py-2.5 font-medium whitespace-nowrap", c.align === "right" ? "text-right" : "text-left")}>
                  {c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, i) => (
              <tr key={rowKey(row, i)} className="border-b border-border/60 last:border-0">
                {columns.map((c) => (
                  <td key={c.key} className={cn("px-4 py-2.5 align-top", c.align === "right" && "text-right tabular-nums")}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > initial && (
        <div className="border-t border-border px-4 py-2">
          <Button variant="ghost" size="sm" onClick={() => setAll((a) => !a)}>
            {all ? "Mostrar menos" : `Mostrar todas as ${rows.length} linhas`}
          </Button>
        </div>
      )}
    </div>
  );
}
