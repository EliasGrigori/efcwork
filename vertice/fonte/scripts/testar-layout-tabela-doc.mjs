/* Vértice Docs v0.6.115 (0.7.1b): Layout da Tabela do Documento, como no Word (W365 a W368, W376 a W385).
   Falha na v0.6.114 (a aba não existia). Depois "Salvar como Word": python-docx lê a grade e o LibreOffice mostra.
   Dados inventados. Uso: node scripts/testar-layout-tabela-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const FORM = join(dirname(fileURLToPath(import.meta.url)), '../testes/amostras/doc-formulario-tabelas-teste.docx');
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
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
const pasta = mkdtempSync(join(tmpdir(), 'layout-tab-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };

async function abrirNovo() {
  await p.goto(BASE + '#/docx');
  await p.click('[data-novo=docx]');
  await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  await p.keyboard.type('Registro de cloro'); await p.keyboard.press('Enter'); await espera(300);
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await espera(400);
  for (const [i, t] of ['A1', 'B1', 'C1', 'A2', 'B2', 'C2', 'A3', 'B3', 'C3'].entries()) { await p.keyboard.type(t); if (i < 8) await p.keyboard.press('Tab'); }
  await espera(400);
}
await abrirNovo();

await caso('a aba "Layout da Tabela" aparece com o cursor na tabela e some fora dela', async () => {
  const dentro = !!(await p.$('.tab:has-text("Layout da Tabela")'));
  await p.locator('.dc-texto > p.dc-p').first().click(); await espera(300);
  const fora = !!(await p.$('.tab:has-text("Layout da Tabela")'));
  certo(dentro && !fora, JSON.stringify({ dentro, fora }));
});

await caso('Inserir Acima e Inserir Abaixo: linha nova vazia no lugar certo', async () => {
  await naCelula(4); await cmd('tabelaDoc.inserirAcima');
  let t = await tabela();
  certo(JSON.stringify(t) === JSON.stringify(['A1|B1|C1', '||', 'A2|B2|C2', 'A3|B3|C3']), JSON.stringify(t));
  await p.keyboard.press('Control+z'); await espera(300);
  await naCelula(4); await cmd('tabelaDoc.inserirAbaixo');
  t = await tabela();
  certo(JSON.stringify(t) === JSON.stringify(['A1|B1|C1', 'A2|B2|C2', '||', 'A3|B3|C3']), JSON.stringify(t));
  await p.keyboard.press('Control+z'); await espera(300);
});

await caso('Inserir à Esquerda e à Direita: coluna nova e a tabela não passa da margem', async () => {
  const larg0 = await p.$eval('.dc-texto table.dc-tab-ed', (t) => t.getBoundingClientRect().width);
  await naCelula(4); await cmd('tabelaDoc.inserirDireita');
  const t = await tabela();
  const larg = await p.$eval('.dc-texto table.dc-tab-ed', (x) => x.getBoundingClientRect().width);
  certo(JSON.stringify(t) === JSON.stringify(['A1|B1||C1', 'A2|B2||C2', 'A3|B3||C3']), JSON.stringify(t));
  certo(Math.abs(larg - larg0) < 3, `largura ${larg0} → ${larg}`);
  await p.keyboard.press('Control+z'); await espera(300);
  await naCelula(0); await cmd('tabelaDoc.inserirEsquerda');
  const t2 = await tabela();
  certo(t2[0] === '|A1|B1|C1', JSON.stringify(t2));
  await p.keyboard.press('Control+z'); await espera(300);
});

await caso('Selecionar Coluna pinta a coluna inteira; Delete limpa o texto dela', async () => {
  await naCelula(4); await menu('selecionarTabDoc', 'tabelaDoc.selecionar|coluna');
  const pintadas = await p.$$eval('.dc-texto td.dc-cel-esc', (x) => x.map((td) => td.textContent));
  certo(JSON.stringify(pintadas) === '["B1","B2","B3"]', JSON.stringify(pintadas));
  await p.keyboard.press('Delete'); await espera(300);
  const t = await tabela();
  certo(JSON.stringify(t) === JSON.stringify(['A1||C1', 'A2||C2', 'A3||C3']), JSON.stringify(t));
  await p.keyboard.press('Control+z'); await espera(300);
});

await caso('Mesclar: arrastar de A1 até B2 e mesclar junta as quatro (texto junto), como no Word', async () => {
  const a = await celula(0).boundingBox(), b = await celula(4).boundingBox();
  await p.mouse.move(a.x + 6, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(b.x + b.width - 6, b.y + b.height / 2, { steps: 8 }); await p.mouse.up(); await espera(250);
  const pintadas = await p.$$eval('.dc-texto td.dc-cel-esc', (x) => x.length);
  await cmd('tabelaDoc.mesclar');
  const t = await tabela();
  certo(pintadas === 4, 'pintadas ' + pintadas);
  certo(t[0].startsWith('A1B1A2B2(2,2)|C1') && t[1] === 'C2' && t[2] === 'A3|B3|C3', JSON.stringify(t));
});

await caso('Dividir Células (janela 2 colunas e 2 linhas) na célula junta: volta às quatro partes', async () => {
  await naCelula(0); await cmd('tabelaDoc.dividir');
  await p.waitForSelector('[data-janela-dividir]');
  await p.fill('[data-campo="colunas"]', '2'); await p.fill('[data-campo="linhas"]', '2'); await p.click('[data-janela-ok]'); await espera(400);
  const t = await tabela();
  certo(t.length === 3 && t.every((l) => l.split('|').length === 3) && !/\(/.test(t.join()), JSON.stringify(t));
});

await caso('Excluir Linhas e Excluir Colunas', async () => {
  await naCelula(7); await menu('excluirTabDoc', 'tabelaDoc.excluir|linhas');
  let t = await tabela();
  certo(t.length === 2, JSON.stringify(t));
  await naCelula(1); await menu('excluirTabDoc', 'tabelaDoc.excluir|colunas');
  t = await tabela();
  certo(t.length === 2 && t.every((l) => l.split('|').length === 2), JSON.stringify(t));
  await p.keyboard.press('Control+z'); await espera(200); await p.keyboard.press('Control+z'); await espera(300);
  t = await tabela();
  certo(t.length === 3 && t[0].split('|').length === 3, 'Ctrl+Z volta: ' + JSON.stringify(t));
});

await caso('SE salvo como Word: python-docx lê 3 colunas, a célula junta e o texto; o LibreOffice mostra', async () => {
  /* deixa uma célula junta para conferir: mescla A1 e B1 */
  const antesM = await tabela(); await naCelula(0); await celula(1).click({ modifiers: ['Shift'], position: { x: 12, y: 8 } }); await espera(200); /* Shift+clique: de A1 até B1 */
  const pint = await p.$$eval('.dc-texto td.dc-cel-esc', (x) => x.length);
  certo(pint === 2, 'pintadas ' + pint + ' ' + JSON.stringify(antesM));
  await cmd('tabelaDoc.mesclar'); await espera(600);
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `t${Date.now()}.docx`); await d.saveAs(arq);
  const r = JSON.parse(py('import sys,json,docx;t=docx.Document(sys.argv[1]).tables[0];print(json.dumps({"cols":len(t.columns),"rows":len(t.rows),"r0":[c.text for c in t.rows[0].cells],"span":t.rows[0].cells[0]._tc.grid_span}))', arq));
  certo(r.cols === 3 && r.rows === 3 && r.span === 2 && r.r0[0] === r.r0[1], JSON.stringify(r));
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = py('import sys,pypdf;print(pypdf.PdfReader(sys.argv[1]).pages[0].extract_text())', arq.replace(/\.docx$/, '.pdf'));
  certo(/A1\s*B1/.test(txt.replace(/\n/g, ' ')) || /A1B1/.test(txt), txt.slice(0, 200));
  if (process.env.PRINT_LO) execFileSync('pdftoppm', ['-png', '-r', '80', '-f', '1', '-l', '1', arq.replace(/\.docx$/, '.pdf'), process.env.PRINT_LO]);
  return JSON.stringify(r);
});

await caso('Dividir Tabela: duas tabelas com um parágrafo entre elas', async () => {
  await naCelula(3); await cmd('tabelaDoc.dividirTabela');
  const n = await p.$$eval('.dc-texto table.dc-tab-ed', (x) => x.length);
  const entre = await p.evaluate(() => { const ts = [...document.querySelectorAll('.dc-texto > table.dc-tab-ed')]; return ts[0] && ts[0].nextElementSibling && ts[0].nextElementSibling.tagName; });
  certo(n === 2 && entre === 'P', JSON.stringify({ n, entre }));
  await p.keyboard.press('Control+z'); await espera(300);
});

await caso('Excluir Tabela: a tabela sai e Ctrl+Z traz de volta', async () => {
  await naCelula(0); await menu('excluirTabDoc', 'tabelaDoc.excluir|tabela');
  const n = await p.$$eval('.dc-texto table.dc-tab-ed', (x) => x.length);
  await p.keyboard.press('Control+z'); await espera(300);
  const m = await p.$$eval('.dc-texto table.dc-tab-ed', (x) => x.length);
  certo(n === 0 && m === 1, JSON.stringify({ n, m }));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: o Layout da Tabela não muda nada', async () => {
  await espera(600);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto table.dc-tab-ed', (t) => t.innerHTML.length + ':' + t.querySelectorAll('td').length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(1).click({ timeout: 3000 });
    await q.click('.tab:has-text("Layout da Tabela")', { timeout: 2000 });
    for (const id of ['tabelaDoc.inserirAbaixo', 'tabelaDoc.inserirDireita']) await q.click(`.ribbon [data-cmd="${id}"]`, { timeout: 2000 }).catch(() => {});
  } catch { /* barrado antes */ }
  await q.waitForTimeout(400);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: a aba Layout da Tabela abre e os botões têm 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Layout da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const r = await q.$$eval('.ribbon button[data-cmd^="tabelaDoc"], .ribbon [data-menu-faixa$="TabDoc"]', (bs) => bs.map((b) => Math.round(b.getBoundingClientRect().height)));
  if (process.env.PRINT_CEL) await q.screenshot({ path: process.env.PRINT_CEL });
  await q.click('.ribbon [data-cmd="tabelaDoc.inserirAbaixo"]'); await q.waitForTimeout(400);
  const linhas = await q.$$eval('.dc-texto table.dc-tab-ed tr', (x) => x.length);
  await c.close();
  certo(r.length >= 7 && r.every((h) => h >= 44) && linhas === 3, JSON.stringify({ r, linhas }));
});

await caso('clicar no espaço vazio de uma célula alta põe o cursor nela (não na célula do lado)', async () => {
  const td = celula(1), b = await td.boundingBox();
  const alta = await p.$eval('.dc-texto table.dc-tab-ed td', (x) => x.getBoundingClientRect().height);
  await p.mouse.click(b.x + b.width / 2, b.y + b.height - 6); await espera(200);
  const onde = await p.evaluate(() => { const n = getSelection().anchorNode; const td = (n.nodeType === 1 ? n : n.parentElement).closest('td'); return td ? [...td.closest('tbody').querySelectorAll('td')].indexOf(td) : -1; });
  certo(onde === 1, `foi para a célula ${onde} (altura ${Math.round(alta)})`);
});

await caso('formulário do Word (células juntas e fundo): Inserir Abaixo na tabela de itens; o .docx abre no python-docx e no LibreOffice com uma linha a mais', async () => {
  await aba('Arquivo');
  const [e] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await e.setFiles(FORM); await p.waitForSelector('.dc-folha'); await espera(1500);
  const tab = p.locator('.dc-texto > table.dc-tab-ed').nth(3);
  await tab.locator('td').nth(8).click(); await espera(200);
  await cmd('tabelaDoc.inserirAbaixo'); await espera(800);
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `f${Date.now()}.docx`); await d.saveAs(arq);
  const conta = (f) => JSON.parse(py('import sys,json,docx;d=docx.Document(sys.argv[1]);print(json.dumps([len(t.rows) for t in d.tables]))', f));
  const antes = conta(FORM), depois = conta(arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = py('import sys,pypdf;print(len(pypdf.PdfReader(sys.argv[1]).pages))', arq.replace(/\.docx$/, '.pdf'));
  certo(depois[3] === antes[3] + 1 && JSON.stringify(depois.filter((_, k) => k !== 3)) === JSON.stringify(antes.filter((_, k) => k !== 3)), JSON.stringify({ antes, depois }));
  certo(Number(txt) >= 1, 'LibreOffice ' + txt);
  return `linhas da tabela de itens: ${antes[3]} → ${depois[3]}`;
});

await caso('dois comandos seguidos (Inserir Abaixo e Inserir à Direita) são dois passos no Ctrl+Z', async () => {
  await abrirNovo();
  const t0 = await tabela();
  await naCelula(4); await aba('Layout da Tabela');
  await p.evaluate(() => { document.querySelector('.ribbon [data-cmd="tabelaDoc.inserirAbaixo"]').click(); document.querySelector('.ribbon [data-cmd="tabelaDoc.inserirDireita"]').click(); });
  await espera(300);
  await p.keyboard.press('Control+z'); await espera(300);
  const t1 = await tabela();
  await p.keyboard.press('Control+z'); await espera(300);
  const t2 = await tabela();
  certo(t1.length === 4 && t1[0].split('|').length === 3 && JSON.stringify(t2) === JSON.stringify(t0), JSON.stringify({ t0, t1, t2 }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências do Layout da Tabela passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
