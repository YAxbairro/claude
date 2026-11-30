import type { ReactNode } from "react";

export interface Opcao {
  valor: string;
  rotulo: string;
}

export interface GrupoOpcoes {
  grupo: string;
  opcoes: Opcao[];
}

/** Lista de seleção com rótulo visível (WCAG 3.3.2). */
export function CampoSelecao({
  id,
  rotulo,
  valor,
  aoMudar,
  opcoes,
  grupos,
  ajuda,
}: {
  id: string;
  rotulo: string;
  valor: string;
  aoMudar: (v: string) => void;
  opcoes?: Opcao[];
  grupos?: GrupoOpcoes[];
  ajuda?: string;
}) {
  const idAjuda = ajuda ? `${id}-ajuda` : undefined;
  return (
    <div>
      <label htmlFor={id} className="rotulo">
        {rotulo}
      </label>
      <select id={id} className="campo" value={valor} onChange={(e) => aoMudar(e.target.value)} aria-describedby={idAjuda}>
        {opcoes?.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.rotulo}
          </option>
        ))}
        {grupos?.map((g) => (
          <optgroup key={g.grupo} label={g.grupo}>
            {g.opcoes.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.rotulo}
              </option>
            ))}
          </optgroup>
        ))}
      </select>
      {ajuda && (
        <p id={idAjuda} className="mt-1 text-sm text-suave">
          {ajuda}
        </p>
      )}
    </div>
  );
}

/** Campo de texto para pesquisa, com rótulo visível. */
export function CampoPesquisa({
  id,
  rotulo,
  valor,
  aoMudar,
  placeholder,
  ajuda,
}: {
  id: string;
  rotulo: string;
  valor: string;
  aoMudar: (v: string) => void;
  placeholder?: string;
  ajuda?: string;
}) {
  const idAjuda = ajuda ? `${id}-ajuda` : undefined;
  return (
    <div>
      <label htmlFor={id} className="rotulo">
        {rotulo}
      </label>
      <input
        id={id}
        type="search"
        className="campo"
        value={valor}
        placeholder={placeholder}
        onChange={(e) => aoMudar(e.target.value)}
        aria-describedby={idAjuda}
        autoComplete="off"
        spellCheck={false}
      />
      {ajuda && (
        <p id={idAjuda} className="mt-1 text-sm text-suave">
          {ajuda}
        </p>
      )}
    </div>
  );
}

/** Caixa de filtros com título e contagem anunciada a leitores de ecrã. */
export function PainelFiltros({
  titulo = "Filtrar",
  children,
  contagem,
  aoLimpar,
  temFiltros,
}: {
  titulo?: string;
  children: ReactNode;
  contagem: string;
  aoLimpar?: () => void;
  temFiltros?: boolean;
}) {
  return (
    <section aria-labelledby="titulo-filtros" className="rounded-lg border border-linha bg-fundo p-4 sm:p-5">
      <h2 id="titulo-filtros" className="text-lg font-bold">
        {titulo}
      </h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-linha pt-3">
        <p role="status" aria-live="polite" className="font-semibold">
          {contagem}
        </p>
        {aoLimpar && temFiltros && (
          <button type="button" onClick={aoLimpar} className="botao botao-secundario min-h-10 py-1 text-sm">
            Limpar filtros
          </button>
        )}
      </div>
    </section>
  );
}
