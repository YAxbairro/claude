"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { normalizar, contar } from "@/utils/formatar";
import { EstadoVazio } from "@/components/ui/EstadoVazio";

export interface EntradaIndice {
  titulo: string;
  href: string;
  seccao: string;
  resumo?: string;
  data?: string;
}

/** Pesquisa global feita no navegador sobre um índice local. */
export function PesquisaGlobal({ indice }: { indice: EntradaIndice[] }) {
  const [termo, setTermo] = useState("");
  const [submetido, setSubmetido] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q") ?? "";
    setTermo(q);
    setSubmetido(q);
  }, []);

  const palavras = normalizar(submetido).split(/\s+/).filter(Boolean);
  const encontrados = palavras.length
    ? indice.filter((e) => {
        const texto = normalizar(`${e.titulo} ${e.resumo ?? ""} ${e.seccao}`);
        return palavras.every((p) => texto.includes(p));
      })
    : [];
  const seccoes = [...new Set(encontrados.map((e) => e.seccao))];

  return (
    <div className="space-y-6">
      <form
        role="search"
        aria-label="Pesquisa nesta página"
        className="rounded-lg border border-linha bg-fundo p-4 sm:p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmetido(termo);
          const qs = termo.trim() ? `?q=${encodeURIComponent(termo.trim())}` : "";
          window.history.replaceState(null, "", `${window.location.pathname}${qs}`);
        }}
      >
        <label htmlFor="pesquisa-pagina" className="rotulo">
          O que procura?
        </label>
        <div className="flex">
          <input
            id="pesquisa-pagina"
            type="search"
            className="campo rounded-r-none"
            value={termo}
            onChange={(e) => setTermo(e.target.value)}
            aria-describedby="pesquisa-ajuda"
          />
          <button type="submit" className="botao botao-primario rounded-l-none">
            Pesquisar
          </button>
        </div>
        <p id="pesquisa-ajuda" className="mt-1 text-sm text-suave">
          Pesquisa em eleições, documentos, notícias e páginas do portal. Exemplos: «calendário», «Sal», «manual».
        </p>
      </form>

      <p role="status" aria-live="polite" className="font-semibold">
        {submetido.trim()
          ? `${contar(encontrados.length, "resultado", "resultados")} para «${submetido.trim()}»`
          : ""}
      </p>

      {submetido.trim() && encontrados.length === 0 && (
        <EstadoVazio titulo="Não encontrámos resultados.">
          <p>Verifique a ortografia ou experimente palavras mais gerais.</p>
          <p className="mt-2">
            Também pode navegar por <Link href="/eleicoes/">Eleições</Link>, <Link href="/documentos/">Legislação e documentos</Link>{" "}
            ou <Link href="/noticias/">Notícias</Link>.
          </p>
        </EstadoVazio>
      )}

      {seccoes.map((s) => (
        <section key={s} aria-labelledby={`sec-${normalizar(s).replace(/\W+/g, "-")}`}>
          <h2 id={`sec-${normalizar(s).replace(/\W+/g, "-")}`} className="text-xl font-bold">
            {s}
          </h2>
          <ul className="mt-2 divide-y divide-linha rounded-lg border border-linha bg-white">
            {encontrados
              .filter((e) => e.seccao === s)
              .map((e) => (
                <li key={e.href} className="p-4">
                  <Link href={e.href} className="text-lg font-semibold">
                    {e.titulo}
                  </Link>
                  {e.data && <p className="text-sm text-suave">{e.data}</p>}
                  {e.resumo && <p className="mt-1 text-suave">{e.resumo}</p>}
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
