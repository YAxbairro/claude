import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { EspacoReservado } from "@/components/ui/EspacoReservado";

export const metadata: Metadata = { title: "Composição" };

export default function PaginaComposicao() {
  return (
    <>
      <CabecalhoPagina
        titulo="Composição"
        introducao="Membros da Comissão Nacional de Eleições."
        trilho={[{ rotulo: "Sobre a CNE", href: "/sobre/" }, { rotulo: "Composição" }]}
      />
      <Contentor className="max-w-4xl space-y-4 py-8">
        <EspacoReservado titulo="Membros da CNE">
          Inserir, para cada membro: nome, cargo na Comissão, entidade que o designou e início do mandato. Fotografias são
          opcionais e devem ter texto alternativo.
        </EspacoReservado>
        <EspacoReservado titulo="Serviços de apoio">
          Inserir a organização dos serviços técnicos e administrativos, quando aplicável.
        </EspacoReservado>
      </Contentor>
    </>
  );
}
