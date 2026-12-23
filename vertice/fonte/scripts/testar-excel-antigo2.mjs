/* Vértice Docs v0.6.237: abrir .xls e .ods com gráficos, imagens, formatação condicional e validação, na tela: o relatório, os desenhos, a lista
   suspensa, o aviso de valor errado e salvar como .xlsx. Dados inventados (amostra-antigos2). Uso: node scripts/_rodar.mjs testar-excel-antigo2 (FOTOS=<pasta>) */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, CEL = process.env.CEL === '1', pasta = mkdtempSync(join(tmpdir(), 'antigo2-'));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' }); await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; }); const p = await ctx.newPage(); p.setDefaultTimeout(12000);
const erros = []; p.on('pageerror', (e) => erros.push(String(e)));
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(400); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } }, passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0]); } };
const aba = async (n) => { await p.locator('.pl-aba', { hasText: n }).first().click(); await p.waitForTimeout(700); }, ir = async (e) => { await p.locator('.pl-nome').fill(e); await p.locator('.pl-nome').press('Enter'); await p.waitForTimeout(200); };
void CEL;
for (const ext of ['xls', 'ods']) await passo(ext, async () => { try {
  await p.goto(BASE + '#/'); await p.reload(); await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', new URL('../testes/amostras/amostra-antigos2.' + ext, import.meta.url).pathname); await p.waitForSelector('[data-excel-abrir]'); await foto('relatorio-' + ext);
  const rel = await p.locator('.janela').innerText(); diz(`.${ext}: o relatório conta 7 gráficos e não diz mais que faltaram`, /7 gráficos/i.test(rel.replace(/\s+/g, ' ')) && !/Gráficos, imagens e formas/.test(rel), rel.replace(/\s+/g, ' ').slice(0, 500));
  await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(900); await aba('Dados'); diz(`.${ext}: as duas imagens na aba Dados`, await p.locator('.pl-obj img').count() === 2, String(await p.locator('.pl-obj img').count())); await foto('dados-' + ext);
  await ir('E3'); const seta = p.locator('.pl-seta-lista, [data-seta-lista], .pl-lista-seta').first(); diz(`.${ext}: a célula com lista mostra a setinha`, await seta.count() === 1); await seta.click(); await p.waitForTimeout(300); const op = await p.evaluate(() => document.body.innerText); diz(`.${ext}: a lista vem da aba Listas`, /Em análise/.test(op)); await foto('lista-' + ext); await p.keyboard.press('Escape');
  await ir('A3'); await p.keyboard.type('Um texto com mais de doze letras'); await p.keyboard.press('Enter'); await p.waitForTimeout(500); diz(`.${ext}: valor que a regra não aceita: a janela de aviso aparece`, await p.locator('.janela').count() > 0); await p.locator('.janela button', { hasText: 'Cancelar' }).click(); await p.waitForTimeout(300); await p.keyboard.press('Escape');
  await aba('Gráficos'); const g = await p.evaluate(() => [...document.querySelectorAll('.pl-obj svg')].map((s) => [...s.querySelectorAll('text')].map((t) => t.textContent).join('|'))); diz(`.${ext}: os gráficos desenhados com os nomes das células`, g.length >= 4 && g.some((t) => /Colheita por mês/.test(t) && /Mamão/.test(t) && /Jan/.test(t) && /Quilos/.test(t)), g.length + ' ' + g.join(' ~ ').slice(0, 300)); await foto('graficos-' + ext);
  const l = await p.evaluate(() => { const s = [...document.querySelectorAll('.pl-obj svg')].find((x) => /Colheita por mês/.test(x.textContent)), g = s.querySelector('[data-parte="legenda"]'), t = [...g.querySelectorAll('text')], r = [...g.querySelectorAll('rect')]; return r[1].getBoundingClientRect().left - t[0].getBoundingClientRect().right; }); diz(`.${ext}: na legenda, o nome não encosta no quadradinho do seguinte`, l >= 3, String(l));
  if (ext === 'ods') { await aba('Regras'); await foto('regras-ods'); }
  const [d] = await Promise.all([p.waitForEvent('download'), (async () => { await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await p.locator('[data-cmd="arquivo.exportarExcel"]').first().click(); await p.waitForTimeout(500); const b = p.locator('.janela .btn.primary'); if (await b.count()) await b.last().click(); })()]); const arq = join(pasta, ext + '.xlsx'); await d.saveAs(arq);
  const r = execFileSync('python3', ['-c', 'import openpyxl,sys\nw=openpyxl.load_workbook(sys.argv[1])\nprint(len(w["Gráficos"]._charts),len(w["Dados"]._images),len(w["Dados"].data_validations.dataValidation),sum(len(v) for v in w["Dados"].conditional_formatting._cf_rules.values()))', arq], { encoding: 'utf8' }).trim(); diz(`.${ext}: salvo como .xlsx com tudo (conferido no openpyxl)`, r === '7 2 5 3', r);
} catch (e) { await p.screenshot({ path: '/tmp/erro-antigo.png' }); throw new Error(String(e.message).slice(0, 700).replace(/\n/g, ' ')); } });
diz('sem erro na página', !erros.length, erros.join(' | ')); console.log(`testar-excel-antigo2: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
