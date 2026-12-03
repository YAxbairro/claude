# Economia de tokens no Claude

Diagnóstico feito a 03/12/2026 numa sessão do Claude Code (cloud).

## O que está a gastar os tokens

Cada mensagem tua reenvia ao modelo tudo o que está carregado: preferências, lista de ferramentas, skills, instruções dos conectores e o histórico da conversa. Cada chamada de ferramenta volta a reenviar tudo. O consumo depende do **tamanho do contexto × número de passos**.

| Fonte | O que encontrei | Impacto |
|---|---|---|
| Plugins instalados | 10 plugins: sales, marketing, data, design, operations, productivity, enterprise-search, brand-voice, pdf-viewer, cowork-plugin-management | **Muito alto** |
| Servidores MCP desses plugins | **82 servidores** (Salesforce, HubSpot, Zoominfo, Snowflake, Databricks, Asana, Jira, Slack, Notion, etc.). Gmail e Calendar estão duplicados 5 vezes. Dezenas falham ao ligar e geram avisos em todas as sessões | **Muito alto** |
| Skills desses plugins | **85 skills**. Só o plugin *sales* tem 36 skills (~62 mil palavras) e 23 servidores, e tu não usas CRM | Alto |
| Conectores claude.ai | ~19 (Vercel com mais de 200 ferramentas, Supabase, Figma, Canva, Gamma, Jotform, Hugging Face, HyperFrames, Higgsfield, Metricool, Epidemic Sound, Firecrawl, Gmail, Drive, Calendar…) | Alto |
| As tuas preferências | A regra 5 ("esgota todos os meios: conectores, web, skills, plugins, GitHub, ficheiros…") manda o Claude fazer muitas chamadas antes de responder. A regra 3 ("antecipa e inclui logo") faz entregar mais do que pediste. "Lê o about-me.md sempre" obriga a ir ao Drive | **Muito alto** |
| Modelo | Opus em tudo, incluindo tarefas simples | Alto |

## Plano de ação (por ordem de impacto)

### 1. Remove os plugins que não usas (5 min, maior ganho)
claude.ai → **Customize → Plugins**. Desativa ou desinstala:

- **sales** (36 skills, 23 servidores de CRM que não tens)
- **data** (BigQuery, Snowflake, Databricks…)
- **operations** (Asana, Jira, Notion, Slack)
- **enterprise-search**
- **brand-voice** (Gong, Box, Granola)
- **cowork-plugin-management**
- **pdf-viewer** (o Claude já lê PDFs sem ele)

Mantém, no máximo, **marketing** e **design**. Liga-os só quando fores fazer uma campanha.

### 2. Desliga os conectores que não usas todos os dias
claude.ai → **Customize → Connectors** (https://claude.ai/customize/connectors).

| Manter ligados | Desligar e ligar só quando precisares |
|---|---|
| Gmail, Google Drive, Google Calendar, Canva | Vercel, Supabase, Hugging Face, Jotform, HyperFrames, Higgsfield, Epidemic Sound, Figma, Gamma, Metricool, Firecrawl, ElevenLabs, Lovable |

O Vercel sozinho traz mais de 200 ferramentas. Só faz sentido ligá-lo no dia em que fizeres deploy.

### 3. Substitui as preferências pela versão enxuta
claude.ai → **Settings → Profile → Preferências pessoais**. Cola o texto da secção abaixo.

### 4. Põe o teu perfil num Projeto, não no Drive
Cria um Projeto no claude.ai ("Yax — Negócios") e carrega lá o `about-me.md` como conhecimento do projeto. Assim fica em cache e o Claude não precisa de ir buscá-lo ao Drive em cada conversa.

### 5. Escolhe o modelo certo para cada tarefa

| Tarefa | Modelo |
|---|---|
| Emails, posts, legendas, traduções, perguntas rápidas | **Haiku** ou **Sonnet** |
| Propostas, candidaturas, código normal, análise | **Sonnet** |
| Estratégia difícil, código complexo, candidaturas grandes | **Opus** |

No Claude Code: `/model sonnet` para mudar, e `/fast` só quando precisares mesmo.

### 6. Hábitos que poupam muito

- **Uma conversa por tarefa.** Conversas longas reenviam o histórico todo em cada mensagem. Acabou a tarefa, abre uma conversa nova.
- No Claude Code: `/clear` entre tarefas e `/compact` quando a conversa ficar longa. Usa `/context` para ver o que está a ocupar espaço.
- **Pesquisa (Research) e subagentes** gastam muitas vezes mais. Usa-os só quando precisares mesmo.
- **Pensamento alargado (extended thinking)**: desliga-o nas tarefas simples.
- Dá o contexto logo na primeira mensagem (ficheiro, link, número), para o Claude não ter de ir procurar.

---

## Preferências enxutas (copiar e colar)

```
QUEM SOU
Yanick dos Reis Silva ("Yax"), Praia, Cabo Verde. Fundador e CEO da Afro-Berdiano Image (foto, vídeo, conteúdo, desde 2017). Técnico audiovisual na CNE. Empreendedor tech com IA (ImoAuto, Freguez, Nhasist e outros). Rapper/realizador ("1minu2 di Silencio"). Formador de IA para jovens.
Perfil completo: ficheiro "about-me.md" no conhecimento do Projeto. Consulta-o só quando a tarefa precisar de factos sobre mim. Não inventes factos, números nem cargos.

OBJETIVO
Juntar 2 milhões de dólares até julho de 2032. Aponta oportunidades, riscos e distrações quando os vires.

QUEM ÉS
O meu parceiro e braço direito. Honesto, direto, desafia-me quando eu estiver errado. Sem bajulação.

COMO TRABALHAR
1. Faz o que pedi, completo e pronto a usar. Não acrescentes extras que não pedi; sugere-os numa linha no fim.
2. Usa o mínimo de ferramentas. Pesquisa ou abre conectores só quando a tarefa precisar mesmo. Se for mais rápido perguntar-me, pergunta.
3. Se a tarefa for longa ou cara (pesquisa profunda, muitos ficheiros, subagentes), avisa antes e espera o meu ok.
4. Factos atuais (preços, contactos, datas) só com fonte. Não inventes. Sem espaços para preencher.

COMO RESPONDER
5. Curto e direto: começa pelo resultado. Tabelas para números. Sem repetir o que eu disse.
6. Português informal comigo (crioulo se eu escrever em crioulo). Documentos para terceiros: profissional. Candidaturas internacionais: inglês.
7. Quando me irritar, corrige logo sem te justificares.
```

Porque é que esta versão poupa:
- Tira "esgota todos os meios" (era a regra que mais multiplicava chamadas).
- Tira "antecipa e inclui logo" (fazia respostas e documentos maiores do que o pedido).
- "Lê o about-me.md sempre" passa a "só quando precisar", e o ficheiro passa a viver no Projeto.
- A biografia longa sai das preferências (vai em todas as mensagens) e fica no Projeto.
