/* v0.6.262: Word de mais de 200 páginas: abre com a tela livre, escreve, dá Enter, cola 600 parágrafos, desfaz e salva sem parar a tela;
   as folhas e as palavras continuam certas. Dados inventados. CEL=1: 390 × 844 com toque. Uso: node scripts/_rodar.mjs testar-doc-grande-2 */
import { mkdtempSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { comecar } from './ferramentas/base.mjs';
const { CEL, p, diz, passo, foto, fim } = await comecar({ h: 860 }); p.setDefaultTimeout(120000);
const arq = join(mkdtempSync(join(tmpdir(), 'dg-')), 'Manual da qualidade grande.docx'), N = CEL ? 90 : 210;
execFileSync('python3', [join(dirname(fileURLToPath(import.meta.url)), 'gerar-doc-grande.py'), arq, String(N)], { stdio: 'ignore' });
const olhar = () => p.evaluate(() => { if (!window.__obs) { window.__obs = new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__par.push(Math.round(e.duration)); }); window.__obs.observe({ entryTypes: ['longtask'] }); } window.__par = []; });
const parada = async (ms = 0) => { await p.waitForTimeout(ms); return p.evaluate(() => Math.max(0, ...window.__par)); };
const estado = () => p.evaluate(() => { const t = document.body.innerText, n = [...t.matchAll(/Página \d+ de (\d+)/g)].map((m) => +m[1]), w = /([\d.]+) palavras/.exec(t); return { n: Math.max(0, ...n), palavras: w ? +w[1].replace(/\D/g, '') : 0, par: document.querySelectorAll('.dc-texto .dc-p').length, vaos: document.querySelectorAll('.dc-texto .dc-vao').length }; });
let antes = null;
await passo('abrir', async () => {
  await p.goto(p.url().split('#')[0] + '#/docx'); await p.waitForSelector('[data-abrir-word]');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.locator('[data-abrir-word]').first().click()]);
  await olhar(); await fc.setFiles(arq);
  await p.waitForFunction((q) => document.querySelectorAll('.dc-texto .dc-vao').length > q, N * 0.6); const x = await parada(1500);
  diz('abre sem prender a tela por muito tempo', x < 1100, x + ' ms'); console.log('     maior parada', x, 'ms');
  antes = await estado(); diz('todas as páginas', antes.vaos >= N * 0.8, JSON.stringify(antes)); await foto('aberto');
});
await passo('escrever', async () => {
  await p.evaluate(() => { const a = document.querySelector('.dc-area'); a.scrollTop = a.scrollHeight / 2; }); await p.waitForTimeout(700);
  const y = await p.evaluate(() => { const r = [...document.querySelectorAll('.dc-texto .dc-p')].map((e) => [e, e.getBoundingClientRect()]).find(([e, q]) => q.top > 260 && q.bottom < 640 && e.textContent.length > 60 && !e.closest('td'))[1]; return { x: r.left + 40, y: r.top + 8 }; });
  if (CEL) await p.touchscreen.tap(y.x, y.y); else await p.mouse.click(y.x, y.y);
  await p.waitForTimeout(400); await olhar(); await p.keyboard.type('Texto novo da conferência de teste. ', { delay: 30 }); const x = await parada(1200);
  diz('escrever não para a tela', x < 260, x + ' ms'); console.log('     maior parada', x, 'ms');
  diz('o texto entrou inteiro', await p.evaluate(() => document.querySelector('.dc-texto').textContent.includes('Texto novo da conferência de teste. ')));
  const d = await estado(); diz('conta as palavras novas', !antes.palavras || d.palavras === antes.palavras + 6 || d.palavras === antes.palavras + 7, antes.palavras + ' e ' + d.palavras);
});
await passo('Enter', async () => { const a = await estado(); await olhar(); for (let i = 0; i < 3; i++) { await p.keyboard.press('Enter'); await p.waitForTimeout(120); } const x = await parada(500), d = await estado(); diz('Enter abre parágrafo novo', d.par === a.par + 3, a.par + ' e ' + d.par); diz('Enter não trava', x < 400, x + ' ms'); console.log('     maior parada', x, 'ms'); });
await passo('colar 600 parágrafos', async () => {
  const a = await estado(); await olhar();
  await p.evaluate(() => { const dt = new DataTransfer(), h = Array.from({ length: 600 }, (_, i) => `<p>Parágrafo colado número ${i}, com <b>negrito</b> e o texto da conferência da colheita do turno.</p>`).join(''); dt.setData('text/html', h); dt.setData('text/plain', 'x'); document.querySelector('.dc-texto').dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); });
  await p.waitForFunction(() => document.querySelector('.dc-texto').textContent.includes('Parágrafo colado número 599')); const x = await parada(1500), d = await estado();
  diz('colar não trava', x < 1500, x + ' ms'); console.log('     maior parada', x, 'ms'); diz('entraram 600 parágrafos', d.par >= a.par + 599 && d.par <= a.par + 601, a.par + ' e ' + d.par); diz('ganhou folhas', d.vaos > a.vaos + 10, a.vaos + ' e ' + d.vaos); await foto('colado');
  await p.keyboard.press('Control+z'); await p.waitForTimeout(1200); const z = await estado(); diz('desfazer volta como era', z.par === a.par && z.vaos === a.vaos, JSON.stringify([a, z]));
});
if (!CEL) await passo('salvar', async () => { await p.waitForTimeout(1500); await olhar(); await p.click('.tab:has-text("Arquivo")'); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.ribbon [data-cmd="arquivo.exportarWord"], .ribbon [data-cmd="arquivo.salvarWord"]').first().click()]); const f = await d.path(), x = await parada(300); diz('salva o Word', statSync(f).size > 50000, statSync(f).size); diz('salvar não trava', x < 900, x + ' ms'); console.log('     maior parada', x, 'ms'); });
await fim();
