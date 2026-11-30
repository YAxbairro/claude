import Link from "next/link";
import { Icone, type NomeIcone } from "@/components/ui/Icone";

const acessos: { rotulo: string; descricao: string; href: string; icone: NomeIcone }[] = [
  { rotulo: "Calendário eleitoral", descricao: "Datas e prazos de cada eleição", href: "/calendario/", icone: "calendario" },
  { rotulo: "Onde votar", descricao: "Locais e mesas de voto por localidade", href: "/onde-votar/", icone: "local" },
  { rotulo: "Resultados eleitorais", descricao: "Por eleição, ano e círculo", href: "/resultados/", icone: "grafico" },
  { rotulo: "Legislação e documentos", descricao: "Leis, deliberações e mapas", href: "/documentos/", icone: "documento" },
];

export function AcessosDiretos() {
  return (
    <section aria-labelledby="titulo-acessos">
      <h2 id="titulo-acessos" className="text-2xl font-bold">
        Acessos diretos
      </h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {acessos.map((a) => (
          <li key={a.href}>
            <Link
              href={a.href}
              className="group flex h-full items-start gap-3 rounded-lg border border-linha bg-white p-4 no-underline shadow-sm hover:border-cne-500 hover:bg-cne-50"
            >
              <span className="rounded-md bg-cne-50 p-2 text-cne-700 group-hover:bg-white">
                <Icone nome={a.icone} className="h-6 w-6" />
              </span>
              <span>
                <span className="block text-lg font-bold text-cne-800 underline decoration-cne-200 group-hover:decoration-cne-700">
                  {a.rotulo}
                </span>
                <span className="block text-sm text-suave">{a.descricao}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
