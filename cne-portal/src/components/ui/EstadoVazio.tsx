import type { ReactNode } from "react";

/** Mensagem para pesquisas e filtros sem resultados. */
export function EstadoVazio({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border border-linha bg-fundo p-6 text-center">
      <p className="text-lg font-semibold text-texto">{titulo}</p>
      {children && <div className="mt-2 text-suave">{children}</div>}
    </div>
  );
}
