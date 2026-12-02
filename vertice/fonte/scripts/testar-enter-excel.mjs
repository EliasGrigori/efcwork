/* Vértice Docs — v0.6.88: Enter e Tab andam como no Excel (achados da varredura CQ de 01/12/2026).
   Uso: node scripts/testar-enter-excel.mjs <endereço>. Dados inventados. Na v0.6.87 os casos 1 a 4 falham. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
let ok = 0, falhas = 0;
const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage();
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
await p.goto(BASE + '#/'); await p.waitForSelector('.cartao-novo[data-novo="planilha"]'); await p.click('.cartao-novo[data-novo="planilha"]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(600);
const nome = () => p.locator('.pl-nome').inputValue();
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(80); };
const teclas = async (l) => { for (const k of l) { if (k.length === 1) await p.keyboard.type(k); else await p.keyboard.press(k); await p.waitForTimeout(70); } };

await caso('1. digitar B3, Tab, Tab, Enter vai para B4 (coluna de partida)', async () => {
  await ir('B3'); await teclas(['a', 'Tab', 'b', 'Tab', 'c', 'Enter']); const n = await nome(); certo(n === 'B4', 'foi para ' + n);
});
await caso('2. Tab, Tab, Enter sem digitar também volta (B6 → B7)', async () => {
  await ir('B6'); await teclas(['Tab', 'Tab', 'Enter']); const n = await nome(); certo(n === 'B7', 'foi para ' + n);
});
await caso('3. Enter dentro de D10:E11 anda D11, E10, E11, D10', async () => {
  await ir('D10'); await p.keyboard.press('Shift+ArrowDown'); await p.keyboard.press('Shift+ArrowRight'); await p.waitForTimeout(80);
  const ida = []; for (let i = 0; i < 4; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(80); ida.push(await nome()); }
  certo(ida.join(' ') === 'D11 E10 E11 D10', 'andou ' + ida.join(' '));
});
await caso('4. digitar dentro da seleção A20:B21 preenche A20, A21, B20 sem perder a seleção', async () => {
  await ir('A20:B21'); await teclas(['1', 'Enter', '2', 'Enter', '3', 'Enter']); const n = await nome(); certo(n === 'B21', 'parou em ' + n);
  await ir('A21'); const v = await p.locator('.pl-fx-campo, .pl-fx-txt').first().evaluate((e) => e.value ?? e.innerText); certo(String(v).trim() === '2', 'A21 = ' + v);
});
await caso('5. Tab dentro da seleção vai pela linha (A20 → B20 → A21)', async () => {
  await ir('A20:B21'); await teclas(['Tab']); const n1 = await nome(); await teclas(['Tab']); const n2 = await nome(); certo(n1 === 'B20' && n2 === 'A21', n1 + ' ' + n2);
});
await caso('6. Enter com uma célula só desce normal (F1 → F2) e seta apaga a marca do Tab', async () => {
  await ir('F1'); await teclas(['Enter']); certo((await nome()) === 'F2', 'Enter de F1');
  await ir('F5'); await teclas(['Tab', 'ArrowDown', 'Enter']); const n = await nome(); certo(n === 'G7', 'foi para ' + n);
});
await caso('7. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nEnter e Tab como no Excel: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
