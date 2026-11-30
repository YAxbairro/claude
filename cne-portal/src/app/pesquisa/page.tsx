import type { Metadata } from "next";
import { listarDocumentos, listarEleicoes, listarPublicacoes, rotulosTipoEleicao } from "@/data";
import { rotulosTipoDocumento } from "@/data/documentos";
import { rotulosTipoPublicacao } from "@/data/publicacoes";
import { navegacaoPrincipal } from "@/data/site";
import { dataLonga } from "@/utils/formatar";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { PesquisaGlobal, type EntradaIndice } from "@/components/pesquisa/PesquisaGlobal";

export const metadata: Metadata = { title: "Pesquisa" };

/** Índice de pesquisa gerado a partir dos dados locais. */
function construirIndice(): EntradaIndice[] {
  const paginas: EntradaIndice[] = [
    ...navegacaoPrincipal.map((n) => ({ titulo: n.rotulo, href: n.href, seccao: "Páginas" })),
    { titulo: "Calendário eleitoral", href: "/calendario/", seccao: "Páginas", resumo: "Datas e prazos de cada eleição" },
    { titulo: "Onde votar", href: "/onde-votar/", seccao: "Páginas", resumo: "Locais de votação e mesas por concelho e localidade" },
    { titulo: "Competências", href: "/sobre/competencias/", seccao: "Páginas" },
    { titulo: "Composição", href: "/sobre/composicao/", seccao: "Páginas" },
    { titulo: "Declaração de acessibilidade", href: "/acessibilidade/", seccao: "Páginas" },
  ];
  const eleicoes = listarEleicoes().flatMap((e) => [
    {
      titulo: e.nome,
      href: `/eleicoes/${e.slug}/`,
      seccao: "Eleições",
      resumo: `${rotulosTipoEleicao[e.tipo]} — ${e.resumo}`,
      data: dataLonga(e.data),
    },
    {
      titulo: `Calendário — ${e.nome}`,
      href: `/calendario/?eleicao=${e.id}`,
      seccao: "Eleições",
      resumo: e.calendario.map((a) => a.ato).join(", "),
    },
  ]);
  const docs = listarDocumentos().map((d) => ({
    titulo: d.titulo,
    href: `/documentos/${d.id}/`,
    seccao: "Legislação e documentos",
    resumo: `${rotulosTipoDocumento[d.tipo]}${d.resumo ? ` — ${d.resumo}` : ""}`,
    data: dataLonga(d.data),
  }));
  const pubs = listarPublicacoes().map((p) => ({
    titulo: p.titulo,
    href: `/noticias/${p.slug}/`,
    seccao: "Notícias e comunicados",
    resumo: `${rotulosTipoPublicacao[p.tipo]} — ${p.resumo}`,
    data: dataLonga(p.data),
  }));
  return [...eleicoes, ...docs, ...pubs, ...paginas];
}

export default function PaginaPesquisa() {
  return (
    <>
      <CabecalhoPagina titulo="Pesquisa" trilho={[{ rotulo: "Pesquisa" }]} />
      <Contentor className="py-8">
        <PesquisaGlobal indice={construirIndice()} />
      </Contentor>
    </>
  );
}
