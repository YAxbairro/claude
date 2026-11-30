/**
 * Tipos de dados do portal.
 *
 * Estes tipos descrevem o "contrato" entre a interface e a futura fonte de dados
 * (CMS ou API). Ao integrar um sistema real, basta garantir que os dados
 * devolvidos respeitam estas estruturas.
 */

export type TipoEleicao = "presidenciais" | "legislativas" | "autarquicas";

export type EstadoEleicao = "agendada" | "em-curso" | "apuramento" | "concluida";

export type EstadoAto = "concluido" | "em-curso" | "previsto";

export type EstadoResultados = "provisorio" | "oficial";

/** Data no formato ISO AAAA-MM-DD (sem fuso horário). */
export type DataISO = string;

/** Data e hora local de Cabo Verde, no formato AAAA-MM-DDTHH:MM. */
export type DataHoraCV = string;

export interface AtoCalendario {
  id: string;
  data: DataISO;
  /** Último dia, quando o ato decorre durante um período. */
  dataFim?: DataISO;
  ato: string;
  descricao?: string;
  estado: EstadoAto;
  /** Identificador de um documento em `documentos.ts`, quando existe. */
  documentoId?: string;
}

export interface Candidatura {
  id: string;
  nome: string;
  sigla?: string;
  /** "lista" (partido ou coligação), "candidato" (presidenciais) ou "grupo" (grupo de cidadãos). */
  tipo: "lista" | "candidato" | "grupo";
  estado: "admitida" | "em-apreciacao";
}

export interface Eleicao {
  id: string;
  slug: string;
  tipo: TipoEleicao;
  nome: string;
  ano: number;
  data: DataISO;
  /** A data ainda não foi fixada oficialmente. */
  dataIndicativa?: boolean;
  estado: EstadoEleicao;
  resumo: string;
  /** Círculos eleitorais aplicáveis (ids de `circulos.ts`). */
  circulosIds: string[];
  candidaturas: Candidatura[];
  /** Mensagem a mostrar quando ainda não há candidaturas publicadas. */
  notaCandidaturas?: string;
  calendario: AtoCalendario[];
  informacaoEleitor: { titulo: string; texto: string; ligacao?: { rotulo: string; href: string } }[];
}

export interface Circulo {
  id: string;
  nome: string;
  ambito: "nacional" | "estrangeiro";
  /** Mandatos atribuídos (eleições legislativas). */
  mandatos?: number;
}

export interface Concelho {
  id: string;
  nome: string;
  ilha: string;
  /** Círculo das legislativas a que pertence. */
  circuloId: string;
}

export interface ResultadoCirculo {
  circuloId: string;
  inscritos: number;
  votantes: number;
  brancos: number;
  nulos: number;
  /** Votos por candidatura (chave: id da candidatura). */
  votos: Record<string, number>;
  mesasApuradas: number;
  mesasTotal: number;
}

export interface ResultadosEleicao {
  eleicaoId: string;
  estado: EstadoResultados;
  atualizadoEm: DataHoraCV;
  /** Documento oficial com o mapa de resultados, quando publicado. */
  documentoOficialId: string | null;
  /** Base de cálculo das percentagens por candidatura. */
  baseCalculo: "votos-validos";
  /** Tipo de unidade usada como círculo nesta eleição. */
  unidade: "circulo" | "concelho";
  circulos: ResultadoCirculo[];
}

export type TipoDocumento =
  | "legislacao"
  | "deliberacao"
  | "calendario"
  | "mapa-resultados"
  | "relatorio"
  | "formulario"
  | "guia";

export interface Documento {
  id: string;
  titulo: string;
  tipo: TipoDocumento;
  data: DataISO;
  ano: number;
  eleicaoId?: string;
  resumo?: string;
  /** Ficheiro associado. `null` quando o documento demonstrativo não tem ficheiro. */
  ficheiro: { href: string; formato: string; tamanhoBytes: number } | null;
}

export type TipoPublicacao = "noticia" | "comunicado" | "aviso";

export interface Publicacao {
  id: string;
  slug: string;
  tipo: TipoPublicacao;
  titulo: string;
  data: DataISO;
  resumo: string;
  corpo: string[];
  eleicaoId?: string;
  /** Destaque na página inicial (avisos importantes). */
  importante?: boolean;
}

export interface LocalVotacao {
  id: string;
  nome: string;
  morada: string;
  /** Mesas de voto. Lista vazia quando a informação não está disponível. */
  mesas: string[];
  acessivel: boolean | null;
}

export interface LocalidadeVotacao {
  id: string;
  nome: string;
  concelhoId: string;
  locais: LocalVotacao[];
}
