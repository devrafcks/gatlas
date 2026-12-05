import { Orbit, Earth, Sprout, Landmark, UsersRound, type LucideIcon } from "lucide-react";
import type { ThemeSlug } from "@/content/types";

/** Literal class names per domain so Tailwind can see them at build time. */
export const THEME_STYLE: Record<
  ThemeSlug,
  { text: string; bg: string; field: string; border: string; ring: string; fill: string; stroke: string; icon: LucideIcon; hex: string }
> = {
  universo: {
    text: "text-universo",
    bg: "bg-universo",
    field: "bg-universo-field",
    border: "border-universo/30",
    ring: "ring-universo/40",
    fill: "fill-universo",
    stroke: "stroke-universo",
    icon: Orbit,
    hex: "#2e3a66",
  },
  planeta: {
    text: "text-planeta",
    bg: "bg-planeta",
    field: "bg-planeta-field",
    border: "border-planeta/30",
    ring: "ring-planeta/40",
    fill: "fill-planeta",
    stroke: "stroke-planeta",
    icon: Earth,
    hex: "#8f5320",
  },
  natureza: {
    text: "text-natureza",
    bg: "bg-natureza",
    field: "bg-natureza-field",
    border: "border-natureza/30",
    ring: "ring-natureza/40",
    fill: "fill-natureza",
    stroke: "stroke-natureza",
    icon: Sprout,
    hex: "#3d6930",
  },
  historia: {
    text: "text-historia",
    bg: "bg-historia",
    field: "bg-historia-field",
    border: "border-historia/30",
    ring: "ring-historia/40",
    fill: "fill-historia",
    stroke: "stroke-historia",
    icon: Landmark,
    hex: "#8a3b2e",
  },
  humanidade: {
    text: "text-humanidade",
    bg: "bg-humanidade",
    field: "bg-humanidade-field",
    border: "border-humanidade/30",
    ring: "ring-humanidade/40",
    fill: "fill-humanidade",
    stroke: "stroke-humanidade",
    icon: UsersRound,
    hex: "#205f65",
  },
};
