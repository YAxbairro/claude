"use client";

import type { Publicacao } from "@/data/tipos";
import { rotulosTipoPublicacao } from "@/data/publicacoes";
import { useEstadoUrl } from "@/utils/useEstadoUrl";
import { contar, nomeMes, normalizar } from "@/utils/formatar";
import { CampoPesquisa, CampoSelecao, PainelFiltros } from "@/components/ui/Campos";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { ListaPublicacoes } from "./ItemPublicacao";

const PADRAO = { q: "", tipo: "", ano: "", mes: "" };

export function ExploradorPublicacoes({ publicacoes }: { publicacoes: Publicacao[] }) {
  const { estado, atualizar, limpar } = useEstadoUrl(PADRAO);
  const anos = [...new Set(publicacoes.map((p) => p.data.slice(0, 4)))].sort().reverse();
  const meses = [
    ...new Set(publicacoes.filter((p) => !estado.ano || p.data.startsWith(estado.ano)).map((p) => p.data.slice(5, 7))),
  ].sort();
  const termo = normalizar(estado.q);

  const filtradas = publicacoes.filter(
    (p) =>
      (!termo || normalizar(`${p.titulo} ${p.resumo}`).includes(termo)) &&
      (!estado.tipo || p.tipo === estado.tipo) &&
      (!estado.ano || p.data.startsWith(estado.ano)) &&
      (!estado.mes || p.data.slice(5, 7) === estado.mes),
  );

  return (
    <div className="space-y-6">
      <PainelFiltros
        titulo="Pesquisar no arquivo"
        contagem={contar(filtradas.length, "publicação encontrada", "publicações encontradas")}
        aoLimpar={limpar}
        temFiltros={Object.values(estado).some(Boolean)}
      >
        <CampoPesquisa id="pub-q" rotulo="Palavras-chave" valor={estado.q} aoMudar={(q) => atualizar({ q })} />
        <CampoSelecao
          id="pub-tipo"
          rotulo="Tipo"
          valor={estado.tipo}
          aoMudar={(tipo) => atualizar({ tipo })}
          opcoes={[
            { valor: "", rotulo: "Todos" },
            ...Object.entries(rotulosTipoPublicacao).map(([valor, rotulo]) => ({ valor, rotulo: `${rotulo}s` })),
          ]}
        />
        <CampoSelecao
          id="pub-ano"
          rotulo="Ano"
          valor={estado.ano}
          aoMudar={(ano) => atualizar({ ano, mes: "" })}
          opcoes={[{ valor: "", rotulo: "Todos os anos" }, ...anos.map((a) => ({ valor: a, rotulo: a }))]}
        />
        <CampoSelecao
          id="pub-mes"
          rotulo="Mês"
          valor={estado.mes}
          aoMudar={(mes) => atualizar({ mes })}
          opcoes={[
            { valor: "", rotulo: "Todos os meses" },
            ...meses.map((m) => ({ valor: m, rotulo: nomeMes(Number(m)).replace(/^./, (c) => c.toUpperCase()) })),
          ]}
        />
      </PainelFiltros>
      {filtradas.length === 0 ? (
        <EstadoVazio titulo="Não há publicações com estes critérios.">
          <button type="button" onClick={limpar} className="botao botao-secundario mt-2">
            Ver todas as publicações
          </button>
        </EstadoVazio>
      ) : (
        <ListaPublicacoes publicacoes={filtradas} nivel={2} />
      )}
    </div>
  );
}
