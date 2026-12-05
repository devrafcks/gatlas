# Fontes de dados

Todas as fontes abaixo foram verificadas com requisições do navegador (CORS) durante a construção. A lista completa e sempre atual, com licença e uso por expedição, é gerada a partir de `src/content/expeditions.ts` e publicada em `/fontes/`.

| Fonte | Uso | Acesso | Licença |
| --- | --- | --- | --- |
| Astronomy Engine | Sol, Lua, planetas, céu (Última Luz, Mesmo Céu, Antes de Mim) | biblioteca local | MIT |
| d3-celestial | estrelas até magnitude 5 e linhas de constelações | estático em `public/data/sky` | BSD-3-Clause |
| Natural Earth via world-atlas | países e terras 1:110m | estático em `public/data/world` | domínio público / ISC |
| IBGE API de Nomes v2 | Xará | API direta | dados públicos |
| IBGE API de Malhas v3 | contorno das UFs | estático em `public/data/br` | dados públicos |
| Open-Meteo Geocoding | busca de lugares | API direta | CC BY 4.0 |
| Open-Meteo Historical Weather (ERA5) | Memória Climática, Antes de Mim | API direta | CC BY 4.0 |
| Open-Meteo Elevation | Horizonte | API direta | CC BY 4.0 |
| USGS Earthquake feeds | Pulso | GeoJSON direto | domínio público |
| GBIF Occurrence API | Selvagem | API direta | CC0 / CC BY / CC BY-NC por registro |
| Wikimedia Commons API | Vestígio | API direta (`origin=*`) | licença por arquivo |
| Wikimedia Feed API (On this day) | Antes de Mim | API direta | CC BY-SA |
| Radio Browser | Frequência | API direta, espelhos `de1`, `fi1`, `de2` | dados de domínio público |
| Internet Archive Advanced Search (Newspapers) | Ontem | API direta | direitos por item |
| World Bank Indicators v2 | Enquanto Isso | API direta | CC BY 4.0 |
| TLE API (espelho do CelesTrak) e CelesTrak | Gatélite | API direta, com alternativa | uso público com atribuição |
| NASA GIBS Worldview Snapshots | Gatélite | imagem direta | domínio público |
| NASA EONET v3 | Gatélite | API direta | domínio público |

## Decisões e substituições

- **Library of Congress (Chronicling America) → Internet Archive Newspapers.** A API da LoC passou a responder com desafio do Cloudflare (HTTP 403) para clientes sem navegador completo, o que inviabiliza consultas de um site estático. A coleção Newspapers do Internet Archive tem busca por data exata, fac-símile incorporável e títulos de vários países.
- **CelesTrak.** Teve tempo de resposta instável durante os testes. O Gatélite usa primeiro o espelho `tle.ivanstanojevic.me` e cai para o CelesTrak.
- **Domínio Internet retirado.** A expedição Internet Perdida (Wayback Machine) saiu do atlas por decisão de produto; o atlas tem cinco domínios e quinze expedições.
- **Fronteiras.** Não existe uma API aberta de fronteiras históricas com CORS e boa cobertura. As entidades são recompostas a partir das formas atuais do Natural Earth em `src/features/fronteiras/data.ts`, cada uma com período e artigo de referência. Fronteiras internas desaparecidas (duas Alemanhas, dois Iêmens, dois Vietnãs) são marcadas como "país dividido".

## Regenerar dados estáticos

```
npm run data            # tudo
node scripts/fetch-data.mjs sky     # só o céu
node scripts/fetch-data.mjs brazil  # só as UFs
```
