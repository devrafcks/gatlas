"use client";

import { RotateCw } from "lucide-react";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { Button } from "@/components/ui/button";
import { errorMessage } from "@/lib/http";
import { cn } from "@/lib/utils";
import type { MascotVariant } from "@/content/types";

export type Status = "idle" | "loading" | "success" | "empty" | "error";

interface DataStateProps {
  status: Status;
  error?: unknown;
  variant?: MascotVariant;
  loadingText?: string;
  emptyText?: string;
  idleText?: string;
  onRetry?: () => void;
  className?: string;
  children?: React.ReactNode;
}

/**
 * Renders the shared idle / loading / empty / error vocabulary and announces
 * changes through an aria-live region. On success it renders children.
 */
export function DataState({
  status,
  error,
  variant = "cartografo",
  loadingText = "Gatlas está consultando seus mapas...",
  emptyText = "Ainda não encontramos registros por aqui. Tente outra região.",
  idleText,
  onRetry,
  className,
  children,
}: DataStateProps) {
  const announce =
    status === "loading" ? loadingText : status === "empty" ? emptyText : status === "error" ? errorMessage(error) : status === "success" ? "Uma nova página para o atlas." : "";

  return (
    <div className={className}>
      <p className="sr-only" role="status" aria-live="polite">
        {announce}
      </p>
      {status === "success" ? (
        children
      ) : status === "idle" && !idleText ? null : (
        <div
          className={cn(
            "flex flex-col items-center gap-3 rounded-2xl border border-dashed border-hairline px-6 py-10 text-center",
            status === "error" && "border-destructive/40",
          )}
        >
          <AtlasMascot
            variant={status === "loading" || status === "error" ? "cartografo" : variant}
            mood={status === "loading" ? "loading" : status === "error" ? "error" : "idle"}
            className="size-24"
          />
          <p className="max-w-sm text-sm text-muted-foreground" aria-hidden>
            {status === "loading" ? loadingText : status === "empty" ? emptyText : status === "error" ? errorMessage(error) : idleText}
          </p>
          {status === "error" && onRetry && (
            <Button variant="outline" size="sm" onClick={onRetry}>
              <RotateCw /> Tentar novamente
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
