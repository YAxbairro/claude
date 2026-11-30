/**
 * Leitura e escrita dos parâmetros do endereço (filtros).
 * Isolado num módulo próprio para que a versão em ficheiro único
 * (navegação por «#») o possa substituir.
 */
export function lerParametros(): URLSearchParams {
  return new URLSearchParams(window.location.search);
}

export function escreverParametros(qs: string): void {
  window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}`);
}
