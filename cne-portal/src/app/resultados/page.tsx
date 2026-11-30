import type { Metadata } from "next";
import type { Documento } from "@/data/tipos";
import { listarEleicoes, obterDocumento, resultados } from "@/data";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { AvisoDemo } from "@/components/ui/AvisoDemo";
import { ExploradorResultados } from "@/components/resultados/ExploradorResultados";

export const metadata: Metadata = { title: "Resultados eleitorais" };

export default function PaginaResultados() {
  const documentos: Record<string, Documento> = {};
  for (const r of resultados) {
    const d = r.documentoOficialId ? obterDocumento(r.documentoOficialId) : undefined;
    if (d) documentos[d.id] = d;
  }

  return (
    <>
      <CabecalhoPagina
        titulo="Resultados eleitorais"
        introducao="Consulte os resultados por eleição, ano e círculo eleitoral, ou o total nacional. Pode exportar os valores apresentados em formato CSV."
        trilho={[{ rotulo: "Resultados eleitorais" }]}
      />
      <Contentor className="space-y-6 py-8">
        <AvisoDemo>
          Os resultados, candidaturas e documentos desta página são fictícios e servem apenas para testar o portal. Não são
          resultados eleitorais nem publicações da CNE.
        </AvisoDemo>
        <ExploradorResultados eleicoes={listarEleicoes()} resultados={resultados} documentos={documentos} />
      </Contentor>
    </>
  );
}
