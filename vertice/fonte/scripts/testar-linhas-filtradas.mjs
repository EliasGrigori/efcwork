/* Vértice Docs — v0.6.97: com filtro, os números das linhas filtradas ficam azuis (como no Excel); sem filtro, não.
   Uso: node scripts/testar-linhas-filtradas.mjs <endereço>. Amostra inventada (amostra-v0641: tabela filtrada por Mamão). Na v0.6.96 o caso 1 falha. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const AM = new URL('../testes/amostras/amostra-v0641.xlsx', import.meta.url).pathname;
let ok = 0, falhas = 0; const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 } }); await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.on('pageerror', (e) => erros.push(String(e)));
/* quantos pixels azuis há na coluna dos números das linhas (canvas da grade, faixa da esquerda) */
const azuis = () => p.evaluate(() => {
  let n = 0;
  for (const cv of document.querySelectorAll('canvas.pl-cv, .pl-cv canvas')) {
    const g = cv.getContext('2d', { willReadFrequently: true }); if (!g || cv.width < 50) continue;
    const r = cv.getBoundingClientRect(), k = cv.width / r.width, w = Math.round(24 * k); /* só a coluna dos números (cerca de 30 px) */
    const d = g.getImageData(0, Math.round(30 * k), w, Math.min(cv.height - Math.round(30 * k), Math.round(300 * k))).data;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i + 2] > 150 && d[i + 2] - d[i] > 90 && d[i + 2] - d[i + 1] > 40) n++;
  }
  return n;
});
await p.goto(BASE + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
await p.setInputFiles('[data-excel-arquivo]', AM); await p.waitForSelector('[data-excel-abrir]', { timeout: 30000 }); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(900);
await caso('1. tabela filtrada (Mamão): os números das linhas filtradas ficam azuis', async () => { const n = await azuis(); certo(n > 40, n + ' pixels azuis'); });
await p.goto(BASE + '#/'); await p.waitForSelector('.cartao-novo[data-novo="planilha"]'); await p.click('.cartao-novo[data-novo="planilha"]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700);
await caso('2. planilha sem filtro: nenhum número azul', async () => { const n = await azuis(); certo(n < 5, n + ' pixels azuis'); });
await caso('3. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nLinhas filtradas: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
