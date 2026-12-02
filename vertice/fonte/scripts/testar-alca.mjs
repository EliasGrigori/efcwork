/* Vértice Docs — v0.6.98: dentro do Cwork (classe em-cwork), a alça do menu escondido é só uma faixa de 6 px na borda
   e não cobre os números das linhas da planilha. Uso: node scripts/testar-alca.mjs <endereço>. Na v0.6.97 os casos 1 e 2 falham. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0; const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 }, reducedMotion: 'reduce' }); const p = await ctx.newPage(); p.on('pageerror', (e) => erros.push(String(e)));
await p.goto(BASE + '#/'); await p.waitForSelector('.cartao-novo[data-novo="planilha"]'); await p.click('.cartao-novo[data-novo="planilha"]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(600);
const alca = p.locator('[data-menu-alca]');
if (!(await alca.count())) { const b = p.locator('[data-menu-esconder], .rail [aria-label*="Esconder"]'); if (await b.count()) await b.first().click(); await p.waitForTimeout(400); }
await p.evaluate(() => document.documentElement.classList.add('em-cwork')); await p.mouse.move(700, 400); await p.waitForTimeout(300);
await caso('1. dentro do Cwork a alça tem até 6 px de largura e sem sombra', async () => {
  certo(await alca.count() === 1, 'sem alça (menu fixo?)'); const r = await alca.evaluate((e) => ({ w: e.getBoundingClientRect().width, s: getComputedStyle(e).boxShadow }));
  certo(r.w <= 6.5 && r.s === 'none', JSON.stringify(r));
});
await caso('2. a 8 px da borda, na altura da alça, quem recebe o toque é a grade (números das linhas), e não a alça', async () => {
  const b = await alca.boundingBox(); const el = await p.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return e ? (e.closest('[data-menu-alca]') ? 'alça' : e.className.toString().slice(0, 30)) : '-'; }, [8, b.y + b.height / 2]);
  certo(el !== 'alça', 'a alça ainda cobre: ' + el);
});
await caso('3. chegando o mouse, a alça sai e abre o menu ao tocar', async () => {
  const b = await alca.boundingBox(); await p.mouse.move(2, b.y + b.height / 2); await p.waitForTimeout(300);
  const w = (await alca.boundingBox()).width; certo(w >= 20, 'não saiu: ' + w); await alca.click(); await p.waitForTimeout(400);
  certo(await p.locator('.rail, .gaveta').first().isVisible(), 'o menu não abriu');
});
await caso('4. fora do Cwork a alça fica como antes (7 px)', async () => {
  await p.evaluate(() => document.documentElement.classList.remove('em-cwork')); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  if (await alca.count()) { await p.mouse.move(700, 400); await p.waitForTimeout(300); const w = (await alca.boundingBox()).width; certo(w >= 6.9 && w <= 7.5, 'largura ' + w); }
});
await caso('5. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nAlça do menu: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
