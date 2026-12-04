/* Vértice Docs v0.6.123 (0.7.1g): Design da Tabela › Bordas com a caneta (Estilo, Espessura, Cor) e o Pincel de Bordas; Layout da Tabela ›
   Exibir Linhas de Grade, como no Word (W364, W369). Falha na v0.6.122 (não havia). Confere a tela, o Desfazer, o Word salvo e o LibreOffice.
   Dados inventados. Uso: node scripts/testar-pincel-doc.mjs <endereço> */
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
const pasta = mkdtempSync(join(tmpdir(), 'pincel-tab-'));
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
const design = async (m, sel) => { await aba('Design da Tabela'); await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(sel); await espera(300); };
const borda = (k, lado) => celula(k).evaluate((td, l) => { const s = getComputedStyle(td); return { est: s[`border${l}Style`], larg: Math.round(parseFloat(s[`border${l}Width`]) * 10) / 10, cor: s[`border${l}Color`] }; }, lado);
await abrirNovo();

await caso('Caneta: Tracejada, 1 ½ pt, Vermelho-escuro; Bordas › Todas usa a caneta nas células escolhidas', async () => {
  await naCelula(0);
  await design('estiloCanetaDoc', '.rb-lista [data-cmd="tabelaDoc.estiloCaneta|dashed"]');
  await design('espessuraDoc', '.rb-lista [data-cmd="tabelaDoc.espessura|12"]');
  await design('corCanetaDoc', '[data-paleta-sombra] [data-cor-sombra="C00000"]');
  await celula(0).click(); await p.keyboard.down('Shift'); await celula(4).click(); await p.keyboard.up('Shift');
  await design('bordasTabDoc', '.rb-lista [data-cmd="tabelaDoc.bordas|todas"]');
  const b = await borda(4, 'Top'), fora = await borda(8, 'Top');
  certo(b.est === 'dashed' && b.larg >= 1.8 && /192, 0, 0/.test(b.cor) && fora.est !== 'dashed', JSON.stringify({ b, fora }));
});

await caso('os menus mostram a caneta escolhida (Tracejada e 1 ½ pt marcados)', async () => {
  await naCelula(0); await aba('Design da Tabela'); await p.click('.ribbon [data-menu-faixa="estiloCanetaDoc"]'); await espera(200);
  const e = await p.$eval('.rb-lista [data-cmd="tabelaDoc.estiloCaneta|dashed"]', (b) => b.getAttribute('aria-checked'));
  await p.keyboard.press('Escape'); await p.click('.ribbon [data-menu-faixa="espessuraDoc"]'); await espera(200);
  const s = await p.$eval('.rb-lista [data-cmd="tabelaDoc.espessura|12"]', (b) => b.getAttribute('aria-checked'));
  await p.keyboard.press('Escape'); await espera(200);
  certo(e === 'true' && s === 'true', JSON.stringify({ e, s }));
});

await caso('Pincel de Bordas: clicar perto da borda de baixo de C3 pinta só esse lado; Esc solta o pincel', async () => {
  await naCelula(0); await aba('Design da Tabela'); await p.click('.ribbon [data-cmd="tabelaDoc.pincel"]'); await espera(200);
  const lig = await p.$eval('.ribbon [data-cmd="tabelaDoc.pincel"]', (b) => b.getAttribute('aria-pressed'));
  const r = await celula(8).boundingBox();
  await p.mouse.click(r.x + r.width / 2, r.y + r.height - 2); await espera(400);
  const baixo = await borda(8, 'Bottom'), cima = await borda(8, 'Top');
  await p.keyboard.press('Escape'); await espera(200);
  if (!(await p.$('.ribbon [data-cmd="tabelaDoc.pincel"]'))) await aba('Design da Tabela');
  const solto = await p.$eval('.ribbon [data-cmd="tabelaDoc.pincel"]', (b) => b.getAttribute('aria-pressed'));
  certo(lig === 'true' && baixo.est === 'dashed' && cima.est !== 'dashed' && solto !== 'true', JSON.stringify({ lig, baixo, cima, solto }));
});

await caso('o traço do pincel é um passo no Desfazer', async () => {
  await p.click('.dc-texto table.dc-tab-ed td'); await p.keyboard.press('Control+z'); await espera(400);
  const b = await borda(8, 'Bottom');
  await p.keyboard.press('Control+y'); await espera(400);
  const b2 = await borda(8, 'Bottom');
  certo(b.est !== 'dashed' && b2.est === 'dashed', JSON.stringify({ b, b2 }));
});

await caso('Exibir Linhas de Grade: tracejado claro só onde a célula não tem borda (B1 sem bordas sim; C3 com borda não); desligar tira', async () => {
  /* uma célula sem borda em cima (C3 tem a borda de baixo do pincel e as de dentro da tabela) e a C1 com todas: a grade só onde não há borda */
  await naCelula(1); await aba('Design da Tabela'); await p.click('.ribbon [data-menu-faixa="bordasTabDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.bordas|nenhuma"]'); await espera(300);
  await naCelula(0); await cmd('tabelaDoc.linhasGrade');
  const semBorda = await celula(1).evaluate((td) => getComputedStyle(td, '::before').borderTopStyle + ':' + getComputedStyle(td, '::before').borderTopWidth);
  const a = await celula(8).evaluate((td) => getComputedStyle(td, '::before').borderTopStyle + ':' + getComputedStyle(td, '::before').borderTopWidth), lig = await p.$eval('.ribbon [data-cmd="tabelaDoc.linhasGrade"]', (b) => b.getAttribute('aria-pressed'));
  await cmd('tabelaDoc.linhasGrade');
  const d = await celula(8).evaluate((td) => getComputedStyle(td, '::before').borderTopStyle + ':' + getComputedStyle(td, '::before').borderTopWidth);
  await cmd('tabelaDoc.linhasGrade');
  certo(semBorda === 'dashed:1px' && a !== 'dashed:1px' && lig === 'true' && d !== 'dashed:1px', JSON.stringify({ a, semBorda, lig, d }));
});

await caso('Imprimir: as linhas de grade não saem (só as bordas de verdade)', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const r = await p.evaluate(() => { const t = document.querySelector('.dc-imprimir table'); return t ? [...t.querySelectorAll('td')].some((td) => getComputedStyle(td, '::before').borderTopStyle === 'dashed') : null; });
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  certo(r === false, String(r));
});

await caso('SE salvo como Word: tcBorders tracejado de 1 ½ pt vermelho-escuro; o LibreOffice abre', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `b${Date.now()}.docx`); await d.saveAs(arq);
  const r = py(`import sys,docx,re
t=re.sub(r'>\\s+<','><',docx.Document(sys.argv[1]).tables[0]._tbl.xml)
print(len(re.findall(r'w:val="dashed" w:sz="12" w:space="0" w:color="C00000"',t)))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  certo(Number(r) >= 9 && /B2/.test(txt), r);
  return r + ' lados';
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: o Pincel não muda nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto', (t) => t.innerHTML.length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(0).click({ timeout: 3000 });
    await q.click('.tab:has-text("Design da Tabela")', { timeout: 2000 });
    await q.click('.ribbon [data-cmd="tabelaDoc.pincel"]', { timeout: 2000 });
    const r = await q.locator('.dc-texto table.dc-tab-ed td').nth(4).boundingBox(); await q.mouse.click(r.x + 3, r.y + r.height / 2);
  } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: Estilo, Espessura, Cor, Bordas e Pincel na aba Design com 44 px; Exibir Linhas de Grade na Layout', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Design da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Design da Tabela")'); await q.waitForTimeout(300);
  const a = await q.$$eval('.ribbon [data-menu-faixa="estiloCanetaDoc"], .ribbon [data-menu-faixa="espessuraDoc"], .ribbon [data-menu-faixa="corCanetaDoc"], .ribbon [data-menu-faixa="bordasTabDoc"], .ribbon [data-cmd="tabelaDoc.pincel"]', (xs) => xs.map((b) => Math.round(b.getBoundingClientRect().height)));
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const g = await q.$$eval('.ribbon [data-cmd="tabelaDoc.linhasGrade"]', (xs) => xs.map((b) => Math.round(b.getBoundingClientRect().height)));
  await c.close();
  certo(a.length === 5 && a.every((h) => h >= 44) && g.length === 1 && g[0] >= 44, JSON.stringify({ a, g }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} de ${ok + falhas} conferências do Pincel de Bordas, da caneta e das linhas de grade passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
