---
name: Gatlas
description: Atlas interativo de descobertas com dados reais, sob um céu aberto com a Terra nascendo no horizonte.
colors:
  frame: "#08122f"
  frame-foreground: "#f4f6fb"
  frame-muted: "#a9b5d4"
  ink: "#0b1a45"
  background: "#ffffff"
  paper: "#f3f6fc"
  muted: "#f2f5fb"
  muted-foreground: "#4b5877"
  border: "#e1e7f1"
  hairline: "#d3dbea"
  input: "#c9d2e4"
  bracket: "#b9c3d8"
  pill: "#0a0f1f"
  gold: "#f07a1e"
  gold-ink: "#b0500b"
  sun-text: "#1a1203"
  destructive: "#c0341d"
  sky-0: "#050c2a"
  sky-1: "#0a1f86"
  sky-2: "#1240d8"
  sky-3: "#2563f5"
  sky-4: "#6ea6ff"
  sky-5: "#cfe3ff"
  sun-0: "#fff0b8"
  sun-1: "#ffc35c"
  sun-2: "#ff7a1a"
  sun-3: "#f05a05"
  universo: "#3a3fc0"
  universo-field: "#ebecff"
  universo-deep: "#12164f"
  planeta: "#c0520b"
  planeta-field: "#fff0e1"
  planeta-deep: "#5a2104"
  natureza: "#2c7a3a"
  natureza-field: "#e4f4e3"
  natureza-deep: "#0d3a19"
  historia: "#b2382a"
  historia-field: "#fde9e5"
  historia-deep: "#4f130c"
  humanidade: "#0b7381"
  humanidade-field: "#ddf2f4"
  humanidade-deep: "#06353d"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.9rem, 6.6vw, 5.6rem)"
    fontWeight: 800
    lineHeight: 0.9
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 70"
  headline:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.2rem, 4.6vw, 3.8rem)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.025em"
    fontVariation: "'wdth' 70"
  title:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.02em"
    fontVariation: "'wdth' 70"
  figure:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.8rem, 6vw, 4.6rem)"
    fontWeight: 300
    lineHeight: 0.92
    letterSpacing: "-0.03em"
    fontVariation: "'wdth' 66"
    fontFeature: "'tnum' 1"
  body:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Geist Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    fontFeature: "'tnum' 1"
rounded:
  field: "0.75rem"
  tool: "1.25rem"
  card: "1.5rem"
  band: "1.9rem"
  sheet: "2.25rem"
  pill: "999px"
spacing:
  frame-gutter: "0.875rem"
  card: "1.25rem"
  panel: "1.5rem"
  section: "8rem"
  content-max: "84rem"
  shell-max: "90rem"
components:
  button-sun:
    backgroundColor: "{colors.sun-1}"
    textColor: "{colors.sun-text}"
    rounded: "{rounded.pill}"
    height: "3.25rem"
    padding: "0 0.375rem 0 1.5rem"
  button-pill:
    backgroundColor: "{colors.pill}"
    textColor: "{colors.background}"
    rounded: "{rounded.pill}"
    height: "3.25rem"
    padding: "0 1.4rem"
  card-expedition:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card}"
  panel-tool:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.tool}"
    padding: "{spacing.panel}"
  input-select:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    height: "2.5rem"
    padding: "0 0.75rem"
  sheet:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sheet}"
---

# Design System: Gatlas

Fonte da verdade: `src/app/globals.css` (tokens e classes de componente), `src/components/theme-styles.ts` (céus por domínio) e `src/components/mascot/sprite.ts` (mascote). Este documento descreve o que está construído; o frontmatter acima é normativo.

## Visão geral (Overview)

**Creative North Star: "Céu aberto, a Terra nascendo"**

Gatlas é uma pilha de folhas brancas arredondadas pousadas sobre uma moldura azul-marinho profunda. A home abre num céu azul-royal com estrelas que desce até um horizonte pálido, e o globo desenhado nasce da borda inferior: o globo é o conteúdo, cada pino é uma expedição. Títulos em Archivo condensado e extra-negrito, brancos sobre o céu e marinho sobre a folha.

Uma única ação primária por vista, em pílula com degradê de nascer do sol e tampa circular com seta; a ação secundária é uma pílula preta. Diagramas e ferramentas vivem em fundos hachurados e molduras de cantoneiras. Cada domínio tem um "céu de domínio" escuro para cabeçalhos e um campo pálido para superfícies. Só tema claro: o modo escuro foi removido de propósito.

**Key Characteristics:**
- Moldura marinho (`frame`) com folhas brancas (`.sheet`) por cima; toda página mora numa folha.
- Céus em degradê (`.sky`, `.sky-deep`, `.domain-sky`, `.footer-sky`) com textura de estrelas.
- Archivo condensado (`wdth` 66 a 78) para toda a voz de título; Geist Mono só para medida.
- Pílulas totalmente arredondadas para ações; cantoneiras e hachura para instrumentos.
- O gato cartógrafo como presença recorrente: no globo, nos cabeçalhos, gigante no rodapé.

## Cor (Colors)

Marinho e branco como estrutura, azul de céu como atmosfera, laranja de sol como única faísca quente, e cinco pigmentos de domínio que indicam território.

### Primary
- **Laranja do sol** (`gold`): o ponto do wordmark, sublinhado do domínio ativo no menu, marcadores de lista. Como texto sobre branco, sempre `gold-ink`.
- **Rampa do sol** (`sun-0` a `sun-3`): o degradê da pílula primária e do cartão "Descoberta do momento"; `sun-3` é a tampa da seta; `sun-2` é o cursor de texto; `sun-1` a 55% é a seleção.

### Secondary
- **Rampa do céu** (`sky-0` a `sky-5`): do zênite noturno ao horizonte pálido. `sky-3` é também o anel de foco (`--ring`).

### Tertiary: pigmentos por domínio
Cada domínio tem tinta, campo e profundo (Universo índigo, Planeta laranja-terra, Natureza verde, História vermelho-tijolo, Humanidade azul-petróleo). Tinta (`text-<dominio>`) para taglines, ícones e pinos sobre branco; campo (`bg-<dominio>-field`) para superfícies pálidas; tinta + profundo alimentam `--d-ink`/`--d-deep` do `.domain-sky`. As classes literais ficam em `THEME_STYLE` (`src/components/theme-styles.ts`), com `glow` para pinos sobre fundo noturno.

### Neutral
- **Marinho da moldura** (`frame`): fundo do `html`/`body`, cabeçalho rolado, `themeColor`.
- **Tinta marinho** (`ink`): texto, `--primary`, títulos sobre a folha. Os nomes legados `plate`, `night` e `moss` são aliases de marinho mantidos para as visualizações de dados.
- **Branco da folha** (`background`) com `paper`/`muted` para fundos suaves, `muted-foreground` para texto secundário, `border`/`hairline`/`input` para fios.
- **Pílula preta** (`pill`): ação secundária e botão de busca.

### Named Rules
**The White on Sky Rule.** Texto branco sobre qualquer céu usa `white/90` ou mais; `white/80` só em texto auxiliar de painéis escuros de menu.

**The Capped Domain Sky Rule.** O brilho radial do `.domain-sky` usa no máximo 45% da tinta do domínio e nunca mistura branco, para manter texto branco AA.

## Tipografia (Typography)

**Display e corpo:** Archivo (`--font-archivo` via `next/font/google`, eixo `wdth`), com `ui-sans-serif, system-ui`.
**Medida:** Geist Mono (`--font-geist-mono`) só para números de expedição, coordenadas, horários e créditos.

**Character:** um grotesco largo espremido em corte condensado e pesado nos títulos, aberto e calmo no corpo. Uma família só, tensionada pelo eixo de largura.

### Hierarchy
- **Display** (800, `clamp(2.9rem, 6.6vw, 5.6rem)`, 0.9): H1 da home e dos cabeçalhos de página (`PageIntro`, `ExpeditionShell`, até 6.2rem).
- **Headline** (800, `clamp(2.2rem, 4.6vw, 3.8rem)`, 0.92): H2 de seção na folha.
- **Title** (800, 2rem, 0.95): título do cartão de expedição e do bloco de domínio; painéis de ferramenta em 700, 1.5rem.
- **Figure** (300, `wdth` 66, tabular): números verdadeiros sobre imagem (`.font-figure`).
- **Body** (400, 1rem a 1.125rem, 1.625): leads e texto; prosa longa em `.prose-atlas` (68ch, 1.7).
- **Label** (Geist Mono 0.75rem, tabular): numeração `01`, `02` e metadados.

### Named Rules
**The Condensed Voice Rule.** Todo título usa Archivo com `wdth` reduzido (`.font-condensed`, 70; `h1–h3` base 78) e tracking negativo. Nunca uma segunda família de display.

**The Mono Is Measure Rule.** Geist Mono só aparece em medida e numeração, nunca em frase.

## Layout (Layout)

A moldura marinho deixa uma margem fina (0.5rem; 0.875rem a partir de `sm`) em volta de folhas e do rodapé. O cabeçalho é uma pílula fixa de 3.5rem, transparente sobre o céu e `frame/85` com desfoque ao rolar; conteúdo da casca até 90rem, seções até 84rem. Na home a folha branca sobe 2.5rem sobre a base do hero. Seções separadas por 6rem (8rem em `sm`). Ferramentas em `ToolLayout`: painel de entradas de 20 a 22rem fixo à esquerda em `lg`, empilhado no celular. `scroll-padding-top: 6rem` respeita o cabeçalho fixo.

## Elevação e profundidade (Elevation & Depth)

Plano por padrão; a profundidade vem de camadas (moldura, folha, céu) e não de sombras. Sombras são raras, suaves e marinho.

### Shadow Vocabulary
- **Sun lift** (`0 2px 6px -2px rgb(8 18 47 / 0.25)`): sob a pílula do sol.
- **Card hover** (`0 14px 30px -18px rgb(8 18 47 / 0.35)`): cartão de expedição em hover.
- **Header scrolled** (`0 10px 30px -14px rgb(0 0 0 / 0.6)`): pílula do cabeçalho rolado.
- **Sky text** (`text-shadow: 0 2px 24px rgb(5 12 42 / 0.35)`): H1 sobre o céu.

### Named Rules
**The Navy Scrim Rule.** Números do hero assentam sobre um véu marinho (`rgb(4 10 40)` a 82–92%) subindo da base do globo; nunca texto branco direto sobre o globo.

## Formas (Shapes)

Cantos grandes e generosos que crescem com a escala: folha 2.25rem (1.75rem no celular), faixas de céu 1.9rem, cartões 1.4 a 1.5rem, painéis de ferramenta 1.25rem, campos 0.75rem. Toda ação é pílula (999px). Instrumentos ganham `.brackets`: quatro cantoneiras de 12px em `bracket` que escurecem e se afastam 3px em hover/foco. `.hatch` (135°, tinta a 5.5%) marca o chão de ferramentas e diagramas.

## Componentes (Components)

### Buttons
- **Sol** (`.btn-sun` + `.btn-sun-dot`): degradê `#ffe3a1 → #ffbe63 → #ff9a3c`, texto quase preto, tampa `sun-3` de 2.5rem com seta. Hover sobe 2px e gira a seta −45°. Uma por vista.
- **Pílula** (`.btn-pill`): preta, branca no texto, mesma altura. `.on-sky` / `.on-dark` usam `#05081a`.
- **Foco:** contorno 2px `sky-3` com offset 3px em todo elemento.

### Cards / Containers
- **Cartão de expedição** (`src/components/catalog/expedition-card.tsx`): moldura de cantoneiras, mini céu de domínio de 7rem com o mascote, título condensado, tagline na tinta do domínio, seta em disco preto que gira em hover.
- **Painel de ferramenta** (`Panel`, `ToolLayout` em `src/components/expedition/tool-layout.tsx`): branco, borda `border`, cantoneiras, sobre chão hachurado.

### Inputs / Fields
- `selectClass`: 2.5rem, borda `input`, raio 0.75rem, anel `ring/50` de 3px em foco.

### Navigation
- **Cabeçalho** (`src/components/layout/site-header.tsx`): wordmark branco com ponto laranja, domínios como gatilhos em pílula; aberto, o gatilho mantém texto branco sobre `white/15`. O painel abre com um céu de domínio à esquerda e a lista numerada à direita. Busca em pílula preta, Diário, pílula do sol. No celular, gaveta lateral com acordeão.
- **Rodapé** (`src/components/layout/site-footer.tsx`): `.footer-sky` arredondado, wordmark que vira névoa (`mist-wordmark.tsx`) e o gato gigante cujos olhos seguem o ponteiro (`gaze-cat.tsx`).

### Signature components
- **Globo do hero** (`src/components/home/hero-globe.tsx`, `hero-interactive.tsx`): arrastável, pinos rotulados em hover/foco, rota pontilhada animada; "Surpreenda-me" gira até um pino aleatório (pulado com movimento reduzido).
- **Céu de página** (`PageIntro` em `src/components/layout/page-intro.tsx`, `ExpeditionShell`): faixa `.sky-deep` ou `.domain-sky` com H1 display, lead `white/90` e mascote no horizonte.
- **Bento vivo** (`src/components/ui/ink-orbit-features.tsx`): três diagramas em moldura de cantoneiras sobre hachura.
- **Movimento:** `rise-in`, `globe-rise`, `route-dash`, `stamp-land`, piscar e respirar do mascote; tudo cai a 0.01ms com `prefers-reduced-motion`.

## Faça e não faça (Do's and Don'ts)

### Do:
- **Do** pousar toda página numa `.sheet` sobre a moldura `frame` e abrir com uma faixa de céu.
- **Do** usar `.domain-sky` com `THEME_STYLE[x].sky` para cabeçalhos de domínio e `bg-<dominio>-field` para superfícies pálidas.
- **Do** manter texto branco sobre céu em `white/90` ou mais, e figuras do hero sobre o véu marinho.
- **Do** preservar o `#seeb-content-wrapper` pré-renderizado em `src/app/layout.tsx`: o widget de acessibilidade SeeB depende dele para não mover nós do React.

### Don't:
- **Don't** colocar mais de uma pílula do sol por vista; a segunda ação é a pílula preta.
- **Don't** reintroduzir tema escuro: a variante `dark` existe só para que classes `dark:` do shadcn nunca disparem.
- **Don't** clarear o `.domain-sky` com branco ou passar de 45% de tinta no brilho radial.
- **Don't** usar Geist Mono em frases nem uma segunda família de display.
