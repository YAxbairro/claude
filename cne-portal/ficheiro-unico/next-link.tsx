import type { AnchorHTMLAttributes, ReactNode } from "react";
import { paraHash } from "./rota";

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; children?: ReactNode; prefetch?: boolean };

/** Substituto de next/link: ligações internas passam a usar «#». */
export default function Link({ href, prefetch: _p, ...resto }: Props) {
  return <a href={paraHash(href)} {...resto} />;
}
