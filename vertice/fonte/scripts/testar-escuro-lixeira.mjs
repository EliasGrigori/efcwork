/* Vértice Docs — v0.6.91 (tema escuro: a área de preencher é toda clara, inclusive Kanban, troca de visão e segmentação)
   e v0.6.92 (Lixeira: Restaurar e Apagar para sempre viram ícones no canto direito; o nome ganha espaço).
   Uso: node scripts/testar-escuro-lixeira.mjs <endereço>. Dados inventados (semente e amostra-v0641). Na v0.6.90 os casos 1 a 3 e 5 a 7 falham. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
const AM = new URL('../testes/amostras/amostra-v0641.xlsx', import.meta.url).pathname;
let ok = 0, falhas = 0; const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
/* claridade (0 a 1) do primeiro fundo sem transparência, subindo a partir do elemento */
const claridade = (page, sel) => page.evaluate((s) => {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (t) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = t; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  let el = typeof s === 'string' ? document.querySelector(s) : document.elementFromPoint(s[0], s[1]);
  while (el) { const c = rgba(getComputedStyle(el).backgroundColor); if (c[3] > 0.6) return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; el = el.parentElement; }
  return -1;
}, sel);
const idQuadro = (page) => page.evaluate(async () => { const db = await new Promise((ok) => { const r = indexedDB.open('efcdocs', 1); r.onsuccess = () => ok(r.result); }); const t = await new Promise((ok) => { const r = db.transaction('arquivos').objectStore('arquivos').getAll(); r.onsuccess = () => ok(r.result); }); return (t.find((x) => x.ficha.tipo === 'postits' && !x.ficha.pastaNome && x.ficha.status !== 'lixeira') || {}).id; });

{ const { ctx, page } = await abrirSemeado(nav, BASE, { w: 1366, h: 768, tema: 'escuro' });
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(BASE + '#/arq/' + await idQuadro(page)); await page.waitForSelector('.qd-area'); await espera(600);
  await caso('1. escuro, Quadro: a troca Quadro/Kanban fica clara como a área', async () => { const k = await claridade(page, '.qd-vistas'); certo(k > 0.75, 'claridade ' + k.toFixed(2)); });
  await page.locator('.qd-vistas button:has-text("Kanban")').click(); await espera(600);
  await caso('2. escuro, Kanban: a área e as colunas ficam claras como no Quadro', async () => {
    const b = await page.locator('.kb-col').first().boundingBox(); const fundo = await claridade(page, [b.x + b.width + 40, b.y + 200]); const col = await claridade(page, '.kb-col');
    certo(fundo > 0.75 && col > 0.7, `fundo ${fundo.toFixed(2)}, coluna ${col.toFixed(2)}`);
  });
  await page.locator('.qd-vistas button:has-text("Quadro")').click(); await espera(300);
  await page.goto(BASE + '#/'); await page.waitForSelector('[data-abrir-excel]'); await page.click('[data-abrir-excel]');
  await page.setInputFiles('[data-excel-arquivo]', AM); await page.waitForSelector('[data-excel-abrir]', { timeout: 30000 }); await page.click('[data-excel-abrir]'); await page.waitForSelector('.pl-seg'); await espera(800);
  await caso('3. escuro: a segmentação fica clara, da cor da folha', async () => { const k = await claridade(page, '.pl-seg'); certo(k > 0.85, 'claridade ' + k.toFixed(2)); });
  await caso('4. escuro com "Área de trabalho escura": a segmentação continua escura', async () => {
    await page.evaluate(() => document.body.classList.add('area-escura')); await espera(200); const k = await claridade(page, '.pl-seg');
    await page.evaluate(() => document.body.classList.remove('area-escura')); certo(k < 0.35, 'claridade ' + k.toFixed(2));
  });
  await ctx.close(); }

for (const [ap, w, h, toque] of [['PC', 1366, 768, false], ['celular', 390, 844, true]]) {
  const { ctx, page } = await abrirSemeado(nav, BASE, { w, h, tema: 'claro', toque });
  page.on('pageerror', (e) => erros.push(String(e)));
  await page.goto(BASE + '#/lixeira'); await page.waitForSelector('.tb-arq tr.arq'); await espera(500);
  await caso(`${ap === 'PC' ? 5 : 6}. ${ap}, Lixeira: Restaurar e Apagar para sempre são ícones na mesma linha do nome, à direita`, async () => {
    const r = await page.evaluate(() => { const tr = document.querySelector('.tb-arq tr.arq'); const nm = tr.querySelector('td.c-nome').getBoundingClientRect(); const bs = [...tr.querySelectorAll('[data-restaurar],[data-apagar-sempre]')].map((b) => b.getBoundingClientRect()); const tt = tr.getBoundingClientRect();
      return { n: bs.length, mesmaLinha: bs.every((b) => b.top < nm.bottom && b.bottom > nm.top), direita: bs.every((b) => b.left > nm.left + nm.width * 0.5 || b.left > tt.left + tt.width * 0.6), alt: bs.map((b) => Math.round(b.height)), texto: [...tr.querySelectorAll('.c-acoes .btn')].length }; });
    certo(r.n === 2 && r.texto === 0, `ícones ${r.n}, botões de texto ${r.texto}`); certo(r.mesmaLinha && r.direita, JSON.stringify(r));
    if (ap === 'celular') certo(r.alt.every((a) => a >= 44), 'toque ' + r.alt);
  });
  if (ap === 'PC') await caso('7. PC, Lixeira: a coluna de ações ocupa até 140 px (o nome ganha o resto)', async () => { const wd = await page.evaluate(() => Math.round(document.querySelector('.tb-arq td.c-acoes').getBoundingClientRect().width)); certo(wd <= 140, wd + ' px'); });
  await caso(`8. ${ap}, Lixeira: Restaurar devolve o arquivo e Apagar pergunta antes`, async () => {
    const antes = await page.locator('.tb-arq tr.arq').count();
    await page.locator('.tb-arq tr.arq [data-apagar-sempre]').first().click(); await page.waitForSelector('.janela'); const t = await page.locator('.janela').innerText();
    await page.locator('.janela button:has-text("Voltar")').click(); await espera(200);
    certo(/para sempre\?/.test(t), t.slice(0, 80)); certo((await page.locator('.tb-arq tr.arq').count()) === antes, 'apagou sem confirmar');
    await page.locator('.tb-arq tr.arq [data-restaurar]').first().click(); await espera(500);
    certo((await page.locator('.tb-arq tr.arq').count()) === antes - 1, 'não restaurou');
  });
  await ctx.close();
}
await caso('9. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nTema escuro e Lixeira: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
