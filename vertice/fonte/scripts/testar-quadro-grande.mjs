/* Vértice Docs v0.6.179 (0.8.4a): o Quadro grande (gerar-quadro-grande.mjs: uns 1.150 post-its, mapa mental, fluxograma de 100
   formas, 345 setas; dados inventados) com o processador 4 vezes mais lento (como um computador simples).
   Confere que o zoom fica liso, que rolar não trava, que arrastar um cartão no Kanban não congela a tela ao soltar, e que
   arrastar, desfazer, escrever e mover no Kanban continuam certos (e ficam gravados). Falha na v0.6.178.
   Uso: node scripts/testar-quadro-grande.mjs <pasta ou endereço> */
import { chromium } from 'playwright';
import { servir } from './servirPasta.mjs';
import { abrirQuadroGrande } from './medir-quadro-grande.mjs';

const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { ctx, p } = await abrirQuadroGrande(nav, srv.url);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 500)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
async function quadros(fazer) {
  await p.evaluate(() => { window.__q = []; let u = performance.now(); window.__on = true; const f = (t) => { window.__q.push(t - u); u = t; if (window.__on) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await fazer(); await p.waitForTimeout(500);
  const l = await p.evaluate(() => { window.__on = false; return window.__q.slice(1).sort((a, b) => a - b); });
  return { mediana: +(l[Math.floor(l.length / 2)] || 0).toFixed(1), maior: Math.round(l[l.length - 1] || 0) };
}
const textoDe = (id) => p.$eval(`.qd-area [data-item="${id}"]`, (e) => e.textContent).catch(() => '');

await p.reload(); await p.waitForFunction(() => document.querySelectorAll('.qi-postit').length >= 1000, null, { timeout: 120000 }); await p.waitForTimeout(1500);
const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const area = await p.$eval('.qd-area', (e) => { const q = e.getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; });

await caso('zoom com Ctrl + roda: a tela fica lisa (mediana até 25 ms por desenho, com o processador 4 vezes mais lento)', async () => {
  await p.mouse.move(area.x, area.y);
  const r = await quadros(async () => { await p.keyboard.down('Control'); for (let i = 0; i < 12; i++) { await p.mouse.wheel(0, i < 6 ? 100 : -100); await p.waitForTimeout(16); } await p.keyboard.up('Control'); });
  certo(r.mediana <= 25, JSON.stringify(r));
  return `${r.mediana} ms por desenho`;
});

await caso('rolar com a roda: não trava (mediana até 67 ms por desenho com o processador 4 vezes mais lento)', async () => {
  const r = await quadros(async () => { for (let i = 0; i < 24; i++) { await p.mouse.wheel(0, i % 2 ? -120 : 120); await p.waitForTimeout(16); } });
  certo(r.mediana <= 67, JSON.stringify(r));
  return `${r.mediana} ms por desenho`;
});

let movido = null;
await caso('arrastar um post-it leva ele junto e o Ctrl+Z volta; escrever no post-it fica guardado depois de abrir de novo', async () => {
  const alvo = await p.evaluate(() => { const a = document.querySelector('.qd-area').getBoundingClientRect(); const e = [...document.querySelectorAll('.qi-postit')].find((x) => { const q = x.getBoundingClientRect(); return q.left > a.left + 40 && q.top > a.top + 40 && q.right < a.right - 300 && q.bottom < a.bottom - 200; }); const q = e.getBoundingClientRect(); return { id: e.closest('[data-item]').dataset.item, x: q.left + q.width / 2, y: q.top + q.height / 2 }; });
  movido = alvo.id;
  const pos = () => p.$eval(`.qd-area [data-item="${alvo.id}"]`, (e) => Math.round(e.getBoundingClientRect().left));
  const x0 = await pos();
  await p.mouse.move(alvo.x, alvo.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) await p.mouse.move(alvo.x + i * 8, alvo.y + i * 2); await p.mouse.up(); await p.waitForTimeout(400);
  const x1 = await pos();
  await p.keyboard.press('Control+z'); await p.waitForTimeout(500);
  const x2 = await pos();
  await p.mouse.dblclick(alvo.x, alvo.y); await p.waitForSelector('textarea.qd-edita');
  await p.keyboard.press('End'); await p.keyboard.type(' (revisado)'); await p.keyboard.press('Control+Enter'); await p.waitForTimeout(400);
  await p.waitForFunction(() => !/Salvando/.test(document.body.innerText), null, { timeout: 60000 }); await p.waitForTimeout(800);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await p.reload(); await p.waitForFunction(() => document.querySelectorAll('.qi-postit').length >= 1000, null, { timeout: 120000 }); await p.waitForTimeout(1000);
  const t = await textoDe(alvo.id);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  certo(x1 - x0 > 50 && Math.abs(x2 - x0) <= 1 && /\(revisado\)/.test(t), JSON.stringify({ x0, x1, x2, t: t.slice(0, 80) }));
});

await caso('Kanban com mais de mil cartões: arrastar um cartão para outra coluna não congela a tela ao soltar (maior parada abaixo de 3 s); o cartão muda de coluna e o Ctrl+Z volta', async () => {
  await p.click('button[role=tab]:has-text("Kanban")'); await p.waitForSelector('.kb-col .kb-card'); await p.waitForTimeout(1500);
  const c = await p.evaluate(() => { const col = document.querySelector('.kb-col'); const e = col.querySelector('.kb-card[data-item]'); const q = e.getBoundingClientRect(); const dest = document.querySelectorAll('.kb-col')[2].getBoundingClientRect(); return { id: e.dataset.item, x: q.left + 20, y: q.top + q.height / 2, dx: dest.left + dest.width / 2, dy: dest.top + 160 }; });
  const colDe = () => p.$eval(`.kb-card[data-item="${c.id}"]`, (e) => e.closest('.kb-col').dataset.col).catch(() => null);
  const antes = await colDe();
  const r = await quadros(async () => { await p.mouse.move(c.x, c.y); await p.mouse.down(); for (let i = 1; i <= 20; i++) { await p.mouse.move(c.x + ((c.dx - c.x) * i) / 20, c.y + ((c.dy - c.y) * i) / 20); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(800); });
  const depois = await colDe();
  await p.keyboard.press('Control+z'); await p.waitForTimeout(1500);
  const volta = await colDe();
  certo(r.maior < 3000 && antes && depois && depois !== antes && volta === antes, JSON.stringify({ r, antes, depois, volta }));
  return `maior parada ${r.maior} ms`;
});

await nav.close(); srv.fechar();
if (erros.length) { falhas++; console.log('  FALHA erros no navegador: ' + erros.slice(0, 4).join(' | ')); }
console.log(`${ok} ok, ${falhas} falha(s)`);
process.exit(falhas ? 1 : 0);
