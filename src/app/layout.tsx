import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Archivo, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ScrollReset } from "@/components/layout/scroll-reset";
import { JsonLd } from "@/components/json-ld";
import { SITE, absoluteUrl } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  // Portuguese needs only the latin subset (á, ç, ã, õ...); latin-ext was a second ~85 KB preload.
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  // Only measurements use it, below the fold: load on demand, not as a preload.
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: SITE.title,
    template: "%s · Gatlas",
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author, url: "https://github.com/devrafcks" }],
  creator: SITE.author,
  keywords: [
    "atlas interativo",
    "dados abertos",
    "curiosidades com fontes",
    "mapa",
    "astronomia",
    "terremotos",
    "clima histórico",
    "nomes ibge",
    "biodiversidade",
    "satélites em tempo real",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    url: SITE.url,
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: SITE.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.title,
    description: SITE.description,
    images: ["/og/default.png"],
  },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  category: "education",
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#08122f",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${archivo.variable} ${geistMono.variable} antialiased`}
    >
      <body>
        {/* The SeeB accessibility widget filters #seeb-content-wrapper. Rendering it here stops the widget from creating its own and moving React-owned nodes, which crashes navigation. */}
        <div id="seeb-content-wrapper" className="flex min-h-dvh flex-col">
          <a
            href="#conteudo"
            className="sr-only z-50 rounded-lg bg-primary px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Pular para o conteúdo
          </a>
          <Providers>
            <ScrollReset />
            <SiteHeader />
            <main id="conteudo" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </Providers>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE.name,
              alternateName: SITE.wordmark,
              url: SITE.url,
              description: SITE.description,
              inLanguage: "pt-BR",
              publisher: {
                "@type": "Organization",
                name: SITE.name,
                url: SITE.url,
                logo: absoluteUrl("/brand/gatlas-mark.png"),
                sameAs: [SITE.repo],
                parentOrganization: { "@type": "Organization", name: SITE.lab },
              },
            }}
          />
        </div>
        {/* SeeB: default the button to bottom-right (clear of the hero CTA) unless the visitor already chose a place, then load it. */}
        <Script id="seeb-widget" strategy="afterInteractive">
          {`try{if(!localStorage.getItem("seeb.settings"))localStorage.setItem("seeb.settings",JSON.stringify({widgetPositionPreset:"bottom-right"}))}catch(e){}var s=document.createElement("script");s.src="https://seeb-widget.pages.dev/widget.js";s.defer=true;document.body.appendChild(s);`}
        </Script>
      </body>
    </html>
  );
}
