/* Vértice Docs v0.6.176 (0.8.3b): ida e volta com o Excel de tudo junto, no app de verdade. Abre testes/amostras/amostra-v06176.xlsx
   (dados inventados: fórmulas, estilos, mescladas com borda, formatação condicional de 4 tipos, validação, comentário, link, grupos,
   ocultas, painel congelado, filtro, nome definido, tabela com totais, 3 gráficos, figura e 4 formas), mexe em várias peças, salva
   como Excel, confere as peças no arquivo salvo (openpyxl e o XML), abre o salvo de novo e salva outra vez (tem de dar igual), e o
   LibreOffice abre o salvo com as mesmas contas; na janela de Formatação Condicional, Escala de cor e Conjunto de ícones novos e o
   Mesclar Através pelo menu Mesclar vão para o Excel. Falha na v0.6.175 (escala de cor e ícones sumiam ao salvar).
   Uso: node scripts/testar-ida-volta-planilha.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url));
const AMOSTRA = join(AQUI, '../testes/amostras/amostra-v06176.xlsx');
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 860 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(60000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'ida-volta-planilha-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 700)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const ir = async (ref) => { await p.locator('.pl-nome').click(); await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await espera(250); };
const aba = async (nome) => { await p.locator('.pl-abas, [class*=abas]').locator(`text="${nome}"`).first().click(); await espera(700); };
const digitar = async (ref, t) => { await ir(ref); await p.keyboard.type(t); await p.keyboard.press('Enter'); await espera(300); };
const abrir = async (arq) => {
  await p.goto(srv.url + '#/'); await p.waitForSelector('[data-abrir-excel]'); await p.click('[data-abrir-excel]');
  await p.setInputFiles('[data-excel-arquivo]', arq); await p.waitForSelector('[data-excel-abrir]');
  const rel = await p.evaluate(() => (document.querySelector('.janela') || document.body).innerText);
  await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await espera(1200);
  return rel;
};
const salvar = async (nome) => {
  await p.click('.tab:has-text("Arquivo")'); await espera(200);
  const [dl] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]);
  const s = join(pasta, nome); await dl.saveAs(s); await p.click('.tab:has-text("Página Inicial")').catch(() => {}); return s;
};
/* as peças do arquivo, pelo openpyxl e pelo XML (só contagens, endereços e tipos) */
const PECAS = String.raw`
import sys, json, zipfile, re
from openpyxl import load_workbook
f = sys.argv[1]; w = load_workbook(f); z = zipfile.ZipFile(f)
d = w['Dados']; t = w['Tabela']
cf = []
for rng, rules in d.conditional_formatting._cf_rules.items():
    for r in rules: cf.append([str(rng.sqref), r.type, (r.iconSet.iconSet if r.iconSet else None), (len(r.colorScale.color) if r.colorScale else None)])
x = lambda n: sum(z.read(k).decode('utf8', 'ignore').count(n) for k in z.namelist() if k.startswith('xl/drawings/') and k.endswith('.xml'))
out = {
  'abas': w.sheetnames, 'mescladas': sorted(str(m) for m in d.merged_cells.ranges), 'cf': sorted(cf),
  'validacao': [str(v.sqref) + ':' + v.type for v in d.data_validations.dataValidation], 'comentario': d['B3'].comment is not None,
  'link': d['K5'].hyperlink.target if d['K5'].hyperlink else None, 'grupoLinhas': [r for r in range(15, 19) if d.row_dimensions[r].outlineLevel == 1],
  'grupoColuna': d.column_dimensions['K'].outlineLevel, 'linhaOculta': d.row_dimensions[20].hidden, 'colunaOculta': d.column_dimensions['G'].hidden,
  'congelado': d.freeze_panes, 'filtro': d.auto_filter.ref, 'nome': str(w.defined_names['Taxa'].attr_text) if 'Taxa' in w.defined_names else None,
  'cor': d.sheet_properties.tabColor.rgb[-6:] if d.sheet_properties.tabColor else None, 'deitada': d.page_setup.orientation,
  'formatos': [d['I8'].number_format, d['I9'].number_format, d['A3'].number_format], 'negrito': d['A2'].font.b, 'borda': d['H11'].border.left.style,
  'formulas': [d['I2'].value, d['I4'].value, d['I7'].value, t['D3'].value],
  'tabelas': [[tb.displayName, tb.ref, tb.totalsRowCount] for tb in t.tables.values()],
  'graficos': len([k for k in z.namelist() if k.startswith('xl/charts/chart')]), 'imagens': len([k for k in z.namelist() if k.startswith('xl/media/')]),
  'formas': x('<xdr:sp>') + x('<xdr:sp '), 'textoVermelho': x('C00000'), 'textoAzul': x('1F4E79'),
}
print(json.dumps(out))`;
const pecas = (arq) => JSON.parse(execFileSync('python3', ['-c', PECAS, arq], { encoding: 'utf8' }));
const valores = (arq, so = false) => JSON.parse(execFileSync('python3', ['-c', `import sys,json\nfrom openpyxl import load_workbook\nw=load_workbook(sys.argv[1],data_only=True)\nd=w['Dados'];t=w['Tabela']\nprint(json.dumps({'I2':d['I2'].value,'I4':d['I4'].value,'I5':d['I5'].value,'I7':d['I7'].value,'C3':d['C3'].value,'D2':t['D2'].value,'B10':t['B10'].value,'H11':d['H11'].value}))`, arq], { encoding: 'utf8' }));
void valores;

const ORIG = pecas(AMOSTRA);
let rel = '', S1 = '', S2 = '';
await caso('abre o Excel de tudo junto: escala de cor e ícones entram (nada da formatação condicional fica de fora)', async () => {
  rel = await abrir(AMOSTRA);
  certo(!/Escalas de cor|Conjuntos de ícones/.test(rel), 'o relatório diz que ficou de fora: ' + rel.slice(0, 300));
  return `${ORIG.cf.length} regras de cor, ${ORIG.formas} formas, ${ORIG.graficos} gráficos`;
});

await caso('mexe em várias peças: números, texto na mescla, célula da tabela e um número que a fórmula com nome usa', async () => {
  await digitar('C3', '40'); await digitar('H11', 'Bloco mesclado [ok]'); await digitar('L2', '2');
  await aba('Tabela'); await digitar('B2', '9'); await aba('Dados');
});

await caso('Salvar como Excel: todas as peças voltam (mescladas, 4 regras de cor, validação, comentário, link, grupos, ocultas, congelado, filtro, nome, tabela, 3 gráficos, figura, 4 formas com a cor do texto)', async () => {
  S1 = await salvar('salvo1.xlsx');
  const r = pecas(S1);
  const dif = Object.keys(ORIG).filter((k) => k !== 'formulas' && JSON.stringify(ORIG[k]) !== JSON.stringify(r[k])).map((k) => `${k}: ${JSON.stringify(ORIG[k])} -> ${JSON.stringify(r[k])}`);
  certo(!dif.length, dif.join(' | '));
  certo(JSON.stringify(r.formulas) === JSON.stringify(ORIG.formulas), 'fórmulas: ' + JSON.stringify(r.formulas));
});

await caso('os valores salvos são os das mudanças (40 na C3, 9 na tabela, a mescla com o texto novo) e o LibreOffice faz as mesmas contas', async () => {
  const v = valores(S1);
  const lo = join(pasta, 'lo'); execFileSync('soffice', ['--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', lo, S1], { stdio: 'ignore', timeout: 180000 });
  const vl = valores(join(lo, 'salvo1.xlsx'));
  certo(v.C3 === 40 && v.D2 === 9 * 2.5 && v.B10 === 114 && v.H11 === 'Bloco mesclado [ok]', JSON.stringify(v));
  const contas = ['I2', 'I4', 'I5', 'I7', 'D2', 'B10'];
  const dif = contas.filter((k) => Math.abs((v[k] ?? 0) - (vl[k] ?? 0)) > 1e-6);
  certo(!dif.length, 'app ' + JSON.stringify(v) + ' x LibreOffice ' + JSON.stringify(vl));
  return `total de caixas ${v.I2}, taxa ${v.I7}`;
});

await caso('abre o salvo de novo e salva outra vez: as peças continuam iguais (segunda volta)', async () => {
  await abrir(S1);
  S2 = await salvar('salvo2.xlsx');
  const a = pecas(S1), b = pecas(S2);
  const dif = Object.keys(a).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map((k) => `${k}: ${JSON.stringify(a[k])} -> ${JSON.stringify(b[k])}`);
  certo(!dif.length, dif.join(' | '));
});

await caso('janela de Formatação Condicional: Nova regra de Escala de cor e de Conjunto de ícones, e Mesclar Através pelo menu Mesclar; tudo vai para o Excel', async () => {
  await p.goto(srv.url + '#/planilha'); await p.waitForSelector('[data-novo=planilha]'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.pl-cv'); await espera(300);
  for (const [r, v] of [['A1', '5'], ['A2', '40'], ['A3', '75'], ['A4', '100'], ['C1', 'um'], ['D1', 'dois'], ['C2', 'três']]) await digitar(r, v);
  await ir('A1:A4'); await p.click('.tab:has-text("Página Inicial")'); await espera(200);
  await p.click('.ribbon [data-cmd="formatar.condicional"]'); await p.waitForSelector('[data-condicional]');
  await p.click('[data-cond-nova]'); await p.selectOption('[data-cond-tipo]', 'colorScale'); await p.waitForSelector('[data-cond-escala]');
  await p.click('[data-escala="Vermelho, amarelo e verde"]'); await p.click('[data-cond-ok]');
  await p.click('[data-cond-nova]'); await p.selectOption('[data-cond-tipo]', 'iconSet'); await p.waitForSelector('[data-cond-icones]');
  await p.selectOption('[data-cond-conjunto]', '3TrafficLights1'); await p.check('[data-cond-soicone]'); await p.click('[data-cond-ok]');
  const lista = await p.locator('[data-regra]').allInnerTexts();
  await p.click('[data-cond-aplicar]').catch(() => {}); await espera(400);
  await p.keyboard.press('Escape').catch(() => {}); await espera(200);
  await ir('C1:E2'); await p.click('.ribbon [data-menu-faixa="mesclarPl"]'); await p.click('.rb-lista-it[data-cmd="formatar.mesclarAtraves"]'); await espera(300);
  /* D1 tem valor: o app avisa que só a primeira de cada linha fica */
  const aviso = await p.locator('.janela').innerText().catch(() => '');
  await p.locator('.janela button.btn.primary:has-text("Mesclar")').click();
  await espera(400);
  const s3 = await salvar('nova.xlsx');
  const r = JSON.parse(execFileSync('python3', ['-c', `import sys,json\nfrom openpyxl import load_workbook\nws=load_workbook(sys.argv[1]).active\ncf=[]\nfor rng,rules in ws.conditional_formatting._cf_rules.items():\n  for q in rules: cf.append([str(rng.sqref),q.type,(q.iconSet.iconSet if q.iconSet else None),(q.iconSet.showValue if q.iconSet else None),([c.rgb for c in q.colorScale.color] if q.colorScale else None)])\nprint(json.dumps({'cf':sorted(cf),'mesc':sorted(str(m) for m in ws.merged_cells.ranges),'c2':ws['C2'].value}))`, s3], { encoding: 'utf8' }));
  /* o conjunto padrão do Excel (3 sinais de trânsito) vai sem o nome, como o Excel grava (o openpyxl lê vazio) */
  const esc = r.cf.find((x) => x[1] === 'colorScale'), ico = r.cf.find((x) => x[1] === 'iconSet');
  certo(lista.length === 2 && esc && esc[0] === 'A1:A4' && esc[4].length === 3 && ico && (ico[2] || '3TrafficLights1') === '3TrafficLights1' && ico[3] === false, JSON.stringify({ lista, cf: r.cf }));
  certo(/primeira célula/.test(aviso) && JSON.stringify(r.mesc) === JSON.stringify(['C1:E1', 'C2:E2']) && r.c2 === 'três', JSON.stringify({ ...r, aviso: aviso.slice(0, 120) }));
  await p.screenshot({ path: join(pasta, 'nova.png') });
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 4).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas  (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
