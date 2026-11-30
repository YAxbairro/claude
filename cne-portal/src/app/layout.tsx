import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Cabecalho } from "@/components/layout/Cabecalho";
import { Rodape } from "@/components/layout/Rodape";
import { SaltarConteudo } from "@/components/layout/SaltarConteudo";
import { FaixaPrototipo } from "@/components/layout/FaixaPrototipo";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: {
    default: `${site.nome} — ${site.pais} (protótipo)`,
    template: `%s — ${site.sigla} (protótipo)`,
  },
  description:
    "Protótipo do portal da Comissão Nacional de Eleições de Cabo Verde: eleições, calendário eleitoral, resultados, onde votar, legislação e documentos.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b4a8b",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-CV">
      <body className="flex min-h-screen flex-col">
        <SaltarConteudo />
        <FaixaPrototipo />
        <Cabecalho />
        <main id="conteudo" tabIndex={-1} className="flex-1 focus:outline-none">
          {children}
        </main>
        <Rodape />
      </body>
    </html>
  );
}
