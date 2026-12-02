/* Documento · prova 1 (paginação), 02/12/2026. Reparte o POP de teste em folhas no navegador e compara com o PDF do
   LibreOffice (conferente de fora): a primeira linha de cada folha tem de cair a no máximo 1 linha da do LibreOffice.
   Precisa do LibreOffice e do pdftotext na máquina. Uso: node scripts/testar-paginacao.mjs [pasta de saída] */
import { chromium } from 'playwright';
import { build } from 'esbuild';
import { readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const saida = process.argv[2] || '/tmp/prova-paginas';
mkdirSync(saida, { recursive: true });
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const ARQUIVOS = ['pop-teste-documento.docx', 'pop-teste-longo.docx'];
const pacote = await build({ entryPoints: [new URL('./documento/entrada-prova.js', import.meta.url).pathname], bundle: true, write: false, format: 'iife', logLevel: 'error' });
let ok = 0, falhas = 0;
const caso = (nome, f) => { try { const i = f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message).split('\n')[0]}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const nav = await chromium.launch({ executablePath: CHROME });
const p = await nav.newPage({ viewport: { width: 900, height: 1200 } });
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
for (const nomeArq of ARQUIVOS) {
const docx = new URL('../testes/amostras/' + nomeArq, import.meta.url).pathname, base0 = nomeArq.replace(/\.docx$/, '');
console.log('\n' + nomeArq);
await p.setContent('<!doctype html><meta charset="utf-8"><body style="margin:0;background:#e9e9ef;padding:18px 0">');
await p.evaluate(pacote.outputFiles[0].text);
/* LibreOffice: PDF e a primeira linha do corpo de cada página */
execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', saida, docx], { stdio: 'ignore' });
const pdf = saida + '/' + base0 + '.pdf';
const nLo = Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [pdf]).toString())[1]);
const norm = (s) => (s || '').replace(/[^\p{L}\p{N}]/gu, '').toLowerCase();
const r = await p.evaluate((b) => window.provaPaginas(b), readFileSync(docx).toString('base64'));
if (process.env.DEPURAR) { console.log('topo', r.topo, 'base', r.base, 'hCab', r.hCab); for (const k of [1, 2]) for (const x of r.mapa[k].slice(-6).concat(r.mapa[k + 1].slice(0, 1))) console.log(k, JSON.stringify(x)); }
/* LibreOffice: a primeira linha do corpo de cada página (recorta só a área do corpo, sem cabeçalho e rodapé) */
const primeiraLo = [];
for (let n = 1; n <= nLo; n++) primeiraLo.push(execFileSync('pdftotext', ['-layout', '-f', String(n), '-l', String(n), '-x', '0', '-y', String(Math.floor(r.topo - 2)), '-W', '600', '-H', String(Math.ceil(r.pag.altura - r.topo - r.base + 4)), pdf, '-']).toString().split('\n').map((l) => l.trim()).filter(Boolean).length);
/* compara pelo número de linhas com texto em cada página (o texto se repete nos arquivos de teste, então procurar a frase engana) */
const pos = primeiraLo.map((_, k) => primeiraLo.slice(0, k).reduce((a2, n) => a2 + n, 0));
const comTexto = r.linhas.map((t) => !!norm(t));
r.inicio = r.inicio.map((ini) => comTexto.slice(0, ini).filter(Boolean).length);
console.log('  LibreOffice:', nLo, 'páginas; começos', pos.join(', '), '| Vértice:', r.paginas, 'páginas; começos', r.inicio.join(', '));
caso('mesmo número de páginas que o LibreOffice', () => { certo(r.paginas === nLo, `${r.paginas} e ${nLo}`); return nLo + ' páginas'; });
caso('cada página começa a no máximo 1 linha da do LibreOffice', () => { const d = pos.map((x, k) => Math.abs(x - (r.inicio[k] ?? -99))); certo(d.every((x) => x <= 1), 'diferenças ' + d.join(', ')); return 'diferenças ' + d.join(', '); });
caso('sem erro na página', () => { certo(!erros.length, erros.join(' | ')); });
await p.screenshot({ path: saida + '/vertice-' + base0 + '.png', fullPage: true });
execFileSync('pdftoppm', ['-png', '-r', '50', pdf, saida + '/lo-' + base0]);
}
await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências da paginação passaram. Folhas em ${saida}`);
process.exit(falhas ? 1 : 0);
