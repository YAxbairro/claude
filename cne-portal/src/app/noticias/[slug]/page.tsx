import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listarPublicacoes, obterEleicao, obterPublicacao } from "@/data";
import { rotulosTipoPublicacao } from "@/data/publicacoes";
import { dataLonga } from "@/utils/formatar";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { Etiqueta } from "@/components/ui/Etiqueta";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return listarPublicacoes().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  return { title: obterPublicacao(slug)?.titulo ?? "Notícia" };
}

export default async function PaginaPublicacao({ params }: Params) {
  const { slug } = await params;
  const pub = obterPublicacao(slug);
  if (!pub) notFound();
  const eleicao = pub.eleicaoId ? obterEleicao(pub.eleicaoId) : undefined;

  return (
    <>
      <CabecalhoPagina
        titulo={pub.titulo}
        trilho={[{ rotulo: "Notícias", href: "/noticias/" }, { rotulo: rotulosTipoPublicacao[pub.tipo] }]}
        extra={
          <div className="flex flex-wrap items-center gap-3">
            <Etiqueta tom={pub.tipo === "aviso" ? "aviso" : pub.tipo === "comunicado" ? "info" : "neutro"}>
              {rotulosTipoPublicacao[pub.tipo]}
            </Etiqueta>
            <span>
              Publicado em <time dateTime={pub.data}>{dataLonga(pub.data)}</time>
            </span>
            <Etiqueta tom="neutro">Conteúdo de exemplo</Etiqueta>
          </div>
        }
      />
      <Contentor className="py-8">
        <article className="prosa max-w-3xl text-lg">
          <p className="font-semibold">{pub.resumo}</p>
          {pub.corpo.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </article>
        <div className="mt-8 flex flex-wrap gap-4 border-t border-linha pt-6">
          {eleicao && (
            <Link href={`/eleicoes/${eleicao.slug}/`} className="font-semibold">
              Ver a página da eleição: {eleicao.nome}
            </Link>
          )}
          <Link href="/noticias/" className="font-semibold">
            ← Voltar a Notícias e comunicados
          </Link>
        </div>
      </Contentor>
    </>
  );
}
