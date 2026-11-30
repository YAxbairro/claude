import { useSyncExternalStore } from "react";
import { navegar, rotaAtual } from "./rota";

const subscrever = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

export function usePathname(): string {
  return useSyncExternalStore(subscrever, () => rotaAtual().caminho, () => "/");
}

export function useRouter() {
  return { push: navegar, replace: navegar, back: () => history.back(), refresh: () => {} };
}

export class NaoEncontradoErro extends Error {}
export function notFound(): never {
  throw new NaoEncontradoErro("não encontrado");
}
