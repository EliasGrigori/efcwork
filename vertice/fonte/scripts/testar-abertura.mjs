/* Vértice Docs — v0.6.96: abertura da família (fusão com rastro, triângulo), ícones novos e cor #0b0d16.
   Uso: node scripts/testar-abertura.mjs <endereço>. Na v0.6.95 os casos 1 a 4 falham. */
import { chromium } from 'playwright';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0; const erros = [];
const certo = (c, m) => { if (!c) throw new Error(m); };
async function caso(nome, f) { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ' — ' + String(e.message || e).split('\n')[0].slice(0, 200)); } }
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 768 } }); const p = await ctx.newPage();
p.on('pageerror', (e) => erros.push(String(e)));
await caso('1. o index traz a abertura da família (#ab) com o selo e a cor #0b0d16', async () => {
  const html = await (await fetch(BASE + 'index.html')).text();
  certo(html.includes('id="ab"') && html.includes('#0b0d16') && html.includes('#d9b46a'), 'sem o bloco novo'); certo(!html.includes('logo-abertura.png'), 'ainda usa a imagem antiga');
  certo(/<meta name="theme-color" content="#0b0d16">/.test(html), 'theme-color');
});
await caso('2. manifesto com fundo e tema #0b0d16 e os 4 ícones', async () => {
  const m = await (await fetch(BASE + 'manifest.webmanifest')).json(); certo(m.background_color === '#0b0d16' && m.theme_color === '#0b0d16', JSON.stringify([m.background_color, m.theme_color]));
  for (const f of ['icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png']) certo((await fetch(BASE + f)).ok, f);
});
await caso('3. a abertura aparece antes do app e sai quando a primeira tela monta', async () => {
  await p.route('**/assets/app-*.js', async (r) => { await new Promise((ok) => setTimeout(ok, 1200)); await r.continue(); });
  await p.goto(BASE + '#/', { waitUntil: 'commit' }); await p.waitForTimeout(400); /* 'commit': o load só vem depois do script do app */ certo(await p.locator('#ab').isVisible(), 'não apareceu');
  await p.waitForSelector('#ab', { state: 'detached', timeout: 8000 }); certo(await p.locator('.cartao-novo').count() > 0, 'o Início não abriu');
});
await caso('4. dentro do Cwork (num quadro) a abertura do Vértice não aparece', async () => {
  await p.goto(BASE + 'manifest.webmanifest'); /* mesma origem, página neutra */
  await p.setContent(`<iframe id="f" src="${BASE}#/" style="width:900px;height:600px"></iframe>`);
  const f = await (await p.waitForSelector('#f')).contentFrame(); await f.waitForLoadState('domcontentloaded'); await p.waitForTimeout(80);
  certo(await f.locator('#ab, #abertura').count() === 0, 'a abertura apareceu dentro do quadro');
});
await caso('5. console sem erro', async () => { certo(!erros.length, erros.slice(0, 2).join(' | ')); });
await nav.close();
console.log(`\nAbertura: ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
