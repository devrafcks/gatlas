import type { Expedition, Freshness, ThemeSlug } from "./types";

const ASTRONOMY_ENGINE = {
  name: "Astronomy Engine",
  url: "https://github.com/cosinekitty/astronomy",
  license: "MIT",
  note: "Cálculo local no navegador.",
};

const OPEN_METEO_ARCHIVE = {
  name: "Open-Meteo Historical Weather API",
  url: "https://open-meteo.com/en/docs/historical-weather-api",
  license: "CC BY 4.0",
  note: "Reanálise ERA5 e ERA5-Land (ECMWF/Copernicus).",
};

const OPEN_METEO_GEOCODING = {
  name: "Open-Meteo Geocoding API",
  url: "https://open-meteo.com/en/docs/geocoding-api",
  license: "CC BY 4.0",
  note: "Dados de lugares do GeoNames.",
};

const NATURAL_EARTH = {
  name: "Natural Earth via world-atlas",
  url: "https://github.com/topojson/world-atlas",
  license: "Domínio público (Natural Earth) · ISC (world-atlas)",
  note: "Escala 1:110m; litorais simplificados.",
};

export const EXPEDITIONS: Expedition[] = [
  {
    id: 1,
    slug: "antes-de-mim",
    theme: "humanidade",
    title: "Antes de Mim",
    tagline: "O mundo no dia em que você nasceu.",
    summary:
      "Escolha qualquer data e veja o dia da semana, a fase da Lua, o clima registrado em uma cidade e o que aconteceu naquele dia ao longo da história.",
    quote: "Antes da sua história começar, o mundo já estava escrevendo a dele.",
    mascot: "filosofo",
    status: "disponivel",
    freshness: "arquivo",
    sources: [
      OPEN_METEO_ARCHIVE,
      {
        name: "Wikimedia Feed API · Neste dia",
        url: "https://api.wikimedia.org/wiki/Feed_API/Reference/On_this_day",
        license: "CC BY-SA 4.0",
        note: "Eventos da Wikipédia em português.",
      },
      ASTRONOMY_ENGINE,
    ],
    parameters: ["data", "cidade (opcional)"],
    related: ["enquanto-isso", "mesmo-ceu", "memoria-climatica"],
    keywords: ["aniversário", "nascimento", "data", "lua", "efemérides", "história"],
    pin: [-46.6, -23.5],
  },
  {
    id: 2,
    slug: "selvagem",
    theme: "natureza",
    title: "Selvagem",
    tagline: "A vida registrada perto de você.",
    summary:
      "Ocorrências de animais, plantas e fungos documentadas por museus, herbários e cientistas cidadãos em um raio ao redor de qualquer lugar.",
    quote: "Você pode estar cercado por espécies que nunca percebeu.",
    mascot: "naturalista",
    status: "disponivel",
    freshness: "diaria",
    sources: [
      {
        name: "GBIF Occurrence API",
        url: "https://techdocs.gbif.org/en/openapi/v1/occurrence",
        license: "CC0 / CC BY / CC BY-NC por conjunto de dados",
        note: "Cada registro mantém a licença e a instituição de origem.",
      },
      OPEN_METEO_GEOCODING,
    ],
    parameters: ["lugar", "raio", "grupo", "período", "com foto"],
    related: ["vestigio", "horizonte", "antipoda"],
    keywords: ["espécies", "biodiversidade", "animais", "plantas", "fungos", "gbif"],
    pin: [-60.0, -3.1],
  },
  {
    id: 3,
    slug: "vestigio",
    theme: "historia",
    title: "Vestígio",
    tagline: "O passado escondido nas ruas.",
    summary:
      "Fotografias georreferenciadas do Wikimedia Commons ao redor de um lugar, organizadas por década, com autoria e licença de cada imagem.",
    quote: "O lugar que você conhece já foi um lugar completamente diferente.",
    mascot: "historiador",
    status: "disponivel",
    freshness: "arquivo",
    sources: [
      {
        name: "Wikimedia Commons Action API",
        url: "https://www.mediawiki.org/wiki/API:Geosearch",
        license: "Licença individual por arquivo",
        note: "Geosearch no namespace File + imageinfo/extmetadata.",
      },
      OPEN_METEO_GEOCODING,
    ],
    parameters: ["lugar", "raio", "intervalo de anos"],
    related: ["fronteiras", "ontem", "antes-de-mim"],
    keywords: ["fotografia antiga", "cidade", "memória", "commons", "ruas"],
    pin: [12.5, 41.9],
  },
  {
    id: 4,
    slug: "frequencia",
    theme: "humanidade",
    title: "Frequência",
    tagline: "Escute o mundo em vez de apenas vê-lo.",
    summary:
      "Rádios de todos os países em um catálogo comunitário aberto. Escolha um país, um idioma ou deixe Gatlas sortear uma estação.",
    quote: "Em algum lugar do mundo, alguém está ouvindo isso agora.",
    mascot: "filosofo",
    status: "disponivel",
    freshness: "tempo-real",
    sources: [
      {
        name: "Radio Browser API",
        url: "https://api.radio-browser.info/",
        license: "Dados de domínio público · streams pertencem às emissoras",
        note: "Disponibilidade informada pela comunidade, não garantida.",
      },
    ],
    parameters: ["país", "idioma", "gênero", "nome"],
    related: ["xara", "enquanto-isso", "ultima-luz"],
    keywords: ["rádio", "música", "áudio", "estações", "idiomas"],
    pin: [2.35, 48.86],
  },
  {
    id: 5,
    slug: "ultima-luz",
    theme: "universo",
    title: "Última Luz",
    tagline: "Onde o dia começa e termina.",
    summary:
      "O terminador solar desenhado sobre o mapa no instante que você escolher, com nascer e pôr do Sol de qualquer cidade.",
    quote: "Enquanto você termina o dia, alguém vê o primeiro raio de Sol.",
    mascot: "astronomo",
    status: "disponivel",
    freshness: "calculo-local",
    sources: [ASTRONOMY_ENGINE, NATURAL_EARTH, OPEN_METEO_GEOCODING],
    parameters: ["data e hora", "cidades de comparação"],
    related: ["mesmo-ceu", "antipoda", "horizonte"],
    keywords: ["sol", "nascer do sol", "pôr do sol", "terminador", "dia e noite", "fuso"],
    pin: [-0.1, 51.5],
  },
  {
    id: 6,
    slug: "antipoda",
    theme: "planeta",
    title: "Antípoda",
    tagline: "O que existe exatamente do outro lado da Terra?",
    summary:
      "Escolha um ponto e veja onde você sairia se atravessasse o planeta em linha reta: terra ou oceano, país, hemisfério e distância.",
    quote: "Se você atravessasse o planeta em linha reta, onde sairia?",
    mascot: "explorador",
    status: "disponivel",
    freshness: "calculo-local",
    sources: [NATURAL_EARTH, OPEN_METEO_GEOCODING],
    parameters: ["lugar ou coordenadas"],
    related: ["ultima-luz", "horizonte", "pulso"],
    keywords: ["antípoda", "outro lado do mundo", "coordenadas", "globo", "oceano"],
    pin: [-58.4, -34.6],
  },
  {
    id: 7,
    slug: "pulso",
    theme: "planeta",
    title: "Pulso",
    tagline: "A Terra nunca está parada.",
    summary:
      "Terremotos registrados pelo USGS no último dia, semana ou mês, em mapa, linha do tempo reproduzível e tabela.",
    quote: "Sob nossos pés, a Terra escreve uma história que raramente vemos.",
    mascot: "explorador",
    status: "disponivel",
    freshness: "tempo-real",
    sources: [
      {
        name: "USGS Earthquake Hazards · GeoJSON Summary Feeds",
        url: "https://earthquake.usgs.gov/earthquakes/feed/v1.0/geojson.php",
        license: "Domínio público (governo dos EUA)",
        note: "Atualizado a cada minuto; eventos são revisados após a publicação.",
      },
      NATURAL_EARTH,
    ],
    parameters: ["período", "magnitude mínima"],
    related: ["antipoda", "memoria-climatica", "fronteiras"],
    keywords: ["terremoto", "sismo", "magnitude", "usgs", "placas tectônicas"],
    pin: [142.4, 38.3],
  },
  {
    id: 8,
    slug: "memoria-climatica",
    theme: "planeta",
    title: "Memória Climática",
    tagline: "Sua cidade está mudando?",
    summary:
      "Compare dois períodos de anos na mesma cidade: temperatura e chuva mês a mês, dias acima de um limiar e extremos da série.",
    quote: "O clima que você conheceu talvez não seja o mesmo de amanhã.",
    mascot: "explorador",
    status: "disponivel",
    freshness: "arquivo",
    sources: [OPEN_METEO_ARCHIVE, OPEN_METEO_GEOCODING],
    parameters: ["cidade", "período A", "período B", "limiar"],
    related: ["antes-de-mim", "enquanto-isso", "pulso"],
    keywords: ["clima", "temperatura", "chuva", "mudança climática", "reanálise"],
    pin: [-47.9, -15.8],
  },
  {
    id: 9,
    slug: "xara",
    theme: "humanidade",
    title: "Xará",
    tagline: "A geografia do seu nome.",
    summary:
      "Quantas pessoas registradas no Censo têm o seu nome, em que décadas ele ganhou força e em quais estados ele é mais comum.",
    quote: "Seu nome também tem uma história espalhada pelo mapa.",
    mascot: "filosofo",
    status: "disponivel",
    freshness: "arquivo",
    sources: [
      {
        name: "IBGE · API de Nomes v2",
        url: "https://servicodados.ibge.gov.br/api/docs/nomes?versao=2",
        license: "Dados públicos do IBGE",
        note: "Censo Demográfico 2010; nomes com menos de 20 ocorrências são suprimidos.",
      },
      {
        name: "IBGE · API de Malhas v3",
        url: "https://servicodados.ibge.gov.br/api/docs/malhas?versao=3",
        license: "Dados públicos do IBGE",
        note: "Malha das UFs em qualidade mínima, snapshot no repositório.",
      },
    ],
    parameters: ["nome", "nome para comparar"],
    related: ["enquanto-isso", "antes-de-mim", "frequencia"],
    keywords: ["nome", "censo", "ibge", "popularidade", "estados", "xará"],
    pin: [-38.5, -12.97],
  },
  {
    id: 10,
    slug: "fronteiras",
    theme: "historia",
    title: "Fronteiras",
    tagline: "O mundo que deixou de existir.",
    summary:
      "Volte a anos-chave entre 1945 e hoje e veja países que se uniram, se dividiram ou mudaram de nome, recompostos sobre o mapa atual.",
    quote: "O mapa que você conhece não foi sempre assim.",
    mascot: "historiador",
    status: "beta",
    freshness: "snapshot",
    sources: [
      NATURAL_EARTH,
      {
        name: "Recortes curados pelo Gatlas",
        url: "https://github.com/devrafcks/gatlas/blob/main/src/features/fronteiras/data.ts",
        license: "MIT",
        note: "Cada entidade histórica cita o artigo de referência usado.",
      },
    ],
    parameters: ["ano", "ano para comparar"],
    related: ["vestigio", "ontem", "enquanto-isso"],
    keywords: ["mapa histórico", "países", "urss", "iugoslávia", "fronteiras", "geopolítica"],
    pin: [37.6, 55.75],
  },
  {
    id: 11,
    slug: "mesmo-ceu",
    theme: "universo",
    title: "Mesmo Céu",
    tagline: "As estrelas de uma memória.",
    summary:
      "Reconstrua o céu de qualquer data e lugar: estrelas, constelações, Lua e planetas acima do horizonte, prontos para virar pôster.",
    quote: "O céu daquela noite ainda pode ser reconstruído.",
    mascot: "astronomo",
    status: "disponivel",
    freshness: "calculo-local",
    sources: [
      ASTRONOMY_ENGINE,
      {
        name: "d3-celestial · catálogo de estrelas e constelações",
        url: "https://github.com/ofrohn/d3-celestial",
        license: "BSD-3-Clause",
        note: "Estrelas até magnitude 5, derivadas do catálogo Hipparcos.",
      },
      OPEN_METEO_GEOCODING,
    ],
    parameters: ["data", "hora", "lugar"],
    related: ["ultima-luz", "antes-de-mim", "gatelite"],
    keywords: ["carta celeste", "estrelas", "constelações", "céu", "pôster", "planetas"],
    pin: [-17.9, 28.75],
  },
  {
    id: 12,
    slug: "horizonte",
    theme: "planeta",
    title: "Horizonte",
    tagline: "Até onde seus olhos conseguem alcançar?",
    summary:
      "A distância geométrica do horizonte para qualquer altura, a curvatura da Terra em escala e um perfil de relevo real ao longo de uma direção.",
    quote: "O horizonte não é uma linha fixa. Ele muda com você.",
    mascot: "explorador",
    status: "disponivel",
    freshness: "calculo-local",
    sources: [
      {
        name: "Open-Meteo Elevation API",
        url: "https://open-meteo.com/en/docs/elevation-api",
        license: "CC BY 4.0",
        note: "Copernicus DEM GLO-90, resolução de 90 m.",
      },
      OPEN_METEO_GEOCODING,
    ],
    parameters: ["altura", "lugar", "direção", "distância"],
    related: ["antipoda", "ultima-luz", "selvagem"],
    keywords: ["horizonte", "curvatura", "altitude", "relevo", "mirante", "linha de visada"],
    pin: [86.9, 27.99],
  },
  {
    id: 13,
    slug: "ontem",
    theme: "historia",
    title: "Ontem",
    tagline: "O jornal de outro século.",
    summary:
      "Edições de jornais digitalizados de vários países para uma data exata, com fac-símile, título, idioma e o acervo de origem de cada página.",
    quote: "Imagine abrir o jornal de uma manhã que ninguém mais pode reviver.",
    mascot: "historiador",
    status: "beta",
    freshness: "arquivo",
    sources: [
      {
        name: "Internet Archive · coleção Newspapers (Advanced Search API)",
        url: "https://archive.org/advancedsearch.php",
        license: "Direitos definidos por item no Internet Archive",
        note: "Substitui a Library of Congress, cuja API passou a exigir desafio de navegador. OCR pode conter erros.",
      },
    ],
    parameters: ["data", "idioma", "termo"],
    related: ["vestigio", "fronteiras", "antes-de-mim"],
    keywords: ["jornal antigo", "hemeroteca", "manchetes", "internet archive", "fac-símile"],
    pin: [-77.0, 38.89],
  },
  {
    id: 14,
    slug: "enquanto-isso",
    theme: "humanidade",
    title: "Enquanto Isso",
    tagline: "Quanto o mundo mudou durante sua vida?",
    summary:
      "Escolha um intervalo de anos e veja população, expectativa de vida, acesso à internet e marcos históricos que couberam nele.",
    quote: "Enquanto você vivia a sua história, o mundo vivia milhares de outras.",
    mascot: "filosofo",
    status: "disponivel",
    freshness: "arquivo",
    sources: [
      {
        name: "World Bank Indicators API v2",
        url: "https://datahelpdesk.worldbank.org/knowledgebase/articles/889392",
        license: "CC BY 4.0",
        note: "Indicadores anuais com atraso de publicação e revisões.",
      },
      {
        name: "Marcos curados pelo Gatlas",
        url: "https://github.com/devrafcks/gatlas/blob/main/src/features/enquanto-isso/milestones.ts",
        license: "MIT",
        note: "Cada marco aponta para um artigo de referência.",
      },
    ],
    parameters: ["ano inicial", "ano final", "país"],
    related: ["antes-de-mim", "memoria-climatica", "xara"],
    keywords: ["população", "indicadores", "linha do tempo", "banco mundial", "geração"],
    pin: [77.2, 28.6],
  },
  {
    id: 15,
    slug: "gatelite",
    theme: "universo",
    title: "Gatélite",
    tagline: "O observatório onde tudo começou.",
    summary:
      "Satélites calculados a partir de elementos orbitais públicos, imagens da Terra em duas datas e eventos naturais em curso.",
    quote: "Antes de cartografar o mundo inteiro, Gatlas começou observando o céu.",
    mascot: "astronomo",
    status: "disponivel",
    freshness: "diaria",
    sources: [
      {
        name: "TLE API (espelho público do CelesTrak)",
        url: "https://tle.ivanstanojevic.me/",
        license: "Uso público com atribuição",
        note: "Elementos orbitais do CelesTrak propagados com SGP4 (satellite.js); CelesTrak direto como alternativa.",
      },
      {
        name: "NASA GIBS · Worldview Snapshots",
        url: "https://nasa-gibs.github.io/gibs-api-docs/",
        license: "Domínio público (NASA)",
        note: "MODIS Terra Corrected Reflectance.",
      },
      {
        name: "NASA EONET v3",
        url: "https://eonet.gsfc.nasa.gov/docs/v3",
        license: "Domínio público (NASA)",
        note: "Eventos naturais catalogados a partir de várias fontes.",
      },
    ],
    parameters: ["grupo de satélites", "região", "datas", "categoria"],
    related: ["mesmo-ceu", "ultima-luz", "pulso"],
    keywords: ["satélites", "iss", "órbita", "nasa", "imagens de satélite", "eventos naturais"],
    pin: [-80.6, 28.5],
  },
];

export const EXPEDITION_BY_SLUG = Object.fromEntries(
  EXPEDITIONS.map((e) => [e.slug, e]),
) as Record<string, Expedition>;

export function getExpedition(theme: string, slug: string) {
  const exp = EXPEDITION_BY_SLUG[slug];
  return exp && exp.theme === theme ? exp : undefined;
}

export function expeditionsByTheme(theme: ThemeSlug) {
  return EXPEDITIONS.filter((e) => e.theme === theme);
}

export function expeditionHref(e: Pick<Expedition, "theme" | "slug">) {
  return `/atlas/${e.theme}/${e.slug}/`;
}

export function formatNumber(id: number) {
  return String(id).padStart(2, "0");
}

export const FEATURED = ["antipoda", "ultima-luz", "pulso"];

export const FRESHNESS_LABEL: Record<Freshness, string> = {
  "tempo-real": "Consulta em tempo real",
  diaria: "Dados atualizados diariamente",
  snapshot: "Recorte estático versionado",
  "calculo-local": "Cálculo local no navegador",
  arquivo: "Acervo histórico",
};
