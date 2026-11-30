import type { ReactNode } from "react";

export type TomEtiqueta = "aviso" | "ok" | "info" | "neutro";

const tons: Record<TomEtiqueta, string> = {
  aviso: "bg-aviso-fundo border-aviso-borda text-aviso-texto",
  ok: "bg-ok-fundo border-ok-borda text-ok-texto",
  info: "bg-info-fundo border-info-borda text-info-texto",
  neutro: "bg-neutro-fundo border-neutro-borda text-neutro-texto",
};

const marcadores: Record<TomEtiqueta, string> = {
  aviso: "bg-aviso-borda",
  ok: "bg-ok-borda",
  info: "bg-info-borda",
  neutro: "bg-neutro-borda",
};

/**
 * Etiqueta de estado. A cor nunca é a única pista: o texto diz sempre o estado.
 */
export function Etiqueta({ tom, children, className = "" }: { tom: TomEtiqueta; children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 max-w-full rounded-2xl border px-2.5 py-0.5 text-sm font-semibold leading-6 ${tons[tom]} ${className}`}
    >
      <span aria-hidden="true" className={`inline-block h-2 w-2 rounded-full ${marcadores[tom]}`} />
      {children}
    </span>
  );
}
