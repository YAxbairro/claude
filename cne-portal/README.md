# Portal da CNE — protótipo navegável

Protótipo do novo portal institucional da **Comissão Nacional de Eleições (CNE) de Cabo Verde**.
Feito em Next.js, TypeScript e Tailwind CSS.

> **Protótipo — dados demonstrativos.** Os resultados, as candidaturas, os locais de votação, os documentos e as
> notícias são fictícios. Não são publicações da CNE. Os contactos oficiais não foram inventados: aparecem como
> espaços a preencher.

## Executar

```bash
npm install
npm run dev        # desenvolvimento em http://localhost:3000
npm run build      # gera o site estático em out/
npm start          # serve a pasta out/
```

O site é exportado como HTML estático (`output: "export"`). Pode ser servido por qualquer servidor web ou CDN, sem
servidor Node.js.

## Páginas

| Endereço | Conteúdo |
| --- | --- |
| `/` | Próxima eleição, acessos diretos, comunicados e avisos |
| `/eleicoes/` | Lista de eleições com filtros por tipo e ano |
| `/eleicoes/[slug]/` | Data, estado, calendário, candidaturas, informação ao eleitor, comunicados, documentos e resultados |
| `/calendario/` | Calendário eleitoral por eleição (`?eleicao=`) |
| `/resultados/` | Filtros por ano, eleição e círculo; totais; gráfico e tabela; exportação CSV |
| `/onde-votar/` | Consulta por concelho e localidade, sem dados pessoais |
| `/documentos/` e `/documentos/[id]/` | Pesquisa por título; filtros por tipo, ano e eleição; ficha do documento |
| `/noticias/` e `/noticias/[slug]/` | Notícias, comunicados e avisos, com arquivo por ano e mês |
| `/sobre/`, `/sobre/competencias/`, `/sobre/composicao/`, `/contactos/` | Espaços identificados para conteúdo oficial |
| `/acessibilidade/` | Declaração de acessibilidade |
| `/pesquisa/` | Pesquisa global (`?q=`) |

Os filtros ficam guardados no endereço. Por exemplo, `/resultados/?eleicao=legislativas-2026&circulo=sal` abre já
filtrado e pode ser partilhado.

## Estrutura

```
src/
  app/            páginas (App Router)
  components/     componentes reutilizáveis (ui, layout, eleicoes, resultados, documentos, noticias…)
  data/           dados e configuração, separados dos componentes
    tipos.ts        contrato dos dados (para CMS ou API)
    index.ts        funções de acesso aos dados (ponto único de integração)
    site.ts         logótipo, contactos, ligação ao serviço oficial, menu
    eleicoes.ts, documentos.ts, publicacoes.ts, circulos.ts
    resultados.json, locais-votacao.json   (gerados por scripts/gerar-dados-demo.mjs)
  utils/          formatação (datas, números), cálculos de resultados, CSV, estado no endereço
scripts/gerar-dados-demo.mjs   gera resultados, locais e PDFs de exemplo (semente fixa)
public/documentos-demo/        PDFs de teste
```

### Integrar com um CMS ou uma API

Os componentes só leem dados através de `src/data/index.ts` e dos tipos de `src/data/tipos.ts`. Para ligar uma fonte
real, troque as importações locais em `index.ts` por pedidos ao CMS ou à API, mantendo as mesmas funções e estruturas.

### Configuração pela CNE (`src/data/site.ts`)

- `logotipo`: caminho do ficheiro oficial. Enquanto for `null`, o cabeçalho mostra o nome «Comissão Nacional de Eleições» e um espaço reservado.
- `servicoConsultaEleitoral`: endereço do serviço oficial de consulta eleitoral, mostrado na página «Onde votar».
- `contactos` e `ligacoesInstitucionais`: valores oficiais.

## Resultados: regras usadas

- As percentagens por candidatura usam como base os **votos válidos** (votantes menos brancos e nulos). Brancos e nulos usam como base os votantes. Esta regra aparece escrita na página.
- O total nacional soma todos os círculos, incluindo os do estrangeiro. Os círculos do estrangeiro só aparecem nas eleições em que se aplicam; nas autárquicas, a unidade é o concelho.
- Nas legislativas, os mandatos são uma simulação pelo método de Hondt em cada círculo, com distribuição de mandatos demonstrativa.
- O CSV usa `;` como separador, vírgula decimal e UTF-8 com BOM, para abrir corretamente no Excel. Exporta apenas a seleção atual.

## Acessibilidade e desempenho

Meta: WCAG 2.2 AA. Inclui ligação «Saltar para o conteúdo», foco visível, rótulos visíveis em todos os campos,
estados escritos em texto (não só por cor), tabelas com legenda e cabeçalhos, e o gráfico de resultados repetido em tabela.
Não usa tipos de letra descarregados, carrosséis nem bibliotecas de gráficos.

Verificações feitas no protótipo (Chromium, a 320 px e a 1280 px):
- sem deslocamento horizontal em nenhuma página;
- axe-core (regras WCAG 2.0, 2.1 e 2.2 A/AA e boas práticas): sem violações nas 15 páginas principais;
- percursos completos automatizados: calendário de uma eleição, resultados por círculo com exportação CSV, pesquisa e abertura de um documento, menu móvel (incluindo fecho com a tecla Escape), consulta de locais de votação e estados sem resultados.

Uma auditoria manual com leitores de ecrã (NVDA, VoiceOver, TalkBack) continua a ser necessária antes da publicação.

## Versão em ficheiro único (pré-visualização)

```bash
npm run build && npm run ficheiro-unico
```

Gera `dist/cne-portal-prototipo.html`: o protótipo completo (páginas, filtros, exportação CSV e PDFs de teste) num só
ficheiro HTML, com navegação por `#` (ex.: `#/resultados/?eleicao=legislativas-2026`). Usa as mesmas páginas e
componentes; os adaptadores estão em `ficheiro-unico/`.
