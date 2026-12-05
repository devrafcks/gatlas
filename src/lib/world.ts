"use client";

import { useEffect, useState } from "react";
import { feature, mesh } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import type { Feature, FeatureCollection, Geometry, MultiLineString } from "geojson";

export interface CountryProps {
  name: string;
}

export interface WorldData {
  land: FeatureCollection<Geometry>;
  countries: FeatureCollection<Geometry, CountryProps>;
  borders: MultiLineString;
}

let pending: Promise<WorldData> | null = null;

export function loadWorld(): Promise<WorldData> {
  if (!pending) {
    pending = Promise.all([
      fetch("/data/world/land-110m.json").then((r) => r.json()),
      fetch("/data/world/countries-110m.json").then((r) => r.json()),
    ]).then(([landTopo, countriesTopo]: [Topology, Topology]) => {
      const land = feature(landTopo, landTopo.objects.land as GeometryCollection) as unknown as FeatureCollection<Geometry>;
      const cObj = countriesTopo.objects.countries as GeometryCollection<CountryProps>;
      const countries = feature(countriesTopo, cObj) as unknown as FeatureCollection<Geometry, CountryProps>;
      const borders = mesh(countriesTopo, cObj, (a, b) => a !== b) as MultiLineString;
      return { land, countries, borders };
    });
    pending.catch(() => {
      pending = null;
    });
  }
  return pending;
}

export function useWorld() {
  const [world, setWorld] = useState<WorldData | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let alive = true;
    loadWorld()
      .then((w) => alive && setWorld(w))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, []);
  return { world, error };
}

export type CountryFeature = Feature<Geometry, CountryProps> & { id?: string | number };
