import { EXPEDITIONS, expeditionHref } from "@/content/expeditions";

export function randomExpeditionHref(exclude?: string) {
  const pool = EXPEDITIONS.filter((e) => e.slug !== exclude);
  return expeditionHref(pool[Math.floor(Math.random() * pool.length)]);
}
