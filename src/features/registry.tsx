"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/**
 * One client component per expedition, each in its own chunk. Every expedition
 * shares the single [expedicao] route, so static imports put all fifteen tools
 * (USGS, IBGE, satellites, the star chart...) into one bundle that every
 * expedition page downloaded. next/dynamic keeps the prerender and loads only
 * the tool the page renders. The map lives in a client module on purpose: from
 * a server module every dynamic() still became a script tag on every page.
 */
const TOOLS: Record<string, ComponentType> = {
  "antes-de-mim": dynamic(() => import("./antes-de-mim/tool")),
  selvagem: dynamic(() => import("./selvagem/tool")),
  vestigio: dynamic(() => import("./vestigio/tool")),
  frequencia: dynamic(() => import("./frequencia/tool")),
  "ultima-luz": dynamic(() => import("./ultima-luz/tool")),
  antipoda: dynamic(() => import("./antipoda/tool")),
  pulso: dynamic(() => import("./pulso/tool")),
  "memoria-climatica": dynamic(() => import("./memoria-climatica/tool")),
  xara: dynamic(() => import("./xara/tool")),
  fronteiras: dynamic(() => import("./fronteiras/tool")),
  "mesmo-ceu": dynamic(() => import("./mesmo-ceu/tool")),
  horizonte: dynamic(() => import("./horizonte/tool")),
  ontem: dynamic(() => import("./ontem/tool")),
  "enquanto-isso": dynamic(() => import("./enquanto-isso/tool")),
  orbita: dynamic(() => import("./orbita/tool")),
};

export function ExpeditionTool({ slug }: { slug: string }) {
  const Tool = TOOLS[slug];
  return Tool ? <Tool /> : null;
}
