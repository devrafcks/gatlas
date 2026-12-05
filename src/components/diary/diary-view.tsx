"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Download, Heart, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { THEME_STYLE } from "@/components/theme-styles";
import { EXPEDITIONS, EXPEDITION_BY_SLUG, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEMES } from "@/content/themes";
import { diary, useDiary } from "@/lib/diary";
import { formatDateTime } from "@/lib/dates";
import { cn } from "@/lib/utils";

export function DiaryView() {
  const state = useDiary();
  const file = useRef<HTMLInputElement>(null);
  const [filter, setFilter] = useState<string | null>(null);
  const visitedCount = EXPEDITIONS.filter((e) => state.visited[e.slug]).length;
  const discoveries = filter ? state.discoveries.filter((d) => d.expedition === filter) : state.discoveries;
  const pct = Math.round((visitedCount / EXPEDITIONS.length) * 100);

  const exportJson = () => {
    const blob = new Blob([diary.export()], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gatlas-diario-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  const importJson = async (f: File) => {
    try {
      diary.import(await f.text());
      toast.success("Diário importado. Suas páginas voltaram para o atlas.");
    } catch {
      toast.error("Este arquivo não parece um diário do Gatlas.");
    }
  };

  return (
    <div className="mx-auto mt-6 grid max-w-[88rem] gap-6">
      <section aria-labelledby="progresso" className="grid gap-6 rounded-[1.6rem] border border-border bg-card p-6 sm:p-8 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <h2 id="progresso" className="font-display text-[2.2rem] leading-none font-extrabold tracking-[-0.02em] font-condensed">
            Mapa explorado
          </h2>
          <p className="mt-4 font-display text-7xl font-figure tabular">
            {visitedCount}
            <span className="text-3xl text-muted-foreground">/{EXPEDITIONS.length}</span>
          </p>
          <p className="mt-2 text-muted-foreground">
            {visitedCount === 0
              ? "Nenhuma expedição visitada ainda. A primeira página está esperando."
              : visitedCount === EXPEDITIONS.length
                ? "Você percorreu o atlas inteiro. Gatlas tira o chapéu."
                : `${pct}% do atlas percorrido.`}
          </p>
          <div className="mt-5 h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={visitedCount} aria-valuemin={0} aria-valuemax={EXPEDITIONS.length} aria-label="Expedições visitadas">
            <div className="h-full rounded-full bg-gold transition-[width] duration-700" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {THEMES.map((t) => {
            const list = EXPEDITIONS.filter((e) => e.theme === t.slug);
            const done = list.filter((e) => state.visited[e.slug]).length;
            const s = THEME_STYLE[t.slug];
            return (
              <li key={t.slug} className={cn("rounded-2xl p-4", s.field)}>
                <p className="flex items-center justify-between gap-2 font-medium">
                  <span className="flex items-center gap-2">
                    <s.icon className={cn("size-4", s.text)} aria-hidden /> {t.name}
                  </span>
                  <span className="font-mono text-sm tabular">
                    {done}/{list.length}
                  </span>
                </p>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {list.map((e) => (
                    <li key={e.slug}>
                      <Link
                        href={expeditionHref(e)}
                        title={e.title}
                        className={cn(
                          "grid size-8 place-items-center rounded-full border font-mono text-[0.7rem] tabular transition-colors",
                          state.visited[e.slug] ? cn(s.bg, "border-transparent text-white-paper") : "border-foreground/20 hover:border-foreground/50",
                        )}
                      >
                        {formatNumber(e.id)}
                        <span className="sr-only">
                          {e.title}: {state.visited[e.slug] ? "visitada" : "não visitada"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="favoritas" className="rounded-[1.6rem] border border-border bg-card p-6 sm:p-8">
        <h2 id="favoritas" className="font-display text-[2.2rem] leading-none font-extrabold tracking-[-0.02em] font-condensed">
          Expedições favoritas
        </h2>
        {state.favorites.length ? (
          <ul className="mt-4 flex flex-wrap gap-2">
            {state.favorites
              .map((s) => EXPEDITION_BY_SLUG[s])
              .filter(Boolean)
              .map((e) => (
                <li key={e.slug}>
                  <Link href={expeditionHref(e)} className={cn("inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-medium", THEME_STYLE[e.theme].field)}>
                    <Heart className="size-3.5 fill-current" aria-hidden /> {e.title}
                  </Link>
                </li>
              ))}
          </ul>
        ) : (
          <p className="mt-3 text-muted-foreground">Toque no coração de uma expedição para guardá-la aqui.</p>
        )}
      </section>

      <section aria-labelledby="descobertas" className="rounded-[1.6rem] border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="descobertas" className="font-display text-[2.2rem] leading-none font-extrabold tracking-[-0.02em] font-condensed">
            Descobertas salvas <span className="font-mono text-base text-muted-foreground tabular">({state.discoveries.length})</span>
          </h2>
          {filter && (
            <Button variant="ghost" size="sm" onClick={() => setFilter(null)}>
              <X /> Mostrar todas
            </Button>
          )}
        </div>
        {discoveries.length ? (
          <ul className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {discoveries.map((d) => {
              const e = EXPEDITION_BY_SLUG[d.expedition];
              const s = e ? THEME_STYLE[e.theme] : null;
              return (
                <li key={d.id} className="relative flex flex-col rounded-2xl border border-border p-4">
                  <button type="button" onClick={() => setFilter(d.expedition)} className={cn("w-fit text-xs font-medium hover:underline", s?.text)}>
                    {e?.title ?? d.expedition}
                  </button>
                  <p className="mt-1.5 font-display text-xl leading-tight font-bold font-condensed">
                    {d.href ? (
                      <Link href={d.href} className="hover:underline">
                        {d.title}
                      </Link>
                    ) : (
                      d.title
                    )}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">{d.detail}</p>
                  <p className="mt-auto pt-3 font-mono text-[0.7rem] text-muted-foreground tabular">{formatDateTime(new Date(d.savedAt))}</p>
                  <Button variant="ghost" size="icon-sm" className="absolute top-2 right-2" onClick={() => diary.removeDiscovery(d.id)} aria-label={`Remover descoberta: ${d.title}`}>
                    <X />
                  </Button>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="mt-5 flex flex-col items-center gap-3 rounded-2xl border border-dashed border-hairline px-6 py-10 text-center">
            <AtlasMascot variant="cartografo" className="size-20" />
            <p className="max-w-sm text-sm text-muted-foreground">Seu diário ainda está em branco. Salve uma descoberta em qualquer expedição e ela aparece aqui.</p>
          </div>
        )}
      </section>

      <section aria-labelledby="dados" className="grid gap-6 rounded-[1.6rem] border border-border bg-card p-6 sm:p-8 lg:grid-cols-2">
        <div>
          <h2 id="dados" className="font-display text-[2.2rem] leading-none font-extrabold tracking-[-0.02em] font-condensed">
            Seus dados, no seu navegador
          </h2>
          <p className="mt-3 text-muted-foreground">
            O diário vive apenas neste navegador, sem conta e sem servidor. Exporte um arquivo para guardar ou levar para outro aparelho.
          </p>
          <label className="mt-5 flex items-start justify-between gap-4 rounded-2xl bg-muted p-4 text-sm">
            <span>
              <span className="font-medium">Guardar histórico de rádios ouvidas</span>
              <span className="block text-muted-foreground">Usado pela expedição Frequência. Desligado por padrão.</span>
            </span>
            <Switch checked={state.radioHistory} onCheckedChange={(v) => diary.setRadioHistory(v)} />
          </label>
        </div>
        <div className="flex flex-wrap content-start gap-3 lg:justify-end">
          <Button onClick={exportJson}>
            <Download /> Exportar diário (JSON)
          </Button>
          <Button variant="outline" onClick={() => file.current?.click()}>
            <Upload /> Importar
          </Button>
          <input
            ref={file}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void importJson(f);
              e.target.value = "";
            }}
          />
          <Dialog>
            <DialogTrigger render={<Button variant="ghost" className="text-destructive hover:text-destructive" />}>
              <Trash2 /> Apagar diário
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Apagar todo o diário?</DialogTitle>
                <DialogDescription>
                  Expedições visitadas, favoritas e {state.discoveries.length} descobertas salvas serão apagadas deste navegador. Não é possível
                  desfazer. Se quiser guardar uma cópia, exporte antes.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>Manter diário</DialogClose>
                <DialogClose
                  render={<Button variant="destructive" />}
                  onClick={() => {
                    diary.clear();
                    toast("Diário apagado. Uma página em branco para novas expedições.");
                  }}
                >
                  Apagar tudo
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </section>
    </div>
  );
}
