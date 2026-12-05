"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, BookMarked, ArrowUpRight } from "lucide-react";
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
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

export function Wordmark({ className, onPlate }: { className?: string; onPlate?: boolean }) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2 rounded-lg outline-offset-4", className)}
      aria-label="Gatlas, página inicial"
    >
      <GatlasMark className="size-8 shrink-0 transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-6" dark={onPlate} />
      <span className="font-display text-[1.45rem] leading-none font-semibold tracking-[-0.03em] font-condensed">
        gatlas<span className="text-gold">.</span>
      </span>
    </Link>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const activeTheme = THEMES.find((t) => pathname?.startsWith(`/atlas/${t.slug}`))?.slug;

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="mx-auto flex h-14 max-w-[88rem] items-center gap-2 rounded-2xl border border-border/80 bg-card/90 px-3 shadow-[0_1px_2px_rgb(41_59_51/0.05),0_8px_24px_-12px_rgb(41_59_51/0.18)] backdrop-blur-md supports-[backdrop-filter]:bg-card/80 sm:px-4">
        <Wordmark />

        <NavigationMenu className="ml-4 hidden lg:flex" aria-label="Domínios do atlas">
          <NavigationMenuList>
            {THEMES.map((t) => {
              const style = THEME_STYLE[t.slug];
              const items = EXPEDITIONS.filter((e) => e.theme === t.slug);
              return (
                <NavigationMenuItem key={t.slug}>
                  <NavigationMenuTrigger
                    className={cn(
                      "bg-transparent px-2.5 text-[0.9rem] xl:px-3",
                      activeTheme === t.slug && "text-foreground underline decoration-gold decoration-2 underline-offset-8",
                    )}
                  >
                    {t.name}
                  </NavigationMenuTrigger>
                  <NavigationMenuContent className="p-0">
                    <div className="grid w-[min(44rem,92vw)] grid-cols-[15rem_1fr] gap-0">
                      <div className={cn("flex flex-col justify-between gap-6 p-5", style.field)}>
                        <div>
                          <style.icon className={cn("size-6", style.text)} aria-hidden />
                          <p className="mt-3 font-display text-xl leading-tight font-medium text-foreground">{t.question}</p>
                          <p className="mt-2 text-sm leading-relaxed text-foreground/75">{t.description}</p>
                        </div>
                        <NavigationMenuLink
                          render={<Link href={`/atlas/${t.slug}/`} />}
                          className={cn("w-fit gap-1 px-0 text-sm font-medium underline-offset-4 hover:bg-transparent hover:underline", style.text)}
                        >
                          Abrir {t.name} <ArrowUpRight className="size-3.5" />
                        </NavigationMenuLink>
                      </div>
                      <ul className="grid content-start gap-0.5 p-2">
                        {items.map((e) => (
                          <li key={e.slug}>
                            <NavigationMenuLink
                              render={<Link href={expeditionHref(e)} />}
                              className="grid grid-cols-[2rem_1fr] items-start gap-x-2 rounded-lg p-3"
                            >
                              <span className="pt-0.5 font-mono text-xs text-muted-foreground tabular">{formatNumber(e.id)}</span>
                              <span>
                                <span className="block font-medium text-foreground">{e.title}</span>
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

        <div className="ml-auto flex items-center gap-1">
          <div className="hidden md:block">
            <SearchCommand />
          </div>
          <div className="md:hidden">
            <SearchCommand compact />
          </div>
          <Button
            variant="ghost"
            className="hidden gap-2 px-3 sm:inline-flex"
            nativeButton={false}
            render={<Link href="/diario/" />}
          >
            <BookMarked /> Diário
          </Button>
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={<Button variant="ghost" size="icon" className="lg:hidden" aria-label="Abrir menu" />}
            >
              <Menu />
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(24rem,92vw)] overflow-y-auto bg-background p-0">
              <SheetHeader className="border-b border-border px-5 py-4">
                <SheetTitle className="font-display text-xl">Mapa do atlas</SheetTitle>
              </SheetHeader>
              <nav aria-label="Menu principal" className="px-3 pb-8">
                <Accordion defaultValue={activeTheme ? [activeTheme] : []}>
                  {THEMES.map((t) => {
                    const style = THEME_STYLE[t.slug];
                    return (
                      <AccordionItem key={t.slug} value={t.slug} className="border-border">
                        <AccordionTrigger className="px-2 py-3.5 text-base hover:no-underline">
                          <span className="flex items-center gap-3">
                            <span className={cn("grid size-8 place-items-center rounded-lg", style.field)}>
                              <style.icon className={cn("size-4", style.text)} aria-hidden />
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
                                className="block rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-muted"
                              >
                                {t.question}
                              </Link>
                            </li>
                            {EXPEDITIONS.filter((e) => e.theme === t.slug).map((e) => (
                              <li key={e.slug}>
                                <Link
                                  href={expeditionHref(e)}
                                  onClick={() => setOpen(false)}
                                  className="flex items-baseline gap-3 rounded-lg px-3 py-2.5 hover:bg-muted"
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
                <ul className="mt-6 grid gap-1 border-t border-border pt-4 text-sm">
                  {[
                    ["/explorar/", "Todas as expedições"],
                    ["/diario/", "Diário"],
                    ["/fontes/", "Fontes"],
                    ["/sobre/", "Sobre o projeto"],
                    ["/privacidade/", "Privacidade"],
                  ].map(([href, label]) => (
                    <li key={href}>
                      <Link href={href} onClick={() => setOpen(false)} className="block rounded-lg px-3 py-2.5 hover:bg-muted">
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
