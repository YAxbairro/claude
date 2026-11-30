import { rotaAtual } from "./rota";

/** Versão por «#» de src/utils/endereco.ts. */
export function lerParametros(): URLSearchParams {
  return new URLSearchParams(rotaAtual().query);
}

export function escreverParametros(qs: string): void {
  const { caminho } = rotaAtual();
  window.history.replaceState(null, "", `#${caminho}${qs ? `?${qs}` : ""}`);
}
