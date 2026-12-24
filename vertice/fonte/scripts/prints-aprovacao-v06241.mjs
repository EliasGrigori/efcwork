/* Vértice Docs — telas de "antes" (v0.6.237) e algumas de "depois" das páginas de aprovação da v0.6.238 a v0.6.241. As outras de "depois" saem dos testes com
   FOTOS=<pasta> (testar-funcoes-novas, testar-hipoteses e -cel, testar-protecao-planilha e -cel). Dados inventados.
   Uso: DIST=<dist da v0.6.237> node scripts/_rodar.mjs prints-aprovacao-v06241 <pasta> a   (e, com o dist novo, "d") */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [BASE, PASTA, L = 'a'] = process.argv.slice(2), tmp = mkdtempSync(join(tmpdir(), 'pr41-')), arq = join(tmp, 'Financiamento.xlsx');
execFileSync('python3', ['-c', `import openpyxl,sys
w=openpyxl.Workbook(); s=w.active; s.title='Trator'
for r in [['Valor do trator',180000],['Juro ao mês',0.012],['Parcelas',48],['Parcela',None],['Custo por ano',None],['Taxa de retorno',None],[],['Fluxo',-180000,60000,72000,80000]]: s.append(r)
s.column_dimensions['A'].width=22
for c in 'BCDE': s.column_dimensions[c].width=16
w.save(sys.argv[1])`, arq]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const pg = async () => { const ctx = await nav.newContext({ viewport: { width: 1366, height: 800 }, reducedMotion: 'reduce' }); await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; }); const p = await ctx.newPage(); p.setDefaultTimeout(15000); return p; };
const excel = async (p, a) => { await p.goto(BASE + '#/'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', a); await p.waitForSelector('[data-excel-abrir]'); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(6500); };
const foto = (p, n) => p.screenshot({ path: `${PASTA}/${L}-${n}.png` }), por = async (p, c, t) => { await p.locator('.pl-nome').fill(c); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(150); await p.keyboard.type(t); await p.waitForTimeout(200); await p.keyboard.press('Escape'); await p.locator('.pl-nome').fill(c); await p.locator('.pl-nome').press('Enter'); await p.locator('.pl-fx-campo').click(); await p.keyboard.type(t); await p.keyboard.press('Enter'); await p.waitForTimeout(300); };
const passo = async (n, f) => { try { await f(); console.log('ok', n); } catch (e) { console.log('NÃO', n, String(e.message).split('\n')[0]); } };
await passo('contas', async () => { const p = await pg(); await excel(p, arq); await por(p, 'B4', '=PGTO(B2;B3;-B1)'); await por(p, 'B5', '=PGTOJURACUM(B2;B3;B1;1;12;0)'); await por(p, 'B6', '=TIR(B8:E8)'); await p.waitForTimeout(5500); await foto(p, 'contas'); await p.click('.tab:has-text("Dados")'); await p.waitForTimeout(300); await foto(p, 'dados'); await p.click('.tab:has-text("Revisão")'); await p.waitForTimeout(300); await foto(p, 'revisao'); });
await passo('ajuda', async () => { const p = await pg(); await excel(p, arq); await p.locator('.pl-nome').fill('K9'); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(500); await p.keyboard.type('=PROCX(', { delay: 40 }); await p.waitForTimeout(600); await foto(p, 'ajuda'); });
await passo('tabela na célula', async () => { const p = await pg(); await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); const rapida = async (k) => { await p.click('.tab:has-text("Inserir")'); await p.waitForTimeout(200); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.click('.rb-lista [data-cmd="inserir.tabelaRapida"]'); await p.waitForSelector('[data-janela-rapidas]', { timeout: 4000 }); await p.click(`[data-rapida="${k}"]`); await p.waitForTimeout(500); }; await p.locator('.dc-texto').first().click(); await p.keyboard.type('Ficha do talhão'); await p.keyboard.press('Enter'); await rapida('registro'); for (let i = 0; i < 11; i++) await p.keyboard.press('Tab'); await p.waitForTimeout(200); await p.click('.tab:has-text("Inserir")'); await p.waitForTimeout(200); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.locator('[data-grade-tabela] button').nth(11).click(); await p.waitForTimeout(400); await p.keyboard.type('Peso'); await p.keyboard.press('Tab'); await p.keyboard.type('12,4'); await p.waitForTimeout(400); await foto(p, 'tabela-celula'); });
await nav.close();
