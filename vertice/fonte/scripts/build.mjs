/* EFCdocs — monta o app para publicar (pasta dist/).
   node scripts/build.mjs  →  dist/ com index.html, sw.js, manifest, ícones e assets/ com nomes por conteúdo. */
import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, copyFileSync, statSync } from 'node:fs';
import { comCsp } from './csp.mjs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const dist = join(raiz, 'dist');
const versao = readFileSync(join(raiz, 'src/nucleo/modelo.js'), 'utf8').match(/VERSAO = '(v[\d.]+)'/)[1];

rmSync(dist, { recursive: true, force: true });
mkdirSync(join(dist, 'assets'), { recursive: true });

/* v0.5.0: o leitor de Excel roda num trabalhador; o código dele vai dentro do app (sem arquivo a mais para o cache) */
const trab = await build({
  entryPoints: [join(raiz, 'src/planilha/xlsx/trabalhador.js')],
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020', 'chrome90', 'safari15'],
  loader: { '.js': 'jsx' },
  write: false,
  legalComments: 'none',
  logLevel: 'warning',
});
const codigoTrab = trab.outputFiles[0].text;

const r = await build({
  entryPoints: [join(raiz, 'src/main.jsx')],
  bundle: true,
  minify: true,
  format: 'esm',
  target: ['es2020', 'chrome90', 'safari15'],
  jsx: 'automatic',
  loader: { '.js': 'jsx', '.woff2': 'file' },
  outdir: join(dist, 'assets'),
  entryNames: 'app-[hash]',
  splitting: true, /* v0.6.104: o editor do Documento (ProseMirror) vira uma parte à parte, que só baixa ao abrir um Documento */
  chunkNames: 'parte-[hash]',
  assetNames: 'app-[hash]',
  metafile: true,
  legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"', __EFC_TRABALHADOR_XLSX__: JSON.stringify(codigoTrab) },
  logLevel: 'warning',
});

const assets = readdirSync(join(dist, 'assets'));
const js = assets.find((f) => /^app-.*\.js$/.test(f));
const partes = assets.filter((f) => /^parte-.*\.js$/.test(f)).map((f) => 'assets/' + f); /* v0.6.104: vão no cache do app (o Documento abre sem internet) */
const css = assets.find((f) => f.endsWith('.css'));

for (const f of readdirSync(join(raiz, 'publico'))) copyFileSync(join(raiz, 'publico', f), join(dist, f));

/* v0.6.279: as partes que a primeira tela usa vêm todas de uma vez (sem isto, o navegador só descobria cada uma depois de ler a anterior) */
const saidas = r.metafile.outputs, chaveDe = Object.fromEntries(Object.keys(saidas).map((k) => [k.split('/').pop(), k])), primeiras = new Set(), pilha = [js];
while (pilha.length) for (const i of saidas[chaveDe[pilha.pop()]].imports) { const n = i.path.split('/').pop(); if (i.kind === 'import-statement' && !primeiras.has(n)) { primeiras.add(n); pilha.push(n); } }
const adiante = [js, ...primeiras].map((f) => `<link rel="modulepreload" href="./assets/${f}">`).join('');
const index = comCsp(readFileSync(join(raiz, 'scripts/index.modelo.html'), 'utf8')) /* v0.6.101: regra de segurança (CSP) */
  .replace('</head>', adiante + '\n</head>')
  .replace('{{CSS}}', './assets/' + css)
  .replace('{{JS}}', './assets/' + js);
writeFileSync(join(dist, 'index.html'), index);

writeFileSync(join(dist, 'manifest.webmanifest'), JSON.stringify({
  name: 'Vértice Docs · Planilha, Documento e Quadro',
  short_name: 'Vértice Docs',
  description: 'Vértice Docs: planilhas, documentos (POP e formulários) e quadros de post-its para a Qualidade.',
  lang: 'pt-BR',
  id: './',
  start_url: './index.html',
  scope: './',
  display: 'standalone',
  orientation: 'any',
  /* mesma cor do meio da tela de abertura: o app instalado não pisca outro tom ao abrir (achado 5 do Grok) */
  background_color: '#0b0d16', /* v0.6.96: cor da abertura da família (também no tema Claro, decisão do Elias) */
  theme_color: '#0b0d16',
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
  ],
}, null, 2) + '\n');

/* v0.6.57: letras extras do quadro (baixam só quando usadas; o sw.js guarda depois) e texturas do post-it (pequenas, vão no cache inicial) */
for (const [de, para, fim] of [['src/fontes/extra', 'assets/fontes', /\.(woff2|txt)$/], ['src/quadro/texturas', 'assets/texturas', /\.png$/], ['src/documento/dados', 'assets/dados', /\.(json|txt)$/]]) { /* v0.6.146: a lista de sinônimos baixa só no primeiro uso (não vai no cache inicial) */
  mkdirSync(join(dist, para), { recursive: true });
  for (const f of readdirSync(join(raiz, de))) if (fim.test(f)) copyFileSync(join(raiz, de, f), join(dist, para, f));
}
const texturas = readdirSync(join(dist, 'assets/texturas')).map((f) => 'assets/texturas/' + f);
/* v0.6.15: as fontes embutidas também vão para o cache do app (funciona sem internet) */
const fontes = assets.filter((f) => f.endsWith('.woff2')).map((f) => 'assets/' + f);
const arquivos = ['./', ...['apple-touch-icon.png', 'assets/' + css, 'assets/' + js, ...partes, ...fontes, ...texturas, 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'index.html', 'manifest.webmanifest'].map((f) => './' + f)];
const sw = readFileSync(join(raiz, 'scripts/sw.modelo.js'), 'utf8')
  .replace('{{VERSAO}}', 'vertice-' + versao) /* v0.6.74 (P5): prefixo próprio no endereço novo (o sw antigo de /EFCdocs/ usa efcdocs-) */
  .replace('{{ARQUIVOS}}', JSON.stringify(arquivos, null, 2));
writeFileSync(join(dist, 'sw.js'), sw);
copyFileSync(join(raiz, 'scripts/COMO-PUBLICAR.md'), join(dist, 'COMO-PUBLICAR.md'));
/* v0.6.15: o aviso de licença (OFL) vai junto das letras embutidas */
for (const f of readdirSync(join(raiz, 'src/fontes'))) if (f.endsWith('.txt')) copyFileSync(join(raiz, 'src/fontes', f), join(dist, 'assets', f));

const kb = (f) => (statSync(join(dist, f)).size / 1024).toFixed(1) + ' KB';
console.log(`Vértice Docs (EFCdocs) ${versao} montado em dist/`);
console.log(`  assets/${js}  ${kb('assets/' + js)}`);
for (const p of partes) console.log(`  ${p}  ${kb(p)}`);
console.log(`  assets/${css} ${kb('assets/' + css)}`);
console.log(`  (leitor de Excel no trabalhador: ${(codigoTrab.length / 1024).toFixed(1)} KB dentro do app)`);
void r;
