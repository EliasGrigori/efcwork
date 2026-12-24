/* Vértice Docs — telas de "antes" (v0.6.241) e de "depois" das páginas de aprovação da v0.6.242 a v0.6.245. As outras de "depois" saem dos testes com
   FOTOS=<pasta> (testar-protecao-2, testar-salvar-ods, testar-funcoes-365, testar-estabilidade-2 e os -cel). Dados inventados.
   Uso: DIST=<dist da v0.6.241> node scripts/_rodar.mjs prints-aprovacao-v06245 <pasta> a   (e, com o dist novo, "d") */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const [BASE, PASTA, L = 'a'] = process.argv.slice(2), tmp = mkdtempSync(join(tmpdir(), 'pr45-')), arq = join(tmp, 'Colheita.xlsx');
execFileSync('python3', ['-c', `import openpyxl,sys
w=openpyxl.Workbook(); s=w.active; s.title='Colheita'
for r in [['Setor','Fruta','Mês','Caixas','Etiqueta'],['Packing','Mamão','jan',10,'T12-A lote 7'],['Campo','Mamão','jan',5,'T3-B lote 18'],['Packing','Acerola','fev',7,'T4-A lote 9'],['Campo','Acerola','jan',3,'T21-C lote 40'],['Packing','Mamão','fev',4,'T8-A lote 2'],['Campo','Mamão','fev',6,'T5-B lote 11']]: s.append(r)
s.column_dimensions['E'].width=15; s.column_dimensions['G'].width=16; w.save(sys.argv[1])`, arq]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 760 }, reducedMotion: 'reduce' }); await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000); await p.goto(BASE + '#/'); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', arq); await p.waitForSelector('[data-excel-abrir]'); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(6500);
const foto = async (n) => { await p.waitForTimeout(400); await p.screenshot({ path: `${PASTA}/${L}-${n}.png` }); console.log('ok', n); }, cx = p.locator('.pl-nome'), aba = async (t) => { await p.click(`.tab:has-text("${t}")`); await p.waitForTimeout(300); };
const por = async (c, t) => { await cx.fill(c); await cx.press('Enter'); await p.waitForTimeout(250); await p.locator('.pl-fx-campo').click(); await p.keyboard.type(t); await p.keyboard.press('Enter'); await p.waitForTimeout(300); };
const passo = async (n, f) => { try { await f(); } catch (e) { console.log('NÃO', n, String(e.message).split('\n')[0]); } };
await passo('arquivo', async () => { await aba('Arquivo'); await foto('arquivo'); });
await passo('formulas', async () => { await aba('Fórmulas'); await foto('formulas'); await aba('Página Inicial'); });
await passo('contas', async () => { await por('G2', '=AGRUPARPOR(B2:B7;D2:D7;SOMA)'); await por('G8', '=PIVOTAR(A2:A7;C2:C7;D2:D7;SOMA)'); await por('G15', '=REGEXEXTRACT(E2;"[0-9]+$")'); await p.waitForTimeout(5500); await foto('contas365'); });
await passo('proteger', async () => { await aba('Revisão'); await p.click('.ribbon button:has-text("Proteger Planilha")'); await foto('proteger'); });
await nav.close();
