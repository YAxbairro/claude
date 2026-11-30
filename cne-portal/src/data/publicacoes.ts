import type { Publicacao, TipoPublicacao } from "./tipos";

/**
 * DADOS DEMONSTRATIVOS.
 * Todas as notícias, comunicados e avisos abaixo são textos de exemplo criados
 * para o protótipo. Não são publicações da CNE.
 */

export const rotulosTipoPublicacao: Record<TipoPublicacao, string> = {
  noticia: "Notícia",
  comunicado: "Comunicado",
  aviso: "Aviso",
};

const notaExemplo = "Texto de exemplo criado para o protótipo. O conteúdo oficial será publicado pela CNE.";

export const publicacoes: Publicacao[] = [
  {
    id: "pub-1",
    slug: "exemplo-aviso-resultados-provisorios-presidenciais-2026",
    tipo: "aviso",
    titulo: "Exemplo de aviso: resultados provisórios das Presidenciais 2026",
    data: "2026-11-23",
    resumo:
      "Os resultados apresentados no portal são provisórios até à publicação do mapa oficial, após o apuramento geral.",
    corpo: [
      "Os resultados provisórios são atualizados à medida que as mesas de voto são apuradas. Cada atualização indica a data e a hora.",
      "Os resultados só se tornam oficiais depois do apuramento geral e da publicação do respetivo mapa.",
      notaExemplo,
    ],
    eleicaoId: "presidenciais-2026",
    importante: true,
  },
  {
    id: "pub-2",
    slug: "exemplo-comunicado-dia-da-eleicao-presidenciais-2026",
    tipo: "comunicado",
    titulo: "Exemplo de comunicado: balanço do dia da eleição",
    data: "2026-11-22",
    resumo: "Comunicado de exemplo sobre o funcionamento das assembleias de voto no dia da eleição.",
    corpo: [
      "Este espaço destina-se a comunicados oficiais emitidos no dia da eleição, como o balanço da abertura e do encerramento das assembleias de voto.",
      notaExemplo,
    ],
    eleicaoId: "presidenciais-2026",
  },
  {
    id: "pub-3",
    slug: "exemplo-comunicado-dia-de-reflexao",
    tipo: "comunicado",
    titulo: "Exemplo de comunicado: dia de reflexão",
    data: "2026-11-20",
    resumo: "Lembrete sobre as regras aplicáveis no dia de reflexão, véspera da eleição.",
    corpo: ["No dia de reflexão não é permitida propaganda eleitoral.", notaExemplo],
    eleicaoId: "presidenciais-2026",
  },
  {
    id: "pub-4",
    slug: "exemplo-noticia-sessao-esclarecimento-jornalistas",
    tipo: "noticia",
    titulo: "Exemplo de notícia: sessão de esclarecimento para jornalistas",
    data: "2026-10-28",
    resumo: "Sessão de exemplo sobre as regras de cobertura jornalística do período eleitoral.",
    corpo: [
      "Este exemplo mostra como uma notícia sobre ações de informação dirigidas a profissionais da comunicação social pode ser apresentada.",
      notaExemplo,
    ],
    eleicaoId: "presidenciais-2026",
  },
  {
    id: "pub-5",
    slug: "exemplo-comunicado-candidaturas-admitidas",
    tipo: "comunicado",
    titulo: "Exemplo de comunicado: publicação das candidaturas admitidas",
    data: "2026-10-09",
    resumo: "Comunicado de exemplo que remete para a lista de candidaturas admitidas.",
    corpo: ["A lista de candidaturas admitidas pode ser consultada na página da eleição.", notaExemplo],
    eleicaoId: "presidenciais-2026",
  },
  {
    id: "pub-6",
    slug: "exemplo-aviso-atualizacao-recenseamento-2028",
    tipo: "aviso",
    titulo: "Exemplo de aviso: atualização do recenseamento eleitoral",
    data: "2026-11-15",
    resumo: "Aviso de exemplo sobre o próximo período de atualização do recenseamento.",
    corpo: [
      "Os eleitores devem confirmar se os seus dados de recenseamento estão corretos, sobretudo em caso de mudança de residência.",
      notaExemplo,
    ],
    eleicaoId: "autarquicas-2028",
    importante: true,
  },
  {
    id: "pub-7",
    slug: "exemplo-noticia-relatorio-legislativas-2026",
    tipo: "noticia",
    titulo: "Exemplo de notícia: relatório das Legislativas 2026",
    data: "2026-07-15",
    resumo: "Notícia de exemplo sobre a publicação do relatório de atividades.",
    corpo: ["O relatório pode ser consultado na área de Legislação e documentos.", notaExemplo],
    eleicaoId: "legislativas-2026",
  },
  {
    id: "pub-8",
    slug: "exemplo-comunicado-mapa-oficial-legislativas-2026",
    tipo: "comunicado",
    titulo: "Exemplo de comunicado: mapa oficial de resultados das Legislativas 2026",
    data: "2026-05-05",
    resumo: "Comunicado de exemplo sobre a publicação do mapa oficial de resultados.",
    corpo: ["O mapa oficial de resultados está disponível na área de Resultados eleitorais.", notaExemplo],
    eleicaoId: "legislativas-2026",
  },
  {
    id: "pub-9",
    slug: "exemplo-noticia-formacao-membros-mesa-2026",
    tipo: "noticia",
    titulo: "Exemplo de notícia: formação de membros das mesas de voto",
    data: "2026-03-30",
    resumo: "Notícia de exemplo sobre ações de formação para membros das mesas.",
    corpo: ["Exemplo de notícia sobre formação dos membros das mesas de voto.", notaExemplo],
    eleicaoId: "legislativas-2026",
  },
  {
    id: "pub-10",
    slug: "exemplo-comunicado-resultados-autarquicas-2024",
    tipo: "comunicado",
    titulo: "Exemplo de comunicado: resultados oficiais das Autárquicas 2024",
    data: "2024-12-17",
    resumo: "Comunicado de exemplo sobre a publicação dos resultados oficiais.",
    corpo: ["Os resultados por concelho estão disponíveis na área de Resultados eleitorais.", notaExemplo],
    eleicaoId: "autarquicas-2024",
  },
];
