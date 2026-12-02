/* Vértice Docs — v0.6.93: o aviso "veio do Excel" fica curto, tem o botão "Ver o que veio", não cobre as abas das folhas
   e sai quando a pessoa começa a trabalhar (achado da varredura CQ de 01/12/2026).
   Uso: node scripts/testar-aviso-excel.mjs <endereço>. Amostra inventada (amostra-v0641). Na v0.6.92 os casos 1 a 4 falham. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
const AM = new URL('../testes/amostras/amostra-v0641.xlsx', import.meta.url).pathname;
let ok = 0, falhas = 0; const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const abrirXlsx = async (page) => { await page.goto(BASE + '#/'); await page.waitForSelector('[data-abrir-excel]'); await page.click('[data-abrir-excel]'); await page.setInputFiles('[data-excel-arquivo]', AM); await page.waitForSelector('[data-excel-abrir]', { timeout: 30000 }); await page.click('[data-excel-abrir]'); await page.waitForSelector('.pl-cv'); await page.waitForSelector('.toast'); await espera(300); };
/* a caixa do aviso não pode cruzar a faixa das abas das folhas */
const cruza = (page) => page.evaluate(() => { const t = document.querySelector('.toast').getBoundingClientRect(); const a = document.querySelector('.pl-abas, .pl-rodape'); if (!a) return 'sem abas'; const r = a.getBoundingClientRect(); return t.bottom > r.top + 1 && t.top < r.bottom ? `aviso ${Math.round(t.top)}-${Math.round(t.bottom)} × abas ${Math.round(r.top)}-${Math.round(r.bottom)}` : ''; });

for (const [ap, w, h, toque] of [['PC', 1366, 768, false], ['celular', 390, 844, true]]) {
  const { ctx, page } = await abrirSemeado(nav, BASE, { w, h, tema: 'claro', toque });
  page.on('pageerror', (e) => erros.push(String(e)));
  await abrirXlsx(page);
  await caso(`${ap}: o aviso é curto e tem "Ver o que veio"`, async () => {
    const t = await page.locator('.toast').innerText(); certo(t.length <= 60 && /veio do Excel/.test(t), `${t.length} letras: ${t}`);
    certo(await page.locator('.toast button:has-text("Ver o que veio")').count() === 1, 'sem o botão');
  });
  await caso(`${ap}: o aviso não cobre as abas das folhas`, async () => { const c = await cruza(page); certo(!c, c); });
  if (ap === 'PC') {
    await caso('PC: "Ver o que veio" abre o relatório da importação', async () => { await page.locator('.toast button:has-text("Ver o que veio")').click(); await page.waitForSelector('.janela', { timeout: 5000 }); const t = await page.locator('.janela').innerText(); certo(/Excel/.test(t), t.slice(0, 80)); await page.keyboard.press('Escape'); await espera(300); });
    await abrirXlsx(page);
    await caso('PC: depois de uns segundos, clicar na grade tira o aviso', async () => { await espera(2700); const b = await page.locator('.pl-cv').boundingBox(); await page.mouse.click(b.x + 400, b.y + 200); await espera(300); certo(await page.locator('.toast').count() === 0, 'o aviso ficou'); });
  }
  await ctx.close();
}
await caso('console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nAviso do Excel: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
