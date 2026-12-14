/* Vértice Docs — v0.6.193 (etapa 0.8.8, R51): barra de fórmulas, abas e barra de status como no Excel 365.
   Caixa de Nome com setinha (nomes, tabelas e o Gerenciador de Nomes); Cancelar e Inserir só valem digitando e
   funcionam; setas antes das abas e o mais depois da última; o modo (Pronto, Inserir, Editar); Média, Contagem e
   Soma nessa ordem; os 3 modos de exibição; o zoom com controle deslizante; a grade não fica mais baixa.
   Uso: node scripts/testar-barras-excel.mjs <endereço>. Dados inventados. Na v0.6.191 falha. */
import { chromium } from 'playwright';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/';
let ok = 0, falhas = 0;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const caso = async (nome, f) => { try { await f(); ok++; console.log('  ok   ' + nome); } catch (e) { falhas++; console.log('  FALHA ' + nome + ': ' + String(e.message).split('\n')[0].slice(0, 220)); } };
const certo = (v, m) => { if (!v) throw new Error(m || 'esperado verdadeiro'); };
const igual = (a, b, m) => { if (a !== b) throw new Error(`${m || ''} esperado ${JSON.stringify(b)}, veio ${JSON.stringify(a)}`); };

const { page: p } = await abrirSemeado(nav, BASE, { w: 1366, h: 800 });
await p.evaluate(() => { location.hash = '#/arq/dsem0002'; }); await p.waitForSelector('.wk-main'); await espera(800);
const ir = async (r) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(r); await p.locator('.pl-nome').press('Enter'); await espera(300); };
const valor = async (r) => { await ir(r); return ((await p.locator('.pl-cap').getAttribute('aria-label')) || '').replace(/^Célula [A-Z]+\d+: /, '').replace(/^vazia$/, ''); };
await ir('A1'); for (const l of [['Lote', 'Peso'], ['L-01', '10'], ['L-02', '20'], ['L-03', '30']]) { for (const v of l) { await p.keyboard.type(v); await p.keyboard.press('Tab'); } await p.keyboard.press('Enter'); }

await caso('Caixa de Nome com setinha: a lista tem o Gerenciador de Nomes', async () => {
  await p.locator('[data-nome-lista]').click(); await espera(250);
  certo(await p.locator('.pl-menu button:has-text("Gerenciador de Nomes")').count() === 1, 'Gerenciador de Nomes na lista');
  await p.keyboard.press('Escape'); await espera(150);
});
await caso('Cancelar e Inserir: apagados sem digitar; digitando, Inserir grava e Cancelar desfaz', async () => {
  await ir('D2');
  igual(await p.locator('[data-fx-confirmar]').isDisabled(), true, 'Inserir apagado sem digitar');
  igual(await p.locator('[data-fx-cancelar]').isDisabled(), true, 'Cancelar apagado sem digitar');
  await p.keyboard.type('77'); await espera(150);
  igual(await p.locator('[data-fx-confirmar]').isDisabled(), false, 'Inserir vale digitando');
  await p.locator('[data-fx-confirmar]').click(); await espera(250);
  igual(await valor('D2'), '77', 'Inserir gravou');
  await ir('D3'); await p.keyboard.type('55'); await espera(150);
  await p.locator('[data-fx-cancelar]').click(); await espera(250);
  igual(await valor('D3'), '', 'Cancelar não gravou');
});
await caso('o modo na barra de status: Pronto, Inserir e Editar', async () => {
  await ir('E2');
  igual(await p.locator('.pl-st-modo').innerText(), 'Pronto');
  await p.keyboard.type('1'); await espera(150);
  igual(await p.locator('.pl-st-modo').innerText(), 'Inserir');
  await p.keyboard.press('Escape'); await espera(150);
  await ir('B2'); await p.keyboard.press('F2'); await espera(150);
  igual(await p.locator('.pl-st-modo').innerText(), 'Editar');
  await p.keyboard.press('Escape'); await espera(150);
});
await caso('Média, Contagem e Soma nessa ordem (como no Excel)', async () => {
  await ir('B2:B4');
  igual((await p.locator('.pl-st[data-est]').evaluateAll((l) => l.map((e) => e.dataset.est))).join(','), 'media,cont,soma');
  igual(await p.locator('.pl-st[data-est=soma]').innerText(), 'Soma: 60');
});
await caso('abas: setas antes das abas e o mais depois da última', async () => {
  igual(await p.locator('[data-abas-seta]').count(), 2);
  const seta = await p.locator('[data-abas-seta=dir]').boundingBox(), aba = await p.locator('.pl-aba').last().boundingBox(), mais = await p.locator('.pl-aba-nova').boundingBox();
  certo(seta.x < aba.x && mais.x > aba.x + aba.width - 2, `seta ${seta.x}, aba ${aba.x}, mais ${mais.x}`);
});
await caso('modos de exibição: Normal, Layout da Página (as folhas na tela) e Quebra de Página (fora da impressão fica cinza)', async () => {
  igual(await p.locator('.foot [data-vista]').count(), 3);
  igual(await p.locator('[data-vista=normal]').getAttribute('aria-pressed'), 'true');
  await p.locator('[data-vista=quebra]').click(); await espera(500);
  igual(await p.locator('[data-vista=quebra]').getAttribute('aria-pressed'), 'true');
  const px = await p.evaluate(() => { const cv = document.querySelector('.pl-cv'); return [...cv.getContext('2d').getImageData(cv.width - 40, cv.height - 40, 1, 1).data].slice(0, 3); });
  certo(px[0] < 225 && Math.abs(px[0] - px[2]) < 12, 'fora da área: cinza ' + px);
  await p.locator('[data-vista=normal]').click(); await espera(300);
  await p.locator('[data-vista=pagina]').click(); await espera(500);
  certo(await p.locator('[data-layout-pagina] [data-lp-folha]').count() > 0, 'as folhas na tela'); /* v0.6.198 a v0.6.200 (aprovado pelo Elias em 14/12, R51) */
  await p.locator('[data-vista=normal]').click(); await espera(300);
});
await caso('zoom: controle deslizante, mais e menos na barra de status', async () => {
  const pct = () => p.locator('.foot .pl-zpct').innerText();
  igual(await pct(), '100%');
  await p.locator('.foot [aria-label="Aumentar o zoom"]').click(); await espera(200);
  igual(await pct(), '110%');
  await p.locator('[data-zoom-barra]').fill('1.5'); await espera(200);
  igual(await pct(), '150%');
  await p.locator('.foot .pl-zpct').click(); await espera(200);
  igual(await pct(), '100%');
});
await caso('a grade não ficou mais baixa (a barra de baixo e a das abas com a mesma altura)', async () => {
  const h = await p.evaluate(() => [document.querySelector('.foot').getBoundingClientRect().height, document.querySelector('.pl-rodape').getBoundingClientRect().height].map(Math.round));
  certo(h[0] <= 33 && h[1] <= 35, 'alturas ' + h);
});
await nav.close();
console.log(`Barras como no Excel (v0.6.193): ${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
