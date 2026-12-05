import type { Theme, ThemeSlug } from "./types";

export const THEMES: Theme[] = [
  {
    slug: "universo",
    name: "Universo",
    question: "O que existe além de nós?",
    description:
      "O céu de uma data, a fronteira entre o dia e a noite e os satélites que cruzam sobre a sua cabeça.",
    mascot: "astronomo",
    anchor: [-70.4, -24.6],
  },
  {
    slug: "planeta",
    name: "Planeta",
    question: "A Terra nunca fica parada.",
    description:
      "Terremotos registrados agora, o clima que mudou na sua cidade, o outro lado do mundo e até onde a vista alcança.",
    mascot: "explorador",
    anchor: [139.7, 35.6],
  },
  {
    slug: "natureza",
    name: "Natureza",
    question: "Há vida onde você menos espera.",
    description:
      "Ocorrências documentadas de espécies perto de qualquer lugar, com fonte, data e instituição responsável.",
    mascot: "naturalista",
    anchor: [-60.0, -3.1],
  },
  {
    slug: "historia",
    name: "História",
    question: "O passado deixou pistas.",
    description:
      "Fotografias antigas das ruas, fronteiras que deixaram de existir e jornais de outro século.",
    mascot: "historiador",
    anchor: [12.5, 41.9],
  },
  {
    slug: "humanidade",
    name: "Humanidade",
    question: "O mundo através de nós.",
    description:
      "O dia em que você nasceu, a geografia do seu nome, rádios do planeta e quanto o mundo mudou durante uma vida.",
    mascot: "filosofo",
    anchor: [-43.2, -22.9],
  },
];

export const THEME_BY_SLUG = Object.fromEntries(
  THEMES.map((t) => [t.slug, t]),
) as Record<ThemeSlug, Theme>;

export function getTheme(slug: string): Theme | undefined {
  return THEMES.find((t) => t.slug === slug);
}
