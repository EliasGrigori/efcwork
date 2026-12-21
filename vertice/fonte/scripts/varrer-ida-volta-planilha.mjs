/* Vértice Docs (0.8.17, revisão geral da Planilha): ida e volta dos Excel de exemplo (testes/amostras/*.xlsx, dados inventados).
   Abre cada um no Vértice, salva como Excel sem mexer e compara o antes e o depois pelo openpyxl e pelo pacote: abas, valores,
   fórmulas, mescladas, negrito, preenchimento, formatos de número, larguras, congelado, filtro, validações, formatação
   condicional, comentários, links, nomes, tabelas, gráficos e figuras. Uso: node scripts/varrer-ida-volta-planilha.mjs <endereço> [filtro] */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { readdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/', FILTRO = process.argv[3] || '';
const PASTA = new URL('../testes/amostras/', import.meta.url).pathname, SAIDA = mkdtempSync(join(tmpdir(), 'ida-volta-pl-'));
const PY = String.raw`
import sys, json, zipfile, re
from openpyxl import load_workbook
f = sys.argv[1]; w = load_workbook(f); z = zipfile.ZipFile(f); n = z.namelist()
o = {'abas': w.sheetnames, 'nomes': sorted(w.defined_names.keys()) if hasattr(w.defined_names, 'keys') else [], 'graficos': len([k for k in n if re.match(r'xl/charts/chart\d+\.xml$', k)]), 'figuras': len([k for k in n if k.startswith('xl/media/')]), 'planilhas': {}}
for s in w.worksheets:
    val = {}; forms = {}; neg = 0; fill = 0; fmts = {}
    for row in s.iter_rows():
        for c in row:
            v = c.value
            if v is None: continue
            if isinstance(v, str) and v.startswith('='): forms[c.coordinate] = v.replace(' ', '')
            else: val[c.coordinate] = str(v)[:40] if not isinstance(v, float) else round(v, 9)
            if c.font and c.font.b: neg += 1
            if c.fill and c.fill.fill_type == 'solid': fill += 1
            if c.number_format and c.number_format != 'General': fmts[c.number_format] = fmts.get(c.number_format, 0) + 1
    cf = sum(len(r) for r in s.conditional_formatting._cf_rules.values())
    o['planilhas'][s.title] = {'valores': val, 'formulas': forms, 'negrito': neg, 'preench': fill, 'formatos': fmts, 'mescladas': sorted(str(m) for m in s.merged_cells.ranges),
      'congelado': s.freeze_panes, 'filtro': s.auto_filter.ref, 'validacoes': len(s.data_validations.dataValidation), 'cf': cf,
      'comentarios': sum(1 for r in s.iter_rows() for c in r if c.comment), 'links': len(s._hyperlinks), 'tabelas': len(s.tables),
      'larguras': len([k for k, d in s.column_dimensions.items() if d.width and abs(d.width - 8.43) > 0.6]), 'ocultas': [k for k, d in s.row_dimensions.items() if d.hidden][:20]}
print(json.dumps(o))`;
const pecas = (arq) => JSON.parse(execFileSync('python3', ['-c', PY, arq], { encoding: 'utf8', maxBuffer: 256e6 }));
const nav = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(60000);
let erros = []; p.on('pageerror', (e) => erros.push(String(e).slice(0, 160)));
let difs = 0, ok = 0;
const resumo = [];
for (const nome of readdirSync(PASTA).filter((x) => x.endsWith('.xlsx') && x.includes(FILTRO)).sort()) {
  erros = []; const arq = join(PASTA, nome); const linhas = [];
  try {
    await p.goto(BASE + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
    await p.setInputFiles('[data-excel-arquivo]', arq); await p.waitForSelector('[data-excel-abrir]'); await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(1500);
    await p.click('.tab:has-text("Arquivo")'); await p.waitForTimeout(200);
    const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
    const depois = join(SAIDA, nome.replace(/\.xlsx$/, '-volta.xlsx')); await dl.saveAs(depois);
    const a = pecas(arq), b = pecas(depois);
    for (const k of ['abas', 'nomes', 'graficos', 'figuras']) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) linhas.push(`${k}: ${JSON.stringify(a[k]).slice(0, 120)} -> ${JSON.stringify(b[k]).slice(0, 120)}`);
    for (const s of Object.keys(a.planilhas)) {
      const x = a.planilhas[s], y = b.planilhas[s]; if (!y) { linhas.push(`aba ${s} sumiu`); continue; }
      for (const k of Object.keys(x)) {
        if (k === 'valores' || k === 'formulas') {
          const fx = Object.keys(x[k]).filter((c) => JSON.stringify(x[k][c]) !== JSON.stringify(y[k][c])), fy = Object.keys(y[k]).filter((c) => !(c in x[k]));
          if (fx.length || fy.length) linhas.push(`[${s}] ${k}: ${fx.length} diferentes/sumidos (${fx.slice(0, 3).map((c) => `${c} ${JSON.stringify(x[k][c])}→${JSON.stringify(y[k][c])}`).join('; ')}) e ${fy.length} novos (${fy.slice(0, 2).map((c) => `${c} ${JSON.stringify(y[k][c])}`).join('; ')})`);
        } else if (JSON.stringify(x[k]) !== JSON.stringify(y[k])) linhas.push(`[${s}] ${k}: ${JSON.stringify(x[k]).slice(0, 140)} -> ${JSON.stringify(y[k]).slice(0, 140)}`);
      }
    }
  } catch (e) { linhas.push('não deu: ' + String(e.message).split('\n')[0].slice(0, 160)); }
  if (erros.length) linhas.push('erro no console: ' + erros[0]);
  if (linhas.length) difs++; else ok++;
  console.log(linhas.length ? `  FALHA ${nome}\n` + linhas.map((l) => '      - ' + l).join('\n') : `  ok    ${nome}`);
  resumo.push({ nome, linhas });
}
writeFileSync(join(SAIDA, 'resumo.json'), JSON.stringify(resumo, null, 1));
await nav.close();
console.log(`\n${ok} ok, ${difs} com diferença (pasta ${SAIDA})`);
