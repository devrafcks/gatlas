"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Input } from "@/components/ui/input";
import { LocationPicker } from "@/components/expedition/location-picker";
import { ToolLayout, Panel, Field, useUrlParams, replaceUrlParams } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { DiscoveryStamp } from "@/components/expedition/discovery-stamp";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs } from "@/lib/http";
import { ageAt, daysBetween, formatDateLong, isLeapYear, parseISODate, todayISO, weekdayOf } from "@/lib/dates";
import { moonAt } from "@/lib/astro";
import { placeLabel, type Place } from "@/lib/geo";
import { EXAMPLE_PLACES } from "@/lib/geocode";

interface OnThisDayEvent {
  text: string;
  year: number;
  pages: { title: string; normalizedtitle?: string; content_urls?: { desktop?: { page?: string } } }[];
}

interface Weather {
  tmax: number | null;
  tmin: number | null;
  rain: number | null;
  tz: string;
}

const EXAMPLE_DATES = [
  { d: "1969-07-20", l: "Chegada à Lua" },
  { d: "1989-11-09", l: "Queda do Muro" },
  { d: "2000-02-29", l: "29 de fevereiro" },
];

function MoonGlyph({ phase }: { phase: number }) {
  // Terminator drawn as an ellipse; phase in degrees (0 new, 180 full).
  const k = Math.cos((phase * Math.PI) / 180);
  const waxing = phase < 180;
  const r = 28;
  const rx = Math.abs(k) * r;
  const lit = `M30 2 A${r} ${r} 0 0 ${waxing ? 1 : 0} 30 58 A${rx} ${r} 0 0 ${k > 0 ? (waxing ? 0 : 1) : waxing ? 1 : 0} 30 2`;
  return (
    <svg viewBox="0 0 60 60" className="size-16" aria-hidden>
      <circle cx="30" cy="30" r={r} className="fill-night stroke-hairline" />
      <path d={lit} fill="#efe6cc" />
    </svg>
  );
}

export default function AntesDeMimTool() {
  const url = useUrlParams();
  const [date, setDate] = useState(url.get("data") ?? "1969-07-20");
  const [place, setPlace] = useState<Place | null>(EXAMPLE_PLACES[0]);
  const [today, setToday] = useState<string | null>(null);
  const [events, setEvents] = useState<{ status: Status; error?: unknown; exact: OnThisDayEvent[]; other: OnThisDayEvent[]; births: OnThisDayEvent[] }>({
    status: "idle",
    exact: [],
    other: [],
    births: [],
  });
  const [weather, setWeather] = useState<{ status: Status; error?: unknown; data?: Weather }>({ status: "idle" });
  const [fetchedAt, setFetchedAt] = useState<string>();

  useEffect(() => {
    const t = window.setTimeout(() => setToday(todayISO()), 0);
    return () => window.clearTimeout(t);
  }, []);

  const parsed = parseISODate(date);
  const invalid = !parsed ? "Use uma data válida." : today && date > today ? "Datas futuras ainda não têm história." : parsed.year < 1 ? "Escolha um ano depois de 1." : null;
  const valid = Boolean(parsed && today && !invalid);

  useEffect(() => {
    if (!valid || !parsed) return;
    const ctrl = new AbortController();
    const mm = String(parsed.month).padStart(2, "0");
    const dd = String(parsed.day).padStart(2, "0");
    const run = async () => {
      setEvents((e) => ({ ...e, status: "loading" }));
      const climateOk = place && parsed.year >= 1940 && today && daysBetween(date, today) > 6;
      setWeather({ status: climateOk ? "loading" : "idle" });
      const [ev, wx] = await Promise.allSettled([
        fetchJSON<{ events?: OnThisDayEvent[]; births?: OnThisDayEvent[] }>(`https://api.wikimedia.org/feed/v1/wikipedia/pt/onthisday/all/${mm}/${dd}`, {
          signal: ctrl.signal,
        }),
        climateOk && place
          ? fetchJSON<{ daily?: { temperature_2m_max: (number | null)[]; temperature_2m_min: (number | null)[]; precipitation_sum: (number | null)[] }; timezone: string }>(
              `https://archive-api.open-meteo.com/v1/archive?${qs({
                latitude: place.latitude,
                longitude: place.longitude,
                start_date: date,
                end_date: date,
                daily: "temperature_2m_max,temperature_2m_min,precipitation_sum",
                timezone: "auto",
              })}`,
              { signal: ctrl.signal },
            )
          : Promise.resolve(null),
      ]);
      if (ctrl.signal.aborted) return;
      setFetchedAt(new Date().toISOString());
      if (ev.status === "fulfilled") {
        const all = (ev.value.events ?? []).sort((a, b) => b.year - a.year);
        const exact = all.filter((e) => e.year === parsed.year);
        const near = all.filter((e) => e.year !== parsed.year).sort((a, b) => Math.abs(a.year - parsed.year) - Math.abs(b.year - parsed.year));
        const births = (ev.value.births ?? []).filter((b) => Math.abs(b.year - parsed.year) <= 40).slice(0, 6);
        setEvents({ status: all.length ? "success" : "empty", exact, other: near.slice(0, 8), births });
      } else setEvents({ status: "error", error: ev.reason, exact: [], other: [], births: [] });
      if (wx.status === "fulfilled") {
        if (wx.value?.daily) {
          setWeather({
            status: "success",
            data: { tmax: wx.value.daily.temperature_2m_max[0], tmin: wx.value.daily.temperature_2m_min[0], rain: wx.value.daily.precipitation_sum[0], tz: wx.value.timezone },
          });
        }
      } else setWeather({ status: "error", error: wx.reason });
    };
    void run();
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, place, valid]);

  const ctx = useMemo(() => {
    if (!valid || !parsed || !today) return null;
    const noon = new Date(Date.UTC(parsed.year, parsed.month - 1, parsed.day, 12));
    const moon = moonAt(noon);
    const lived = daysBetween(date, today);
    const age = ageAt(date, today);
    return { moon, lived, age, weekday: weekdayOf(date), leap: isLeapYear(parsed.year) };
  }, [valid, parsed, today, date]);

  const fmtT = (v: number | null) => (v === null ? "sem dado" : `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} °C`);

  return (
    <ToolLayout
      aside={
        <>
          <Field label="Data" htmlFor="adm-data" hint="Pode ser seu nascimento ou qualquer dia. Ela não é salva.">
            <Input
              id="adm-data"
              type="date"
              value={date}
              max={today ?? undefined}
              aria-invalid={Boolean(invalid)}
              onChange={(e) => {
                setDate(e.target.value);
                replaceUrlParams({ data: undefined });
              }}
            />
          </Field>
          {invalid && (
            <p className="text-sm text-destructive" role="alert">
              {invalid}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs text-muted-foreground">Exemplos:</span>
            {EXAMPLE_DATES.map((e) => (
              <button key={e.d} type="button" onClick={() => setDate(e.d)} className="rounded-full border border-border bg-card px-2.5 py-1 text-xs hover:border-foreground/40">
                {e.l}
              </button>
            ))}
          </div>
          <LocationPicker value={place} onChange={setPlace} label="Cidade (opcional, para o clima)" />
        </>
      }
    >
      {ctx && parsed && (
        <Panel>
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Era uma</p>
              <p className="font-display text-4xl font-semibold sm:text-5xl">{ctx.weekday}</p>
              <p className="mt-1 text-lg">{formatDateLong(date)}.</p>
            </div>
            <DiscoveryStamp date={date.split("-").reverse().join(".")} />
          </div>
          <InsightGrid className="mt-6">
            <Insight label="Desde então" value={`${ctx.lived.toLocaleString("pt-BR")} dias`}>
              {ctx.age >= 1 ? `${ctx.age} anos completos hoje.` : "Menos de um ano."}
            </Insight>
            <Insight label="A Lua naquele dia" value={<span className="flex items-center gap-3"><MoonGlyph phase={ctx.moon.phase} />{ctx.moon.name}</span>}>
              {Math.round(ctx.moon.illumination * 100)}% do disco iluminado ao meio-dia UTC.
            </Insight>
            <Insight label="O ano" value={parsed.year}>
              {ctx.leap ? "Ano bissexto, com 366 dias." : "Ano comum, com 365 dias."}
              {parsed.month === 2 && parsed.day === 29 && " Aniversários em 29/2 só acontecem de quatro em quatro anos."}
            </Insight>
          </InsightGrid>
          <Link href={`/atlas/universo/mesmo-ceu/?data=${date}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline">
            Reconstruir o céu desta noite <ArrowRight className="size-4" aria-hidden />
          </Link>
        </Panel>
      )}

      {place && valid && (
        <Panel title={`O tempo em ${placeLabel(place)}`}>
          {weather.status === "idle" ? (
            <p className="text-sm text-muted-foreground">
              {parsed && parsed.year < 1940
                ? "A reanálise climática começa em 1940. Para datas anteriores, este bloco fica em branco."
                : "Dados dos últimos dias ainda não entraram no arquivo. Tente uma data com pelo menos uma semana."}
            </p>
          ) : (
            <DataState status={weather.status} error={weather.error} variant="explorador">
              {weather.data && (
                <>
                  <InsightGrid>
                    <Insight label="Máxima" value={fmtT(weather.data.tmax)} />
                    <Insight label="Mínima" value={fmtT(weather.data.tmin)} />
                    <Insight label="Chuva no dia" value={weather.data.rain === null ? "sem dado" : `${weather.data.rain.toLocaleString("pt-BR")} mm`} />
                  </InsightGrid>
                  <Caveat className="mt-4">
                    Estimativa de reanálise (ERA5) para uma grade de cerca de 25 km, no fuso {weather.data.tz}. Não é a leitura de um
                    termômetro local.
                  </Caveat>
                </>
              )}
            </DataState>
          )}
        </Panel>
      )}

      {valid && parsed && (
        <Panel title="O que o mundo escrevia">
          <DataState status={events.status} error={events.error} variant="historiador" emptyText="A Wikipédia não lista acontecimentos para este dia.">
            <div className="grid gap-8 lg:grid-cols-2">
              <div>
                <h3 className="font-display text-lg font-semibold">Em {parsed.year}</h3>
                {events.exact.length ? (
                  <ul className="mt-3 grid gap-3">
                    {events.exact.map((e, i) => (
                      <EventItem key={i} e={e} />
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-sm text-muted-foreground">
                    Nenhum acontecimento listado exatamente neste ano. Isso não quer dizer que nada aconteceu, só que a lista editorial
                    da Wikipédia não registra.
                  </p>
                )}
                {events.births.length > 0 && (
                  <>
                    <h3 className="mt-8 font-display text-lg font-semibold">Fazem aniversário neste dia</h3>
                    <ul className="mt-3 grid gap-3">
                      {events.births.map((e, i) => (
                        <EventItem key={i} e={e} />
                      ))}
                    </ul>
                  </>
                )}
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold">
                  {parsed.day} de {formatDateLong(date).split(" de ")[1]} em outros anos
                </h3>
                <ul className="mt-3 grid gap-3">
                  {events.other.map((e, i) => (
                    <EventItem key={i} e={e} />
                  ))}
                </ul>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <ResultMeta source="Wikipédia (CC BY-SA 4.0) · Open-Meteo (CC BY 4.0)" fetchedAt={fetchedAt} />
              {ctx && (
                <ResultActions
                  expedition="antes-de-mim"
                  params={{ data: date }}
                  sensitive={["data"]}
                  saveTitle={`O mundo em ${formatDateLong(date)}`}
                  saveDetail={`${ctx.weekday}, ${ctx.moon.name.toLowerCase()}${events.exact[0] ? ` · ${events.exact[0].text}` : ""}`}
                  card={{
                    title: `Era uma ${ctx.weekday}, ${ctx.moon.name.toLowerCase()}.`,
                    lines: [
                      `${ctx.lived.toLocaleString("pt-BR")} dias atrás`,
                      ...(events.exact[0] ? [`Naquele dia: ${events.exact[0].text}`] : []),
                    ],
                    source: "Wikipédia · Astronomy Engine",
                  }}
                />
              )}
            </div>
          </DataState>
        </Panel>
      )}
    </ToolLayout>
  );
}

function EventItem({ e }: { e: OnThisDayEvent }) {
  const page = e.pages?.[0]?.content_urls?.desktop?.page;
  return (
    <li className="grid grid-cols-[3.5rem_1fr] gap-3 text-sm leading-relaxed">
      <span className="font-mono text-muted-foreground tabular">{e.year}</span>
      <span>
        {e.text}
        {page && (
          <a href={page} target="_blank" rel="noopener noreferrer" className="ml-1 inline-flex items-center gap-0.5 text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
            artigo <ExternalLink className="size-3" aria-hidden />
          </a>
        )}
      </span>
    </li>
  );
}
