/* v0.6.235: rapidez que se mede sem relógio: mexer no style de um elemento não refaz o estilo dos mil itens dentro dele; no zoom do Quadro, a camada
   e o véu ficam ligados do primeiro ao último passo, e depois saem; clicar logo depois do zoom acerta o item. Falha na v0.6.233.
   Uso: node scripts/_rodar.mjs testar-rapidez-v06235 */
import { chromium } from 'playwright';
import { abrirQuadroGrande } from './medir-quadro-grande.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { ctx, p } = await abrirQuadroGrande(nav, BASE); await p.reload(); await p.waitForFunction(() => document.querySelectorAll('.qi-postit').length >= 1000, null, { timeout: 120000 }); await p.waitForTimeout(1500);
const cdp = await ctx.newCDPSession(p);
const estilos = async (f) => { const ev = [], h = (d) => ev.push(...d.value); cdp.on('Tracing.dataCollected', h); await cdp.send('Tracing.start', { categories: 'devtools.timeline', transferMode: 'ReportEvents' }); await f(); await p.waitForTimeout(300); const fim = new Promise((r) => cdp.once('Tracing.tracingComplete', r)); await cdp.send('Tracing.end'); await fim; cdp.off('Tracing.dataCollected', h); return Math.max(0, ...ev.filter((e) => e.name === 'UpdateLayoutTree').map((e) => e.args.elementCount)); };
const n = await estilos(() => p.evaluate(() => { document.querySelector('.qd-mundo').style.transform = 'translate(3px,2px) scale(.93)'; })); diz('mexer no style do quadro refaz o estilo de poucos elementos, não dos mil itens', n < 50, String(n));
await p.mouse.move(700, 450); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
await p.evaluate(() => { const a = document.querySelector('.qd-area'); window.__m = []; new MutationObserver((l) => l.forEach((x) => window.__m.push(x.attributeName + (a.hasAttribute(x.attributeName) ? '+' : '-')))).observe(a, { attributes: true, attributeFilter: ['data-mexendo', 'data-zoom'] }); });
await p.keyboard.down('Control'); for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, i < 5 ? 100 : -100); await p.waitForTimeout(16); } await p.keyboard.up('Control'); await p.waitForTimeout(1500);
const m = await p.evaluate(() => window.__m); diz('no zoom, a camada liga uma vez só e sai no fim (antes era desfeita e refeita a cada passo)', m.filter((x) => x === 'data-mexendo+').length === 1 && m.at(-1) === 'data-mexendo-' && m.filter((x) => x === 'data-zoom+').length === 1, m.join(' '));
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
const alvo = await p.evaluate(() => { const r = document.querySelector('.qd-area').getBoundingClientRect(); const it = [...document.querySelectorAll('.qi-postit')].find((e) => { const q = e.getBoundingClientRect(), x = q.x + q.width / 2, y = q.y + q.height / 2; return x > r.x + 200 && x < r.right - 200 && y > r.y + 120 && y < r.bottom - 120 && document.elementFromPoint(x, y) && document.elementFromPoint(x, y).closest('[data-item]') === e; }); const q = it.getBoundingClientRect(); return { id: it.dataset.item, x: q.x + q.width / 2, y: q.y + q.height / 2 }; });
await p.mouse.move(alvo.x, alvo.y); await p.keyboard.down('Control'); await p.mouse.wheel(0, -60); await p.keyboard.up('Control'); await p.waitForTimeout(260); await p.mouse.click(alvo.x, alvo.y); await p.waitForTimeout(200);
diz('clicar logo depois do zoom escolhe o post-it de baixo do mouse', await p.evaluate((id) => !!document.querySelector(`[data-item="${id}"].sel, [data-item="${id}"][aria-selected=true], [data-item="${id}"].on`), alvo.id), await p.evaluate((id) => document.querySelector(`[data-item="${id}"]`).className, alvo.id));
console.log(`testar-rapidez-v06235: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
