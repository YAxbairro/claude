import type { LinhaCandidatura } from "@/utils/resultados";
import { percentagem } from "@/utils/formatar";

/**
 * Gráfico de barras horizontais em HTML/CSS (leve, sem bibliotecas).
 * Todas as barras usam a mesma cor institucional, para manter a neutralidade.
 * Os valores estão escritos ao lado de cada barra e repetidos na tabela.
 */
export function GraficoBarras({ linhas, validos }: { linhas: LinhaCandidatura[]; validos: number }) {
  return (
    <figure className="rounded-lg border border-linha bg-white p-4">
      <figcaption className="text-sm text-suave">
        Gráfico: percentagem de votos válidos por candidatura (escala de 0 a 100&nbsp;%). Os mesmos valores estão na tabela seguinte.
      </figcaption>
      <ul className="mt-3 space-y-3" aria-hidden="true">
        {linhas.map((l) => (
          <li key={l.candidatura.id}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="font-semibold">{l.candidatura.sigla ?? l.candidatura.nome}</span>
              <span className="font-bold tabular-nums">{percentagem(l.votos, validos)}</span>
            </div>
            <div className="mt-1 h-4 w-full rounded-sm bg-cne-50">
              <div className="h-4 rounded-sm bg-cne-700" style={{ width: `${l.percentagem}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}
