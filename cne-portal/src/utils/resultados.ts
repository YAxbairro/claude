import type { Candidatura, Eleicao, ResultadoCirculo, ResultadosEleicao } from "@/data/tipos";
import { circulos, nomeCirculo } from "@/data/circulos";
import { dataHora, percentagemValor } from "./formatar";

export const TOTAL_NACIONAL = "total";

export interface LinhaCandidatura {
  candidatura: Candidatura;
  votos: number;
  /** Percentagem sobre os votos válidos (0–100). */
  percentagem: number;
  mandatos?: number;
}

export interface ResumoResultados {
  ambitoId: string;
  ambitoNome: string;
  inscritos: number;
  votantes: number;
  abstencao: number;
  brancos: number;
  nulos: number;
  validos: number;
  mesasApuradas: number;
  mesasTotal: number;
  linhas: LinhaCandidatura[];
}

function somar(lista: ResultadoCirculo[]): ResultadoCirculo {
  return lista.reduce<ResultadoCirculo>(
    (acc, c) => {
      acc.inscritos += c.inscritos;
      acc.votantes += c.votantes;
      acc.brancos += c.brancos;
      acc.nulos += c.nulos;
      acc.mesasApuradas += c.mesasApuradas;
      acc.mesasTotal += c.mesasTotal;
      for (const [k, v] of Object.entries(c.votos)) acc.votos[k] = (acc.votos[k] ?? 0) + v;
      return acc;
    },
    { circuloId: TOTAL_NACIONAL, inscritos: 0, votantes: 0, brancos: 0, nulos: 0, votos: {}, mesasApuradas: 0, mesasTotal: 0 },
  );
}

/** Método de Hondt: distribui `lugares` pelos votos de cada candidatura. */
export function hondt(votos: Record<string, number>, lugares: number): Record<string, number> {
  const resultado: Record<string, number> = Object.fromEntries(Object.keys(votos).map((k) => [k, 0]));
  for (let i = 0; i < lugares; i++) {
    let melhor = "";
    let melhorQuociente = -1;
    for (const [k, v] of Object.entries(votos)) {
      const q = v / (resultado[k] + 1);
      if (q > melhorQuociente) {
        melhorQuociente = q;
        melhor = k;
      }
    }
    resultado[melhor] += 1;
  }
  return resultado;
}

function mandatosPorCirculo(eleicao: Eleicao, c: ResultadoCirculo): Record<string, number> | undefined {
  if (eleicao.tipo !== "legislativas") return undefined;
  const lugares = circulos.find((x) => x.id === c.circuloId)?.mandatos;
  if (!lugares) return undefined;
  return hondt(c.votos, lugares);
}

export function calcularResumo(eleicao: Eleicao, res: ResultadosEleicao, ambitoId: string): ResumoResultados | undefined {
  const base = ambitoId === TOTAL_NACIONAL ? somar(res.circulos) : res.circulos.find((c) => c.circuloId === ambitoId);
  if (!base) return undefined;

  // Mandatos: soma dos mandatos atribuídos em cada círculo (legislativas).
  let mandatos: Record<string, number> | undefined;
  if (eleicao.tipo === "legislativas") {
    const alvo = ambitoId === TOTAL_NACIONAL ? res.circulos : [base];
    mandatos = {};
    for (const c of alvo) {
      const m = mandatosPorCirculo(eleicao, c) ?? {};
      for (const [k, v] of Object.entries(m)) mandatos[k] = (mandatos[k] ?? 0) + v;
    }
  }

  const validos = base.votantes - base.brancos - base.nulos;
  const linhas = eleicao.candidaturas
    .map((cand) => {
      const votos = base.votos[cand.id] ?? 0;
      return {
        candidatura: cand,
        votos,
        percentagem: percentagemValor(votos, validos),
        mandatos: mandatos ? mandatos[cand.id] ?? 0 : undefined,
      };
    })
    .sort((a, b) => b.votos - a.votos);

  return {
    ambitoId,
    ambitoNome: ambitoId === TOTAL_NACIONAL ? "Total nacional" : nomeCirculo(ambitoId, res.unidade),
    inscritos: base.inscritos,
    votantes: base.votantes,
    abstencao: base.inscritos - base.votantes,
    brancos: base.brancos,
    nulos: base.nulos,
    validos,
    mesasApuradas: base.mesasApuradas,
    mesasTotal: base.mesasTotal,
    linhas,
  };
}

/* ------------------------------------------------------------------ */
/* Exportação CSV                                                      */
/* ------------------------------------------------------------------ */

function celula(v: string | number | undefined): string {
  if (v === undefined) return "";
  const s = typeof v === "number" ? String(v).replace(".", ",") : v;
  return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/**
 * Gera um CSV (separador «;», vírgula decimal, UTF-8 com BOM) com os
 * resultados do âmbito selecionado — respeita os filtros aplicados.
 */
export function gerarCsv(eleicao: Eleicao, res: ResultadosEleicao, resumo: ResumoResultados): string {
  const legislativas = eleicao.tipo === "legislativas";
  const cabecalho = [
    "Eleição",
    "Ano",
    res.unidade === "concelho" ? "Concelho" : "Círculo eleitoral",
    "Estado dos resultados",
    "Atualizado em",
    "Candidatura",
    "Sigla",
    "Votos",
    "Percentagem (base: votos válidos)",
    ...(legislativas ? ["Mandatos"] : []),
    "Eleitores inscritos",
    "Votantes",
    "Votos válidos",
    "Votos em branco",
    "Votos nulos",
    "Mesas apuradas",
    "Total de mesas",
    "Observação",
  ];
  const comum = [
    resumo.inscritos,
    resumo.votantes,
    resumo.validos,
    resumo.brancos,
    resumo.nulos,
    resumo.mesasApuradas,
    resumo.mesasTotal,
    "Protótipo — dados demonstrativos",
  ];
  const linhas = resumo.linhas.map((l) => [
    eleicao.nome,
    eleicao.ano,
    resumo.ambitoNome,
    res.estado === "oficial" ? "Oficial" : "Provisório",
    dataHora(res.atualizadoEm),
    l.candidatura.nome,
    l.candidatura.sigla ?? "",
    l.votos,
    l.percentagem,
    ...(legislativas ? [l.mandatos ?? 0] : []),
    ...comum,
  ]);
  return "﻿" + [cabecalho, ...linhas].map((r) => r.map(celula).join(";")).join("\r\n") + "\r\n";
}

export function nomeFicheiroCsv(eleicao: Eleicao, resumo: ResumoResultados): string {
  return `resultados-${eleicao.slug}-${resumo.ambitoId === TOTAL_NACIONAL ? "total-nacional" : resumo.ambitoId}-demonstrativo.csv`;
}
