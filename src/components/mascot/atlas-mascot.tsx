import { useId } from "react";
import { cn } from "@/lib/utils";
import { markMarkup, spriteMarkup, type SpriteMood, type SpriteVariant, type SpriteTone } from "./sprite";

interface AtlasMascotProps {
  variant?: SpriteVariant;
  mood?: SpriteMood;
  tone?: SpriteTone;
  outline?: boolean;
  /** Accessible description. Omit when the drawing is decorative. */
  label?: string;
  className?: string;
}

export function AtlasMascot({
  variant = "cartografo",
  mood = "idle",
  tone,
  outline,
  label,
  className,
}: AtlasMascotProps) {
  const resolvedTone = tone ?? (variant === "cartografo" ? "ink" : "grey");
  return (
    <svg
      viewBox="0 0 120 120"
      className={cn("gatlas-mascot overflow-visible", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      dangerouslySetInnerHTML={{
        __html: spriteMarkup({ variant, mood, tone: resolvedTone, outline }),
      }}
    />
  );
}

export function GatlasMark({ className, dark }: { className?: string; dark?: boolean }) {
  const id = `gm${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      viewBox="0 0 64 64"
      aria-hidden
      className={className}
      dangerouslySetInnerHTML={{ __html: markMarkup({ background: true, dark, id }) }}
    />
  );
}

