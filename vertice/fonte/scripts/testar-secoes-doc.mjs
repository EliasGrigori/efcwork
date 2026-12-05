/* Vértice Docs v0.6.139 (0.7.2f): seções diferentes, como no Word (W171, W474, W475): orientação, margens e papel por seção (Aplicar a:
   Esta seção), as folhas de tamanhos diferentes na tela, na impressão e no Word salvo (LibreOffice e pypdf), o cabeçalho com
   "-Seção 2-" e "Igual ao Anterior", Vincular ao Anterior (desliga e liga), Anterior e Próxima, a numeração que recomeça na seção,
   e um .docx do Word com uma seção em paisagem. Falha na v0.6.138. Uso: node scripts/testar-secoes-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'secoes-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const menuItem = async (a, m, id) => { await aba(a); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(250); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(900); };
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); await aba('Layout'); return arq;
}
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const folhas = () => p.$$eval('.dc-folha', (l) => l.map((f) => { const r = f.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), sec: f.getAttribute('data-secao') }; }));
const cursorEm = async (i, comeco = false) => {
  const r = await p.evaluate(([i, c]) => { const d = document.querySelectorAll('.dc-texto > .dc-p')[i]; d.scrollIntoView({ block: 'center' }); const w = document.createTreeWalker(d, 4); let t, u = null, f = null; while ((t = w.nextNode())) if (t.data.replace(/​/g, '').length && !t.parentElement.closest('.dc-vao')) { if (!f) f = t; u = t; }
    if (!u) { const q = d.getBoundingClientRect(); return [q.left + 4, q.top + q.height / 2]; }
    const rg = document.createRange(); if (c) { rg.setStart(f, 0); rg.setEnd(f, 1); } else { rg.setStart(u, u.data.length - 1); rg.setEnd(u, u.data.length); }
    const q = [...rg.getClientRects()].pop(); return [c ? q.left + 0.5 : q.right + 2, q.top + q.height / 2]; }, [i, comeco]);
  await p.mouse.click(...r); await espera(150); await p.keyboard.press(comeco ? 'Home' : 'End'); await espera(100);
};
const cabDa = (k, qual = 'dc-cab') => p.$eval(`.dc-folha[data-folha="${k}"] .${qual}`, (e) => e.innerText.replace(/​/g, '').trim());
const rotulo = () => p.$eval('.dc-cr-rotulo', (e) => e.textContent).catch(() => '');
const abrirCab = async (k, tipo = 'header') => {
  const r = await p.evaluate(([k, t]) => { const f = document.querySelector(`.dc-folha[data-folha="${k}"]`); f.scrollIntoView({ block: t === 'header' ? 'start' : 'end' }); const q = f.getBoundingClientRect(); return [q.left + q.width / 2, t === 'header' ? q.top + 25 : q.bottom - 22]; }, [k, tipo]);
  await p.mouse.dblclick(...r); await espera(700);
};

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Procedimento de recebimento'); await p.keyboard.press('Enter'); await p.keyboard.type('Texto da primeira seção, em pé.');
await p.keyboard.press('Enter'); await p.keyboard.type('Tabela de temperaturas, deitada.');

await caso('Próxima Página e Orientação › Paisagem com o cursor na 2ª seção: só a folha dela fica deitada', async () => {
  await cursorEm(1); await menuItem('Layout', 'quebrasDoc', 'pagina.quebraSecao|proxima');
  await cursorEm(2); await menuItem('Layout', 'orientacaoDoc', 'pagina.orientacao|paisagem');
  const f = await folhas();
  certo(f.length === 2 && f[0].h > f[0].w && f[1].w > f[1].h && f[1].sec === '2', JSON.stringify(f));
});

await caso('o texto da folha deitada usa a largura dela (margens da seção) e a 1ª continua em pé', async () => {
  const l = await p.$$eval('.dc-texto > .dc-p', (ps) => ps.map((d) => Math.round(d.getBoundingClientRect().width)));
  certo(l[2] > l[0] + 150, JSON.stringify(l));
});

await caso('Margens › Estreita na 1ª seção não muda a 2ª; a janela Configurar Página tem "Aplicar a"', async () => {
  await cursorEm(0); await menuItem('Layout', 'margensDoc', 'pagina.margens|estreita');
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  const mar = [...d.matchAll(/<w:pgMar w:top="(\d+)" w:right="(\d+)"/g)].map((m) => m[2]);
  await aba('Layout'); await p.click('.ribbon [data-menu-faixa="margensDoc"]'); await espera(200); await p.click('.rb-lista [data-cmd="pagina.configurar|margens"]'); await p.waitForSelector('[data-janela-pagina]');
  const apl = !!(await p.$('[data-secao="aplicar"] [data-campo="aplicar"]')); await p.keyboard.press('Escape'); await espera(300);
  certo(mar.length === 2 && mar[0] !== mar[1] && apl, JSON.stringify({ mar, apl }));
});

let arqOrient;
await caso('o Word salvo: duas seções, a 2ª com w:orient="landscape"; o LibreOffice faz o PDF com a 2ª folha deitada', async () => {
  arqOrient = await salvarWord();
  const d = xmlDe(arqOrient, 'word/document.xml');
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arqOrient], { stdio: 'ignore', timeout: 120000 });
  const pdf = py(`import sys,pypdf
r=pypdf.PdfReader(sys.argv[1]); print([ (round(float(p.mediabox.width)), round(float(p.mediabox.height))) for p in r.pages])`, arqOrient.replace(/\.docx$/, '.pdf'));
  const ss = (d.match(/<w:sectPr/g) || []).length;
  certo(ss === 2 && /<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"\/>/.test(d) && /\(595, 842\), \(842, 595\)/.test(pdf), JSON.stringify({ ss, pdf }));
});

await caso('Imprimir: cada folha no papel da sua seção (@page com nome)', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(600);
  const r = await p.evaluate(() => ({ pg: [...document.querySelectorAll('.dc-imprimir .dc-pg')].map((g) => g.getAttribute('data-papel')), css: [...document.querySelectorAll('style[data-dc-imprimir]')].map((s) => s.textContent).join('') }));
  await aba('Layout');
  certo(r.pg.length === 2 && r.pg[0] !== r.pg[1] && /@page pg1 \{ size: 841\.\d+pt 595\.\d+pt/.test(r.css), JSON.stringify(r.pg));
});

await caso('cabeçalho: escrito na folha 1; na folha 2 o rótulo diz "-Seção 2-" e "Igual ao Anterior" e mostra o mesmo texto', async () => {
  await abrirCab(1); await p.keyboard.type('POP 12 · Recebimento'); await p.keyboard.press('Escape'); await espera(700);
  await abrirCab(2); const r = await rotulo();
  const igual = !!(await p.$('[data-cr-igual]')); await p.keyboard.press('Escape'); await espera(600);
  const c2 = await cabDa(2);
  certo(/Seção 2/.test(r) && igual && /POP 12/.test(c2), JSON.stringify({ r, c2 }));
});

await caso('Vincular ao Anterior desligado: a folha 2 ganha o seu cabeçalho; mudar nele não muda a folha 1', async () => {
  await abrirCab(2); await aba('Cabeçalho e Rodapé');
  const ligado = await p.$eval('.ribbon [data-cmd="cabecalho.vincular"]', (b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on'));
  await p.click('.ribbon [data-cmd="cabecalho.vincular"]'); await espera(900);
  const igual = !!(await p.$('[data-cr-igual]'));
  await p.keyboard.press('Control+End'); await p.keyboard.type(' · Anexo'); await p.keyboard.press('Escape'); await espera(700);
  const c1 = await cabDa(1), c2 = await cabDa(2);
  const arq = await salvarWord(), d = xmlDe(arq, 'word/document.xml');
  const refs = [...d.matchAll(/<w:sectPr\b[\s\S]*?<\/w:sectPr>/g)].map((m) => (m[0].match(/<w:headerReference/g) || []).length);
  certo(ligado && !igual && !/Anexo/.test(c1) && /Anexo/.test(c2) && refs[0] >= 1 && refs[1] >= 1, JSON.stringify({ ligado, igual, c1, c2, refs }));
});

await caso('Anterior e Próxima andam entre os cabeçalhos das seções', async () => {
  await abrirCab(2); await aba('Cabeçalho e Rodapé');
  await p.click('.ribbon [data-cmd="cabecalho.secaoAnterior"]'); await espera(700); const r1 = await rotulo();
  await p.click('.ribbon [data-cmd="cabecalho.secaoProxima"]'); await espera(700); const r2 = await rotulo();
  certo(/Seção 1/.test(r1) && /Seção 2/.test(r2), JSON.stringify({ r1, r2 }));
});

await caso('Vincular ao Anterior ligado de novo: a folha 2 volta a mostrar o cabeçalho da folha 1', async () => {
  await p.click('.ribbon [data-cmd="cabecalho.vincular"]'); await espera(900);
  const igual = !!(await p.$('[data-cr-igual]')); await p.keyboard.press('Escape'); await espera(700);
  const c2 = await cabDa(2);
  certo(igual && !/Anexo/.test(c2) && /POP 12/.test(c2), JSON.stringify({ igual, c2 }));
});

await caso('Desfazer (Ctrl+Z) volta a orientação da 2ª seção', async () => {
  await cursorEm(2); await menuItem('Layout', 'orientacaoDoc', 'pagina.orientacao|retrato');
  const a = await folhas();
  await p.keyboard.press('Control+z'); await espera(900);
  const b = await folhas();
  certo(a[1].h > a[1].w && b[1].w > b[1].h, JSON.stringify({ a, b }));
});

await caso('um .docx do Word com a 2ª seção em paisagem e rodapé com número que recomeça abre com as folhas certas', async () => {
  const arq = join(pasta, 'word-secoes.docx');
  py(`import sys,docx
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
d=docx.Document(); d.add_paragraph('Capa do procedimento (modelo inventado)')
s=d.add_section(WD_SECTION.NEW_PAGE); s.orientation=WD_ORIENT.LANDSCAPE; s.page_width, s.page_height = s.page_height, s.page_width
d.add_paragraph('Planilha deitada')
pg=OxmlElement('w:pgNumType'); pg.set(qn('w:start'),'1'); s._sectPr.append(pg)
d.save(sys.argv[1])`, arq);
  const p2 = await ctx.newPage(); await p2.goto(BASE + '#/docx'); await p2.waitForSelector('[data-abrir-word]');
  await p2.setInputFiles('[data-word-arquivo]', arq); await p2.waitForSelector('.dc-texto .dc-p'); await p2.waitForTimeout(1500);
  const f = await p2.$$eval('.dc-folha', (l) => l.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  await p2.close();
  certo(f.length === 2 && f[0][1] > f[0][0] && f[1][0] > f[1][1], JSON.stringify(f));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falha(s)`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
