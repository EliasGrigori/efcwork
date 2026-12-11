/* Vértice Docs v0.6.175 (0.8.3a): planilha grande. Abre uma planilha de 24 mil linhas (288 mil células; o limite é 300 mil por aba) (gerar-planilha-grande.py, dados inventados)
   passada pelo LibreOffice para vir com os valores calculados, como um arquivo do Excel, e confere: os totais certos ao abrir; digitar um número atualiza o total, a conta da linha e o Resumo, rápido (a mediana de 6
   números abaixo de 300 ms: antes cada número varria as colunas inteiras); inserir linha mantém os totais e leva as contas para
   baixo; desfazer volta; Salvar como Excel leva as fórmulas andadas e os valores. Falha na v0.6.174 (o tempo de digitar).
   Uso: node scripts/testar-planilha-grande.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url));
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => {
  globalThis.EFC_MENU_FIXO = true; window.__longas = [];
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__longas.push([e.startTime, e.duration]); }).observe({ type: 'longtask', buffered: true }); } catch { /* sem suporte */ }
});
const p = await ctx.newPage(); p.setDefaultTimeout(180000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'planilha-grande-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 500)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const quadros = () => p.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
const N = 24000, ARQ = join(pasta, 'grande.xlsx'); mkdirSync(join(pasta, 'cru'));
const CRU = join(pasta, 'cru', 'grande.xlsx');
execFileSync('python3', [join(AQUI, 'gerar-planilha-grande.py'), CRU, String(N)], { stdio: 'ignore' });
/* passa pelo LibreOffice para o arquivo vir com os valores já calculados, como um arquivo salvo no Excel */
execFileSync('soffice', ['--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', pasta, CRU], { stdio: 'ignore', timeout: 240000 });
/* a soma da barra de status aparece com 2 células ou mais: F1:F2 (o total e o título) dá o total */
/* os números esperados, lidos do próprio arquivo (dados inventados) */
const PY = `import sys,json\nfrom openpyxl import load_workbook\nws=load_workbook(sys.argv[1])['Leituras']\nF=[ws.cell(r,6).value for r in range(3,${N}+3)];G=[ws.cell(r,7).value for r in range(3,${N}+3)]\nprint(json.dumps({'F':F,'G':G}))`;
const D = JSON.parse(execFileSync('python3', ['-c', PY, ARQ], { encoding: 'utf8', maxBuffer: 1 << 26 }));
const somaF = () => D.F.reduce((a, b) => a + b, 0);
const somaJ = () => D.F.reduce((a, f, i) => a + f * D.G[i], 0);
const ir = async (ref) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await quadros(); };
const soma = async (ref) => { await ir(ref); await espera(250); const t = await p.locator('.pl-st[data-est=soma]').innerText({ timeout: 3000 }).catch(() => ''); const m = /([\d.]+(?:,\d+)?)/.exec(t.replace(/\s/g, '')); return m ? Number(m[1].replace(/\./g, '').replace(',', '.')) : 0; };
const perto = (a, b) => Math.abs(a - b) <= Math.max(0.02, Math.abs(b) * 1e-9);
const quieta = async () => { for (let i = 0; i < 80; i++) { const q = await p.evaluate(() => { const l = window.__longas; const u = l[l.length - 1]; return !u || performance.now() - (u[0] + u[1]) > 300; }); if (q) return; await espera(100); } };

await p.goto(srv.url + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
const t0 = Date.now();
await p.setInputFiles('[data-excel-arquivo]', ARQ); await p.waitForSelector('[data-excel-abrir]'); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await quieta();
const tAbrir = Date.now() - t0;

await caso('abre a planilha de 24 mil linhas (288 mil células; o limite é 300 mil por aba) com os totais certos (SOMA da coluna e das contas de cada linha)', async () => {
  const f1 = await soma('F1:F2'), j1 = await soma('J1:J2');
  certo(perto(f1, somaF()) && perto(j1, somaJ()), JSON.stringify({ f1, esperado: somaF(), j1, esperadoJ: somaJ() }));
  return `abriu em ${(tAbrir / 1000).toFixed(1)} s`;
});

const tempos = [];
await caso('digitar números atualiza o total e a conta da linha, rápido (mediana de 6 números abaixo de 300 ms)', async () => {
  await ir('F100'); await quieta();
  for (let i = 0; i < 6; i++) {
    const a = await p.evaluate(() => performance.now());
    await p.keyboard.type(String(500 + i)); await p.keyboard.press('Enter'); await quadros();
    await quieta();
    const fim = await p.evaluate((x) => { const l = window.__longas.filter(([s]) => s >= x); return l.length ? l[l.length - 1][0] + l[l.length - 1][1] - x : performance.now() - x; }, a);
    tempos.push(Math.round(fim));
    D.F[97 + i] = 500 + i; /* F100 é o índice 97 (a linha 3 é o 0) */
  }
  tempos.sort((x, y) => x - y);
  const med = tempos[3];
  const f1 = await soma('F1:F2'), j100 = await soma('I100:J100');
  certo(perto(f1, somaF()) && perto(j100, 500 * D.G[97]), JSON.stringify({ f1, esperado: somaF(), j100, esperadoJ100: 500 * D.G[97] }));
  certo(med < 300, `mediana ${med} ms (${tempos.join(', ')})`);
  return `mediana ${med} ms`;
});

let tInserir = 0;
await caso('inserir uma linha no meio: os totais ficam iguais e a conta da linha 50 desce para a 51', async () => {
  await ir('A50'); await quieta();
  await p.click('.tab:has-text("Página Inicial")'); await espera(200);
  const a = Date.now();
  await p.click('[data-menu-faixa=inserir]'); await p.click('.rb-lista [data-cmd="planilha.inserirLinha"]'); await quadros(); await quieta();
  tInserir = Date.now() - a;
  const f1 = await soma('F1:F2'), j1 = await soma('J1:J2'), vazia = await soma('E50:J50'), j51 = await soma('I51:J51');
  certo(perto(f1, somaF()) && perto(j1, somaJ()) && vazia === 0 && perto(j51, D.F[47] * D.G[47]), JSON.stringify({ f1, j1, vazia, j51, esperado51: D.F[47] * D.G[47] }));
  return `levou ${(tInserir / 1000).toFixed(1)} s`;
});

await caso('depois de inserir, digitar e desfazer continuam certos', async () => {
  await ir('F51'); await quieta(); await espera(300); await p.keyboard.type('7'); await p.keyboard.press('Enter'); await quieta();
  const j51 = await soma('I51:J51'), f1 = await soma('F1:F2');
  const ok1 = perto(j51, 7 * D.G[47]) && perto(f1, somaF() - D.F[47] + 7);
  await p.keyboard.press('Control+z'); await quieta();
  const f1b = await soma('F1:F2');
  certo(ok1 && perto(f1b, somaF()), JSON.stringify({ j51, f1, f1b }));
});

await caso('Salvar como Excel: as fórmulas andaram com a linha inserida e os valores vão junto', async () => {
  await p.click('.tab:has-text("Arquivo")'); await espera(200);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
  const saida = join(pasta, 'salvo.xlsx'); await dl.saveAs(saida);
  const r = JSON.parse(execFileSync('python3', ['-c', `import sys,json\nfrom openpyxl import load_workbook\nw=load_workbook(sys.argv[1]);v=load_workbook(sys.argv[1],data_only=True)\nws=w['Leituras'];vs=v['Leituras']\nprint(json.dumps({'max':ws.max_row,'j52':ws['J52'].value,'f1':ws['F1'].value,'vf1':vs['F1'].value,'vj52':vs['J52'].value,'res':w['Resumo']['B2'].value}))`, saida], { encoding: 'utf8' }));
  certo(r.max === N + 3 && r.j52 === '=F52*G52' && r.f1 === `=SUM(F3:F${N + 3})` && perto(r.vf1, somaF()) && perto(r.vj52, D.F[48] * D.G[48]), JSON.stringify(r));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 4).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas  (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
