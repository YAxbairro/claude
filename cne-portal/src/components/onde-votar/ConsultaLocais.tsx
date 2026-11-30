"use client";

import type { Concelho, LocalidadeVotacao } from "@/data/tipos";
import { useEstadoUrl } from "@/utils/useEstadoUrl";
import { contar } from "@/utils/formatar";
import { CampoSelecao } from "@/components/ui/Campos";
import { EstadoVazio } from "@/components/ui/EstadoVazio";
import { Etiqueta } from "@/components/ui/Etiqueta";
import { Icone } from "@/components/ui/Icone";

const PADRAO = { concelho: "", localidade: "" };

/**
 * Consulta demonstrativa por concelho e localidade.
 * Não pede número de identificação nem quaisquer dados pessoais.
 */
export function ConsultaLocais({ concelhos, localidades }: { concelhos: Concelho[]; localidades: LocalidadeVotacao[] }) {
  const { estado, atualizar, limpar } = useEstadoUrl(PADRAO);
  const ilhas = [...new Set(concelhos.map((c) => c.ilha))];
  const doConcelho = localidades.filter((l) => l.concelhoId === estado.concelho);
  const escolhidas = estado.localidade ? doConcelho.filter((l) => l.id === estado.localidade) : doConcelho;
  const concelho = concelhos.find((c) => c.id === estado.concelho);
  const totalLocais = escolhidas.reduce((s, l) => s + l.locais.length, 0);

  return (
    <div className="space-y-6">
      <form
        aria-labelledby="titulo-consulta"
        className="rounded-lg border border-linha bg-fundo p-4 sm:p-5"
        onSubmit={(e) => e.preventDefault()}
      >
        <h2 id="titulo-consulta" className="text-lg font-bold">
          Procurar por concelho e localidade
        </h2>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <CampoSelecao
            id="ov-concelho"
            rotulo="Concelho"
            valor={estado.concelho}
            aoMudar={(c) => atualizar({ concelho: c, localidade: "" })}
            opcoes={[{ valor: "", rotulo: "Escolha um concelho" }]}
            grupos={ilhas.map((ilha) => ({
              grupo: `Ilha de ${ilha}`,
              opcoes: concelhos.filter((c) => c.ilha === ilha).map((c) => ({ valor: c.id, rotulo: c.nome })),
            }))}
          />
          <div>
            <CampoSelecao
              id="ov-localidade"
              rotulo="Localidade"
              valor={estado.localidade}
              aoMudar={(l) => atualizar({ localidade: l })}
              opcoes={[
                { valor: "", rotulo: estado.concelho ? "Todas as localidades" : "Escolha primeiro o concelho" },
                ...doConcelho.map((l) => ({ valor: l.id, rotulo: l.nome })),
              ]}
            />
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-linha pt-3">
          <p role="status" aria-live="polite" className="font-semibold">
            {concelho
              ? `${contar(totalLocais, "local de votação", "locais de votação")} em ${concelho.nome}`
              : "Escolha um concelho para ver os locais de votação."}
          </p>
          {estado.concelho && (
            <button type="button" onClick={limpar} className="botao botao-secundario min-h-10 py-1 text-sm">
              Nova consulta
            </button>
          )}
        </div>
      </form>

      {concelho && escolhidas.length === 0 && (
        <EstadoVazio titulo="Não há locais de votação registados para esta seleção." />
      )}

      {escolhidas.length > 0 && (
        <section aria-labelledby="titulo-locais" className="space-y-4">
          <h2 id="titulo-locais" className="text-xl font-bold">
            Locais de votação — {concelho?.nome}
          </h2>
          {escolhidas.map((loc) => (
            <div key={loc.id}>
              <h3 className="text-lg font-semibold">{loc.nome}</h3>
              <ul className="mt-2 grid gap-3 md:grid-cols-2">
                {loc.locais.map((local) => (
                  <li key={local.id} className="rounded-lg border border-linha bg-white p-4">
                    <p className="flex items-start gap-2 font-semibold text-cne-900">
                      <Icone nome="local" className="mt-0.5 h-5 w-5 text-cne-600" />
                      {local.nome}
                    </p>
                    <dl className="mt-2 space-y-1 text-sm">
                      <div className="flex flex-wrap gap-1">
                        <dt className="text-suave">Morada:</dt>
                        <dd>{local.morada}</dd>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <dt className="text-suave">Mesas de voto:</dt>
                        <dd className="font-semibold">
                          {local.mesas.length > 0 ? local.mesas.join(", ") : "Informação ainda não disponível"}
                        </dd>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        <dt className="text-suave">Acesso para pessoas com mobilidade reduzida:</dt>
                        <dd>
                          {local.acessivel === true ? (
                            <Etiqueta tom="ok">Sim</Etiqueta>
                          ) : local.acessivel === false ? (
                            <Etiqueta tom="neutro">Não</Etiqueta>
                          ) : (
                            <Etiqueta tom="neutro">Sem informação</Etiqueta>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
