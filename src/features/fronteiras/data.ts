/**
 * Historical political entities recomposed from modern Natural Earth 1:110m
 * countries. Each entry lists the modern units it covers (ISO 3166 numeric,
 * or the Natural Earth name for units without a code), the years it applies
 * to (inclusive) and a reference article.
 *
 * This is a didactic approximation, not a historical GIS: internal borders
 * that no longer exist (the two Germanys, the two Yemens, the two Vietnams)
 * cannot be drawn from modern shapes and are flagged as such.
 */

export type EntityKind = "uniao" | "colonia" | "divisao" | "ocupacao" | "nome";

export interface HistoricalEntity {
  id: string;
  name: string;
  from: number;
  to: number;
  kind: EntityKind;
  /** ISO numeric codes, or Natural Earth names for units without one. */
  members: string[];
  note: string;
  ref: string;
  /** Colonial or administering power, when applicable. */
  power?: string;
}

export const FIRST_YEAR = 1945;

export const KEY_YEARS = [1945, 1950, 1960, 1970, 1980, 1990, 1992, 2000, 2011, new Date().getFullYear()];

const W = (title: string) => `https://pt.wikipedia.org/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;
const AFRICA = W("Descolonização da África");
const ASIA = W("Descolonização da Ásia");
const DECOL = W("Descolonização");

export const KIND_LABEL: Record<EntityKind, string> = {
  uniao: "União que deixou de existir",
  colonia: "Colônia ou território dependente",
  divisao: "País dividido (fronteira interna não desenhável)",
  ocupacao: "Ocupação ou anexação",
  nome: "Nome que mudou",
};

/** Ordered by priority: federations and unions first, single territories after. */
export const ENTITIES: HistoricalEntity[] = [
  // Unions and federations
  {
    id: "urss",
    name: "União Soviética",
    from: 1945,
    to: 1991,
    kind: "uniao",
    members: ["643", "804", "112", "498", "233", "428", "440", "268", "051", "031", "398", "860", "795", "417", "762"],
    note: "Quinze repúblicas que se tornaram países independentes em 1991.",
    ref: W("União Soviética"),
  },
  {
    id: "iugoslavia",
    name: "Iugoslávia",
    from: 1945,
    to: 1991,
    kind: "uniao",
    members: ["705", "191", "070", "688", "499", "807", "Kosovo"],
    note: "República Socialista Federativa da Iugoslávia, dissolvida entre 1991 e 1992.",
    ref: W("Iugoslávia"),
  },
  {
    id: "rf-iugoslavia",
    name: "República Federal da Iugoslávia",
    from: 1992,
    to: 2002,
    kind: "uniao",
    members: ["688", "499", "Kosovo"],
    note: "Sérvia e Montenegro mantiveram o nome Iugoslávia até 2003.",
    ref: W("República Federal da Iugoslávia"),
  },
  {
    id: "servia-montenegro",
    name: "Sérvia e Montenegro",
    from: 2003,
    to: 2005,
    kind: "uniao",
    members: ["688", "499", "Kosovo"],
    note: "União de Estados dissolvida em 2006 com a independência de Montenegro.",
    ref: W("Sérvia e Montenegro"),
  },
  {
    id: "servia-kosovo",
    name: "Sérvia (com Kosovo)",
    from: 2006,
    to: 2007,
    kind: "uniao",
    members: ["688", "Kosovo"],
    note: "Kosovo declarou independência em 2008; o reconhecimento ainda não é universal.",
    ref: W("Kosovo"),
  },
  {
    id: "tchecoslovaquia",
    name: "Tchecoslováquia",
    from: 1945,
    to: 1992,
    kind: "uniao",
    members: ["203", "703"],
    note: "Separada pacificamente em Tchéquia e Eslováquia em 1º de janeiro de 1993.",
    ref: W("Tchecoslováquia"),
  },
  {
    id: "india-britanica",
    name: "Índia Britânica",
    from: 1945,
    to: 1946,
    kind: "colonia",
    power: "Reino Unido",
    members: ["356", "586", "050"],
    note: "A partição de 1947 criou a Índia e o Paquistão.",
    ref: W("Índia Britânica"),
  },
  {
    id: "paquistao-unido",
    name: "Paquistão (Ocidental e Oriental)",
    from: 1947,
    to: 1970,
    kind: "uniao",
    members: ["586", "050"],
    note: "O Paquistão Oriental tornou-se Bangladesh em 1971.",
    ref: W("Paquistão Oriental"),
  },
  {
    id: "indochina",
    name: "Indochina Francesa",
    from: 1945,
    to: 1953,
    kind: "colonia",
    power: "França",
    members: ["704", "418", "116"],
    note: "Laos e Camboja em 1953; Vietnã após Dien Bien Phu, em 1954.",
    ref: W("Indochina Francesa"),
  },
  {
    id: "aof",
    name: "África Ocidental Francesa",
    from: 1945,
    to: 1959,
    kind: "colonia",
    power: "França",
    members: ["686", "466", "478", "384", "854", "562", "204"],
    note: "Federação dissolvida em 1958; os territórios seguiram franceses até as independências de 1960. A Guiné saiu em 1958.",
    ref: W("África Ocidental Francesa"),
  },
  {
    id: "aef",
    name: "África Equatorial Francesa",
    from: 1945,
    to: 1959,
    kind: "colonia",
    power: "França",
    members: ["266", "178", "140", "148"],
    note: "Gabão, Congo, República Centro-Africana e Chade, independentes em 1960.",
    ref: W("África Equatorial Francesa"),
  },
  {
    id: "rodesia-niassalandia",
    name: "Federação da Rodésia e Niassalândia",
    from: 1953,
    to: 1963,
    kind: "colonia",
    power: "Reino Unido",
    members: ["894", "716", "454"],
    note: "Hoje Zâmbia, Zimbábue e Malawi.",
    ref: W("Federação da Rodésia e Niassalândia"),
  },
  {
    id: "ruanda-urundi",
    name: "Ruanda-Urundi",
    from: 1945,
    to: 1961,
    kind: "colonia",
    power: "Bélgica",
    members: ["646", "108"],
    note: "Território sob tutela belga; Ruanda e Burundi independentes em 1962.",
    ref: W("Ruanda-Urundi"),
  },
  {
    id: "sudao-unido",
    name: "Sudão",
    from: 1956,
    to: 2010,
    kind: "uniao",
    members: ["729", "728"],
    note: "O Sudão do Sul se separou em 2011 após referendo.",
    ref: W("Sudão do Sul"),
  },
  {
    id: "sudao-anglo-egipcio",
    name: "Sudão Anglo-Egípcio",
    from: 1945,
    to: 1955,
    kind: "colonia",
    power: "Reino Unido e Egito",
    members: ["729", "728"],
    note: "Independente em 1956.",
    ref: W("Sudão Anglo-Egípcio"),
  },
  {
    id: "etiopia-eritreia",
    name: "Etiópia (com a Eritreia)",
    from: 1952,
    to: 1992,
    kind: "uniao",
    members: ["231", "232"],
    note: "Federada em 1952 e anexada em 1962; a Eritreia tornou-se independente em 1993.",
    ref: W("Eritreia"),
  },
  {
    id: "somalia",
    name: "Somália",
    from: 1960,
    to: 1990,
    kind: "uniao",
    members: ["706", "Somaliland"],
    note: "União das Somalilândias italiana e britânica. A Somalilândia declarou independência em 1991, sem reconhecimento internacional.",
    ref: W("Somalilândia"),
  },
  {
    id: "tanganica-zanzibar",
    name: "Tanganica",
    from: 1945,
    to: 1960,
    kind: "colonia",
    power: "Reino Unido",
    members: ["834"],
    note: "Independente em 1961; uniu-se a Zanzibar em 1964 para formar a Tanzânia.",
    ref: W("Tanganica"),
  },

  {
    id: "mandato-palestina",
    name: "Palestina sob mandato britânico",
    from: 1945,
    to: 1947,
    kind: "colonia",
    power: "Reino Unido (mandato)",
    members: ["376", "275"],
    note: "O mandato terminou em 1948, com a criação de Israel e a guerra que se seguiu.",
    ref: W("Mandato Britânico da Palestina"),
  },

  // Divided countries whose internal line can't be drawn from modern shapes
  {
    id: "alemanha-ocupada",
    name: "Alemanha ocupada pelos Aliados",
    from: 1945,
    to: 1948,
    kind: "ocupacao",
    members: ["276"],
    note: "Quatro zonas de ocupação: EUA, Reino Unido, França e URSS.",
    ref: W("Ocupação aliada da Alemanha"),
  },
  {
    id: "alemanhas",
    name: "Alemanha Ocidental e Oriental",
    from: 1949,
    to: 1990,
    kind: "divisao",
    members: ["276"],
    note: "RFA e RDA, reunificadas em 3 de outubro de 1990.",
    ref: W("Reunificação da Alemanha"),
  },
  {
    id: "vietnas",
    name: "Vietnã do Norte e do Sul",
    from: 1954,
    to: 1975,
    kind: "divisao",
    members: ["704"],
    note: "Divididos no paralelo 17 até a reunificação de 1976.",
    ref: W("Reunificação do Vietnã"),
  },
  {
    id: "iemens",
    name: "Iêmen do Norte e do Sul",
    from: 1967,
    to: 1989,
    kind: "divisao",
    members: ["887"],
    note: "Unificados em 22 de maio de 1990.",
    ref: W("Unificação do Iêmen"),
  },
  {
    id: "aden",
    name: "Áden e protetorados (Iêmen do Sul)",
    from: 1945,
    to: 1966,
    kind: "colonia",
    power: "Reino Unido",
    members: ["887"],
    note: "O norte já era independente; o sul, colônia britânica até 1967.",
    ref: W("Colônia de Áden"),
  },

  // Occupations and administered territories
  {
    id: "timor-indonesia",
    name: "Timor-Leste ocupado pela Indonésia",
    from: 1976,
    to: 2001,
    kind: "ocupacao",
    members: ["626"],
    note: "Independência restaurada em 2002, após referendo em 1999.",
    ref: W("Ocupação indonésia de Timor-Leste"),
  },
  {
    id: "sudoeste-africano",
    name: "Sudoeste Africano",
    from: 1945,
    to: 1989,
    kind: "ocupacao",
    power: "África do Sul",
    members: ["516"],
    note: "Administrado pela África do Sul; independente como Namíbia em 1990.",
    ref: W("Sudoeste Africano"),
  },
  {
    id: "saara-espanhol",
    name: "Saara Espanhol",
    from: 1945,
    to: 1975,
    kind: "colonia",
    power: "Espanha",
    members: ["732"],
    note: "Desde 1976 o território é disputado entre Marrocos e a Frente Polisário.",
    ref: W("Saara Espanhol"),
  },

  // Renamed countries
  { id: "zaire", name: "Zaire", from: 1971, to: 1996, kind: "nome", members: ["180"], note: "Voltou a se chamar República Democrática do Congo em 1997.", ref: W("Zaire") },
  { id: "ceilao", name: "Ceilão", from: 1948, to: 1971, kind: "nome", members: ["144"], note: "Passou a se chamar Sri Lanka em 1972.", ref: W("Sri Lanka") },
  { id: "birmania", name: "Birmânia", from: 1948, to: 1988, kind: "nome", members: ["104"], note: "Renomeada Mianmar em 1989.", ref: W("Myanmar") },
  { id: "daome", name: "Daomé", from: 1960, to: 1974, kind: "nome", members: ["204"], note: "Renomeado Benim em 1975.", ref: W("Benim") },
  { id: "alto-volta", name: "Alto Volta", from: 1960, to: 1983, kind: "nome", members: ["854"], note: "Renomeado Burkina Faso em 1984.", ref: W("Burkina Faso") },
  { id: "rodesia", name: "Rodésia", from: 1965, to: 1979, kind: "nome", members: ["716"], note: "Independência unilateral não reconhecida em 1965; Zimbábue em 1980.", ref: W("Rodésia") },
  { id: "suazilandia", name: "Suazilândia", from: 1968, to: 2017, kind: "nome", members: ["748"], note: "Renomeada Essuatíni em 2018.", ref: W("Essuatíni") },
  { id: "macedonia", name: "Macedônia", from: 1992, to: 2018, kind: "nome", members: ["807"], note: "Passou a se chamar Macedônia do Norte em 2019.", ref: W("Macedônia do Norte") },
  { id: "kampuchea", name: "Kampuchea Democrático", from: 1975, to: 1978, kind: "nome", members: ["116"], note: "Nome oficial do Camboja sob o Khmer Vermelho.", ref: W("Kampuchea Democrático") },
  { id: "congo-leopoldville", name: "Congo-Léopoldville", from: 1960, to: 1970, kind: "nome", members: ["180"], note: "Primeiros anos da independência, antes do Zaire.", ref: W("República Democrática do Congo") },
];

/** Territories that became independent after 1945, with the former name and power. */
const COLONIES: [string, string, number, string, string, string][] = [
  // [code, colonial name, independence year, power, modern name, reference]
  ["608", "Filipinas", 1946, "Estados Unidos", "Filipinas", ASIA],
  ["400", "Transjordânia", 1946, "Reino Unido (mandato)", "Jordânia", ASIA],
  ["760", "Síria", 1946, "França (mandato)", "Síria", ASIA],
  ["104", "Birmânia Britânica", 1948, "Reino Unido", "Myanmar", ASIA],
  ["144", "Ceilão Britânico", 1948, "Reino Unido", "Sri Lanka", ASIA],
  ["360", "Índias Orientais Neerlandesas", 1949, "Países Baixos", "Indonésia", ASIA],
  ["434", "Líbia sob administração aliada", 1951, "Reino Unido e França", "Líbia", AFRICA],
  ["504", "Marrocos", 1956, "França e Espanha", "Marrocos", AFRICA],
  ["788", "Tunísia", 1956, "França", "Tunísia", AFRICA],
  ["324", "Guiné Francesa", 1958, "França", "Guiné", AFRICA],
  ["288", "Costa do Ouro", 1957, "Reino Unido", "Gana", AFRICA],
  ["458", "Malásia Britânica", 1957, "Reino Unido", "Malásia", ASIA],
  ["120", "Camarões", 1960, "França e Reino Unido", "Camarões", AFRICA],
  ["768", "Togo", 1960, "França", "Togo", AFRICA],
  ["450", "Madagascar", 1960, "França", "Madagascar", AFRICA],
  ["180", "Congo Belga", 1960, "Bélgica", "RD Congo", AFRICA],
  ["706", "Somalilândia Italiana", 1960, "Itália (tutela)", "Somália", AFRICA],
  ["Somaliland", "Somalilândia Britânica", 1960, "Reino Unido", "Somalilândia", AFRICA],
  ["566", "Nigéria", 1960, "Reino Unido", "Nigéria", AFRICA],
  ["196", "Chipre", 1960, "Reino Unido", "Chipre", DECOL],
  ["N. Cyprus", "Chipre", 1960, "Reino Unido", "Chipre do Norte", DECOL],
  ["694", "Serra Leoa", 1961, "Reino Unido", "Serra Leoa", AFRICA],
  ["414", "Kuwait", 1961, "Reino Unido (protetorado)", "Kuwait", ASIA],
  ["012", "Argélia Francesa", 1962, "França", "Argélia", AFRICA],
  ["800", "Uganda", 1962, "Reino Unido", "Uganda", AFRICA],
  ["388", "Jamaica", 1962, "Reino Unido", "Jamaica", DECOL],
  ["780", "Trinidad e Tobago", 1962, "Reino Unido", "Trinidad e Tobago", DECOL],
  ["404", "Quênia", 1963, "Reino Unido", "Quênia", AFRICA],
  ["454", "Niassalândia", 1964, "Reino Unido", "Malawi", AFRICA],
  ["894", "Rodésia do Norte", 1964, "Reino Unido", "Zâmbia", AFRICA],
  ["270", "Gâmbia", 1965, "Reino Unido", "Gâmbia", AFRICA],
  ["328", "Guiana Britânica", 1966, "Reino Unido", "Guiana", DECOL],
  ["072", "Bechuanalândia", 1966, "Reino Unido", "Botsuana", AFRICA],
  ["426", "Basutolândia", 1966, "Reino Unido", "Lesoto", AFRICA],
  ["226", "Guiné Espanhola", 1968, "Espanha", "Guiné Equatorial", AFRICA],
  ["748", "Suazilândia", 1968, "Reino Unido", "Essuatíni", AFRICA],
  ["242", "Fiji", 1970, "Reino Unido", "Fiji", DECOL],
  ["634", "Catar", 1971, "Reino Unido (protetorado)", "Catar", ASIA],
  ["784", "Estados da Trégua", 1971, "Reino Unido (protetorado)", "Emirados Árabes Unidos", ASIA],
  ["044", "Bahamas", 1973, "Reino Unido", "Bahamas", DECOL],
  ["624", "Guiné Portuguesa", 1974, "Portugal", "Guiné-Bissau", AFRICA],
  ["508", "Moçambique", 1975, "Portugal", "Moçambique", AFRICA],
  ["024", "Angola", 1975, "Portugal", "Angola", AFRICA],
  ["626", "Timor Português", 1975, "Portugal", "Timor-Leste", ASIA],
  ["598", "Papua e Nova Guiné", 1975, "Austrália", "Papua-Nova Guiné", DECOL],
  ["740", "Guiana Neerlandesa", 1975, "Países Baixos", "Suriname", DECOL],
  ["262", "Somalilândia Francesa", 1977, "França", "Djibuti", AFRICA],
  ["090", "Ilhas Salomão", 1978, "Reino Unido", "Ilhas Salomão", DECOL],
  ["548", "Novas Hébridas", 1980, "França e Reino Unido", "Vanuatu", DECOL],
  ["716", "Rodésia do Sul", 1965, "Reino Unido", "Zimbábue", AFRICA],
  ["084", "Honduras Britânica", 1981, "Reino Unido", "Belize", DECOL],
  ["096", "Brunei", 1984, "Reino Unido (protetorado)", "Brunei", ASIA],
  ["232", "Eritreia sob administração britânica", 1952, "Reino Unido", "Eritreia", AFRICA],
];

for (const [code, name, year, power, modern, ref] of COLONIES) {
  ENTITIES.push({
    id: `col-${code}`,
    name,
    from: FIRST_YEAR,
    to: year - 1,
    kind: "colonia",
    power,
    members: [code],
    note: `Sob ${power} até ${year - 1}. Hoje: ${modern}.`,
    ref,
  });
}

/** Maps each modern unit to the entity active in that year (first match wins). */
export function entitiesForYear(year: number) {
  const byUnit = new Map<string, HistoricalEntity>();
  const active: HistoricalEntity[] = [];
  for (const e of ENTITIES) {
    if (year < e.from || year > e.to) continue;
    let used = false;
    for (const m of e.members) {
      if (byUnit.has(m)) continue;
      byUnit.set(m, e);
      used = true;
    }
    if (used) active.push(e);
  }
  return { byUnit, active };
}
