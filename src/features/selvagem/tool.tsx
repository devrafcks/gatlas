"use client";

/* eslint-disable @next/next/no-img-element -- licensed third-party images, served by their hosts */
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, ImageOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, Field, selectClass } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { RadarMap } from "@/components/expedition/radar-map";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs } from "@/lib/http";
import { boundingBox, formatKm, haversineKm, placeLabel, type Place } from "@/lib/geo";
import { EXAMPLE_PLACES } from "@/lib/geocode";
import { cn } from "@/lib/utils";

const GROUPS = [
  { v: "", l: "Todos os seres vivos", color: "#7a6232" },
  { v: "1", l: "Animais", color: "#8a3b2e" },
  { v: "6", l: "Plantas", color: "#3d6930" },
  { v: "5", l: "Fungos", color: "#5d3e6f" },
];
const KINGDOM_COLOR: Record<string, string> = { Animalia: "#8a3b2e", Plantae: "#3d6930", Fungi: "#5d3e6f" };

interface GbifOccurrence {
  key: number;
  speciesKey?: number;
  taxonKey: number;
  species?: string;
  scientificName: string;
  kingdom?: string;
  class?: string;
  family?: string;
  decimalLatitude: number;
  decimalLongitude: number;
  eventDate?: string;
  year?: number;
  institutionCode?: string;
  datasetName?: string;
  basisOfRecord?: string;
  media?: { identifier?: string; license?: string; creator?: string; rightsHolder?: string }[];
}

interface Species {
  key: number;
  name: string;
  kingdom?: string;
  klass?: string;
  family?: string;
  count: number;
  latest: GbifOccurrence;
  nearestKm: number;
  photo?: { url: string; license?: string; credit?: string };
  points: GbifOccurrence[];
}

const BASIS: Record<string, string> = {
  HUMAN_OBSERVATION: "observação humana",
  PRESERVED_SPECIMEN: "espécime de coleção",
  MACHINE_OBSERVATION: "registro automático",
  MATERIAL_SAMPLE: "amostra de material",
  OCCURRENCE: "ocorrência",
};

function licenseLabel(l?: string) {
  if (!l) return "licença não informada";
  const m = /licenses\/([a-z-]+)\/([\d.]+)/i.exec(l) ?? /publicdomain\/(zero)\/([\d.]+)/i.exec(l);
  return m ? (m[1] === "zero" ? `CC0 ${m[2]}` : `CC ${m[1].toUpperCase()} ${m[2]}`) : l;
}

export default function SelvagemTool() {
  const [place, setPlace] = useState<Place>(EXAMPLE_PLACES[2]);
  const [radius, setRadius] = useState(10);
  const [group, setGroup] = useState("");
  const [since, setSince] = useState(2000);
  const [photo, setPhoto] = useState(false);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [occ, setOcc] = useState<GbifOccurrence[]>([]);
  const [total, setTotal] = useState(0);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [active, setActive] = useState<number | null>(null);
  const [shown, setShown] = useState(12);
  const [vernacular, setVernacular] = useState<Record<number, string>>({});
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const box = boundingBox(place.latitude, place.longitude, radius);
    const base = {
      decimalLatitude: `${box.south.toFixed(4)},${box.north.toFixed(4)}`,
      decimalLongitude: `${box.west.toFixed(4)},${box.east.toFixed(4)}`,
      hasCoordinate: true,
      hasGeospatialIssue: false,
      occurrenceStatus: "PRESENT",
      year: `${since},${new Date().getFullYear()}`,
      kingdomKey: group || undefined,
      mediaType: photo ? "StillImage" : undefined,
      limit: 300,
    };
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const pages = await Promise.all(
          [0, 300].map((offset) =>
            fetchJSON<{ count: number; results: GbifOccurrence[] }>(`https://api.gbif.org/v1/occurrence/search?${qs({ ...base, offset })}`, {
              signal: ctrl.signal,
              timeoutMs: 20000,
            }),
          ),
        );
        const inside = pages
          .flatMap((p) => p.results)
          .filter((o) => Number.isFinite(o.decimalLatitude) && haversineKm(place.latitude, place.longitude, o.decimalLatitude, o.decimalLongitude) <= radius);
        setOcc(inside);
        setTotal(pages[0].count);
        setFetchedAt(new Date().toISOString());
        setActive(null);
        setShown(12);
        setStatus(inside.length ? "success" : "empty");
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [place, radius, group, since, photo, nonce]);

  const species = useMemo(() => {
    const map = new Map<number, Species>();
    for (const o of occ) {
      const key = o.speciesKey ?? o.taxonKey;
      const d = haversineKm(place.latitude, place.longitude, o.decimalLatitude, o.decimalLongitude);
      const img = o.media?.find((m) => m.identifier);
      const s = map.get(key);
      if (!s) {
        map.set(key, {
          key,
          name: o.species ?? o.scientificName,
          kingdom: o.kingdom,
          klass: o.class,
          family: o.family,
          count: 1,
          latest: o,
          nearestKm: d,
          photo: img ? { url: img.identifier!, license: img.license, credit: img.creator ?? img.rightsHolder } : undefined,
          points: [o],
        });
      } else {
        s.count++;
        s.points.push(o);
        s.nearestKm = Math.min(s.nearestKm, d);
        if ((o.eventDate ?? "") > (s.latest.eventDate ?? "")) s.latest = o;
        if (!s.photo && img) s.photo = { url: img.identifier!, license: img.license, credit: img.creator ?? img.rightsHolder };
      }
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [occ, place]);

  useEffect(() => {
    if (active === null || vernacular[active] !== undefined) return;
    const ctrl = new AbortController();
    fetchJSON<{ results: { vernacularName: string; language?: string }[] }>(`https://api.gbif.org/v1/species/${active}/vernacularNames?limit=60`, { signal: ctrl.signal })
      .then((r) => {
        const pt = r.results.find((v) => v.language === "por") ?? r.results.find((v) => v.language === "spa") ?? r.results.find((v) => v.language === "eng");
        setVernacular((m) => ({ ...m, [active]: pt?.vernacularName ?? "" }));
      })
      .catch(() => setVernacular((m) => ({ ...m, [active]: "" })));
    return () => ctrl.abort();
  }, [active, vernacular]);

  const activeSpecies = species.find((s) => s.key === active) ?? null;
  const points = useMemo(
    () =>
      occ.map((o) => ({
        id: String(o.key),
        latitude: o.decimalLatitude,
        longitude: o.decimalLongitude,
        label: o.species ?? o.scientificName,
        color: active === null || (o.speciesKey ?? o.taxonKey) === active ? KINGDOM_COLOR[o.kingdom ?? ""] ?? "#7a6232" : "#c7c0ae",
      })),
    [occ, active],
  );
  const nearest = useMemo(() => [...species].sort((a, b) => a.nearestKm - b.nearestKm)[0], [species]);

  return (
    <ToolLayout
      aside={
        <>
          <LocationPicker value={place} onChange={setPlace} label="Centro da busca" />
          <Field label={`Raio: ${radius} km`} htmlFor="sel-raio">
            <input id="sel-raio" type="range" min={1} max={50} value={radius} onChange={(e) => setRadius(Number(e.target.value))} className="accent-[var(--ink)]" />
          </Field>
          <Field label="Grupo" htmlFor="sel-grupo">
            <select id="sel-grupo" className={selectClass} value={group} onChange={(e) => setGroup(e.target.value)}>
              {GROUPS.map((g) => (
                <option key={g.v} value={g.v}>
                  {g.l}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Registros a partir de" htmlFor="sel-ano">
            <select id="sel-ano" className={selectClass} value={since} onChange={(e) => setSince(Number(e.target.value))}>
              {[1950, 1980, 2000, 2010, 2020].map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center justify-between gap-3 text-sm font-medium">
            Só registros com foto
            <Switch checked={photo} onCheckedChange={setPhoto} />
          </label>
        </>
      }
    >
      <DataState status={status} error={error} variant="naturalista" onRetry={() => setNonce((n) => n + 1)} emptyText="Ainda não encontramos registros por aqui. Aumente o raio, mude o grupo ou o período.">
        <div className="grid gap-4 xl:grid-cols-[minmax(0,26rem)_1fr]">
          <Panel>
            <RadarMap
              center={place}
              radiusKm={radius}
              points={points}
              activeId={null}
              onSelect={(id) => {
                const o = occ.find((x) => String(x.key) === id);
                if (o) setActive(o.speciesKey ?? o.taxonKey);
              }}
              label={`Mapa radial com ${occ.length} registros em ${radius} km de ${place.name}`}
            />
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
              {Object.entries(KINGDOM_COLOR).map(([k, c]) => (
                <span key={k} className="flex items-center gap-1.5">
                  <span className="size-2.5 rounded-full" style={{ background: c }} aria-hidden />
                  {k === "Animalia" ? "Animais" : k === "Plantae" ? "Plantas" : "Fungos"}
                </span>
              ))}
            </div>
          </Panel>
          <Panel>
            <InsightGrid className="xl:grid-cols-2">
              <Insight label="Espécies distintas nos registros" value={species.length.toLocaleString("pt-BR")}>
                Diversidade observada, não o total real do lugar.
              </Insight>
              <Insight label="Registros no círculo" value={occ.length.toLocaleString("pt-BR")}>
                De {total.toLocaleString("pt-BR")} na área retangular consultada{total > 600 ? " (mostramos os 600 primeiros)" : ""}.
              </Insight>
              {nearest && (
                <Insight label="Registro mais próximo do centro" value={formatKm(nearest.nearestKm)}>
                  <i>{nearest.name}</i>. É uma observação documentada, não uma garantia de que a espécie ainda está lá.
                </Insight>
              )}
              {species[0] && (
                <Insight label="Mais registrada" value={<i className="text-xl">{species[0].name}</i>}>
                  {species[0].count} registros.
                </Insight>
              )}
            </InsightGrid>
            <div className="mt-5">
              <ResultMeta source="GBIF.org" fetchedAt={fetchedAt} />
            </div>
          </Panel>
        </div>

        {activeSpecies && (
          <Panel title={activeSpecies.name} actions={<Button variant="ghost" size="sm" onClick={() => setActive(null)}>Fechar ficha</Button>}>
            <div className="grid gap-5 md:grid-cols-[16rem_1fr]">
              {activeSpecies.photo ? (
                <figure>
                  <img src={activeSpecies.photo.url} alt={`Foto de ${activeSpecies.name}`} loading="lazy" className="aspect-[4/3] w-full rounded-xl object-cover" />
                  <figcaption className="mt-1.5 text-xs text-muted-foreground">
                    {activeSpecies.photo.credit ? `${activeSpecies.photo.credit} · ` : ""}
                    {licenseLabel(activeSpecies.photo.license)}
                  </figcaption>
                </figure>
              ) : (
                <div className="grid aspect-[4/3] place-items-center rounded-xl bg-muted text-sm text-muted-foreground">
                  <ImageOff className="size-5" aria-hidden /> Sem foto neste recorte
                </div>
              )}
              <InsightGrid className="xl:grid-cols-2">
                <Insight label="Nome popular" value={vernacular[activeSpecies.key] || (vernacular[activeSpecies.key] === "" ? "não informado" : "…")} />
                <Insight label="Taxonomia" value={<span className="text-lg">{[activeSpecies.kingdom, activeSpecies.klass, activeSpecies.family].filter(Boolean).join(" › ")}</span>} />
                <Insight label="Registro mais recente" value={activeSpecies.latest.eventDate?.slice(0, 10) ?? "data desconhecida"}>
                  {BASIS[activeSpecies.latest.basisOfRecord ?? ""] ?? "registro"} · {activeSpecies.latest.institutionCode ?? activeSpecies.latest.datasetName ?? "instituição não informada"}
                </Insight>
                <Insight label="Registros no círculo" value={activeSpecies.count}>
                  O mais próximo a {formatKm(activeSpecies.nearestKm)} do centro.
                </Insight>
              </InsightGrid>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <a href={`https://www.gbif.org/occurrence/${activeSpecies.latest.key}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
                Registro original no GBIF <ExternalLink className="size-3.5" aria-hidden />
              </a>
              <ResultActions
                expedition="selvagem"
                saveTitle={activeSpecies.name}
                saveDetail={`${activeSpecies.count} registros perto de ${place.name}; mais recente ${activeSpecies.latest.eventDate?.slice(0, 10) ?? "sem data"}`}
                card={{
                  title: `${activeSpecies.name}${vernacular[activeSpecies.key] ? ` (${vernacular[activeSpecies.key]})` : ""}`,
                  lines: [`${activeSpecies.count} registros em ${radius} km de ${place.name}`, `Mais recente: ${activeSpecies.latest.eventDate?.slice(0, 10) ?? "sem data"}`],
                  source: "GBIF.org",
                }}
              />
            </div>
          </Panel>
        )}

        <Panel title="Espécies registradas">
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {species.slice(0, shown).map((s) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => setActive(s.key)}
                  aria-pressed={active === s.key}
                  className={cn(
                    "grid w-full grid-cols-[4.5rem_1fr] gap-3 rounded-2xl border border-border p-2.5 text-left transition-colors hover:border-foreground/40",
                    active === s.key && "border-foreground bg-muted",
                  )}
                >
                  {s.photo ? (
                    <img src={s.photo.url} alt="" loading="lazy" className="aspect-square w-full rounded-xl object-cover" />
                  ) : (
                    <span className="grid aspect-square place-items-center rounded-xl bg-muted" aria-hidden>
                      <span className="size-2.5 rounded-full" style={{ background: KINGDOM_COLOR[s.kingdom ?? ""] ?? "#7a6232" }} />
                    </span>
                  )}
                  <span className="min-w-0">
                    <span className="block truncate font-medium italic">{s.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{[s.klass, s.family].filter(Boolean).join(" · ")}</span>
                    <span className="mt-1 block font-mono text-xs text-muted-foreground tabular">
                      {s.count} reg. · {s.latest.year ?? "s/ data"} · {formatKm(s.nearestKm)}
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {species.length > shown && (
            <Button variant="outline" className="mt-4" onClick={() => setShown((n) => n + 12)}>
              Mostrar mais espécies ({species.length - shown})
            </Button>
          )}
        </Panel>

        <Caveat>
          Registro não é presença atual. A cobertura depende de onde as pessoas observam: parques e cidades aparecem mais. Espécies
          sensíveis podem ter coordenadas generalizadas pelos publicadores.
        </Caveat>

        <AccessibleDataTable
          caption={`Espécies em ${radius} km de ${placeLabel(place)}`}
          rows={species}
          rowKey={(s) => String(s.key)}
          columns={[
            { key: "n", header: "Espécie", cell: (s) => <i>{s.name}</i> },
            { key: "k", header: "Reino", cell: (s) => s.kingdom ?? "—" },
            { key: "c", header: "Registros", align: "right", cell: (s) => s.count },
            { key: "d", header: "Mais próximo", align: "right", cell: (s) => formatKm(s.nearestKm) },
            { key: "y", header: "Mais recente", cell: (s) => s.latest.eventDate?.slice(0, 10) ?? "—" },
          ]}
        />
      </DataState>
    </ToolLayout>
  );
}
