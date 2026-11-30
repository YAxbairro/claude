/**
 * Ponto único de acesso aos dados.
 *
 * Hoje os dados vêm de ficheiros locais. Para integrar um CMS ou uma API,
 * substitua as importações abaixo mantendo as mesmas funções e tipos.
 */
import type { Documento, Eleicao, LocalidadeVotacao, Publicacao, ResultadosEleicao } from "./tipos";
import { eleicoes } from "./eleicoes";
import { documentos } from "./documentos";
import { publicacoes } from "./publicacoes";
import { circulos, concelhos } from "./circulos";
import resultadosJson from "./resultados.json";
import locaisJson from "./locais-votacao.json";

export { circulos, concelhos };
export const resultados = resultadosJson as ResultadosEleicao[];
export const localidadesVotacao = locaisJson as LocalidadeVotacao[];

export { rotulosTipoEleicao, rotulosEstadoEleicao } from "./rotulos";
export { nomeCirculo } from "./circulos";

/** Eleições ordenadas da mais recente (ou futura) para a mais antiga. */
export function listarEleicoes(): Eleicao[] {
  return [...eleicoes].sort((a, b) => b.data.localeCompare(a.data));
}

export function obterEleicao(idOuSlug: string): Eleicao | undefined {
  return eleicoes.find((e) => e.id === idOuSlug || e.slug === idOuSlug);
}

/** Próxima eleição: a primeira ainda não concluída com data futura; senão, a mais recente. */
export function proximaEleicao(): Eleicao {
  const futuras = eleicoes.filter((e) => e.estado === "agendada" || e.estado === "em-curso").sort((a, b) => a.data.localeCompare(b.data));
  return futuras[0] ?? listarEleicoes()[0];
}

export function obterResultados(eleicaoId: string): ResultadosEleicao | undefined {
  return resultados.find((r) => r.eleicaoId === eleicaoId);
}

export function listarDocumentos(): Documento[] {
  return [...documentos].sort((a, b) => b.data.localeCompare(a.data));
}

export function obterDocumento(id: string): Documento | undefined {
  return documentos.find((d) => d.id === id);
}

export function listarPublicacoes(): Publicacao[] {
  return [...publicacoes].sort((a, b) => b.data.localeCompare(a.data));
}

export function obterPublicacao(slug: string): Publicacao | undefined {
  return publicacoes.find((p) => p.slug === slug);
}
