import Link from "next/link";
import { THEMES } from "@/content/themes";
import { SITE } from "@/lib/site";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { Wordmark } from "./site-header";

const PROJECT_LINKS = [
  { href: "/explorar/", label: "Todas as expedições" },
  { href: "/diario/", label: "Diário local" },
  { href: "/fontes/", label: "Fontes e licenças" },
  { href: "/sobre/", label: "Sobre o projeto" },
  { href: "/privacidade/", label: "Privacidade" },
];

export function SiteFooter() {
  return (
    <footer className="mt-24 px-3 pb-3 sm:px-5 sm:pb-5">
      <div className="relative mx-auto max-w-[88rem] overflow-hidden rounded-3xl bg-plate text-plate-foreground">
        <div className="hairline-grid pointer-events-none absolute inset-0 text-plate-foreground opacity-40" aria-hidden />
        <div className="relative grid gap-12 px-6 py-12 sm:px-10 md:grid-cols-[1.4fr_1fr_1fr] md:py-16">
          <div className="max-w-sm">
            <Wordmark onPlate className="text-plate-foreground" />
            <p className="mt-5 font-display text-2xl leading-snug font-condensed">{SITE.signature}</p>
            <p className="mt-4 text-sm leading-relaxed text-plate-muted">
              Um atlas de descobertas feitas com dados abertos. Cada expedição mostra a fonte, o método e o que os dados não
              dizem.
            </p>
          </div>
          <nav aria-label="Domínios">
            <h2 className="font-sans text-sm font-semibold tracking-normal text-plate-foreground">Domínios</h2>
            <ul className="mt-4 grid gap-2.5 text-sm text-plate-muted">
              {THEMES.map((t) => (
                <li key={t.slug}>
                  <Link className="hover:text-plate-foreground hover:underline" href={`/atlas/${t.slug}/`}>
                    {t.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-label="Projeto">
            <h2 className="font-sans text-sm font-semibold tracking-normal text-plate-foreground">Projeto</h2>
            <ul className="mt-4 grid gap-2.5 text-sm text-plate-muted">
              {PROJECT_LINKS.map((l) => (
                <li key={l.href}>
                  <Link className="hover:text-plate-foreground hover:underline" href={l.href}>
                    {l.label}
                  </Link>
                </li>
              ))}
              <li>
                <a className="hover:text-plate-foreground hover:underline" href={SITE.repo} rel="noopener" target="_blank">
                  Código no GitHub
                </a>
              </li>
            </ul>
          </nav>
        </div>
        <div className="relative flex flex-col gap-3 border-t border-plate-foreground/15 px-6 py-5 text-xs text-plate-muted sm:flex-row sm:items-center sm:justify-between sm:px-10">
          <p>
            Código sob licença MIT. Dados pertencem às fontes citadas em cada expedição.
          </p>
          <p className="font-mono tabular">EDIÇÃO 01 · DEZ 2026</p>
        </div>
        <AtlasMascot
          variant="cartografo"
          outline
          className="pointer-events-none absolute -right-3 bottom-10 hidden size-40 opacity-90 md:block lg:size-48"
        />
      </div>
    </footer>
  );
}
