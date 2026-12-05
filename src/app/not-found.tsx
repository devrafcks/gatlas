import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AtlasMascot } from "@/components/mascot/atlas-mascot";
import { SurpriseButton } from "@/components/home/hero-interactive";

export const metadata: Metadata = {
  title: "Fora do mapa",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-5 py-20 text-center">
      <AtlasMascot variant="cartografo" mood="error" className="size-40" />
      <h1 className="mt-8 font-display text-[clamp(2.2rem,5vw,3.6rem)] leading-[1] font-semibold tracking-[-0.03em] font-condensed">
        Parece que esta página ficou fora do mapa.
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">Gatlas procurou nas bordas do atlas e não encontrou nada aqui. Que tal outra rota?</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/explorar/" className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 font-medium text-primary-foreground transition-transform duration-500 ease-(--ease-out-expo) hover:-translate-y-0.5">
          Ver todas as expedições <ArrowRight className="size-4" aria-hidden />
        </Link>
        <SurpriseButton className="inline-flex h-12 items-center gap-2 rounded-full border border-border px-6 font-medium hover:border-foreground/40" />
      </div>
    </div>
  );
}
