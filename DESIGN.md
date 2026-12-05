# Design

Gatlas se apresenta como a prancha de abertura de um atlas de campo: cartografia editorial, fantasia discreta e instrumentos científicos contemporâneos. Não é um painel de SaaS. O globo, as rotas e os resultados com fonte são o conteúdo; o resto recua.

Fonte da verdade: `src/app/globals.css` (tokens), `src/components/theme-styles.ts` (pigmentos por domínio) e `src/components/mascot/sprite.ts` (mascote). Este documento descreve o que está construído.

## Princípios

1. **Fato primeiro.** Todo resultado segue a ordem fato principal, significado curto, método ou limite (`Insight`, `Caveat`, `ResultMeta`).
2. **Pigmento é território.** Cada domínio tem um campo pálido e uma tinta profunda. A cor indica onde você está, nunca decora.
3. **Mono só para medida.** Geist Mono aparece em coordenadas, horários, contagens e créditos de fonte. Texto corrido e títulos usam Roboto Flex.
4. **Movimento com propósito.** Piscar e respirar do mascote, giro do globo até a expedição em foco, carimbo de descoberta. Tudo desliga com `prefers-reduced-motion`.
5. **Acessível por padrão.** WCAG 2.2 AA, tabela equivalente para cada mapa ou gráfico, estados anunciados por `aria-live`, foco visível em dourado.

## Cor (Colors)

### Base (guia de produto)

| Token | Claro | Escuro | Papel |
| --- | --- | --- | --- |
| `--paper` / `background` | `#f5f0e4` | `#202d28` (Noite) | Fundo da página |
| `--ink` / `foreground` | `#293b33` | `#f1ecdf` | Texto e ações primárias |
| `--white-paper` / `card` | `#fffcf4` | `#26352f` | Cartões e painéis |
| `--moss` | `#34483d` | igual | Superfícies de apoio |
| `--gold` | `#a48a50` | igual | Graticulado, rotas, seleção |
| `--gold-ink` | `#75602f` | `#d0b678` | Dourado legível como texto |
| `--muted-foreground` | `#56665c` | `#b3bdb2` | Texto secundário (contraste AA) |
| `--hairline` | `#d3c9b1` | `#415249` | Fios e divisórias |
| `--ring` | `#8c7340` | `#d0b678` | Contorno de foco |

### Prancha

`--plate` (`#24352e` / `#17221e`), `--plate-foreground` e `--plate-muted` formam a superfície escura em escala de página: hero da home, player da Frequência, cartão do Gatlas no rodapé. É a "chapa" do atlas e não muda de papel entre os temas.

### Pigmentos por domínio

| Domínio | Tinta (claro) | Campo (claro) | Tinta (escuro) | Campo (escuro) | Referência |
| --- | --- | --- | --- | --- | --- |
| Universo | `#2e3a66` | `#dde1ef` | `#aeb9ec` | `#2a3150` | índigo |
| Planeta | `#8f5320` | `#f1e0c3` | `#e6b47c` | `#3d3022` | ocre |
| Natureza | `#3d6930` | `#dde8cd` | `#a9cf8f` | `#2a3a25` | samambaia |
| História | `#8a3b2e` | `#f1d9cf` | `#ecaa98` | `#3f2a25` | sangue de boi |
| Humanidade | `#205f65` | `#d1e6e3` | `#8fd0cb` | `#1f3a3a` | azul de lago |

Uso: `bg-<dominio>-field` para cabeçalhos de expedição e blocos do mosaico; `text-<dominio>` para rótulos, ícones e pinos; `border-<dominio>/30` para contornos. As classes literais ficam em `THEME_STYLE` para o Tailwind encontrá-las no build.

## Tipografia (Typography)

- **Roboto Flex** (`--font-sans`, `--font-display`) com eixos `opsz`, `wdth`, `GRAD` e `XTRA`, carregada por `next/font/google`.
- Títulos `h1–h3`: `wdth 88`, `letter-spacing -0.025em`, `text-wrap: balance`.
- Display condensado (`.font-condensed`): `wdth 72`, `GRAD -20`, `XTRA 430`. Usado no H1 da home, no título de cada expedição e nos cartões OG.
- **Geist Mono** (`--font-mono`): medidas, coordenadas, horários UTC, numeração de expedição (`/ 06 / Planeta`), créditos de fonte.
- Números tabulares (`.tabular`, tabelas) em todo valor comparável.
- Texto corrido: `.prose-atlas`, 68ch, entrelinha 1.7.

## Forma e espaço

- Raio base `--radius: 0.625rem`, com a escala `sm` a `4xl` derivada dele.
- Superfícies grandes: prancha da home `rounded-[2rem]`, cabeçalho de expedição `rounded-[1.75rem]`, blocos do mosaico `rounded-3xl`.
- Cabeçalho do site: pílula flutuante sobre o papel.
- Largura máxima do conteúdo `88rem`; grade de 48px (`.hairline-grid`) a 9% da cor corrente sobre pranchas e cartões OG.
- Texturas: `.paper-grain` (fibra de papel em SVG, `public/textures/paper-grain.svg`) e `.dotted-rule` para rotas e divisórias pontilhadas.

## Movimento

| Animação | Onde | Duração |
| --- | --- | --- |
| `gatlas-blink` | olhos do mascote | ciclo de 5.5s |
| `gatlas-breathe` | corpo do mascote | 4s, ease-in-out |
| `stamp-land` | carimbo de descoberta ao concluir um resultado | entrada única |
| `page-turn-in` | entrada das seções da home | entrada única |
| `route-dash` | rotas pontilhadas do globo e rastro do satélite no Gatélite | contínuo |

Curvas: `--ease-out-expo` e `--ease-out-quart`. A interação assinatura é o globo do hero, que gira até o pino da expedição em foco no hover, no foco por teclado ou no "Surpreenda-me".

## Componentes (Components)

| Peça | Arquivo | Função |
| --- | --- | --- |
| `ExpeditionShell` | `src/components/expedition/expedition-shell.tsx` | Cabeçalho no campo do domínio, mascote com fala, ferramenta, método, limites, fontes, relacionadas |
| `Panel`, `Field` | `src/components/expedition/tool-layout.tsx` | Moldura e campos de cada ferramenta |
| `DataState` | `src/components/expedition/data-state.tsx` | Estados `idle / loading / success / empty / error` com o mascote no humor certo |
| `Insight`, `InsightGrid`, `Caveat`, `ResultMeta` | `src/components/expedition/insight.tsx` | Padrão fato, significado, limite |
| `WorldMap`, `RadarMap` | `src/components/expedition/` | Mapas d3-geo sobre Natural Earth |
| `charts.tsx` | `src/components/expedition/charts.tsx` | Gráficos de linha e barra em SVG |
| `AccessibleDataTable` | `src/components/expedition/data-table.tsx` | Tabela equivalente para leitores de tela |
| `ResultActions` | `src/components/expedition/share.tsx` | Link compartilhável e cartão PNG desenhado em `canvas` |
| `DiscoveryStamp` | `src/components/expedition/discovery-stamp.tsx` | Carimbo de descoberta registrado no diário |
| `HeroGlobe` | `src/components/home/hero-globe.tsx` | Globo ortográfico com pinos das 15 expedições |
| `ui/*` | `src/components/ui/` | shadcn/ui (estilo base-nova sobre Base UI) |

## Mascote

Gatlas, o gato cartógrafo, é um único desenho SVG (viewBox 120×120) em `sprite.ts`, sem dependências, para que o site, o favicon, os ícones e os cartões OG nunca divirjam.

- **Variantes por domínio:** `cartografo` (marca e páginas gerais), `astronomo` (Universo), `explorador` (Planeta), `naturalista` (Natureza), `historiador` (História), `filosofo` (Humanidade).
- **Humores:** `idle`, `loading`, `success`, `error`, usados pelo `DataState`.
- **Tons:** `ink` (marca) e `grey` (variantes); `outline` traça um contorno cor de papel para fundos escuros.
- A marca (`markSvg`) é o rosto do gato com o anel orbital, sobre um quadrado de Tinta.

## Assets gerados

`npm run assets` renderiza a partir do sprite, com o Edge ou Chrome instalado:

- `src/app/icon.svg`, `favicon.ico` (16, 32, 48), `apple-icon.png`
- `public/icons/icon-192.png`, `icon-512.png`, `maskable-512.png`
- `public/brand/gatlas-mark.*` e `gatlas-mascot-<variante>.*`
- `public/og/default.png`, `tema-<dominio>.png` e um cartão por expedição (1200×630, prancha Tinta, disco no campo do domínio)

## Tema escuro

"Observatório noturno": os mesmos papéis de cor sobre Noite. As tintas de domínio clareiam para manter o contraste AA, e os campos escurecem até tons de tinta diluída. A prancha fica um degrau abaixo do fundo para manter a profundidade. O tema segue o sistema e pode ser trocado no cabeçalho, com a escolha salva em `localStorage`.
