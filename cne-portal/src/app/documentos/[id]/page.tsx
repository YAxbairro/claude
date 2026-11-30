import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { listarDocumentos, obterDocumento, obterEleicao } from "@/data";
import { rotulosTipoDocumento } from "@/data/documentos";
import { dataLonga, tamanhoFicheiro } from "@/utils/formatar";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { Icone } from "@/components/ui/Icone";

type Params = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return listarDocumentos().map((d) => ({ id: d.id }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  return { title: obterDocumento(id)?.titulo ?? "Documento" };
}

export default async function PaginaDocumento({ params }: Params) {
  const { id } = await params;
  const doc = obterDocumento(id);
  if (!doc) notFound();
  const eleicao = doc.eleicaoId ? obterEleicao(doc.eleicaoId) : undefined;
  const f = doc.ficheiro;

  const linhas: [string, React.ReactNode][] = [
    ["Categoria", rotulosTipoDocumento[doc.tipo]],
    ["Data", <time key="d" dateTime={doc.data}>{dataLonga(doc.data)}</time>],
    ["Eleição", eleicao ? <Link key="e" href={`/eleicoes/${eleicao.slug}/`}>{eleicao.nome}</Link> : "Geral (sem eleição associada)"],
    ["Formato", f ? f.formato : "—"],
    ["Tamanho do ficheiro", f ? tamanhoFicheiro(f.tamanhoBytes) : "—"],
  ];

  return (
    <>
      <CabecalhoPagina
        titulo={doc.titulo}
        trilho={[{ rotulo: "Legislação e documentos", href: "/documentos/" }, { rotulo: "Documento" }]}
        introducao={doc.resumo}
      />
      <Contentor className="space-y-6 py-8">
        <dl className="divide-y divide-linha rounded-lg border border-linha bg-white">
          {linhas.map(([r, v]) => (
            <div key={r} className="grid gap-1 p-4 sm:grid-cols-[14rem_1fr]">
              <dt className="font-semibold text-suave">{r}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>

        {f ? (
          <div className="space-y-2">
            <a href={f.href} className="botao botao-primario" download>
              <Icone nome="transferir" />
              Descarregar documento ({f.formato}, {tamanhoFicheiro(f.tamanhoBytes)})
            </a>
            <p className="text-sm text-suave">Ficheiro de teste: não é uma publicação da CNE.</p>
          </div>
        ) : (
          <div role="note" className="rounded-lg border-2 border-dashed border-neutro-borda bg-neutro-fundo p-4">
            <p className="font-semibold">Documento demonstrativo — sem ficheiro associado.</p>
            <p className="mt-1 text-sm text-suave">
              Este registo existe apenas para testar a pesquisa e a navegação. O ficheiro oficial será disponibilizado pela CNE.
            </p>
          </div>
        )}

        <p>
          <Link href="/documentos/" className="font-semibold">
            ← Voltar a Legislação e documentos
          </Link>
        </p>
      </Contentor>
    </>
  );
}
