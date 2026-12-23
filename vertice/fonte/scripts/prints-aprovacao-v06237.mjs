/* Vértice Docs — telas de "antes" (v0.6.233) e a folha impressa (antes e depois) das páginas de aprovação da v0.6.234 a v0.6.237. As outras de "depois" saem
   dos testes com FOTOS=<pasta> (testar-dinamica-3 e -cel, testar-recolher-titulos, testar-notas-fim, testar-tabela-dentro, testar-excel-antigo2). Dados inventados.
   Uso: DIST=<dist da v0.6.233> node scripts/_rodar.mjs prints-aprovacao-v06237 <pasta> a   (e, com o dist novo, "d") */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [BASE, PASTA, L = 'a'] = process.argv.slice(2), tmp = mkdtempSync(join(tmpdir(), 'pr37-'));
const am = (n) => new URL('../testes/amostras/' + n, import.meta.url).pathname;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pg = async (cel) => { const ctx = await nav.newContext({ viewport: cel ? { width: 390, height: 844 } : { width: 1366, height: 900 }, reducedMotion: 'reduce' }); await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; }); const p = await ctx.newPage(); p.setDefaultTimeout(15000); return p; };
const word = async (p, arq) => { await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.tab:has-text("Arquivo")'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]); await fc.setFiles(arq); await p.waitForTimeout(2500); await p.click('.tab:has-text("Página Inicial")'); };
const excel = async (p, arq) => { await p.goto(BASE + '#/'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', arq); await p.waitForSelector('[data-excel-abrir]'); };
const foto = (p, n) => p.screenshot({ path: `${PASTA}/${L}-${n}.png` });
const passo = async (n, f) => { try { await f(); console.log('ok', n); } catch (e) { console.log('NÃO', n, String(e.message).split('\n')[0]); } };
await passo('imprimir notas', async () => {
  const arq = join(tmp, 'rod.docx'); execFileSync('python3', [new URL('./apoio-teste/notasFimDocx.py', import.meta.url).pathname, arq, 'sec']);
  const p = await pg(); await word(p, arq); await p.evaluate(() => { const n = document.querySelectorAll('.dc-nt')[14]; if (n) n.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(500); await foto(p, 'notas-tela');
  await p.evaluate(() => { window.print = () => { window.__imp = 1; }; }); await p.click('.tab:has-text("Arquivo")'); await p.locator('.ribbon [data-cmd="arquivo.imprimir"]').first().click(); await p.waitForTimeout(900); await p.locator('.janela .btn.primary').last().click({ timeout: 1500 }).catch(() => {}); await p.waitForFunction(() => window.__imp);
  await p.emulateMedia({ media: 'print' }); await p.pdf({ path: join(tmp, 'f.pdf'), preferCSSPageSize: true, printBackground: true }); execFileSync('pdftoppm', ['-r', '60', '-png', join(tmp, 'f.pdf'), `${PASTA}/${L}-impresso`]); });
if (L === 'a') {
  await passo('títulos', async () => { const p = await pg(); await word(p, am('amostra-titulos.docx')); await foto(p, 'titulos'); });
  await passo('dinâmica', async () => { const p = await pg(); await excel(p, am('amostra-dinamica.xlsx')); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700); await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator('[data-cmd="dados.dinamica"]').first().click(); await p.waitForSelector('[data-din-painel]'); for (const n of ['Talhão', 'Peso (kg)']) await p.locator(`[data-din-campo="${n}"]`).click(); await p.waitForTimeout(500); await p.locator('[data-din-painel]').getByText('Talhão', { exact: true }).last().click(); await p.waitForTimeout(400); await foto(p, 'dinamica'); });
  await passo('xls', async () => { const p = await pg(); await excel(p, am('amostra-antigos2.xls')); await p.waitForTimeout(400); await foto(p, 'xls-relatorio'); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(900); for (const [a, n] of [['Dados', 'xls-dados'], ['Gráficos', 'xls-graficos']]) { await p.locator('.pl-aba', { hasText: a }).first().click(); await p.waitForTimeout(700); await foto(p, n); } });
}
await nav.close();
