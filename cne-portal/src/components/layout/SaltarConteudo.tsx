/** Ligação «Saltar para o conteúdo» — a primeira paragem do teclado. */
export function SaltarConteudo() {
  return (
    <a
      href="#conteudo"
      className="sr-only z-50 rounded-md bg-cne-900 px-4 py-3 font-semibold text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:text-white"
    >
      Saltar para o conteúdo
    </a>
  );
}
