"use client";

import type { Documento, Eleicao } from "@/data/tipos";
import { rotulosTipoDocumento } from "@/data/documentos";
import { useEstadoUrl } from "@/utils/useEstadoUrl";
import { contar, normalizar } from "@/utils/formatar";
import { CampoPesquisa, CampoSelecao, PainelFiltros } from "@/components/ui/Campos";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { ListaDocumentos } from "./ItemDocumento";

const PADRAO = { q: "", tipo: "", ano: "", eleicao: "" };

export function ExploradorDocumentos({ documentos, eleicoes }: { documentos: Documento[]; eleicoes: Eleicao[] }) {
  const { estado, atualizar, limpar } = useEstadoUrl(PADRAO);
  const anos = [...new Set(documentos.map((d) => d.ano))].sort((a, b) => b - a);
  const termo = normalizar(estado.q);

  const filtrados = documentos.filter(
    (d) =>
      (!termo || normalizar(d.titulo).includes(termo)) &&
      (!estado.tipo || d.tipo === estado.tipo) &&
      (!estado.ano || String(d.ano) === estado.ano) &&
      (!estado.eleicao || (estado.eleicao === "geral" ? !d.eleicaoId : d.eleicaoId === estado.eleicao)),
  );
  const temFiltros = Object.values(estado).some(Boolean);

  return (
    <div className="space-y-6">
      <PainelFiltros
        titulo="Pesquisar documentos"
        contagem={contar(filtrados.length, "documento encontrado", "documentos encontrados")}
        aoLimpar={limpar}
        temFiltros={temFiltros}
      >
        <CampoPesquisa
          id="doc-titulo"
          rotulo="Título do documento"
          valor={estado.q}
          aoMudar={(q) => atualizar({ q })}
          placeholder="Ex.: calendário, manual"
        />
        <CampoSelecao
          id="doc-tipo"
          rotulo="Tipo de documento"
          valor={estado.tipo}
          aoMudar={(tipo) => atualizar({ tipo })}
          opcoes={[
            { valor: "", rotulo: "Todos os tipos" },
            ...Object.entries(rotulosTipoDocumento).map(([valor, rotulo]) => ({ valor, rotulo })),
          ]}
        />
        <CampoSelecao
          id="doc-ano"
          rotulo="Ano"
          valor={estado.ano}
          aoMudar={(ano) => atualizar({ ano })}
          opcoes={[{ valor: "", rotulo: "Todos os anos" }, ...anos.map((a) => ({ valor: String(a), rotulo: String(a) }))]}
        />
        <CampoSelecao
          id="doc-eleicao"
          rotulo="Eleição"
          valor={estado.eleicao}
          aoMudar={(eleicao) => atualizar({ eleicao })}
          opcoes={[
            { valor: "", rotulo: "Todas" },
            { valor: "geral", rotulo: "Sem eleição associada (geral)" },
            ...eleicoes.map((e) => ({ valor: e.id, rotulo: e.nome })),
          ]}
        />
      </PainelFiltros>

      {filtrados.length === 0 ? (
        <EstadoVazio titulo="Não encontrámos documentos com estes critérios.">
          <p>Verifique a ortografia, use menos palavras ou retire alguns filtros.</p>
          <button type="button" onClick={limpar} className="botao botao-secundario mt-4">
            Limpar pesquisa e filtros
          </button>
        </EstadoVazio>
      ) : (
        <ListaDocumentos documentos={filtrados} nivel={2} />
      )}
    </div>
  );
}
