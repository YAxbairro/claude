#!/usr/bin/env node
/**
 * Gera uma versão do protótipo num único ficheiro HTML (CSS, JS, dados e PDFs embutidos),
 * útil para pré-visualizar sem servidor. Requer `npm run build` antes (para o CSS).
 * Uso: npm run ficheiro-unico [-- caminho/de/saida.html]
 */
import { build } from "esbuild";
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const fu = join(raiz, "ficheiro-unico");
const saida = process.argv[2] ?? join(raiz, "dist", "cne-portal-prototipo.html");

// PDFs de teste em base64
const dirPdf = join(raiz, "public/documentos-demo");
const pdfs = Object.fromEntries(readdirSync(dirPdf).map((n) => [n, readFileSync(join(dirPdf, n)).toString("base64")]));
writeFileSync(join(fu, "pdfs-embutidos.ts"), `export const pdfsEmbutidos: Record<string, string> = ${JSON.stringify(pdfs)};\n`);

// CSS já compilado pelo Tailwind no build do Next.js
let css = "";
try {
  const dirStatic = join(raiz, "out/_next/static");
  css = readdirSync(dirStatic, { recursive: true })
    .filter((f) => String(f).endsWith(".css"))
    .map((f) => readFileSync(join(dirStatic, String(f)), "utf8"))
    .join("\n");
} catch {}
if (!css) {
  console.error("CSS não encontrado: execute `npm run build` primeiro.");
  process.exit(1);
}

const r = await build({
  entryPoints: [join(fu, "entrada.tsx")],
  bundle: true,
  minify: true,
  write: false,
  format: "iife",
  target: "es2020",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [
    {
      name: "substitutos",
      setup(b) {
        const mapa = {
          "next/link": join(fu, "next-link.tsx"),
          "next/navigation": join(fu, "next-navigation.ts"),
          "@/utils/endereco": join(fu, "endereco.ts"),
        };
        b.onResolve({ filter: /^(next\/link|next\/navigation|@\/utils\/endereco)$/ }, (a) => ({ path: mapa[a.path] }));
        b.onResolve({ filter: /^@\// }, (a) =>
          b.resolve(`./${a.path.slice(2)}`, { resolveDir: join(raiz, "src"), kind: a.kind }),
        );
      },
    },
  ],
  resolveExtensions: [".tsx", ".ts", ".json", ".js"],
  logLevel: "error",
});
const js = r.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");

const html = `<!doctype html>
<html lang="pt-CV">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>CNE — protótipo</title>
<style>${css}</style>
</head>
<body class="flex min-h-screen flex-col">
<div id="raiz" style="display:contents"></div>
<noscript><p style="padding:1rem">Esta pré-visualização precisa de JavaScript.</p></noscript>
<script>${js}</script>
</body>
</html>
`;
mkdirSync(dirname(saida), { recursive: true });
writeFileSync(saida, html);
console.log(`${saida} (${(Buffer.byteLength(html) / 1024).toFixed(0)} KB)`);
