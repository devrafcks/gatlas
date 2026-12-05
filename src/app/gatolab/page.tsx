import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { PageSheet } from "@/components/layout/page-intro";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { JsonLd } from "@/components/json-ld";
import { GATOLAB, type LabProject } from "@/content/gatolab";
import { absoluteUrl, socialMeta } from "@/lib/site";
import { cn } from "@/lib/utils";

const DESCRIPTION =
  "Gatolab reúne Gatélite, Gatlas e Gatoterra: três projetos de ciência aberta, guiados pelo mesmo gato curioso, para observar, descobrir e preservar o mundo.";

export const metadata: Metadata = {
  title: "Gatolab: ciência aberta para pessoas curiosas",
  description: DESCRIPTION,
  alternates: { canonical: GATOLAB.path },
  ...socialMeta({ title: "Gatolab", description: GATOLAB.tagline, path: GATOLAB.path, image: "/og/gatolab.png" }),
};

const SHARED = [
  ["Dados abertos, sempre com fonte.", "Cada número diz de onde veio, quando foi consultado e o que ele não consegue afirmar."],
  ["Sem conta e sem rastreamento.", "Nada de cadastro, anúncio ou venda de dados. O que você salva fica no seu aparelho."],
  ["Em português claro.", "Satélites, terremotos e florestas explicados sem jargão, para quem nunca abriu uma planilha."],
  ["Acessível para todo mundo.", "Teclado, leitor de tela, movimento reduzido e um painel de acessibilidade em cada página."],
] as const;

function ProjectLink({ p, className }: { p: LabProject; className?: string }) {
  if (p.internal) {
    return (
      <Link href={p.url} className={className}>
        Abrir o {p.name} <ArrowRight className="size-4" aria-hidden />
      </Link>
    );
  }
  return (
    <a href={p.url} target="_blank" rel="noopener noreferrer" className={className}>
      Visitar o {p.name} <ArrowUpRight className="size-4" aria-hidden />
    </a>
  );
}

export default function GatolabPage() {
  return (
    <PageSheet>
      {/* Opening: the lab and its promise, with the three cats on the horizon. */}
      <section
        aria-labelledby="gatolab"
        className="sky-deep relative flex flex-col items-center overflow-hidden rounded-[1.5rem] px-6 pt-14 text-center text-white sm:rounded-[1.9rem] sm:pt-20"
      >
        <p className="rounded-full bg-white/15 px-3 py-1 text-sm font-semibold tracking-[0.04em] uppercase">Três projetos, um gato</p>
        <h1
          id="gatolab"
          className="mt-6 font-display text-[clamp(4rem,13vw,10rem)] leading-[0.82] font-black tracking-[-0.045em] font-condensed"
        >
          Gatolab<span className="text-gold">.</span>
        </h1>
        <p className="mt-6 max-w-[22ch] font-display text-[clamp(1.6rem,3.4vw,2.6rem)] leading-[1] font-extrabold tracking-[-0.015em] text-balance font-condensed">
          {GATOLAB.tagline}
        </p>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/90">
          Cada projeto olha o mundo de um jeito: de cima, de perto e do ponto de vista de quem quer cuidar dele. Os três usam dados
          abertos, falam português e não pedem conta.
        </p>
        <nav aria-label="Projetos do Gatolab" className="mt-9 flex flex-wrap justify-center gap-2">
          {GATOLAB.projects.map((p) => (
            <a key={p.name} href={`#${p.slug}`} className="btn-pill on-dark h-11 text-sm">
              {p.verb} <span className="text-white/90">· {p.name}</span>
            </a>
          ))}
        </nav>
        <div className="mt-10 flex items-end justify-center gap-2 sm:mt-14 sm:gap-6" aria-hidden>
          {GATOLAB.projects.map((p, i) => (
            <AtlasMascot
              key={p.name}
              variant={p.mascot}
              outline
              className={cn("-mb-3 shrink-0", i === 1 ? "size-36 sm:size-52" : "size-28 sm:size-40")}
            />
          ))}
        </div>
      </section>

      {/* The three projects, one card each, in the order of the verbs. */}
      <section aria-labelledby="projetos" className="mx-auto mt-16 max-w-[84rem] px-1 sm:mt-24 sm:px-4">
        <div className="mx-auto mb-10 max-w-2xl px-2 text-center sm:mb-14">
          <h2
            id="projetos"
            className="font-display text-[clamp(2.2rem,4.8vw,3.9rem)] leading-[0.92] font-extrabold tracking-[-0.025em] text-balance font-condensed"
          >
            Observe. Descubra. Preserve.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Comece por qualquer porta: os três se conversam, e o mesmo gato acompanha você em cada um.
          </p>
        </div>

        <ol className="grid gap-4 lg:grid-cols-3">
          {GATOLAB.projects.map((p, i) => (
            <li key={p.name} id={p.slug} className="scroll-mt-28">
              <article
                className={cn(
                  "domain-sky relative flex h-full flex-col overflow-hidden rounded-[1.75rem] px-6 pt-7 pb-6 sm:px-8 sm:pt-9",
                  p.sky,
                )}
              >
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-mono text-white/90 tabular">0{i + 1}</span>
                  {p.internal ? (
                    <span className="rounded-full bg-white px-3 py-1 font-semibold text-ink">Você está aqui</span>
                  ) : (
                    <span className="text-white/90">{p.host}</span>
                  )}
                </div>
                <p className="mt-8 font-display text-[clamp(3.4rem,6vw,4.75rem)] leading-[0.85] font-black tracking-[-0.04em] font-condensed">
                  {p.verb}.
                </p>
                <h3 className="mt-3 font-display text-[1.9rem] leading-none font-extrabold font-condensed">{p.name}</h3>
                <p className="mt-2 text-lg font-semibold text-white">{p.pitch}</p>
                <p className="mt-4 leading-relaxed text-white/90">{p.detail}</p>
                <ul className="mt-6 grid gap-2.5 text-[0.95rem]">
                  {p.finds.map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-white/15">
                        <Check className="size-3" aria-hidden />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                  <ProjectLink p={p} className="btn-pill h-11 bg-white! text-sm text-ink!" />
                  <AtlasMascot variant={p.mascot} outline className="-mr-2 -mb-8 size-24 shrink-0 sm:size-28" />
                </div>
              </article>
            </li>
          ))}
        </ol>
      </section>

      {/* What the three share. */}
      <section aria-labelledby="em-comum" className="mx-auto mt-20 max-w-[84rem] px-3 sm:mt-28 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2
            id="em-comum"
            className="font-display text-[clamp(2rem,3.8vw,3.1rem)] leading-[0.95] font-extrabold tracking-[-0.02em] font-condensed"
          >
            O que os três têm em comum.
          </h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {SHARED.map(([title, text]) => (
              <li key={title} className="brackets">
                <span className="bk bk-tl" aria-hidden />
                <span className="bk bk-tr" aria-hidden />
                <span className="bk bk-bl" aria-hidden />
                <span className="bk bk-br" aria-hidden />
                <div className="h-full rounded-[1.4rem] border border-border bg-card p-6">
                  <p className="font-display text-xl leading-tight font-bold font-condensed">{title}</p>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Closing band: every door, side by side. */}
      <section aria-labelledby="portas" className="mx-auto mt-20 max-w-[84rem] px-1 sm:mt-28 sm:px-4">
        <div className="sky-deep relative overflow-hidden rounded-[1.75rem] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <h2
            id="portas"
            className="mx-auto max-w-[20ch] font-display text-[clamp(2.1rem,4.4vw,3.6rem)] leading-[0.92] font-extrabold tracking-[-0.025em] text-balance font-condensed"
          >
            Um gato curioso, três jeitos de olhar o mundo.
          </h2>
          <ul className="mt-9 flex flex-wrap justify-center gap-3">
            {GATOLAB.projects.map((p) => (
              <li key={p.name}>
                <ProjectLink p={p} className={p.internal ? "btn-pill h-12 bg-white! text-ink!" : "btn-pill on-dark h-12"} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          name: GATOLAB.name,
          url: absoluteUrl(GATOLAB.path),
          description: DESCRIPTION,
          slogan: GATOLAB.tagline,
          subOrganization: GATOLAB.projects.map((p) => ({
            "@type": "Organization",
            name: p.name,
            url: p.internal ? absoluteUrl("/") : p.url,
            slogan: p.pitch,
          })),
        }}
      />
    </PageSheet>
  );
}
