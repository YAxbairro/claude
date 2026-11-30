import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { EspacoReservado } from "@/components/ui/EspacoReservado";

export const metadata: Metadata = { title: "Competências" };

export default function PaginaCompetencias() {
  return (
    <>
      <CabecalhoPagina
        titulo="Competências"
        introducao="Atribuições da Comissão Nacional de Eleições, segundo a lei eleitoral."
        trilho={[{ rotulo: "Sobre a CNE", href: "/sobre/" }, { rotulo: "Competências" }]}
      />
      <Contentor className="max-w-4xl space-y-4 py-8">
        <EspacoReservado titulo="Lista de competências da CNE">
          Inserir a lista oficial de competências, com referência aos artigos da legislação aplicável. Sugestão de estrutura: uma
          frase curta por competência, agrupadas por tema (recenseamento, processo eleitoral, campanha, esclarecimento cívico).
        </EspacoReservado>
        <EspacoReservado titulo="Base legal">
          Referência e ligação para os diplomas que definem as competências, disponíveis em Legislação e documentos.
        </EspacoReservado>
      </Contentor>
    </>
  );
}
