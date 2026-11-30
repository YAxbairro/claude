"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Documento, Eleicao, ResultadosEleicao } from "@/data/tipos";
import { circulos, concelhos } from "@/data/circulos";
import { useEstadoUrl } from "@/utils/useEstadoUrl";
import { dataHora, numero, percentagem, tamanhoFicheiro } from "@/utils/formatar";
import { TOTAL_NACIONAL, calcularResumo, gerarCsv, nomeFicheiroCsv, type ResumoResultados } from "@/utils/resultados";
import { CampoSelecao, type GrupoOpcoes } from "@/components/ui/Campos";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Icone } from "@/components/ui/Icone";
import { EtiquetaResultados } from "@/components/eleicoes/EtiquetasEstado";
import { GraficoBarras } from "./GraficoBarras";

interface Props {
  eleicoes: Eleicao[];
  resultados: ResultadosEleicao[];
  /** Documentos oficiais de resultados, indexados pelo id. */
  documentos: Record<string, Documento>;
}

const PADRAO = { ano: "", eleicao: "", circulo: "" };

function opcoesAmbito(eleicao: Eleicao, res: ResultadosEleicao): GrupoOpcoes[] {
  const total: GrupoOpcoes = {
    grupo: "Total",
    opcoes: [
      {
        valor: TOTAL_NACIONAL,
        rotulo: res.unidade === "concelho" ? "Total nacional (todos os concelhos)" : "Total nacional (inclui estrangeiro)",
      },
    ],
  };
  if (res.unidade === "concelho") {
    const ilhas = [...new Set(concelhos.map((c) => c.ilha))];
    return [
      total,
      ...ilhas.map((ilha) => ({
        grupo: `Concelhos — ${ilha}`,
        opcoes: concelhos.filter((c) => c.ilha === ilha && eleicao.circulosIds.includes(c.id)).map((c) => ({ valor: c.id, rotulo: c.nome })),
      })),
    ];
  }
  const aplicaveis = circulos.filter((c) => eleicao.circulosIds.includes(c.id));
  const grupos: GrupoOpcoes[] = [
    total,
    { grupo: "Círculos no país", opcoes: aplicaveis.filter((c) => c.ambito === "nacional").map((c) => ({ valor: c.id, rotulo: c.nome })) },
  ];
  const fora = aplicaveis.filter((c) => c.ambito === "estrangeiro");
  if (fora.length) grupos.push({ grupo: "Círculos no estrangeiro", opcoes: fora.map((c) => ({ valor: c.id, rotulo: c.nome })) });
  return grupos;
}

export function ExploradorResultados({ eleicoes, resultados, documentos }: Props) {
  const { estado, atualizar } = useEstadoUrl(PADRAO);
  const [mensagemCsv, setMensagemCsv] = useState("");

  const comResultados = eleicoes.filter((e) => resultados.some((r) => r.eleicaoId === e.id));
  const anos = [...new Set(comResultados.map((e) => e.ano))].sort((a, b) => b - a);
  const doAno = comResultados.filter((e) => !estado.ano || String(e.ano) === estado.ano);

  const eleicao = doAno.find((e) => e.id === estado.eleicao) ?? doAno[0] ?? comResultados[0];
  const res = resultados.find((r) => r.eleicaoId === eleicao.id)!;
  const grupos = opcoesAmbito(eleicao, res);
  const valido = grupos.some((g) => g.opcoes.some((o) => o.valor === estado.circulo));
  const ambito = valido ? estado.circulo : TOTAL_NACIONAL;

  const resumo = useMemo(() => calcularResumo(eleicao, res, ambito), [eleicao, res, ambito]);
  const documento = res.documentoOficialId ? documentos[res.documentoOficialId] : undefined;
  const unidadeRotulo = res.unidade === "concelho" ? "Concelho" : "Círculo eleitoral";

  function exportar(r: ResumoResultados) {
    const csv = gerarCsv(eleicao, res, r);
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = nomeFicheiroCsv(eleicao, r);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMensagemCsv(`Ficheiro CSV gerado: ${eleicao.nome}, ${r.ambitoNome}.`);
  }

  return (
    <div className="space-y-8">
      {/* Filtros */}
      <section aria-labelledby="titulo-filtros-res" className="rounded-lg border border-linha bg-fundo p-4 sm:p-5">
        <h2 id="titulo-filtros-res" className="text-lg font-bold">
          Escolher resultados
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <CampoSelecao
            id="res-ano"
            rotulo="Ano"
            valor={estado.ano}
            aoMudar={(ano) => atualizar({ ano, eleicao: "", circulo: "" })}
            opcoes={[{ valor: "", rotulo: "Todos os anos" }, ...anos.map((a) => ({ valor: String(a), rotulo: String(a) }))]}
          />
          <CampoSelecao
            id="res-eleicao"
            rotulo="Eleição"
            valor={eleicao.id}
            aoMudar={(id) => atualizar({ eleicao: id, circulo: "" })}
            opcoes={doAno.map((e) => ({ valor: e.id, rotulo: e.nome }))}
          />
          <CampoSelecao
            id="res-circulo"
            rotulo={unidadeRotulo}
            valor={ambito}
            aoMudar={(circulo) => atualizar({ eleicao: eleicao.id, circulo })}
            grupos={grupos}
            ajuda={res.unidade === "concelho" ? "Nas autárquicas, cada concelho elege os seus órgãos." : undefined}
          />
        </div>
      </section>

      {!resumo ? (
        <EstadoVazio titulo="Não há resultados para esta seleção." />
      ) : (
        <>
          {/* Estado e identificação */}
          <section aria-labelledby="titulo-resultado" className="space-y-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-suave">{eleicao.nome}</p>
              <h2 id="titulo-resultado" className="text-2xl font-bold sm:text-3xl">
                {resumo.ambitoNome}
              </h2>
            </div>
            <p className="sr-only" role="status" aria-live="polite">
              A mostrar {res.estado === "oficial" ? "resultados oficiais" : "resultados provisórios"} de {eleicao.nome},{" "}
              {resumo.ambitoNome}.
            </p>

            <div
              className={`rounded-lg border-l-4 p-4 ${res.estado === "oficial" ? "border-ok-borda bg-ok-fundo" : "border-aviso-borda bg-aviso-fundo"}`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <EtiquetaResultados estado={res.estado} />
                <span>
                  Atualizado em <time dateTime={res.atualizadoEm}>{dataHora(res.atualizadoEm)}</time> (hora de Cabo Verde)
                </span>
              </div>
              <p className="mt-2 text-sm">
                {res.estado === "provisorio"
                  ? "Os resultados provisórios podem mudar até ao fim do apuramento geral. Só o mapa oficial tem valor legal."
                  : "Resultados apurados e publicados no mapa oficial."}
              </p>
              <p className="mt-2 text-sm">
                Mesas apuradas: <strong>{numero(resumo.mesasApuradas)}</strong> de {numero(resumo.mesasTotal)} (
                {percentagem(resumo.mesasApuradas, resumo.mesasTotal, 1)})
              </p>
              <p className="mt-2 text-sm">
                {documento ? (
                  <Link href={`/documentos/${documento.id}/`} className="inline-flex items-center gap-1.5 font-semibold">
                    <Icone nome="documento" className="h-4 w-4" />
                    Documento oficial: {documento.titulo}
                    {documento.ficheiro && ` (${documento.ficheiro.formato}, ${tamanhoFicheiro(documento.ficheiro.tamanhoBytes)})`}
                  </Link>
                ) : (
                  <span>
                    {res.estado === "provisorio"
                      ? "O mapa oficial de resultados será publicado depois do apuramento geral."
                      : "O documento oficial ainda não está disponível neste portal."}
                  </span>
                )}
              </p>
            </div>
          </section>

          {/* Totais */}
          <section aria-labelledby="titulo-totais">
            <h2 id="titulo-totais" className="text-xl font-bold">
              Participação e votos
            </h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                { r: "Eleitores inscritos", v: numero(resumo.inscritos) },
                { r: "Votantes", v: numero(resumo.votantes) },
                { r: "Participação", v: percentagem(resumo.votantes, resumo.inscritos), n: "dos inscritos" },
                { r: "Abstenção", v: percentagem(resumo.abstencao, resumo.inscritos), n: `${numero(resumo.abstencao)} inscritos` },
                { r: "Votos válidos", v: numero(resumo.validos), n: `${percentagem(resumo.validos, resumo.votantes)} dos votantes` },
                { r: "Votos em branco", v: numero(resumo.brancos), n: `${percentagem(resumo.brancos, resumo.votantes)} dos votantes` },
                { r: "Votos nulos", v: numero(resumo.nulos), n: `${percentagem(resumo.nulos, resumo.votantes)} dos votantes` },
              ].map((t) => (
                <div key={t.r} className="rounded-lg border border-linha bg-white p-3 sm:p-4">
                  <dt className="text-sm text-suave">{t.r}</dt>
                  <dd className="mt-1 text-xl font-bold tabular-nums text-cne-900 sm:text-2xl">{t.v}</dd>
                  {t.n && <dd className="text-sm text-suave">{t.n}</dd>}
                </div>
              ))}
            </dl>
          </section>

          {/* Por candidatura */}
          <section aria-labelledby="titulo-candidaturas" className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 id="titulo-candidaturas" className="text-xl font-bold">
                Votos por candidatura
              </h2>
              <button type="button" className="botao botao-primario" onClick={() => exportar(resumo)}>
                <Icone nome="transferir" />
                Exportar CSV
              </button>
            </div>
            <p className="text-sm" role="status" aria-live="polite">
              {mensagemCsv}
            </p>
            <p className="rounded-md bg-info-fundo p-3 text-sm text-info-texto">
              <strong>Base de cálculo:</strong> as percentagens por candidatura são calculadas sobre os{" "}
              <strong>votos válidos</strong> ({numero(resumo.validos)}), ou seja, sem votos em branco nem nulos. As
              percentagens de votos em branco e nulos são calculadas sobre o total de votantes.
              {eleicao.tipo === "legislativas" &&
                " Os mandatos são uma simulação pelo método de Hondt, aplicada a cada círculo, com dados demonstrativos."}
            </p>

            <GraficoBarras linhas={resumo.linhas} validos={resumo.validos} />

            <div role="region" aria-labelledby="legenda-tabela" tabIndex={0} className="relative overflow-x-auto rounded-lg border border-linha">
              <table className="w-full border-collapse text-left text-sm sm:text-base">
                <caption id="legenda-tabela" className="bg-fundo px-4 py-3 text-left font-semibold">
                  Votos por candidatura — {resumo.ambitoNome}, {eleicao.nome} (
                  {res.estado === "oficial" ? "oficiais" : "provisórios"})
                </caption>
                <thead className="border-b-2 border-cne-700 bg-white">
                  <tr>
                    <th scope="col" className="px-1.5 py-2 sm:px-4">
                      Candidatura
                    </th>
                    <th scope="col" className="px-1.5 py-2 text-right sm:px-4">
                      Votos
                    </th>
                    <th scope="col" className="px-1.5 py-2 text-right sm:px-4">
                      % <span className="sr-only">dos votos válidos</span>
                    </th>
                    {eleicao.tipo === "legislativas" && (
                      <th scope="col" className="px-1.5 py-2 text-right sm:px-4">
                        <abbr title="Mandatos" className="no-underline sm:hidden" aria-hidden="true">
                          Mand.
                        </abbr>
                        <span className="sr-only sm:not-sr-only">Mandatos</span>
                      </th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {resumo.linhas.map((l) => (
                    <tr key={l.candidatura.id} className="border-b border-linha">
                      <th scope="row" className="px-1.5 py-2 font-semibold sm:px-4">
                        {l.candidatura.sigla ? (
                          <>
                            {/* Em telemóvel mostra a sigla; o nome completo fica disponível para leitores de ecrã. */}
                            <span aria-hidden="true" className="sm:hidden">
                              {l.candidatura.sigla}
                            </span>
                            <span className="sr-only sm:not-sr-only">
                              {l.candidatura.nome} <span className="font-normal text-suave">({l.candidatura.sigla})</span>
                            </span>
                          </>
                        ) : (
                          l.candidatura.nome
                        )}
                      </th>
                      <td className="px-1.5 py-2 text-right tabular-nums sm:px-4">{numero(l.votos)}</td>
                      <td className="px-1.5 py-2 text-right tabular-nums sm:px-4">{percentagem(l.votos, resumo.validos)}</td>
                      {eleicao.tipo === "legislativas" && (
                        <td className="px-1.5 py-2 text-right tabular-nums sm:px-4">{l.mandatos}</td>
                      )}
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-fundo text-sm">
                  <tr className="border-b border-linha">
                    <th scope="row" className="px-1.5 py-2 font-semibold sm:px-4">
                      Total <span className="sr-only sm:not-sr-only">de votos </span>válidos
                    </th>
                    <td className="px-1.5 py-2 text-right font-semibold tabular-nums sm:px-4">{numero(resumo.validos)}</td>
                    <td className="px-1.5 py-2 text-right tabular-nums sm:px-4">100&nbsp;%</td>
                    {eleicao.tipo === "legislativas" && (
                      <td className="px-1.5 py-2 text-right tabular-nums sm:px-4">
                        {resumo.linhas.reduce((s, l) => s + (l.mandatos ?? 0), 0)}
                      </td>
                    )}
                  </tr>
                  <tr>
                    <th scope="row" className="px-1.5 py-2 font-normal sm:px-4">
                      Brancos e nulos <span className="text-suave">(fora da base)</span>
                    </th>
                    <td className="px-1.5 py-2 text-right tabular-nums sm:px-4">{numero(resumo.brancos + resumo.nulos)}</td>
                    <td className="px-1.5 py-2 text-right text-suave sm:px-4">—</td>
                    {eleicao.tipo === "legislativas" && <td className="px-1.5 py-2 sm:px-4" />}
                  </tr>
                </tfoot>
              </table>
            </div>
          </section>

          {/* Visão por círculo */}
          {ambito === TOTAL_NACIONAL && (
            <TabelaAmbitos
              eleicao={eleicao}
              res={res}
              unidadeRotulo={unidadeRotulo}
              aoEscolher={(circulo) => {
                atualizar({ eleicao: eleicao.id, circulo });
                document.getElementById("titulo-resultado")?.scrollIntoView();
                document.getElementById("res-circulo")?.focus();
              }}
            />
          )}
        </>
      )}
    </div>
  );
}

function TabelaAmbitos({
  eleicao,
  res,
  unidadeRotulo,
  aoEscolher,
}: {
  eleicao: Eleicao;
  res: ResultadosEleicao;
  unidadeRotulo: string;
  aoEscolher: (id: string) => void;
}) {
  const linhas = res.circulos.map((c) => calcularResumo(eleicao, res, c.circuloId)!);
  return (
    <section aria-labelledby="titulo-ambitos" className="space-y-3">
      <h2 id="titulo-ambitos" className="text-xl font-bold">
        Resultados por {res.unidade === "concelho" ? "concelho" : "círculo"}
      </h2>
      <div role="region" aria-labelledby="legenda-ambitos" tabIndex={0} className="relative overflow-x-auto rounded-lg border border-linha">
        <table className="w-full border-collapse text-left text-sm sm:text-base">
          <caption id="legenda-ambitos" className="bg-fundo px-4 py-3 text-left font-semibold">
            Participação e candidatura mais votada por {res.unidade === "concelho" ? "concelho" : "círculo"}
            <span className="block text-sm font-normal text-suave">Escolha um nome para ver os resultados detalhados.</span>
          </caption>
          <thead className="border-b-2 border-cne-700">
            <tr>
              <th scope="col" className="px-2 py-2">
                {unidadeRotulo}
              </th>
              <th scope="col" className="px-2 py-2 text-right">
                Participação
              </th>
              <th scope="col" className="px-2 py-2">
                Mais votada
              </th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => (
              <tr key={l.ambitoId} className="border-b border-linha">
                <th scope="row" className="px-2 py-2 font-semibold">
                  <button
                    type="button"
                    className="text-left font-semibold text-cne-700 underline"
                    onClick={() => aoEscolher(l.ambitoId)}
                  >
                    {l.ambitoNome}
                    <span className="sr-only"> — ver resultados</span>
                  </button>
                  {circulos.find((c) => c.id === l.ambitoId)?.ambito === "estrangeiro" && res.unidade === "circulo" && (
                    <span className="block text-xs font-normal text-suave">Estrangeiro</span>
                  )}
                </th>
                <td className="px-2 py-2 text-right tabular-nums">{percentagem(l.votantes, l.inscritos, 1)}</td>
                <td className="px-2 py-2">
                  {l.linhas[0].candidatura.sigla ?? l.linhas[0].candidatura.nome.replace("Candidatura ", "")}{" "}
                  <span className="whitespace-nowrap tabular-nums text-suave">({percentagem(l.linhas[0].votos, l.validos, 1)})</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
