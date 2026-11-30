import Link from "next/link";
import type { Documento } from "@/data/tipos";
import { rotulosTipoDocumento } from "@/data/documentos";
import { dataLonga, tamanhoFicheiro } from "@/utils/formatar";
import { Etiqueta } from "@/components/ui/Etiqueta";
import { Icone } from "@/components/ui/Icone";

/** Item de lista de documentos: título, categoria, data, formato e tamanho. */
export function ItemDocumento({ documento, nivel = 3 }: { documento: Documento; nivel?: 2 | 3 }) {
  const Titulo = nivel === 2 ? "h2" : "h3";
  const f = documento.ficheiro;
  return (
    <article className="flex gap-3 p-4">
      <Icone nome="documento" className="mt-1 hidden h-6 w-6 text-cne-600 sm:block" />
      <div className="min-w-0 flex-1">
        <Titulo className="text-lg font-semibold">
          <Link href={`/documentos/${documento.id}/`}>{documento.titulo}</Link>
        </Titulo>
        <dl className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-suave">
          <div className="flex gap-1">
            <dt>Categoria:</dt>
            <dd className="font-semibold text-texto">{rotulosTipoDocumento[documento.tipo]}</dd>
          </div>
          <div className="flex gap-1">
            <dt>Data:</dt>
            <dd className="font-semibold text-texto">
              <time dateTime={documento.data}>{dataLonga(documento.data)}</time>
            </dd>
          </div>
          {f && (
            <div className="flex gap-1">
              <dt>Ficheiro:</dt>
              <dd className="font-semibold text-texto">
                {f.formato}, {tamanhoFicheiro(f.tamanhoBytes)}
              </dd>
            </div>
          )}
        </dl>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          {f ? (
            <a href={f.href} className="inline-flex items-center gap-1.5 font-semibold" download>
              <Icone nome="transferir" className="h-4 w-4" />
              Descarregar<span className="sr-only"> {documento.titulo}</span> ({f.formato}, {tamanhoFicheiro(f.tamanhoBytes)})
            </a>
          ) : (
            <Etiqueta tom="neutro">Demonstrativo — sem ficheiro associado</Etiqueta>
          )}
        </div>
      </div>
    </article>
  );
}

export function ListaDocumentos({ documentos, nivel = 3 }: { documentos: Documento[]; nivel?: 2 | 3 }) {
  return (
    <ul className="divide-y divide-linha rounded-lg border border-linha bg-white">
      {documentos.map((d) => (
        <li key={d.id}>
          <ItemDocumento documento={d} nivel={nivel} />
        </li>
      ))}
    </ul>
  );
}
