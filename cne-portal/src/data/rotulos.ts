import type { EstadoEleicao, TipoEleicao } from "./tipos";

export const rotulosTipoEleicao: Record<TipoEleicao, string> = {
  presidenciais: "Presidenciais",
  legislativas: "Legislativas",
  autarquicas: "Autárquicas (municipais)",
};

export const rotulosEstadoEleicao: Record<EstadoEleicao, string> = {
  agendada: "Agendada",
  "em-curso": "Processo eleitoral em curso",
  apuramento: "Apuramento em curso",
  concluida: "Concluída",
};
