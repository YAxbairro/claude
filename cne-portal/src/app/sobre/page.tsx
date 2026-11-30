import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { EspacoReservado } from "@/components/ui/EspacoReservado";
import { Icone } from "@/components/ui/Icone";

export const metadata: Metadata = { title: "Sobre a CNE" };

const paginas = [
  { href: "/sobre/competencias/", titulo: "Competências", texto: "O que a CNE faz e quais são as suas atribuições." },
  { href: "/sobre/composicao/", titulo: "Composição", texto: "Membros da Comissão e respetivos mandatos." },
  { href: "/contactos/", titulo: "Contactos", texto: "Morada, telefone, correio eletrónico e horário." },
];

export default function PaginaSobre() {
  return (
    <>
      <CabecalhoPagina
        titulo="Sobre a CNE"
        introducao="A Comissão Nacional de Eleições é o órgão responsável pela supervisão dos processos eleitorais em Cabo Verde."
        trilho={[{ rotulo: "Sobre a CNE" }]}
      />
      <Contentor className="space-y-8 py-8">
        <EspacoReservado titulo="Apresentação institucional">
          Texto de apresentação da CNE (missão, enquadramento legal e princípios de atuação), a fornecer pela CNE.
        </EspacoReservado>
        <ul className="grid gap-4 md:grid-cols-3">
          {paginas.map((p) => (
            <li key={p.href}>
              <Link
                href={p.href}
                className="group flex h-full flex-col rounded-lg border border-linha bg-white p-5 no-underline shadow-sm hover:border-cne-500 hover:bg-cne-50"
              >
                <span className="flex items-center justify-between text-xl font-bold text-cne-800 underline decoration-cne-200 group-hover:decoration-cne-700">
                  {p.titulo}
                  <Icone nome="seta" />
                </span>
                <span className="mt-1 text-suave">{p.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Contentor>
    </>
  );
}
