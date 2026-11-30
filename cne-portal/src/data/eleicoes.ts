import type { Candidatura, Eleicao } from "./tipos";
import { circulos, concelhos } from "./circulos";

/**
 * DADOS DEMONSTRATIVOS.
 * Nomes de candidaturas, datas de atos e estados são fictícios e servem apenas
 * para testar a navegação do protótipo. Não correspondem a publicações da CNE.
 */

const todosCirculos = circulos.map((c) => c.id);
const todosConcelhos = concelhos.map((c) => c.id);

const listasLegislativas: Candidatura[] = [
  { id: "pea", nome: "Partido Exemplo Alfa", sigla: "PEA", tipo: "lista", estado: "admitida" },
  { id: "meb", nome: "Movimento Exemplo Beta", sigla: "MEB", tipo: "lista", estado: "admitida" },
  { id: "ueg", nome: "União Exemplo Gama", sigla: "UEG", tipo: "lista", estado: "admitida" },
  { id: "aed", nome: "Aliança Exemplo Delta", sigla: "AED", tipo: "lista", estado: "admitida" },
];

const listasAutarquicas: Candidatura[] = [
  ...listasLegislativas.slice(0, 3),
  { id: "gce", nome: "Grupos de Cidadãos (agregado)", sigla: "GC", tipo: "grupo", estado: "admitida" },
];

const informacaoEleitorBase: Eleicao["informacaoEleitor"] = [
  {
    titulo: "Quem pode votar",
    texto:
      "Podem votar as pessoas inscritas no recenseamento eleitoral. Confirme a sua inscrição junto da comissão de recenseamento da sua área de residência.",
  },
  {
    titulo: "Onde votar",
    texto: "Consulte o local de votação e as mesas de voto da sua localidade antes do dia da eleição.",
    ligacao: { rotulo: "Consultar onde votar", href: "/onde-votar/" },
  },
  {
    titulo: "No dia da eleição",
    texto:
      "Leve um documento de identificação válido. A lista de documentos aceites e o horário de funcionamento das assembleias de voto serão indicados nas instruções oficiais da CNE.",
  },
];

export const eleicoes: Eleicao[] = [
  {
    id: "autarquicas-2028",
    slug: "autarquicas-2028",
    tipo: "autarquicas",
    nome: "Eleições Autárquicas 2028",
    ano: 2028,
    data: "2028-10-15",
    dataIndicativa: true,
    estado: "agendada",
    resumo:
      "Eleição dos órgãos municipais — Câmara Municipal e Assembleia Municipal — nos 22 concelhos. Data indicativa, a confirmar pelo decreto de marcação.",
    circulosIds: todosConcelhos,
    candidaturas: [],
    notaCandidaturas:
      "As candidaturas serão publicadas depois de terminado o prazo de apresentação e da decisão sobre a sua admissão.",
    calendario: [
      { id: "a28-1", data: "2028-01-15", dataFim: "2028-03-15", ato: "Atualização do recenseamento eleitoral", descricao: "Período de inscrição e atualização de dados dos eleitores.", estado: "previsto", documentoId: "doc-cal-aut-2028" },
      { id: "a28-2", data: "2028-06-30", ato: "Publicação do decreto que marca a data da eleição", estado: "previsto" },
      { id: "a28-3", data: "2028-07-20", ato: "Exposição dos cadernos de recenseamento", descricao: "Os eleitores podem verificar a sua inscrição e apresentar reclamações.", estado: "previsto" },
      { id: "a28-4", data: "2028-08-10", dataFim: "2028-08-25", ato: "Apresentação de candidaturas", descricao: "Entrega das candidaturas junto do tribunal competente.", estado: "previsto" },
      { id: "a28-5", data: "2028-09-15", ato: "Sorteio dos boletins de voto", estado: "previsto" },
      { id: "a28-6", data: "2028-09-30", dataFim: "2028-10-13", ato: "Campanha eleitoral", estado: "previsto" },
      { id: "a28-7", data: "2028-10-14", ato: "Dia de reflexão", descricao: "Não é permitida propaganda eleitoral.", estado: "previsto" },
      { id: "a28-8", data: "2028-10-15", ato: "Dia da eleição", estado: "previsto" },
      { id: "a28-9", data: "2028-10-20", ato: "Apuramento geral", estado: "previsto" },
    ],
    informacaoEleitor: informacaoEleitorBase,
  },
  {
    id: "presidenciais-2026",
    slug: "presidenciais-2026",
    tipo: "presidenciais",
    nome: "Eleições Presidenciais 2026",
    ano: 2026,
    data: "2026-11-22",
    estado: "apuramento",
    resumo:
      "Eleição do Presidente da República. A votação decorreu e o apuramento geral está em curso; os resultados disponíveis são provisórios.",
    circulosIds: todosCirculos,
    candidaturas: [
      { id: "alfa", nome: "Candidatura Alfa", tipo: "candidato", estado: "admitida" },
      { id: "beta", nome: "Candidatura Beta", tipo: "candidato", estado: "admitida" },
      { id: "gama", nome: "Candidatura Gama", tipo: "candidato", estado: "admitida" },
    ],
    calendario: [
      { id: "p26-1", data: "2026-08-14", ato: "Publicação do decreto que marca a data da eleição", estado: "concluido", documentoId: "doc-cal-pres-2026" },
      { id: "p26-2", data: "2026-09-08", dataFim: "2026-09-22", ato: "Apresentação de candidaturas", descricao: "Entrega das candidaturas no Tribunal Constitucional.", estado: "concluido" },
      { id: "p26-3", data: "2026-10-09", ato: "Publicação das candidaturas admitidas", estado: "concluido", documentoId: "doc-candidaturas-pres-2026" },
      { id: "p26-4", data: "2026-10-15", ato: "Sorteio da ordem nos boletins de voto", estado: "concluido" },
      { id: "p26-5", data: "2026-11-06", dataFim: "2026-11-20", ato: "Campanha eleitoral", estado: "concluido" },
      { id: "p26-6", data: "2026-11-21", ato: "Dia de reflexão", descricao: "Não é permitida propaganda eleitoral.", estado: "concluido" },
      { id: "p26-7", data: "2026-11-22", ato: "Dia da eleição", estado: "concluido" },
      { id: "p26-8", data: "2026-11-25", dataFim: "2026-12-02", ato: "Apuramento geral", descricao: "Verificação das atas e apuramento dos resultados por círculo.", estado: "em-curso" },
      { id: "p26-9", data: "2026-12-04", ato: "Publicação do mapa oficial de resultados", estado: "previsto" },
    ],
    informacaoEleitor: informacaoEleitorBase,
  },
  {
    id: "legislativas-2026",
    slug: "legislativas-2026",
    tipo: "legislativas",
    nome: "Eleições Legislativas 2026",
    ano: 2026,
    data: "2026-04-19",
    estado: "concluida",
    resumo: "Eleição dos deputados à Assembleia Nacional, em 10 círculos no país e 3 no estrangeiro.",
    circulosIds: todosCirculos,
    candidaturas: listasLegislativas,
    calendario: [
      { id: "l26-1", data: "2026-01-20", ato: "Publicação do decreto que marca a data da eleição", estado: "concluido", documentoId: "doc-cal-leg-2026" },
      { id: "l26-2", data: "2026-02-16", dataFim: "2026-02-27", ato: "Apresentação de candidaturas", estado: "concluido" },
      { id: "l26-3", data: "2026-03-13", ato: "Publicação das listas admitidas", estado: "concluido" },
      { id: "l26-4", data: "2026-04-03", dataFim: "2026-04-17", ato: "Campanha eleitoral", estado: "concluido" },
      { id: "l26-5", data: "2026-04-18", ato: "Dia de reflexão", estado: "concluido" },
      { id: "l26-6", data: "2026-04-19", ato: "Dia da eleição", estado: "concluido" },
      { id: "l26-7", data: "2026-04-22", dataFim: "2026-04-28", ato: "Apuramento geral", estado: "concluido" },
      { id: "l26-8", data: "2026-05-05", ato: "Publicação do mapa oficial de resultados", estado: "concluido", documentoId: "doc-mapa-leg-2026" },
    ],
    informacaoEleitor: informacaoEleitorBase,
  },
  {
    id: "autarquicas-2024",
    slug: "autarquicas-2024",
    tipo: "autarquicas",
    nome: "Eleições Autárquicas 2024",
    ano: 2024,
    data: "2024-12-01",
    estado: "concluida",
    resumo: "Eleição dos órgãos municipais nos 22 concelhos do país.",
    circulosIds: todosConcelhos,
    candidaturas: listasAutarquicas,
    calendario: [
      { id: "a24-1", data: "2024-08-30", ato: "Publicação do decreto que marca a data da eleição", estado: "concluido" },
      { id: "a24-2", data: "2024-09-23", dataFim: "2024-10-04", ato: "Apresentação de candidaturas", estado: "concluido" },
      { id: "a24-3", data: "2024-11-15", dataFim: "2024-11-29", ato: "Campanha eleitoral", estado: "concluido" },
      { id: "a24-4", data: "2024-12-01", ato: "Dia da eleição", estado: "concluido" },
      { id: "a24-5", data: "2024-12-04", dataFim: "2024-12-10", ato: "Apuramento geral", estado: "concluido" },
      { id: "a24-6", data: "2024-12-17", ato: "Publicação do mapa oficial de resultados", estado: "concluido", documentoId: "doc-mapa-aut-2024" },
    ],
    informacaoEleitor: informacaoEleitorBase,
  },
  {
    id: "presidenciais-2021",
    slug: "presidenciais-2021",
    tipo: "presidenciais",
    nome: "Eleições Presidenciais 2021",
    ano: 2021,
    data: "2021-10-17",
    estado: "concluida",
    resumo: "Eleição do Presidente da República.",
    circulosIds: todosCirculos,
    candidaturas: [
      { id: "alfa", nome: "Candidatura Alfa", tipo: "candidato", estado: "admitida" },
      { id: "delta", nome: "Candidatura Delta", tipo: "candidato", estado: "admitida" },
      { id: "epsilon", nome: "Candidatura Épsilon", tipo: "candidato", estado: "admitida" },
      { id: "zeta", nome: "Candidatura Zeta", tipo: "candidato", estado: "admitida" },
    ],
    calendario: [
      { id: "p21-1", data: "2021-07-20", ato: "Publicação do decreto que marca a data da eleição", estado: "concluido" },
      { id: "p21-2", data: "2021-08-17", dataFim: "2021-08-27", ato: "Apresentação de candidaturas", estado: "concluido" },
      { id: "p21-3", data: "2021-10-01", dataFim: "2021-10-15", ato: "Campanha eleitoral", estado: "concluido" },
      { id: "p21-4", data: "2021-10-17", ato: "Dia da eleição", estado: "concluido" },
      { id: "p21-5", data: "2021-10-29", ato: "Publicação do mapa oficial de resultados", estado: "concluido", documentoId: "doc-mapa-pres-2021" },
    ],
    informacaoEleitor: informacaoEleitorBase,
  },
  {
    id: "legislativas-2021",
    slug: "legislativas-2021",
    tipo: "legislativas",
    nome: "Eleições Legislativas 2021",
    ano: 2021,
    data: "2021-04-18",
    estado: "concluida",
    resumo: "Eleição dos deputados à Assembleia Nacional.",
    circulosIds: todosCirculos,
    candidaturas: [...listasLegislativas, { id: "ece", nome: "Coligação Exemplo Épsilon", sigla: "CEE", tipo: "lista", estado: "admitida" }],
    calendario: [
      { id: "l21-1", data: "2021-01-15", ato: "Publicação do decreto que marca a data da eleição", estado: "concluido" },
      { id: "l21-2", data: "2021-02-15", dataFim: "2021-02-26", ato: "Apresentação de candidaturas", estado: "concluido" },
      { id: "l21-3", data: "2021-04-02", dataFim: "2021-04-16", ato: "Campanha eleitoral", estado: "concluido" },
      { id: "l21-4", data: "2021-04-18", ato: "Dia da eleição", estado: "concluido" },
      { id: "l21-5", data: "2021-05-04", ato: "Publicação do mapa oficial de resultados", estado: "concluido" },
    ],
    informacaoEleitor: informacaoEleitorBase,
  },
];
