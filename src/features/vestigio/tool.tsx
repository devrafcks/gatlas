"use client";

/* eslint-disable @next/next/no-img-element -- licensed Wikimedia Commons thumbnails, served by Commons */
import { useEffect, useMemo, useState } from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, Field, selectClass } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { RadarMap } from "@/components/expedition/radar-map";
import { BarChart } from "@/components/expedition/charts";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs } from "@/lib/http";
import { formatKm, haversineKm, type Place } from "@/lib/geo";
import { cn } from "@/lib/utils";

const LISBOA: Place = { name: "Lisboa", latitude: 38.7107, longitude: -9.1366, country: "Portugal", countryCode: "PT" };
const EXAMPLES: Place[] = [
  LISBOA,
  { name: "Salvador", latitude: -12.9718, longitude: -38.5108, country: "Brasil", countryCode: "BR", admin1: "Bahia" },
  { name: "Ouro Preto", latitude: -20.3856, longitude: -43.5036, country: "Brasil", countryCode: "BR", admin1: "Minas Gerais" },
  { name: "Paris", latitude: 48.8534, longitude: 2.3488, country: "França", countryCode: "FR" },
  { name: "Rio de Janeiro", latitude: -22.9035, longitude: -43.2096, country: "Brasil", countryCode: "BR" },
];

interface CommonsPage {
  pageid: number;
  title: string;
  coordinates?: { lat: number; lon: number }[];
  imageinfo?: {
    thumburl?: string;
    url: string;
    descriptionurl: string;
    extmetadata?: Record<string, { value: string }>;
  }[];
}

interface Record_ {
  id: string;
  title: string;
  description: string;
  year: number | null;
  date: string;
  thumb: string;
  page: string;
  author: string;
  license: string;
  latitude: number;
  longitude: number;
  distance: number;
}

function stripHtml(s = "") {
  return s
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function yearOf(raw: string) {
  const m = /\b(1[5-9]\d\d|20\d\d)\b/.exec(raw);
  return m ? Number(m[1]) : null;
}

export default function VestigioTool() {
  const [place, setPlace] = useState<Place>(LISBOA);
  const [radius, setRadius] = useState(3);
  const [from, setFrom] = useState(1800);
  const [to, setTo] = useState(1950);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [all, setAll] = useState<Record_[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [active, setActive] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const url = `https://commons.wikimedia.org/w/api.php?${qs({
          action: "query",
          format: "json",
          formatversion: 2,
          origin: "*",
          generator: "geosearch",
          ggscoord: `${place.latitude}|${place.longitude}`,
          ggsradius: radius * 1000,
          ggslimit: 500,
          ggsnamespace: 6,
          prop: "imageinfo|coordinates",
          iiprop: "url|extmetadata",
          iiurlwidth: 480,
          iiextmetadatafilter: "DateTimeOriginal|DateTime|Artist|LicenseShortName|ImageDescription|ObjectName",
          colimit: 500,
        })}`;
        const data = await fetchJSON<{ query?: { pages: CommonsPage[] } }>(url, { signal: ctrl.signal, timeoutMs: 20000 });
        const list: Record_[] = (data.query?.pages ?? []).flatMap((p) => {
          const info = p.imageinfo?.[0];
          const c = p.coordinates?.[0];
          if (!info || !c) return [];
          const meta = info.extmetadata ?? {};
          const rawDate = stripHtml(meta.DateTimeOriginal?.value);
          return [
            {
              id: String(p.pageid),
              title: stripHtml(meta.ObjectName?.value) || p.title.replace(/^File:/, "").replace(/\.[a-z]+$/i, ""),
              description: stripHtml(meta.ImageDescription?.value).slice(0, 220),
              year: yearOf(rawDate),
              date: rawDate,
              thumb: info.thumburl ?? info.url,
              page: info.descriptionurl,
              author: stripHtml(meta.Artist?.value) || "autor não informado",
              license: stripHtml(meta.LicenseShortName?.value) || "licença não informada",
              latitude: c.lat,
              longitude: c.lon,
              distance: haversineKm(place.latitude, place.longitude, c.lat, c.lon),
            },
          ];
        });
        setAll(list);
        setFetchedAt(new Date().toISOString());
        setActive(null);
        setStatus("success");
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [place, radius, nonce]);

  const dated = useMemo(() => all.filter((r) => r.year !== null), [all]);
  const inRange = useMemo(
    () => dated.filter((r) => r.year! >= from && r.year! <= to).sort((a, b) => a.year! - b.year! || a.distance - b.distance),
    [dated, from, to],
  );
  const decades = useMemo(() => {
    const map = new Map<number, number>();
    for (const r of inRange) {
      const d = Math.floor(r.year! / 10) * 10;
      map.set(d, (map.get(d) ?? 0) + 1);
    }
    const keys = [...map.keys()].sort((a, b) => a - b);
    if (!keys.length) return { labels: [], values: [] };
    const labels: string[] = [];
    const values: number[] = [];
    for (let d = keys[0]; d <= keys[keys.length - 1]; d += 10) {
      labels.push(`${d}s`);
      values.push(map.get(d) ?? 0);
    }
    return { labels, values };
  }, [inRange]);

  const oldest = inRange[0];
  const activeRec = inRange.find((r) => r.id === active) ?? null;
  const effectiveStatus: Status = status === "success" && !inRange.length ? "empty" : status;

  return (
    <ToolLayout
      aside={
        <>
          <LocationPicker value={place} onChange={setPlace} label="Lugar" examples={EXAMPLES} />
          <Field label="Raio" htmlFor="ves-raio" hint="A Wikimedia Commons limita a busca geográfica a 10 km.">
            <select id="ves-raio" className={selectClass} value={radius} onChange={(e) => setRadius(Number(e.target.value))}>
              {[1, 3, 5, 10].map((r) => (
                <option key={r} value={r}>
                  {r} km
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="De" htmlFor="ves-de">
              <input id="ves-de" type="number" min={1500} max={to} value={from} onChange={(e) => setFrom(Number(e.target.value) || 1500)} className={selectClass} />
            </Field>
            <Field label="Até" htmlFor="ves-ate">
              <input id="ves-ate" type="number" min={from} max={new Date().getFullYear()} value={to} onChange={(e) => setTo(Number(e.target.value) || new Date().getFullYear())} className={selectClass} />
            </Field>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              [1800, 1900, "Século XIX"],
              [1900, 1950, "1900–1950"],
              [1950, 2000, "1950–2000"],
            ].map(([a, b, l]) => (
              <Button key={String(l)} variant="outline" size="sm" onClick={() => (setFrom(Number(a)), setTo(Number(b)))}>
                {l}
              </Button>
            ))}
          </div>
        </>
      }
    >
      <DataState
        status={effectiveStatus}
        error={error}
        variant="historiador"
        onRetry={() => setNonce((n) => n + 1)}
        emptyText={
          all.length
            ? `Há ${all.length} imagens georreferenciadas aqui, mas nenhuma datada entre ${from} e ${to}. Amplie o intervalo.`
            : "Nenhuma imagem georreferenciada neste raio. Tente um raio maior ou um centro histórico."
        }
      >
        <div className="grid gap-4 xl:grid-cols-[minmax(0,24rem)_1fr]">
          <Panel>
            <RadarMap
              center={place}
              radiusKm={radius}
              points={inRange.map((r) => ({ id: r.id, latitude: r.latitude, longitude: r.longitude, label: `${r.title} (${r.year})`, color: "#b2382a" }))}
              activeId={active}
              onSelect={setActive}
              label={`${inRange.length} registros visuais em ${radius} km de ${place.name}, entre ${from} e ${to}`}
            />
          </Panel>
          <Panel>
            <InsightGrid className="xl:grid-cols-2">
              {oldest && (
                <Insight label="Registro visual mais antigo" value={oldest.year}>
                  {oldest.title}, a {formatKm(oldest.distance)} do centro.
                </Insight>
              )}
              <Insight label="Imagens no intervalo" value={inRange.length}>
                De {all.length} imagens georreferenciadas no raio; {all.length - dated.length} sem data legível.
              </Insight>
            </InsightGrid>
            {decades.labels.length > 1 && (
              <BarChart
                className="mt-5"
                height={180}
                labels={decades.labels}
                series={[{ name: "Imagens", color: "#b2382a", values: decades.values }]}
                unit="imagens"
                label="Imagens datadas por década"
                format={(v) => String(Math.round(v))}
              />
            )}
            <div className="mt-4">
              <ResultMeta source="Wikimedia Commons" fetchedAt={fetchedAt} />
            </div>
          </Panel>
        </div>

        {activeRec && (
          <Panel title={activeRec.title} actions={<Button variant="ghost" size="sm" onClick={() => setActive(null)}>Fechar</Button>}>
            <div className="grid gap-5 md:grid-cols-[minmax(0,22rem)_1fr]">
              <figure>
                <img src={activeRec.thumb} alt={activeRec.description || activeRec.title} className="w-full rounded-xl bg-muted object-contain" />
                <figcaption className="mt-1.5 text-xs text-muted-foreground">
                  {activeRec.author} · {activeRec.license}
                </figcaption>
              </figure>
              <div className="grid content-start gap-4">
                <InsightGrid className="xl:grid-cols-2">
                  <Insight label="Data informada" value={activeRec.year}>
                    {activeRec.date}
                  </Insight>
                  <Insight label="Distância do centro" value={formatKm(activeRec.distance)} />
                </InsightGrid>
                {activeRec.description && <p className="text-sm leading-relaxed">{activeRec.description}</p>}
                <div className="flex flex-wrap items-center gap-3">
                  <a href={activeRec.page} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
                    Página na Commons <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                  <ResultActions
                    expedition="vestigio"
                    saveTitle={`${activeRec.title} (${activeRec.year})`}
                    saveDetail={`Registro visual a ${formatKm(activeRec.distance)} de ${place.name}. ${activeRec.license}.`}
                    card={{ title: `${place.name} em ${activeRec.year}`, lines: [activeRec.title, `${activeRec.author} · ${activeRec.license}`], source: "Wikimedia Commons" }}
                  />
                </div>
              </div>
            </div>
          </Panel>
        )}

        <Panel title="Linha do tempo visual">
          <ol className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {inRange.slice(0, 48).map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setActive(r.id)}
                  aria-pressed={active === r.id}
                  className={cn("group block w-full overflow-hidden rounded-2xl border border-border text-left transition-colors hover:border-foreground/40", active === r.id && "border-foreground")}
                >
                  <img src={r.thumb} alt="" loading="lazy" className="aspect-[4/3] w-full bg-muted object-cover sepia-[.15]" />
                  <span className="block p-3">
                    <span className="font-mono text-xs text-muted-foreground tabular">
                      {r.year} · {formatKm(r.distance)}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-sm font-medium">{r.title}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </Panel>

        <Caveat>
          A data vem dos metadados enviados por quem publicou a imagem e pode indicar a criação do original, da cópia ou da digitalização.
          A ausência de imagens não significa ausência de história: significa ausência de registros abertos e georreferenciados.
        </Caveat>

        <AccessibleDataTable
          caption={`Registros visuais perto de ${place.name}, ${from}–${to}`}
          rows={inRange}
          rowKey={(r) => r.id}
          columns={[
            { key: "y", header: "Ano", cell: (r) => r.year },
            { key: "t", header: "Título", cell: (r) => r.title },
            { key: "d", header: "Distância", align: "right", cell: (r) => formatKm(r.distance) },
            { key: "l", header: "Licença", cell: (r) => r.license },
          ]}
        />
      </DataState>
    </ToolLayout>
  );
}
