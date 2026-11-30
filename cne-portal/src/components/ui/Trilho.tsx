import Link from "next/link";

export interface ItemTrilho {
  rotulo: string;
  href?: string;
}

/** Trilho de navegação («breadcrumbs»). */
export function Trilho({ itens }: { itens: ItemTrilho[] }) {
  return (
    <nav aria-label="Trilho de navegação" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-suave">
        <li>
          <Link href="/" className="text-cne-700">
            Início
          </Link>
        </li>
        {itens.map((item, i) => (
          <li key={`${item.rotulo}-${i}`} className="flex items-center gap-2">
            <span aria-hidden="true">›</span>
            {item.href ? (
              <Link href={item.href} className="text-cne-700">
                {item.rotulo}
              </Link>
            ) : (
              <span aria-current="page">{item.rotulo}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
