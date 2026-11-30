import Link from "next/link";
import type { AtoCalendario } from "@/data/tipos";
import { obterDocumento } from "@/data";
import { dataCurta, intervaloDatas } from "@/utils/formatar";
import { Icone } from "@/components/ui/Icone";
import { EtiquetaAto } from "./EtiquetasEstado";

/**
 * Calendário eleitoral em lista cronológica.
 * Cada ato indica a data, o estado e, quando existe, o documento de referência.
 */
export function ListaCalendario({ atos, nivelTitulo = 3 }: { atos: AtoCalendario[]; nivelTitulo?: 3 | 4 }) {
  const ordenados = [...atos].sort((a, b) => a.data.localeCompare(b.data));
  const Titulo = nivelTitulo === 3 ? "h3" : "h4";
  return (
    <ol className="divide-y divide-linha rounded-lg border border-linha bg-white">
      {ordenados.map((ato) => {
        const doc = ato.documentoId ? obterDocumento(ato.documentoId) : undefined;
        return (
          <li
            key={ato.id}
            className={`grid gap-2 p-4 sm:grid-cols-[11rem_1fr] sm:gap-6 ${ato.estado === "em-curso" ? "bg-aviso-fundo/50" : ""}`}
          >
            <div>
              <time dateTime={ato.data} className="block text-lg font-bold text-cne-800">
                {dataCurta(ato.data)}
              </time>
              {ato.dataFim && (
                <span className="text-sm text-suave">
                  até <time dateTime={ato.dataFim}>{dataCurta(ato.dataFim)}</time>
                </span>
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <Titulo className="text-lg font-semibold text-texto">{ato.ato}</Titulo>
                <EtiquetaAto estado={ato.estado} />
              </div>
              <p className="sr-only">Data: {intervaloDatas(ato.data, ato.dataFim)}.</p>
              {ato.descricao && <p className="mt-1 text-suave">{ato.descricao}</p>}
              {doc && (
                <p className="mt-2">
                  <Link href={`/documentos/${doc.id}/`} className="inline-flex items-center gap-1.5 font-semibold">
                    <Icone nome="documento" className="h-4 w-4" />
                    Documento de referência<span className="sr-only">: {doc.titulo}</span>
                  </Link>
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
