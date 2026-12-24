/* Vértice Docs v0.6.175 (0.8.3a): mede a rapidez da Planilha com uma planilha grande (gerar-planilha-grande.py, dados inventados).
   Abrir, rolar, ir ao fim, digitar números (com as fórmulas que dependem deles), inserir linha, negrito numa coluna inteira,
   desfazer, gravar sozinho e Salvar como Excel. Só imprime números. FREIO=4 imita um computador 4 vezes mais lento.
   Uso: node scripts/medir-planilha-grande.mjs <endereço ou pasta do dist> <arquivo.xlsx> [saída.json] */
import { chromium } from 'playwright';
import { writeFileSync } from 'node:fs';
import { servir } from './servirPasta.mjs';
const [ARG, ARQ, SAIDA] = process.argv.slice(2);
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome', args: ['--enable-precise-memory-info'] });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => {
  globalThis.EFC_MENU_FIXO = true;
  window.__longas = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__longas.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); } catch { /* sem suporte */ }
});
const p = await ctx.newPage(); p.setDefaultTimeout(300000);
const FREIO = +(process.env.FREIO || 1);
const cdp = await ctx.newCDPSession(p);
if (FREIO > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: FREIO });
const erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 160)));
const espera = (ms) => p.waitForTimeout(ms);
const agora = () => p.evaluate(() => performance.now());
const quadros = () => p.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
/* espera a tela ficar quieta: nenhuma tarefa longa por 300 ms */
const quieta = async () => { await quadros(); for (let i = 0; i < 100; i++) { const q = await p.evaluate(() => { const l = window.__longas; const u = l[l.length - 1]; return !u || performance.now() - (u[0] + u[1]) > 300; }); if (q) return; await espera(100); } };
const longasDesde = (t) => p.evaluate((t0) => { const l = window.__longas.filter(([s]) => s >= t0); return { n: l.length, soma: l.reduce((a, [, d]) => a + d, 0), maior: l.reduce((a, [, d]) => Math.max(a, d), 0) }; }, t);
const memoria = () => p.evaluate(() => (performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : 0));
const ir = async (ref) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await quadros(); };
/* mede uma ação: do começo até a tela ficar quieta (tempo útil = até a última tarefa longa acabar, ou dois quadros) */
const medir = async (f) => {
  const t = await agora(); const w0 = Date.now(); await f(); await quadros(); const ate = Date.now() - w0; await quieta();
  const lg = await longasDesde(t); const fim = await p.evaluate((t0) => { const l = window.__longas.filter(([s]) => s >= t0); return l.length ? l[l.length - 1][0] + l[l.length - 1][1] - t0 : 0; }, t);
  return { ms: Math.max(ate, Math.round(fim)), longas: lg };
};
const out = { freio: FREIO };

await p.goto(srv.url + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
let t = await agora(), w0 = Date.now();
await p.setInputFiles('[data-excel-arquivo]', ARQ); await p.waitForSelector('[data-excel-abrir]', { timeout: 300000 });
const tLer = Date.now() - w0;
await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await quieta();
out.abrir = { ms: Date.now() - w0, lerArquivo: tLer, longas: await longasDesde(t), memoriaMB: await memoria() };
await espera(1000);
/* rolar 200 passos pela roda */
await p.mouse.move(700, 500);
t = await agora();
out.rolar = await p.evaluate(async () => {
  const a = document.querySelector('.pl-rol'), dts = []; let ant = performance.now();
  for (let i = 0; i < 200; i++) { a.scrollTop += 300; await new Promise((ok) => requestAnimationFrame(ok)); const x = performance.now(); dts.push(x - ant); ant = x; }
  dts.sort((x, y) => x - y);
  return { quadros: dts.length, mediana: +dts[Math.floor(dts.length / 2)].toFixed(1), p95: +dts[Math.floor(dts.length * 0.95)].toFixed(1), pior: +dts[dts.length - 1].toFixed(1), acima50: dts.filter((d) => d > 50).length };
});
out.rolar.longas = await longasDesde(t);
await p.evaluate(() => { document.querySelector('.pl-rol').scrollTop = 0; }); await espera(500);
/* ir ao fim com Ctrl+End e voltar */
await ir('F3');
out.irAoFim = await medir(() => p.keyboard.press('Control+End'));
await p.keyboard.press('Control+Home');
/* digitar números em F (Caixas): J, K e os totais e o Resumo dependem dela */
await ir('F100'); await quieta();
const dig = [];
for (let i = 0; i < 6; i++) { dig.push((await medir(async () => { await p.keyboard.type(String(10 + i)); await p.keyboard.press('Enter'); })).ms); }
dig.sort((a, b) => a - b);
out.digitar = { vezes: dig.length, mediana: dig[Math.floor(dig.length / 2)], pior: dig[dig.length - 1], todos: dig };
/* digitar texto numa coluna que nada usa */
await ir('E200'); await quieta();
const txt = [];
for (let i = 0; i < 4; i++) txt.push((await medir(async () => { await p.keyboard.type('X' + i); await p.keyboard.press('Enter'); })).ms);
txt.sort((a, b) => a - b);
out.digitarTexto = { mediana: txt[Math.floor(txt.length / 2)], pior: txt[txt.length - 1] };
/* inserir linha */
await ir('A50'); await quieta();
await p.click('.tab:has-text("Página Inicial")'); await espera(200);
out.inserirLinha = await medir(async () => { await p.click('[data-menu-faixa=inserir]'); await p.click('.rb-lista [data-cmd="planilha.inserirLinha"]'); });
/* v0.6.241: desfazer a linha inserida e excluir uma linha */
out.desfazerInserir = await medir(() => p.keyboard.press('Control+z'));
await ir('A50'); await quieta(); out.excluirLinha = await medir(async () => { await p.click('[data-menu-faixa=excluir]'); await p.click('.rb-lista [data-cmd="planilha.excluirLinha"]'); }).catch((e) => ({ erro: String(e.message).split('\n')[0] }));
await p.keyboard.press('Control+z'); await quieta();
/* negrito na coluna B inteira */
await ir('B:B'); await quieta();
out.negritoColuna = await medir(() => p.keyboard.press('Control+n'));
out.desfazer = await medir(() => p.keyboard.press('Control+z'));
/* a gravação sozinha */
t = await agora(); await espera(5000); out.gravarSozinho = { longas: await longasDesde(t) };
/* Salvar como Excel */
await p.click('.tab:has-text("Arquivo")'); await espera(200);
t = await agora(); w0 = Date.now();
await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
out.salvarExcel = { ms: Date.now() - w0, longas: await longasDesde(t) };
await cdp.send('HeapProfiler.enable'); await cdp.send('HeapProfiler.collectGarbage'); await espera(500);
out.memoriaFinalMB = await memoria(); /* depois de limpar o lixo */
out.erros = erros.slice(0, 5);
const s = JSON.stringify(out, null, 1);
console.log(s); if (SAIDA) writeFileSync(SAIDA, s);
await nav.close(); srv.fechar();
