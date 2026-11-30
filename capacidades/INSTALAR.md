# Capacidades: estado e instalação

> Atualizado a 30/11/2026. Só capacidades externas (ligações, skills, plugins). A estrutura interna do Eagle (CEO, andares, agentes) fica para depois.

## 1. Já funciona (testado)

| Capacidade | Como | Testado |
|---|---|---|
| **Analisar vídeos do YouTube** (imagem + som) | Firecrawl `youtube/read` (vídeo + áudio) + `analisar_video.py` | ✅ Kallaway, 15 min, 1080p |
| **Analisar reels e posts do Instagram** | ScrapeCreators `instagram/post` → MP4 + análise | ✅ Reel "Yax to toast" |
| **Analisar vídeos do TikTok** | ScrapeCreators `tiktok/search-videos` / `tiktok/video` → MP4 | ✅ Download de vídeo completo (2:53, 720×1280, com som) |
| **Publicar e agendar nas redes** | Metricool: IG @yax_afroberd, FB, TikTok, YouTube, Pinterest | ✅ Leitura · ✅ rascunho com imagem criado (30/11) · ⏳ falta uma publicação real · ⚠️ o conector **não consegue apagar** posts: apagar à mão na app Metricool |
| **Pesquisa web, scraping, dados** | Firecrawl | ✅ |
| **Design** | Canva, Figma | ✅ ligados |
| **Apresentações / docs** | Gamma | ✅ ligado |
| **Sites** | Vercel (deploy), Supabase (base de dados), Jotform (formulários) | ✅ ligados |
| **Vídeo e áudio** | Epidemic Sound (música), fal.run (modelos de imagem e vídeo) | ✅ ligados · fal.run: imagem testada, **vídeo e voz ainda por testar** |
| ⚠️ **HyperFrames e Higgsfield** | Conectores ligados, mas com limites | O HyperFrames **não cria vídeos a partir do Claude Code** (só no claude.ai; no PC precisa das skills locais `npx skills add heygen-com/hyperframes`). O conector Higgsfield **não gera** media: só vê o que já foi gerado e importa ficheiros. |
| **Google** | Drive, Gmail, Calendar | ✅ ligados |

⚠️ O conteúdo de terceiros é descarregado só para estudo interno. Não se republica.

## 2. Plugins e skills verificados, prontos a instalar

Antes de recomendar, cada repositório foi clonado e lido:
- procurei código perigoso (`curl | bash`, `eval`, acesso a chaves SSH/AWS, envio de dados para servidores desconhecidos);
- vi que hooks (automatismos) trazem;
- vi para que servidores ligam.

| # | Plugin | Repositório | O que dá à agência | Veredito da verificação |
|---|---|---|---|---|
| 1 | **example-skills** (Anthropic, oficial) | `anthropics/skills` | `frontend-design` (sites premium, sem ar genérico), `brand-guidelines`, `canvas-design`, `theme-factory`, `webapp-testing` (testa sites no browser), `web-artifacts-builder`, `skill-creator` | ✅ Seguro. Oficial da Anthropic. |
| 2 | **marketing-skills** (53 skills) | `coreyhaines31/marketingskills` | Copywriting, CRO, anúncios, criativos de anúncios, e-mails, social, vídeo, pricing, lançamentos, psicologia de marketing, SEO, schema, análise de concorrentes, marketing plan | ✅ Seguro. Os scripts só falam com APIs conhecidas (Semrush, LinkedIn, Hotjar, Plausible…) e só quando lhes dás uma chave. Sem hooks. |
| 3 | **claude-seo** (29 skills + 20 sub-agentes) | `AgriciDaniel/claude-seo` | Auditoria SEO completa, SEO técnico, local SEO (Google Maps, importante para PMEs), schema, conteúdo, backlinks, GEO (aparecer em respostas de IA), sitemap, hreflang | ✅ Seguro, com uma nota: traz **1 hook** que corre depois de cada edição de ficheiro e só valida o schema JSON-LD em ficheiros web. É inofensivo. Os servidores são Google, Bing, Moz e schema.org. As extensões pagas (DataForSEO, Ahrefs) são opcionais. |
| 4 | **wshobson/agents** (só os relevantes) | `wshobson/agents` | `ui-design`, `brand-landingpage`, `content-marketing`, `social-publishing`, `seo-content-creation`, `avoid-ai-writing` (tira o "ar de IA" aos textos), `frontend-mobile-development` | ✅ Seguro. O repositório é enorme (185 skills, ~800 agentes); **instala só estes**. Os 2 plugins com hooks (`protect-mcp`, `review-agent-governance`) **não** estão na lista. |
| 5 | **illustrate** | `code-katz/claude-illustrate-skill` | Logótipos, wordmarks, favicons e ícones em SVG, que ele próprio abre e inspeciona em vários tamanhos. Ilustração raster via backend ligado (fal.run). | ✅ Seguro. É só 1 ficheiro de instruções, sem código. |
| 6 | **agent-office** (opcional, para depois) | `GENERAL009/Agent-Office` | Escritório 3D no browser onde se vê cada agente a trabalhar em direto: o que lê, que comandos corre, e fica vermelho quando falha. Serve para vigiar os agentes e para gravar conteúdo ("vê a minha agência de IA a trabalhar"). | ✅ Seguro, com notas. Traz **hooks em todos os eventos** do Claude Code. Enviam um resumo curto (caminho do ficheiro, comando e prompt cortados a ~200 caracteres) **só para um servidor no próprio PC** (127.0.0.1), que não fica visível na rede. Não lê chaves nem passwords. O escritório grátis pergunta a localização aproximada por IP (ipapi.co / ipwho.is) para pôr o sol à hora certa. **Só funciona no PC, não na cloud.** A versão premium precisa do pack Synty POLYGON Office (~25–50 USD) e do Blender. |

| 7 | **logo-design** ⭐ | `kaankiziltug/logo-design-skill` | Processo completo de logótipo: brief, conceitos, construção SVG geométrica, testes, apresentação e manual. Traz uma **biblioteca de 1400+ logos** classificados para pesquisa. É o mais útil para a ABI e para os clientes de branding. | ✅ Seguro. Os scripts são Python local e só convertem SVG em PNG (rsvg/inkscape/browser). Não fazem pedidos à internet. ~24 MB. |
| 8 | **motion-3d-por-referencia** ⭐ | `Felpborges/motion-3d-por-referencia` | Motion graphics 3D em three.js a partir de uma referência, com um Atlas de 18 estilos. Em português. Resolve parte do "criar vídeo" que nos falta. | ✅ Seguro. O instalador só copia 2 pastas para `~/.claude/skills`. Os scripts são locais. Precisa de node, python3 (numpy, pillow, scipy) e ffmpeg. |
| 9 | **emil** (Emil Kowalski) | `emilkowalski/skills` | Animação e polimento de interfaces (sites e apps): animate, gestures, improve-animations, revisão de design. | ✅ Seguro. Só ficheiros de texto, sem código nem hooks. |
| 10 | **impeccable** (Paul Bakaus) | `pbakaus/impeccable` | 24 comandos de design para sites: `/impeccable polish`, `audit`, `critique`. Apanha o "ar de IA" antes de entregar. | ⚠️ Seguro, mas mais pesado. Traz **3 hooks** (início da sessão, depois de cada edição, fim) que correm um programa compilado, descarregado do GitHub do autor e verificado por checksum. Instalar só quando começarmos a fazer sites. |
| 11 | **CGE Lite** (Shane Hummus, zip do Drive) | — | 6 skills de YouTube: ideias, guião, título + miniatura + intro, pós-upload, lançamento, monetização. | ✅ Seguro (só texto). ⚠️ Cada skill **acaba com publicidade** aos cursos do autor ("Save your seat here…"). Se as usarmos, apago esse parágrafo antes de instalar. |

`three.js` (do documento "skills") não é uma skill: é a biblioteca 3D que a skill motion-3d usa.

### Comandos (no Claude Code do PC, um de cada vez)

```
/plugin marketplace add anthropics/skills
/plugin install example-skills@anthropic-agent-skills

/plugin marketplace add coreyhaines31/marketingskills
/plugin install marketing-skills@marketingskills

/plugin marketplace add AgriciDaniel/claude-seo
/plugin install claude-seo@agricidaniel-claude-seo

/plugin marketplace add wshobson/agents
/plugin install ui-design@claude-code-workflows
/plugin install brand-landingpage@claude-code-workflows
/plugin install content-marketing@claude-code-workflows
/plugin install social-publishing@claude-code-workflows
/plugin install seo-content-creation@claude-code-workflows
/plugin install avoid-ai-writing@claude-code-workflows
/plugin install frontend-mobile-development@claude-code-workflows

/plugin marketplace add kaankiziltug/logo-design-skill
/plugin install logo-design@logo-design-skill

/plugin marketplace add emilkowalski/skills
/plugin install emil@emilkowalski

# Só quando começarmos a fazer sites:
/plugin marketplace add pbakaus/impeccable
/plugin install impeccable@impeccable

# Opcional, só quando os agentes do Eagle existirem:
/plugin marketplace add GENERAL009/Agent-Office
/plugin install agent-office@agent-office
```
(Para o servidor do escritório não arrancar sozinho em cada sessão, definir a variável `AGENT_OFFICE_AUTOSTART=0` e abri-lo só com `/agent-office:office`.)

A skill **illustrate** instala-se assim (Windows: a pasta é `%USERPROFILE%\.claude\skills\illustrate`):
```bash
mkdir -p ~/.claude/skills/illustrate
curl -fsSL https://raw.githubusercontent.com/code-katz/claude-illustrate-skill/main/SKILL.md -o ~/.claude/skills/illustrate/SKILL.md
```

A skill **motion-3d-por-referencia** instala-se com o instalador do repositório (Windows: `instalar.bat`):
```bash
git clone https://github.com/Felpborges/motion-3d-por-referencia.git
cd motion-3d-por-referencia && ./instalar.sh
```

Depois, reiniciar o Claude Code e confirmar com `/plugin` (lista o que ficou instalado).

### Ferramenta própria (já no repositório)
- **Olhos e Ouvidos** (`eagle/ferramentas/olhos-e-ouvidos/`):
  ```bash
  pip install -r eagle/ferramentas/olhos-e-ouvidos/requirements.txt
  ```
  Também precisa do **ffmpeg**: `winget install ffmpeg` (Windows) ou `brew install ffmpeg` (Mac).

## 3. O que só o Yax pode fazer (logins, créditos, chaves)

| Prioridade | O quê | Onde | Para quê |
|---|---|---|---|
| 🔴 Alta | **Créditos no Gemini** | ai.studio/projects → Billing | Segunda opinião em vídeo; gerar e analisar imagens |
| ✅ Feito | Rascunho de teste no @yax_afroberd | — | O rascunho funciona; falta uma publicação real |
| 🟠 Média | **Login nos conectores já instalados** | claude.ai → Definições → Conectores | **Ahrefs** (SEO), **Klaviyo** (e-mail), **HubSpot** (CRM), **Notion**, **Slack**, **Calendly**, **ClickUp/Monday** (gestão de projetos). Ligar só os que se usam. |
| 🟠 Média | **Meta Ads** e **Google Ads** | Conectores oficiais (MCP) | Anúncios pagos de clientes (Meta Ads gere; o Google Ads é só leitura) |
| 🟡 Baixa | **DataForSEO** (pago por uso, barato) | dataforseo.com → API | Pesquisa de palavras-chave e SERP real para o claude-seo |
| 🟡 Baixa | **21st.dev Magic** (chave grátis) | 21st.dev | Componentes de UI premium para sites |
| 🔜 Futuro | **Telemóveis virtuais** (GeeLark) | geelark.com | Gerir várias contas de clientes |

## 4. Custos a ter em conta
- **Firecrawl:** ~9 créditos por vídeo do YouTube, ~2 por reel, ~1 por pesquisa. Ver o saldo em firecrawl.dev.
- **Metricool:** o plano grátis tem limites de marcas e de posts. Com clientes, passar ao plano pago.
- **Gemini, DataForSEO e fal.run:** pagos por uso.
