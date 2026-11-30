import type { ReactNode } from "react";

/**
 * Espaço identificado para inserir conteúdo oficial da CNE.
 * Torna explícito o que falta, em vez de inventar conteúdo.
 */
export function EspacoReservado({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="rounded-md border-2 border-dashed border-neutro-borda bg-neutro-fundo p-4 sm:p-5">
      <p className="text-sm font-semibold uppercase tracking-wide text-neutro-texto">Espaço para conteúdo oficial</p>
      <p className="mt-1 font-semibold text-texto">{titulo}</p>
      {children && <div className="mt-2 text-sm text-suave">{children}</div>}
    </div>
  );
}
