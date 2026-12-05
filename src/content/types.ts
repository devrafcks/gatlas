export type ThemeSlug =
  | "universo"
  | "planeta"
  | "natureza"
  | "historia"
  | "humanidade";

export type MascotVariant =
  | "cartografo"
  | "astronomo"
  | "explorador"
  | "historiador"
  | "naturalista"
  | "filosofo";

export type ExpeditionStatus = "disponivel" | "beta";

export type Freshness =
  | "tempo-real"
  | "diaria"
  | "snapshot"
  | "calculo-local"
  | "arquivo";

export interface SourceRef {
  name: string;
  url: string;
  license: string;
  note?: string;
}

export interface Theme {
  slug: ThemeSlug;
  name: string;
  question: string;
  description: string;
  mascot: MascotVariant;
  /** Representative coordinate used by the home globe. [lon, lat] */
  anchor: [number, number];
}

export interface Expedition {
  id: number;
  slug: string;
  theme: ThemeSlug;
  title: string;
  tagline: string;
  summary: string;
  quote: string;
  mascot: MascotVariant;
  status: ExpeditionStatus;
  freshness: Freshness;
  sources: SourceRef[];
  parameters: string[];
  related: string[];
  keywords: string[];
  /** Pin on the home globe. [lon, lat] */
  pin: [number, number];
}
