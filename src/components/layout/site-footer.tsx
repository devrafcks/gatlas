import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { THEMES } from "@/content/themes";
import { SITE } from "@/lib/site";
import { GazeCat } from "./gaze-cat";
import { MistWordmark } from "./mist-wordmark";

interface FooterColumn {
  title: string;
  links: { href: string; label: string; external?: boolean }[];
}

const LEFT: FooterColumn[] = [
  { title: "Domínios", links: THEMES.map((t) => ({ href: `/atlas/${t.slug}/`, label: t.name })) },
  {
    title: "Atlas",
    links: [
      { href: "/explorar/", label: "Todas as expedições" },
      { href: "/diario/", label: "Diário local" },
      { href: "/atlas/universo/gatelite/", label: "Gatélite" },
    ],
  },
];

const RIGHT: FooterColumn[] = [
  {
    title: "Projeto",
    links: [
      { href: "/sobre/", label: "Sobre" },
      { href: "/fontes/", label: "Fontes e licenças" },
      { href: "/privacidade/", label: "Privacidade" },
    ],
  },
  {
    title: "Código",
    links: [
      { href: SITE.repo, label: "GitHub", external: true },
      { href: `${SITE.repo}/issues`, label: "Sugerir expedição", external: true },
      { href: `${SITE.repo}/blob/main/LICENSE`, label: "Licença MIT", external: true },
    ],
  },
];

const linkClass =
  "relative inline-block text-white/90 transition-colors after:absolute after:inset-x-0 after:-bottom-1.5 after:h-[1.5px] after:origin-right after:scale-x-0 after:rounded-full after:bg-current after:transition-transform after:duration-300 hover:text-white hover:after:origin-left hover:after:scale-x-100 focus-visible:after:scale-x-100";

function Columns({ columns, label, className }: { columns: FooterColumn[]; label: string; className?: string }) {
  return (
    <nav aria-label={label} className={className}>
      {columns.map((c) => (
        <div key={c.title} className="min-w-0 sm:min-w-[10rem]">
          <h3 className="font-display text-[1.05rem] leading-none font-extrabold tracking-[0.04em] text-[#fff6e0] uppercase font-condensed">
            {c.title}
          </h3>
          <ul className="mt-5 grid gap-3.5 text-[0.95rem]">
            {c.links.map((l) => (
              <li key={l.label}>
                {l.external ? (
                  <a className={linkClass} href={l.href} target="_blank" rel="noopener noreferrer">
                    {l.label}
                  </a>
                ) : (
                  <Link className={linkClass} href={l.href}>
                    {l.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/**
 * The site footer: a blue sky panel with the link columns either side of a
 * wordmark that turns to mist, and a giant Gatlas rising from the bottom edge
 * whose eyes follow the pointer. The way back into the atlas sits on its belly.
 */
export function SiteFooter() {
  return (
    <footer className="footer-sky relative isolate mx-2 mt-3 mb-2 overflow-hidden rounded-[1.75rem] text-white sm:mx-3.5 sm:mb-3.5 sm:rounded-[2.25rem]">
      <div className="mx-auto grid max-w-[90rem] grid-cols-2 gap-x-6 gap-y-10 px-6 pt-12 sm:px-10 sm:pt-14 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-start">
        <div className="col-span-2 flex justify-center lg:col-span-1 lg:col-start-2 lg:row-start-1">
          <MistWordmark className="-mt-3 rounded-xl px-3 font-display text-[clamp(3.6rem,8vw,8rem)] leading-none font-black tracking-[-0.045em] text-white outline-offset-4 font-condensed" />
        </div>
        <Columns
          columns={LEFT}
          label="Atlas"
          className="col-span-2 grid grid-cols-2 gap-6 sm:flex sm:gap-10 lg:col-span-1 lg:col-start-1 lg:row-start-1"
        />
        <Columns
          columns={RIGHT}
          label="Projeto"
          className="col-span-2 grid grid-cols-2 gap-6 sm:flex sm:gap-10 lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:justify-self-end"
        />
      </div>

      <div className="mx-auto flex max-w-[90rem] flex-col gap-1 px-6 pt-10 text-sm text-white sm:flex-row sm:justify-between sm:px-10 lg:pointer-events-none lg:absolute lg:inset-x-0 lg:bottom-0 lg:z-10 lg:max-w-none lg:pt-0 lg:pr-28 lg:pb-6">
        <p className="max-w-[16rem]">Dados pertencem às fontes citadas em cada expedição.</p>
        <p className="tabular">Edição 01 · dezembro de 2026</p>
      </div>

      <div className="mt-6 sm:-mt-4 lg:-mt-16">
        <GazeCat>
          <Link
            href="/explorar/"
            className="group inline-flex items-center gap-[0.35em] font-display text-[clamp(1rem,3.1cqw,2.1rem)] leading-none font-extrabold tracking-[0.02em] whitespace-nowrap text-[#fff6e0] uppercase outline-offset-8 font-condensed"
          >
            Começar uma expedição
            <ArrowRight className="size-[0.9em] transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
          </Link>
        </GazeCat>
      </div>

    </footer>
  );
}
