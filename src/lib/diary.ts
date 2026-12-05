"use client";

import { useSyncExternalStore } from "react";

/**
 * Local-only diary. Everything lives in localStorage under one key; nothing
 * leaves the browser. Precise location or birth dates are never stored
 * unless the visitor writes them into a discovery note themselves.
 */

export interface Discovery {
  id: string;
  expedition: string;
  title: string;
  detail: string;
  href?: string;
  savedAt: string;
}

export interface DiaryState {
  version: 1;
  visited: Record<string, string>;
  favorites: string[];
  discoveries: Discovery[];
  radioHistory: boolean;
}

const KEY = "gatlas:diario";
const EMPTY: DiaryState = { version: 1, visited: {}, favorites: [], discoveries: [], radioHistory: false };

/** Expeditions that changed slug: old diaries keep their visits and saves. */
const RENAMED: Record<string, string> = { gatelite: "orbita" };
const rename = (slug: string) => RENAMED[slug] ?? slug;

function migrate(state: DiaryState): DiaryState {
  return {
    ...state,
    visited: Object.fromEntries(Object.entries(state.visited ?? {}).map(([k, v]) => [rename(k), v])),
    favorites: [...new Set((state.favorites ?? []).map(rename))],
    discoveries: (state.discoveries ?? []).map((d) => ({
      ...d,
      expedition: rename(d.expedition),
      href: d.href?.replace("/atlas/universo/gatelite/", "/atlas/universo/orbita/"),
    })),
  };
}

let cache: DiaryState | null = null;
const listeners = new Set<() => void>();

function read(): DiaryState {
  if (cache) return cache;
  if (typeof window === "undefined") return EMPTY;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? migrate({ ...EMPTY, ...(JSON.parse(raw) as DiaryState) }) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: DiaryState) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep in memory for this session */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useDiary() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const diary = {
  markVisited(slug: string) {
    const s = read();
    if (s.visited[slug]) return;
    write({ ...s, visited: { ...s.visited, [slug]: new Date().toISOString() } });
  },
  toggleFavorite(slug: string) {
    const s = read();
    const favorites = s.favorites.includes(slug) ? s.favorites.filter((f) => f !== slug) : [...s.favorites, slug];
    write({ ...s, favorites });
  },
  saveDiscovery(d: Omit<Discovery, "id" | "savedAt">) {
    const s = read();
    const item: Discovery = { ...d, id: crypto.randomUUID(), savedAt: new Date().toISOString() };
    write({ ...s, discoveries: [item, ...s.discoveries].slice(0, 500) });
    return item;
  },
  removeDiscovery(id: string) {
    const s = read();
    write({ ...s, discoveries: s.discoveries.filter((d) => d.id !== id) });
  },
  setRadioHistory(enabled: boolean) {
    write({ ...read(), radioHistory: enabled });
  },
  export() {
    return JSON.stringify(read(), null, 2);
  },
  import(json: string) {
    const parsed = JSON.parse(json) as Partial<DiaryState>;
    if (!parsed || typeof parsed !== "object" || parsed.version !== 1) {
      throw new Error("Arquivo de diário inválido.");
    }
    write(
      migrate({
        ...EMPTY,
        visited: parsed.visited ?? {},
        favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
        discoveries: Array.isArray(parsed.discoveries) ? parsed.discoveries : [],
        radioHistory: Boolean(parsed.radioHistory),
      }),
    );
  },
  clear() {
    write(EMPTY);
  },
};

/** Generic opt-in local list, used for radio favorites and history. */
export function useLocalList<T>(key: string) {
  const fullKey = `gatlas:${key}`;
  const get = () => {
    if (typeof window === "undefined") return "[]";
    return window.localStorage.getItem(fullKey) ?? "[]";
  };
  const raw = useSyncExternalStore(
    (cb) => {
      const h = (e: Event) => {
        if (!(e instanceof StorageEvent) || e.key === fullKey) cb();
      };
      window.addEventListener("storage", h);
      window.addEventListener(`gatlas:${key}`, h);
      return () => {
        window.removeEventListener("storage", h);
        window.removeEventListener(`gatlas:${key}`, h);
      };
    },
    get,
    () => "[]",
  );
  const list = safeParse<T[]>(raw, []);
  const set = (next: T[]) => {
    window.localStorage.setItem(fullKey, JSON.stringify(next));
    window.dispatchEvent(new Event(`gatlas:${key}`));
  };
  return [list, set] as const;
}

function safeParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
