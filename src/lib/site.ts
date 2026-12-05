export const SITE = {
  name: "Gatlas",
  wordmark: "gatlas.",
  url: "https://gatlas-explorer.vercel.app",
  title: "Gatlas — Um pequeno explorador em um mundo infinito",
  description:
    "Atlas interativo de descobertas com dados reais: o céu de qualquer data, terremotos agora, o outro lado da Terra, a geografia do seu nome e mais 11 expedições guiadas por um gato cartógrafo.",
  signature: "Um pequeno explorador em um mundo infinito.",
  locale: "pt_BR",
  repo: "https://github.com/devrafcks/gatlas",
  author: "devrafcks",
  /** Gatolab: the family of cat-led projects (Gatélite, Gatlas and Gatoterra); see content/gatolab.ts. */
  lab: "Gatolab",
  /** Gatélite: the observatory Gatlas grew out of, now its own Gatolab project. */
  gatelite: { url: "https://gatelite.vercel.app" },
} as const;

export function absoluteUrl(path = "/") {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Open Graph and Twitter blocks for a page. Next replaces (does not merge)
 * nested metadata objects, so every page passes its own complete set.
 */
export function socialMeta({ title, description, path, image = "/og/default.png" }: { title: string; description: string; path: string; image?: string }) {
  const images = [{ url: image, width: 1200, height: 630, alt: title }];
  return {
    openGraph: { type: "website" as const, locale: SITE.locale, siteName: SITE.name, url: path, title, description, images },
    twitter: { card: "summary_large_image" as const, title, description, images: [image] },
  };
}
