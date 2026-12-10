/* Vértice Docs v0.6.172 (0.8.2a): mede a rapidez do Documento com um Word grande (gerar-doc-grande.py).
   Abrir (até a paginação parar), rolar o documento todo, ir ao fim, escrever e dar Enter no meio, gravar sozinho e Salvar como Word.
   Só imprime números (os dados são inventados). FREIO=4 imita um computador 4 vezes mais lento.
   Uso: node scripts/medir-doc-grande.mjs <endereço ou pasta do dist> <arquivo.docx> [saída.json] */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { servir } from './servirPasta.mjs';
const [ARG, ARQ, SAIDA] = process.argv.slice(2);
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--enable-precise-memory-info'] });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => {
  globalThis.EFC_MENU_FIXO = true;
  window.__longas = []; window.__eventos = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__longas.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* sem suporte */ }
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__eventos.push([e.name, Math.round(e.duration), Math.round(e.startTime)]); }).observe({ type: 'event', buffered: true, durationThreshold: 16 }); } catch { /* sem suporte */ }
});
const p = await ctx.newPage(); p.setDefaultTimeout(240000);
const FREIO = +(process.env.FREIO || 1);
if (FREIO > 1) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: FREIO }); }
const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 160)));
const espera = (ms) => p.waitForTimeout(ms);
const agora = () => p.evaluate(() => performance.now());
const folhas = () => p.evaluate(() => Math.max(0, ...[...document.body.innerText.matchAll(/Página \d+ de (\d+)/g)].map((m) => Number(m[1]))));
const longasDesde = (t) => p.evaluate((t0) => { const l = window.__longas.filter(([s]) => s >= t0); return { n: l.length, soma: l.reduce((a, [, d]) => a + d, 0), maior: l.reduce((a, [, d]) => Math.max(a, d), 0) }; }, t);
const eventosDesde = (t, nomes) => p.evaluate(([t0, ns]) => { const l = window.__eventos.filter(([n, , s]) => s >= t0 && ns.includes(n)).map(([, d]) => d).sort((a, b) => a - b); return { n: l.length, mediana: l[Math.floor(l.length / 2)] || 0, p95: l[Math.floor(l.length * 0.95)] || 0, pior: l[l.length - 1] || 0 }; }, [t, nomes]);
const memoria = () => p.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0));
const out = { freio: FREIO };

await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.tab:has-text("Arquivo")');
/* abrir */
let t = await agora(), w0 = Date.now();
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
await fc.setFiles(ARQ);
await p.waitForFunction(() => { const m = /Página \d+ de (\d+)/.exec(document.body.innerText); return m && Number(m[1]) > 20; }, null, { timeout: 240000, polling: 100 });
const tTexto = Date.now() - w0;
let n = await folhas(), estavel = 0;
while (estavel < 10) { await espera(100); const m = await folhas(); if (m === n) estavel++; else { n = m; estavel = 0; } }
out.abrir = { ms: Date.now() - w0 - 1000, ateTexto: tTexto, folhas: n, longas: await longasDesde(t), memoriaMB: await memoria() };
await espera(1500);
/* rolar o documento todo */
t = await agora();
out.rolar = await p.evaluate(async () => {
  const a = document.querySelector('.dc-area'), dts = []; let ant = performance.now();
  const passos = Math.min(400, Math.ceil((a.scrollHeight - a.clientHeight) / 220));
  for (let i = 0; i < passos; i++) { a.scrollTop += 220; await new Promise((ok) => requestAnimationFrame(ok)); const x = performance.now(); dts.push(x - ant); ant = x; }
  dts.sort((x, y) => x - y);
  return { quadros: dts.length, mediana: +dts[Math.floor(dts.length / 2)].toFixed(1), p95: +dts[Math.floor(dts.length * 0.95)].toFixed(1), pior: +dts[dts.length - 1].toFixed(1), acima50: dts.filter((d) => d > 50).length };
});
out.rolar.longas = await longasDesde(t);
/* ir ao começo e ao fim pelo teclado */
await p.evaluate(() => { document.querySelector('.dc-area').scrollTop = 0; }); await espera(500);
await p.click('.dc-texto .dc-p'); await espera(300);
t = await agora(); w0 = Date.now(); await p.keyboard.press('Control+End'); await p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok)))); out.irAoFim = { ms: Date.now() - w0, longas: await longasDesde(t) };
/* escrever no meio */
await p.evaluate(() => { const a = document.querySelector('.dc-area'); a.scrollTop = a.scrollHeight / 2; }); await espera(800);
const alvo = await p.evaluate(() => { const ps = [...document.querySelectorAll('.dc-texto .dc-p')].filter((e) => { const r = e.getBoundingClientRect(); return r.top > 250 && r.bottom < 700 && e.textContent.length > 60; }); const r = ps[0].getBoundingClientRect(); return { x: r.left + 30, y: r.top + 6 }; });
await p.mouse.click(alvo.x, alvo.y); await espera(400);
t = await agora(); w0 = Date.now();
await p.keyboard.type('Leitura conferida pela equipe de teste. ', { delay: 30 });
out.escrever = { ms: Date.now() - w0, teclas: 39, eventos: await eventosDesde(t, ['keydown', 'keypress', 'beforeinput', 'input', 'keyup']), longas: await longasDesde(t) };
t = await agora(); w0 = Date.now();
for (let i = 0; i < 5; i++) { await p.keyboard.press('Enter'); await espera(80); }
out.enter = { ms: Date.now() - w0, eventos: await eventosDesde(t, ['keydown', 'keypress', 'beforeinput', 'input', 'keyup']), longas: await longasDesde(t) };
/* a gravação sozinha (depois de parar de escrever) */
t = await agora(); await espera(4000); out.gravarSozinho = { longas: await longasDesde(t) };
/* Salvar como Word */
await p.click('.tab:has-text("Arquivo")');
t = await agora(); w0 = Date.now();
await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
out.salvarWord = { ms: Date.now() - w0, longas: await longasDesde(t) };
out.memoriaFinalMB = await memoria();
out.erros = erros.slice(0, 5);
const txt = JSON.stringify(out, null, 1);
console.log(txt); if (SAIDA) writeFileSync(SAIDA, txt);
await nav.close(); srv.fechar();
