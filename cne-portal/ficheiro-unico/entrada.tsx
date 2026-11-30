/**
 * Versão do protótipo num único ficheiro HTML (para pré-visualização).
 * Reutiliza as mesmas páginas e componentes do site Next.js, com navegação por «#».
 */
import { createRoot } from "react-dom/client";
import { useEffect, useState, type ReactNode } from "react";
import { memorizarRota, rotaAtual } from "./rota";
import { NaoEncontradoErro } from "./next-navigation";
import { documentos } from "@/data/documentos";
import { pdfsEmbutidos } from "./pdfs-embutidos";

import { Cabecalho } from "@/components/layout/Cabecalho";
import { Rodape } from "@/components/layout/Rodape";
import { SaltarConteudo } from "@/components/layout/SaltarConteudo";
import { FaixaPrototipo } from "@/components/layout/FaixaPrototipo";

import Inicio from "@/app/page";
import Eleicoes from "@/app/eleicoes/page";
import Eleicao from "@/app/eleicoes/[slug]/page";
import Calendario from "@/app/calendario/page";
import Resultados from "@/app/resultados/page";
import OndeVotar from "@/app/onde-votar/page";
import Documentos from "@/app/documentos/page";
import Documento from "@/app/documentos/[id]/page";
import Noticias from "@/app/noticias/page";
import Noticia from "@/app/noticias/[slug]/page";
import Sobre from "@/app/sobre/page";
import Competencias from "@/app/sobre/competencias/page";
import Composicao from "@/app/sobre/composicao/page";
import Contactos from "@/app/contactos/page";
import Acessibilidade from "@/app/acessibilidade/page";
import Pesquisa from "@/app/pesquisa/page";
import NaoEncontrado from "@/app/not-found";

// Os PDFs de teste ficam embutidos no próprio ficheiro.
for (const d of documentos) {
  if (d.ficheiro) {
    const nome = d.ficheiro.href.split("/").pop()!;
    if (pdfsEmbutidos[nome]) d.ficheiro.href = `data:application/pdf;base64,${pdfsEmbutidos[nome]}`;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Pagina = (props: any) => ReactNode | Promise<ReactNode>;
const rotas: [RegExp, Pagina, string?][] = [
  [/^\/$/, Inicio],
  [/^\/eleicoes\/$/, Eleicoes],
  [/^\/eleicoes\/([^/]+)\/$/, Eleicao, "slug"],
  [/^\/calendario\/$/, Calendario],
  [/^\/resultados\/$/, Resultados],
  [/^\/onde-votar\/$/, OndeVotar],
  [/^\/documentos\/$/, Documentos],
  [/^\/documentos\/([^/]+)\/$/, Documento, "id"],
  [/^\/noticias\/$/, Noticias],
  [/^\/noticias\/([^/]+)\/$/, Noticia, "slug"],
  [/^\/sobre\/$/, Sobre],
  [/^\/sobre\/competencias\/$/, Competencias],
  [/^\/sobre\/composicao\/$/, Composicao],
  [/^\/contactos\/$/, Contactos],
  [/^\/acessibilidade\/$/, Acessibilidade],
  [/^\/pesquisa\/$/, Pesquisa],
];

async function resolver(caminho: string): Promise<ReactNode> {
  for (const [re, Pag, param] of rotas) {
    const m = caminho.match(re);
    if (!m) continue;
    try {
      const params = param ? { [param]: decodeURIComponent(m[1]) } : {};
      return await Pag({ params: Promise.resolve(params) });
    } catch (e) {
      if (e instanceof NaoEncontradoErro) return <NaoEncontrado />;
      throw e;
    }
  }
  return <NaoEncontrado />;
}

function Aplicacao() {
  const [chave, setChave] = useState("");
  const [conteudo, setConteudo] = useState<ReactNode>(null);

  useEffect(() => {
    let primeira = true;
    async function aoMudar() {
      const h = window.location.hash;
      // Âncoras dentro da página (ex.: #calendario, #conteudo): desloca sem mudar de página.
      if (h && !h.startsWith("#/")) {
        const alvo = document.getElementById(decodeURIComponent(h.slice(1)));
        const r = rotaAtual();
        history.replaceState(null, "", `#${r.caminho}${r.query ? `?${r.query}` : ""}`);
        if (alvo) {
          alvo.scrollIntoView();
          if (alvo.tabIndex < 0 && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(alvo.tagName)) alvo.setAttribute("tabindex", "-1");
          alvo.focus({ preventScroll: true });
        }
        return;
      }
      const r = rotaAtual();
      memorizarRota(r);
      const novo = await resolver(r.caminho);
      setChave(`${r.caminho}?${r.query}`);
      setConteudo(novo);
      if (!primeira) {
        window.scrollTo(0, 0);
        document.getElementById("conteudo")?.focus({ preventScroll: true });
      }
      primeira = false;
    }
    window.addEventListener("hashchange", aoMudar);
    aoMudar();
    return () => window.removeEventListener("hashchange", aoMudar);
  }, []);

  useEffect(() => {
    const h1 = document.querySelector("main h1")?.textContent;
    document.title = `${h1 && h1 !== "Portal da Comissão Nacional de Eleições" ? `${h1} — ` : ""}CNE (protótipo)`;
  }, [chave]);

  return (
    <>
      <SaltarConteudo />
      <FaixaPrototipo />
      <Cabecalho />
      <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
        <div key={chave}>{conteudo}</div>
      </main>
      <Rodape />
    </>
  );
}

createRoot(document.getElementById("raiz")!).render(<Aplicacao />);
