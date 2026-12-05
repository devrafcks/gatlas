/**
 * Curated world milestones, each pointing to a reference article. Kept short
 * and global on purpose: the expedition is about scale, not a full chronology.
 */
export type MilestoneTheme = "ciencia" | "espaco" | "tecnologia" | "politica" | "saude" | "ambiente" | "sociedade";

export interface Milestone {
  year: number;
  title: string;
  theme: MilestoneTheme;
  ref: string;
}

const W = (t: string) => `https://pt.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, "_"))}`;

export const THEME_LABEL: Record<MilestoneTheme, string> = {
  ciencia: "Ciência",
  espaco: "Espaço",
  tecnologia: "Tecnologia",
  politica: "Política",
  saude: "Saúde",
  ambiente: "Ambiente",
  sociedade: "Sociedade",
};

export const MILESTONES: Milestone[] = [
  { year: 1945, title: "Fundação da Organização das Nações Unidas", theme: "politica", ref: W("Organização das Nações Unidas") },
  { year: 1948, title: "Declaração Universal dos Direitos Humanos", theme: "politica", ref: W("Declaração Universal dos Direitos Humanos") },
  { year: 1953, title: "Descrita a estrutura em dupla hélice do DNA", theme: "ciencia", ref: W("Ácido desoxirribonucleico") },
  { year: 1955, title: "Vacina contra a poliomielite aprovada para uso", theme: "saude", ref: W("Vacina contra a poliomielite") },
  { year: 1957, title: "Sputnik 1, o primeiro satélite artificial", theme: "espaco", ref: W("Sputnik 1") },
  { year: 1961, title: "Yuri Gagarin, primeiro ser humano no espaço", theme: "espaco", ref: W("Vostok 1") },
  { year: 1969, title: "Apollo 11 pousa na Lua", theme: "espaco", ref: W("Apollo 11") },
  { year: 1969, title: "Primeira mensagem na ARPANET, a precursora da internet", theme: "tecnologia", ref: W("ARPANET") },
  { year: 1972, title: "Conferência de Estocolmo, primeira cúpula ambiental da ONU", theme: "ambiente", ref: W("Conferência de Estocolmo") },
  { year: 1977, title: "Lançamento das sondas Voyager", theme: "espaco", ref: W("Programa Voyager") },
  { year: 1980, title: "Erradicação da varíola declarada pela OMS", theme: "saude", ref: W("Varíola") },
  { year: 1981, title: "Lançamento do computador pessoal IBM PC", theme: "tecnologia", ref: W("IBM PC") },
  { year: 1987, title: "Protocolo de Montreal para proteger a camada de ozônio", theme: "ambiente", ref: W("Protocolo de Montreal") },
  { year: 1989, title: "Queda do Muro de Berlim", theme: "politica", ref: W("Queda do Muro de Berlim") },
  { year: 1990, title: "Telescópio Espacial Hubble entra em órbita", theme: "espaco", ref: W("Telescópio espacial Hubble") },
  { year: 1991, title: "A World Wide Web fica disponível ao público", theme: "tecnologia", ref: W("World Wide Web") },
  { year: 1991, title: "Fim da União Soviética", theme: "politica", ref: W("Dissolução da União Soviética") },
  { year: 1992, title: "Rio-92, a Cúpula da Terra", theme: "ambiente", ref: W("Rio-92") },
  { year: 1994, title: "Fim do apartheid com as primeiras eleições multirraciais na África do Sul", theme: "politica", ref: W("Apartheid") },
  { year: 1998, title: "Começa a montagem da Estação Espacial Internacional", theme: "espaco", ref: W("Estação Espacial Internacional") },
  { year: 2003, title: "Concluído o Projeto Genoma Humano", theme: "ciencia", ref: W("Projeto Genoma Humano") },
  { year: 2004, title: "Tsunami no Oceano Índico", theme: "ambiente", ref: W("Sismo e tsunami do Índico de 2004") },
  { year: 2007, title: "Lançamento do primeiro iPhone e a popularização do smartphone", theme: "tecnologia", ref: W("Smartphone") },
  { year: 2008, title: "Crise financeira global", theme: "politica", ref: W("Crise financeira de 2007–2008") },
  { year: 2012, title: "Detecção do bóson de Higgs no CERN", theme: "ciencia", ref: W("Bóson de Higgs") },
  { year: 2015, title: "Acordo de Paris sobre o clima", theme: "ambiente", ref: W("Acordo de Paris (2015)") },
  { year: 2015, title: "Primeira detecção direta de ondas gravitacionais", theme: "ciencia", ref: W("Onda gravitacional") },
  { year: 2019, title: "Primeira imagem de um buraco negro", theme: "ciencia", ref: W("Buraco negro") },
  { year: 2020, title: "Pandemia de COVID-19", theme: "saude", ref: W("Pandemia de COVID-19") },
  { year: 2021, title: "Lançamento do Telescópio Espacial James Webb", theme: "espaco", ref: W("Telescópio Espacial James Webb") },
  { year: 2022, title: "A população mundial chega a 8 bilhões", theme: "sociedade", ref: W("População mundial") },
  { year: 2023, title: "2023 registrado como o ano mais quente até então", theme: "ambiente", ref: W("Aquecimento global") },
];
