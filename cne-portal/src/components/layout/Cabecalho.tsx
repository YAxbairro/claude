"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { navegacaoPrincipal } from "@/data/site";
import { Icone } from "@/components/ui/Icone";
import { Logotipo } from "./Logotipo";

function FormularioPesquisa({ id, compacto = false }: { id: string; compacto?: boolean }) {
  const router = useRouter();
  const [termo, setTermo] = useState("");

  function submeter(e: FormEvent) {
    e.preventDefault();
    const q = termo.trim();
    router.push(q ? `/pesquisa/?q=${encodeURIComponent(q)}` : "/pesquisa/");
  }

  return (
    <form role="search" aria-label="Pesquisa no portal" action="/pesquisa/" method="get" onSubmit={submeter} className="w-full">
      <label htmlFor={id} className={compacto ? "sr-only" : "rotulo"}>
        Pesquisar no portal
      </label>
      <div className="flex w-full">
        <input
          id={id}
          name="q"
          type="search"
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
          placeholder="Eleições, documentos, notícias…"
          className="campo rounded-r-none"
          autoComplete="off"
        />
        <button type="submit" className="botao botao-primario rounded-l-none px-3">
          <Icone nome="pesquisa" />
          <span className="sr-only">Pesquisar</span>
        </button>
      </div>
    </form>
  );
}

export function Cabecalho() {
  const caminho = usePathname() ?? "/";
  const [aberto, setAberto] = useState(false);
  const idMenu = useId();
  const botaoRef = useRef<HTMLButtonElement>(null);

  // Fecha o menu ao mudar de página.
  useEffect(() => setAberto(false), [caminho]);

  // Tecla Escape fecha o menu e devolve o foco ao botão.
  useEffect(() => {
    if (!aberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botaoRef.current?.focus();
      }
    };
    document.addEventListener("keydown", aoTeclar);
    return () => document.removeEventListener("keydown", aoTeclar);
  }, [aberto]);

  const semBarra = (s: string) => s.replace(/\/+$/, "") || "/";
  const ativo = (href: string) => {
    const p = semBarra(caminho);
    const h = semBarra(href);
    return p === h || p.startsWith(`${h}/`);
  };

  return (
    <header className="border-b border-linha bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Logotipo />
        <div className="hidden w-80 md:block">
          <FormularioPesquisa id="pesquisa-cabecalho" compacto />
        </div>
        <button
          ref={botaoRef}
          type="button"
          className="botao botao-secundario px-3 md:hidden"
          aria-expanded={aberto}
          aria-controls={idMenu}
          onClick={() => setAberto((v) => !v)}
        >
          <Icone nome={aberto ? "fechar" : "menu"} />
          {aberto ? "Fechar" : "Menu"}
        </button>
      </div>

      <nav aria-label="Menu principal" className="border-t border-linha">
        {/* Computador: barra horizontal */}
        <ul className="mx-auto hidden max-w-6xl flex-wrap px-4 sm:px-6 md:flex">
          {navegacaoPrincipal.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={ativo(item.href) ? "page" : undefined}
                className={`block border-b-4 px-3 py-3 font-semibold no-underline lg:px-4 ${
                  ativo(item.href) ? "border-cne-700 text-cne-900" : "border-transparent text-cne-700 hover:border-cne-200"
                }`}
              >
                {item.rotulo}
              </Link>
            </li>
          ))}
        </ul>

        {/* Telemóvel: painel que abre com o botão Menu */}
        <div id={idMenu} hidden={!aberto} className="md:hidden">
          <div className="px-4 py-4">
            <FormularioPesquisa id="pesquisa-menu" />
          </div>
          <ul className="border-t border-linha">
            {navegacaoPrincipal.map((item) => (
              <li key={item.href} className="border-b border-linha">
                <Link
                  href={item.href}
                  aria-current={ativo(item.href) ? "page" : undefined}
                  className={`flex min-h-12 items-center justify-between px-4 py-3 font-semibold no-underline ${
                    ativo(item.href) ? "border-l-4 border-cne-700 bg-cne-50 text-cne-900" : "text-cne-700"
                  }`}
                >
                  {item.rotulo}
                  <Icone nome="seta" className="h-4 w-4" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </nav>
    </header>
  );
}
