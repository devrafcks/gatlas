import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { PageIntro, PageSheet } from "@/components/layout/page-intro";
import { THEME_STYLE } from "@/components/theme-styles";
import { EXPEDITIONS, FRESHNESS_LABEL, expeditionHref } from "@/content/expeditions";
import type { Expedition, SourceRef } from "@/content/types";
import { cn } from "@/lib/utils";
import { socialMeta } from "@/lib/site";

export const metadata: Metadata = {
  title: "Fontes, licenças e método",
  description:
    "De onde vem cada dado do Gatlas: provedores, licenças, frequência de atualização e limitações conhecidas de todas as expedições.",
  alternates: { canonical: "/fontes/" },
  ...socialMeta({ title: "Fontes e licenças · Gatlas", description: "De onde vem cada dado do Gatlas.", path: "/fontes/" }),
};

function groupSources() {
  const map = new Map<string, { source: SourceRef; uses: Expedition[] }>();
  for (const e of EXPEDITIONS) {
    for (const s of e.sources) {
      const item = map.get(s.name) ?? { source: s, uses: [] };
      item.uses.push(e);
      map.set(s.name, item);
    }
  }
  return [...map.values()].sort((a, b) => b.uses.length - a.uses.length || a.source.name.localeCompare(b.source.name, "pt-BR"));
}

const RULES = [
  ["Sem dado não é zero.", "Quando uma fonte não tem informação para um lugar ou data, o atlas diz que não há registro, nunca preenche com zero."],
  ["Sem registro não é ausência.", "A falta de uma observação de espécie, foto ou jornal indica falta de registro aberto, não falta do fenômeno."],
  ["Consulta direta.", "As requisições saem do seu navegador direto para o provedor. Não há servidor do Gatlas no meio."],
  ["Proveniência visível.", "Cada resultado mostra a fonte, a data da consulta e, quando existe, a data da observação."],
  ["Falha honesta.", "Se uma fonte demora, limita acessos ou muda de formato, a expedição mostra o problema e oferece tentar de novo."],
] as const;

export default function FontesPage() {
  const sources = groupSources();
  return (
    <PageSheet>
      <PageIntro
        title="Como Gatlas sabe o que sabe."
        lead="Gatlas não inventa dados. Esta é a lista completa de fontes, com licença, uso e limites. Cada expedição repete as suas no rodapé."
        mascot="historiador"
      />

      <section aria-labelledby="regras" className="mx-auto mt-14 max-w-[84rem] px-3 sm:px-8">
        <h2 id="regras" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
          Cinco regras do atlas
        </h2>
        <ol className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-5">
          {RULES.map(([t, d], i) => (
            <li key={t} className="border-t border-hairline pt-4">
              <span className="font-mono text-xs text-muted-foreground tabular">0{i + 1}</span>
              <p className="mt-2 font-display text-xl font-bold font-condensed">{t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="lista" className="mx-auto mt-16 max-w-[84rem] px-3 sm:px-8">
        <h2 id="lista" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
          {sources.length} fontes em uso
        </h2>
        <ul className="mt-6 divide-y divide-border border-y border-border">
          {sources.map(({ source, uses }) => (
            <li key={source.name} className="grid gap-3 py-5 md:grid-cols-[1.3fr_1fr_1fr] md:gap-8">
              <div>
                <a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-1.5 font-display text-xl font-bold font-condensed underline-offset-4 hover:underline">
                  {source.name}
                  <ExternalLink className="mt-1.5 size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="sr-only">(abre em nova aba)</span>
                </a>
                {source.note && <p className="mt-1 text-sm text-muted-foreground">{source.note}</p>}
              </div>
              <p className="text-sm">
                <span className="block text-muted-foreground">Licença</span>
                {source.license}
              </p>
              <div className="text-sm">
                <span className="block text-muted-foreground">Usada em</span>
                <ul className="mt-1 flex flex-wrap gap-1.5">
                  {uses.map((e) => (
                    <li key={e.slug}>
                      <Link href={expeditionHref(e)} className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium", THEME_STYLE[e.theme].field)}>
                        {e.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="atualizacao" className="mx-auto mt-16 grid max-w-[84rem] gap-10 px-3 sm:px-8 lg:grid-cols-2">
        <div>
          <h2 id="atualizacao" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
            Quão frescos são os dados
          </h2>
          <ul className="mt-5 grid gap-2">
            {Object.entries(FRESHNESS_LABEL).map(([k, label]) => (
              <li key={k} className="flex items-baseline justify-between gap-4 border-b border-border py-2.5">
                <span>{label}</span>
                <span className="text-sm text-muted-foreground">{EXPEDITIONS.filter((e) => e.freshness === k).map((e) => e.title).join(", ") || "—"}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">Mudanças de fonte</h2>
          <div className="prose-atlas mt-5 text-foreground/85">
            <p>
              A expedição Ontem foi planejada com a API Chronicling America, da Library of Congress. Durante a construção, a API passou a
              exigir um desafio de navegador que impede consultas diretas de um site estático, então a coleção Newspapers do Internet
              Archive assumiu o lugar, com edições de vários países.
            </p>
            <p>
              No Gatélite, os elementos orbitais vêm de um espelho público do CelesTrak. Se ele falhar, o atlas consulta o CelesTrak
              diretamente.
            </p>
            <p>
              Encontrou um dado errado ou uma fonte melhor?{" "}
              <a href="https://github.com/devrafcks/gatlas/issues" target="_blank" rel="noopener noreferrer">
                Abra uma issue no repositório
              </a>
              .
            </p>
          </div>
        </div>
      </section>
    </PageSheet>
  );
}
