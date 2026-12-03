/* Vértice Docs v0.6.118 (0.7.1c): Layout da Tabela › Tamanho da Célula e Repetir Linhas de Cabeçalho, como no Word (W387 a W390, W395).
   Falha na v0.6.117 (não havia). O cabeçalho repetido aparece no alto da folha 2 na tela, no PDF (imprimir) e no LibreOffice.
   Dados inventados. Uso: node scripts/testar-tamanho-tabela-doc.mjs <endereço> */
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
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__imprimiu = 0; window.print = () => { globalThis.__imprimiu++; }; });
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


const linhaAlt = (k) => p.$eval('.dc-texto table.dc-tab-ed', (t, k) => { const tr = t.querySelectorAll(':scope > tbody > tr:not(.dc-vao):not(.dc-cab-rep)')[k]; return tr.getBoundingClientRect().height; }, k);
const colLarg = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k).evaluate((td) => td.getBoundingClientRect().width);
const escala = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => t.getBoundingClientRect().width / [...t.querySelectorAll('col')].reduce((s, c) => s + parseFloat(c.style.width), 0));
const campo = async (k, v) => { await aba('Layout da Tabela'); const c = p.locator(`[data-num-campo="${k}"]`); await c.fill(v); await c.press('Enter'); await espera(400); };

await caso('Tamanho da Célula › Altura 1,5 cm: a linha do cursor fica com 1,5 cm (42,5 pt)', async () => {
  await naCelula(4); await campo('alturaLinhaDoc', '1,5');
  const h = (await linhaAlt(1)) / (await escala());
  const v = await p.$eval('[data-num-campo="alturaLinhaDoc"]', (x) => x.value);
  certo(Math.abs(h - 42.5) < 1.5 && /1[,.]5/.test(v), JSON.stringify({ h, v }));
});

await caso('Largura 2 cm na coluna do meio; Distribuir Colunas deixa as três iguais', async () => {
  const total = await p.$eval('.dc-texto table.dc-tab-ed', (t) => t.getBoundingClientRect().width);
  await naCelula(4); await campo('larguraColDoc', '2');
  const w = (await colLarg(4)) / (await escala());
  await naCelula(4); await cmd('tabelaDoc.distribuirColunas');
  const ws = [await colLarg(3), await colLarg(4), await colLarg(5)];
  const total2 = await p.$eval('.dc-texto table.dc-tab-ed', (t) => t.getBoundingClientRect().width);
  certo(Math.abs(w - 56.7) < 2, 'largura ' + w);
  certo(Math.max(...ws) - Math.min(...ws) < 1.5 && total2 < total, JSON.stringify({ ws, total, total2 }));
});

await caso('Distribuir Linhas: uma linha com três parágrafos e as outras viram da mesma altura', async () => {
  await naCelula(0); await p.keyboard.press('Enter'); await p.keyboard.type('x'); await p.keyboard.press('Enter'); await p.keyboard.type('y'); await espera(300);
  await campo('alturaLinhaDoc', '0');
  await naCelula(0); await cmd('tabelaDoc.distribuirLinhas');
  const hs = [await linhaAlt(0), await linhaAlt(1), await linhaAlt(2)];
  certo(Math.max(...hs) - Math.min(...hs) < 2, JSON.stringify(hs));
});

await caso('Repetir Linhas de Cabeçalho: na tabela longa, a 1ª linha aparece de novo no alto da folha 2 (tela)', async () => {
  await abrirNovo(); await p.click('.dc-texto > p:last-of-type'); await p.keyboard.press('End');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.tabela"]'); await p.waitForSelector('[data-janela-tabela]');
  await p.fill('[data-campo="colunas"]', '2'); await p.fill('[data-campo="linhas"]', '50'); await p.click('[data-janela-ok]'); await espera(600);
  await p.keyboard.type('Data'); await p.keyboard.press('Tab'); await p.keyboard.type('Cloro (mg/L)'); await p.keyboard.press('Tab'); await p.keyboard.type('03/12'); await espera(300);
  await p.locator('.dc-texto > table.dc-tab-ed').nth(1).locator('td').nth(0).click(); await cmd('tabelaDoc.repetirCabecalho');
  await espera(800);
  const r = await p.evaluate(() => {
    const folhas = [...document.querySelectorAll('.dc-folha')].map((f) => f.getBoundingClientRect());
    const rep = document.querySelector('.dc-texto tr.dc-cab-rep');
    const y = rep && rep.getBoundingClientRect().top, prox = rep && rep.nextElementSibling;
    return { n: folhas.length, rep: rep && rep.textContent, naFolha2: !!(rep && folhas[1] && y >= folhas[1].top && y < folhas[1].top + 120), abaixo: !!(prox && prox.getBoundingClientRect().top >= rep.getBoundingClientRect().bottom - 1) };
  });
  const lig = await p.$eval('.ribbon [data-cmd="tabelaDoc.repetirCabecalho"]', (b) => b.getAttribute('aria-pressed'));
  certo(r.n >= 2 && r.rep === 'DataCloro (mg/L)' && r.naFolha2 && r.abaixo && lig === 'true', JSON.stringify({ ...r, lig }));
});

await caso('Imprimir (PDF do Chrome): a página 2 começa com o cabeçalho da tabela', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const arq = join(pasta, `i${Date.now()}.pdf`);
  (await import('node:fs')).writeFileSync(arq, await p.pdf({ preferCSSPageSize: true, printBackground: true }));
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  const t2 = execFileSync('pdftotext', ['-f', '2', '-l', '2', arq, '-']).toString().replace(/\u200b/g, '').replace(/\s+/g, ' ').trim(); /* tira o espaço invisível das células vazias */
  certo(/^(.*MODELO.*?)?\s*Data\s+Cloro \(mg\/L\)/.test(t2) || t2.startsWith('Data Cloro'), t2.slice(0, 120));
  return t2.slice(0, 40);
});

await caso('SE salvo como Word: tblHeader na 1ª linha; o LibreOffice repete o cabeçalho na página 2', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `r${Date.now()}.docx`); await d.saveAs(arq);
  const r = py('import sys,docx;t=docx.Document(sys.argv[1]).tables[1];print("w:tblHeader" in t.rows[0]._tr.xml, "w:tblHeader" in t.rows[1]._tr.xml)', arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const t2 = execFileSync('pdftotext', ['-f', '2', '-l', '2', arq.replace(/\.docx$/, '.pdf'), '-']).toString().replace(/\s+/g, ' ').trim();
  if (process.env.PRINT_LO) execFileSync('pdftoppm', ['-png', '-r', '60', '-f', '2', '-l', '2', arq.replace(/\.docx$/, '.pdf'), process.env.PRINT_LO]);
  certo(r === 'True False' && /^Data Cloro \(mg\/L\)/.test(t2), JSON.stringify({ r, t2: t2.slice(0, 80) }));
});

await caso('desligar Repetir Linhas de Cabeçalho: a folha 2 não repete mais', async () => {
  await p.locator('.dc-texto > table.dc-tab-ed').nth(1).locator('td').nth(0).click(); await cmd('tabelaDoc.repetirCabecalho'); await espera(600);
  certo(!(await p.$('.dc-texto tr.dc-cab-rep')), 'continuou repetindo');
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: Altura e Repetir Cabeçalho não mudam nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto', (t) => t.innerHTML.length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(0).click({ timeout: 3000 });
    await q.click('.tab:has-text("Layout da Tabela")', { timeout: 2000 });
    await q.click('.ribbon [data-cmd="tabelaDoc.repetirCabecalho"]', { timeout: 2000 }).catch(() => {});
    const c = q.locator('[data-num-campo="alturaLinhaDoc"]'); await c.fill('3', { timeout: 2000 }); await c.press('Enter');
  } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: os campos Altura e Largura e os botões de distribuir aparecem na aba, com 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Layout da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const r = await q.evaluate(() => ({ campos: document.querySelectorAll('[data-num-campo="alturaLinhaDoc"], [data-num-campo="larguraColDoc"]').length, bts: [...document.querySelectorAll('.ribbon [data-cmd^="tabelaDoc.distribuir"], .ribbon [data-cmd="tabelaDoc.repetirCabecalho"]')].map((b) => Math.round(b.getBoundingClientRect().height)) }));
  await c.close();
  certo(r.campos === 2 && r.bts.length === 3 && r.bts.every((h) => h >= 44), JSON.stringify(r));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências do Tamanho da Célula e cabeçalho passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
