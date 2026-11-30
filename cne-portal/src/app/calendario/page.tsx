import type { Metadata } from "next";
import { listarEleicoes, proximaEleicao } from "@/data";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { ListaCalendario } from "@/components/eleicoes/ListaCalendario";
import { SeletorCalendario } from "@/components/eleicoes/SeletorCalendario";
import { dataLonga } from "@/utils/formatar";

export const metadata: Metadata = { title: "Calendário eleitoral" };

export default function PaginaCalendario() {
  const proxima = proximaEleicao();
  const opcoes = listarEleicoes().map((e) => ({
    id: e.id,
    slug: e.slug,
    nome: e.nome,
    conteudo: (
      <>
        <p className="mb-4 text-suave">
          Dia da eleição: <strong className="text-texto">{dataLonga(e.data)}</strong>
          {e.dataIndicativa && " (data indicativa)"}. Atos por ordem cronológica.
        </p>
        <ListaCalendario atos={e.calendario} />
      </>
    ),
  }));

  return (
    <>
      <CabecalhoPagina
        titulo="Calendário eleitoral"
        introducao="Datas e prazos de cada eleição, por ordem cronológica, com o estado de cada ato e o documento de referência quando disponível."
        trilho={[{ rotulo: "Eleições", href: "/eleicoes/" }, { rotulo: "Calendário eleitoral" }]}
      />
      <Contentor className="py-8">
        <SeletorCalendario opcoes={opcoes} padrao={proxima.id} />
      </Contentor>
    </>
  );
}
