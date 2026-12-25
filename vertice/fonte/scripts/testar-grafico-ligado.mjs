/* v0.6.255: ligação completa com a Planilha: Funil, Cascata e os outros gráficos novos no Documento, e o gráfico ligado leva as linhas novas
   (e para antes do Total). O .docx é conferido por fora (python, LibreOffice). Dados inventados. CEL=1: celular. Uso: node scripts/_rodar.mjs testar-grafico-ligado */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'lig-')), py = (c, ...a) => execFileSync('python3', ['-c', c, ...a], { encoding: 'utf8' }).trim();
py(`import openpyxl,sys
from openpyxl.chart import BarChart,Reference
w=openpyxl.Workbook(); s=w.active; s.title='Etapas'
for r in [['Etapa','Caixas'],['Colhidas',900],['Lavadas',760],['Embaladas',610]]: s.append(r)
s['A6']='Total'; s['B6']='=SUM(B2:B4)'
b=BarChart(); b.title='Caixas por etapa'; b.add_data(Reference(s,min_col=2,min_row=1,max_row=4),titles_from_data=True); b.set_categories(Reference(s,min_col=1,min_row=2,max_row=4)); s.add_chart(b,'D12')
t=w.create_sheet('Custos')
for r in [['Setor','Item','Custo'],['Campo','Diária',320],['Campo','Luva',60],['Packing','Caixa',260],['Packing','Água',45]]: t.append(r)
w.save(sys.argv[1])`, join(tmp, 'Etapas da semana.xlsx'));
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : { w: 1366, h: 820 }) }); p.setDefaultTimeout(9000); await ctx.addInitScript((c) => { if (c) globalThis.EFC_CEL_ABAS = true; }, CEL);
await p.goto(BASE + '#/inicio'); await p.reload(); await p.waitForTimeout(800);
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); await p.keyboard.press('Escape').catch(() => {}); } };
const espera = (n) => p.waitForTimeout(n), foto = async (n) => { if (FOTOS) { await espera(350); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const abaF = async (n) => { await p.locator(`.tabs .tab:has-text("${n}")`).first().click(); await espera(250); }, mostra = async (sel) => { const l = p.locator(sel).first(); if (!(await l.isVisible().catch(() => false))) { const m = p.locator('.ribbon [data-mais], .ribbon .rb-mais').first(); if (await m.isVisible().catch(() => false)) { await m.click(); await espera(250); } } await l.scrollIntoViewIfNeeded().catch(() => {}); return l; };
const cmd = async (a, id) => { await abaF(a); await (await mostra(`[data-cmd="${id}"]`)).click(); await espera(300); }, menu = async (a, m, id) => { await abaF(a); await (await mostra(`[data-menu-faixa="${m}"]`)).click(); await espera(200); await p.locator(`.rb-lista [data-cmd="${id}"], [data-cmd="${id}"]`).last().click(); await espera(300); };
const cabe = () => p.locator('.janela').last().evaluate((e) => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1; });
const soltar = (caminho, n) => p.evaluate(([b2, n2]) => { const s = atob(b2), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n2)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(caminho).toString('base64'), n]);
let uP = '', uD = ''; const tab = () => p.locator('.dc-texto table.dc-tab-ed').first().innerText(), ir = async (u, sel) => { await p.evaluate((h) => { location.hash = h; }, u); await p.waitForSelector(sel); await espera(700); }, noDoc = () => ir(uD, '.dc-texto[contenteditable=true]'), naPlan = () => ir(uP, '.pl-cv');
const digitar = async (r, v) => { const cx = p.locator('.pl-nome'); await cx.fill(r); await cx.press('Enter'); await espera(150); await p.keyboard.type(v); await p.keyboard.press('Enter'); await espera(250); }, svgG = () => p.locator('.dc-texto .dc-grafico').first().innerHTML();

const inserirG = async (area, tipo) => { const cx = p.locator('.pl-nome'); await cx.fill(area); await cx.press('Enter'); await espera(200); await abaF('Inserir'); await (await mostra('[data-menu-faixa=outrosGraficos]')).click(); await p.locator(`[data-cmd="inserir.grafico|cx:${tipo}"]`).last().click(); await p.waitForSelector('[data-cx-previa] svg'); await espera(250); await p.locator('[data-cx-aplicar]').click(); await espera(500); };
const abaP = async (n) => { await p.locator(`[role=tab]:has-text("${n}")`).last().click(); await espera(400); }, abrirJ = async () => { await p.locator('.dc-texto p').last().click(); await espera(200); await menu('Inserir', 'tabelaDoc', 'inserir.planilhaDoc'); await p.locator('[data-pd-planilha]:has-text("Etapas da semana")').click(); await p.locator('[data-pd-oque=g]').click(); await p.waitForSelector('[data-pd-previa-g] svg'); await espera(200); };
const por = async (tx) => { const v = await p.locator('[data-pd-grafico] option').evaluateAll((l, t) => (l.find((o) => o.textContent.includes(t)) || {}).value, tx); await p.locator('[data-pd-grafico]').selectOption(v); await espera(500); }, okJ = async () => { await p.locator('[data-pd-ok]').click(); await p.waitForSelector('[data-janela-planilha-doc]', { state: 'detached' }); await espera(600); };
const G = (k) => p.locator('.dc-texto .dc-grafico').nth(k), txt = (k) => G(k).textContent(), barras = (l) => l.evaluate((e) => e.querySelectorAll('[data-parte^=barra]').length);

await passo('preparo', async () => { await soltar(join(tmp, 'Etapas da semana.xlsx'), 'Etapas da semana.xlsx'); await p.locator('[data-excel-abrir]').click(); await p.waitForSelector('.pl-cv'); await espera(1200); uP = await p.evaluate(() => location.hash); await inserirG('A1:B4', 'funnel'); await abaP('Custos'); await inserirG('A1:C5', 'treemap'); await abaP('Etapas'); await espera(1300); diz('a planilha tem os três gráficos', await p.locator('[data-grafico]').count() >= 2); });
await passo('inserir', async () => {
  await p.goto(BASE + '#/docx'); await espera(500); await p.locator('[data-novo=docx]').first().click(); await p.waitForSelector('.dc-texto[contenteditable=true]'); uD = await p.evaluate(() => location.hash); await p.locator('.dc-texto').first().click(); await p.keyboard.type('Relatório da semana'); await p.keyboard.press('Enter'); await espera(300);
  await abrirJ(); const op = await p.locator('[data-pd-grafico] option').allInnerTexts(); diz('a lista mostra o tipo certo dos gráficos novos e deixa escolher', op.length === 3 && op.some((t) => /Funil/.test(t)) && op.some((t) => /árvore/i.test(t)) && await p.locator('[data-pd-grafico] option:disabled').count() === 0, op.join(' | '));
  await por('Funil'); await foto('funil-janela'); diz('a prévia desenha o Funil, com "linhas novas" já marcado', await barras(p.locator('[data-pd-previa-g] svg')) === 3 && await p.locator('[data-pd=novas]').isChecked() && await cabe()); await okJ();
  await abrirJ(); await por('árvore'); await okJ(); await abrirJ(); await por('Caixas por etapa'); await okJ(); diz('os três gráficos estão na folha', await p.locator('.dc-texto .dc-grafico svg').count() === 3 && await p.locator('.dc-texto [data-cx=funnel]').count() === 1 && await p.locator('.dc-texto [data-cx=treemap]').count() === 1); await foto('na-folha');
});
await passo('linha nova', async () => {
  await naPlan(); await digitar('A5', 'Enviadas'); await digitar('B5', '555'); await espera(1500); await noDoc(); await p.waitForSelector('[data-barra-ligacoes]'); await p.locator('[data-lig-atualizar]').click(); await p.waitForFunction(() => /Enviadas/.test(document.querySelector('.dc-texto [data-cx=funnel]').textContent)); await espera(400); await foto('linha-nova');
  diz('a linha nova entra no Funil e nas Colunas, e o Total fica de fora', /Enviadas/.test(await txt(0)) && !/Total/.test(await txt(0)) && /Enviadas/.test(await txt(2)) && !/Total/.test(await txt(2)) && await barras(G(0)) === 4, await txt(2)); diz('o gráfico que não mudou fica igual', /Diária/.test(await txt(1)));
  await p.locator('.dc-texto p').first().click(); await p.keyboard.press('Control+z'); await espera(500); diz('Ctrl+Z desfaz e Ctrl+Y refaz os dois', !/Enviadas/.test(await txt(0)) && !/Enviadas/.test(await txt(2)) && await p.locator('.dc-texto .dc-grafico svg').count() === 3); await p.keyboard.press('Control+y'); await espera(500); diz('refeito', /Enviadas/.test(await txt(0)));
});
await passo('formatar', async () => {
  await G(0).click(); await espera(300); const w0 = (await G(0).boundingBox()).width; if (!CEL) { diz('a aba Design do Gráfico não aparece no gráfico novo (os números vêm da planilha)', await p.locator('.tabs .tab:has-text("Design do Gráfico")').count() === 0); }
  const a = p.locator('.dc-texto [data-alca=se]').first(); if (await a.count() && !CEL) { const r = await a.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.mouse.move(r.x - 60, r.y - 36, { steps: 4 }); await p.mouse.up(); await espera(400); diz('a alça muda o tamanho', (await G(0).boundingBox()).width < w0 - 20); }
});
await passo('ligações', async () => {
  await menu('Inserir', 'tabelaDoc', 'arquivo.ligacoes'); await p.waitForSelector('[data-lig="2"]'); await foto('ligacoes'); diz('a janela de ligações diz quem acompanha as linhas novas', /acompanha as linhas novas/.test(await p.locator('[data-lig="0"]').innerText()) && await cabe());
  await p.locator('[data-lig-novas]').nth(2).click(); await p.waitForFunction(() => document.querySelector('[data-lig="2"]').dataset.ligEstado === 'mudou'); await p.locator('[data-lig-tudo]').click(); await p.waitForFunction(() => document.querySelectorAll('[data-lig-estado=igual]').length === 3); diz('desligar "Levar as linhas novas" volta o gráfico à área dele', !/Enviadas/.test(await txt(2)) && /Enviadas/.test(await txt(0))); await p.keyboard.press('Escape'); await espera(300);
});
await passo('word', async () => {
  const [d] = await Promise.all([p.waitForEvent('download'), cmd('Arquivo', 'arquivo.exportarWord')]); const a = join(tmp, 'saida.docx'); await d.saveAs(a); if (process.env.GUARDAR) await d.saveAs(process.env.GUARDAR);
  const r = py(`import sys,zipfile,io,re,openpyxl,docx
from lxml import etree
docx.Document(sys.argv[1]); z=zipfile.ZipFile(sys.argv[1]); N=set(z.namelist()); ct=z.read('[Content_Types].xml').decode(); x=z.read('word/document.xml').decode(); rels=z.read('word/_rels/document.xml.rels').decode()
for n in N:
  if n.endswith('.xml') or n.endswith('.rels'): etree.fromstring(z.read(n))
ch=re.findall(r'<cx:chart [^>]*r:id="([^"]+)"',x); print(len(ch), x.count('<mc:Fallback>'), x.count('<mc:Choice'))
for i in ch:
  t=re.search(r'<Relationship [^>]*Id="%s"[^>]*Target="([^"]+)"'%i,rels).group(1); c=z.read('word/'+t).decode(); e=z.read('word/'+t.replace('charts/','charts/_rels/')+'.rels').decode(); alvos=re.findall('Target="([^"]+)"',e); w=openpyxl.load_workbook(io.BytesIO(z.read('word/'+alvos[0][3:]))); print(bool(re.search('<cx:chartData><cx:externalData r:id="rId1"',c)), all('word/charts/'+q in N for q in alvos[1:]), '/word/'+t in ct, w.sheetnames, re.findall('<cx:f[^>]*>([^<]*)<',c)[:2])
for i in re.findall(r'r:embed="([^"]+)"',x):
  t=re.search(r'<Relationship [^>]*Id="%s"[^>]*Target="([^"]+)"'%i,rels).group(1); print(t, z.read('word/'+t)[:4]==b'\\x89PNG')
orf=[n for n in N if n.startswith('word/') and 'x' in n and ('Ex' in n) and n.endswith('.xml') and '/'+n not in ct]; print('sem tipo', orf)
dv=re.findall(r'<w:drawing>.*?</w:drawing>',x,re.S); ex=[re.search('wp:extent cx="(\\\\d+)" cy="(\\\\d+)"',q).groups() for q in dv]; print('mesmo tamanho', ex[0]==ex[1], ex[2]==ex[3])`, a);
  diz('o .docx tem os gráficos como o Word guarda (chartEx, estilo, cores, pasta de dados, foto) com a linha nova', /^2 2 2$/m.test(r) && (r.match(/True True True/g) || []).length === 2 && /\$B\$2:\$B\$5/.test(r) && (r.match(/png True/g) || []).length === 2 && /sem tipo \[\]/.test(r) && /mesmo tamanho True True/.test(r), r);
  if (process.env.GUARDAR) console.log(r); await p.goto(BASE + '#/inicio'); await espera(500); await soltar(a, 'Volta.docx'); await p.waitForSelector('.dc-texto .dc-grafico svg'); await espera(700); diz('aberto de novo, os três desenham e continuam ligados', await p.locator('.dc-texto .dc-grafico svg').count() === 3 && await p.locator('.dc-texto [data-cx=funnel]').count() === 1); await menu('Inserir', 'tabelaDoc', 'arquivo.ligacoes'); await p.waitForSelector('[data-lig="2"]'); diz('as três ligações voltaram', await p.locator('[data-lig-estado=igual]').count() === 3); await p.keyboard.press('Escape');
});
diz('nenhum erro na tela', !erros.length, erros.slice(0, 2).join(' | ')); console.log(`testar-grafico-ligado${CEL ? ' (celular)' : ''}: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
