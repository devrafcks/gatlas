"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Heart, Pause, Play, Shuffle, Volume2, ExternalLink, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { ToolLayout, Panel, Field, selectClass, useUrlParams, replaceUrlParams } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { WorldMap } from "@/components/expedition/world-map";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs, SourceError } from "@/lib/http";
import { diary, useDiary, useLocalList } from "@/lib/diary";
import countryNames from "@/content/geo/country-names.json";
import { cn } from "@/lib/utils";

const SERVERS = ["https://de1.api.radio-browser.info", "https://fi1.api.radio-browser.info", "https://de2.api.radio-browser.info"];

interface Station {
  stationuuid: string;
  name: string;
  url_resolved: string;
  homepage: string;
  country: string;
  countrycode: string;
  state: string;
  language: string;
  tags: string;
  codec: string;
  bitrate: number;
  geo_lat: number | null;
  geo_long: number | null;
  clickcount: number;
  lastcheckok: number;
}

type SavedStation = Pick<Station, "stationuuid" | "name" | "country" | "countrycode" | "url_resolved">;

const COUNTRIES = Object.values(countryNames as Record<string, { name: string; alpha2: string | null }>)
  .filter((c): c is { name: string; alpha2: string } => !!c.alpha2)
  .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));

const LANGUAGES = [
  ["", "Qualquer idioma"],
  ["portuguese", "Português"],
  ["spanish", "Espanhol"],
  ["english", "Inglês"],
  ["french", "Francês"],
  ["german", "Alemão"],
  ["italian", "Italiano"],
  ["japanese", "Japonês"],
  ["arabic", "Árabe"],
  ["hindi", "Hindi"],
  ["swahili", "Suaíli"],
] as const;

const GENRES = ["", "news", "jazz", "classical", "samba", "pop", "rock", "talk", "folk", "electronic", "reggae", "ambient"];
const GENRE_LABEL: Record<string, string> = {
  "": "Qualquer gênero",
  news: "Notícias",
  jazz: "Jazz",
  classical: "Clássica",
  samba: "Samba",
  pop: "Pop",
  rock: "Rock",
  talk: "Falada",
  folk: "Folk",
  electronic: "Eletrônica",
  reggae: "Reggae",
  ambient: "Ambiente",
};

async function radioFetch<T>(path: string, signal?: AbortSignal) {
  let last: unknown;
  for (const base of SERVERS) {
    try {
      return await fetchJSON<T>(`${base}${path}`, { signal, timeoutMs: 12000, retries: 0 });
    } catch (e) {
      if (signal?.aborted) throw e;
      last = e;
    }
  }
  throw last ?? new SourceError("network", "Radio Browser indisponível");
}

function flag(cc: string) {
  if (!/^[A-Z]{2}$/i.test(cc)) return "";
  return String.fromCodePoint(...[...cc.toUpperCase()].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

export default function FrequenciaTool() {
  const url = useUrlParams();
  const [country, setCountry] = useState(() => url.get("pais") ?? "BR");
  const [language, setLanguage] = useState("");
  const [genre, setGenre] = useState("");
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [stations, setStations] = useState<Station[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [current, setCurrent] = useState<Station | null>(null);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [volume, setVolume] = useState(0.8);
  const [nonce, setNonce] = useState(0);
  const audio = useRef<HTMLAudioElement>(null);
  const { radioHistory } = useDiary();
  const [favorites, setFavorites] = useLocalList<SavedStation>("radio-favoritos");
  const [history, setHistory] = useLocalList<SavedStation>("radio-historico");

  useEffect(() => {
    const t = setTimeout(() => setQuery(name.trim()), 400);
    return () => clearTimeout(t);
  }, [name]);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const list = await radioFetch<Station[]>(
          `/json/stations/search?${qs({
            countrycode: country || undefined,
            language: language || undefined,
            tag: genre || undefined,
            name: query || undefined,
            hidebroken: true,
            order: "clickcount",
            reverse: true,
            limit: 80,
          })}`,
          ctrl.signal,
        );
        const playable = list.filter((s) => s.url_resolved?.startsWith("https://"));
        setStations(playable);
        setFetchedAt(new Date().toISOString());
        setStatus(playable.length ? "success" : "empty");
        replaceUrlParams({ pais: country || null });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [country, language, genre, query, nonce]);

  useEffect(() => {
    if (audio.current) audio.current.volume = volume;
  }, [volume]);

  const play = (s: Station) => {
    setAudioError(null);
    setCurrent(s);
    const el = audio.current;
    if (!el) return;
    el.src = s.url_resolved;
    el.play()
      .then(() => setPlaying(true))
      .catch(() => {
        setPlaying(false);
        setAudioError("Esta estação não respondeu agora. Tente outra frequência.");
      });
    // Counts the click for the community catalog, as the API asks clients to do.
    void radioFetch(`/json/url/${s.stationuuid}`).catch(() => undefined);
    if (radioHistory) {
      const saved = { stationuuid: s.stationuuid, name: s.name, country: s.country, countrycode: s.countrycode, url_resolved: s.url_resolved };
      setHistory([saved, ...history.filter((h) => h.stationuuid !== s.stationuuid)].slice(0, 20));
    }
  };

  const toggle = () => {
    const el = audio.current;
    if (!el || !current) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setAudioError("Esta estação não respondeu agora. Tente outra frequência."));
    }
  };

  const surprise = async () => {
    try {
      const list = await radioFetch<Station[]>(`/json/stations/search?${qs({ hidebroken: true, order: "random", limit: 20, has_geo_info: true })}`);
      const s = list.find((x) => x.url_resolved?.startsWith("https://"));
      if (s) play(s);
    } catch (e) {
      setAudioError(e instanceof Error ? "Não conseguimos sortear agora. Tente novamente." : null);
    }
  };

  const isFav = current ? favorites.some((f) => f.stationuuid === current.stationuuid) : false;
  const toggleFav = () => {
    if (!current) return;
    setFavorites(
      isFav
        ? favorites.filter((f) => f.stationuuid !== current.stationuuid)
        : [{ stationuuid: current.stationuuid, name: current.name, country: current.country, countrycode: current.countrycode, url_resolved: current.url_resolved }, ...favorites],
    );
  };

  const geo = useMemo(() => stations.filter((s) => s.geo_lat !== null && s.geo_long !== null), [stations]);
  const languages = useMemo(() => new Set(stations.flatMap((s) => s.language.split(",").map((l) => l.trim()).filter(Boolean))).size, [stations]);

  return (
    <ToolLayout
      aside={
        <>
          <Field label="País" htmlFor="fr-pais">
            <select id="fr-pais" className={selectClass} value={country} onChange={(e) => setCountry(e.target.value)}>
              <option value="">Todos os países</option>
              {COUNTRIES.map((c) => (
                <option key={c.alpha2} value={c.alpha2}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Idioma" htmlFor="fr-lang">
            <select id="fr-lang" className={selectClass} value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Gênero" htmlFor="fr-gen">
            <select id="fr-gen" className={selectClass} value={genre} onChange={(e) => setGenre(e.target.value)}>
              {GENRES.map((g) => (
                <option key={g} value={g}>
                  {GENRE_LABEL[g]}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Nome da estação" htmlFor="fr-nome">
            <Input id="fr-nome" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Cultura" />
          </Field>
          <Button variant="outline" onClick={surprise}>
            <Shuffle /> Sortear uma estação do mundo
          </Button>
          <label className="flex items-start justify-between gap-3 text-sm">
            <span>
              <span className="font-medium">Guardar histórico</span>
              <span className="block text-xs text-muted-foreground">Só neste navegador. Desligado por padrão.</span>
            </span>
            <Switch checked={radioHistory} onCheckedChange={(v) => diary.setRadioHistory(v)} />
          </label>
        </>
      }
    >
      <Panel className="bg-plate text-plate-foreground">
        <audio
          ref={audio}
          preload="none"
          onPause={() => setPlaying(false)}
          onPlaying={() => setPlaying(true)}
          onError={() => {
            if (current) setAudioError("Esta estação não respondeu agora. Tente outra frequência.");
            setPlaying(false);
          }}
        />
        <div className="flex flex-wrap items-center gap-4">
          <Button size="icon-lg" variant="secondary" onClick={toggle} disabled={!current} aria-label={playing ? "Pausar" : "Tocar"} className="rounded-full">
            {playing ? <Pause /> : <Play />}
          </Button>
          <div className="min-w-0 flex-1" aria-live="polite">
            {current ? (
              <>
                <p className="truncate font-display text-2xl font-semibold">{current.name.trim()}</p>
                <p className="truncate text-sm opacity-75">
                  {flag(current.countrycode)} {current.country}
                  {current.state ? ` · ${current.state}` : ""} · {current.codec} {current.bitrate ? `${current.bitrate} kbps` : ""}
                </p>
              </>
            ) : (
              <p className="text-sm opacity-80">Escolha uma estação na lista ou sorteie uma. Em algum lugar do mundo, alguém está ouvindo agora.</p>
            )}
          </div>
          {current && (
            <Button variant="ghost" size="icon" onClick={toggleFav} aria-pressed={isFav} aria-label={isFav ? "Remover dos favoritos" : "Favoritar estação"} className="text-plate-foreground hover:bg-white/10">
              <Heart className={cn(isFav && "fill-current")} />
            </Button>
          )}
          <label className="flex items-center gap-2 text-sm">
            <Volume2 className="size-4" aria-hidden />
            <span className="sr-only">Volume</span>
            <input type="range" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(Number(e.target.value))} className="w-24 accent-[var(--gold)]" />
          </label>
        </div>
        {audioError && <p className="mt-3 text-sm text-[#f1c9bd]" role="alert">{audioError}</p>}
        {current && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            {current.homepage && (
              <a href={current.homepage} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline-offset-4 hover:underline">
                Site da emissora <ExternalLink className="size-3.5" aria-hidden />
              </a>
            )}
            <ResultActions
              expedition="frequencia"
              params={{ pais: current.countrycode }}
              saveTitle={current.name.trim()}
              saveDetail={`${current.country} · ${current.tags.split(",").slice(0, 3).join(", ") || "sem gênero informado"}`}
              card={{ title: current.name.trim(), lines: [`${current.country}`, current.tags.split(",").slice(0, 3).join(" · ")], source: "Radio Browser" }}
            />
          </div>
        )}
      </Panel>

      <DataState status={status} error={error} variant="filosofo" loadingText="Girando o dial..." emptyText="Nenhuma estação com transmissão segura encontrada com esses filtros. Tente outro gênero ou idioma." onRetry={() => setNonce((n) => n + 1)}>
        <Panel>
          <WorldMap label={`Mapa com ${geo.length} estações que informam localização`}>
            {({ projection }) =>
              geo.map((s) => {
                const p = projection([s.geo_long!, s.geo_lat!]);
                if (!p) return null;
                const on = current?.stationuuid === s.stationuuid;
                return (
                  <circle
                    key={s.stationuuid}
                    cx={p[0]}
                    cy={p[1]}
                    r={on ? 6 : 3.2}
                    className={cn("cursor-pointer", on ? "fill-[#a48a50]" : "fill-[#205f65]")}
                    stroke="#fffcf4"
                    strokeWidth={on ? 1.5 : 0.6}
                    onClick={() => play(s)}
                  >
                    <title>{s.name}</title>
                  </circle>
                );
              })
            }
          </WorldMap>
          <InsightGrid className="mt-5">
            <Insight label="Estações com transmissão segura" value={stations.length}>
              As mais ouvidas no catálogo para estes filtros.
            </Insight>
            <Insight label="Idiomas declarados" value={languages} />
            <Insight label="Com localização no mapa" value={geo.length}>
              As demais não informam coordenadas.
            </Insight>
          </InsightGrid>
          <div className="mt-4">
            <ResultMeta source="Radio Browser" fetchedAt={fetchedAt} />
          </div>
        </Panel>

        <Panel title="Estações">
          <ul className="grid gap-2 sm:grid-cols-2">
            {stations.map((s) => (
              <li key={s.stationuuid}>
                <button
                  type="button"
                  onClick={() => play(s)}
                  aria-current={current?.stationuuid === s.stationuuid}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-left transition-colors hover:border-foreground/40",
                    current?.stationuuid === s.stationuuid && "border-foreground bg-muted",
                  )}
                >
                  <Play className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{s.name.trim()}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {flag(s.countrycode)} {s.state || s.country} · {s.tags.split(",").slice(0, 2).join(", ") || "sem gênero"}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </DataState>

      {(favorites.length > 0 || history.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {[
            { title: "Favoritas", list: favorites, clear: () => setFavorites([]) },
            { title: "Ouvidas recentemente", list: history, clear: () => setHistory([]) },
          ]
            .filter((g) => g.list.length)
            .map((g) => (
              <Panel
                key={g.title}
                title={g.title}
                actions={
                  <Button variant="ghost" size="sm" onClick={g.clear}>
                    <Trash2 /> Limpar
                  </Button>
                }
              >
                <ul className="grid gap-1.5">
                  {g.list.map((s) => (
                    <li key={s.stationuuid}>
                      <button
                        type="button"
                        className="w-full truncate rounded-lg px-2 py-1.5 text-left text-sm hover:bg-muted"
                        onClick={() => play({ ...(s as Station), homepage: "", state: "", language: "", tags: "", codec: "", bitrate: 0, geo_lat: null, geo_long: null, clickcount: 0, lastcheckok: 1 })}
                      >
                        {flag(s.countrycode)} {s.name.trim()} <span className="text-muted-foreground">· {s.country}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
        </div>
      )}

      <Caveat>
        A disponibilidade é informada pela comunidade e muda o tempo todo. Mostramos apenas transmissões HTTPS. O áudio pertence às
        emissoras e só começa quando você aperta tocar.
      </Caveat>
    </ToolLayout>
  );
}
