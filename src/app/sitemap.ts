import type { MetadataRoute } from "next";
import { EXPEDITIONS, expeditionHref } from "@/content/expeditions";
import { THEMES } from "@/content/themes";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

const LAST_EDITION = new Date("2026-12-01");

export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"], image?: string) => ({
    url: absoluteUrl(path),
    lastModified: LAST_EDITION,
    changeFrequency,
    priority,
    ...(image ? { images: [absoluteUrl(image)] } : {}),
  });
  return [
    page("/", 1, "weekly", "/og/default.png"),
    page("/explorar/", 0.9, "weekly"),
    ...THEMES.map((t) => page(`/atlas/${t.slug}/`, 0.8, "monthly", `/og/tema-${t.slug}.png`)),
    ...EXPEDITIONS.map((e) => page(expeditionHref(e), 0.85, e.freshness === "tempo-real" || e.freshness === "diaria" ? "daily" : "monthly", `/og/${e.slug}.png`)),
    page("/sobre/", 0.5, "yearly"),
    page("/gatolab/", 0.5, "monthly", "/og/gatolab.png"),
    page("/fontes/", 0.6, "monthly"),
    page("/privacidade/", 0.3, "yearly"),
  ];
}
