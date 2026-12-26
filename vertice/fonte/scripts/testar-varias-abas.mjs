/* v0.6.258: somar várias abas digitando e com Shift + clique nas abas, cálculo iterativo, conta com outro arquivo, mar/2026.
   Dados inventados. CEL=1: 390 × 844 com toque. Uso: node scripts/_rodar.mjs testar-varias-abas */
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { comecar } from './ferramentas/base.mjs';
const { CEL, p, diz, passo, foto, abrir, ir, comando, valor, fim } = await comecar({ h: 720 }), arq = join(mkdtempSync(join(tmpdir(), 'va-')), 'Colheita por mes.xlsx');
execFileSync('python3', ['-c', `import sys,openpyxl
from openpyxl.styles import Font,PatternFill
w=openpyxl.Workbook(); w.remove(w.active)
for i,m in enumerate(('Jan','Fev','Mar','Abr')):
    s=w.create_sheet(m); s.append(['Talhão','Caixas']); [s.append([f'T{k}',(i+1)*10+k]) for k in range(1,5)]; s.column_dimensions['A'].width=14
    for c in ('A1','B1'): s[c].font=Font(bold=True,color='FFFFFF'); s[c].fill=PatternFill('solid',fgColor='1F4E78')
t=w.create_sheet('Total'); t.append(['Talhão','Total do ano']); [t.append([f'T{k}']) for k in range(1,5)]; t.column_dimensions['A'].width=18; t.column_dimensions['B'].width=18
for c in ('A1','B1'): t[c].font=Font(bold=True,color='FFFFFF'); t[c].fill=PatternFill('solid',fgColor='1F4E78')
w.active=4; w.save(sys.argv[1])`, arq]);
const lido = async (ref) => { await ir(ref); return p.evaluate(() => { const e = document.querySelector('[data-valor-ativo]') || document.querySelector('.pl-fx-txt'); return e ? e.textContent : ''; }); };
await abrir(arq, '.pl-cv'); if (await p.locator('[data-aba="Total"]').count()) await p.locator('[data-aba="Total"]').click();
const digitar = async (ref, t) => { await ir(ref); await p.locator('.pl-cv').first().focus().catch(() => {}); await p.keyboard.type(t); };
await passo('digitando', async () => { await digitar('B2', '=SOMA(Jan:Abr!B2)'); await foto('digitando'); await p.keyboard.press('Enter'); await p.waitForTimeout(300); const t = await lido('B2'); diz('a fórmula com várias abas fica como foi escrita', /=SOMA\(Jan:Abr!B2\)/.test(t), t); const v = await valor('B2'); diz('soma as quatro abas', v === '104', v); });
if (!CEL) await passo('Shift + clique', async () => {
  await digitar('B3', '=SOMA('); await p.locator('[data-aba="Jan"]').click(); await p.locator('[data-aba="Abr"]').click({ modifiers: ['Shift'] }); await p.waitForTimeout(200);
  diz('as abas de Jan a Abr ficam marcadas juntas', await p.locator('.pl-aba.junta').count() === 4, String(await p.locator('.pl-aba.junta').count()));
  const cx = await p.locator('.pl-cv').first().boundingBox(); await p.mouse.click(cx.x + 150, cx.y + 52); await p.waitForTimeout(300); await foto('shift-clique');
  await p.keyboard.type(')'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); const t = await lido('B3'); diz('Shift + clique escreve Jan:Abr! na conta', /=SOMA\(Jan:Abr!B\d\)/.test(t), t);
});
await passo('mês', async () => { await digitar('D1', 'mar/2026'); await p.keyboard.press('Enter'); await p.waitForTimeout(200); const t = await lido('D1'); diz('mar/2026 vira data', /01\/03\/2026/.test(t), t); });
await passo('iterativo', async () => {
  await digitar('D3', '=D3/2+10'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); diz('desligado, avisa a conta circular', /Conta circular/.test(await p.locator('body').innerText()));
  await comando('Cálculo Iterativo'); await p.waitForSelector('[data-iter-liga]'); await p.locator('[data-iter-liga]').check(); await foto('iterativo');
  const j = await p.locator('.janela').last().boundingBox(), v = p.viewportSize(); diz('a janela cabe na tela', j.x >= 0 && j.x + j.width <= v.width + 1 && j.y + j.height <= v.height + 1); await p.locator('[data-iter-ok]').click(); await p.waitForTimeout(500);
  const q = await valor('D3'); diz('ligado, a conta chega a 20', /^(20|19,99)/.test(q), q);
});
await ir('A1'); await foto('total');
await fim();
