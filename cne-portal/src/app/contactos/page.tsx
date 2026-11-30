import type { Metadata } from "next";
import { site } from "@/data/site";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { EspacoReservado } from "@/components/ui/EspacoReservado";

export const metadata: Metadata = { title: "Contactos" };

export default function PaginaContactos() {
  const c = site.contactos;
  const linhas: [string, string | null][] = [
    ["Morada", c.morada],
    ["Telefone", c.telefone],
    ["Correio eletrónico", c.email],
    ["Horário de atendimento", c.horario],
  ];
  return (
    <>
      <CabecalhoPagina
        titulo="Contactos"
        introducao="Contactos da Comissão Nacional de Eleições para eleitores, candidaturas e comunicação social."
        trilho={[{ rotulo: "Contactos" }]}
      />
      <Contentor className="max-w-4xl space-y-6 py-8">
        <dl className="divide-y divide-linha rounded-lg border border-linha bg-white">
          {linhas.map(([r, v]) => (
            <div key={r} className="grid gap-1 p-4 sm:grid-cols-[14rem_1fr]">
              <dt className="font-semibold text-suave">{r}</dt>
              <dd>{v ?? <span className="italic text-suave">[A inserir pela CNE]</span>}</dd>
            </div>
          ))}
        </dl>
        <EspacoReservado titulo="Contactos para a comunicação social">
          Inserir o contacto do gabinete de imprensa ou da pessoa responsável pelas relações com os jornalistas.
        </EspacoReservado>
        <EspacoReservado titulo="Delegações e comissões de recenseamento">
          Inserir, se aplicável, os contactos por concelho e no estrangeiro.
        </EspacoReservado>
        <p className="text-sm text-suave">
          Este protótipo não inclui formulário de contacto, para não recolher dados pessoais.
        </p>
      </Contentor>
    </>
  );
}
