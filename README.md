<div align="center">

<img src="public/brand/gatlas-mark.svg" alt="Gatlas" width="96" height="96" />

<h1>Gatlas</h1>

<p><strong>Um pequeno explorador em um mundo infinito.</strong></p>

<p>Atlas interativo de curiosidades com dados reais: o céu de qualquer data, terremotos agora, o outro lado da Terra, a geografia do seu nome e mais 11 expedições, guiadas por um gato cartógrafo.</p>

<p>
  <a href="https://gatlas.vercel.app"><img alt="Site" src="https://img.shields.io/badge/site-gatlas.vercel.app-34483D?style=flat-square" /></a>
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-293B33?style=flat-square&logo=nextdotjs&logoColor=white" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-293B33?style=flat-square&logo=react&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-293B33?style=flat-square&logo=typescript&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-293B33?style=flat-square&logo=tailwindcss&logoColor=white" />
  <img alt="shadcn/ui" src="https://img.shields.io/badge/shadcn%2Fui-base--nova-293B33?style=flat-square" />
  <img alt="Static export" src="https://img.shields.io/badge/deploy-static_export-A48A50?style=flat-square" />
  <img alt="WCAG 2.2 AA" src="https://img.shields.io/badge/WCAG-2.2_AA-A48A50?style=flat-square" />
  <a href="LICENSE"><img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-A48A50?style=flat-square" /></a>
</p>

</div>

---

## O que é

Gatlas transforma dados públicos sobre o céu, a Terra, a vida e a memória humana em perguntas simples. Cada expedição responde a uma curiosidade com fonte, data da consulta e limites explícitos. Não há conta, servidor de dados, anúncios nem rastreamento: o site é estático, as consultas saem do navegador direto para as fontes abertas e os cálculos astronômicos e geográficos rodam no próprio aparelho.

## Expedições

| # | Expedição | Domínio | Pergunta | Fonte principal |
| --- | --- | --- | --- | --- |
| 01 | Antes de Mim | Humanidade | O mundo no dia em que você nasceu | Wikimedia, Open-Meteo, Astronomy Engine |
| 02 | Selvagem | Natureza | A vida registrada perto de você | GBIF |
| 03 | Vestígio | História | O passado escondido nas ruas | Wikimedia Commons |
| 04 | Frequência | Humanidade | Escute o mundo em vez de apenas vê-lo | Radio Browser |
| 05 | Última Luz | Universo | Onde o dia começa e termina | Astronomy Engine |
| 06 | Antípoda | Planeta | O que existe do outro lado da Terra | Natural Earth |
| 07 | Pulso | Planeta | A Terra nunca está parada | USGS |
| 08 | Memória Climática | Planeta | Sua cidade está mudando? | Open-Meteo (ERA5) |
| 09 | Xará | Humanidade | A geografia do seu nome | IBGE |
| 10 | Fronteiras | História | O mundo que deixou de existir | Natural Earth + recortes curados |
| 11 | Mesmo Céu | Universo | As estrelas de uma memória | Astronomy Engine, d3-celestial |
| 12 | Horizonte | Planeta | Até onde seus olhos conseguem alcançar | Open-Meteo Elevation |
| 13 | Ontem | História | O jornal de outro século | Internet Archive Newspapers |
| 14 | Enquanto Isso | Humanidade | Quanto o mundo mudou durante sua vida | Banco Mundial |
| 15 | Gatélite | Universo | O observatório onde tudo começou | CelesTrak, NASA GIBS, NASA EONET |

## Principais recursos

- 15 expedições com estados de carregamento, vazio e erro consistentes, e tabela acessível equivalente a cada mapa ou gráfico.
- Diário local com expedições visitadas, favoritas e descobertas salvas, exportação e importação em JSON.
- Compartilhamento por link reprodutível (parâmetros pessoais fora por padrão) e cartão PNG gerado no navegador.
- Pôster do céu em PNG ou SVG na expedição Mesmo Céu.
- Busca global com `Ctrl+K` ou `/`, tema claro e "observatório noturno", movimento reduzido respeitado.
- SEO orgânico completo: metadados por página, Open Graph com imagem própria para cada expedição e domínio, JSON-LD (`WebSite`, `Organization`, `CollectionPage`, `BreadcrumbList`, `WebApplication`), `sitemap.xml`, `robots.txt`, manifest e ícones.

## Stack

| Camada | Escolha |
| --- | --- |
| Framework | Next.js 16 (App Router, `output: "export"`) |
| UI | React 19, shadcn/ui (base-nova sobre Base UI), Tailwind CSS 4, lucide-react |
| Tipografia | Roboto Flex (eixos `wdth`, `GRAD`, `XTRA`, `opsz`), Geist Mono para dados |
| Mapas e cálculo | d3-geo, topojson-client, astronomy-engine, satellite.js |
| Qualidade | TypeScript estrito, ESLint (regras do React Compiler) |
| Deploy | Vercel, export estático |

## Começando

Requisitos: Node.js 20.9 ou superior.

```bash
git clone https://github.com/devrafcks/gatlas.git
cd gatlas
npm install
npm run dev
```

Abra http://localhost:3000.

| Script | O que faz |
| --- | --- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Export estático em `out/` |
| `npm start` | Serve `out/` localmente |
| `npm run lint` | ESLint |
| `npm run typecheck` | Gera tipos de rota e roda `tsc` |
| `npm run data` | Regenera dados estáticos em `public/data/` |
| `npm run assets` | Renderiza favicon, ícones, mascotes e cartões Open Graph |
| `npm run screenshots` | Captura as imagens deste README a partir de `out/` |

`npm run assets` e `npm run screenshots` usam o Microsoft Edge ou Google Chrome instalado (via `playwright-core`, sem baixar navegador).

### Variáveis de ambiente

| Variável | Padrão | Uso |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | `https://gatlas.vercel.app` | URL canônica, sitemap e Open Graph |

## Estrutura

```
src/
  app/                    rotas, metadados, sitemap, robots, manifest, ícones
    atlas/[tema]/         hub de domínio
    atlas/[tema]/[expedicao]/  página de expedição
  content/                domínios, expedições, métodos e limites
  features/<slug>/        ferramenta de cada expedição
  components/expedition/  mapas, gráficos, estados de dados, compartilhamento
  components/mascot/      sprite SVG do Gatlas
  lib/                    http, geodésia, datas, astronomia, diário
public/
  data/                   Natural Earth, malha das UFs, catálogo de estrelas
  og/  brand/  icons/     rasters gerados
scripts/                  dados, assets, servidor estático, screenshots
docs/                     arquitetura, fontes, screenshots
```

## Documentação

- [PRODUCT.md](PRODUCT.md): propósito, público, princípios e compromissos da marca.
- [DESIGN.md](DESIGN.md): sistema visual, tokens, tipografia, componentes e mascote.
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): arquitetura, contrato de uma expedição e fluxo de dados.
- [docs/SOURCES.md](docs/SOURCES.md): fontes, licenças e decisões de substituição.

## Dados e privacidade

Cada expedição lista provedores, licença e limites, e a página `/fontes/` reúne todos. Sem dado não é zero, e sem registro não é ausência do fenômeno. O diário vive apenas no `localStorage`; a geolocalização é opcional e arredondada para cerca de 1 km. Detalhes em `/privacidade/`.

## Contribuindo

Sugestões de expedições, correções de dados e melhorias de acessibilidade são bem-vindas. Abra uma issue descrevendo a pergunta, a fonte aberta proposta (com licença e suporte a CORS) e o que os dados não dizem.

## Licença

[MIT](LICENSE). Dados de terceiros seguem as licenças de cada fonte.

## Capturas

<p align="center">
  <img src="docs/screenshots/home.png" alt="Página inicial do Gatlas com o globo e as expedições em destaque" width="100%" />
</p>

<p align="center">
  <img src="docs/screenshots/home-dark.png" alt="Página inicial no tema observatório noturno" width="100%" />
</p>

<table>
  <tr>
    <td><img src="docs/screenshots/explorar.png" alt="Catálogo de expedições com filtros" /></td>
    <td><img src="docs/screenshots/antipoda.png" alt="Expedição Antípoda com o mapa do ponto oposto" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/pulso.png" alt="Expedição Pulso com terremotos recentes" /></td>
    <td><img src="docs/screenshots/mesmo-ceu.png" alt="Expedição Mesmo Céu com a carta celeste de 20 de julho de 1969" /></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/gatelite.png" alt="Gatélite com satélites em tempo real" /></td>
    <td align="center"><img src="docs/screenshots/mobile.png" alt="Página inicial no celular" width="320" /></td>
  </tr>
</table>
