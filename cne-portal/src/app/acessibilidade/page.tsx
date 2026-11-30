import type { Metadata } from "next";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/ui/CabecalhoPagina";
import { Contentor } from "@/components/ui/Contentor";
import { EspacoReservado } from "@/components/ui/EspacoReservado";

export const metadata: Metadata = { title: "Declaração de acessibilidade" };

export default function PaginaAcessibilidade() {
  return (
    <>
      <CabecalhoPagina
        titulo="Declaração de acessibilidade"
        introducao="Compromisso de tornar o portal utilizável por todas as pessoas, incluindo quem usa tecnologias de apoio."
        trilho={[{ rotulo: "Declaração de acessibilidade" }]}
      />
      <Contentor className="prosa max-w-3xl py-8 text-lg">
        <h2 className="text-2xl font-bold">Meta de conformidade</h2>
        <p className="mt-2">
          O portal tem como meta o nível AA das Diretrizes de Acessibilidade para Conteúdo Web (WCAG) 2.2. Esta é uma meta de
          implementação do protótipo, ainda não verificada por uma auditoria independente.
        </p>
        <h2 className="mt-8 text-2xl font-bold">O que já foi considerado</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6">
          <li>Ligação «Saltar para o conteúdo» no início de cada página.</li>
          <li>Navegação completa por teclado, com foco sempre visível.</li>
          <li>Títulos, regiões e listas com estrutura semântica.</li>
          <li>Rótulos visíveis em todos os campos de pesquisa e filtros.</li>
          <li>Contraste de cor adequado; os estados são sempre indicados por texto e não apenas por cor.</li>
          <li>Tabelas com legenda e cabeçalhos; os valores dos gráficos estão disponíveis em tabela.</li>
          <li>Páginas utilizáveis a partir de 320 px de largura, sem deslocamento horizontal.</li>
          <li>Sem carrosséis automáticos nem animações pesadas; respeito pela preferência de movimento reduzido.</li>
          <li>Páginas leves, sem tipos de letra descarregados, para ligações lentas.</li>
        </ul>
        <h2 className="mt-8 text-2xl font-bold">Comunicar um problema</h2>
        <EspacoReservado titulo="Contacto para questões de acessibilidade">
          Inserir o meio oficial para comunicar dificuldades de acesso e o prazo de resposta.
        </EspacoReservado>
        <p className="mt-4">
          Veja também a página de <Link href="/contactos/">Contactos</Link>.
        </p>
        <EspacoReservado titulo="Data da última revisão desta declaração">A preencher pela CNE.</EspacoReservado>
      </Contentor>
    </>
  );
}
