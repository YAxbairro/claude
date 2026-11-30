/**
 * Navegação por «#» para a versão em ficheiro único.
 * Formato: #/caminho/?parametros  (ex.: #/resultados/?eleicao=legislativas-2026)
 */
export function rotaAtual(): { caminho: string; query: string } {
  const h = window.location.hash;
  if (!h.startsWith("#/")) return ultimaRota;
  const [caminho, query = ""] = h.slice(1).split("?");
  return { caminho: caminho.endsWith("/") ? caminho : `${caminho}/`, query };
}

let ultimaRota = { caminho: "/", query: "" };
export function memorizarRota(r: { caminho: string; query: string }) {
  ultimaRota = r;
}

/** Converte um endereço interno («/eleicoes/?ano=2026») em «#/eleicoes/?ano=2026». */
export function paraHash(href: string): string {
  if (/^(https?:|mailto:|tel:|data:|#)/.test(href)) return href;
  return `#${href.startsWith("/") ? href : `/${href}`}`;
}

export function navegar(href: string) {
  window.location.hash = paraHash(href).slice(1);
}
