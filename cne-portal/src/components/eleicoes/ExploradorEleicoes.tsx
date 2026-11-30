"use client";

import type { Eleicao } from "@/data/tipos";
import { rotulosTipoEleicao } from "@/data/rotulos";
import { useEstadoUrl } from "@/utils/useEstadoUrl";
import { contar } from "@/utils/formatar";
import { CampoSelecao, PainelFiltros } from "@/components/ui/Campos";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { CartaoEleicao } from "./CartaoEleicao";

const PADRAO = { tipo: "", ano: "" };

export function ExploradorEleicoes({ eleicoes }: { eleicoes: Eleicao[] }) {
  const { estado, atualizar, limpar } = useEstadoUrl(PADRAO);
  const anos = [...new Set(eleicoes.map((e) => e.ano))].sort((a, b) => b - a);

  const filtradas = eleicoes.filter(
    (e) => (!estado.tipo || e.tipo === estado.tipo) && (!estado.ano || String(e.ano) === estado.ano),
  );

  return (
    <div className="space-y-6">
      <PainelFiltros
        titulo="Filtrar eleições"
        contagem={contar(filtradas.length, "eleição encontrada", "eleições encontradas")}
        aoLimpar={limpar}
        temFiltros={Boolean(estado.tipo || estado.ano)}
      >
        <CampoSelecao
          id="filtro-tipo"
          rotulo="Tipo de eleição"
          valor={estado.tipo}
          aoMudar={(tipo) => atualizar({ tipo })}
          opcoes={[
            { valor: "", rotulo: "Todos os tipos" },
            ...Object.entries(rotulosTipoEleicao).map(([valor, rotulo]) => ({ valor, rotulo })),
          ]}
        />
        <CampoSelecao
          id="filtro-ano"
          rotulo="Ano"
          valor={estado.ano}
          aoMudar={(ano) => atualizar({ ano })}
          opcoes={[{ valor: "", rotulo: "Todos os anos" }, ...anos.map((a) => ({ valor: String(a), rotulo: String(a) }))]}
        />
      </PainelFiltros>

      {filtradas.length === 0 ? (
        <EstadoVazio titulo="Nenhuma eleição corresponde aos filtros escolhidos.">
          <p>Experimente outro tipo de eleição ou outro ano.</p>
          <button type="button" onClick={limpar} className="botao botao-secundario mt-4">
            Ver todas as eleições
          </button>
        </EstadoVazio>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtradas.map((e) => (
            <li key={e.id}>
              <CartaoEleicao eleicao={e} nivel={2} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
