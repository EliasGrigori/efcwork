/* Vértice Docs — v0.6.199 (etapa 0.8.10, R51): Mostrar Fórmulas alarga as colunas, Avaliar Fórmula passo a passo e
   zoom de 10% a 400% com a janela Zoom do Excel 365. Uso: node scripts/testar-zoom-avaliar-excel.mjs <endereço>. Dados inventados. Na v0.6.197 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 240)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

const { page: p, erros } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(250); };
const escrever = async (r, t) => { await ir(r); await p.keyboard.type(t); await p.keyboard.press('Enter'); await espera(150); };
const aba = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(300); };
const b = (id) => p.locator(`.ribbon [data-cmd="${id}"]`).first();
const zoom = async () => parseInt(await p.locator('.pl-zpct').innerText(), 10);
const passo = () => p.evaluate(() => { const e = document.querySelector('[data-av-passo]'); const u = e && e.querySelector('u'); return { t: e ? e.textContent.replace(/\s/g, '') : null, u: u ? u.textContent : null }; });

for (const [r, t] of [['C3', '5'], ['D3', '7'], ['E3', '=C3+D3*2']]) await escrever(r, t);

await caso('Mostrar Fórmulas deixa as colunas com o dobro da largura e volta ao desligar', async () => {
  const cv = await p.locator('.pl-cv').boundingBox(); const x = cv.x + 30 + 80 * 2 + 40, y = cv.y + 24 + 22 * 8 + 10;
  await p.mouse.click(x, y); await espera(200); igual(await p.locator('.pl-nome').inputValue(), 'C9', 'antes');
  await aba('Fórmulas'); await b('formula.mostrarFormulas').click(); await espera(400);
  await p.mouse.click(x, y); await espera(200); igual(await p.locator('.pl-nome').inputValue(), 'B9', 'com Mostrar Fórmulas a coluna B vai até onde era a C');
  await b('formula.mostrarFormulas').click(); await espera(400);
  await p.mouse.click(x, y); await espera(200); igual(await p.locator('.pl-nome').inputValue(), 'C9', 'desligado volta');
});
await caso('Avaliar Fórmula passo a passo: cada endereço vira o valor, depois a conta; no fim, Reiniciar', async () => {
  await ir('E3'); await aba('Fórmulas'); await b('formula.avaliar').click(); await p.waitForSelector('[data-av-passo]');
  igual(JSON.stringify(await passo()), JSON.stringify({ t: '=C3+D3*2', u: 'C3' }));
  await p.click('[data-av-avaliar]'); igual(JSON.stringify(await passo()), JSON.stringify({ t: '=5+D3*2', u: 'D3' }));
  await p.click('[data-av-avaliar]'); igual(JSON.stringify(await passo()), JSON.stringify({ t: '=5+7*2', u: '5+7*2' }));
  await p.click('[data-av-avaliar]'); igual((await passo()).t, '19');
  certo(await p.locator('[data-av-reiniciar]').count() === 1, 'Reiniciar no fim');
  await p.click('[data-av-reiniciar]'); igual((await passo()).u, 'C3');
  await p.keyboard.press('Escape'); await espera(250);
});
await caso('Janela Zoom do Excel: Personalizado 400% e 10%, 25% e Ajustar à seleção', async () => {
  const abre = async () => { await aba('Exibir'); await b('exibir.zoom').click(); await p.waitForSelector('.pl-jzoom'); };
  await abre(); await p.locator('[data-zoom-pers]').fill('400'); await p.click('[data-zoom-ok]'); await espera(350); igual(await zoom(), 400);
  await abre(); await p.locator('[data-zoom-pers]').fill('10'); await p.click('[data-zoom-ok]'); await espera(350); igual(await zoom(), 10);
  await abre(); await p.click('[data-zoom-op="25"]'); await p.click('[data-zoom-ok]'); await espera(350); igual(await zoom(), 25);
  await abre(); await p.locator('[data-zoom-pers]').fill('500'); certo(await p.locator('[data-zoom-ok]').isDisabled(), '500 não vale'); await p.keyboard.press('Escape'); await espera(200);
  await ir('C3:D4'); await abre(); await p.click('[data-zoom-op=sel]'); await p.click('[data-zoom-ok]'); await espera(500); certo(await zoom() > 200, 'zoom ' + await zoom());
  await p.locator('.pl-zpct').click(); await espera(300); igual(await zoom(), 100);
  igual(erros.length, 0, 'erros: ' + erros.slice(0, 2).join(' | '));
});
await nav.close();
console.log(`\n${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
