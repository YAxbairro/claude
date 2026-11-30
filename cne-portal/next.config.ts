import type { NextConfig } from "next";

/**
 * Exportação estática: o portal é gerado como ficheiros HTML leves,
 * fáceis de servir a partir de qualquer servidor ou CDN (útil em ligações lentas).
 */
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
