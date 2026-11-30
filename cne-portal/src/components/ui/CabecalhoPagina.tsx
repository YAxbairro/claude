import type { ReactNode } from "react";
import { Contentor } from "./Contentor";
import { Trilho, type ItemTrilho } from "./Trilho";

/** Cabeçalho de página: trilho, título (h1) e introdução. */
export function CabecalhoPagina({
  titulo,
  introducao,
  trilho,
  extra,
}: {
  titulo: string;
  introducao?: ReactNode;
  trilho?: ItemTrilho[];
  extra?: ReactNode;
}) {
  return (
    <div className="border-b border-linha bg-fundo">
      <Contentor className="py-6 sm:py-8">
        {trilho && <Trilho itens={trilho} />}
        <h1 className="mt-3 text-3xl font-bold sm:text-4xl">{titulo}</h1>
        {introducao && <div className="mt-3 max-w-3xl text-lg text-suave">{introducao}</div>}
        {extra && <div className="mt-4">{extra}</div>}
      </Contentor>
    </div>
  );
}
