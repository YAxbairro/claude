---
name: conecta-design
description: Como trabalhar no design do Conecta Diáspora 2027 com este cliente — logo, símbolo, variações, materiais com a marca. Usar SEMPRE que o pedido envolver o logo/símbolo, conceitos de marca, ajustes de forma, cores, ou peças com a identidade do evento (posts, convites, crachás, vídeo). Contém as regras de trabalho aprendidas, o processo que resultou, o que falhou, a especificação do símbolo final e o script que o gera.
---

# Conecta Diáspora 2027 — design (logo e marca)

Evento de investimento/networking entre Cabo Verde e a diáspora, 4 jan 2027, Cidade da Praia. Tema visual: **embarque / voo** (o cliente adorou o vídeo de onboarding).

## 1. Regras do cliente (obrigatórias)

- **Estilizado, minimalista, limpo, simples.** Poucas formas, cortes limpos, curvas com tensão. Nada básico, nada confuso.
- **O logo é UMA coisa só**, mesmo com várias partes. Nada de elementos soltos (círculo + avião + bilhete lado a lado = errado).
- **Nunca literal.** Nada de silhueta de avião de ícone/banco de imagens colada. O avião é *sugerido* pela forma ou pelo espaço negativo.
- **Partir do que existe.** O ponto de partida é sempre o símbolo original (dois arcos entrelaçados + ponto). Não inventar conceitos novos sem pedido.
- **Mudar só o que ele aponta.** Se diz "só a cauda", "o avião está bem, não mexe" → tudo o resto fica idêntico ao milímetro.
- Vocabulário:
  - *ajusta / adapta ligeiramente* = pequenos ajustes à última versão aprovada, nunca recriar.
  - *adaptado* = melhorar o conceito existente, não estragar.
  - *simplifica* = menos e mais curto (ex.: cortes/linhas mais curtos), não outra ideia.
  - *conceitos* = **vários** (10–20+), numerados, numa grelha. Nunca apresentar um único conceito.
- **Rápido e proativo.** Mostrar imagens depressa, sem planear demais, sem perguntar o óbvio (ex.: pesquisar a foto de um convidado).
- **Avisar SEMPRE antes de usar fal** (geração por IA). Basta avisar numa linha, não precisa de reunião.
- Rodar, esticar ou inclinar o símbolo **não é design** — o cliente quer trabalho de forma: cortes, espessuras, recortes, como se fosse no Illustrator.
- Responder em português de Portugal/Cabo Verde, curto e direto. Quando errar, admitir numa frase e corrigir com imagens, sem desculpas longas.

## 2. Marca

| Token | Valor |
|---|---|
| Navy (fundo principal) | `#012776` |
| Lima | `#ECFA4D` |
| Creme | `#FCF5E2` |
| Azul B3 (2.º tom em fundo claro) | `#1E56C8` |
| Azul céu (apoio) | `#6E98E8` |
| Tipos | Anton (títulos), Inter (texto) |

- Sobre navy: arco creme + arco lima + ponto lima. Sobre branco: navy + B3.
- Logo original (não apagar): `materiais/00-logo/` (símbolo + horizontal).
- **Símbolo final aprovado (aviao):** `materiais/00-logo/aviao/`
  (`simbolo-aviao-escuro.svg`, `simbolo-aviao-escuro-transparente.svg`, `simbolo-aviao-claro-transparente.svg`, PNG 1200).
  Gerado por `scripts/simbolo_final.py` (shapely): `python3 .claude/skills/conecta-design/scripts/simbolo_final.py <pasta-saida>`.

### Anatomia do símbolo final (aprovado = v15 #12)
Geometria exata do original: dois círculos r=100 com centros (±59, 0), traço 34, entrelace com folga 10 (creme por cima no cruzamento de baixo), ponto r=17 com recorte r=27.88 em (0, −80.74).
1. **Avião (NÃO MEXER):** a lente central entre os arcos é a fuselagem, o ponto lima é o nariz, dois cortes diagonais nos arcos interiores são as asas (`wings(y0=-8, root=26, tip=14, sweep=28)`).
2. **Caudas (conceito 9):** os arcos exteriores terminam a 70° e seguem em reta tangente 60 u (rasto a descer para fora), em vez de subir até à horizontal como no original.
3. **Bilhete:** em cada cauda, a 26 u da ponta, um corte perpendicular (talão destacável, folga 6.4).

Histórico e rascunhos: `design/logo-exploracao/` (v6…v15). O rascunho IA que desbloqueou tudo: `v11-fal/brutos/g04-0.png`.

## 3. Processo que funcionou

1. **Explorar com IA (avisar antes):** `fal-ai/nano-banana-pro/edit` com o símbolo original em PNG (data URI) + prompt por direção ("transform into stylized airplane… keep recognizable… minimalist flat vector, refined curves, clean cuts, same colours, no text"). 10 direções × 2 imagens em paralelo. Proxy injeta a chave (`Authorization: Key dummy`). `flux-pro/kontext` deu mau resultado; `nano-banana/edit` (não-pro) recusou.
2. **Curadoria:** escolher ~10, grelha numerada, uma linha por número. O cliente escolhe.
3. **Redesenho em vetor** sobre a geometria exata do original (shapely: anéis, diferenças, buffers). Gerar SVG limpo (paths, sem máscaras).
4. **Iterar só na parte que ele indica** — 20 variações numeradas dessa parte, o resto congelado.
5. Detalhes de significado (bilhete, rota) entram *dentro* da forma, discretos, sem acrescentar elementos.
6. Render: `NODE_PATH=$(npm root -g) node <script>.js` (Playwright) ou `render_png.py` do skill logo-design. **Olhar sempre o PNG antes de enviar**; não enviar rondas com artefactos (lascas, entalhes partidos, degraus de espessura).
7. Enviar com `SendUserFile` (render), mensagem curta: o que muda em cada número + 3–5 recomendados + "diz-me os números".
8. Commit + push em cada ronda (`design/logo-exploracao/vNN-nome/`), e atualizar `CLAUDE.md`.

## 4. O que falhou (não repetir)

- Avião de ícone dentro de círculo/bilhete; três elementos separados.
- Formas novas sem ligação ao original (monograma CD visto de cima, folhas/gotas, aviões de papel genéricos tipo "enviar").
- Só rodar 90/180°, achatar, inclinar, alongar o símbolo.
- 40 conceitos desenhados à pressa por código: geométricos mas sem refinamento.
- Cortes/linhas compridos demais ("sem sentido"); entalhes que não atravessam o arco parecem erros.
- Apresentar uma única opção.

## 5. Pendentes conhecidos

- Lockup do símbolo novo com o nome (wordmark de `materiais/00-logo/logo-horizontal-claro.svg`), versões mono, favicon.
- Propagar o símbolo novo aos materiais; vídeo de onboarding (parado).
- Placeholders: contactos, local, Wi-Fi/programa, Instagram; termos de parceria BAI; retirar crédito "fotos de Yanick Silva".
