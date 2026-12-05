import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { DiaryView } from "@/components/diary/diary-view";
import { socialMeta } from "@/lib/site";

export const metadata: Metadata = {
  title: "Diário de expedições",
  description: "Expedições visitadas, favoritas e descobertas salvas, guardadas apenas no seu navegador. Exporte e importe quando quiser.",
  alternates: { canonical: "/diario/" },
  robots: { index: false, follow: true },
  ...socialMeta({ title: "Diário de expedições · Gatlas", description: "Suas descobertas, guardadas no seu navegador.", path: "/diario/" }),
};

export default function DiarioPage() {
  return (
    <div className="px-3 sm:px-5">
      <PageIntro
        title="Seu diário de expedições."
        lead="Tudo o que você visitou, favoritou e salvou fica aqui, neste navegador. Nenhuma conta, nenhum servidor."
        mascot="cartografo"
      />
      <DiaryView />
    </div>
  );
}
