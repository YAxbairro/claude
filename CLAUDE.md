# Conecta Diáspora 2027: regras de trabalho (memória)

## Estilo de design: OBRIGATÓRIO
- **Estilizado, minimalista, limpo, simples.** Poucos elementos, formas geométricas, traço uniforme, nada de detalhes supérfluos.
- Nada de coisas "coladas" por cima do logo, como ícones, aviões desenhados ou carimbos.
- O logo é UMA ÚNICA COISA: mesmo com duas partes, tem de ler-se como uma só forma. Sempre estilizado: o avião é SUGERIDO, nunca desenhado à letra (nada de silhueta de avião, nada de 3 elementos soltos).

## Como trabalhar com o pedido
- "Ajusta" / "adapta ligeiramente" quer dizer **pequenos ajustes à última versão de que o utilizador gostou**. Não é para recriar nem para inventar um conceito novo.
- "Adaptado" quer dizer melhorar o conceito existente, não estragá-lo. Também não quer dizer só adicionar ou retirar coisas.
- Nunca fugir do pedido. Na dúvida, mudar o mínimo.
- Ser rápido: mostrar imagens depressa e não planear demais.
- Ser proativo: não perguntar o que se pode fazer, por exemplo pesquisar a foto de um convidado.
- Antes de usar fal (geração por IA), avisar sempre.
- Recortes de pessoas (convidados): usar rembg `birefnet-portrait` + `pymatting.estimate_foreground_ml` (tira a auréola do fundo no cabelo). Antes de enviar, ver SEMPRE a borda do cabelo ampliada à resolução real.

## Logo (estado atual)
- O logo original está em `materiais/00-logo/`: dois arcos entrelaçados com pontas retas e um ponto lima no encontro. O arco de cima é creme e o de baixo é lima, sobre azul-marinho.
- Cores: navy `#012776`, lima `#ECFA4D`, creme `#FCF5E2`. Fontes: Anton e Inter.
- Nova direção: avião/embarque, a partir do logo original.
- CONFIRMADO pelo utilizador (escolha explícita): o logo TEM de ter o **símbolo original** (reconhecível) + **avião estilizado**, e o ponto de partida é o símbolo original. C/D e bilhete NÃO são obrigatórios.
- Mostrar sempre VÁRIOS conceitos, nunca um só.
- A última versão que "melhorou" está em `design/logo-exploracao/aviao-elo/`, variante A: o creme é o corpo com o rasto, o lima é a asa e o ponto fica no cruzamento.
- Atual: `design/logo-exploracao/aviao-virado/`: o MESMO símbolo virado 180º; o ponto passa a ser o nariz, os arcos de cima são as asas, a lente é o corpo e as pontas de baixo são a cauda.
- Rejeitado: `v6-refinado/` (avião literal + círculo/bilhete = 3 elementos). Rejeitado também: `v7-unico/`. Rejeitado também v9/v10 (só rodar/esticar não é design). ESCOLHIDO pelo utilizador: rascunho fal `v11-fal/brutos/g04-0.png` = símbolo original intacto + avião em espaço negativo (lente central = fuselagem, ponto = nariz, cortes diagonais nos arcos interiores = asas). Vetor em `v12-aviao-negativo/`. Antigo: `v9-original-aviao/` (original visto de frente como avião: laço = fuselagem, pontas = asas, ponto = cauda) (uma forma, 2 facetas curvas, avião de papel estilizado).
- Rejeitado: `aviao-cd/` (monograma CD visto de cima), porque fugiu do pedido.

## Logo APROVADO
- Símbolo final = v15 #12 (avião em espaço negativo + caudas em reta a descer + talão de bilhete). Ficheiros em `materiais/00-logo/aviao/`. Skill com todas as regras e o script: `.claude/skills/conecta-design/`.

## Google Drive (entregas)
- Pasta do cliente: https://drive.google.com/drive/folders/1zAjYw2jPYzosC5Ie7o8lqaem_dbUn2mq
  - `01 Logo/` (Símbolo, Logo horizontal, Logo vertical, todas-as-versoes.png) · `02 Instagram/` (01 lançamento, 02 o que é, `03 Carrossel/` 1–6, `04 Convidados/<nome>/` com os posts de cada convidado (Alzira Pinto, Ana Mileida Leal, Dilma Vieira, Ariana Fernandes Tavares, Painel I (carrossel), Painel II, Larissa Moreira (mestre de cerimónias)), `05 Local (carrossel)/` 1–3, `06 Local (panorâmica)/` 1–3 + completo, `07 Vídeo (motion)/` motion vertical da linha contínua, 720p por causa do limite de ~7 MB do conector; o 1080p fica em `design/motion/linha/`) · `03 Inscrição (QR)/` (QR + link; QR novo com o símbolo aprovado: post, story, só QR) · `04 Propostas de parceria/` (PDFs das propostas a patrocinadores) · `05 Crachás/` (A6, estilo cartão de embarque: PDFs A4 4 por folha para imprimir, oradores, em branco, verso com o programa). Gerador: `design/crachas/gerar.js` (os crachás com nomes de participantes não vão para o repositório).
- Cada peça nova aprovada: subir para a subpasta certa.

## Confirmação de inscrições (processo combinado)
- O utilizador avisa quando há novos inscritos. Eu: procuro no Gmail as notificações do Jotform (`from:noreply@jotform.com subject:"Conecta Diáspora 2027 — Inscrição"`) posteriores à última processada, leio cada uma com get_thread, gero o cartão com o nome e crio um rascunho por pessoa. **Não envio**: o utilizador revê e envia.
- Ferramenta: `design/confirmacao/gerar.js` (modelo, cores compatíveis com o Gmail, imagem embutida como `cid:att0`). A lista real (`participantes.json`, `saida-real/`) não vai para o repositório.
- Numeração dos cartões por ordem de inscrição. **Último Nº enviado: 062**. **063–069 em rascunho** (31/12). O e-mail do Nº 061 falhou (endereço inválido no formulário). O Nº 015 cancelou a 28/12. E-mail "Local confirmado" enviado a todos os 55 a 28/12 (3 PT em BCC + 1 FR). Última inscrição do Jotform processada: 30/12/2026, 13:22 UTC. O próximo é o 070. O 046 usa o e-mail de outra inscrita (incluído por decisão do utilizador). Se alguém escrever a dizer que se inscreveu mas não aparece no Jotform: confirmar e pedir para voltar a preencher https://form.jotform.com/263344011190041. Quem preenche o formulário em francês recebe o e-mail em francês (`"lingua": "fr"` em `participantes.json`). Confirmações de presença: respostas à thread "Inscrição confirmada". Inscrição repetida = mesma pessoa (mesmo nome e mesmo e-mail): ignorar. Pessoa diferente com o e-mail de outra (ex.: amiga/familiar): inscrever na mesma, com Nº próprio e `"nota"` em `participantes.json`.
- Versão atual (desde o 056): com local, hora e link do mapa (`config.json`: `local`, `quando`), e o link do grupo de WhatsApp.
- Quadro de inscritos (HTML privado, com e-mails): `saida-real/quadro-inscritos.html`, gerado por `saida-real/dashboard/gerar.py` a partir de `fichas.tsv` (fichas do Jotform) + `participantes.json`. Não vai para o repositório. A página com link (artefato, PÚBLICA) usa só a versão SEM e-mails: `saida-real/artefato/index.html`, gerada pelo mesmo `gerar.py`.

## Evento: local
- Câmara Municipal da Praia (CMP), Paços do Concelho, Plateau · segunda-feira, 4 JAN 2027 · 14h00. 14h00–18h00. Sala: **Salão do Munícipe** (confirmado nos convites oficiais da Fundação, 28/12). ATENÇÃO: os carrosséis 09 e 10 ainda dizem "Salão Nobre" — corrigir se o utilizador pedir. Mestre de cerimónias: Larissa Moreira (post `design/embarque-ticket/15-mc-larissa.js`, foto `img/painel1/larissa.png`). Programa (Fundação): 14h00 credenciação · 14h15 abertura · 14h30 conferência inaugural PRAIA EMPREENDE · 15h00 Painel I · 16h20 Painel II · 17h45 debate · 17h55 encerramento. Painel I: «Da Ideia à Conquista» (oradores: Ariana, Alzira, Dilma, António de Pina; moderação: Ana Mileida; carrossel `design/embarque-ticket/14-painel1.js`, fotos normalizadas em `img/painel1/`). Painel II (moderação: Mónica Tavares; o post dela segue o modelo dos posts do Painel II, em `design/painel2/painel.js`, e está na pasta Painel II do Drive): «Do Projeto ao Investimento: Instituições, Financiamento e Oportunidades para Empreender em Cabo Verde» (Pró-Capital e Pró-Empresa confirmaram, com representantes indicados nos e-mails da Fundação; Pró-Garante e CGD: PCA recusou, Fundação pediu substituto. Posts em `design/painel2/`; o da Pró-Garante ainda tem o nome antigo). Carrossel do local: `design/embarque-ticket/09-carrossel-local.js`; panorâmica (3 slides contínuos): `10-panorama-local.js`. Não inventar ruas/casas que não sejam do Plateau.
