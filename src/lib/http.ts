/**
 * Small fetch layer shared by every adapter: timeout, abort, bounded retry
 * with backoff, an in-memory cache and typed errors that let the UI explain
 * what went wrong instead of showing a generic failure.
 */

export type SourceErrorKind = "timeout" | "rate-limit" | "coverage" | "format" | "network" | "aborted";

export class SourceError extends Error {
  constructor(
    public kind: SourceErrorKind,
    message: string,
    public status?: number,
  ) {
    super(message);
    this.name = "SourceError";
  }
}

export interface Provenance {
  source: string;
  url: string;
  fetchedAt: string;
  observedAt?: string;
  warnings: string[];
}

interface FetchOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
  retries?: number;
  cache?: boolean;
  init?: RequestInit;
}

const memory = new Map<string, { at: number; value: unknown }>();
const TTL = 10 * 60 * 1000;

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new SourceError("aborted", "Consulta cancelada."));
    });
  });
}

async function once(url: string, opts: FetchOptions, parse: "json" | "text") {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort("timeout"), opts.timeoutMs ?? 15000);
  const onAbort = () => controller.abort("aborted");
  opts.signal?.addEventListener("abort", onAbort);
  try {
    const res = await fetch(url, { ...opts.init, signal: controller.signal });
    if (res.status === 429) throw new SourceError("rate-limit", "A fonte pediu uma pausa nas consultas.", 429);
    if (res.status === 404) throw new SourceError("coverage", "A fonte não tem registros para esta consulta.", 404);
    if (!res.ok) throw new SourceError("network", `A fonte respondeu com erro ${res.status}.`, res.status);
    try {
      return parse === "json" ? await res.json() : await res.text();
    } catch {
      throw new SourceError("format", "A resposta da fonte veio em um formato inesperado.");
    }
  } catch (err) {
    if (err instanceof SourceError) throw err;
    if (controller.signal.aborted) {
      if (opts.signal?.aborted) throw new SourceError("aborted", "Consulta cancelada.");
      throw new SourceError("timeout", "A fonte demorou demais para responder.");
    }
    throw new SourceError("network", "Não foi possível alcançar a fonte.");
  } finally {
    clearTimeout(timeout);
    opts.signal?.removeEventListener("abort", onAbort);
  }
}

async function request<T>(url: string, opts: FetchOptions, parse: "json" | "text"): Promise<T> {
  const useCache = opts.cache ?? true;
  const hit = useCache ? memory.get(url) : undefined;
  if (hit && Date.now() - hit.at < TTL) return hit.value as T;

  const retries = opts.retries ?? 1;
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const value = (await once(url, opts, parse)) as T;
      if (useCache) memory.set(url, { at: Date.now(), value });
      return value;
    } catch (err) {
      lastError = err;
      const kind = err instanceof SourceError ? err.kind : "network";
      if (kind === "aborted" || kind === "coverage" || kind === "format") break;
      if (attempt < retries) await wait(600 * 2 ** attempt + Math.random() * 300, opts.signal);
    }
  }
  throw lastError;
}

export function fetchJSON<T>(url: string, opts: FetchOptions = {}) {
  return request<T>(url, opts, "json");
}

export function fetchText(url: string, opts: FetchOptions = {}) {
  return request<string>(url, opts, "text");
}

export function provenance(source: string, url: string, extra: Partial<Provenance> = {}): Provenance {
  return { source, url, fetchedAt: new Date().toISOString(), warnings: [], ...extra };
}

export function errorMessage(err: unknown) {
  if (err instanceof SourceError) {
    switch (err.kind) {
      case "timeout":
        return "Este mapa está temporariamente indisponível: a fonte demorou demais. Tente novamente.";
      case "rate-limit":
        return "A fonte pediu uma pausa. Espere alguns segundos e tente novamente.";
      case "coverage":
        return "Ainda não encontramos registros por aqui. Tente outra região ou período.";
      case "format":
        return "A fonte respondeu em um formato que não conseguimos ler. Tente novamente mais tarde.";
      case "aborted":
        return "Consulta cancelada.";
      default:
        return "Este mapa está temporariamente indisponível. Tente novamente.";
    }
  }
  return "Algo saiu do mapa. Tente novamente.";
}

export function qs(params: Record<string, string | number | boolean | undefined | null>) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") s.set(k, String(v));
  return s.toString();
}
