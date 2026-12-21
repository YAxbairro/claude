# Projeto BRAVA: regras

Edifício BRAVA: 12 T3 (4 pisos × 3 casas), lojas no rés-do-chão e garagem com elevador. Fica no Palmarejo, Rua Ilha Brava, Praia, Cabo Verde. Este projeto contém a marca, a estratégia, a campanha e o material de venda.

## Leitura obrigatória antes de qualquer trabalho
`03-marca.md` (identidade e voz) · `02-estrategia.md` (posicionamento, preços, personas) · `06-pendentes.md` (o que ainda não é facto).

## Atualização (18 dez. 2026)
- O edifício chama-se **Edifício Reis**, assinatura **ImoAuto**. Logótipo em `marca/reis/`. Fica na rotunda da Av. da Independência, Bairro Cidadela, e já está em obra (rés-do-chão + 4 pisos). A marca "BRAVA" e a página `landing/` são anteriores e têm de ser adaptadas.
- As fotos reais estão no Drive (pasta "ap miki editado"); os prompts para o Gemini estão em `prompts-gemini/` (página com botões de copiar) e os resultados aprovados em `prompts-gemini/finais/`.
- **Fotos reais → prédio acabado:** o prédio mantém EXATAMENTE o tamanho, a posição e a perspetiva da foto; só recebe acabamentos, e a área envolvente é melhorada. O render serve só de referência de materiais. Validar sempre com sobreposição a 50% (original vs resultado). Se o prédio estiver longe ou pequeno na foto, recortar, editar o recorte e voltar a colar (`prompts-gemini/recortes/`). Outdoors fazem-se com projeção em perspetiva da arte, não com IA.
- **Mar:** do terraço vê-se mar real, como uma linha fina no horizonte. Pode ser mostrado assim; nunca aumentado.
- **Área envolvente (pedido do cliente):** nada de palha, capim seco, terra ou manchas amarelas no chão: tudo remodelado com jardim verde, gravilha e calçada. Não inventar estradas novas (na avenida só existe a estrada da frente). Para limpar sem mexer no prédio, editar o resultado já aprovado (não a foto original) e confirmar com sobreposição.
- **Terraços:** limpos e vazios (chão em pedra clara + guarda de vidro). Não mostrar nada que não esteja aprovado no projeto (móveis, vasos, piscina, luzes), até o cliente confirmar.

## Regras não negociáveis
1. **Verdade primeiro.**
   - Nunca exagerar a vista mar (só como na foto real do terraço: linha fina no horizonte) nem usar "luxo", "garantido" ou "rentabilidade garantida".
   - Nunca inventar reservas, áreas, preços ou prazos.
   - Tudo o que dependa de `06-pendentes.md` leva ⚠️ ou "a confirmar".
2. **Imagens geradas:**
   - Manter a arquitetura igual ao render original.
   - Contexto de Praia (acácias, palmeiras, casas coloridas, montes secos); pessoas cabo-verdianas.
   - Sem matrículas nem logótipos de carros, sem torres. Plantas verdes de clima seco (arbustos podados, agaves, acácias, palmeiras); nada seco ou amarelo.
   - Usar sempre "Imagem ilustrativa".
3. **Validar antes de entregar:**
   - Cada imagem gerada é vista e comparada com o original antes de ser usada; rejeitar e gerar de novo se a arquitetura mudar ou aparecer mar.
   - Cada peça gráfica é renderizada e revista: legibilidade, texto sobre caras, emendas.
4. **Marca:**
   - Paleta: Basalto `#1F1E1C`, Cal `#F3EFE8`, Madeira `#8C6446`, Oliva `#5F6B45`, Areia `#D9CBB6`; **Luz `#C8A46A` é o único acento**.
   - Tipografia: Cormorant Garamond (títulos, itálico na palavra emocional) + Manrope (texto).
5. **Kriolu:** só em vídeo, TikTok e conversa. Todo o texto em Kriolu é validado por um falante nativo antes de publicar.
6. **Língua de trabalho:** português (PT/CV).

## Estrutura
- `assets/renders-originais/`: renders recebidos, renomeados (A-oliva, B-grafite, C-terra, fachadas, garagem, lojas, wc)
- `assets/referencias-estilo/`: referências do cliente
- `assets/gerado/`: imagens geradas e aprovadas · `assets/video/`
- `marca/`: símbolo SVG e aplicações
- `campanha/posts.html`: fonte das 9 peças → `campanha/post-XX.jpg` (render com Playwright, 1080×1350)
- `landing/index.html`: página publicada (seletor, simulador, lista VIP). Configurar `WHATSAPP` e `RESERVADAS` no fim do ficheiro
- `ferramentas/fal_imagem.py`: gerar ou editar imagens (fal.ai; saldo esgotado a 18/12)
- `ferramentas/gemini_imagem.py`: o mesmo, com o Gemini Nano Banana Pro (o modelo que o cliente usa)

## Agentes disponíveis (`.claude/agents/`)
`brava-diretor-arte` (imagens e peças) · `brava-copywriter` (textos) · `brava-comercial` (preços, funil, guiões, objeções).

## Posts de localização (18 dez. 2026)
- Fonte: `campanha/localizacao/posts-localizacao.html` → `post-loc-1..4.jpg` com `node ferramentas/render_posts_loc.js`.
- Coordenada usada para o prédio: 14.9103, -23.5300 (lote a sudeste da Policlínica Santiago, marcado pelo cliente no Google Maps).
- Pontos e tempos vêm do Google Maps (via Firecrawl Maps, 18/12/2026): Policlínica Santiago ≈86 m, ENACOL Palmarejo-Cidadela ≈140 m, Farmácia Universal ≈195 m, Calú & Ângela ≈307 m (linha reta); de carro sem trânsito: Escola Portuguesa 3 min, Praia Shopping 4, Quebra Canela 5, Uni-CV 7, Plateau 8, Aeroporto 14.
- Mapas: satélite Esri World Imagery e Esri Dark Gray (`ferramentas/mapa_tiles.py`); manter sempre o crédito no post.
- Efeito "só o prédio a cores": pedir ao Gemini o efeito seletivo sobre a foto final e confirmar com sobreposição que nada mexeu.

## Flyers (21 dez. 2026)
- As referências do cliente (`assets/referencias-estilo/`) são **guia de estilo** (luz, composição, tipografia, tom), nunca para recriar as cenas. As ideias têm de ser próprias do Edifício Reis, com as nossas fotos e renders.
- O cliente quer flyers desenhados (título + logótipo + composição), não só fotografias. Evitar o ar de "feito por IA" (sem Cormorant com itálico dourado, sem contrastes pesados).
- Fonte: `campanha/flyers/flyers.html` → `node ferramentas/render_flyers.js`. Tipografia aprovada: **só Montserrat**, títulos em MAIÚSCULAS, contraste por espessura (300 / 800). Nunca misturar itálico com normal nem usar serifas (o cliente vê isso como "ar de IA"). O texto é sempre composto em HTML, nunca gerado por IA.
- O cliente não quer texto "colado por cima": cada título tem de fazer parte da imagem (atrás do prédio ou dos montes, nos quadros da sala, na etiqueta do presente, escrito na maquete, num bloco próprio entre fotos).
- Cada flyer leva a chamada "Pré-venda aberta · Envie-nos mensagem" (ou equivalente); informação útil nunca abaixo de 15 px (lê-se no telemóvel).
- Retoques de fundo sem IA (cabo no céu, nomes de ruas no mapa): `ferramentas/limpar_fundos.py`.
- 2.ª série (11 a 21): uma só ideia por flyer, com o texto dentro da cena (asfalto, talão, parede, luz, botões). Calendário e descrições em `campanha/flyers/legendas-serie-2.md`; cenas em `fundos/n*.jpg` (prompts em `prompts/p11..p21.txt`). `node ferramentas/render_flyers.js 12 16` faz só esses números.

## Vídeos (21 dez. 2026)
- O cliente não quer gastar créditos: **primeiro em 2D com código (custo zero)**. Vídeo por IA (Gemini Omni, ~0,10 $/s em 1080p, 0,023 $/s em 360p) só com autorização, e a começar em 360p.
- Fonte: `campanha/videos/*/` com `seek(t)`; gravar com `ferramentas/render_video.js` (`--frames 1,3,8` para rever). Descrições e comandos em `campanha/videos/legendas-videos.md`.
- Texto essencial entre y=200 e y=1650 (em 1920), por causa dos botões do Reels e do TikTok. Desfocar matrículas das fotos reais.
