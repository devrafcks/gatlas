import type { ComponentType } from "react";
import AntesDeMim from "./antes-de-mim/tool";
import Selvagem from "./selvagem/tool";
import Vestigio from "./vestigio/tool";
import Frequencia from "./frequencia/tool";
import UltimaLuz from "./ultima-luz/tool";
import Antipoda from "./antipoda/tool";
import Pulso from "./pulso/tool";
import MemoriaClimatica from "./memoria-climatica/tool";
import Xara from "./xara/tool";
import Fronteiras from "./fronteiras/tool";
import MesmoCeu from "./mesmo-ceu/tool";
import Horizonte from "./horizonte/tool";
import Ontem from "./ontem/tool";
import EnquantoIsso from "./enquanto-isso/tool";
import Gatelite from "./gatelite/tool";

/** One client component per expedition. RSC loads only the one rendered. */
export const TOOLS: Record<string, ComponentType> = {
  "antes-de-mim": AntesDeMim,
  selvagem: Selvagem,
  vestigio: Vestigio,
  frequencia: Frequencia,
  "ultima-luz": UltimaLuz,
  antipoda: Antipoda,
  pulso: Pulso,
  "memoria-climatica": MemoriaClimatica,
  xara: Xara,
  fronteiras: Fronteiras,
  "mesmo-ceu": MesmoCeu,
  horizonte: Horizonte,
  ontem: Ontem,
  "enquanto-isso": EnquantoIsso,
  gatelite: Gatelite,
};
