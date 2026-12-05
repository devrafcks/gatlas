"use client";

import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Satellite } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel, Field, selectClass } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { WorldMap } from "@/components/expedition/world-map";
import { Insight, InsightGrid, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { fetchJSON, qs } from "@/lib/http";
import { formatDateShort } from "@/lib/dates";
import { formatLatLon } from "@/lib/geo";
import { cn } from "@/lib/utils";
import type { Region } from "./earth";

const CATEGORY: Record<string, { label: string; color: string }> = {
  wildfires: { label: "Incêndios", color: "#c2562f" },
  severeStorms: { label: "Tempestades severas", color: "#3a3fc0" },
  volcanoes: { label: "Vulcões", color: "#b2382a" },
  seaLakeIce: { label: "Gelo marinho e lacustre", color: "#4c969d" },
  floods: { label: "Inundações", color: "#0b7381" },
  earthquakes: { label: "Terremotos", color: "#8f5320" },
  drought: { label: "Seca", color: "#f07a1e" },
  dustHaze: { label: "Poeira e névoa", color: "#b8a27a" },
  landslides: { label: "Deslizamentos", color: "#6b4a2e" },
  manmade: { label: "Origem humana", color: "#5d3e6f" },
  snow: { label: "Neve", color: "#8aa4b8" },
  tempExtremes: { label: "Temperaturas extremas", color: "#b0413e" },
  waterColor: { label: "Cor da água", color: "#2c7a3a" },
};

interface EonetEvent {
  id: string;
  title: string;
  categories: { id: string; title: string }[];
  sources: { id: string; url: string }[];
  geometry: { date: string; type: "Point" | "Polygon"; coordinates: number[] | number[][][]; magnitudeValue?: number | null; magnitudeUnit?: string | null }[];
}

interface EventPoint {
  id: string;
  title: string;
  category: string;
  date: string;
  latitude: number;
  longitude: number;
  source?: string;
  magnitude?: string;
}

function lastPoint(e: EonetEvent): EventPoint | null {
  const g = e.geometry[e.geometry.length - 1];
  if (!g) return null;
  let lon: number;
  let lat: number;
  if (g.type === "Point") [lon, lat] = g.coordinates as number[];
  else {
    const ring = (g.coordinates as number[][][])[0];
    lon = ring.reduce((a, p) => a + p[0], 0) / ring.length;
    lat = ring.reduce((a, p) => a + p[1], 0) / ring.length;
  }
  return {
    id: e.id,
    title: e.title,
    category: e.categories[0]?.id ?? "manmade",
    date: g.date,
    latitude: lat,
    longitude: lon,
    source: e.sources[0]?.url,
    magnitude: g.magnitudeValue ? `${g.magnitudeValue} ${g.magnitudeUnit ?? ""}`.trim() : undefined,
  };
}

export function EventsSection({ onShowOnEarth }: { onShowOnEarth: (region: Region, date: string) => void }) {
  const [days, setDays] = useState(30);
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [events, setEvents] = useState<EventPoint[]>([]);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [selected, setSelected] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = async () => {
      setStatus("loading");
      setError(null);
      try {
        const r = await fetchJSON<{ events: EonetEvent[] }>(`https://eonet.gsfc.nasa.gov/api/v3/events?${qs({ status: "open", days, limit: 300 })}`, {
          signal: ctrl.signal,
          timeoutMs: 20000,
        });
        const pts = r.events.flatMap((e) => {
          const p = lastPoint(e);
          return p && Number.isFinite(p.latitude) ? [p] : [];
        });
        setEvents(pts);
        setFetchedAt(new Date().toISOString());
        setSelected(null);
        setStatus(pts.length ? "success" : "empty");
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [days, nonce]);

  const visible = useMemo(() => (category ? events.filter((e) => e.category === category) : events), [events, category]);
  const byCat = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of events) m.set(e.category, (m.get(e.category) ?? 0) + 1);
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [events]);
  const sel = visible.find((e) => e.id === selected) ?? null;

  return (
    <div className="grid gap-4">
      <Panel>
        <div className="mb-4 grid gap-4 sm:grid-cols-2">
          <Field label="Período" htmlFor="gt-dias">
            <select id="gt-dias" className={selectClass} value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={7}>Últimos 7 dias</option>
              <option value={30}>Últimos 30 dias</option>
              <option value={90}>Últimos 90 dias</option>
            </select>
          </Field>
          <Field label="Categoria" htmlFor="gt-cat">
            <select id="gt-cat" className={selectClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="">Todas</option>
              {byCat.map(([c, n]) => (
                <option key={c} value={c}>
                  {CATEGORY[c]?.label ?? c} ({n})
                </option>
              ))}
            </select>
          </Field>
        </div>
        <DataState status={status} error={error} variant="explorador" emptyText="Nenhum evento aberto neste período. Um raro momento de calma." onRetry={() => setNonce((n) => n + 1)}>
          <WorldMap label={`${visible.length} eventos naturais em curso nos últimos ${days} dias`}>
            {({ projection }) =>
              visible.map((e) => {
                const xy = projection([e.longitude, e.latitude]);
                if (!xy) return null;
                const on = e.id === selected;
                return (
                  <circle
                    key={e.id}
                    cx={xy[0]}
                    cy={xy[1]}
                    r={on ? 7 : 4}
                    fill={CATEGORY[e.category]?.color ?? "#b0500b"}
                    stroke="#ffffff"
                    strokeWidth={on ? 2 : 0.8}
                    className="cursor-pointer"
                    onClick={() => setSelected(e.id)}
                  >
                    <title>{e.title}</title>
                  </circle>
                );
              })
            }
          </WorldMap>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
            {byCat.map(([c]) => (
              <span key={c} className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full" style={{ background: CATEGORY[c]?.color ?? "#b0500b" }} aria-hidden />
                {CATEGORY[c]?.label ?? c}
              </span>
            ))}
          </div>

          {sel ? (
            <div className="mt-5 rounded-2xl border border-border p-4">
              <p className="font-mono text-xs text-muted-foreground tabular">
                {CATEGORY[sel.category]?.label ?? sel.category} · atualizado em {formatDateShort(sel.date.slice(0, 10))}
              </p>
              <h3 className="mt-1 font-display text-xl font-semibold">{sel.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {formatLatLon(sel.latitude, sel.longitude, 1)}
                {sel.magnitude ? ` · ${sel.magnitude}` : ""}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button
                  size="sm"
                  onClick={() =>
                    onShowOnEarth(
                      { name: sel.title, bbox: [sel.latitude - 2.5, sel.longitude - 3.5, sel.latitude + 2.5, sel.longitude + 3.5] },
                      sel.date.slice(0, 10),
                    )
                  }
                >
                  <Satellite /> Ver do satélite
                </Button>
                {sel.source && (
                  <a href={sel.source} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
                    Fonte do evento <ExternalLink className="size-3.5" aria-hidden />
                  </a>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">Toque em um ponto para ver o evento e abri-lo na vista de satélite.</p>
          )}

          <InsightGrid className="mt-5">
            <Insight label="Eventos em curso" value={events.length}>
              Catalogados pela NASA a partir de agências e serviços de monitoramento.
            </Insight>
            {byCat[0] && <Insight label="Categoria mais frequente" value={<span className="text-xl">{CATEGORY[byCat[0][0]]?.label ?? byCat[0][0]}</span>}>{byCat[0][1]} eventos.</Insight>}
          </InsightGrid>
          <div className="mt-4">
            <ResultMeta source="NASA EONET v3" fetchedAt={fetchedAt} />
          </div>
        </DataState>
      </Panel>
      {status === "success" && (
        <AccessibleDataTable
          caption="Eventos naturais em curso"
          rows={visible}
          rowKey={(e) => e.id}
          columns={[
            {
              key: "t",
              header: "Evento",
              cell: (e) => (
                <button type="button" className={cn("text-left underline-offset-4 hover:underline", e.id === selected && "font-semibold")} onClick={() => setSelected(e.id)}>
                  {e.title}
                </button>
              ),
            },
            { key: "c", header: "Categoria", cell: (e) => CATEGORY[e.category]?.label ?? e.category },
            { key: "d", header: "Atualização", cell: (e) => formatDateShort(e.date.slice(0, 10)) },
            { key: "p", header: "Posição", cell: (e) => formatLatLon(e.latitude, e.longitude, 1) },
          ]}
        />
      )}
    </div>
  );
}
