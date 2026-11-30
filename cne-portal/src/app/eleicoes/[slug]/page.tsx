import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listarDocumentos, listarEleicoes, listarPublicacoes, obterEleicao, obterResultados, rotulosTipoEleicao } from "@/data";
import { dataLonga, diaSemana, contar } from "@/utils/formatar";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { Icone } from "@/components/ui/Icone";
import { Etiqueta } from "@/components/ui/Etiqueta";
import { EtiquetaEleicao, EtiquetaResultados } from "@/components/eleicoes/EtiquetasEstado";
import { ListaCalendario } from "@/components/eleicoes/ListaCalendario";
import { ListaDocumentos } from "@/components/documentos/ItemDocumento";
import { ListaPublicacoes } from "@/components/noticias/ItemPublicacao";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return listarEleicoes().map((e) => ({ slug: e.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return { title: obterEleicao(slug)?.nome ?? "Eleição" };
}

const seccoes = [
  { id: "calendario", rotulo: "Calendário" },
  { id: "candidaturas", rotulo: "Candidaturas" },
  { id: "eleitor", rotulo: "Informação ao eleitor" },
  { id: "comunicados", rotulo: "Comunicados" },
  { id: "documentos", rotulo: "Documentos" },
  { id: "resultados", rotulo: "Resultados" },
];

function Seccao({ id, titulo, children }: { id: string; titulo: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`t-${id}`} className="scroll-mt-4">
      <h2 id={`t-${id}`} className="text-2xl font-bold">
        {titulo}
      </h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export default async function PaginaEleicao({ params }: Params) {
  const { slug } = await params;
  const eleicao = obterEleicao(slug);
  if (!eleicao) notFound();

  const resultados = obterResultados(eleicao.id);
  const comunicados = listarPublicacoes().filter((p) => p.eleicaoId === eleicao.id);
  const documentos = listarDocumentos().filter((d) => d.eleicaoId === eleicao.id);
  const [unidadeSingular, unidadePlural] =
    eleicao.tipo === "autarquicas" ? ["concelho", "concelhos"] : ["círculo eleitoral", "círculos eleitorais"];

  return (
    <>
      <CabecalhoPagina
        titulo={eleicao.nome}
        trilho={[{ rotulo: "Eleições", href: "/eleicoes/" }, { rotulo: eleicao.nome }]}
        introducao={eleicao.resumo}
        extra={
          <dl className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-linha bg-white p-4">
              <dt className="text-sm text-suave">Data da eleição</dt>
              <dd className="text-lg font-bold text-cne-900">
                <time dateTime={eleicao.data}>
                  {diaSemana(eleicao.data).replace(/^./, (c) => c.toUpperCase())}, {dataLonga(eleicao.data)}
                </time>
              </dd>
              {eleicao.dataIndicativa && <dd className="text-sm text-suave">Data indicativa</dd>}
            </div>
            <div className="rounded-lg border border-linha bg-white p-4">
              <dt className="text-sm text-suave">Estado</dt>
              <dd className="mt-1">
                <EtiquetaEleicao estado={eleicao.estado} />
              </dd>
            </div>
            <div className="rounded-lg border border-linha bg-white p-4">
              <dt className="text-sm text-suave">Tipo</dt>
              <dd className="text-lg font-bold text-cne-900">{rotulosTipoEleicao[eleicao.tipo]}</dd>
              <dd className="text-sm text-suave">{contar(eleicao.circulosIds.length, unidadeSingular, unidadePlural)}</dd>
            </div>
          </dl>
        }
      />

      <Contentor className="grid gap-10 py-8 lg:grid-cols-[14rem_1fr]">
        <nav aria-labelledby="nesta-pagina" className="lg:sticky lg:top-4 lg:self-start">
          <h2 id="nesta-pagina" className="text-sm font-bold uppercase tracking-wide text-suave">
            Nesta página
          </h2>
          <ul className="mt-2 flex flex-wrap gap-2 lg:flex-col lg:gap-0">
            {seccoes.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="block rounded-md border border-linha px-3 py-2 font-semibold no-underline hover:bg-cne-50 lg:rounded-none lg:border-0 lg:border-l-4 lg:border-linha lg:hover:border-cne-700"
                >
                  {s.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-12">
          <Seccao id="calendario" titulo="Calendário eleitoral">
            <p className="mb-4 text-suave">Atos eleitorais por ordem cronológica.</p>
            <ListaCalendario atos={eleicao.calendario} />
          </Seccao>

          <Seccao id="candidaturas" titulo="Candidaturas">
            {eleicao.candidaturas.length > 0 ? (
              <>
                {eleicao.tipo === "autarquicas" && (
                  <p className="mb-3 text-suave">
                    As candidaturas variam de concelho para concelho. Os grupos de cidadãos aparecem agregados.
                  </p>
                )}
                <ul className="grid gap-3 sm:grid-cols-2">
                  {eleicao.candidaturas.map((c) => (
                    <li key={c.id} className="flex items-center justify-between gap-3 rounded-lg border border-linha bg-white p-4">
                      <span className="font-semibold">
                        {c.nome}
                        {c.sigla && <span className="font-normal text-suave"> ({c.sigla})</span>}
                      </span>
                      <Etiqueta tom={c.estado === "admitida" ? "ok" : "neutro"}>
                        {c.estado === "admitida" ? "Admitida" : "Em apreciação"}
                      </Etiqueta>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-suave">Nomes de candidaturas fictícios — protótipo com dados demonstrativos.</p>
              </>
            ) : (
              <p className="rounded-lg border border-linha bg-fundo p-4">{eleicao.notaCandidaturas}</p>
            )}
          </Seccao>

          <Seccao id="eleitor" titulo="Informação ao eleitor">
            <ul className="grid gap-3 md:grid-cols-3">
              {eleicao.informacaoEleitor.map((i) => (
                <li key={i.titulo} className="rounded-lg border border-linha bg-white p-4">
                  <h3 className="text-lg font-semibold">{i.titulo}</h3>
                  <p className="mt-1 text-suave">{i.texto}</p>
                  {i.ligacao && (
                    <Link href={i.ligacao.href} className="mt-2 inline-flex items-center gap-1.5 font-semibold">
                      {i.ligacao.rotulo}
                      <Icone nome="seta" className="h-4 w-4" />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </Seccao>

          <Seccao id="comunicados" titulo="Comunicados e notícias">
            {comunicados.length > 0 ? (
              <ListaPublicacoes publicacoes={comunicados} />
            ) : (
              <p className="rounded-lg border border-linha bg-fundo p-4">Ainda não há comunicados sobre esta eleição.</p>
            )}
          </Seccao>

          <Seccao id="documentos" titulo="Documentos">
            {documentos.length > 0 ? (
              <ListaDocumentos documentos={documentos} />
            ) : (
              <p className="rounded-lg border border-linha bg-fundo p-4">Ainda não há documentos associados a esta eleição.</p>
            )}
            <p className="mt-3">
              <Link href={`/documentos/?eleicao=${eleicao.id}`} className="font-semibold">
                Pesquisar documentos desta eleição
              </Link>
            </p>
          </Seccao>

          <Seccao id="resultados" titulo="Resultados">
            {resultados ? (
              <div className="flex flex-col gap-3 rounded-lg border border-linha bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <EtiquetaResultados estado={resultados.estado} />
                  <span className="text-suave">por {eleicao.tipo === "autarquicas" ? "concelho" : "círculo"} e total nacional</span>
                </div>
                <Link href={`/resultados/?eleicao=${eleicao.id}`} className="botao botao-primario">
                  <Icone nome="grafico" />
                  Ver resultados
                </Link>
              </div>
            ) : (
              <p className="rounded-lg border border-linha bg-fundo p-4">
                Os resultados serão publicados depois do dia da eleição.
              </p>
            )}
          </Seccao>
        </div>
      </Contentor>
    </>
  );
}
