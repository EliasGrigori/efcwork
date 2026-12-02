/* Vértice Docs — v0.6.90: no celular, arrastar o dedo em cima da lista rola a página (Início, Planilhas, Lixeira).
   Uso: node scripts/testar-rolar-lista.mjs <endereço>. Dados inventados (semente). Na v0.6.89 os casos falham. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
for (const [rota, nome] of [['#/', 'Início'], ['#/planilha', 'Planilhas'], ['#/lixeira', 'Lixeira']]) {
  await caso(`celular 390 px, ${nome}: o dedo sobre a lista rola a página`, async () => {
    const { ctx, page } = await abrirSemeado(nav, BASE, { w: 390, h: 640, tema: 'escuro', toque: true });
    await page.goto(BASE + rota); await page.waitForSelector('.tb-arq tbody tr'); await espera(500);
    const cdp = await ctx.newCDPSession(page);
    const rol = () => page.evaluate(() => (document.querySelector('.pagina') || {}).scrollTop || 0);
    const pode = await page.evaluate(() => { const p = document.querySelector('.pagina'); return p.scrollHeight - p.clientHeight; });
    if (pode < 40) { await ctx.close(); return; } /* a página cabe na tela: nada para rolar */
    const r = await page.locator('.tb-arq tbody tr').first().boundingBox();
    const y1 = Math.min(r.y + 20, 600), y2 = y1 - 160, x = 120;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y1 }] });
    for (let i = 1; i <= 12; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y1 + (y2 - y1) * i / 12 }] }); await espera(16); }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await espera(500);
    const depois = await rol(); await ctx.close();
    certo(depois > 30, 'a página não rolou (' + depois + ' px)');
  });
}
await caso('PC 1366: a tabela continua rolando por dentro (tela parada)', async () => {
  const { ctx, page } = await abrirSemeado(nav, BASE, { w: 1366, h: 600, tema: 'claro' });
  await page.goto(BASE + '#/planilha'); await page.waitForSelector('.tb-arq tbody tr'); await espera(500);
  const s = await page.evaluate(() => { const w = document.querySelector('.efl-tabela-rola'); const c = getComputedStyle(w); return c.overflowY + '/' + c.overscrollBehaviorY; });
  await ctx.close(); certo(s === 'auto/contain', s);
});
await nav.close();
console.log(`\nRolar a lista no celular: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
