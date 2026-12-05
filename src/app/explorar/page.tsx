import type { Metadata } from "next";
import { PageIntro } from "@/components/layout/page-intro";
import { ExpeditionCatalog } from "@/components/catalog/expedition-catalog";
import { JsonLd } from "@/components/json-ld";
import { EXPEDITIONS, expeditionHref } from "@/content/expeditions";
import { absoluteUrl, socialMeta } from "@/lib/site";

export const metadata: Metadata = {
  title: "Explorar o atlas: 15 expedições por dados abertos",
  description:
    "Todas as expedições do Gatlas em um só lugar: céu, planeta, natureza, história e humanidade. Filtre por domínio, tipo de dado ou o que você ainda não visitou.",
  alternates: { canonical: "/explorar/" },
  ...socialMeta({ title: "Explorar o atlas · Gatlas", description: "Todas as expedições do Gatlas em um só lugar.", path: "/explorar/" }),
};

export default function ExplorarPage() {
  return (
    <div className="px-3 sm:px-5">
      <PageIntro
        title="Escolha por onde começar."
        lead="Cada expedição é uma pergunta com resposta em dados públicos. Algumas consultam o mundo agora mesmo; outras calculam tudo no seu navegador."
        mascot="cartografo"
      />
      <ExpeditionCatalog />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "Explorar o atlas · Gatlas",
          url: absoluteUrl("/explorar/"),
          inLanguage: "pt-BR",
          hasPart: EXPEDITIONS.map((e) => ({ "@type": "WebApplication", name: e.title, url: absoluteUrl(expeditionHref(e)) })),
        }}
      />
    </div>
  );
}
