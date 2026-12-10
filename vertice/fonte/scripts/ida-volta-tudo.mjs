/* Vértice Docs v0.6.173 (0.8.2b): ida e volta com o Word de "tudo junto" num documento (gerar-doc-tudo.py, dados inventados).
   Abre no Vértice, salva como Word, confere peça por peça no XML (o que entrou tem de sair), compara no LibreOffice o original e o
   salvo (páginas e texto) e abre o salvo de novo no Vértice. Imprime as diferenças. Uso:
   node scripts/ida-volta-tudo.mjs <endereço ou pasta do dist> <arquivo.docx> <pasta de saída> */
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const [ARG, ARQ, SAIDA] = process.argv.slice(2);
mkdirSync(SAIDA, { recursive: true });
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(60000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const folhas = () => p.evaluate(() => Math.max(0, ...[...document.body.innerText.matchAll(/Página \d+ de (\d+)/g)].map((m) => Number(m[1]))));
async function abrirWord(arq) {
  await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.tab:has-text("Arquivo")');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await p.waitForTimeout(3500);
  return folhas();
}
async function salvar(nome) {
  await p.click('.tab:has-text("Arquivo")');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(SAIDA, nome); await d.saveAs(arq); return arq;
}
const PY = String.raw`
import sys, zipfile, re, json, subprocess, glob, os, tempfile, difflib
PECAS = {
 'parágrafos': r'<w:p[ >]', 'tabelas': r'<w:tbl>', 'células juntas (vMerge)': r'<w:vMerge', 'sombreamento': r'<w:shd ', 'figuras': r'<pic:pic\b',
 'figura flutuante': r'<wp:anchor\b', 'caixa/forma': r'<wps:wsp\b', 'caixa de texto': r'<w:txbxContent>', 'equação': r'<m:oMath>', 'comentário (marca)': r'<w:commentRangeStart\b',
 'inserção': r'<w:ins\b', 'exclusão': r'<w:del\b', 'link': r'<w:hyperlink\b', 'indicador': r'<w:bookmarkStart\b[^>]*w:name="marca_teste"', 'campo simples': r'<w:fldSimple\b',
 'campo composto': r'w:fldCharType="begin"', 'sumário (TOC)': r'TOC \\o', 'controle de conteúdo': r'<w:sdt>', 'tag efc_': r'w:val="efc_', 'listas (numPr)': r'<w:numPr>',
 'seções': r'<w:sectPr\b', 'paisagem': r'w:orient="landscape"', 'colunas': r'<w:cols w:num="2"', 'bordas da página': r'<w:pgBorders\b', '1.ª página diferente': r'<w:titlePg',
 'borda de parágrafo': r'<w:pBdr>', 'negrito': r'<w:b/>', 'tachado': r'<w:strike/>', 'versalete': r'<w:smallCaps/>', 'realce': r'<w:highlight ', 'subscrito': r'w:vertAlign w:val="subscript"',
}
def conta(arq):
    z = zipfile.ZipFile(arq); x = z.read('word/document.xml').decode('utf8')
    o = {k: len(re.findall(v, x)) for k, v in PECAS.items()}
    nomes = z.namelist()
    o['comentários (arquivo)'] = len(re.findall(r'<w:comment\b', z.read('word/comments.xml').decode('utf8'))) if 'word/comments.xml' in nomes else 0
    o['cabeçalhos'] = len([n for n in nomes if re.match(r'word/header\d+\.xml', n)]); o['rodapés'] = len([n for n in nomes if re.match(r'word/footer\d+\.xml', n)])
    o['página no rodapé'] = sum(len(re.findall(r'PAGE\b', z.read(n).decode('utf8'))) for n in nomes if re.match(r'word/footer\d+\.xml', n))
    o['imagens no pacote'] = len([n for n in nomes if n.startswith('word/media/')])
    return o
def lo(arq):
    d = tempfile.mkdtemp(); subprocess.run(['soffice', '--headless', '--convert-to', 'pdf', '--outdir', d, arq], capture_output=True, timeout=180)
    f = glob.glob(d + '/*.pdf')
    if not f: return 0, ''
    n = int(re.search(r'Pages:\s+(\d+)', subprocess.run(['pdfinfo', f[0]], capture_output=True, text=True).stdout).group(1))
    t = subprocess.run(['pdftotext', f[0], '-'], capture_output=True, text=True).stdout
    return n, t
a, b = sys.argv[1], sys.argv[2]
ca, cb = conta(a), conta(b)
na, ta = lo(a); nb, tb = lo(b)
wa, wb = ta.split(), tb.split()
sim = difflib.SequenceMatcher(None, wa, wb, autojunk=False).ratio() if wa and wb else 0
faltam = [w for w in set(wa) if w not in set(wb)]
print(json.dumps({'pecas': {k: [ca[k], cb[k]] for k in ca}, 'libreoffice': {'paginas': [na, nb], 'palavras': [len(wa), len(wb)], 'parecido': round(sim, 4), 'palavrasQueSumiram': sorted(faltam)[:40]}}, ensure_ascii=False))
`;
const ALVOS = ['Relatório com tudo junto', 'Texto com', 'Conferir a balança', 'Subitem', 'Packing (3 itens)', 'Item 2', 'Legenda', 'Texto ao lado da figura', 'Coeficiente de variação', 'Trecho com comentário', 'trecho inserido', 'Veja o', 'Nome do responsável', 'Esta seção está deitada', 'Parágrafo 3 em duas colunas'];
const n1 = await abrirWord(ARQ);
await p.screenshot({ path: join(SAIDA, 'aberto.png'), fullPage: false });
/* mexe em cada peça: escreve " [ok]" no fim do parágrafo (EDITAR=0 pula) */
const editados = [];
if (process.env.EDITAR !== '0') for (const t of ALVOS) {
  const r = await p.evaluate((txt) => { const e = [...document.querySelectorAll('.dc-texto .dc-p')].find((x) => x.textContent.includes(txt)); if (!e) return null; e.scrollIntoView({ block: 'center' }); const q = e.getBoundingClientRect(); return { x: q.right - 4, y: q.bottom - 6 }; }, t);
  if (!r) { editados.push([t, 'não achou']); continue; }
  await p.waitForTimeout(150);
  const r2 = await p.evaluate((txt) => { const e = [...document.querySelectorAll('.dc-texto .dc-p')].find((x) => x.textContent.includes(txt)); const q = e.getBoundingClientRect(); return { x: q.left + 3, y: q.top + Math.min(8, q.height / 2) }; }, t);
  await p.mouse.click(r2.x, r2.y); await p.keyboard.press('End'); await p.keyboard.type(' [ok]'); await p.waitForTimeout(150);
  const ok = await p.evaluate((txt) => { const e = [...document.querySelectorAll('.dc-texto .dc-p')].find((x) => x.textContent.includes(txt)); return !!e && e.textContent.includes('[ok]'); }, t);
  editados.push([t, ok ? 'ok' : 'não escreveu']);
}
await p.waitForTimeout(1500);
const salvo = await salvar('salvo.docx');
const n2 = await abrirWord(salvo);
const salvo2 = await salvar('salvo2.docx');
const r = JSON.parse(execFileSync('python3', ['-c', PY, ARQ, salvo], { encoding: 'utf8', maxBuffer: 1 << 26 }));
const r2 = JSON.parse(execFileSync('python3', ['-c', PY, salvo, salvo2], { encoding: 'utf8', maxBuffer: 1 << 26 }));
const dif = Object.entries(r.pecas).filter(([, [x, y]]) => x !== y);
const dif2 = Object.entries(r2.pecas).filter(([, [x, y]]) => x !== y);
const oks = Number(execFileSync('python3', ['-c', 'import sys,zipfile; print(zipfile.ZipFile(sys.argv[1]).read("word/document.xml").decode().count("[ok]"))', salvo], { encoding: 'utf8' }).trim());
const out = { folhasVertice: [n1, n2], editados: editados.filter(([, e]) => e !== 'ok'), okNoArquivo: [editados.filter(([, e]) => e === 'ok').length, oks], diferencasNaIda: dif, diferencasNaSegundaVolta: dif2, libreoffice: r.libreoffice, erros: erros.slice(0, 5) };
writeFileSync(join(SAIDA, 'resultado.json'), JSON.stringify({ ...out, pecas: r.pecas }, null, 1));
console.log(JSON.stringify(out, null, 1));
await nav.close(); srv.fechar();
