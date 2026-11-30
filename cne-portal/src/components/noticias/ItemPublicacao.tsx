import Link from "next/link";
import type { Publicacao } from "@/data/tipos";
import { rotulosTipoPublicacao } from "@/data/publicacoes";
import { dataLonga } from "@/utils/formatar";
import { Etiqueta } from "@/components/ui/Etiqueta";

export function ItemPublicacao({ publicacao, nivel = 3 }: { publicacao: Publicacao; nivel?: 2 | 3 }) {
  const Titulo = nivel === 2 ? "h2" : "h3";
  return (
    <article className="p-4">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <Etiqueta tom={publicacao.tipo === "aviso" ? "aviso" : publicacao.tipo === "comunicado" ? "info" : "neutro"}>
          {rotulosTipoPublicacao[publicacao.tipo]}
        </Etiqueta>
        <span className="text-suave">
          Publicado em <time dateTime={publicacao.data}>{dataLonga(publicacao.data)}</time>
        </span>
      </div>
      <Titulo className="mt-2 text-lg font-semibold">
        <Link href={`/noticias/${publicacao.slug}/`}>{publicacao.titulo}</Link>
      </Titulo>
      <p className="mt-1 text-suave">{publicacao.resumo}</p>
    </article>
  );
}

export function ListaPublicacoes({ publicacoes, nivel = 3 }: { publicacoes: Publicacao[]; nivel?: 2 | 3 }) {
  return (
    <ul className="divide-y divide-linha rounded-lg border border-linha bg-white">
      {publicacoes.map((p) => (
        <li key={p.id}>
          <ItemPublicacao publicacao={p} nivel={nivel} />
        </li>
      ))}
    </ul>
  );
}
