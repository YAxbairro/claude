"use client";

import { useCallback, useEffect, useState } from "react";
import { escreverParametros, lerParametros } from "@/utils/endereco";

/**
 * Mantém o estado dos filtros sincronizado com a barra de endereço
 * (ex.: /resultados/?eleicao=legislativas-2026&circulo=sal), para que cada
 * pesquisa possa ser partilhada ou guardada.
 *
 * O primeiro desenho usa os valores por omissão (igual ao HTML estático);
 * os parâmetros do endereço são aplicados logo a seguir.
 */
export function useEstadoUrl<T extends Record<string, string>>(padrao: T) {
  const [estado, setEstado] = useState<T>(padrao);
  const [pronto, setPronto] = useState(false);

  useEffect(() => {
    const params = lerParametros();
    const lido = { ...padrao };
    for (const chave of Object.keys(padrao)) {
      const v = params.get(chave);
      if (v !== null) (lido as Record<string, string>)[chave] = v;
    }
    setEstado(lido);
    setPronto(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const atualizar = useCallback(
    (alteracoes: Partial<T>) => {
      setEstado((anterior) => {
        const novo = { ...anterior, ...alteracoes } as T;
        const params = new URLSearchParams();
        for (const [k, v] of Object.entries(novo)) if (v && v !== padrao[k]) params.set(k, v);
        escreverParametros(params.toString());
        return novo;
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const limpar = useCallback(() => atualizar(padrao), [atualizar, padrao]);

  return { estado, atualizar, limpar, pronto };
}
