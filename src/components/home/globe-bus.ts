"use client";

type Listener = (slug: string | null) => void;
const listeners = new Set<Listener>();

/** Tiny event channel so cards and buttons can steer the hero globe. */
export const globeBus = {
  focus(slug: string | null) {
    listeners.forEach((l) => l(slug));
  },
  subscribe(l: Listener) {
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  },
};
