/* Vértice Docs v0.6.172 (0.8.2a): documento grande. Abre um Word de ~60 páginas (gerar-doc-grande.py, dados inventados),
   confere que escrever no meio não trava (as folhas esperam a pausa), que o parágrafo que passa de uma folha para a outra
   quebra no lugar certo (antes caía inteiro na 1.ª folha, por cima do rodapé), que comentários e tabelas continuam certos
   depois de escrever, Enter, Ctrl+Z e Salvar como Word. Falha na v0.6.171.
   Uso: node scripts/testar-doc-grande.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url));
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => {
  globalThis.EFC_MENU_FIXO = true; window.__eventos = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__eventos.push([e.name, Math.round(e.duration), Math.round(e.startTime)]); }).observe({ type: 'event', buffered: true, durationThreshold: 16 }); } catch { /* sem suporte */ }
});
const p = await ctx.newPage(); p.setDefaultTimeout(60000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'doc-grande-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const folhas = () => p.evaluate(() => Math.max(0, ...[...document.body.innerText.matchAll(/Página \d+ de (\d+)/g)].map((m) => Number(m[1]))));
const ARQ = join(pasta, 'grande.docx');
execFileSync('python3', [join(AQUI, 'gerar-doc-grande.py'), ARQ, '60'], { stdio: 'ignore' });

await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.tab:has-text("Arquivo")');
const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
const t0 = Date.now(); await fc.setFiles(ARQ);
await p.waitForFunction(() => Math.max(0, ...[...document.body.innerText.matchAll(/Página \d+ de (\d+)/g)].map((m) => Number(m[1]))) > 30, null, { timeout: 120000 });
const tAbrir = Date.now() - t0; await espera(1500);
const N0 = await folhas();

await caso('o Word grande abre com todas as folhas', async () => { certo(N0 >= 50 && N0 <= 70, JSON.stringify({ N0, tAbrir })); return `${N0} folhas em ${(tAbrir / 1000).toFixed(1)} s`; });

/* um parágrafo que passa de uma folha para a outra */
const quebra = () => p.evaluate(() => {
  const s = document.querySelector('.dc-texto .dc-p span.dc-vao'); if (!s) return null;
  const par = s.closest('.dc-p'); let antes = 0; const w = document.createTreeWalker(par, 4); let x;
  while ((x = w.nextNode())) { if (s.compareDocumentPosition(x) & 4) break; antes += x.data.length; }
  return { antes, total: par.textContent.length };
});
await caso('o parágrafo que passa para a folha seguinte quebra no meio, no lugar da linha (não fica inteiro por cima do rodapé)', async () => {
  const q = await quebra();
  const rod = await p.evaluate(() => { const s = document.querySelector('.dc-texto .dc-p span.dc-vao'); const par = s.closest('.dc-p'); const r = document.createRange(); r.setStartBefore(par.firstChild); r.setEndBefore(s); const rs = [...r.getClientRects()]; const fim = Math.max(...rs.map((x) => x.bottom)); const folha = [...document.querySelectorAll('.dc-folha')].find((f) => { const b = f.getBoundingClientRect(); return b.top <= fim && b.bottom >= fim; }); const rd = folha && folha.querySelector('.dc-rod'); return { fimTexto: Math.round(fim), topoRodape: rd ? Math.round(rd.getBoundingClientRect().top) : null }; });
  certo(q && q.antes > 20 && q.antes < q.total - 20 && rod.topoRodape && rod.fimTexto < rod.topoRodape, JSON.stringify({ q, rod }));
  return `${q.antes} de ${q.total} letras na 1.ª folha`;
});

/* escrever no meio */
let alvo = null;
for (const k of [0.5, 0.55, 0.45, 0.6, 0.4]) {
  await p.evaluate((f) => { const a = document.querySelector('.dc-area'); a.scrollTop = a.scrollHeight * f; }, k); await espera(600);
  alvo = await p.evaluate(() => { const ps = [...document.querySelectorAll('.dc-texto > .dc-p')].filter((e) => { const r = e.getBoundingClientRect(); return r.top > 250 && r.bottom < 700 && e.textContent.length > 60 && !e.querySelector('.dc-vao'); }); if (!ps.length) return null; const r = ps[0].getBoundingClientRect(); return { x: r.left + 30, y: r.top + 6 }; });
  if (alvo) break;
}
await p.mouse.click(alvo.x, alvo.y); await p.keyboard.press('Home'); await espera(400);
await caso('escrever no meio de um documento grande não trava (cada tecla bem abaixo de 0,1 s)', async () => {
  const t = await p.evaluate(() => performance.now());
  await p.keyboard.type('Leitura conferida pela equipe de teste. ', { delay: 30 });
  const ev = await p.evaluate((t1) => window.__eventos.filter(([n, , s]) => s >= t1 && ['keydown', 'keypress', 'beforeinput', 'input'].includes(n)).map(([, d]) => d).sort((a, b) => a - b), t);
  const med = ev.length ? ev[Math.floor(ev.length / 2)] : 0;
  certo(med < 64, JSON.stringify({ n: ev.length, mediana: med, pior: ev[ev.length - 1] }));
  return `mediana ${med} ms por tecla (antes, uns 96 ms)`;
});

await caso('depois da pausa as folhas se arrumam (a quebra continua no meio do parágrafo) e o texto escrito está lá', async () => {
  await espera(900);
  const q = await quebra(), n = await folhas();
  const tem = await p.evaluate(() => document.querySelector('.dc-texto').textContent.includes('conferida pela equipe de teste.'));
  const trecho = await p.evaluate(() => { const t = document.querySelector('.dc-texto').textContent; const i = t.indexOf('conferida pela'); return i < 0 ? 'NADA' : t.slice(i, i + 60); });
  certo(q && q.antes > 20 && q.antes < q.total - 20 && Math.abs(n - N0) <= 1 && tem, JSON.stringify({ q, n, N0, tem, trecho }));
});

await caso('comentários e tabelas continuam com o desenho certo depois de escrever antes deles', async () => {
  const r = await p.evaluate(() => {
    const com = [...document.querySelectorAll('.dc-texto .dc-com')].filter((e) => e.textContent.trim().length > 0).length;
    const tds = [...document.querySelectorAll('.dc-texto table td')].slice(0, 40), comEstilo = tds.filter((td) => td.style.cssText.length > 0).length;
    return { com, tds: tds.length, comEstilo };
  });
  certo(r.com > 10 && r.tds >= 20 && r.comEstilo === r.tds, JSON.stringify(r));
  return `${r.com} trechos comentados pintados; ${r.comEstilo} células com o desenho`;
});

await caso('Enter no meio põe parágrafo novo e as folhas se arrumam na hora; Ctrl+Z volta tudo', async () => {
  const antes = await p.$$eval('.dc-texto > .dc-p', (l) => l.length);
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Enter'); await espera(120); }
  const depois = await p.$$eval('.dc-texto > .dc-p', (l) => l.length);
  for (let i = 0; i < 12; i++) { await p.keyboard.press('Control+z'); await espera(80); }
  await espera(1000);
  const volta = await p.$$eval('.dc-texto > .dc-p', (l) => l.length);
  const tem = await p.evaluate(() => document.querySelector('.dc-texto').textContent.includes('conferida pela equipe de teste.'));
  certo(depois === antes + 3 && volta === antes && !tem && (await folhas()) === N0, JSON.stringify({ antes, depois, volta, tem }));
});

await caso('Salvar como Word com o documento grande', async () => {
  await p.click('.tab:has-text("Arquivo")');
  const t = Date.now();
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, 'salvo.docx'); await d.saveAs(arq);
  const ms = Date.now() - t;
  const n = execFileSync('python3', ['-c', 'import sys,zipfile,re; x=zipfile.ZipFile(sys.argv[1]).read("word/document.xml").decode(); print(len(re.findall("<w:tbl>",x)), len(re.findall("commentRangeStart",x)), len(re.findall("<m:oMath>",x)))', arq], { encoding: 'utf8' }).trim().split(' ').map(Number);
  certo(n[0] >= 15 && n[1] >= 20 && n[2] >= 5, JSON.stringify({ n, ms }));
  return `${n[0]} tabelas, ${n[1]} comentários, ${n[2]} equações; ${ms} ms`;
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
