# Arquitetura

Gatlas é um site estático (Next.js `output: "export"`). Não existe servidor de aplicação, banco de dados ou autenticação: o build gera HTML, CSS, JS e arquivos de dados em `out/`, e cada expedição consulta suas fontes diretamente do navegador ou calcula tudo localmente.

## Visão geral

```
navegador
 ├─ páginas estáticas (HTML pré-renderizado no build)
 ├─ ferramenta da expedição (componente cliente)
 │   ├─ cálculo local: astronomy-engine, satellite.js, d3-geo
 │   ├─ dados estáticos versionados: public/data/**
 │   └─ APIs públicas com CORS: USGS, GBIF, Open-Meteo, IBGE, ...
 └─ localStorage: diário, favoritos, histórico opcional de rádio
```

## Pastas

| Caminho | Conteúdo |
| --- | --- |
| `src/app/` | Rotas do App Router, metadados, `sitemap.ts`, `robots.ts`, `manifest.ts`, ícones |
| `src/app/atlas/[tema]/` | Hub de cada domínio, gerado por `generateStaticParams` |
| `src/app/atlas/[tema]/[expedicao]/` | Página de cada expedição: `ExpeditionShell` + ferramenta |
| `src/content/` | Conteúdo tipado: 5 domínios, 15 expedições, métodos e limites, nomes de países |
| `src/features/<slug>/` | Uma pasta por expedição; `tool.tsx` exporta o componente padrão |
| `src/features/registry.ts` | Mapa `slug → ferramenta` usado pela rota dinâmica |
| `src/components/expedition/` | Peças compartilhadas: layout de ferramenta, estados de dados, mapas, gráficos, tabela acessível, compartilhamento |
| `src/components/mascot/` | Sprite SVG do Gatlas (fonte única para site, favicon e PNGs) |
| `src/components/ui/` | Componentes shadcn/ui (estilo base-nova sobre Base UI) |
| `src/lib/` | Utilitários: HTTP com timeout e cache, geodésia, datas, astronomia, diário local |
| `public/data/` | Dados estáticos gerados por `npm run data` |
| `public/og/`, `public/brand/`, `public/icons/` | Rasters gerados por `npm run assets` |
| `scripts/` | Geração de dados, assets e screenshots |

## Contrato de uma expedição

Cada expedição é descrita em `src/content/expeditions.ts` (título, pergunta, resumo, mascote, fontes com licença, parâmetros, relacionadas, palavras-chave) e tem método e limites em `src/content/methods.ts`. A página é montada pelo `ExpeditionShell`, que garante para todas:

- cabeçalho com domínio, frescor dos dados e status;
- a ferramenta, com estados `idle / loading / success / empty / error` anunciados por `aria-live` (`DataState`);
- resultado no padrão fato principal, significado curto, método ou limite (`Insight`, `Caveat`, `ResultMeta`);
- tabela equivalente a cada mapa ou gráfico (`AccessibleDataTable`);
- seções Método, "O que estes dados não dizem" e Fontes;
- próximas páginas relacionadas e JSON-LD (`BreadcrumbList`, `WebApplication` com `isBasedOn`).

Para adicionar uma expedição: crie a entrada em `expeditions.ts` e `methods.ts`, a pasta `src/features/<slug>/tool.tsx`, registre em `registry.ts` e rode `npm run assets` para o cartão OG.

## Dados e rede

- `src/lib/http.ts` centraliza `fetchJSON` e `fetchText`: timeout, até duas novas tentativas com espera crescente, cache em memória por 10 minutos e erros classificados (`timeout`, `rate-limit`, `coverage`, `format`, `network`) com mensagens em português.
- Toda consulta usa `AbortController` e é cancelada quando os parâmetros mudam.
- Fontes com mais de um espelho tentam em ordem (Radio Browser, TLE API e CelesTrak).
- Dados que não mudam ou que seriam frágeis em tempo real são gerados no build e versionados: Natural Earth 1:110m, malha das UFs do IBGE, catálogo de estrelas e constelações.

## Estado e privacidade

- Parâmetros não sensíveis de cada resultado vão para a URL via `history.replaceState`, sem navegação.
- O diário (`src/lib/diary.ts`) usa `useSyncExternalStore` sobre `localStorage`, com exportação e importação em JSON.
- Localização do navegador é arredondada para duas casas (cerca de 1 km) e nunca é salva.
- Links compartilháveis omitem parâmetros pessoais por padrão; cartões PNG são desenhados em `canvas` no navegador.

## Design

Tokens, tipografia (Archivo com eixo `wdth`, em cortes condensados para títulos; Geist Mono para medidas) e céus por domínio estão em `src/app/globals.css` e documentados em `DESIGN.md`. O site tem só tema claro: céu azul, moldura azul-marinho e folhas brancas.

O painel de acessibilidade SeeB entra pelo `next/script` no layout raiz. Ele aplica seus filtros em `#seeb-content-wrapper` e, se esse elemento não existir, cria um e move para dentro os filhos do `<body>`. Como o `<body>` pertence ao React, isso quebra a navegação (`removeChild`/`insertBefore`). Por isso o layout já renderiza `<div id="seeb-content-wrapper">` em volta de todo o app: o widget o encontra e não move nada.

## Build e deploy

```
npm run build   # gera out/
```

A Vercel detecta o export estático. A URL canônica `https://gatlas-explorer.vercel.app` está fixa em `src/lib/site.ts`; não há variáveis de ambiente.

### satellite.js fixado em 6.x

A partir da 7.0, `satellite.js` reexporta pelo ponto de entrada principal um propagador em lote compilado para WebAssembly com threads (Emscripten + workers). O build de produção do Turbopack fica parado indefinidamente em "Creating an optimized production build" ao analisar esse módulo, enquanto o `next dev` funciona. O Gatélite usa apenas o SGP4 em JavaScript (`twoline2satrec`, `propagate`, `eciToGeodetic`), idêntico na 6.0.2, então a dependência fica em `^6.0.2` até que a 7.x possa ser importada sem o módulo WASM.
