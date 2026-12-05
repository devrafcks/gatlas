"use client";

/* eslint-disable @next/next/no-img-element -- Internet Archive thumbnails, served by the archive */
import { useEffect, useMemo, useState } from "react";
import { ExternalLink, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ToolLayout, Panel, Field, selectClass, useUrlParams, replaceUrlParams } from "@/components/expedition/tool-layout";
import { DataState, type Status } from "@/components/expedition/data-state";
import { Insight, InsightGrid, Caveat, ResultMeta } from "@/components/expedition/insight";
import { AccessibleDataTable } from "@/components/expedition/data-table";
import { ResultActions } from "@/components/expedition/share";
import { fetchJSON, qs } from "@/lib/http";
import { formatDateLong, parseISODate, toISODate } from "@/lib/dates";
import { cn } from "@/lib/utils";

const LANGS: Record<string, string> = {
  "": "Todos os idiomas",
  por: "Português",
  eng: "Inglês",
  spa: "Espanhol",
  fre: "Francês",
  ger: "Alemão",
  ita: "Italiano",
};
const LANG_QUERY: Record<string, string> = {
  por: "(por OR Portuguese)",
  eng: "(eng OR English)",
  spa: "(spa OR Spanish)",
  fre: "(fre OR French)",
  ger: "(ger OR German)",
  ita: "(ita OR Italian)",
};
const EXAMPLES = [
  { date: "1969-07-21", l: "O dia seguinte à chegada à Lua" },
  { date: "1945-05-08", l: "Fim da guerra na Europa" },
  { date: "1989-11-10", l: "A queda do Muro de Berlim" },
  { date: "1912-04-16", l: "O naufrágio do Titanic" },
  { date: "1929-10-30", l: "A quebra da bolsa" },
];

interface Doc {
  identifier: string;
  title: string;
  date: string;
  language?: string | string[];
  coverage?: string | string[];
  publisher?: string | string[];
}

const first = (v?: string | string[]) => (Array.isArray(v) ? v[0] : v);

function shiftDate(iso: string, days: number) {
  const p = parseISODate(iso);
  if (!p) return iso;
  return toISODate(new Date(Date.UTC(p.year, p.month - 1, p.day + days)));
}

export default function OntemTool() {
  const url = useUrlParams();
  const [date, setDate] = useState(() => url.get("data") ?? "1969-07-21");
  const [lang, setLang] = useState("");
  const [termInput, setTermInput] = useState("");
  const [term, setTerm] = useState("");
  const [spread, setSpread] = useState(0);
  const [status, setStatus] = useState<Status>("loading");
  const [error, setError] = useState<unknown>(null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [total, setTotal] = useState(0);
  const [fetchedAt, setFetchedAt] = useState<string>();
  const [open, setOpen] = useState<string | null>(null);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const ctrl = new AbortController();
    const run = async () => {
      setStatus("loading");
      setError(null);
      const from = shiftDate(date, -spread);
      const to = shiftDate(date, spread);
      const clean = term.replace(/["()\[\]:]/g, " ").trim();
      const q = [
        "collection:newspapers",
        `date:[${from} TO ${to}]`,
        lang ? `language:${LANG_QUERY[lang]}` : "",
        clean ? `(title:(${clean}) OR description:(${clean}))` : "",
      ]
        .filter(Boolean)
        .join(" AND ");
      try {
        const res = await fetchJSON<{ response: { numFound: number; docs: Doc[] } }>(
          `https://archive.org/advancedsearch.php?${qs({ q, rows: 60, page: 1, output: "json", "sort[]": "date asc" })}&fl[]=identifier&fl[]=title&fl[]=date&fl[]=language&fl[]=coverage&fl[]=publisher`,
          { signal: ctrl.signal, timeoutMs: 20000 },
        );
        setDocs(res.response.docs);
        setTotal(res.response.numFound);
        setFetchedAt(new Date().toISOString());
        setOpen(res.response.docs[0]?.identifier ?? null);
        setStatus(res.response.docs.length ? "success" : "empty");
        replaceUrlParams({ data: date });
      } catch (e) {
        if (ctrl.signal.aborted) return;
        setError(e);
        setStatus("error");
      }
    };
    void run();
    return () => ctrl.abort();
  }, [date, lang, term, spread, nonce]);

  const languages = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of docs) {
      const l = first(d.language) ?? "não informado";
      m.set(l, (m.get(l) ?? 0) + 1);
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [docs]);

  const current = docs.find((d) => d.identifier === open) ?? null;
  const yearsAgo = new Date().getFullYear() - Number(date.slice(0, 4));

  return (
    <ToolLayout
      aside={
        <>
          <Field label="Data" htmlFor="on-data">
            <Input id="on-data" type="date" min="1700-01-01" max={new Date().toISOString().slice(0, 10)} value={date} onChange={(e) => e.target.value && setDate(e.target.value)} />
          </Field>
          <Field label="Margem" htmlFor="on-margem">
            <select id="on-margem" className={selectClass} value={spread} onChange={(e) => setSpread(Number(e.target.value))}>
              <option value={0}>Só a data exata</option>
              <option value={1}>1 dia antes e depois</option>
              <option value={3}>3 dias antes e depois</option>
              <option value={7}>Uma semana antes e depois</option>
            </select>
          </Field>
          <Field label="Idioma" htmlFor="on-lang">
            <select id="on-lang" className={selectClass} value={lang} onChange={(e) => setLang(e.target.value)}>
              {Object.entries(LANGS).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </Field>
          <form
            className="grid gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              setTerm(termInput);
            }}
          >
            <label htmlFor="on-termo" className="text-sm font-medium">
              Termo no título ou descrição
            </label>
            <div className="flex gap-2">
              <Input id="on-termo" value={termInput} onChange={(e) => setTermInput(e.target.value)} placeholder="Ex.: Herald" />
              <Button type="submit" size="icon-lg" aria-label="Filtrar por termo">
                <Search />
              </Button>
            </div>
          </form>
          <div className="grid gap-2">
            <p className="text-sm font-medium">Manhãs para reviver</p>
            {EXAMPLES.map((ex) => (
              <button
                key={ex.date}
                type="button"
                onClick={() => setDate(ex.date)}
                className={cn("rounded-xl border border-border px-3 py-2 text-left text-sm hover:border-foreground/40", date === ex.date && "border-foreground bg-muted")}
              >
                <span className="font-mono text-xs tabular">{ex.date}</span>
                <span className="block">{ex.l}</span>
              </button>
            ))}
          </div>
        </>
      }
    >
      <DataState
        status={status}
        error={error}
        variant="historiador"
        loadingText="Gatlas está procurando nas hemerotecas..."
        emptyText="Nenhuma edição digitalizada para esta data com esses filtros. Aumente a margem ou troque o idioma."
        onRetry={() => setNonce((n) => n + 1)}
      >
        <Panel>
          <InsightGrid>
            <Insight label={spread ? `Edições entre ${formatDateLong(shiftDate(date, -spread))} e ${formatDateLong(shiftDate(date, spread))}` : `Edições de ${formatDateLong(date)}`} value={total.toLocaleString("pt-BR")}>
              {total > docs.length ? `Mostramos as ${docs.length} primeiras.` : "Todas na coleção de jornais do Internet Archive."}
            </Insight>
            <Insight label="Idiomas" value={languages.length}>
              {languages
                .slice(0, 4)
                .map(([l, n]) => `${LANGS[l] ?? l} (${n})`)
                .join(", ")}
            </Insight>
            <Insight label="Há quanto tempo" value={`${yearsAgo} anos`}>
              Uma manhã que ninguém mais pode reviver, a não ser lendo.
            </Insight>
          </InsightGrid>
          <div className="mt-4">
            <ResultMeta source="Internet Archive · coleção Newspapers" fetchedAt={fetchedAt} />
          </div>
        </Panel>

        {current && (
          <Panel title={current.title} className="overflow-hidden">
            <p className="-mt-2 mb-4 text-sm text-muted-foreground">
              {[first(current.coverage), first(current.publisher), LANGS[first(current.language) ?? ""] ?? first(current.language)].filter(Boolean).join(" · ")}
            </p>
            <iframe
              key={current.identifier}
              src={`https://archive.org/embed/${encodeURIComponent(current.identifier)}`}
              title={`Fac-símile: ${current.title}`}
              className="block h-[36rem] w-full rounded-2xl border border-border bg-muted"
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer"
            />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <a
                href={`https://archive.org/details/${encodeURIComponent(current.identifier)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium underline-offset-4 hover:underline"
              >
                Abrir no Internet Archive <ExternalLink className="size-3.5" aria-hidden />
              </a>
              <ResultActions
                expedition="ontem"
                params={{ data: date }}
                saveTitle={current.title}
                saveDetail={`Edição de ${formatDateLong(current.date.slice(0, 10))}${first(current.coverage) ? `, ${first(current.coverage)}` : ""}`}
                card={{ title: current.title, lines: [formatDateLong(current.date.slice(0, 10)), first(current.coverage) ?? ""], source: "Internet Archive" }}
              />
            </div>
          </Panel>
        )}

        <Panel title="Banca de jornais">
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
            {docs.map((d) => (
              <li key={d.identifier}>
                <button
                  type="button"
                  onClick={() => setOpen(d.identifier)}
                  aria-pressed={open === d.identifier}
                  className={cn("block w-full overflow-hidden rounded-xl border border-border text-left transition-colors hover:border-foreground/40", open === d.identifier && "border-foreground")}
                >
                  <img src={`https://archive.org/services/img/${encodeURIComponent(d.identifier)}`} alt="" loading="lazy" className="aspect-[3/4] w-full bg-muted object-cover object-top" />
                  <span className="block p-2.5">
                    <span className="line-clamp-2 text-sm font-medium">{d.title.replace(/\s*\(\d{4}-\d{2}-\d{2}\)$/, "")}</span>
                    <span className="mt-0.5 block truncate text-xs text-muted-foreground">{first(d.coverage) ?? LANGS[first(d.language) ?? ""] ?? first(d.language) ?? ""}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>

        <Caveat>
          A coleção reflete o que foi digitalizado e doado, com muito mais jornais dos Estados Unidos do que de outros países. O texto
          extraído por OCR pode conter erros, e os direitos de cada edição são definidos no próprio item do arquivo.
        </Caveat>

        <AccessibleDataTable
          caption={`Edições de jornais para ${formatDateLong(date)}`}
          rows={docs}
          rowKey={(d) => d.identifier}
          columns={[
            { key: "t", header: "Título", cell: (d) => d.title },
            { key: "d", header: "Data", cell: (d) => d.date.slice(0, 10) },
            { key: "c", header: "Local", cell: (d) => first(d.coverage) ?? "—" },
            { key: "l", header: "Idioma", cell: (d) => LANGS[first(d.language) ?? ""] ?? first(d.language) ?? "—" },
          ]}
        />
      </DataState>
    </ToolLayout>
  );
}
