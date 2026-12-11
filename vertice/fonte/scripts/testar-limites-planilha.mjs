/* Vértice Docs v0.6.177 (0.8.3c): limites da Planilha fechados e revisão das abas.
   L-06: a aba abre onde estava no Excel (rolada até a célula do canto, com a célula escolhida); L-10 (zoom): abre com o zoom da aba
   e o arquivo salvo leva a mesma vista de volta (também com painel congelado). Abas da Planilha em 1366 e 1920 px, claro e escuro,
   sem nada no "Mais" e sem passar da largura; 390 px sem passar da tela; os ícones da formatação condicional na impressão e no PDF.
   Falha na v0.6.176 (abria no começo, com 100%).
   Uso: node scripts/testar-limites-planilha.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'limites-planilha-'));
let p = null;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; if (p) await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 500)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const ARQ = join(pasta, 'vista.xlsx');
execFileSync('python3', ['-c', `import sys
from openpyxl import Workbook
w = Workbook(); a = w.active; a.title = 'Leituras'
for r in range(1, 301):
    a.cell(r, 1, f'Linha {r}'); a.cell(r, 2, r * 3); a.cell(r, 3, r % 7)
a.sheet_view.topLeftCell = 'A40'; a.sheet_view.zoomScale = 80
a.sheet_view.selection[0].activeCell = 'C45'; a.sheet_view.selection[0].sqref = 'C45:C47'
b = w.create_sheet('Congelada')
for r in range(1, 201): b.cell(r, 1, r); b.cell(r, 2, 'x')
b.freeze_panes = 'A2'; b.sheet_view.pane.topLeftCell = 'A120'; b.sheet_view.zoomScale = 125
w.save(sys.argv[1])`, ARQ]);

const ctx = await nav.newContext({ viewport: { width: 1366, height: 800 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
p = await ctx.newPage(); p.setDefaultTimeout(30000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
const estado = () => p.evaluate(() => ({ nome: document.querySelector('.pl-nome').value, zoom: (document.querySelector('.pl-zoom') || {}).innerText || '', topo: document.querySelector('.pl-rol').scrollTop }));
await p.goto(srv.url + '#/'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', ARQ); await p.waitForSelector('[data-excel-abrir]');
await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(1500);

await caso('L-06 e L-10: a aba abre rolada até a linha 40, com C45:C47 escolhidas e o zoom de 80% que veio do Excel', async () => {
  const e = await estado();
  certo(/C45/.test(e.nome) && /80\s*%/.test(e.zoom) && e.topo > 300, JSON.stringify(e));
  return `caixa de nome ${e.nome}, ${e.zoom.replace(/\s+/g, ' ').trim()}, rolada ${Math.round(e.topo)} px`;
});

await caso('a aba com painel congelado abre rolada até a linha 120, com a linha 1 parada em cima', async () => {
  await p.locator('.pl-abas').locator('text="Congelada"').click(); await p.waitForTimeout(900);
  const e = await estado();
  certo(e.topo > 1500, JSON.stringify(e));
});

await caso('Salvar como Excel leva a vista de volta (canto, célula escolhida e zoom de cada aba)', async () => {
  await p.locator('.pl-abas').locator('text="Leituras"').click(); await p.waitForTimeout(500);
  await p.click('.tab:has-text("Arquivo")'); await p.waitForTimeout(200);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
  const s = join(pasta, 'salvo.xlsx'); await dl.saveAs(s);
  const r = JSON.parse(execFileSync('python3', ['-c', `import sys,json\nfrom openpyxl import load_workbook\nw=load_workbook(sys.argv[1]);a=w['Leituras'];b=w['Congelada']\nprint(json.dumps({'tl':a.sheet_view.topLeftCell,'z':a.sheet_view.zoomScale,'at':a.sheet_view.selection[0].activeCell,'sq':a.sheet_view.selection[0].sqref,'bz':b.sheet_view.zoomScale,'btl':b.sheet_view.pane.topLeftCell if b.sheet_view.pane else None,'bcong':b.sheet_view.pane.ySplit if b.sheet_view.pane else None}))`, s], { encoding: 'utf8' }));
  certo(r.tl === 'A40' && r.z === 80 && r.at === 'C45' && r.sq === 'C45:C47' && r.bz === 125 && r.btl === 'A120' && r.bcong === 1, JSON.stringify(r));
});
await caso('os ícones da formatação condicional saem na impressão e no PDF (antes só na tela)', async () => {
  const AM = join(new URL('.', import.meta.url).pathname, '../testes/amostras/amostra-v06176.xlsx');
  await p.goto(srv.url + '#/'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', AM); await p.waitForSelector('[data-excel-abrir]');
  await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(1200);
  await p.click('.tab:has-text("Arquivo")'); await p.waitForTimeout(200); await p.locator('.ribbon [data-cmd="arquivo.imprimir"]').first().click();
  await p.waitForSelector('[data-imp-pdf]'); await p.waitForTimeout(800);
  const n = await p.evaluate(() => [...document.querySelectorAll('.janela svg image')].filter((i) => /^data:image\/png/.test(i.getAttribute('href') || '')).length);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.click('[data-imp-pdf]')]);
  const pdf = join(pasta, 'icones.pdf'); await dl.saveAs(pdf);
  const imgs = Number(execFileSync('python3', ['-c', 'import sys\nfrom pypdf import PdfReader\nr=PdfReader(sys.argv[1])\nprint(sum(len(pg.images) for pg in r.pages))', pdf], { encoding: 'utf8' }).trim());
  await p.keyboard.press('Escape');
  certo(n >= 5 && imgs >= 1, JSON.stringify({ naPrevia: n, imagensNoPdf: imgs }));
  return `${n} ícones na prévia, ${imgs} figura(s) no PDF`;
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 4).join(' | ')); });
await ctx.close(); p = null;

const res = [];
for (const [w, h] of [[1366, 800], [1920, 1080]]) for (const tema of ['claro', 'escuro']) {
  const c2 = await nav.newContext({ viewport: { width: w, height: h } }); await c2.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c2.newPage(); q.setDefaultTimeout(20000);
  await q.goto(srv.url + '#/planilha'); await q.click('[data-novo=planilha]'); await q.waitForSelector('.pl-cv');
  if (tema === 'escuro') { await q.click('[data-tema-botao]'); await q.waitForTimeout(300); }
  for (const a of await q.$$eval('.tab', (l) => l.map((t) => t.textContent.trim()))) {
    await q.click(`.tab:has-text("${a}")`); await q.waitForTimeout(200);
    const r = await q.evaluate(() => { const rb = document.querySelector('.ribbon'); return { mais: !!document.querySelector('.rb-mais-area'), passa: rb.scrollWidth > rb.clientWidth + 1 }; });
    if (r.mais || r.passa) res.push(`${w} ${tema} ${a}${r.mais ? ' MAIS' : ''}${r.passa ? ' PASSA' : ''}`);
  }
  await c2.close();
}
await caso('abas da Planilha em 1366 e 1920 px, claro e escuro: nada vai para o "Mais" e nada passa da largura', async () => { certo(!res.length, res.join(' | ')); });
await caso('no celular (390 px) as abas da Planilha abrem sem passar da tela', async () => {
  const c3 = await nav.newContext({ viewport: { width: 390, height: 844 } }); const q = await c3.newPage(); q.setDefaultTimeout(20000);
  await q.goto(srv.url + '#/planilha'); await q.click('[data-novo=planilha]'); await q.waitForSelector('.pl-cv');
  await q.click('button:has-text("Abas")'); await q.waitForTimeout(300);
  const abas = await q.$$eval('.tab', (l) => l.map((t) => t.textContent.trim())), passam = [];
  for (const a of abas) { await q.click(`.tab:has-text("${a}")`).catch(() => {}); await q.waitForTimeout(150); const sw = await q.evaluate(() => document.documentElement.scrollWidth); if (sw > 391) passam.push(a + ' ' + sw); }
  await c3.close();
  certo(abas.length >= 8 && !passam.length, JSON.stringify({ abas: abas.length, passam }));
  return `${abas.length} abas`;
});
console.log(`\n${ok} ok, ${falhas} falhas  (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
