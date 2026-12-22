/* Vértice Docs v0.6.221 (0.8.18b, V219-S1 e L-02): as fórmulas com referência de tabela continuam assim no Excel salvo.
   Abre amostra-v0619.xlsx, amostra-v0639.xlsx e amostra-anonimizar.xlsx (dados inventados) e salva sem mexer: Estoque[Qtd],
   Colheita[[#This Row],[Kg]] e TabVendas[...] voltam iguais. Digita =SOMA(Estoque[Valor]) e =Estoque[@Qtd]*2: vão para o
   Excel como SUM(Estoque[Valor]) e Estoque[[#This Row],[Qtd]]*2. Troca o título da coluna Qtd: as fórmulas que usavam
   Estoque[Qtd] vão com o novo nome ou com endereços, nunca com um nome que o arquivo não tem. O LibreOffice abre o salvo
   e calcula igual. Falha na v0.6.220. Uso: node scripts/testar-refs-tabela-planilha.mjs <endereço ou pasta> */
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
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(60000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'refs-tabela-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0]}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const ir = async (ref) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await espera(250); };
const aba = async (nome) => { await p.locator('.pl-abas, [class*=abas]').locator(`text="${nome}"`).first().click(); await espera(600); };
const abrir = async (arq) => {
  await p.goto(srv.url + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
  await p.setInputFiles('[data-excel-arquivo]', join(AQUI, '../testes/amostras', arq)); await p.waitForSelector('[data-excel-abrir]');
  await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await espera(1200);
};
const salvar = async (nome) => {
  await p.click('.tab:has-text("Arquivo")'); await espera(200);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
  const s = join(pasta, nome); await dl.saveAs(s); await p.click('.tab:has-text("Página Inicial")').catch(() => {}); return s;
};
const formulas = (arq, aba) => JSON.parse(execFileSync('python3', ['-W', 'ignore', '-c', `import sys, json
from openpyxl import load_workbook
w = load_workbook(sys.argv[1]); s = w[sys.argv[2]]
print(json.dumps({c.coordinate: c.value for r in s.iter_rows() for c in r if isinstance(c.value, str) and c.value.startswith('=')}))`, arq, aba], { encoding: 'utf8' }));
const colunas = (arq, aba) => execFileSync('python3', ['-W', 'ignore', '-c', `import sys
from openpyxl import load_workbook
w = load_workbook(sys.argv[1]); s = w[sys.argv[2]]
print('|'.join(c.name for t in s.tables.values() for c in t.tableColumns))`, arq, aba], { encoding: 'utf8' }).trim();
/* valores calculados pelo LibreOffice no arquivo salvo (recalcula tudo ao converter) */
const libre = (arq, aba, refs) => {
  const saida = mkdtempSync(join(tmpdir(), 'lo-'));
  execFileSync('soffice', ['--headless', '--calc', '--convert-to', 'xlsx', '--outdir', saida, arq], { stdio: 'ignore', timeout: 120000 });
  return JSON.parse(execFileSync('python3', ['-W', 'ignore', '-c', `import sys, json, os
from openpyxl import load_workbook
w = load_workbook(os.path.join(sys.argv[1], os.path.basename(sys.argv[2])), data_only=True); s = w[sys.argv[3]]
print(json.dumps({r: s[r].value for r in sys.argv[4].split(',')}))`, saida, arq, aba, refs.join(',')], { encoding: 'utf8' }));
};

await caso('amostra-v0619: o total da tabela Estoque volta como SUBTOTAL(109,Estoque[Qtd]) (antes: $B$2:$B$6)', async () => {
  await abrir('amostra-v0619.xlsx');
  const s = await salvar('v0619.xlsx'); const f = formulas(s, 'Estoque');
  certo(f.B7 === '=SUBTOTAL(109,Estoque[Qtd])' && f.C7 === '=SUBTOTAL(109,Estoque[Valor])', 'B7/C7: ' + f.B7 + ' ' + f.C7);
  return `${f.B7} · ${f.C7}`;
});
await caso('amostra-v0639: a coluna calculada da Colheita volta com Colheita[[#This Row],[Kg]]', async () => {
  await abrir('amostra-v0639.xlsx');
  const s = await salvar('v0639.xlsx'); const f = formulas(s, 'Colheita');
  const d = ['D2', 'D3', 'D4'].map((r) => f[r]);
  certo(d.every((x) => x === '=Colheita[[#This Row],[Kg]]/20'), 'D2:D4: ' + d.join(' '));
  return d[0];
});
await caso('amostra-anonimizar: SOMASE e SE com TabVendas[...] voltam iguais', async () => {
  await abrir('amostra-anonimizar.xlsx');
  const s = await salvar('anonimizar.xlsx'); const f = formulas(s, 'VENDAS');
  certo(/^=SUMIF\(TabVendas\[Situação\],"Aprovado",TabVendas\[Valor \(R\$\)\]\)$/.test(f.B10 || ''), 'B10: ' + f.B10);
  certo(/TabVendas\[Valor \(R\$\)\]/.test(f.B11 || ''), 'B11: ' + f.B11);
  return f.B10;
});
let salvo;
await caso('digitado: =SOMA(Estoque[Valor]) e =Estoque[@Qtd]*2 vão como SUM(Estoque[Valor]) e Estoque[[#This Row],[Qtd]]*2', async () => {
  await abrir('amostra-v0619.xlsx'); await aba('Estoque');
  await ir('F1'); await p.keyboard.type('=SOMA(Estoque[Valor])'); await p.keyboard.press('Enter');
  await ir('E3'); await p.keyboard.type('=Estoque[@Qtd]*2'); await p.keyboard.press('Enter'); await espera(300);
  salvo = await salvar('digitado.xlsx'); const f = formulas(salvo, 'Estoque');
  certo(f.F1 === '=SUM(Estoque[Valor])', 'F1: ' + f.F1);
  certo(f.E3 === '=Estoque[[#This Row],[Qtd]]*2', 'E3: ' + f.E3);
  return `F1 ${f.F1} · E3 ${f.E3}`;
});
await caso('o LibreOffice abre o salvo e calcula igual: total 271, soma dos valores 53,3 e 240 na linha 3', async () => {
  certo(salvo, 'sem o arquivo do caso anterior');
  const v = libre(salvo, 'Estoque', ['B7', 'F1', 'E3']);
  certo(v.B7 === 271 && Math.abs(v.F1 - 53.3) < 1e-9 && v.E3 === 240, JSON.stringify(v));
  return JSON.stringify(v);
});
await caso('título da coluna trocado (Qtd vira Quantidade): nenhuma fórmula vai com um nome que a tabela não tem', async () => {
  await abrir('amostra-v0619.xlsx'); await aba('Estoque');
  await ir('B1'); await p.keyboard.type('Quantidade'); await p.keyboard.press('Enter'); await espera(300);
  const s = await salvar('renomeado.xlsx'); const f = formulas(s, 'Estoque'); const cols = colunas(s, 'Estoque');
  certo(!/Estoque\[Qtd\]/.test(JSON.stringify(f)), 'ainda vai Estoque[Qtd] com a coluna ' + cols + ': ' + f.B7);
  certo(/^=SUBTOTAL\(109,(\$?B\$?2:\$?B\$?6|Estoque\[Quantidade\])\)$/.test(f.B7 || ''), 'B7: ' + f.B7);
  return `colunas ${cols} · B7 ${f.B7}`;
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
