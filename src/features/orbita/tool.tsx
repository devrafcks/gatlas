"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Caveat } from "@/components/expedition/insight";
import { SatellitesSection } from "./satellites";
import { EarthSection, REGIONS, daysAgo, type Region } from "./earth";
import { EventsSection } from "./events";

export default function GateliteTool() {
  const [tab, setTab] = useState("satelites");
  const [region, setRegion] = useState<Region>(REGIONS[0]);
  const [dateB, setDateB] = useState(() => daysAgo(3));

  return (
    <div className="grid gap-4">
      <Tabs value={tab} onValueChange={(v) => setTab(String(v))}>
        <TabsList className="h-10 w-full max-w-xl">
          <TabsTrigger value="satelites">Satélites agora</TabsTrigger>
          <TabsTrigger value="terra">A Terra de cima</TabsTrigger>
          <TabsTrigger value="eventos">Eventos naturais</TabsTrigger>
        </TabsList>
        <TabsContent value="satelites" className="mt-4 grid gap-4">
          <SatellitesSection />
        </TabsContent>
        <TabsContent value="terra" className="mt-4">
          <EarthSection region={region} setRegion={setRegion} dateB={dateB} setDateB={setDateB} />
        </TabsContent>
        <TabsContent value="eventos" className="mt-4">
          <EventsSection
            onShowOnEarth={(r, d) => {
              setRegion(r);
              setDateB(d);
              setTab("terra");
            }}
          />
        </TabsContent>
      </Tabs>
      <Caveat>
        Posições calculadas no seu navegador a partir de elementos orbitais públicos, com precisão de alguns quilômetros que piora conforme
        os elementos envelhecem. Imagens e eventos vêm diretamente da NASA, sem intermediários.
      </Caveat>
    </div>
  );
}
