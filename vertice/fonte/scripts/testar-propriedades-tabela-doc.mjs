/* Vértice Docs v0.6.122 (0.7.1f, fecha a v0.7.1): Propriedades da Tabela (Tabela, Linha, Coluna, Célula, Texto Alt) e Excluir Células
   com deslocar, como no Word (W369, W375). Falha na v0.6.121 (não havia). Confere a tela, o Desfazer, o Word salvo e o LibreOffice.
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
const pasta = mkdtempSync(join(tmpdir(), 'prop-tab-'));
const py = (codigo, arq) => execFileSync('python3', ['-c', codigo, arq], { encoding: 'utf8' }).trim();
/** a tabela da tela: linhas de células visíveis; "texto(colspan,rowspan)" quando junta */
const tabela = () => p.$eval('.dc-texto table.dc-tab-ed', (t) => [...t.querySelectorAll(':scope > tbody > tr:not(.dc-vao)')].map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent + (td.colSpan > 1 || td.rowSpan > 1 ? `(${td.colSpan},${td.rowSpan})` : '')).join('|')));
const celula = (k) => p.locator('.dc-texto table.dc-tab-ed td').nth(k);
const naCelula = async (k) => { await celula(k).click(); await p.keyboard.press('End'); await espera(150); };
const cmd = async (id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-cmd="${id}"]`); await espera(300); };
const menu = async (m, id) => { await aba('Layout da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(300); };



async function abrirNovo() {
  await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
  await p.click('.dc-texto'); await p.keyboard.type('Registro'); await p.keyboard.press('Enter'); await espera(300);
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('[data-q="3x3"]'); await espera(400);
  for (const [i, t] of ['A1', 'B1', 'C1', 'A2', 'B2', 'C2', 'A3', 'B3', 'C3'].entries()) { await p.keyboard.type(t); if (i < 8) await p.keyboard.press('Tab'); }
  await espera(400);
}
const linhas = () => p.$$eval('.dc-texto table.dc-tab-ed > tbody > tr:not(.dc-vao):not(.dc-cab-rep)', (trs) => trs.map((tr) => [...tr.children].filter((td) => td.style.display !== 'none').map((td) => td.textContent.replace(/​/g, '')).join('|')));
const props = async (f) => { await naCelula(0); await cmd('tabelaDoc.propriedades'); await p.waitForSelector('[data-janela-propriedades]'); await f(); await p.click('[data-janela-ok]'); await espera(500); };
const docx = async () => { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const arq = join(pasta, `p${Date.now()}.docx`); await d.saveAs(arq); return arq; };
await abrirNovo();

await caso('Propriedades › Tabela: largura 10 cm e Centro: a tabela fica com 10 cm e no meio da folha', async () => {
  await props(async () => { await p.fill('[data-campo="prop-largura"]', '10'); await p.click('[data-campo="jc-centro"]'); });
  const r = await p.evaluate(() => { const t = document.querySelector('.dc-texto table.dc-tab-ed').getBoundingClientRect(), f = document.querySelector('.dc-texto > p').getBoundingClientRect(), k = document.querySelector('.dc-folha').getBoundingClientRect().width / 595.3; return { larg: t.width / k / 28.35, esq: (t.left - f.left) / k, dir: (f.right - t.right) / k }; });
  certo(Math.abs(r.larg - 10) < 0.3 && Math.abs(r.esq - r.dir) < 4, JSON.stringify(r));
  return `${r.larg.toFixed(2)} cm`;
});

await caso('Propriedades › Linha, Célula e Texto Alt num OK só: altura 1,2 cm, sem quebra entre folhas, célula no meio, título', async () => {
  await props(async () => {
    await p.click('[data-campo="aba-linha"]'); await p.fill('[data-campo="prop-altura"]', '1,2'); await p.click('[data-campo="prop-quebra"]');
    await p.click('[data-campo="aba-celula"]'); await p.click('[data-campo="va-c"]');
    await p.click('[data-campo="aba-alt"]'); await p.fill('[data-campo="prop-titulo"]', 'Registro de cloro'); await p.fill('[data-campo="prop-descricao"]', 'Leituras da manhã');
  });
  const r = await p.evaluate(() => { const td = document.querySelector('.dc-texto table.dc-tab-ed td'), k = document.querySelector('.dc-folha').getBoundingClientRect().width / 595.3; return { h: td.closest('tr').getBoundingClientRect().height / k, va: getComputedStyle(td).verticalAlign }; });
  certo(Math.abs(r.h - 34) < 2 && r.va === 'middle', JSON.stringify(r));
});

await caso('Ctrl+Z desfaz o OK inteiro de uma vez (altura, célula e texto alternativo juntos)', async () => {
  await p.click('.dc-texto table.dc-tab-ed td'); await p.keyboard.press('Control+z'); await espera(400);
  const va = await p.$eval('.dc-texto table.dc-tab-ed td', (td) => getComputedStyle(td).verticalAlign);
  await p.keyboard.press('Control+y'); await espera(400);
  const va2 = await p.$eval('.dc-texto table.dc-tab-ed td', (td) => getComputedStyle(td).verticalAlign);
  certo(va === 'top' && va2 === 'middle', JSON.stringify({ va, va2 }));
});

await caso('a janela abre com o que a tabela tem (10 cm, Centro, 1,2 cm, sem quebra, título)', async () => {
  await naCelula(0); await cmd('tabelaDoc.propriedades'); await p.waitForSelector('[data-janela-propriedades]');
  const a = await p.evaluate(() => ({ larg: document.querySelector('[data-campo="prop-largura"]').value, centro: document.querySelector('[data-campo="jc-centro"]').getAttribute('aria-checked') }));
  await p.click('[data-campo="aba-linha"]');
  const b = await p.evaluate(() => ({ alt: document.querySelector('[data-campo="prop-altura"]').value, quebra: document.querySelector('[data-campo="prop-quebra"]').checked }));
  await p.click('[data-campo="aba-alt"]'); const tit = await p.$eval('[data-campo="prop-titulo"]', (x) => x.value);
  await p.keyboard.press('Escape'); await espera(300);
  certo(/^10([,.]0+)?$/.test(a.larg) && a.centro === 'true' && /^1[,.]2/.test(b.alt) && b.quebra === false && tit === 'Registro de cloro', JSON.stringify({ a, b, tit }));
});

await caso('SE salvo como Word: jc center, tblW 10 cm, cantSplit, trHeight, vAlign, tblCaption e tblDescription; o LibreOffice abre', async () => {
  const arq = await docx();
  const r = py(`import sys,docx,re
t=re.sub(r'>\\s+<','><',docx.Document(sys.argv[1]).tables[0]._tbl.xml)
print(int('<w:jc w:val="center"/>' in t), int('w:tblW w:w="5670" w:type="dxa"' in t), int('<w:cantSplit/>' in t), int('w:trHeight w:val="680"' in t), int('<w:vAlign w:val="center"/>' in t), int('w:tblCaption w:val="Registro de cloro"' in t), int('Leituras da manh' in t))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  certo(r === '1 1 1 1 1 1 1' && /A1/.test(txt), r);
});

await caso('Excluir Células › Deslocar células para a esquerda: B2 e C2 andam, a do fim fica vazia; Ctrl+Z volta', async () => {
  await naCelula(3); await aba('Layout da Tabela'); await p.click('.ribbon [data-menu-faixa="excluirTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.excluir|celulas"]');
  await p.waitForSelector('[data-janela-excluir-cel]');
  const padrao = await p.$eval('[data-excluir="esquerda"]', (b) => b.getAttribute('aria-checked'));
  await p.click('[data-janela-ok]'); await espera(400);
  const l = await linhas();
  await p.click('.dc-texto table.dc-tab-ed td'); await p.keyboard.press('Control+z'); await espera(400);
  const v = await linhas();
  certo(padrao === 'true' && l[1] === 'B2|C2|' && v[1] === 'A2|B2|C2', JSON.stringify({ padrao, l, v }));
});

await caso('Excluir Células › Deslocar células para cima (B1 e B2 escolhidas): B3 sobe e as de baixo ficam vazias', async () => {
  await celula(1).click(); await p.keyboard.down('Shift'); await celula(4).click(); await p.keyboard.up('Shift');
  await aba('Layout da Tabela'); await p.click('.ribbon [data-menu-faixa="excluirTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.excluir|celulas"]');
  await p.waitForSelector('[data-janela-excluir-cel]'); await p.click('[data-excluir="cima"]'); await p.click('[data-janela-ok]'); await espera(400);
  const l = await linhas();
  certo(l.join(' / ') === 'A1|B3|C1 / A2||C2 / A3||C3', l.join(' / '));
});

await caso('Excluir Células › Excluir linha inteira: a linha do cursor sai', async () => {
  await naCelula(3); await aba('Layout da Tabela'); await p.click('.ribbon [data-menu-faixa="excluirTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.excluir|celulas"]');
  await p.waitForSelector('[data-janela-excluir-cel]'); await p.click('[data-excluir="linhas"]'); await p.click('[data-janela-ok]'); await espera(400);
  const l = await linhas();
  certo(l.length === 2 && l[0].startsWith('A1') && l[1].startsWith('A3'), l.join(' / '));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: Propriedades e Excluir Células não mudam nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto', (t) => t.innerHTML.length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(0).click({ timeout: 3000 });
    await q.click('.tab:has-text("Layout da Tabela")', { timeout: 2000 });
    await q.click('.ribbon [data-cmd="tabelaDoc.propriedades"]', { timeout: 2000 }); await q.fill('[data-campo="prop-largura"]', '5', { timeout: 2000 }); await q.click('[data-janela-ok]', { timeout: 2000 });
  } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: Propriedades na aba com 44 px; na janela, as abas e as opções com 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Layout da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const bt = await q.$eval('.ribbon [data-cmd="tabelaDoc.propriedades"]', (b) => Math.round(b.getBoundingClientRect().height));
  await q.click('.ribbon [data-cmd="tabelaDoc.propriedades"]'); await q.waitForSelector('[data-janela-propriedades]');
  const hs = await q.$$eval('[data-janela-propriedades] .dc-seg .btn, [data-janela-propriedades] input', (xs) => xs.map((b) => Math.round(b.getBoundingClientRect().height)));
  const larg = await q.$eval('.janela', (j) => j.getBoundingClientRect().width);
  await c.close();
  certo(bt >= 44 && hs.length >= 6 && hs.every((h) => h >= 44) && larg <= 390, JSON.stringify({ bt, hs, larg }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências das Propriedades da Tabela e do Excluir Células passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
