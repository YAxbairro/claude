import type { EstadoAto, EstadoEleicao, EstadoResultados } from "@/data/tipos";
import { rotulosEstadoEleicao } from "@/data/rotulos";
import { Etiqueta, type TomEtiqueta } from "@/components/ui/Etiqueta";

const tomEleicao: Record<EstadoEleicao, TomEtiqueta> = {
  agendada: "info",
  "em-curso": "info",
  apuramento: "aviso",
  concluida: "ok",
};

export function EtiquetaEleicao({ estado }: { estado: EstadoEleicao }) {
  return <Etiqueta tom={tomEleicao[estado]}>{rotulosEstadoEleicao[estado]}</Etiqueta>;
}

const ato: Record<EstadoAto, { tom: TomEtiqueta; rotulo: string }> = {
  concluido: { tom: "ok", rotulo: "Concluído" },
  "em-curso": { tom: "aviso", rotulo: "A decorrer" },
  previsto: { tom: "neutro", rotulo: "Previsto" },
};

export function EtiquetaAto({ estado }: { estado: EstadoAto }) {
  return <Etiqueta tom={ato[estado].tom}>{ato[estado].rotulo}</Etiqueta>;
}

export function EtiquetaResultados({ estado }: { estado: EstadoResultados }) {
  return estado === "oficial" ? (
    <Etiqueta tom="ok">Resultados oficiais</Etiqueta>
  ) : (
    <Etiqueta tom="aviso">Resultados provisórios</Etiqueta>
  );
}
