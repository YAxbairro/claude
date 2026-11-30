import type { Metadata } from "next";
import { listarPublicacoes } from "@/data";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { ExploradorPublicacoes } from "@/components/noticias/ExploradorPublicacoes";

export const metadata: Metadata = { title: "Notícias e comunicados" };

export default function PaginaNoticias() {
  return (
    <>
      <CabecalhoPagina
        titulo="Notícias e comunicados"
        introducao="Notícias, comunicados oficiais e avisos, com data de publicação. Use os filtros para consultar o arquivo por ano e mês."
        trilho={[{ rotulo: "Notícias" }]}
      />
      <Contentor className="py-8">
        <ExploradorPublicacoes publicacoes={listarPublicacoes()} />
      </Contentor>
    </>
  );
}
