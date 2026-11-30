import type { Metadata } from "next";
import { listarEleicoes } from "@/data";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { ExploradorEleicoes } from "@/components/eleicoes/ExploradorEleicoes";

export const metadata: Metadata = { title: "Eleições" };

export default function PaginaEleicoes() {
  return (
    <>
      <CabecalhoPagina
        titulo="Eleições"
        introducao="Consulte as eleições presidenciais, legislativas e autárquicas: datas, calendário, candidaturas, documentos e resultados."
        trilho={[{ rotulo: "Eleições" }]}
      />
      <Contentor className="py-8">
        <ExploradorEleicoes eleicoes={listarEleicoes()} />
      </Contentor>
    </>
  );
}
