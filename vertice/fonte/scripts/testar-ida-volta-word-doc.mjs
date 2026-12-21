/* Vértice Docs v0.6.217 (0.8.16b, revisão geral): ida e volta dos Word de exemplo (testes/amostras/doc-*.docx e pop-*.docx, com dados
   inventados). Abre cada um no Vértice, salva como Word sem mexer e confere que nada se perde: o texto, as contagens (parágrafos,
   tabelas, figuras, notas, comentários, alterações, campos, seções, cabeçalhos, negrito, listas, mesclas) e as páginas no LibreOffice
   e na tela. É uma guarda: passa também na v0.6.215 (a varredura não achou perda). Uso: node scripts/testar-ida-volta-word-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
const BASE = process.argv[2] || 'http://localhost:8731/', PASTA = new URL('../testes/amostras/', import.meta.url).pathname, SAIDA = mkdtempSync(join(tmpdir(), 'ida-volta-word-'));
const py = (c, ...a) => execFileSync('python3', ['-c', c, ...a], { encoding: 'utf8', maxBuffer: 64e6 }).trim();
const contar = (arq) => JSON.parse(py(`import sys,zipfile,re,json
z=zipfile.ZipFile(sys.argv[1]); n=z.namelist()
d=z.read('word/document.xml').decode('utf8')
def c(x,p): return len(re.findall(p,x))
txt=''.join(re.findall(r'<w:t(?:\\s[^>]*)?>([^<]*)</w:t>',d))
r={'paragrafos':c(d,r'<w:p[ >]'),'tabelas':c(d,r'<w:tbl>'),'figuras':c(d,r'<w:drawing>'),'notasRef':c(d,r'<w:footnoteReference'),'comentariosRef':c(d,r'<w:commentReference'),'ins':c(d,r'<w:ins '),'del':c(d,r'<w:del '),'campos':c(d,r'<w:instrText')+c(d,r'<w:fldSimple'),'secoes':c(d,r'<w:sectPr'),'quebrasPag':c(d,r'<w:br w:type="page"'),'cabRodRef':c(d,r'<w:(header|footer)Reference'),'negrito':c(d,r'<w:b/>'),'italico':c(d,r'<w:i/>'),'estilosP':c(d,r'<w:pStyle '),'numPr':c(d,r'<w:numPr>'),'mescla':c(d,r'<w:vMerge')+c(d,r'<w:gridSpan'),
 'partes':sorted(x for x in n if x.startswith('word/') and x.endswith('.xml') and '/_rels/' not in x and 'theme' not in x),'texto':len(txt),'textoIni':txt[:80]}
r['comentarios']=c(z.read('word/comments.xml').decode('utf8'),r'<w:comment ') if 'word/comments.xml' in n else 0
r['notas']=c(z.read('word/footnotes.xml').decode('utf8'),r'<w:footnote w:id="[1-9]') if 'word/footnotes.xml' in n else 0
print(json.dumps(r))`, arq));
const paginas = (arq) => { try { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', SAIDA, arq], { stdio: 'ignore', timeout: 120000 }); return Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [join(SAIDA, arq.split('/').pop().replace(/\.docx$/, '.pdf'))]).toString())[1]); } catch { return -1; } };
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
const p = await ctx.newPage(); p.setDefaultTimeout(20000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 160)));
await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
let difs = 0;
let ok = 0;
for (const nome of readdirSync(PASTA).filter((x) => x.endsWith('.docx')).sort()) {
  const arq = join(PASTA, nome); erros.length = 0;
  await p.click('.tabs .tab:has-text("Arquivo")');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]); await fc.setFiles(arq);
  await p.waitForTimeout(2500);
  try { await p.waitForSelector('.dc-texto', { timeout: 15000 }); } catch { await p.screenshot({ path: join(SAIDA, nome + '-nao-abriu.png') }); console.log(`  FALHA ${nome} — não abriu`); difs++; await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto'); continue; }
  const tela = await p.evaluate(() => ({ pags: document.querySelectorAll('.dc-folha').length }));
  await p.click('.tabs .tab:has-text("Arquivo")');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const depois = join(SAIDA, nome.replace(/\.docx$/, '-volta.docx')); await d.saveAs(depois);
  const a = contar(arq), b = contar(depois), pa = paginas(arq), pb = paginas(depois);
  const linhas = [];
  for (const k of Object.keys(a)) if (k !== 'partes' && JSON.stringify(a[k]) !== JSON.stringify(b[k])) linhas.push(`${k}: ${JSON.stringify(a[k])} -> ${JSON.stringify(b[k])}`);
  const sumiu = a.partes.filter((x) => !b.partes.includes(x)); if (sumiu.length) linhas.push('partes que sumiram: ' + sumiu.join(', '));
  if (pa !== pb) linhas.push(`páginas no LibreOffice: ${pa} -> ${pb}`);
  if (tela.pags !== pa) linhas.push(`páginas na tela do Vértice: ${tela.pags} (LibreOffice ${pa})`);
  if (erros.length) linhas.push('erro no console: ' + erros[0]);
  difs += linhas.length ? 1 : 0; if (!linhas.length) ok++;
  console.log(linhas.length ? `  FALHA ${nome} — ${linhas.join('; ').slice(0, 400)}` : `  ok    ${nome}: igual depois de abrir e salvar`);
}
await nav.close();
console.log(`\n${ok} ok, ${difs} falhas (pasta ${SAIDA})`);
process.exit(difs ? 1 : 0);
