import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PageIntro, PageSheet } from "@/components/layout/page-intro";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { EXPEDITIONS } from "@/content/expeditions";
import type { MascotVariant } from "@/content/types";
import { SITE, socialMeta } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sobre o Gatlas",
  description:
    "Gatlas é um atlas interativo de curiosidades guiado por um gato cartógrafo. Dados abertos, cálculo no navegador, sem conta e sem anúncios.",
  alternates: { canonical: "/sobre/" },
  ...socialMeta({ title: "Sobre o Gatlas", description: "Um atlas interativo de curiosidades guiado por um gato cartógrafo.", path: "/sobre/" }),
};

const VARIANTS: { v: MascotVariant; name: string; role: string }[] = [
  { v: "cartografo", name: "Cartógrafo", role: "O Gatlas de sempre. Abre o atlas e guia as páginas comuns." },
  { v: "astronomo", name: "Astrônomo", role: "Universo: céu, Sol, satélites." },
  { v: "explorador", name: "Explorador", role: "Planeta: terremotos, clima, horizonte." },
  { v: "naturalista", name: "Naturalista", role: "Natureza: espécies perto de você." },
  { v: "historiador", name: "Historiador", role: "História: fotos antigas, fronteiras, jornais." },
  { v: "filosofo", name: "Filósofo", role: "Humanidade: datas, nomes, rádios, gerações." },
];

const PRINCIPLES = [
  ["Curiosidade antes de tudo.", "Cada expedição começa com uma pergunta que qualquer pessoa entende, não com um painel de dados."],
  ["Precisão sem frieza.", "Números com fonte, data e limites, escritos em português claro."],
  ["Descoberta, não rolagem infinita.", "Uma resposta boa, um caminho para a próxima página do atlas, e nada de truques de retenção."],
  ["Privado por padrão.", "Sem conta, sem rastreamento. O que você salva fica no seu navegador."],
  ["Acessível para todos.", "Teclado, leitor de tela, movimento reduzido e tabelas equivalentes para cada mapa."],
] as const;

export default function SobrePage() {
  return (
    <PageSheet>
      <PageIntro
        title="Um atlas para quem pergunta demais."
        lead={`${SITE.signature} Gatlas reúne ${EXPEDITIONS.length} expedições por dados abertos do mundo, guiadas por um gato cartógrafo que gosta de mapas, estrelas e boas perguntas.`}
        mascot="cartografo"
      />

      <section aria-labelledby="ideia" className="mx-auto mt-14 grid max-w-[84rem] gap-10 px-3 sm:px-8 lg:grid-cols-[1fr_1.2fr]">
        <h2 id="ideia" className="font-display text-[clamp(1.9rem,3.4vw,2.9rem)] leading-[0.95] font-extrabold font-condensed">
          Por que um atlas de curiosidades?
        </h2>
        <div className="prose-atlas text-lg text-foreground/85">
          <p>
            Dados públicos sobre o céu, a Terra, a vida e a nossa história estão abertos para qualquer pessoa, mas costumam estar
            escondidos atrás de APIs, planilhas e jargão. Gatlas transforma essas fontes em perguntas simples: o que existe do outro lado
            do mundo? Que jornal saiu no dia em que meu avô nasceu? Quantas estrelas cabiam no céu daquela noite?
          </p>
          <p>
            O site é estático e não tem servidor de dados. As consultas saem do seu navegador direto para as fontes, e os cálculos
            astronômicos e geográficos acontecem no seu próprio aparelho.
          </p>
        </div>
      </section>

      <section aria-labelledby="mascote" className="mx-auto mt-20 max-w-[84rem] px-3 sm:px-8">
        <h2 id="mascote" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
          Gatlas, o gato cartógrafo
        </h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Curioso, calmo e um pouco teimoso com fontes. Ele troca de chapéu conforme o domínio, pisca quando você se distrai e admite quando
          o mapa não tem a resposta.
        </p>
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
          {VARIANTS.map((m) => (
            <li key={m.v} className="flex flex-col items-center rounded-[1.4rem] border border-border bg-card p-4 text-center">
              <AtlasMascot variant={m.v} className="size-24" />
              <p className="mt-3 font-display text-xl font-bold font-condensed">{m.name}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{m.role}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="principios" className="mx-auto mt-20 max-w-[84rem] px-3 sm:px-8">
        <h2 id="principios" className="font-display text-[2.6rem] leading-none font-extrabold font-condensed">
          Princípios
        </h2>
        <ol className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-2 xl:grid-cols-5">
          {PRINCIPLES.map(([t, d], i) => (
            <li key={t} className="border-t border-hairline pt-4">
              <span className="font-mono text-xs text-muted-foreground tabular">0{i + 1}</span>
              <p className="mt-2 font-display text-xl font-bold font-condensed">{t}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="codigo" className="mx-auto mt-20 grid max-w-[84rem] gap-8 rounded-[1.75rem] sky-deep p-6 text-white sm:p-12 md:grid-cols-[1fr_auto] md:items-center">
        <div>
          <h2 id="codigo" className="font-display text-[clamp(1.7rem,3vw,2.5rem)] leading-[0.95] font-extrabold font-condensed">
            Código aberto, do mapa ao gato.
          </h2>
          <p className="mt-3 max-w-xl text-white/80">
            Next.js, shadcn/ui, d3-geo, Astronomy Engine e satellite.js. Licença MIT. Sugestões de expedições e correções de dados são
            bem-vindas.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href={SITE.repo}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-pill bg-white! text-ink!"
          >
            Ver no GitHub <ArrowRight className="size-4" aria-hidden />
          </a>
          <Link href="/fontes/" className="inline-flex h-[3.25rem] items-center rounded-full border border-white/30 px-6 font-semibold hover:border-white/70">
            Fontes e licenças
          </Link>
        </div>
      </section>
    </PageSheet>
  );
}
