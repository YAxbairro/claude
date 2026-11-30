import type { Metadata } from "next";
import { listarDocumentos, listarEleicoes } from "@/data";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { ExploradorDocumentos } from "@/components/documentos/ExploradorDocumentos";

export const metadata: Metadata = { title: "Legislação e documentos" };

export default function PaginaDocumentos() {
  return (
    <>
      <CabecalhoPagina
        titulo="Legislação e documentos"
        introducao="Pesquise leis, deliberações, calendários, mapas de resultados, relatórios e guias. Os documentos demonstrativos sem ficheiro estão assinalados."
        trilho={[{ rotulo: "Legislação e documentos" }]}
      />
      <Contentor className="py-8">
        <ExploradorDocumentos documentos={listarDocumentos()} eleicoes={listarEleicoes()} />
      </Contentor>
    </>
  );
}
