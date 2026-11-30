import Link from "next/link";
import { navegacaoPrincipal, site } from "@/data/site";

function Contacto({ rotulo, valor }: { rotulo: string; valor: string | null }) {
  return (
    <div>
      <dt className="text-sm text-cne-100">{rotulo}</dt>
      <dd className="font-semibold">{valor ?? <span className="font-normal italic text-cne-100">[a inserir pela CNE]</span>}</dd>
    </div>
  );
}

export function Rodape() {
  return (
    <footer className="fundo-escuro mt-16 bg-cne-900 text-white [&_a]:text-white [&_a:hover]:text-cne-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <section aria-labelledby="rodape-contactos">
          <h2 id="rodape-contactos" className="text-lg font-bold text-white">
            Contactos
          </h2>
          <dl className="mt-3 space-y-2">
            <Contacto rotulo="Morada" valor={site.contactos.morada} />
            <Contacto rotulo="Telefone" valor={site.contactos.telefone} />
            <Contacto rotulo="Correio eletrónico" valor={site.contactos.email} />
          </dl>
          <p className="mt-3">
            <Link href="/contactos/">Todos os contactos</Link>
          </p>
        </section>

        <section aria-labelledby="rodape-portal">
          <h2 id="rodape-portal" className="text-lg font-bold text-white">
            Portal
          </h2>
          <ul className="mt-3 space-y-2">
            {navegacaoPrincipal.map((i) => (
              <li key={i.href}>
                <Link href={i.href}>{i.rotulo}</Link>
              </li>
            ))}
            <li>
              <Link href="/onde-votar/">Onde votar</Link>
            </li>
            <li>
              <Link href="/calendario/">Calendário eleitoral</Link>
            </li>
          </ul>
        </section>

        <section aria-labelledby="rodape-institucional">
          <h2 id="rodape-institucional" className="text-lg font-bold text-white">
            Ligações institucionais
          </h2>
          <ul className="mt-3 space-y-2">
            {site.ligacoesInstitucionais.map((l) => (
              <li key={l.rotulo}>
                {l.href ? (
                  <a href={l.href} rel="noopener">
                    {l.rotulo}
                  </a>
                ) : (
                  <span>
                    {l.rotulo} <span className="text-sm italic text-cne-100">(endereço a confirmar)</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-4">
            <Link href="/acessibilidade/" className="font-semibold">
              Declaração de acessibilidade
            </Link>
          </p>
        </section>
      </div>
      <div className="border-t border-cne-800">
        <p className="mx-auto max-w-6xl px-4 py-4 text-sm text-cne-100 sm:px-6">
          {site.nome} — {site.pais}. Protótipo com dados demonstrativos; não substitui as publicações oficiais.
        </p>
      </div>
    </footer>
  );
}
