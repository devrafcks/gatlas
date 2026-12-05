/**
 * "A descoberta de hoje": one curated fact per day, the same for everyone.
 * The day picks the fact (see discoveryFor), so there is no database, cron
 * job or model behind it. Every fact names a source that states it and points
 * to the expedition where the visitor can see it for themselves.
 *
 * Interleaved by domain so consecutive days change subject. Add new facts at
 * the end: the rotation index is the day count modulo the list length, so a
 * longer list reshuffles which fact lands on which day, never their wording.
 */

export interface DailyDiscovery {
  id: string;
  /** Short headline, set in the condensed display face. */
  title: string;
  /** One or two sentences that make the headline make sense. */
  detail: string;
  source: { name: string; url: string };
  /** Expedition slug where the fact can be explored. */
  expedition: string;
  /** Call to action into that expedition. */
  cta: string;
}

export const DISCOVERIES: DailyDiscovery[] = [
  {
    id: "lua-se-afasta",
    title: "A Lua se afasta da Terra 3,8 cm por ano.",
    detail:
      "Espelhos deixados na superfície lunar pelas missões Apollo devolvem pulsos de laser disparados da Terra, e o tempo de ida e volta mede a distância com precisão de milímetros.",
    source: { name: "Wikipedia · Lunar Laser Ranging", url: "https://en.wikipedia.org/wiki/Lunar_Laser_Ranging_experiments" },
    expedition: "mesmo-ceu",
    cta: "Ver a Lua no céu de uma data",
  },
  {
    id: "valdivia-1960",
    title: "O maior terremoto já medido teve magnitude 9,5.",
    detail: "Foi em Valdivia, no Chile, em 22 de maio de 1960. O tremor gerou um tsunami que atravessou o Pacífico até o Havaí e o Japão.",
    source: { name: "Wikipedia · Sismo de Valdivia de 1960", url: "https://pt.wikipedia.org/wiki/Sismo_de_Valdivia_de_1960" },
    expedition: "pulso",
    cta: "Ver os terremotos de agora",
  },
  {
    id: "biodiversidade-brasil",
    title: "O Brasil tem a maior biodiversidade do planeta.",
    detail: "São mais de 128 mil espécies animais e 46 mil espécies vegetais conhecidas, e boa parte dos registros de onde elas foram vistas é aberta.",
    source: { name: "Wikipedia · Biodiversidade do Brasil", url: "https://pt.wikipedia.org/wiki/Biodiversidade_do_Brasil" },
    expedition: "selvagem",
    cta: "Ver a vida registrada perto de você",
  },
  {
    id: "gazeta-1808",
    title: "O primeiro jornal impresso no Brasil saiu em 10 de setembro de 1808.",
    detail: "Era a Gazeta do Rio de Janeiro, publicada pela Impressão Régia logo depois da chegada da corte portuguesa.",
    source: { name: "Wikipedia · Gazeta do Rio de Janeiro", url: "https://pt.wikipedia.org/wiki/Gazeta_do_Rio_de_Janeiro" },
    expedition: "ontem",
    cta: "Abrir um jornal de outro século",
  },
  {
    id: "maria",
    title: "O Censo 2010 contou 11.734.129 Marias.",
    detail: "Maria é o nome mais comum do Brasil, com mais que o dobro do segundo colocado, José.",
    source: { name: "IBGE · Nomes no Brasil (Censo 2010)", url: "https://censo2010.ibge.gov.br/nomes/" },
    expedition: "xara",
    cta: "Ver a geografia do seu nome",
  },
  {
    id: "iss-16-voltas",
    title: "A Estação Espacial dá 16 voltas na Terra por dia.",
    detail: "Quem está a bordo atravessa 16 nasceres e 16 pores do Sol a cada 24 horas, a cerca de 400 km de altitude.",
    source: { name: "NASA · Space Station Facts and Figures", url: "https://www.nasa.gov/international-space-station/space-station-facts-and-figures/" },
    expedition: "orbita",
    cta: "Ver onde a estação está agora",
  },
  {
    id: "pico-da-neblina",
    title: "O ponto mais alto do Brasil tem 2.995 metros.",
    detail: "É o Pico da Neblina, na fronteira do Amazonas com a Venezuela, quase sempre coberto por nuvens.",
    source: { name: "Wikipedia · Pico da Neblina", url: "https://pt.wikipedia.org/wiki/Pico_da_Neblina" },
    expedition: "horizonte",
    cta: "Calcular até onde a vista alcança",
  },
  {
    id: "capitais",
    title: "Salvador foi capital do Brasil por mais de dois séculos.",
    detail: "De 1549 a 1763, com breves interrupções. Depois vieram o Rio de Janeiro, até 1960, e Brasília.",
    source: { name: "Wikipedia · Capitais do Brasil", url: "https://pt.wikipedia.org/wiki/Capitais_do_Brasil" },
    expedition: "fronteiras",
    cta: "Ver o mapa de mundos que deixaram de existir",
  },
  {
    id: "oito-bilhoes",
    title: "Em 15 de novembro de 2022, a humanidade chegou a 8 bilhões.",
    detail: "Foi a data escolhida pela ONU para marcar o oitavo bilhão, 11 anos depois do sétimo, em outubro de 2011.",
    source: { name: "ONU · Day of Eight Billion", url: "https://www.un.org/en/dayof8billion" },
    expedition: "enquanto-isso",
    cta: "Ver quanto o mundo mudou na sua vida",
  },
  {
    id: "sirius",
    title: "A luz de Sírius que você vê hoje saiu de lá há quase nove anos.",
    detail: "A estrela mais brilhante do céu noturno está a 8,6 anos-luz. Olhar para ela é olhar para o passado.",
    source: { name: "Wikipedia · Sirius", url: "https://pt.wikipedia.org/wiki/Sirius" },
    expedition: "mesmo-ceu",
    cta: "Reconstruir o céu de uma memória",
  },
  {
    id: "meio-milhao-de-tremores",
    title: "A Terra treme cerca de 500 mil vezes por ano.",
    detail: "É o número de terremotos detectáveis pelos instrumentos. Uns 100 mil podem ser sentidos por alguém; a grande maioria passa despercebida.",
    source: { name: "Wikipedia · Earthquake", url: "https://en.wikipedia.org/wiki/Earthquake" },
    expedition: "pulso",
    cta: "Ver o pulso da Terra agora",
  },
  {
    id: "gbif",
    title: "Há quase 4 bilhões de registros abertos de onde a vida foi vista.",
    detail: "O GBIF reúne observações de museus, pesquisadores e cientistas cidadãos do mundo todo, cada uma com lugar, data e espécie.",
    source: { name: "GBIF · Global Biodiversity Information Facility", url: "https://www.gbif.org/" },
    expedition: "selvagem",
    cta: "Ver as espécies registradas perto de você",
  },
  {
    id: "commons",
    title: "O Wikimedia Commons passou de 100 milhões de arquivos livres.",
    detail: "Fotos, mapas e documentos que qualquer pessoa pode usar, muitos deles com o lugar exato onde foram feitos.",
    source: { name: "Wikimedia Commons · Milestones", url: "https://commons.wikimedia.org/wiki/Commons:Milestones" },
    expedition: "vestigio",
    cta: "Ver fotos antigas das suas ruas",
  },
  {
    id: "jose",
    title: "José é o nome masculino mais comum do Brasil.",
    detail: "O Censo 2010 contou 5.754.529 Josés, mais do que a população inteira de muitos países.",
    source: { name: "IBGE · Nomes no Brasil (Censo 2010)", url: "https://censo2010.ibge.gov.br/nomes/" },
    expedition: "xara",
    cta: "Ver onde vivem os seus xarás",
  },
  {
    id: "perielio",
    title: "A Terra fica mais perto do Sol no começo de janeiro.",
    detail: "O periélio cai perto de 4 de janeiro, no verão do hemisfério sul. As estações vêm da inclinação do eixo, não da distância.",
    source: { name: "Wikipedia · Periélio", url: "https://pt.wikipedia.org/wiki/Peri%C3%A9lio" },
    expedition: "ultima-luz",
    cta: "Ver onde o dia começa e termina",
  },
  {
    id: "horizonte-5km",
    title: "Com os olhos a 2 metros do chão, o horizonte fica a uns 5 km.",
    detail: "É a distância geométrica até onde a curvatura da Terra esconde o mar. Subir uma montanha muda tudo.",
    source: { name: "Wikipedia · Horizon", url: "https://en.wikipedia.org/wiki/Horizon" },
    expedition: "horizonte",
    cta: "Calcular o seu horizonte",
  },
  {
    id: "checoslovaquia",
    title: "Em 1º de janeiro de 1993, um país virou dois sem guerra.",
    detail: "A Tchecoslováquia se dividiu pacificamente em Chéquia e Eslováquia, no que ficou conhecido como o Divórcio de Veludo.",
    source: { name: "Wikipedia · Dissolução da Checoslováquia", url: "https://pt.wikipedia.org/wiki/Dissolu%C3%A7%C3%A3o_da_Checoslov%C3%A1quia" },
    expedition: "fronteiras",
    cta: "Ver fronteiras que mudaram",
  },
  {
    id: "radio-browser",
    title: "Mais de 60 mil rádios do mundo estão num catálogo aberto.",
    detail: "O Radio Browser é mantido pela comunidade e lista estações de mais de 200 países e territórios, com idioma, gênero e link para ouvir.",
    source: { name: "Radio Browser", url: "https://www.radio-browser.info/" },
    expedition: "frequencia",
    cta: "Escutar uma rádio de outro lugar",
  },
  {
    id: "dia-sideral",
    title: "Em relação às estrelas, o dia tem 23 horas e 56 minutos.",
    detail: "É o dia sideral. Por isso cada estrela nasce cerca de 4 minutos mais cedo a cada noite, e o céu muda ao longo do ano.",
    source: { name: "Wikipedia · Dia sideral", url: "https://pt.wikipedia.org/wiki/Dia_sideral" },
    expedition: "mesmo-ceu",
    cta: "Ver o céu de qualquer data",
  },
  {
    id: "copernicus-2024",
    title: "2024 foi o primeiro ano acima de 1,5 °C do nível pré-industrial.",
    detail: "A média global do ano superou esse limite pela primeira vez num ano civil, segundo o serviço climático europeu Copernicus.",
    source: { name: "Copernicus · Global Climate Highlights 2024", url: "https://climate.copernicus.eu/global-climate-highlights-2024" },
    expedition: "memoria-climatica",
    cta: "Ver se a sua cidade está mudando",
  },
  {
    id: "antipoda-brasilia",
    title: "Do outro lado da Terra, Brasília cai no mar das Filipinas.",
    detail: "O ponto exatamente oposto à capital fica em pleno Pacífico. Como a maior parte do planeta é oceano, isso acontece com a maioria das cidades.",
    source: { name: "Cálculo do Gatlas · Natural Earth", url: "https://www.naturalearthdata.com/" },
    expedition: "antipoda",
    cta: "Ver o seu antípoda",
  },
  {
    id: "apollo-11",
    title: "No Brasil, o primeiro passo na Lua ainda foi em 20 de julho.",
    detail: "Neil Armstrong pisou na Lua às 2h56 UTC de 21 de julho de 1969: em Brasília eram 23h56 do dia 20.",
    source: { name: "Wikipedia · Apollo 11", url: "https://pt.wikipedia.org/wiki/Apollo_11" },
    expedition: "antes-de-mim",
    cta: "Ver o mundo no dia em que você nasceu",
  },
  {
    id: "urss",
    title: "Em dezembro de 1991, o maior país do mundo deixou de existir.",
    detail: "A dissolução da União Soviética criou quinze países independentes e redesenhou o mapa de dois continentes.",
    source: { name: "Wikipedia · Dissolução da União Soviética", url: "https://pt.wikipedia.org/wiki/Dissolu%C3%A7%C3%A3o_da_Uni%C3%A3o_Sovi%C3%A9tica" },
    expedition: "fronteiras",
    cta: "Ver o mundo que deixou de existir",
  },
  {
    id: "sol-da-meia-noite",
    title: "Perto dos polos, há dias de verão em que o Sol não se põe.",
    detail: "Além dos círculos polares, o Sol fica acima do horizonte por 24 horas em parte do ano. No inverno, acontece o contrário.",
    source: { name: "Wikipedia · Sol da meia-noite", url: "https://pt.wikipedia.org/wiki/Sol_da_meia-noite" },
    expedition: "ultima-luz",
    cta: "Ver a fronteira entre o dia e a noite",
  },
];

/** The calendar day in Brasília, so everyone in Brazil flips at the same midnight. */
export function brasiliaDay(now: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const y = get("year");
  const m = get("month");
  const d = get("day");
  return { iso: `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`, index: Math.floor(Date.UTC(y, m - 1, d) / 86400000) };
}

/** The same date always yields the same discovery, for every visitor. */
export function discoveryFor(now: Date) {
  const day = brasiliaDay(now);
  return { day: day.iso, discovery: DISCOVERIES[day.index % DISCOVERIES.length] };
}
