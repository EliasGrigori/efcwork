/* Vértice Docs v0.6.125 (0.7.1i): Layout da Tabela › Desenhar Tabela (o Lápis divide a célula com um traço) e Borracha (clicar na borda
   entre duas células junta as duas), como no Word na forma simples (W373, W374). Falha na v0.6.124 (não havia). Confere a tela, o Desfazer,
   o Word salvo e o LibreOffice. Dados inventados. Uso: node scripts/testar-desenhar-tabela-doc.mjs <endereço> */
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
const pasta = mkdtempSync(join(tmpdir(), 'desenhar-tab-'));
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
const nCel = () => p.$$eval('.dc-texto table.dc-tab-ed td', (xs) => xs.filter((td) => td.style.display !== 'none').length);
const caixa = async (txt) => { const l = p.locator('.dc-texto table.dc-tab-ed td', { hasText: txt }).first(); return l.boundingBox(); };
const arrastar = async (de, ate) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move((de.x + ate.x) / 2, (de.y + ate.y) / 2, { steps: 3 }); await p.mouse.move(ate.x, ate.y, { steps: 3 }); await p.mouse.up(); await espera(400); };
const ligado = (id) => p.$eval(`.ribbon [data-cmd="${id}"]`, (b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on'));
await abrirNovo();

await caso('Layout da Tabela tem o grupo Desenhar (Desenhar Tabela e Borracha); em 1366 px nada vai para o "Mais"', async () => {
  await naCelula(4); await aba('Layout da Tabela');
  const r = await p.evaluate(() => ({ des: !!document.querySelector('.ribbon [data-cmd="tabelaDoc.desenhar"]'), bor: !!document.querySelector('.ribbon [data-cmd="tabelaDoc.borracha"]'), mais: !!document.querySelector('.rb-mais-area'), dados: !!document.querySelector('.ribbon [data-cmd="tabelaDoc.repetirCabecalho"]') }));
  certo(r.des && r.bor && !r.mais && r.dados, JSON.stringify(r));
});

await caso('QUANDO o Lápis arrasta um traço deitado dentro de B2, O APP DEVE dividir B2 em duas linhas (1 célula a mais)', async () => {
  await cmd('tabelaDoc.desenhar');
  const lig = await ligado('tabelaDoc.desenhar'), antes = await nCel(), b = await caixa('B2');
  await arrastar({ x: b.x + 4, y: b.y + b.height / 2 }, { x: b.x + b.width - 4, y: b.y + b.height / 2 + 1 });
  const depois = await nCel(), t = await tabela();
  certo(lig && depois === antes + 1 && t.length === 4, JSON.stringify({ lig, antes, depois, t }));
  return t.join(' / ');
});

await caso('um Ctrl+Z desfaz a divisão (um passo só)', async () => {
  await p.keyboard.press('Control+z'); await espera(400);
  const n = await nCel(), t = await tabela();
  certo(n === 9 && t.length === 3, JSON.stringify({ n, t }));
});

await caso('traço em pé dentro de B2 divide em duas colunas; clique sem arrastar não muda nada', async () => {
  const b = await caixa('B2');
  await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await espera(300);
  const n0 = await nCel();
  await arrastar({ x: b.x + b.width / 2, y: b.y + 2 }, { x: b.x + b.width / 2 + 1, y: b.y + b.height - 2 });
  const n1 = await nCel(), t = await tabela();
  certo(n0 === 9 && n1 === 10 && /B2\|/.test(t[1]), JSON.stringify({ n0, n1, t }));
  await p.keyboard.press('Control+z'); await espera(300);
});

await caso('Borracha liga e desliga o Lápis (só uma ferramenta por vez); clicar na borda entre A1 e B1 junta as duas', async () => {
  await cmd('tabelaDoc.borracha');
  const lap = await ligado('tabelaDoc.desenhar'), bor = await ligado('tabelaDoc.borracha');
  const a = await caixa('A1');
  await p.mouse.click(a.x + a.width - 2, a.y + a.height / 2); await espera(400);
  const t = await tabela();
  certo(!lap && bor && /^A1.*B1\(2,1\)\|C1$|^A1B1\(2,1\)\|C1$/.test(t[0]), JSON.stringify({ lap, bor, t0: t[0] }));
  return t[0];
});

await caso('Borracha na borda de fora: avisa e não muda nada; Esc solta a Borracha', async () => {
  const n0 = await nCel(), c = await caixa('C2');
  await p.mouse.click(c.x + c.width - 2, c.y + c.height / 2); await espera(400);
  const n1 = await nCel(), aviso = await p.$eval('body', (b) => b.innerText.includes('borda de fora'));
  await p.keyboard.press('Escape'); await espera(200);
  const bor = await ligado('tabelaDoc.borracha');
  certo(n0 === n1 && aviso && !bor, JSON.stringify({ n0, n1, aviso, bor }));
});

await caso('SE salvo como Word: a célula junta (gridSpan) e a dividida (vMerge) vão certas; o LibreOffice abre', async () => {
  await cmd('tabelaDoc.desenhar');
  const b = await caixa('B3');
  await arrastar({ x: b.x + 4, y: b.y + b.height / 2 }, { x: b.x + b.width - 4, y: b.y + b.height / 2 });
  await p.keyboard.press('Escape');
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `d${Date.now()}.docx`); await d.saveAs(arq);
  const r = py(`import sys,docx,re
t=re.sub(r'>\\s+<','><',docx.Document(sys.argv[1]).tables[0]._tbl.xml)
print(len(re.findall(r'<w:gridSpan w:val="2"/>',t)), len(re.findall(r'<w:vMerge',t))>0, len(re.findall(r'<w:tr[ >]',t)))`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const txt = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  certo(/^[1-9]\d* True 4$/.test(r) && /C3/.test(txt) && /A1/.test(txt), r);
  return r;
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: Lápis e Borracha não mudam nada', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const ver = () => q.$eval('.dc-texto', (t) => t.innerHTML.length);
  const antes = await ver();
  try {
    await q.locator('.dc-texto table.dc-tab-ed td').nth(0).click({ timeout: 3000 });
    await q.click('.tab:has-text("Layout da Tabela")', { timeout: 2000 });
    await q.click('.ribbon [data-cmd="tabelaDoc.borracha"]', { timeout: 2000 });
    const r = await q.locator('.dc-texto table.dc-tab-ed td').nth(0).boundingBox(); await q.mouse.click(r.x + r.width - 2, r.y + r.height / 2);
  } catch { /* barrado antes */ }
  await q.waitForTimeout(500);
  const depois = await ver();
  await q.close();
  certo(depois === antes, `mudou só para ler: ${antes} → ${depois}`);
});

await caso('celular 390 px: Desenhar e Borracha com 44 px; o traço com o dedo divide a célula', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Layout da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const h = await q.$$eval('.ribbon [data-cmd="tabelaDoc.desenhar"], .ribbon [data-cmd="tabelaDoc.borracha"]', (xs) => xs.map((b) => Math.round(b.getBoundingClientRect().height)));
  await q.click('.ribbon [data-cmd="tabelaDoc.desenhar"]'); await q.waitForTimeout(200);
  const n0 = await q.$$eval('.dc-texto table.dc-tab-ed td', (xs) => xs.length);
  await q.evaluate(() => { /* o dedo: pointerdown, pointermove e pointerup do tipo touch */
    const td = document.querySelectorAll('.dc-texto table.dc-tab-ed td')[0], r = td.getBoundingClientRect(), y = r.top + r.height / 2;
    const ev = (tipo, x, alvo) => alvo.dispatchEvent(new PointerEvent(tipo, { bubbles: true, cancelable: true, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y }));
    ev('pointerdown', r.left + 3, td); ev('pointermove', r.left + r.width / 2, window); ev('pointerup', r.right - 3, window);
  });
  await q.waitForTimeout(500);
  const n1 = await q.$$eval('.dc-texto table.dc-tab-ed td', (xs) => xs.filter((td) => td.style.display !== 'none').length);
  await c.close();
  certo(h.length === 2 && h.every((x) => x >= 44) && n1 === n0 + 1, JSON.stringify({ h, n0, n1 }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências do Desenhar Tabela e da Borracha passaram.`);
process.exit(falhas ? 1 : 0);
