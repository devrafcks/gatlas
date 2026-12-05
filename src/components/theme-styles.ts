import { Orbit, Earth, Sprout, Landmark, UsersRound, type LucideIcon } from "lucide-react";
import type { ThemeSlug } from "@/content/types";

/**
 * Literal class names per domain so Tailwind can see them at build time.
 * `sky` feeds the .domain-sky gradient (same in both themes); `hex` is the
 * domain ink for SVG pins on light grounds, `glow` its tint on night grounds.
 */
export const THEME_STYLE: Record<
  ThemeSlug,
  {
    text: string;
    bg: string;
    field: string;
    border: string;
    ring: string;
    fill: string;
    stroke: string;
    sky: string;
    icon: LucideIcon;
    hex: string;
    glow: string;
  }
> = {
  universo: {
    text: "text-universo",
    bg: "bg-universo",
    field: "bg-universo-field",
    border: "border-universo/30",
    ring: "ring-universo/40",
    fill: "fill-universo",
    stroke: "stroke-universo",
    sky: "[--d-ink:#3a3fc0] [--d-deep:#12164f]",
    icon: Orbit,
    hex: "#3a3fc0",
    glow: "#8f95ff",
  },
  planeta: {
    text: "text-planeta",
    bg: "bg-planeta",
    field: "bg-planeta-field",
    border: "border-planeta/30",
    ring: "ring-planeta/40",
    fill: "fill-planeta",
    stroke: "stroke-planeta",
    sky: "[--d-ink:#c0520b] [--d-deep:#5a2104]",
    icon: Earth,
    hex: "#c0520b",
    glow: "#ffa15c",
  },
  natureza: {
    text: "text-natureza",
    bg: "bg-natureza",
    field: "bg-natureza-field",
    border: "border-natureza/30",
    ring: "ring-natureza/40",
    fill: "fill-natureza",
    stroke: "stroke-natureza",
    sky: "[--d-ink:#2c7a3a] [--d-deep:#0d3a19]",
    icon: Sprout,
    hex: "#2c7a3a",
    glow: "#7fd08c",
  },
  historia: {
    text: "text-historia",
    bg: "bg-historia",
    field: "bg-historia-field",
    border: "border-historia/30",
    ring: "ring-historia/40",
    fill: "fill-historia",
    stroke: "stroke-historia",
    sky: "[--d-ink:#b2382a] [--d-deep:#4f130c]",
    icon: Landmark,
    hex: "#b2382a",
    glow: "#ff8e7e",
  },
  humanidade: {
    text: "text-humanidade",
    bg: "bg-humanidade",
    field: "bg-humanidade-field",
    border: "border-humanidade/30",
    ring: "ring-humanidade/40",
    fill: "fill-humanidade",
    stroke: "stroke-humanidade",
    sky: "[--d-ink:#0b7381] [--d-deep:#06353d]",
    icon: UsersRound,
    hex: "#0b7381",
    glow: "#6fd3df",
  },
};
