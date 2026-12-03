/* Vértice Docs v0.6.113 (0.7.1a): tabela editável e Inserir › Tabela, como no Word (W139; base de W365 a W396).
   Falha na v0.6.112 (a tabela era só para ver e o Inserir não tinha Tabela). Depois "Salvar como Word": python-docx lê
   as tabelas e o LibreOffice mostra o texto das células. Dados inventados.
   Uso: node scripts/testar-tabela-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const AQUI = dirname(fileURLToPath(import.meta.url));
const POP = join(AQUI, '../testes/amostras/pop-teste-documento.docx');
const FORM = join(AQUI, '../testes/amostras/doc-formulario-tabelas-teste.docx');
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'tabela-'));
const baixarWord = async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `d${Date.now()}.docx`); await d.saveAs(arq); return arq;
};
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** as tabelas editáveis da tela: [[texto de cada célula visível] por linha] */
const tabelas = () => p.$$eval('.dc-texto table.dc-tab-ed', (ts) => ts.map((t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent))));
const abrirGrade = async () => { await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); };
const abrirWord = async (arq) => {
  await aba('Arquivo');
  const [escolha] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await escolha.setFiles(arq);
  await p.waitForFunction((n) => new RegExp(n).test(document.title + ' ' + (document.querySelector('.topbar') || {}).textContent), arq.split('/').pop().replace('.docx', ''));
  await p.waitForSelector('.dc-texto'); await espera(800);
};

await p.goto(BASE + '#/docx');
await p.click('[data-novo=docx]');
await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Registro de cloro do poço');
await p.keyboard.press('Enter');
await espera(400);

await caso('Inserir › Tabela: a grade mostra "3x2 Tabela" ao passar e insere 3 colunas e 2 linhas no lugar do cursor', async () => {
  await abrirGrade();
  await p.hover('[data-q="3x2"]');
  const rot = await p.textContent('.dc-grade-rot');
  const acesos = await p.$$eval('[data-grade-tabela] button.on', (b) => b.length);
  await p.click('[data-q="3x2"]'); await espera(400);
  const t = await tabelas();
  certo(rot === '3x2 Tabela' && acesos === 6, JSON.stringify({ rot, acesos }));
  certo(t.length === 1 && t[0].length === 2 && t[0].every((l) => l.length === 3), JSON.stringify(t));
  const antes = await p.$$eval('.dc-texto > *', (xs) => xs.map((x) => x.tagName + ':' + x.textContent).slice(0, 3));
  certo(antes[0] === 'P:Registro de cloro do poço' && antes[1].startsWith('TABLE') && antes[2].startsWith('P'), JSON.stringify(antes));
  return '3x2, com um parágrafo depois';
});

await caso('QUANDO escrevo e aperto Tab, O APP vai para a próxima célula; Tab na última célula cria uma linha nova', async () => {
  for (const [i, t] of ['Data', 'Hora', 'Cloro (mg/L)', '03/12', '08:00', '0,5'].entries()) { await p.keyboard.type(t); if (i < 5) await p.keyboard.press('Tab'); }
  await p.keyboard.press('Tab'); await p.keyboard.type('04/12'); await espera(400);
  const t = (await tabelas())[0];
  certo(JSON.stringify(t) === JSON.stringify([['Data', 'Hora', 'Cloro (mg/L)'], ['03/12', '08:00', '0,5'], ['04/12', '', '']]), JSON.stringify(t));
  await p.keyboard.press('Shift+Tab'); await espera(150); /* da célula "04/12" (linha nova) volta para a de antes, "0,5" */
  const sel = await p.evaluate(() => String(getSelection()));
  certo(sel === '0,5', 'Shift+Tab escolhe o texto da célula de antes: ' + sel);
  return '3 linhas';
});

await caso('a tabela tem as bordas da Tabela com Grade e as colunas dividem a largura do texto', async () => {
  const m = await p.$eval('.dc-texto table.dc-tab-ed', (t) => { const td = t.querySelector('td'); const s = getComputedStyle(td); return { borda: s.borderTopStyle + ' ' + s.borderTopWidth, larg: t.getBoundingClientRect().width, texto: document.querySelector('.dc-texto .dc-p').getBoundingClientRect().width }; });
  certo(m.borda.startsWith('solid') && Math.abs(m.larg - m.texto) < 12, JSON.stringify(m));
});

await caso('Ctrl+Z desfaz a escrita e a tabela; Ctrl+Y traz de volta', async () => {
  await p.click('.dc-texto table.dc-tab-ed td');
  for (let k = 0; k < 12 && (await tabelas()).length; k++) { await p.keyboard.press('Control+z'); await espera(120); }
  const meio = await tabelas();
  for (let k = 0; k < 12; k++) { await p.keyboard.press('Control+y'); await espera(100); }
  const depois = await tabelas();
  certo(meio.length === 0, 'desfeito: ' + JSON.stringify(meio));
  certo(depois.length === 1 && depois[0].length === 3 && depois[0][2][0] === '04/12', JSON.stringify(depois));
});

await caso('Inserir Tabela… (a janela): 4 colunas e 3 linhas', async () => {
  await p.click('.dc-texto > p:last-of-type'); await p.keyboard.press('End');
  await abrirGrade();
  await p.click('.rb-lista [data-cmd="inserir.tabela"]');
  await p.waitForSelector('[data-janela-tabela]');
  await p.fill('[data-campo="colunas"]', '4'); await p.fill('[data-campo="linhas"]', '3');
  await p.click('[data-janela-ok]'); await espera(400);
  const t = await tabelas();
  certo(t.length === 2 && t[1].length === 3 && t[1][0].length === 4, JSON.stringify(t.map((x) => [x.length, x[0].length])));
});

await caso('SE salvo como Word, python-docx lê as duas tabelas com o texto; o LibreOffice mostra o texto das células', async () => {
  await espera(500);
  const arq = await baixarWord();
  const r = JSON.parse(py('import sys,json,docx;d=docx.Document(sys.argv[1]);print(json.dumps([[[c.text for c in r.cells] for r in t.rows] for t in d.tables]))', arq));
  certo(r.length === 2 && JSON.stringify(r[0][1]) === '["03/12","08:00","0,5"]' && r[1].length === 3 && r[1][0].length === 4, JSON.stringify(r));
  const st = py('import sys,zipfile;print(zipfile.ZipFile(sys.argv[1]).read("word/styles.xml").decode())', arq);
  certo(/w:styleId="Tabelacomgrade"/.test(st), 'estilo Tabela com Grade no styles.xml');
  const sep = py('import sys,zipfile,re;x=zipfile.ZipFile(sys.argv[1]).read("word/document.xml").decode();print(len(re.findall(r"</w:tbl><w:tbl",x)))', arq);
  certo(sep === '0', 'duas tabelas encostadas (o Word junta numa só)');
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = py('import sys,pypdf;print(pypdf.PdfReader(sys.argv[1]).pages[0].extract_text())', arq.replace(/\.docx$/, '.pdf'));
  certo(/Data\s*Hora\s*Cloro \(mg\/L\)/.test(txt) && /03\/12\s*08:00\s*0,5/.test(txt), txt.slice(0, 300));
  if (process.env.PRINT_LO) execFileSync('pdftoppm', ['-png', '-r', '80', '-f', '1', '-l', '1', arq.replace(/\.docx$/, '.pdf'), process.env.PRINT_LO]);
  return 'LibreOffice: Data Hora Cloro (mg/L) / 03/12 08:00 0,5';
});

await caso('tabela longa: a folha quebra entre as linhas, e a linha seguinte começa no alto da folha 2', async () => {
  await p.click('.dc-texto > p:last-of-type'); await p.keyboard.press('End');
  await abrirGrade();
  await p.click('.rb-lista [data-cmd="inserir.tabela"]'); await p.waitForSelector('[data-janela-tabela]');
  await p.fill('[data-campo="colunas"]', '2'); await p.fill('[data-campo="linhas"]', '45');
  await p.click('[data-janela-ok]'); await espera(800);
  const r = await p.evaluate(() => {
    const vao = document.querySelector('.dc-texto table.dc-tab-ed tr.dc-vao');
    const prox = vao && vao.nextElementSibling;
    const folhas = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect());
    const y = prox && prox.getBoundingClientRect().top;
    return { n: folhas.length, vao: !!vao, naFolha2: !!(folhas[1] && y >= folhas[1].top && y < folhas[1].top + 120) };
  });
  certo(r.n >= 2 && r.vao && r.naFolha2, JSON.stringify(r));
  return r.n + ' folhas';
});

await caso('tabela do Word aberta (POP de teste): escrever numa célula muda só ela; as bordas e o resto voltam iguais no .docx', async () => {
  await abrirWord(POP);
  const t0 = await tabelas();
  certo(t0.length === 1 && t0[0][0][0] === 'Data', JSON.stringify(t0).slice(0, 200));
  const td = p.locator('.dc-texto table.dc-tab-ed td').nth(1);
  await td.click(); await p.keyboard.press('End'); await p.keyboard.type(' (h)'); await espera(500);
  const arq = await baixarWord();
  const r = JSON.parse(py('import sys,json,docx;d=docx.Document(sys.argv[1]);t=d.tables[0];print(json.dumps([[c.text for c in r.cells] for r in t.rows]))', arq));
  const orig = JSON.parse(py('import sys,json,docx;d=docx.Document(sys.argv[1]);t=d.tables[0];print(json.dumps([[c.text for c in r.cells] for r in t.rows]))', POP));
  certo(r[0][1] === orig[0][1] + ' (h)', JSON.stringify([r[0][1], orig[0][1]]));
  certo(JSON.stringify(r.slice(1)) === JSON.stringify(orig.slice(1)), 'o resto da tabela mudou');
  const tbl = (f) => py('import sys,zipfile,re;x=zipfile.ZipFile(sys.argv[1]).read("word/document.xml").decode();print(re.search(r"<w:tblPr>.*?</w:tblGrid>",x,re.S).group(0))', f);
  certo(tbl(arq) === tbl(POP), 'tblPr e tblGrid iguais');
  return 'célula 2: ' + r[0][1];
});

await caso('formulário com células juntas e fundo (amostra de tabelas): abre editável, com as mesmas folhas, e Tab anda pelas células', async () => {
  await abrirWord(FORM);
  const r = await p.evaluate(() => ({ ed: document.querySelectorAll('.dc-texto table.dc-tab-ed').length, ilha: document.querySelectorAll('.dc-texto .dc-ilha table').length, folhas: document.querySelectorAll('.dc-folha').length, juntas: document.querySelectorAll('.dc-texto table.dc-tab-ed td[colspan], .dc-texto table.dc-tab-ed td[rowspan]').length }));
  const a = await p.locator('.dc-texto table.dc-tab-ed td').nth(0).boundingBox();
  await p.locator('.dc-texto table.dc-tab-ed td').nth(0).click(); await p.keyboard.press('Tab'); await espera(150);
  /* a próxima célula visível da mesma tabela, na ordem de leitura (a 1ª linha do formulário tem uma célula só, junta) */
  const onde = await p.evaluate(() => { const n = getSelection().anchorNode; const td = (n.nodeType === 1 ? n : n.parentElement).closest('td'); const t = td && td.closest('table'); const vis = t ? [...t.querySelectorAll(':scope > tbody > tr > td')].filter((x) => x.style.display !== 'none') : []; return vis.indexOf(td); });
  certo(r.ed >= 5 && r.juntas > 0, JSON.stringify(r));
  certo(onde === 1, 'Tab foi para a célula ' + onde);
  certo(a && a.height > 4, 'célula com altura');
  return JSON.stringify(r);
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: não insere tabela nem escreve na célula', async () => {
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const conta = () => q.$$eval('.dc-texto table.dc-tab-ed', (ts) => ts.length + ':' + ts.map((t) => t.textContent).join('|'));
  const antes = await conta();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(1).click({ timeout: 3000 }); await q.keyboard.type('XYZ'); await q.keyboard.press('Tab');
    await q.click('.tab:has-text("Inserir")', { timeout: 3000 }); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]', { timeout: 3000 });
    await q.click('[data-q="2x2"]', { timeout: 2000 });
  } catch { /* barrado antes */ }
  await q.waitForTimeout(400);
  const depois = await conta();
  await q.close();
  certo(depois === antes, 'mudou só para ler');
});

await caso('celular 390 px: a grade tem quadrados de 44 px e cabe na tela; a janela Inserir Tabela também', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  if (!(await q.$('.tab:has-text("Inserir")'))) await q.click('button:has-text("Abas")'); /* no celular a faixa abre pelo botão Abas */
  await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.waitForSelector('[data-grade-tabela]');
  const g = await q.evaluate(() => { const b = document.querySelector('[data-grade-tabela] button').getBoundingClientRect(), l = document.querySelector('.rb-lista').getBoundingClientRect(); return { q: Math.round(b.width), dentro: l.left >= 0 && l.right <= innerWidth + 1 }; });
  if (process.env.PRINT_CEL) await q.screenshot({ path: process.env.PRINT_CEL });
  await q.click('.rb-lista [data-cmd="inserir.tabela"]'); await q.waitForSelector('[data-janela-tabela]');
  const j = await q.evaluate(() => { const r = document.querySelector('.janela').getBoundingClientRect(), b = document.querySelector('[data-janela-ok]').getBoundingClientRect(); return { dentro: r.right <= innerWidth + 1 && r.left >= 0, ok: b.bottom <= innerHeight && b.height >= 40 }; });
  await q.click('[data-janela-ok]'); await q.waitForTimeout(500);
  const t = await q.$$eval('.dc-texto table.dc-tab-ed tr', (x) => x.length);
  await c.close();
  certo(g.q >= 44 && g.dentro && j.dentro && j.ok && t === 2, JSON.stringify({ g, j, t }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências da tabela do Documento passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
