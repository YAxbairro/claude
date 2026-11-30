import Link from "next/link";
import { site } from "@/data/site";

/**
 * Espaço reservado para o logótipo oficial.
 * Enquanto `site.logotipo` for `null`, apresenta o nome da instituição.
 */
export function Logotipo() {
  return (
    <Link href="/" className="flex min-h-11 items-center gap-3 text-cne-900 no-underline hover:text-cne-900">
      {site.logotipo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={site.logotipo.src} width={site.logotipo.largura} height={site.logotipo.altura} alt={site.nome} />
      ) : (
        <>
          <span
            aria-hidden="true"
            title="Espaço para o logótipo oficial"
            className="hidden h-12 w-12 shrink-0 items-center justify-center rounded border-2 border-dashed border-cne-200 text-[10px] font-semibold uppercase text-cne-600 sm:flex"
          >
            Logo
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold sm:text-xl">{site.nome}</span>
            <span className="block text-sm text-suave">{site.pais}</span>
          </span>
        </>
      )}
    </Link>
  );
}
