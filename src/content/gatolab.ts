import type { MascotVariant } from "@/content/types";

/**
 * Gatolab: the family of open-science projects Gatlas belongs to. One cat,
 * three ways of looking at the world. Shared by the /gatolab/ page and the
 * footer, so the names, verbs and links live in one place.
 */

export interface LabProject {
  /** Accent-free id, used for in-page anchors. */
  slug: string;
  name: string;
  /** The one-word invitation each project makes. */
  verb: string;
  url: string;
  /** Internal route (this site) or external link. */
  internal?: boolean;
  host: string;
  pitch: string;
  detail: string;
  finds: string[];
  mascot: MascotVariant;
  /** Sky classes for the card: --d-ink glow over a --d-deep base. */
  sky: string;
}

export const GATOLAB = {
  name: "Gatolab",
  path: "/gatolab/",
  tagline: "Um universo de ciência aberta, criado para pessoas curiosas.",
  projects: [
    {
      slug: "gatelite",
      name: "Gatélite",
      verb: "Observe",
      url: "https://gatelite.vercel.app",
      host: "gatelite.vercel.app",
      pitch: "A Terra de hoje, vista de cima.",
      detail:
        "O observatório onde tudo começou. Veja o seu lugar pelos olhos dos satélites: a imagem de hoje, quem passou por cima e como a paisagem mudou ao longo dos anos.",
      finds: ["Imagens de satélite do dia", "Satélites passando agora", "Eventos naturais em curso"],
      mascot: "astronomo",
      sky: "[--d-ink:#d0601a] [--d-deep:#0b0d1c]",
    },
    {
      slug: "gatlas",
      name: "Gatlas",
      verb: "Descubra",
      url: "/",
      internal: true,
      host: "gatlas-explorer.vercel.app",
      pitch: "Um pequeno explorador em um mundo infinito.",
      detail:
        "Um atlas de curiosidades com dados reais: o céu de qualquer data, terremotos agora, o outro lado da Terra, a geografia do seu nome e mais expedições guiadas por um gato cartógrafo.",
      finds: ["15 expedições em cinco domínios", "Uma descoberta nova por dia", "Diário local, sem conta"],
      mascot: "cartografo",
      sky: "[--d-ink:#2554d0] [--d-deep:#071763]",
    },
    {
      slug: "gatoterra",
      name: "Gatoterra",
      verb: "Preserve",
      url: "https://gatoterra.vercel.app",
      host: "gatoterra.vercel.app",
      pitch: "A Terra tem memória.",
      detail:
        "Um observatório ambiental do Brasil: fogo, desmatamento, ar e biodiversidade contados com dados abertos e com a fonte de cada número à vista. Do foco de calor de agora à história ambiental do seu município.",
      finds: ["Focos de calor do INPE ao vivo", "Os seis biomas e o seu município", "Espécies registradas perto de você"],
      mascot: "naturalista",
      sky: "[--d-ink:#2c7a3a] [--d-deep:#0d3a19]",
    },
  ] satisfies LabProject[],
} as const;
