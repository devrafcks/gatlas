# Product

<!-- impeccable:product-schema 1 -->

> Fonte de verdade: *Gatlas — Guia de Produto e Implementação*, Caderno de Exploração, Edição 01, dez. 2026.
> Este arquivo resume as decisões de produto. Identidade visual e componentes ficam em [DESIGN.md](DESIGN.md).

## Platform

web

## Stack

- Next.js (App Router, TypeScript) com `output: "export"`: site 100% estático.
- shadcn/ui (Radix + Tailwind CSS v4) como base de componentes, não como identidade.
- Sem autenticação, sem banco de dados, sem back-end próprio. Toda consulta a dados externos acontece no navegador, contra APIs públicas com CORS.
- Hospedagem: Vercel, URL canônica `https://gatlas-explorer.vercel.app`, fixa em `src/lib/site.ts`.
- Bibliotecas adicionais são escolhas de implementação, registradas em [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Users

Visitantes curiosos, em qualquer dispositivo (mobile primeiro), que chegam por uma pergunta específica ("o que existe do outro lado da Terra?", "como estava o mundo no dia em que nasci?") ou por um link compartilhado. Querem fazer uma descoberta em poucos cliques, sem cadastro, e sair com algo verificável para mostrar a alguém.

## Product Purpose

Gatlas é um atlas vivo de experiências. O visitante não lê uma lista de fatos: ele faz uma descoberta a partir de dados reais, guiado por Gatlas, um gato cartógrafo que encontrou um atlas de páginas infinitas em branco.

Promessa: **"Um pequeno explorador em um mundo infinito."** Cada expedição deve deixar o visitante sabendo algo novo, com uma fonte verificável e uma razão para abrir outra página.

Critério de sucesso: descoberta em poucos cliques; boa experiência mobile; explicação honesta de dados ausentes; resultado compartilhável; baixo custo operacional. Quantidade de ferramentas não é qualidade de exploração.

## Positioning

Um atlas, não um dashboard. Cada página é uma expedição com narrativa, método e fonte — o conhecimento é demonstrado por mapas, simulações, arquivos e cálculos, nunca afirmado. Gatlas não é chatbot e não inventa dados: fala por microcopy contextual e reações determinísticas.

## Operating Context

Cinco domínios permanentes, quinze expedições (catorze do guia + Órbita). O domínio Internet e a expedição Internet Perdida foram retirados por decisão de produto em dezembro de 2026:

| Domínio | Pergunta | Expedições |
|---|---|---|
| Universo | O que existe além de nós? | Mesmo Céu, Última Luz, Órbita |
| Planeta | A Terra nunca fica parada. | Antípoda, Pulso, Memória Climática, Horizonte |
| Natureza | Há vida onde você menos espera. | Selvagem |
| História | O passado deixou pistas. | Vestígio, Fronteiras, Ontem |
| Humanidade | O mundo através de nós. | Antes de Mim, Xará, Enquanto Isso, Frequência |

Rotas: `/`, `/explorar`, `/atlas/[tema]`, `/atlas/[tema]/[expedicao]`, `/diario`, `/sobre`, `/fontes`, `/privacidade`. Slugs sem acento.

Contrato de cada expedição (o visitante aprende uma vez): breadcrumb + nome e frase de Gatlas; formulário mínimo; exemplos clicáveis; área de resultado; insights com contexto; metodologia e fontes; salvar localmente; compartilhar; próxima expedição. Fluxo `idle → loading → success | empty | error`, com estados parciais.

Diário local: expedições visitadas, descobertas salvas, favoritos, progresso por domínio, exportar/importar JSON, limpar dados. Sem ranking, sem cadastro.

## Capabilities and Constraints

- Fontes externas: Open-Meteo, GBIF, Wikimedia Commons/Wikipedia, Radio Browser, USGS, IBGE Nomes, Internet Archive (coleção Newspapers), World Bank, CelesTrak, NASA GIBS, NASA EONET, Open-Meteo Elevation. Cálculos astronômicos locais (Astronomy Engine).
- Se uma fonte exige segredo, proxy ou política incompatível, ela é substituída por snapshot público com data — nunca contornada.
- Localização manual por padrão; geolocalização só por ação explícita. Nada de localização precisa ou data de nascimento salvos por padrão.
- Compartilhamento explícito por URL ou cartão PNG gerado no navegador, com revisão antes de copiar.
- Sem dado não é zero. Sem registro não é ausência do fenômeno.
- Fronteiras (Fase 3) começa com poucos recortes curados e documentados; não promete mapa mundial contínuo.
- Nome e domínio não foram pesquisados juridicamente (decisão aberta).

## Brand Commitments

- Nome: **gatlas.** (minúsculo, com ponto final) — Gato + Atlas.
- Assinatura: "Um pequeno explorador em um mundo infinito."
- Hero: "O mundo é maior do que a nossa curiosidade consegue alcançar." CTA principal "Começar uma expedição"; secundário "Surpreenda-me".
- Voz: curiosa, inteligente, gentil, discretamente engraçada; nunca infantiliza. "A fantasia pertence à narrativa; a resposta pertence à evidência." Proibido abrir com "sabia que?".
- Mascote: gato verde-escuro com órbitas; variantes temáticas (astrônomo, explorador, historiador, naturalista, filósofo) preservam silhueta, olhos e proporção.
- Órbita: a expedição que traz para o atlas um pedaço do Gatélite (gatelite.vercel.app), o observatório onde o projeto começou e que hoje é uma marca própria. A história fica preservada — "Antes de cartografar o mundo inteiro, Gatlas começou observando o céu." — e a home e o rodapé apontam para o Gatélite.
- Referência de layout dada pelo autor: shot "SensiSkin – AI-Powered Skincare Website" (Dribbble) e composições editoriais com cards flutuantes.

## Evidence on Hand

- Guia de produto (PDF, 26 páginas) com especificação das quinze expedições, microcopy e roadmap.
- Nenhum depoimento, métrica de uso, parceiro ou imprensa. Não fabricar.

## Product Principles

1. **Evidência antes de encanto.** Toda resposta mostra método, unidade, recorte temporal e fonte.
2. **Uma descoberta em poucos cliques.** Exemplos prontos em toda expedição; nenhum dado pessoal exigido.
3. **Honestidade sobre lacunas.** Estados vazios e de erro explicam o que falta, sem dramatizar.
4. **Aprender uma vez.** Todas as expedições compartilham o mesmo contrato de interface.
5. **Privacidade por padrão.** Nada sai do navegador sem ação do visitante, exceto as consultas às fontes.

## Accessibility & Inclusion

Alvo WCAG 2.2 AA: contraste, foco visível, teclado, labels, região `aria-live` para status, tabelas equivalentes a mapas e gráficos, padrões além de cor, `prefers-reduced-motion`. Nunca exigir geolocalização, arrastar ou WebGL.
