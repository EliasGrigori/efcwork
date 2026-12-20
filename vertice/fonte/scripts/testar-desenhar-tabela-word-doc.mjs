/* Vértice Docs v0.6.207 (0.8.13a): Desenhar Tabela de verdade, como no Word (W373). Fora de uma tabela, o Lápis desenha a tabela nova
   do tamanho do retângulo; dentro, o traço divide as células por onde passa, no ponto do traço (não só no meio). Inserir › Tabela ›
   Desenhar Tabela. Confere a tela, o Desfazer e o Word salvo. Dados inventados. Uso: node scripts/testar-desenhar-tabela-word-doc.mjs <endereço>.
   Na v0.6.206 falha. */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const pasta = mkdtempSync(join(tmpdir(), 'desenhar-word-'));
const arrastar = async (de, ate) => { await p.mouse.move(de.x, de.y); await p.mouse.down(); await p.mouse.move((de.x + ate.x) / 2, (de.y + ate.y) / 2, { steps: 4 }); await p.mouse.move(ate.x, ate.y, { steps: 4 }); await p.mouse.up(); await espera(500); };
const tds = () => p.$$eval('.dc-texto table.dc-tab-ed td', (xs) => xs.filter((td) => td.style.display !== 'none').map((td) => { const r = td.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, cs: td.colSpan, rs: td.rowSpan }; }));

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(600);
await p.click('.dc-texto'); await p.keyboard.type('Inspeção do talhão 4'); await p.keyboard.press('Enter'); await p.keyboard.press('Enter'); await p.keyboard.type('Assinatura do responsável'); await espera(300);

await caso('Inserir › Tabela tem Desenhar Tabela, que liga o Lápis', async () => {
  await p.click('.tabs .tab:has-text("Inserir")'); await espera(300);
  await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="tabelaDoc.desenhar"]'); await espera(300);
  certo(await p.$eval('.dc-texto', (e) => e.classList.contains('dc-lapis')), 'Lápis ligado');
});
let ret;
await caso('Fora de uma tabela, arrastar desenha uma tabela de uma célula do tamanho do retângulo, onde começou', async () => {
  const par = await p.locator('.dc-texto .dc-p').nth(1).boundingBox();
  const de = { x: par.x + 60, y: par.y + 4 }, ate = { x: par.x + 360, y: par.y + 84 };
  await arrastar(de, ate);
  const c = await tds(); certo(c.length === 1, 'células: ' + c.length);
  ret = c[0]; certo(Math.abs(c[0].w - 300) < 30 && c[0].h >= 70 && Math.abs(c[0].x - de.x) < 20, JSON.stringify(c[0]));
  const ordem = await p.$$eval('.dc-texto > *', (l) => l.map((x) => (x.tagName === 'TABLE' || x.querySelector?.('table') ? 'T' : (x.textContent || '').slice(0, 9))).join('|'));
  certo(/Inspeção.*\|T\|/.test(ordem) || /Inspeção[^|]*\|[^|]*\|?T/.test(ordem), ordem);
  certo(await p.$eval('.dc-texto', (e) => e.classList.contains('dc-lapis')), 'o Lápis continua ligado (como no Word)');
  return `${Math.round(c[0].w)}x${Math.round(c[0].h)} px`;
});
await caso('Traço em pé a 30% da célula divide ali (não no meio): a coluna da esquerda fica com uns 30%', async () => {
  const x = ret.x + ret.w * 0.3; await arrastar({ x, y: ret.y + 4 }, { x: x + 1, y: ret.y + ret.h - 4 });
  const c = await tds(); certo(c.length === 2, 'células: ' + c.length);
  const f = c[0].w / (c[0].w + c[1].w); certo(Math.abs(f - 0.3) < 0.06, 'fração ' + f.toFixed(2));
  return 'esquerda ' + Math.round(f * 100) + '%';
});
await caso('Traço deitado de ponta a ponta divide as duas células numa linha nova (4 células)', async () => {
  const c0 = await tds(), y = c0[0].y + c0[0].h * 0.5, x0 = c0[0].x + 3, x1 = c0[1].x + c0[1].w - 3;
  await arrastar({ x: x0, y }, { x: x1, y: y + 2 });
  const c = await tds(); certo(c.length === 4, 'células: ' + c.length);
  const alt = await p.$eval('.dc-texto table.dc-tab-ed', (t) => t.getBoundingClientRect().height); certo(Math.abs(alt - ret.h) < 14, 'a altura desenhada se divide entre as duas linhas: ' + Math.round(alt));
  return 'altura ' + Math.round(alt) + ' px';
});
await caso('Traço em pé a 70% cruzando as duas linhas divide as duas células da direita no mesmo ponto (6 células, 3 colunas)', async () => {
  const c0 = await tds(), dir = c0[1], x = dir.x + dir.w * 0.6, y0 = c0[1].y + 3, y1 = c0[3].y + c0[3].h - 3;
  await arrastar({ x, y: y0 }, { x: x + 1, y: y1 });
  const c = await tds(); certo(c.length === 6, 'células: ' + c.length);
  const linha1 = c.filter((q) => Math.abs(q.y - c[0].y) < 2), linha2 = c.filter((q) => Math.abs(q.y - c[0].y) >= 2);
  certo(linha1.length === 3 && linha2.length === 3 && Math.abs(linha1[2].x - linha2[2].x) < 2, 'colunas alinhadas');
});
await caso('Um Ctrl+Z desfaz só o último traço', async () => {
  await p.keyboard.press('Escape'); await espera(200); await p.keyboard.press('Control+z'); await espera(400);
  certo((await tds()).length === 4, 'células: ' + (await tds()).length);
});
await caso('Salvo como Word: a grade tem as colunas no ponto dos traços e a altura desenhada', async () => {
  await p.click('.tabs .tab:has-text("Arquivo")').catch(() => {}); await espera(300);
  const [d] = await Promise.all([p.waitForEvent('download'), p.evaluate(() => document.querySelector('[data-cmd="arquivo.exportarWord"]').click())]);
  const arq = join(pasta, 'd.docx'); await d.saveAs(arq);
  const r = execFileSync('python3', ['-c', `import sys,zipfile,re
x=zipfile.ZipFile(sys.argv[1]).read('word/document.xml').decode()
t=re.search(r'<w:tbl>.*?</w:tbl>',x,re.S).group(0)
g=[int(v) for v in re.findall(r'<w:gridCol w:w="(\\d+)"',t)]
print(len(g), round(g[0]/sum(g),2), len(re.findall(r'<w:tr[ >]',t)), 'trHeight' in t)`, arq], { encoding: 'utf8' }).trim();
  const [n, f, linhas, alt] = r.split(' ');
  certo(n === '2' && Math.abs(Number(f) - 0.3) < 0.06 && linhas === '2' && alt === 'True', r);
  return r;
});
await caso('Correspondências: a setinha do Inserir Campo de Mesclagem fica ao lado do nome (abre a lista dos campos) e a faixa tem 110 px', async () => {
  await p.click('.tabs .tab:has-text("Correspondências")'); await espera(400);
  const [b, s2] = await p.evaluate(() => { const d = document.querySelector('.ribbon .rb-duplo.grande'); return [d.querySelector('.rbb').getBoundingClientRect(), d.querySelector('.rb-so-seta').getBoundingClientRect()].map((r) => ({ x: r.left, y: r.top, w: r.width, h: r.height })); });
  certo(s2.x >= b.x + b.w - 2 && s2.h >= 28, 'setinha ao lado: ' + JSON.stringify([b, s2]));
  const alt = Math.round(await p.locator('.ribbon').evaluate((x) => x.getBoundingClientRect().height)); certo(alt === 110, 'faixa ' + alt);
  certo(await p.getAttribute('.ribbon .rb-duplo.grande .rb-so-seta', 'aria-haspopup') === 'menu', 'a setinha abre a lista dos campos');
});
await caso('sem erro na página', async () => { certo(erros.length === 0, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
