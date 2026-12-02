---
name: steal-logo
description: Criar logos a partir de referências de estilo ("steal like an artist") — o utilizador envia logos/imagens de que gosta e um briefing ou um logo existente; roubamos o ADN de estilo (cortes, curvas, espaço negativo, nível de minimalismo), nunca o tema nem a composição, exploramos dezenas de conceitos com IA (fal), o utilizador escolhe, e redesenhamos em vetor rigoroso (SVG para Illustrator). Usar quando o utilizador pedir um logo/símbolo novo ou um redesenho "com base nestas referências", "neste estilo", "steal logo", ou enviar imagens de logos como exemplo.
---

# Steal Logo — logos a partir de referências

Método que resultou depois de muitas tentativas falhadas (ver `conecta-design` para o caso real).
Ideia central: **as referências dão o estilo; o briefing/logo base dá o conteúdo; a IA explora; nós desenhamos o vetor final com rigor; o utilizador escolhe sempre por números.**

## 0. Regras de ouro (do cliente — não negociáveis)

1. **Estilizado, minimalista, limpo, simples.** Tão minimalista como as referências: poucas formas, cortes limpos, curvas com tensão.
2. **O logo é UMA coisa só.** Mesmo com várias partes, lê-se como uma forma. Nunca elementos soltos lado a lado.
3. **Nunca literal.** O tema (avião, folha, letra…) é *sugerido* — por espaço negativo, cortes, dobras. Nada de ícones de banco de imagens colados.
4. **Referências = estilo, não tema.** Não recriar as referências; copiar o nível de corte, curva e síntese.
5. **Se há logo base, parte-se dele** e mantém-se reconhecível. Não inventar conceitos novos sem pedido.
6. **Conceitos = vários** (10–20), numerados, numa grelha. Nunca mostrar uma só opção.
7. **Mudar só o que o utilizador aponta.** "Só a cauda", "o resto está bem, não mexe" → o resto fica idêntico ao milímetro.
8. Vocabulário: *ajusta* = pequenos ajustes à última aprovada; *adapta* = melhorar sem estragar; *simplifica* = menos e mais curto, não outra ideia.
9. Rodar, esticar ou inclinar **não é design**. Design = cortes, espessuras, recortes, proporções (pensar como no Illustrator).
10. **Avisar sempre antes de usar fal** (uma linha basta). Ser rápido, mostrar imagens cedo, perguntar pouco.

## 1. Entrada (uma pergunta, não um questionário)

Juntar: referências (imagens), briefing (nome, o que é, palavras-chave), cores/fontes, e **logo base** se existir.
Antes de desenhar, fazer UMA pergunta com `AskUserQuestion` (multiSelect) — foi isto que desbloqueou o caso real:
- "O que TEM de estar no logo?" (ex.: símbolo existente reconhecível / letras X e Y / objeto sugerido / detalhe Z)
- "Ponto de partida: o logo existente ou começar do zero?"
Guardar as respostas no `CLAUDE.md` do projeto.

## 2. Roubar o ADN das referências (2 min, por escrito, interno)

Para cada referência anotar só o **como**, nunca o **quê**:
- linguagem de forma (facetas retas / curvas / misto), nº de formas (1–3), nº de cores (1–3);
- como o tema é sugerido (espaço negativo entre formas, dobra, corte, silhueta parcial);
- tipo de corte (reto, em bisel, curvo), terminações (retas, afiadas, redondas), espessura (uniforme / variável);
- proporção e equilíbrio (diagonal ascendente, simétrico, peso em baixo).
Resumir num "ADN" de 3–5 linhas. É isto que vai para os prompts.

## 3. Explorar com IA (avisar antes)

`scripts/fal_explore.py` — 10 direções × 2 imagens, em paralelo:
```bash
python3 .claude/skills/steal-logo/scripts/fal_explore.py --prompts direcoes.txt --out explora/ \
  --base logo-base.png --refs ref1.png ref2.png --n 2 \
  --suffix " Colours: navy #012776, lime #ECFA4D, cream #FCF5E2. Minimalist flat vector logo mark, refined curves, clean sharp cuts, no text, no gradients."
```
- `direcoes.txt`: `id|direção` — cada linha uma ideia DIFERENTE (ex.: tema em espaço negativo; tema formado pelas formas do base; versão facetada/origami; versão caligráfica; vista de frente/cima/lado; detalhe de significado integrado).
- Com logo base: escrever sempre "keep it recognizable as the same brand symbol".
- Modelo que funcionou: `fal-ai/nano-banana-pro/edit` (aceita várias imagens). `flux-pro/kontext` foi fraco; `nano-banana/edit` recusou.
- Sem base nem refs → modelo de texto (`--t2i`).
- Correr 2 rondas se a 1.ª for fraca (variar as direções, não só repetir).

## 4. Curadoria e escolha

`scripts/grid.py` → grelha numerada (PNG/JPG/SVG):
```bash
python3 .claude/skills/steal-logo/scripts/grid.py selecao.png explora/*.png --cols 5 --labels ...
```
Olhar a grelha antes de enviar. Descartar: literais, ícones de banco, várias peças soltas, ilegíveis em pequeno, parecidos com marcas conhecidas.
Enviar 10–20 com `SendUserFile` (display render) e mensagem curta: uma linha por número + 3–5 recomendados + "diz-me os números".

## 5. Redesenhar em vetor (rigor)

O rascunho IA é só a ideia. O final é desenhado com `scripts/vkit.py` (shapely → SVG só com `<path>`, abre no Illustrator):
- `ring(c,r,w,a0,a1)` arcos de espessura constante com pontas retas; `ribbon(pts, taper(...))` traços de largura variável;
- `lens`, `bezier`, `circle`, `slot(p0,ang,len,w0,w1)` (cortes/cunhas), `halfplane` (cortes em bisel), `interlace` (entrelace por cima/por baixo com folga), `mirror`, `round_corners`, `fit`, `to_svg(layers,palette,bg)`.
- Se há logo base: reconstruir primeiro a **geometria exata** dele (raios, espessuras, folgas) e só depois aplicar a ideia escolhida.
- Construção: poucas âncoras, ângulos limpos (15/30/45°), folgas iguais em todo o símbolo, espessuras coerentes.
- Render e **olhar sempre** (PNG) antes de mostrar: sem lascas, entalhes partidos, degraus de espessura, cortes que não atravessam.

## 6. Iterar por partes (onde o logo nasce)

Quando o utilizador aprova uma parte e critica outra: congelar a parte aprovada e gerar **20 variações só da outra parte**, numeradas, com legenda curta (ex.: caudas mais curtas / afiladas / retas / em S / assimétricas / pontas redondas / cortadas a direito…).
Depois, se pedir "algo dentro que lembre X": detalhes **integrados na forma** (recorte, talão, picotado, entalhe), discretos, nunca um elemento novo colado. Testar 4–5 tipos em cada finalista.

## 7. Fechar

- Exportar: SVG escuro, escuro transparente, claro transparente; PNG 1200 (`render_png.py` do skill `logo-design`, se existir). Versões mono, favicon e lockup com o nome quando pedido.
- Guardar o script que gera o final (reprodutível) e registar no `CLAUDE.md`: ficheiros finais, anatomia do símbolo (o que significa cada parte), o que foi rejeitado.
- Commit + push em cada ronda (`design/<projeto>/vNN-nome/`).

## O que falhou (não repetir)

- Desenhar logos do zero só por código: saem geométricos mas sem refinamento → usar IA para explorar, código para finalizar.
- 40 conceitos feitos à pressa; ícones literais (avião de banco de imagens) dentro de círculos/bilhetes.
- Três elementos separados; formas novas sem ligação ao base (monogramas, folhas, gotas).
- Só rodar/achatar/inclinar o símbolo; mostrar uma única opção.
- Cortes e linhas compridos demais ("sem sentido"); entalhes a meio do traço parecem erros.
- Reinterpretar frases curtas ("uma única coisa", "só a cauda") sem confirmar → na dúvida, uma pergunta `AskUserQuestion` com opções.
