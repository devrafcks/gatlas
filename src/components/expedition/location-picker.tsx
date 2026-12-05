"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Crosshair, MapPin, Search, X, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { searchPlaces, EXAMPLE_PLACES } from "@/lib/geocode";
import { coarse, formatLatLon, normalizeLon, placeLabel, type Place } from "@/lib/geo";
import { cn } from "@/lib/utils";

interface Props {
  value: Place | null;
  onChange: (place: Place) => void;
  label?: string;
  examples?: Place[];
  allowGeolocation?: boolean;
  allowCoordinates?: boolean;
  className?: string;
}

/**
 * City search (Open-Meteo geocoding), clickable examples, manual
 * coordinates and opt-in geolocation. Geolocation is rounded to ~1 km and
 * only requested when the visitor presses the button.
 */
export function LocationPicker({
  value,
  onChange,
  label = "Lugar",
  examples = EXAMPLE_PLACES,
  allowGeolocation = true,
  allowCoordinates = true,
  className,
}: Props) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [coords, setCoords] = useState(false);
  const [lat, setLat] = useState("");
  const [lon, setLon] = useState("");
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      abort.current?.abort();
      return;
    }
    const t = window.setTimeout(async () => {
      abort.current?.abort();
      const ctrl = new AbortController();
      abort.current = ctrl;
      setBusy(true);
      try {
        const r = await searchPlaces(q, ctrl.signal);
        setResults(r);
        setActive(0);
        setOpen(true);
        setMsg(r.length ? null : "Nenhum lugar com esse nome. Tente outra grafia ou use coordenadas.");
      } catch {
        if (!ctrl.signal.aborted) setMsg("A busca de lugares está indisponível. Use um exemplo ou coordenadas.");
      } finally {
        if (!ctrl.signal.aborted) setBusy(false);
      }
    }, 350);
    return () => window.clearTimeout(t);
  }, [query]);

  const pick = (p: Place) => {
    onChange(p);
    setQuery("");
    setResults([]);
    setOpen(false);
    setMsg(null);
  };

  const geolocate = () => {
    if (!("geolocation" in navigator)) {
      setMsg("Este navegador não oferece localização. Escolha um lugar manualmente.");
      return;
    }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setBusy(false);
        pick({
          name: "Minha localização (aprox.)",
          latitude: coarse(pos.coords.latitude),
          longitude: coarse(pos.coords.longitude),
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
      },
      () => {
        setBusy(false);
        setMsg("Sem permissão de localização. Use sua localização ou escolha um lugar manualmente.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };

  const applyCoords = () => {
    const la = Number(lat.replace(",", "."));
    const lo = Number(lon.replace(",", "."));
    if (!Number.isFinite(la) || la < -90 || la > 90 || !Number.isFinite(lo) || lo < -180 || lo > 180) {
      setMsg("Latitude vai de −90 a 90 e longitude de −180 a 180.");
      return;
    }
    pick({ name: formatLatLon(la, lo), latitude: la, longitude: normalizeLon(lo) });
  };

  const listId = `${id}-list`;

  return (
    <div className={cn("grid gap-2", className)}>
      <label htmlFor={`${id}-q`} className="text-sm font-medium">
        {label}
      </label>
      {value && (
        <p className="flex items-center gap-2 rounded-xl bg-muted px-3 py-2 text-sm">
          <MapPin className="size-4 shrink-0 text-gold-ink" aria-hidden />
          <span className="min-w-0 flex-1 truncate">
            <span className="font-medium">{placeLabel(value)}</span>
            <span className="ml-2 font-mono text-xs text-muted-foreground tabular">{formatLatLon(value.latitude, value.longitude)}</span>
          </span>
        </p>
      )}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input
          id={`${id}-q`}
          role="combobox"
          aria-expanded={open && results.length > 0}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && results[active] ? `${id}-opt-${active}` : undefined}
          autoComplete="off"
          placeholder={value ? "Trocar de lugar..." : "Buscar uma cidade..."}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (e.target.value.trim().length < 2) {
              setResults([]);
              setOpen(false);
            }
          }}
          onKeyDown={(e) => {
            if (!open || !results.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((a) => (a + 1) % results.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((a) => (a - 1 + results.length) % results.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              pick(results[active]);
            } else if (e.key === "Escape") {
              setOpen(false);
            }
          }}
          onBlur={() => window.setTimeout(() => setOpen(false), 150)}
          className="h-11 pr-9 pl-9"
        />
        {busy ? (
          <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden />
        ) : query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-md text-muted-foreground hover:bg-muted"
            aria-label="Limpar busca"
          >
            <X className="size-4" />
          </button>
        ) : null}
        {open && results.length > 0 && (
          <ul
            id={listId}
            role="listbox"
            className="absolute z-30 mt-1 max-h-72 w-full overflow-auto rounded-xl border border-border bg-popover p-1 shadow-lg"
          >
            {results.map((r, i) => (
              <li
                key={`${r.latitude},${r.longitude},${i}`}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(r);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn("cursor-pointer rounded-lg px-3 py-2 text-sm", i === active && "bg-muted")}
              >
                <span className="font-medium">{r.name}</span>
                <span className="text-muted-foreground">{[r.admin1, r.country].filter(Boolean).length ? `, ${[r.admin1, r.country].filter(Boolean).join(", ")}` : ""}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {msg && (
        <p className="text-sm text-muted-foreground" role="status">
          {msg}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-muted-foreground">Exemplos:</span>
        {examples.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => pick(p)}
            className="rounded-full border border-border bg-card px-2.5 py-1 text-xs transition-colors hover:border-foreground/40"
          >
            {p.name}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {allowGeolocation && (
          <Button type="button" variant="ghost" size="sm" onClick={geolocate} className="text-muted-foreground">
            <Crosshair /> Usar minha localização
          </Button>
        )}
        {allowCoordinates && (
          <Button type="button" variant="ghost" size="sm" onClick={() => setCoords((c) => !c)} aria-expanded={coords} className="text-muted-foreground">
            Coordenadas
          </Button>
        )}
      </div>
      {coords && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="grid gap-1 text-xs">
            Latitude
            <Input inputMode="decimal" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="-23.55" className="w-28" />
          </label>
          <label className="grid gap-1 text-xs">
            Longitude
            <Input inputMode="decimal" value={lon} onChange={(e) => setLon(e.target.value)} placeholder="-46.63" className="w-28" />
          </label>
          <Button type="button" size="sm" variant="outline" onClick={applyCoords}>
            Usar
          </Button>
        </div>
      )}
    </div>
  );
}
