"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, BookMarked, ArrowUpRight, ArrowRight } from "lucide-react";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { GatlasMark } from "@/components/mascot/atlas-mascot";
import { THEMES } from "@/content/themes";
import { EXPEDITIONS, expeditionHref, formatNumber } from "@/content/expeditions";
import { THEME_STYLE } from "@/components/theme-styles";
import { SearchCommand } from "./search-command";
import { cn } from "@/lib/utils";

export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2 rounded-lg text-frame-foreground outline-offset-4", className)}
      aria-label="Gatlas, página inicial"
    >
      <GatlasMark dark className="size-8 shrink-0 transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-6" />
      <span className="font-display text-[1.6rem] leading-none font-extrabold tracking-[-0.03em] font-condensed">
        gatlas<span className="text-gold">.</span>
      </span>
    </Link>
  );
}

const frameIcon = "text-frame-foreground hover:bg-white/10 hover:text-frame-foreground aria-expanded:bg-white/10 aria-expanded:text-frame-foreground";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const activeTheme = THEMES.find((t) => pathname?.startsWith(`/atlas/${t.slug}`))?.slug;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-40 px-2 pt-2 sm:px-3.5 sm:pt-3">
      <div
        className={cn(
          "mx-auto flex h-14 max-w-[90rem] items-center gap-2 rounded-full px-3 transition-[background-color,box-shadow,backdrop-filter] duration-500 sm:px-4",
          scrolled ? "bg-frame/85 shadow-[0_10px_30px_-14px_rgb(0_0_0/0.6)] backdrop-blur-md" : "bg-transparent",
        )}
      >
        <Wordmark />

        <NavigationMenu className="ml-5 hidden lg:flex" aria-label="Domínios do atlas">
          <NavigationMenuList className="gap-0">
            {THEMES.map((t) => {
              const style = THEME_STYLE[t.slug];
              const items = EXPEDITIONS.filter((e) => e.theme === t.slug);
              return (
                <NavigationMenuItem key={t.slug}>
                  <NavigationMenuTrigger
                    className={cn(
                      "h-9 rounded-full bg-transparent px-3 text-[0.88rem] font-medium text-frame-foreground/80 hover:bg-white/10 hover:text-frame-foreground focus:bg-white/10 focus:text-frame-foreground data-popup-open:bg-white/15 data-popup-open:text-frame-foreground data-popup-open:hover:bg-white/15 data-open:bg-white/15 data-open:text-frame-foreground data-open:hover:bg-white/15 data-open:focus:bg-white/15",
                      activeTheme === t.slug && "text-frame-foreground underline decoration-gold decoration-2 underline-offset-[10px]",
                    )}
                  >
                    {t.name}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="p-0">
                    <div className="grid w-[min(46rem,92vw)] grid-cols-[16rem_1fr] gap-0">
                      <div className={cn("domain-sky flex flex-col justify-between gap-6 p-5", style.sky)}>
                        <div>
                          <style.icon className="size-6 text-white/85" aria-hidden />
                          <p className="mt-3 font-display text-2xl leading-[1.02] font-bold font-condensed">{t.question}</p>
                          <p className="mt-2 text-sm leading-relaxed text-white/80">{t.description}</p>
                        </div>
                        <NavigationMenuLink
                          render={<Link href={`/atlas/${t.slug}/`} />}
                          className="w-fit gap-1 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-ink hover:bg-white/90 focus:bg-white/90"
                        >
                          Abrir {t.name} <ArrowUpRight className="size-3.5" />
                        </NavigationMenuLink>
                      </div>
                      <ul className="grid content-start gap-0.5 p-2">
                        {items.map((e) => (
                          <li key={e.slug}>
                            <NavigationMenuLink
                              render={<Link href={expeditionHref(e)} />}
                              className="grid grid-cols-[2rem_1fr] items-start gap-x-2 rounded-xl p-3"
                            >
                              <span className="pt-0.5 font-mono text-xs text-muted-foreground tabular">{formatNumber(e.id)}</span>
                              <span>
                                <span className="block font-semibold text-foreground">{e.title}</span>
                                <span className="block text-[0.82rem] leading-snug text-muted-foreground">{e.tagline}</span>
                              </span>
                            </NavigationMenuLink>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </NavigationMenuContent>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto flex items-center gap-1.5">
          <div className="hidden md:block">
            <SearchCommand className="h-10 rounded-full bg-pill px-4 text-white hover:bg-pill hover:text-white" />
          </div>
          <div className="md:hidden">
            <SearchCommand compact className={cn("size-10", frameIcon)} />
          </div>
          <Button
            variant="ghost"
            size="icon"
            className={cn("size-10", frameIcon)}
            nativeButton={false}
            render={<Link href="/diario/" />}
            aria-label="Diário"
            title="Diário"
          >
            <BookMarked />
          </Button>
          <Link href="/explorar/" className="btn-sun ml-1 hidden h-10 gap-2.5 pr-1 pl-4 text-[0.9rem] whitespace-nowrap sm:inline-flex">
            Explorar o atlas
            <span className="btn-sun-dot size-8!">
              <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" className={cn("size-10 lg:hidden", frameIcon)} aria-label="Abrir menu" />}>
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(24rem,92vw)] overflow-y-auto bg-background p-0">
              <SheetHeader className="border-b border-border px-5 py-4">
                <SheetTitle className="font-display text-2xl font-bold font-condensed">Mapa do atlas</SheetTitle>
              </SheetHeader>
              <nav aria-label="Menu principal" className="px-3 pb-8">
                <Accordion defaultValue={activeTheme ? [activeTheme] : []}>
                  {THEMES.map((t) => {
                    const style = THEME_STYLE[t.slug];
                    return (
                      <AccordionItem key={t.slug} value={t.slug} className="border-border">
                        <AccordionTrigger className="px-2 py-3.5 text-base font-semibold hover:no-underline">
                          <span className="flex items-center gap-3">
                            <span className={cn("domain-sky grid size-8 place-items-center rounded-full", style.sky)}>
                              <style.icon className="size-4" aria-hidden />
                            </span>
                            {t.name}
                          </span>
                        </AccordionTrigger>
                        <AccordionContent className="pb-3">
                          <ul className="grid gap-0.5 pl-2">
                            <li>
                              <Link
                                href={`/atlas/${t.slug}/`}
                                onClick={() => setOpen(false)}
                                className="block rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
                              >
                                {t.question}
                              </Link>
                            </li>
                            {EXPEDITIONS.filter((e) => e.theme === t.slug).map((e) => (
                              <li key={e.slug}>
                                <Link
                                  href={expeditionHref(e)}
                                  onClick={() => setOpen(false)}
                                  className="flex items-baseline gap-3 rounded-xl px-3 py-2.5 hover:bg-muted"
                                >
                                  <span className="font-mono text-xs text-muted-foreground">{formatNumber(e.id)}</span>
                                  <span className="font-medium">{e.title}</span>
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </AccordionContent>
                      </AccordionItem>
                    );
                  })}
                </Accordion>
                <Link href="/explorar/" onClick={() => setOpen(false)} className="btn-sun mt-6 w-full justify-between">
                  Todas as expedições
                  <span className="btn-sun-dot">
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </Link>
                <ul className="mt-4 grid gap-1 border-t border-border pt-4 text-sm">
                  {[
                    ["/diario/", "Diário"],
                    ["/fontes/", "Fontes"],
                    ["/sobre/", "Sobre o projeto"],
                    ["/privacidade/", "Privacidade"],
                  ].map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 hover:bg-muted">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
