# EAGLE BUILDING: Stack de capacidades (v1)

> **Para o Eagle (CEO) que estiver a ler isto:** este documento foi preparado pelo Claude na cloud, a 30/11/2026, enquanto o Yax estava fora. Contém a pesquisa de ferramentas, skills, conectores e repositórios para a agência funcionar a sério. Lê tudo, compara com o que já tens instalado no PC e propõe ao Yax a ordem de instalação. **Não instales nada sem a aprovação do Yax**, e lê sempre o `SKILL.md` ou o código de qualquer skill ou MCP de terceiros antes de o instalar.

---

## 0. Como a agência funciona

- **Yax (humano):** contacto com clientes, aprovação de entregas e pagamentos. Fala só com o CEO.
- **CEO (Eagle):** recebe o pedido, divide em tarefas, distribui pelos andares, junta os resultados e apresenta-os ao Yax para aprovação.
- **10 andares, 53 agentes:** cada andar tem uma responsabilidade. *(A estrutura exata dos andares está no PC do Yax. Este documento não a altera, só lhe dá ferramentas.)*
- Corre no PC do Yax e também na cloud (Claude Code na web).
- **Primeiro cliente interno: rebranding da Afro-Berdiano Image (ABI).**

Sugestão de mapeamento técnico (para confirmar com a estrutura existente):

| Conceito do prédio | Peça no Claude Code |
|---|---|
| CEO | Sessão principal + `CLAUDE.md` com as regras da agência |
| Agentes de cada andar | Subagentes em `.claude/agents/<andar>-<funcao>.md` |
| Conhecimento de cada andar | Skills em `.claude/skills/` |
| Ferramentas externas | Servidores MCP (`claude mcp add ...`) |
| Prédio visual | `claude-office` (ver secção 9) |

---

## 1. Ver vídeos do YouTube (aprender técnicas)  ⭐ PRIORIDADE 1

✅ **Construído e testado a 30/11:** skill própria **Olhos e Ouvidos** (`eagle/ferramentas/olhos-e-ouvidos/`). Faz o seguinte:
- descarrega o vídeo (YouTube, IG, TikTok…);
- deteta cada corte;
- tira frames (1 por plano + 1 por segundo) e monta folhas de contacto, que o Claude **vê**;
- extrai a paleta de cores, o brilho e o contraste por cena;
- analisa o som: BPM, batidas, picos e silêncios;
- mede quantos cortes caem em cima da batida;
- transcreve a fala com timestamps (Whisper local, grátis).

Corre no PC **e na cloud**. Na cloud:
- YouTube: o vídeo vem pelo Firecrawl (`youtube/read`, formatos video+audio);
- Instagram: o vídeo vem pelo ScrapeCreators (`video_url`).

Ver `SKILL.md` lá dentro.

Outras opções:

| Opção | O que faz | Custo | Instalação |
|---|---|---|---|
| **Gemini API** (recomendado) | **Vê o vídeo de verdade**: imagem, áudio, cortes, cores e texto no ecrã. Basta passar o link do YouTube. | Pago por uso. ⚠️ **Os créditos acabaram** (testado a 30/11). Carregar em ai.studio/projects | Já ligado na cloud. No PC: chave em `GEMINI_API_KEY` |
| TranscriptAPI MCP | Transcrição, pesquisa no YouTube, canais e playlists (12 ferramentas) | 100 créditos grátis, depois pago | `claude mcp add --transport http --scope user transcriptapi https://transcriptapi.com/mcp --header "Authorization: Bearer <KEY>"` |
| YouTube skills (ZeroPointRepo) | O mesmo serviço, em forma de skill | Igual | `npx skills add ZeroPointRepo/youtube-skills --skill youtube-full` |
| `hancengiz/youtube-transcript-mcp` | Só a transcrição, local | Grátis | github.com/hancengiz/youtube-transcript-mcp |

**Porquê o Gemini:** uma transcrição só diz o que se *fala*. Para aprender edição, motion design ou estilo visual, é preciso *ver*. Fluxo sugerido: o Yax manda o link → o agente de pesquisa pede ao Gemini uma análise técnica → guarda o resultado como conhecimento numa skill do andar certo (`.claude/skills/aprendizagens/<tema>.md`).

---

## 2. Publicar nas redes sociais  ⭐ PRIORIDADE 1

| Opção | Plataformas | Custo | Notas |
|---|---|---|---|
| **Postiz** (recomendado) | 30+ (Instagram, Facebook, TikTok, LinkedIn, X, YouTube, Threads…) | **Open source**: grátis se auto-alojado, ou plano cloud pago | Servidor MCP oficial, login OAuth. postiz.com/mcp |
| Blotato | 11 (inclui IG, FB, TikTok, YouTube, LinkedIn) | Desde 29 $/mês | MCP em `mcp.blotato.com/mcp`. Também responde a comentários e DMs de IG/FB |
| Metricool | Principais redes | **O MCP funciona no plano grátis** | Bom para começar sem gastar |
| Zernio / bundle.social | 15 plataformas, incluindo WhatsApp e Google Business | Pago | API para quando houver muitos clientes |

✅ **Ligado a 30/11: Metricool** (marca `yanicksilva1`, id 8458926, fuso Atlantic/Cape_Verde).
- Redes: Instagram **@yax_afroberd** (a conta principal, onde se trabalha tudo), Facebook, TikTok `yanicksilva1`, YouTube e Pinterest `yanicksilva`.
- Leitura e agenda verificadas. Falta o primeiro teste de publicação (em rascunho, com aprovação do Yax).
- As métricas ainda estavam a sincronizar.

**Requisitos do lado do Yax:**
- Instagram em conta **Profissional** (Business ou Criador), ligada a uma **Página do Facebook**.
- Fazer login uma vez no serviço escolhido e ligar as contas da ABI (IG, FB, YouTube, TikTok, LinkedIn).

**Regra da agência:** nada é publicado sem a aprovação do Yax. O agente agenda e o Yax aprova (ou dá aprovação permanente a tipos de post definidos).

---

## 3. Telemóveis virtuais (futuro, fase 3)

| Opção | O que é | Notas |
|---|---|---|
| **GeeLark** | Telemóveis Android na cloud + perfis de browser | Tem **API, CLI e servidor MCP** (lançado em out/2026). Feito para gerir contas sociais |
| mobilerun.ai | Telemóveis Android e iOS reais para agentes | API, SDK e MCP |
| `mobile-next/mobile-mcp` | Controla emuladores ou telemóveis ligados ao PC | Grátis, local: `npx -y @mobilenext/mobile-mcp@latest` |

⚠️ **Atenção:** o Instagram, o TikTok e outras redes banem contas que detetam como automatizadas ou múltiplas. Usar apenas em contas próprias ou de clientes, com consentimento, e com ritmo humano. Isto deve ficar escrito nas regras do CEO.

---

## 4. Sites e landing pages premium  ⭐ PRIORIDADE 2

O objetivo é fugir do "AI slop" (sites de IA que parecem todos iguais).

| Ferramenta | Papel | Instalação |
|---|---|---|
| **Skills oficiais da Anthropic** (`frontend-design`, `webapp-testing`, `canvas-design`, `brand-guidelines`) | Direção estética forte; o Claude tira screenshots do próprio site, critica e corrige | `/plugin marketplace add anthropics/skills` |
| **21st.dev Magic MCP** | Mais de 10 000 componentes React/Tailwind feitos por designers reais | Criar chave em 21st.dev/mcp · github.com/21st-dev/magic-mcp |
| shadcn/ui + Motion + GSAP | Base de componentes e animações de nível Awwwards | Dependências npm do projeto |
| **Playwright** | "Olhos" do agente: vê o site, compara e itera | Já incluído no Claude Code cloud. No PC: `npm i -D playwright` |
| **Figma MCP** ✅ já ligado | Design ↔ código nos dois sentidos | — |
| **Vercel MCP** ✅ já ligado | Publicar os sites (deploy, domínios) | — |
| **Supabase MCP** ✅ já ligado | Base de dados, formulários, CRM simples | — |

---

## 5. Brand design e rebranding  ⭐ PRIORIDADE 2 (para a ABI)

| Ferramenta | Papel |
|---|---|
| `code-katz/claude-illustrate-skill` | Logos e ícones em **SVG verdadeiro**, testados a 16 px (favicon), sem gerador de imagem |
| Recraft (MCP remoto) | O único gerador que produz vetores SVG reais. Pago por geração |
| **Canva** ✅ já ligado | Kits de marca, templates, posts, exportação |
| **Plugin brand-voice** ✅ já instalado | Gera e aplica as diretrizes de voz da marca |
| Gemini imagem / **fal.run** ✅ ligado | Imagens, mockups, fotos de produto (o Gemini precisa de créditos) |
| **Gamma** ✅ já ligado | Apresentação do rebranding para o cliente |

---

## 6. SEO  (PRIORIDADE 3)

| Ferramenta | Papel | Custo |
|---|---|---|
| `AgriciDaniel/claude-seo` | 12 sub-skills e 6 subagentes, incluindo GEO (aparecer nas respostas de IA) | Grátis |
| **DataForSEO MCP** | Dados reais: SERP, palavras-chave, backlinks, on-page, Google Maps (negócios locais) | Pago por chamada (barato) |
| `AminForou/mcp-gsc` | Google Search Console dos sites dos clientes | Grátis |
| Ahrefs (plugin de marketing) | Já configurado, **falta autenticar** | Plano Ahrefs |

```bash
claude mcp add dfs-mcp --env DATAFORSEO_USERNAME=<user> --env DATAFORSEO_PASSWORD=<pass> -- npx -y dataforseo-mcp-server
```

---

## 7. Anúncios pagos  (PRIORIDADE 3)

| Ferramenta | O que faz |
|---|---|
| **Meta Ads MCP oficial** (`mcp.facebook.com/ads`) | Lê relatórios, cria e edita campanhas de FB e IG (anúncios novos começam pausados). Definir limites em Meta Business Suite → Definições → Integrações → Ads MCP server |
| **Google Ads MCP oficial** | Só leitura (relatórios GAQL) |

---

## 8. Skills de marketing (conhecimento dos andares)

| Repositório | Conteúdo |
|---|---|
| `coreyhaines31/marketingskills` | Cerca de 23 skills: CRO, copy, SEO, email, social, ads, growth. `npx skills add coreyhaines31/marketingskills` |
| `thatrebeccarae/claude-marketing` | 56 skills com benchmarks e checklists (paid media, SEO, e-commerce, CRO, analytics) |
| `wilwaldon/claude-code-content-marketing-toolkit` | Lista curada de skills, MCPs e stacks recomendados |
| `blader/humanizer` | Tira o "tom de IA" dos textos |

E para os agentes/subagentes:

| Repositório | Conteúdo |
|---|---|
| `wshobson/agents` | 184 agentes, 16 orquestradores multi-agente e 150 skills em 78 plugins. Inclui `agent-teams` (equipas em paralelo) |
| `VoltAgent/awesome-claude-code-subagents` | Mais de 150 subagentes. Os mais úteis aqui: `voltagent-biz`, `voltagent-research`, `voltagent-meta` (orquestração) |

```
/plugin marketplace add wshobson/agents
/plugin marketplace add VoltAgent/awesome-claude-code-subagents
```

> Não instalar tudo. Escolher por andar. Agentes a mais enchem o contexto e baralham o CEO.

---

## 9. O prédio visual

| Projeto | Porque encaixa |
|---|---|
| **`paulrobello/claude-office`** | Simulação em pixel art com **prédio de vários andares**, escritório por andar e troca automática de sessão. É praticamente o conceito do Eagle |
| `W17ant/Claude-Office` | Escritório isométrico; os agentes aparecem, sentam-se nas secretárias e conversam num chat estilo Slack |
| Pixel Agents (extensão VS Code, 100 mil instalações) | Versão simples dentro do VS Code |

Plano: começar pelo `paulrobello/claude-office` e adaptar os andares e os nomes aos 10 andares e 53 agentes do Eagle.

---

## 10. Vídeo e áudio (ABI é um estúdio de vídeo)

| Ferramenta | Estado |
|---|---|
| Remotion (skill `remotion-best-practices`) | ✅ já no repositório `claude` |
| HyperFrames (HeyGen) | ✅ ligado |
| Higgsfield AI | ✅ ligado (só consulta, não gera) |
| Epidemic Sound | ✅ ligado (música e efeitos licenciados) |

---

## 11. Já ligado na conta do Yax (verificado a 30/11/2026)

✅ **Funcionam:** Metricool (redes sociais), Google Drive, Gmail, Google Calendar, Canva, Figma, Gamma, Vercel, Supabase, Jotform, HyperFrames, Higgsfield, Epidemic Sound, Hugging Face, Firecrawl (pesquisa web e scraping), fal.run.
⚠️ **Ligado mas sem créditos:** Gemini API.
🔒 **Instalados mas falta login** (claude.ai → Definições → Conectores): Notion, Slack, Ahrefs, Klaviyo, HubSpot, Calendly, ClickUp, Monday, Linear, Asana (este com erro de autenticação), entre outros.
✅ **Plugins já instalados:** marketing, brand-voice, design, sales, operations, productivity, data, enterprise-search, pdf-viewer.

---

## 12. Plano de ação

**Fase 1 (já, enquanto o Yax está fora):** este documento ✅

**Fase 2 (quando o Yax chegar a casa, cerca de 1 hora):**
1. Pôr este ficheiro na pasta do Eagle e pedir ao CEO para o ler.
2. Carregar créditos no Gemini e criar uma chave para o PC.
3. Escolher a ferramenta de redes sociais (Postiz ou Metricool) e ligar as contas da ABI.
4. Instalar: skills oficiais da Anthropic, `marketingskills`, `claude-illustrate-skill` e o MCP do YouTube.
5. Ligar o Remote Control (app Claude → Settings → Claude Code → Remote Control) na pasta do Eagle, para que o Claude na cloud trabalhe nela quando o PC estiver ligado.
6. Pôr a pasta do Eagle num repositório privado do GitHub, para que a cloud e o PC partilhem tudo, mesmo com o PC desligado.

**Fase 3:** começar o rebranding da ABI (ver secção 13).

**Fase 4:** SEO, anúncios, prédio visual e telemóveis virtuais.

---

## 13. Briefing do rebranding da ABI (o CEO deve pedir isto ao Yax)

1. O nome fica "Afro-Berdiano Image / ABI" ou muda?
2. O que se mantém da identidade atual (cores, logo, símbolo)?
3. Público principal: instituições (BCV, AAI, UNESCO, CNE…), empresas, artistas, ou todos?
4. Posicionamento: estúdio premium institucional, criativo urbano, ou os dois?
5. 3 marcas de referência de que o Yax gosta (de qualquer país).
6. Entregas: logo, paleta, tipografia, manual de marca, templates de redes, site novo, showreel?
7. Prazo e onde vai ser usado primeiro.

Fonte de verdade sobre o Yax e os clientes da ABI: `about-me.md` (Google Drive). Nunca inventar clientes, números ou cargos.
