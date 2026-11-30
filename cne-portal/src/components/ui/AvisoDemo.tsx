import { Icone } from "./Icone";

/**
 * Aviso bem visível de que os dados são demonstrativos.
 * Usado sobretudo nas páginas de resultados e de locais de votação.
 */
export function AvisoDemo({ children }: { children?: React.ReactNode }) {
  return (
    <div role="note" className="flex gap-3 rounded-md border-2 border-aviso-borda bg-aviso-fundo p-4 text-aviso-texto">
      <Icone nome="aviso" className="mt-0.5 h-6 w-6" />
      <div>
        <p className="font-bold">Protótipo — dados demonstrativos</p>
        <p className="mt-1 text-sm">
          {children ?? "Os valores apresentados são fictícios e servem apenas para testar o portal. Não são resultados nem publicações da CNE."}
        </p>
      </div>
    </div>
  );
}
