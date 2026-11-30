import type { ReactNode } from "react";

/** Largura máxima de leitura e margens laterais (16 px em telemóvel). */
export function Contentor({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}
