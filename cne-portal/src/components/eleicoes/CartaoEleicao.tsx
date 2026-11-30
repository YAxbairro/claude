import Link from "next/link";
import type { Eleicao } from "@/data/tipos";
import { rotulosTipoEleicao } from "@/data/rotulos";
import { dataLonga } from "@/utils/formatar";
import { EtiquetaEleicao } from "./EtiquetasEstado";

export function CartaoEleicao({ eleicao, nivel = 3 }: { eleicao: Eleicao; nivel?: 2 | 3 }) {
  const Titulo = nivel === 2 ? "h2" : "h3";
  return (
    <article className="relative flex h-full flex-col rounded-lg border border-linha bg-white p-5 shadow-sm transition-shadow focus-within:shadow-md hover:shadow-md">
      <p className="text-sm font-semibold uppercase tracking-wide text-suave">{rotulosTipoEleicao[eleicao.tipo]}</p>
      <Titulo className="mt-1 text-xl font-bold">
        <Link href={`/eleicoes/${eleicao.slug}/`} className="no-underline after:absolute after:inset-0 hover:underline">
          {eleicao.nome}
        </Link>
      </Titulo>
      <p className="mt-2">
        <span className="text-suave">Data: </span>
        <time dateTime={eleicao.data} className="font-semibold">
          {dataLonga(eleicao.data)}
        </time>
        {eleicao.dataIndicativa && <span className="text-suave"> (indicativa)</span>}
      </p>
      <div className="mt-3">
        <EtiquetaEleicao estado={eleicao.estado} />
      </div>
    </article>
  );
}
