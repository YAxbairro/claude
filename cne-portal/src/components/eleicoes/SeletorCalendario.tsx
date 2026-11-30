"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useEstadoUrl } from "@/utils/useEstadoUrl";
import { CampoSelecao } from "@/components/ui/Campos";

export interface OpcaoCalendario {
  id: string;
  slug: string;
  nome: string;
  conteudo: ReactNode;
}

/** Escolha da eleição cujo calendário é apresentado. */
export function SeletorCalendario({ opcoes, padrao }: { opcoes: OpcaoCalendario[]; padrao: string }) {
  const { estado, atualizar } = useEstadoUrl({ eleicao: padrao });
  const atual = opcoes.find((o) => o.id === estado.eleicao) ?? opcoes.find((o) => o.id === padrao)!;

  return (
    <div className="space-y-6">
      <div className="rounded-lg border border-linha bg-fundo p-4 sm:p-5">
        <div className="max-w-md">
          <CampoSelecao
            id="cal-eleicao"
            rotulo="Eleição"
            valor={atual.id}
            aoMudar={(eleicao) => atualizar({ eleicao })}
            opcoes={opcoes.map((o) => ({ valor: o.id, rotulo: o.nome }))}
          />
        </div>
      </div>
      <section aria-labelledby="titulo-calendario" aria-live="polite">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="titulo-calendario" className="text-2xl font-bold">
            {atual.nome}
          </h2>
          <Link href={`/eleicoes/${atual.slug}/`} className="font-semibold">
            Página da eleição
          </Link>
        </div>
        <div className="mt-4">{atual.conteudo}</div>
      </section>
    </div>
  );
}
