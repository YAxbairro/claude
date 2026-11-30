import Link from "next/link";
import { Contentor } from "@/components/ui/Contentor";

export default function NaoEncontrado() {
  return (
    <Contentor className="py-16">
      <h1 className="text-3xl font-bold">Página não encontrada</h1>
      <p className="mt-3 text-lg text-suave">O endereço pode estar errado ou a página pode ter mudado de lugar.</p>
      <ul className="mt-6 space-y-2 text-lg">
        <li>
          <Link href="/">Ir para a página inicial</Link>
        </li>
        <li>
          <Link href="/pesquisa/">Pesquisar no portal</Link>
        </li>
      </ul>
    </Contentor>
  );
}
