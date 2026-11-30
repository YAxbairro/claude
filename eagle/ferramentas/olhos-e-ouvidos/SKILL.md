---
name: olhos-e-ouvidos
description: Analisa um vídeo a fundo (imagem, cortes, cores, ritmo, música, fala) a partir de um link do YouTube, Instagram, TikTok ou de um ficheiro. Usar quando o Yax manda um vídeo para o Eagle aprender uma técnica, estudar uma referência ou analisar um concorrente.
---

# Olhos e Ouvidos — análise completa de vídeo

Não basta ler a transcrição. Esta skill **vê** e **ouve** o vídeo.

## Passo 1 — desmontar o vídeo (script)

```bash
python eagle/ferramentas/olhos-e-ouvidos/analisar_video.py "<link ou ficheiro>" --saida eagle/analises
```

Opções:
- `--fps 2` → mais frames por segundo, para vídeos rápidos (reels, motion design). O default é 1.
- `--whisper medium` → transcrição mais precisa (crioulo, sotaques). O default é `small`.

O script produz, numa pasta `eagle/analises/<nome>/`:

| Ficheiro | O que tem |
|---|---|
| `relatorio.md` | Resumo: planos, ritmo de edição, cortes em cima da batida, paletas, BPM, picos de energia, silêncios, transcrição com tempos |
| `dados.json` | Os mesmos dados em bruto |
| `frames/` | 1 frame por plano (cena) |
| `folhas/` | Folhas de contacto: grelhas de 16 frames com o tempo marcado (1 por segundo) |
| `audio.wav` | O som extraído |

## Passo 2 — ver e ouvir (o Claude)

1. Ler o `relatorio.md`.
2. **Abrir TODAS as folhas de contacto** com a ferramenta Read. É aqui que se vê movimento de câmara, transições, texto no ecrã, tipografia, enquadramento, color grading e estilo.
3. Abrir frames de cenas específicas quando é preciso mais detalhe.
4. Cruzar a imagem com o som: o que acontece no ecrã nos picos de energia, nos silêncios e nas batidas.

## Passo 3 — escrever a análise

Estrutura obrigatória:

1. **Resumo**: o que é o vídeo e para quem é.
2. **Gancho (0–3 s)**: o que prende a atenção, visual e sonoramente.
3. **Estrutura**: atos e momentos, com timestamps.
4. **Edição**: ritmo, tipos de corte e transições, sincronia com a música.
5. **Imagem**: enquadramentos, movimentos de câmara, paleta, luz, color grading.
6. **Tipografia e motion**: fontes, animações de texto, legendas.
7. **Som**: música (BPM, energia), efeitos sonoros, voz, silêncios usados como ferramenta.
8. **Técnicas reutilizáveis**: lista prática de "como replicar isto" (no Premiere, After Effects, CapCut, Remotion ou HyperFrames).
9. **Aplicação à ABI / clientes**: como usar isto no nosso trabalho.

Guardar a análise final em `eagle/aprendizagens/<tema>/<nome-do-video>.md`. Se a técnica for reutilizável, acrescentá-la ao ficheiro-índice `eagle/aprendizagens/<tema>/TECNICAS.md`.

## Regras

- Não inventar o que não se vê nem se ouve. Se uma folha não mostra um detalhe, abrir o frame ou correr de novo com `--fps` mais alto.
- Os números do relatório (BPM, cortes) são estimativas automáticas. Confirmá-los visualmente antes de afirmar algo.
- Os vídeos descarregados são só para estudo interno. Não se republica conteúdo de terceiros.

## YouTube na cloud: análise COMPLETA ✅ (o método principal)

1. Firecrawl Alexandria, provider `youtube`, capability `read`, com `{"url": "<link>", "formats": ["video", "audio"]}`. Devolve links temporários (1 hora) para o **MP4 completo** e o **MP3**. Custa cerca de 9 créditos Firecrawl.
2. Descarregar o MP4 com curl logo, antes de o link expirar, e correr:
   `python eagle/ferramentas/olhos-e-ouvidos/analisar_video.py <ficheiro.mp4> --saida eagle/analises`
   - Num vídeo longo com transcrição já obtida pelo `youtube-com/videos/video_transcript`, juntar `--sem-transcricao` para poupar tempo.
3. Para o gancho (0–20 s), fazer uma folha extra a 4 frames/segundo. É onde está quase toda a técnica.

## Modo leve (só storyboard + transcrição, sem gastar créditos de vídeo)

1. **Fala e metadados:** Firecrawl Alexandria, provider `youtube-com`:
   - `videos/video_transcript` com `{"video_id": "..."}` → transcrição com tempos;
   - `videos/video_details` com o mesmo input → título, views, likes, capítulos.
2. **Imagem:** obter a página do vídeo pelo `firecrawl_scrape` (formato `rawHtml`), guardá-la num ficheiro e correr:
   `python eagle/ferramentas/olhos-e-ouvidos/storyboard_youtube.py <id> --html pagina.html --saida eagle/analises`
   → cerca de 100 frames oficiais do YouTube (1 a cada ~10 s), em folhas de contacto.
3. Ver as folhas e cruzá-las com a transcrição. Escrever a análise com a mesma estrutura.
4. **Declarar sempre a limitação:** sem som (música, efeitos) e sem os detalhes entre frames.

Exemplo feito: `eagle/aprendizagens/conteudo-hooks/kallaway-4-erros-hooks.md`

## Instagram (reels e posts): análise COMPLETA também na cloud ✅

1. Firecrawl Alexandria:
   - para um post: `scrapecreators` → `instagram/post` com `{"url": "<link do reel>"}`;
   - para os últimos posts de uma conta: `instagram/user-posts` com `{"handle": "..."}`.
   A resposta traz o `video_url` (o MP4 direto), a legenda, os likes, os comentários e as visualizações.
2. Passar esse `video_url` ao script, que descarrega o MP4 e faz a análise toda (imagem + som):
   `python eagle/ferramentas/olhos-e-ouvidos/analisar_video.py "<video_url>" --fps 2 --saida eagle/analises`
3. ⚠️ **Crioulo:** o Whisper não conhece o crioulo cabo-verdiano. Transcreve-o como português "estragado". Pedir sempre ao Yax a letra ou o texto certo, e nunca citar a transcrição como se fosse exata.
4. O link do MP4 expira ao fim de alguns dias. Usá-lo logo.

## Alternativa: Gemini

Com créditos no Gemini, ele também "vê" vídeos do YouTube diretamente, sem descarregar (amostra 1 frame/s + áudio). Serve para uma segunda opinião rápida. O método acima é mais detalhado e não depende de créditos.

## Requisitos (instalar uma vez no PC)

```bash
pip install -r eagle/ferramentas/olhos-e-ouvidos/requirements.txt
```

Também é preciso o **ffmpeg** instalado: `winget install ffmpeg` no Windows, `brew install ffmpeg` no Mac.
