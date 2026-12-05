import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { SurpriseButton } from "@/components/home/hero-interactive";
import { PageSheet } from "@/components/layout/page-intro";

export const metadata: Metadata = {
  title: "Fora do mapa",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <PageSheet>
      <div className="sky-deep relative flex flex-col items-center overflow-hidden rounded-[1.5rem] px-6 pt-14 pb-16 text-center text-white sm:rounded-[1.9rem] sm:pt-20 sm:pb-24">
        <AtlasMascot variant="cartografo" mood="error" outline className="size-40" />
        <h1 className="mt-8 max-w-[18ch] font-display text-[clamp(2.6rem,6vw,4.8rem)] leading-[0.92] font-extrabold tracking-[-0.03em] font-condensed">
          Parece que esta página ficou fora do mapa.
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/85">
          Gatlas procurou nas bordas do atlas e não encontrou nada aqui. Que tal outra rota?
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/explorar/" className="btn-sun">
            Ver todas as expedições
            <span className="btn-sun-dot">
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
          <SurpriseButton className="btn-pill on-sky" />
        </div>
      </div>
    </PageSheet>
  );
}
