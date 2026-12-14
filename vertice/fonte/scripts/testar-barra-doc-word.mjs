/* Vértice Docs — v0.6.203 (etapa 0.8.11, R52): a barra de baixo do Documento como no Word 365 (Página X de Y, palavras, idioma,
   Foco, Modo de Leitura, Layout de Impressão, Layout da Web, zoom) e o cinza claro do Word em volta da folha, com a seleção na cor do Vértice.
   Uso: node scripts/testar-barra-doc-word.mjs <endereço>. Dados inventados. Na v0.6.200 falha. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000); const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };
const espera = (ms) => p.waitForTimeout(ms);
const pct = async () => parseInt(await p.locator('[data-dc-zpct]').innerText(), 10);
await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(600);
await p.click('.dc-texto'); await p.keyboard.type('Relatório de inspeção do pomar de mamão'); await espera(500);

await caso('Em volta da folha o cinza claro do Word; a seleção na cor do Vértice', async () => {
  igual(await p.$eval('.dc-area', (e) => getComputedStyle(e).backgroundColor), 'rgb(233, 233, 233)');
  const sel = await p.$eval('.dc-texto .dc-p', (e) => getComputedStyle(e, '::selection').backgroundColor);
  certo(sel && sel !== 'rgb(185, 210, 243)', 'seleção ' + sel);
});
await caso('Barra de baixo: Página 1 de 1, as palavras e o idioma; cada um abre a janela dele', async () => {
  certo(/Página\s*1\s*de\s*1/.test(await p.locator('[data-dc-ir]').innerText()), 'página');
  certo(/7\s+palavras/.test(await p.locator('[data-dc-palavras]').innerText()), 'palavras: ' + await p.locator('[data-dc-palavras]').innerText());
  igual((await p.locator('[data-dc-idioma]').innerText()).trim(), 'Português (Brasil)');
  await p.click('[data-dc-palavras]'); await p.waitForSelector('.janela'); certo(/Contar Palavras/i.test(await p.locator('.janela').first().innerText()), 'Contar Palavras'); await p.keyboard.press('Escape'); await espera(250);
  await p.click('[data-dc-idioma]'); await p.waitForSelector('.janela'); certo(/Idioma/i.test(await p.locator('.janela').first().innerText()), 'Idioma'); await p.keyboard.press('Escape'); await espera(250);
  await p.click('[data-dc-ir]'); await espera(400); certo(await p.locator('.janela, [data-painel-busca], .dc-painel-busca').count() > 0, 'Ir para'); await p.keyboard.press('Escape'); await espera(250);
});
await caso('Modos de exibição da barra de baixo: Layout da Web e de volta ao Layout de Impressão', async () => {
  await p.click('[data-dc-modo=web]'); await espera(500); igual(await p.locator('[data-dc-modo=web]').getAttribute('aria-pressed'), 'true');
  await p.click('[data-dc-modo=impressao]'); await espera(500); igual(await p.locator('[data-dc-modo=impressao]').getAttribute('aria-pressed'), 'true');
  certo(await p.locator('[data-dc-modo=leitura]').count() === 1 && await p.locator('[data-dc-foco]').count() === 1, 'Modo de Leitura e Foco');
});
await caso('Zoom: mais, menos e a porcentagem volta a 100%', async () => {
  await p.click('[data-dc-zpct]'); await espera(400); igual(await pct(), 100);
  await p.click('[data-dc-zmais]'); await espera(400); certo(await pct() > 100, 'mais: ' + await pct());
  await p.click('[data-dc-zmenos]'); await p.click('[data-dc-zmenos]'); await espera(400); certo(await pct() < 100, 'menos: ' + await pct());
  await p.click('[data-dc-zpct]'); await espera(400); igual(await pct(), 100);
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
