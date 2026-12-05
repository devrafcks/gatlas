/** Editorial method and limits per expedition, shown under every tool. */
export const METHODS: Record<string, { method: string[]; limits: string[] }> = {
  "antes-de-mim": {
    method: [
      "Dia da semana, idade e fase da Lua são calculados no seu navegador. A fase lunar usa a longitude eclíptica da Lua em relação ao Sol (Astronomy Engine) ao meio-dia UTC da data escolhida.",
      "O clima vem da reanálise ERA5 via Open-Meteo: máxima, mínima e precipitação diárias para as coordenadas da cidade, no fuso da cidade. A série começa em 1940.",
      "Os acontecimentos vêm do feed “Neste dia” da Wikipédia em português. Separamos o que aconteceu no mesmo dia e mês em qualquer ano do que aconteceu no ano exato.",
      "Cada bloco consulta sua fonte de forma independente: se uma falhar, as outras continuam aparecendo.",
    ],
    limits: [
      "Reanálise é uma estimativa em grade de cerca de 25 km, não a leitura de uma estação meteorológica.",
      "A Wikipédia lista acontecimentos selecionados por editores, não as manchetes do dia.",
      "Datas anteriores a 1940 aparecem sem clima; datas futuras são bloqueadas.",
      "Sua data e cidade não são salvas nem entram no link compartilhado, a menos que você escolha.",
    ],
  },
  selvagem: {
    method: [
      "Consultamos a API de ocorrências do GBIF com um retângulo ao redor do lugar escolhido, apenas registros com coordenadas e sem problemas geoespaciais conhecidos. Depois filtramos no navegador para um círculo exato usando a fórmula de Haversine.",
      "Os registros são agrupados por espécie. Para cada uma mostramos o registro mais recente, quantas ocorrências apareceram no recorte e a instituição que publicou o dado.",
      "A diversidade exibida é a contagem de espécies distintas nos registros retornados, não o total real de espécies do lugar.",
    ],
    limits: [
      "Registro não é presença atual: uma observação de 1998 não garante que a espécie ainda esteja lá.",
      "A cobertura depende de onde as pessoas observam. Parques e cidades aparecem mais que áreas remotas.",
      "Espécies sensíveis costumam ter coordenadas generalizadas pelos publicadores; respeitamos essa generalização.",
      "Cada foto tem a licença do seu autor; não identificamos espécies por imagem.",
    ],
  },
  vestigio: {
    method: [
      "Fazemos uma busca geográfica no Wikimedia Commons (namespace de arquivos) em torno do lugar e lemos os metadados de cada imagem: data original, autor, licença e coordenadas.",
      "Quando a data original existe, ela define a década da imagem. Quando só existe a data de envio, a imagem aparece como “data desconhecida” e não entra no filtro de anos.",
    ],
    limits: [
      "Nem toda foto antiga tem geotag; nem toda geotag é precisa.",
      "Não alinhamos fotos “antes e depois” automaticamente: só um olhar humano garante que é o mesmo ângulo.",
      "A busca do Commons retorna no máximo algumas centenas de arquivos por consulta.",
    ],
  },
  frequencia: {
    method: [
      "Listamos estações do Radio Browser, um catálogo comunitário aberto. Filtramos por país, idioma e gênero e ordenamos por popularidade ou por estações verificadas recentemente.",
      "O áudio toca no elemento nativo do navegador, direto do servidor da emissora. Nada passa pelo Gatlas e nada é gravado.",
    ],
    limits: [
      "Uma estação listada pode estar fora do ar ou usar um formato que seu navegador não reproduz.",
      "Streams em HTTP (sem S) são bloqueados em páginas seguras e aparecem como indisponíveis.",
      "Os direitos do conteúdo pertencem às emissoras.",
    ],
  },
  "ultima-luz": {
    method: [
      "A posição do Sol é calculada no navegador com Astronomy Engine. O ponto subsolar é onde o Sol está a pino; o terminador é o círculo a 90° dele.",
      "Também desenhamos as faixas de crepúsculo civil (6°), náutico (12°) e astronômico (18°) abaixo do horizonte.",
      "Nascer e pôr do Sol usam o momento em que o topo do disco solar cruza o horizonte, com refração atmosférica padrão, no fuso IANA da cidade.",
    ],
    limits: [
      "Não consideramos relevo nem altitude do observador: montanhas mudam o horário real.",
      "Perto dos polos há dias sem nascer ou sem pôr do Sol; eles aparecem como tal, não como erro.",
      "Pôr do Sol não é o fim do crepúsculo: ainda há luz por dezenas de minutos.",
    ],
  },
  antipoda: {
    method: [
      "O antípoda tem latitude oposta e longitude deslocada 180°: (−lat, lon ± 180), normalizada para o intervalo de −180 a 180.",
      "Para saber se o ponto cai em terra ou água, testamos se ele está dentro de algum polígono de país do Natural Earth (escala 1:110m). Em água, indicamos o oceano de forma aproximada.",
      "A distância pela superfície entre um ponto e seu antípoda é sempre metade da circunferência: π × raio médio da Terra, cerca de 20 015 km.",
    ],
    limits: [
      "Na escala 1:110m ilhas pequenas não aparecem: um ponto pode cair em uma ilha real e ser classificado como oceano.",
      "O modelo é esférico; medidas geodésicas reais variam alguns quilômetros.",
      "A travessia em linha reta é uma ilustração: ninguém sai do outro lado.",
    ],
  },
  pulso: {
    method: [
      "Lemos os feeds GeoJSON do USGS, atualizados a cada minuto, com todos os eventos registrados na última hora, dia, semana ou mês acima de uma magnitude.",
      "A reprodução cronológica apenas acende os eventos na ordem em que foram registrados; o tamanho do ponto cresce com a magnitude e a cor indica a profundidade.",
    ],
    limits: [
      "O catálogo é revisado: magnitudes e localizações mudam nas horas seguintes.",
      "Magnitude não é intensidade nem dano. Um M6 profundo pode causar menos estrago que um M5 raso.",
      "O Gatlas não prevê terremotos nem substitui alertas oficiais da Defesa Civil.",
    ],
  },
  "memoria-climatica": {
    method: [
      "Baixamos séries diárias de temperatura máxima, mínima, média e precipitação da reanálise ERA5 (Open-Meteo) para dois períodos de anos na mesma coordenada e no mesmo modelo.",
      "No navegador, calculamos a climatologia mensal de cada período, a diferença entre as médias, os dias acima do limiar escolhido e os extremos da série.",
      "Dias sem dado são ignorados nas médias e contados à parte; períodos incompletos são sinalizados.",
    ],
    limits: [
      "Reanálise não é uma estação medida no local: é um modelo ajustado a observações.",
      "Tempo é o que acontece em um dia; clima é a média de décadas. Comparar períodos curtos pode enganar.",
      "Uma diferença entre períodos não prova causa, apenas mostra que a série mudou.",
    ],
  },
  xara: {
    method: [
      "Usamos a API de Nomes do IBGE, baseada no Censo Demográfico 2010. Ela informa quantas pessoas residentes declararam cada primeiro nome por década de nascimento e por Unidade da Federação.",
      "A proporção por UF é a frequência por 100 mil habitantes calculada pelo próprio IBGE. O mapa usa a malha das UFs do IBGE.",
      "A busca remove acentos e espaços para consultar a API, mas mostra o nome como você digitou.",
    ],
    limits: [
      "O Censo 2010 registra pessoas vivas em 2010, não nascimentos: décadas antigas aparecem menores também por mortalidade.",
      "Nomes com menos de 20 ocorrências em um recorte são suprimidos pelo IBGE; ausência de dado não é zero.",
      "O nome não diz nada sobre origem, gênero, etnia ou personalidade de alguém.",
    ],
  },
  fronteiras: {
    method: [
      "Recompomos entidades históricas a partir das fronteiras atuais do Natural Earth: a União Soviética de 1985, por exemplo, é a união dos quinze países que dela surgiram.",
      "Cada entidade tem um intervalo de validade e um artigo de referência. Ao escolher um ano, mostramos só as entidades válidas nele.",
    ],
    limits: [
      "Este método só funciona quando as fronteiras externas da época coincidem com as atuais. Divisões internas (como as duas Alemanhas) não são desenhadas.",
      "Fronteiras são politicamente disputadas; o desenho reflete o reconhecimento internacional majoritário no ano.",
      "Áreas sem entidade histórica ativa aparecem com o mapa atual, não como “vazias”.",
      "O recorte começa em 1945 e cobre poucas regiões. Ele cresce com curadoria, não com estimativa.",
    ],
  },
  "mesmo-ceu": {
    method: [
      "As posições de Sol, Lua e planetas vêm do Astronomy Engine, calculadas para a data, a hora local e as coordenadas escolhidas.",
      "As estrelas vêm de um catálogo estático (d3-celestial, derivado do Hipparcos) até magnitude 5, convertidas de coordenadas equatoriais J2000 para altitude e azimute no navegador.",
      "A carta usa projeção estereográfica do céu visível: o centro é o zênite e a borda é o horizonte.",
    ],
    limits: [
      "Visibilidade geométrica não garante observação: nuvens, poluição luminosa e prédios não entram no cálculo.",
      "O catálogo está na época J2000; para datas muito distantes a precessão desloca levemente as estrelas.",
      "Constelações são convenções culturais, não estruturas físicas.",
    ],
  },
  horizonte: {
    method: [
      "A distância até o horizonte geométrico para uma altura h é d = √(2Rh + h²), com R = 6 371 km. O arco sobre a superfície é R × arccos(R / (R + h)).",
      "Com refração atmosférica padrão (k = 0,13) o horizonte aparente fica cerca de 7% mais distante; mostramos os dois.",
      "O perfil de relevo amostra 80 pontos ao longo de uma direção e consulta a elevação de cada um no modelo Copernicus DEM (90 m). Calculamos a linha de visada levando em conta a curvatura.",
    ],
    limits: [
      "O modo simples não considera relevo, prédios ou clima.",
      "Altura sobre o solo não é altitude sobre o nível do mar. A elevação do lugar é somada à sua altura.",
      "O DEM tem resolução de 90 m: não use como ferramenta de navegação ou segurança.",
    ],
  },
  ontem: {
    method: [
      "Consultamos a coleção de jornais do Internet Archive pela data exata da edição. Cada resultado traz título, idioma, coleção de origem e uma miniatura da primeira página.",
      "A leitura acontece no próprio Internet Archive, que oferece o fac-símile com zoom e o texto reconhecido por OCR.",
      "O guia original sugeria a Library of Congress; a API dela passou a exigir um desafio de navegador incompatível com consultas diretas, então foi substituída.",
    ],
    limits: [
      "A coleção é ampla, mas não mundial nem completa: muitos dias não têm nenhuma edição digitalizada.",
      "OCR antigo tem erros. Resumos nunca são apresentados como manchetes originais.",
      "Direitos variam por item; o Gatlas não republica o conteúdo, apenas aponta para ele.",
    ],
  },
  "enquanto-isso": {
    method: [
      "Indicadores anuais vêm da API do Banco Mundial. Para cada um usamos o valor não nulo mais próximo do início e do fim do intervalo e mostramos o ano efetivo de cada número.",
      "Diferença absoluta e percentual só aparecem quando os dois valores existem e o denominador não é zero.",
      "Os marcos históricos vêm de uma lista curada pelo Gatlas, cada um com link para um artigo de referência.",
    ],
    limits: [
      "Dados do Banco Mundial têm atraso de um a dois anos e são revisados.",
      "Não preenchemos lacunas nem extrapolamos valores recentes.",
      "Contadores de dias e de ciclos lunares são cálculos, não dados observados.",
    ],
  },
  gatelite: {
    method: [
      "Satélites: elementos orbitais (TLE) recentes do CelesTrak são propagados no navegador com o modelo SGP4, que estima posição e altitude para o instante atual.",
      "Terra: imagens MODIS do satélite Terra servidas pelo NASA GIBS para a mesma região em duas datas.",
      "Eventos naturais: o catálogo EONET da NASA lista incêndios, tempestades, vulcões e gelo marinho em curso, com a fonte de cada registro.",
    ],
    limits: [
      "Posição calculada não é telemetria ao vivo; o erro cresce com a idade dos elementos orbitais.",
      "Imagens de datas diferentes podem ter nuvens, ângulos e resoluções diferentes.",
      "O EONET agrega fontes variadas; um evento listado não significa alerta oficial.",
    ],
  },
};
