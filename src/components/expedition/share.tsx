"use client";

import { useState } from "react";
import { Check, Copy, Download, Share2, BookmarkPlus } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { diary } from "@/lib/diary";
import { SITE } from "@/lib/site";

export interface ShareCard {
  title: string;
  lines: string[];
  source: string;
}

interface ShareProps {
  expedition: string;
  /** Query parameters that reproduce the result. */
  params?: Record<string, string>;
  /** Params that reveal something personal (location, birth date): excluded by default. */
  sensitive?: string[];
  card: ShareCard;
}

function buildUrl(expeditionPath: string, params: Record<string, string>) {
  const url = new URL(expeditionPath, window.location.origin);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
  return url.toString();
}

/** Draws a 1200x630 discovery card in the browser. No remote images. */
export async function renderCardPng(card: ShareCard) {
  const W = 1200;
  const H = 630;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const ctx = c.getContext("2d")!;
  await document.fonts?.ready;
  const font = getComputedStyle(document.body).fontFamily;
  ctx.fillStyle = "#0b1a45";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(245,240,228,0.08)";
  for (let x = 0; x <= W; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffb547";
  ctx.font = `500 26px ${font}`;
  ctx.fillText("gatlas.", 72, 92);
  ctx.fillStyle = "#f4f6fb";
  ctx.font = `600 64px ${font}`;
  wrap(ctx, card.title, 72, 200, W - 144, 72, 2);
  ctx.font = `400 30px ${font}`;
  ctx.fillStyle = "#d3dbea";
  let y = 360;
  for (const line of card.lines.slice(0, 4)) {
    y = wrap(ctx, line, 72, y, W - 144, 40, 2) + 14;
  }
  ctx.font = `400 20px ${font}`;
  ctx.fillStyle = "#aeb9d6";
  ctx.fillText(`Fonte: ${card.source}`, 72, H - 64);
  ctx.textAlign = "right";
  ctx.fillText(SITE.url.replace(/^https?:\/\//, ""), W - 72, H - 64);
  return new Promise<Blob>((resolve) => c.toBlob((b) => resolve(b!), "image/png"));
}

function wrap(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number, maxLines: number) {
  const words = text.split(/\s+/);
  let line = "";
  let lines = 0;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > max && line) {
      ctx.fillText(lines === maxLines - 1 ? `${line}…` : line, x, y);
      lines++;
      y += lh;
      line = w;
      if (lines >= maxLines) return y;
    } else line = test;
  }
  if (line) {
    ctx.fillText(line, x, y);
    y += lh;
  }
  return y;
}

export function ShareDialog({ expedition, params = {}, sensitive = [], card }: ShareProps) {
  const [includeSensitive, setIncludeSensitive] = useState(false);
  const [copied, setCopied] = useState(false);
  const [open, setOpen] = useState(false);
  const path = typeof window === "undefined" ? "" : window.location.pathname;
  const visible = Object.fromEntries(Object.entries(params).filter(([k]) => includeSensitive || !sensitive.includes(k)));
  const url = open ? buildUrl(path, visible) : "";
  const hasSensitive = sensitive.some((k) => k in params);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Não foi possível copiar. Selecione o link e copie manualmente.");
    }
  };

  const download = async () => {
    const blob = await renderCardPng(card);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `gatlas-${expedition}.png`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" size="sm" />}>
        <Share2 /> Compartilhar
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Compartilhar esta descoberta</DialogTitle>
          <DialogDescription>Revise o link antes de copiar. Nada é enviado até você colar em algum lugar.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          <div className="rounded-xl border border-border bg-muted p-3 font-mono text-xs break-all">{url}</div>
          {hasSensitive && (
            <label className="flex items-start justify-between gap-4 text-sm">
              <span>
                Incluir dados pessoais no link
                <span className="block text-xs text-muted-foreground">Local ou data informados por você. Desligado por padrão.</span>
              </span>
              <Switch checked={includeSensitive} onCheckedChange={setIncludeSensitive} />
            </label>
          )}
          <div className="rounded-xl bg-plate p-4 text-plate-foreground">
            <p className="text-xs text-gold">gatlas.</p>
            <p className="mt-1 font-display text-lg leading-tight font-medium">{card.title}</p>
            <ul className="mt-2 space-y-0.5 text-sm text-plate-muted">
              {card.lines.slice(0, 4).map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={download}>
            <Download /> Cartão PNG
          </Button>
          <Button onClick={copy}>
            {copied ? <Check /> : <Copy />} {copied ? "Link copiado" : "Copiar link"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function SaveDiscovery({ expedition, title, detail }: { expedition: string; title: string; detail: string }) {
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        diary.saveDiscovery({ expedition, title, detail, href: window.location.pathname + window.location.search });
        toast.success("Salvo no seu diário local.");
      }}
    >
      <BookmarkPlus /> Salvar no diário
    </Button>
  );
}

export function ResultActions(props: ShareProps & { saveTitle: string; saveDetail: string }) {
  return (
    <div className="flex flex-wrap gap-2">
      <SaveDiscovery expedition={props.expedition} title={props.saveTitle} detail={props.saveDetail} />
      <ShareDialog {...props} />
    </div>
  );
}
