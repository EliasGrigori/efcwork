/* Vértice Docs v0.6.120 (0.7.1e): Layout da Tabela › Dados (Classificar, Converter em Texto) e Inserir › Tabela › Converter Texto em Tabela,
   como no Word (W141, W394, W396). Falha na v0.6.119 (não havia). Confere a tela, o Desfazer, o Word salvo e o LibreOffice.
   Dados inventados. Uso: node scripts/testar-tamanho-tabela-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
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
const pasta = mkdtempSync(join(tmpdir(), 'dados-tab-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };


const TAB = ['Fornecedor', 'Cloro', 'Beta', '0,6', 'alfa', '10', 'Gama', '2,5', 'Delta', ''];
async function abrirNovo() {
  await p.goto(BASE + '#/docx');
  await p.click('[data-novo=docx]');
  await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  await p.keyboard.type('Fornecedores'); await p.keyboard.press('Enter'); await espera(300);
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="2x5"]'); await espera(400);
  for (const [i, t] of TAB.entries()) { if (t) await p.keyboard.type(t); if (i < TAB.length - 1) await p.keyboard.press('Tab'); }
  await espera(400);
}
const linhas = () => p.$$eval('.dc-texto table.dc-tab-ed > tbody > tr:not(.dc-vao):not(.dc-cab-rep)', (trs) => trs.map((tr) => [...tr.children].map((td) => td.textContent.replace(/​/g, '')).join('|')));
const classificar = async (ajustes) => {
  await naCelula(0); await cmd('tabelaDoc.classificar'); await p.waitForSelector('[data-janela-classificar]');
  if (ajustes) await ajustes();
  await p.click('[data-janela-ok]'); await espera(400);
};
const docx = async (nome) => { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const arq = join(pasta, `${nome}${Date.now()}.docx`); await d.saveAs(arq); return arq; };
await abrirNovo();

await caso('Classificar: a janela mostra os nomes do cabeçalho, acha que tem cabeçalho e que Cloro é número', async () => {
  await naCelula(0); await cmd('tabelaDoc.classificar'); await p.waitForSelector('[data-janela-classificar]');
  const r = await p.evaluate(() => ({ cols: [...document.querySelectorAll('[data-campo="col1"] option')].map((o) => o.textContent), cab: document.querySelector('[data-campo="cab-1"]').getAttribute('aria-checked') }));
  await p.selectOption('[data-campo="col1"]', '1'); const tipo = await p.$eval('[data-campo="tipo1"]', (s) => s.value);
  await p.click('[data-janela-ok]').catch(() => {}); await espera(300); await p.keyboard.press('Control+z'); await espera(300);
  certo(r.cols.join(',') === 'Fornecedor,Cloro' && r.cab === 'true' && tipo === 'numero', JSON.stringify({ ...r, tipo }));
});

await caso('Classificar por Cloro (número), decrescente: 10, 2,5, 0,6 e o vazio no fim; o cabeçalho fica em cima', async () => {
  await classificar(async () => { await p.selectOption('[data-campo="col1"]', '1'); await p.click('[data-campo="ordem1-d"]'); });
  const l = await linhas();
  certo(l.join(' / ') === 'Fornecedor|Cloro / alfa|10 / Gama|2,5 / Beta|0,6 / Delta|', l.join(' / '));
});

await caso('Ctrl+Z volta a ordem de antes; Ctrl+Y classifica de novo', async () => {
  await p.click('.dc-texto table.dc-tab-ed td'); await p.keyboard.press('Control+z'); await espera(400);
  const a = await linhas(); await p.keyboard.press('Control+y'); await espera(400); const b = await linhas();
  certo(a[1] === 'Beta|0,6' && a[4] === 'Delta|' && b[1] === 'alfa|10', JSON.stringify({ a, b }));
});

await caso('Classificar por Fornecedor (texto), crescente: alfa, Beta, Delta, Gama (sem ligar para maiúscula)', async () => {
  await classificar(async () => { await p.selectOption('[data-campo="col1"]', '0'); });
  const l = await linhas();
  certo(l.slice(1).map((x) => x.split('|')[0]).join(',') === 'alfa,Beta,Delta,Gama', l.join(' / '));
});

await caso('SE salvo como Word: as linhas na ordem nova; o LibreOffice mostra igual', async () => {
  const arq = await docx('c');
  const r = py('import sys,docx;t=docx.Document(sys.argv[1]).tables[0];print(",".join(r.cells[0].text for r in t.rows))', arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const t = execFileSync('pdftotext', ['-layout', arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  const ordem = ['alfa', 'Beta', 'Delta', 'Gama'].map((x) => t.indexOf(x));
  certo(r === 'Fornecedor,alfa,Beta,Delta,Gama' && ordem.every((x, k) => x > 0 && (k === 0 || x > ordem[k - 1])), JSON.stringify({ r, ordem }));
});

await caso('SE há células mescladas na vertical: Classificar avisa e não muda nada', async () => {
  const antes = await linhas();
  await celula(2).click(); await p.keyboard.down('Shift'); await celula(4).click(); await p.keyboard.up('Shift'); await cmd('tabelaDoc.mesclar'); await espera(300);
  await classificar();
  const aviso = await p.locator('text=mescladas na vertical').count(), depois = await linhas();
  await p.click('.dc-texto table.dc-tab-ed td'); await p.keyboard.press('Control+z'); await espera(400);
  certo(aviso > 0 && depois.length === antes.length, JSON.stringify({ aviso, depois }));
});

await caso('Converter em Texto (tabulações): a tabela vira parágrafos, um por linha; Ctrl+Z volta a tabela', async () => {
  await naCelula(0); await cmd('tabelaDoc.converterTexto'); await p.waitForSelector('[data-janela-converter]');
  const padrao = await p.$eval('[data-sep="tab"]', (x) => x.getAttribute('aria-checked') === 'true');
  await p.click('[data-janela-ok]'); await espera(400);
  const r = await p.evaluate(() => ({ tabela: !!document.querySelector('.dc-texto table.dc-tab-ed'), pars: [...document.querySelectorAll('.dc-texto > p')].map((x) => x.textContent.replace(/​/g, '')).slice(0, 6) }));
  await p.keyboard.press('Control+z'); await espera(400);
  const volta = !!(await p.$('.dc-texto table.dc-tab-ed'));
  certo(padrao && !r.tabela && r.pars[1] === 'Fornecedor\tCloro' && r.pars[2] === 'alfa\t10' && volta, JSON.stringify({ padrao, r, volta }));
});

await caso('Converter em Texto com ponto e vírgula, e salvo como Word: o texto sai "alfa;10" e sem tabela', async () => {
  await naCelula(0); await cmd('tabelaDoc.converterTexto'); await p.waitForSelector('[data-janela-converter]');
  await p.click('[data-sep="pv"]'); await p.click('[data-janela-ok]'); await espera(400);
  const arq = await docx('t');
  const r = py('import sys,docx;d=docx.Document(sys.argv[1]);print(len(d.tables), "|".join(x.text for x in d.paragraphs[:4]))', arq);
  certo(r === '0 Fornecedores|Fornecedor;Cloro|alfa;10|Beta;0,6', r);
});

await caso('Converter Texto em Tabela (Inserir › Tabela): três parágrafos com ";" viram uma tabela 3 x 3; a janela sugere 3 colunas', async () => {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto');
  for (const l of ['Data;Hora;Cloro', '03/12;08:00;0,5', '04/12;08:10;0,6']) { await p.keyboard.type(l); await p.keyboard.press('Enter'); }
  await espera(300);
  await p.click('.dc-texto > p:nth-of-type(1)'); await p.keyboard.press('Home'); await p.keyboard.down('Shift'); await p.click('.dc-texto > p:nth-of-type(3)'); await p.keyboard.press('End'); await p.keyboard.up('Shift');
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.textoEmTabela"]'); await p.waitForSelector('[data-janela-texto-tabela]');
  const j = await p.evaluate(() => ({ n: document.querySelector('[data-campo="colunas"]').value, linhas: document.querySelector('[data-linhas]').textContent, pv: document.querySelector('[data-sep="pv"]').getAttribute('aria-checked') === 'true' }));
  await p.click('[data-janela-ok]'); await espera(500);
  const l = await linhas();
  certo(j.n === '3' && j.linhas === '3' && j.pv && l.join(' / ') === 'Data|Hora|Cloro / 03/12|08:00|0,5 / 04/12|08:10|0,6', JSON.stringify({ j, l }));
});

await caso('SE salvo como Word: a tabela nova tem as 3 colunas e o texto em cada célula; o LibreOffice abre', async () => {
  const arq = await docx('n');
  const r = py('import sys,docx;t=docx.Document(sys.argv[1]).tables[0];print(len(t.columns), "|".join(c.text for c in t.rows[1].cells))', arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const t = execFileSync('pdftotext', ['-layout', arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  certo(r === '3 03/12|08:00|0,5' && /03\/12\s+08:00\s+0,5/.test(t), JSON.stringify({ r, t: t.slice(0, 120) }));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: Classificar e Converter não mudam nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto', (t) => t.innerHTML.length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(0).click({ timeout: 3000 });
    await q.click('.tab:has-text("Layout da Tabela")', { timeout: 2000 });
    await q.click('.ribbon [data-cmd="tabelaDoc.converterTexto"]', { timeout: 2000 }); await q.click('[data-janela-ok]', { timeout: 2000 });
  } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: Classificar e Converter em Texto na aba com 44 px; na janela Classificar os campos com 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Layout da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const bts = await q.$$eval('.ribbon [data-cmd="tabelaDoc.classificar"], .ribbon [data-cmd="tabelaDoc.converterTexto"]', (xs) => xs.map((b) => Math.round(b.getBoundingClientRect().height)));
  await q.click('.ribbon [data-cmd="tabelaDoc.classificar"]'); await q.waitForSelector('[data-janela-classificar]');
  const campos = await q.$$eval('[data-janela-classificar] select, [data-janela-classificar] .dc-seg .btn', (xs) => xs.map((b) => Math.round(b.getBoundingClientRect().height)));
  const larg = await q.$eval('.janela', (j) => j.getBoundingClientRect().width);
  await c.close();
  certo(bts.length === 2 && bts.every((h) => h >= 44) && campos.length >= 8 && campos.every((h) => h >= 44) && larg <= 390, JSON.stringify({ bts, campos, larg }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências do Classificar e do Converter passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
