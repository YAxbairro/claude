import Link from "next/link";
import { listarEleicoes, listarPublicacoes, obterResultados, proximaEleicao, rotulosTipoEleicao } from "@/data";
import { dataLonga, diaSemana } from "@/utils/formatar";
import { Contentor } from "@/components/ui/Contentor";
import { Icone } from "@/components/ui/Icone";
import { AcessosDiretos } from "@/components/home/AcessosDiretos";
import { EtiquetaEleicao, EtiquetaResultados } from "@/components/eleicoes/EtiquetasEstado";
import { ListaPublicacoes } from "@/components/noticias/ItemPublicacao";
import { CartaoEleicao } from "@/components/eleicoes/CartaoEleicao";

export default function PaginaInicial() {
  const proxima = proximaEleicao();
  const eleicoes = listarEleicoes();
  const emApuramento = eleicoes.find((e) => e.estado === "apuramento");
  const resultadosApuramento = emApuramento ? obterResultados(emApuramento.id) : undefined;
  const publicacoes = listarPublicacoes();
  const avisos = publicacoes.filter((p) => p.importante);
  const comunicados = publicacoes.filter((p) => p.tipo !== "noticia" && !p.importante).slice(0, 3);
  const recentes = eleicoes.filter((e) => e.estado === "concluida").slice(0, 3);

  return (
    <>
      {/* Destaque: próxima eleição */}
      <section aria-labelledby="titulo-proxima" className="border-b border-linha bg-cne-50">
        <Contentor className="py-8 sm:py-12">
          <h1 className="sr-only">Portal da Comissão Nacional de Eleições</h1>
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-center">
            <div>
              <p className="font-semibold uppercase tracking-wide text-cne-700">Próxima eleição</p>
              <h2 id="titulo-proxima" className="mt-1 text-3xl font-bold sm:text-4xl">
                {proxima.nome}
              </h2>
              <p className="mt-3 text-xl">
                <time dateTime={proxima.data} className="font-bold text-cne-900">
                  {diaSemana(proxima.data).replace(/^./, (c) => c.toUpperCase())}, {dataLonga(proxima.data)}
                </time>
                {proxima.dataIndicativa && <span className="block text-base text-suave">Data indicativa, a confirmar oficialmente.</span>}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <EtiquetaEleicao estado={proxima.estado} />
                <span className="text-suave">{rotulosTipoEleicao[proxima.tipo]}</span>
              </div>
              <p className="mt-3 max-w-2xl text-suave">{proxima.resumo}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={`/eleicoes/${proxima.slug}/`} className="botao botao-primario">
                  Ver a página da eleição
                  <Icone nome="seta" />
                </Link>
                <Link href={`/calendario/?eleicao=${proxima.id}`} className="botao botao-secundario">
                  <Icone nome="calendario" />
                  Calendário eleitoral
                </Link>
              </div>
            </div>

            {emApuramento && resultadosApuramento && (
              <aside aria-labelledby="titulo-apuramento" className="rounded-lg border border-linha bg-white p-5 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-wide text-suave">Eleição recente</p>
                <h2 id="titulo-apuramento" className="mt-1 text-xl font-bold">
                  {emApuramento.nome}
                </h2>
                <div className="mt-2">
                  <EtiquetaResultados estado={resultadosApuramento.estado} />
                </div>
                <p className="mt-2 text-sm text-suave">
                  Os resultados provisórios são atualizados durante o apuramento geral.
                </p>
                <Link href={`/resultados/?eleicao=${emApuramento.id}`} className="mt-3 inline-flex items-center gap-1.5 font-semibold">
                  Consultar resultados
                  <Icone nome="seta" className="h-4 w-4" />
                </Link>
              </aside>
            )}
          </div>
        </Contentor>
      </section>

      <Contentor className="space-y-12 py-10">
        <AcessosDiretos />

        <section aria-labelledby="titulo-comunicados">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="titulo-comunicados" className="text-2xl font-bold">
              Comunicados e avisos
            </h2>
            <Link href="/noticias/" className="font-semibold">
              Ver todos os comunicados e notícias
            </Link>
          </div>

          {avisos.length > 0 && (
            <div className="mt-4 rounded-lg border-2 border-aviso-borda bg-aviso-fundo p-4 sm:p-5">
              <h3 className="flex items-center gap-2 text-lg font-bold text-aviso-texto">
                <Icone nome="aviso" />
                Avisos importantes
              </h3>
              <ul className="mt-2 space-y-3">
                {avisos.map((a) => (
                  <li key={a.id}>
                    <Link href={`/noticias/${a.slug}/`} className="font-semibold text-aviso-texto">
                      {a.titulo}
                    </Link>
                    <p className="text-sm text-aviso-texto">
                      Publicado em <time dateTime={a.data}>{dataLonga(a.data)}</time>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-4">
            <ListaPublicacoes publicacoes={comunicados} />
          </div>
        </section>

        <section aria-labelledby="titulo-recentes">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="titulo-recentes" className="text-2xl font-bold">
              Eleições anteriores
            </h2>
            <Link href="/eleicoes/" className="font-semibold">
              Ver todas as eleições
            </Link>
          </div>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recentes.map((e) => (
              <li key={e.id}>
                <CartaoEleicao eleicao={e} />
              </li>
            ))}
          </ul>
        </section>
      </Contentor>
    </>
  );
}
