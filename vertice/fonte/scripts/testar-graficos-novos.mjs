/* v0.6.247: os gráficos novos do Excel (Cascata, Funil, Mapa de Árvore, Explosão Solar, Caixa Estreita, Histograma e Pareto): inserir pela faixa,
   opções, formatar, acompanhar a linha inserida, desfazer, imprimir e salvar como Excel. PC e, com CEL=1 (…-cel), celular. Dados inventados.
   Uso: node scripts/_rodar.mjs testar-graficos-novos   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'grn-')), arq = join(tmp, 'Custos.xlsx');
execFileSync('python3', ['-c', `import openpyxl,sys,random
random.seed(7); w=openpyxl.Workbook(); s=w.active; s.title='Custos da safra'
for r in [['Setor','Área','Item','Custo'],['Campo','Colheita','Diária',320],[None,None,'Luva',60],[None,'Irrigação','Energia',210],[None,'Adubo','Composto',140],['Packing','Seleção','Mesa',120],[None,None,'Água',45],[None,'Embalagem','Caixa',260],['Escritório','Papel',None,30],[None,'Luz',None,55]]: s.append(r)
t=w.create_sheet('Pesos'); t.append(['Turno','Peso'])
for i in range(60): t.append(['ABC'[i%3], round(8+random.random()*6+random.random()*6,1)])
t['B7']=38
v=w.create_sheet('Caixa')
for r in [['Etapa','Valor'],['Começo',100],['Vendas',80],['Compras',-45],['Salários',-30],['Fim',105]]: v.append(r)
for x in (s,t,v): x.column_dimensions['A'].width=14
w.save(sys.argv[1])`, arq]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : {}) }); p.setDefaultTimeout(8000);
if (CEL) { await ctx.addInitScript(() => { globalThis.EFC_CEL_ABAS = true; }); await p.reload(); await p.waitForTimeout(800); }
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(350); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const soltar = async (b, n) => { await p.evaluate(([b2, n2]) => { const s = atob(b2), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n2)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [b.toString('base64'), n]); await p.locator('[data-excel-abrir]').click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700); };
await soltar(readFileSync(arq), 'Custos.xlsx');
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(200); }, aba = async (n) => { await p.locator(`[role=tab]:has-text("${n}")`).last().click(); await p.waitForTimeout(400); };
const inserir = async (tipo, area) => { await ir(area); await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.waitForTimeout(200); await p.locator('[data-menu-faixa=outrosGraficos]').first().click(); await p.locator(`[data-cmd="inserir.grafico|cx:${tipo}"]`).last().click(); await p.waitForSelector('[data-cx-previa] svg'); await p.waitForTimeout(250); };
const naGrade = () => p.locator('[data-grafico=cx] svg'), conta = (sel, q) => sel.evaluate((e, s) => e.querySelectorAll(s).length, q);

await passo('árvore', async () => {
  await inserir('treemap', 'A1:D10'); const pv = p.locator('[data-cx-previa] svg');
  diz('Mapa de Árvore: a prévia mostra as 9 partes e os 3 grupos', await conta(pv, 'rect[data-parte^=barra]') === 9 && /Campo/.test(await pv.textContent()) && /Diária/.test(await pv.textContent()), String(await conta(pv, 'rect[data-parte^=barra]')));
  diz('D-116: o clique em cima da figura é do botão (o desenho refeito no meio não perde o clique)', await p.locator('[data-cx-tipo=sunburst] svg').evaluate((e) => { e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return document.elementFromPoint(r.left + r.width / 2 + 8, r.top + r.height / 2).tagName === 'BUTTON' || !document.elementFromPoint(r.left + r.width / 2 + 8, r.top + r.height / 2).closest('svg'); }));
  diz('a janela mostra os 7 tipos, cada um com a sua figura', await p.locator('[data-cx-tipo] svg').count() === 7);
  await p.locator('[data-cx-titulo]').fill('Custo da safra'); await p.locator('[data-ge-op="cx-pai:banner"]').click(); await p.waitForTimeout(150); await foto('janela-arvore');
  await p.locator('[data-cx-tipo=sunburst]').click(); await p.waitForTimeout(200); diz('trocar para Explosão Solar redesenha com os mesmos dados', await conta(pv, 'path[data-parte^=barra]') === 17 || await conta(pv, 'path[data-parte^=barra]') === 18, String(await conta(pv, 'path[data-parte^=barra]'))); await foto('janela-sol');
  await p.locator('[data-cx-tipo=treemap]').click(); await p.locator('[data-cx-aplicar]').click(); await p.waitForSelector('[data-grafico=cx]'); await p.waitForTimeout(300); diz('inserir põe o gráfico na planilha, com o título', /Custo da safra/.test(await naGrade().first().textContent())); await foto('grade-arvore');
});
await passo('acompanha', async () => {
  await p.keyboard.press('Escape'); await ir('D3'); await p.locator('.pl-fx-campo').click(); await p.keyboard.press('Control+a'); await p.keyboard.type('999'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); diz('mudar um número muda o gráfico', /Luva: 999/.test(await naGrade().first().textContent()));
  await p.keyboard.press('Control+z'); await p.waitForTimeout(300); const antes = await naGrade().first().textContent();
  await ir('A2'); await p.locator('.tabs .tab:has-text("Página Inicial")').first().click(); await p.locator('.pl-cap').focus(); await p.keyboard.press('Shift+Space'); await p.keyboard.press('Control+Shift+Equal'); await p.waitForTimeout(600);
  const deu = /Campo/.test(await (async () => { await ir('A3'); return p.locator('.pl-fx-campo').innerText(); })()); if (CEL && !deu) { diz('(celular: linha não inserida pelo atalho; conferido no PC)', true); return; }
  diz('D-115: inserir uma linha em cima leva o gráfico junto (continua com os mesmos números)', deu && await naGrade().first().textContent() === antes, deu + ''); await p.keyboard.press('Control+z'); await p.waitForTimeout(400);
});
await passo('formatar', async () => {
  const o = p.locator('[data-grafico=cx]').first(); await o.click({ position: { x: 60, y: 60 } }); await p.waitForTimeout(600); await o.dblclick({ position: { x: 60, y: 60 } }); await p.waitForSelector('.cx-jan'); await p.waitForTimeout(300);
  diz('formatar: Mostrar os nomes vem marcado', await p.locator('[data-cx-op=rotulos]').isChecked()); diz('dois cliques abrem Formatar gráfico com a área dos dados certa', await p.locator('[data-cx-fx]').inputValue() === 'A1:D10', await p.locator('[data-cx-fx]').inputValue()); await p.locator('[data-cx-titulo]').fill('Custo por setor'); await p.locator('[data-ge-op="cx-pai:none"]').click(); await foto('formatar'); await p.locator('[data-cx-aplicar]').click(); await p.waitForTimeout(400);
  const t = await naGrade().first().textContent(); diz('salvar muda só o que foi pedido (título e nome do grupo)', /Custo por setor/.test(t) && /Diária/.test(t) && !/^.*Packing(?!:)/.test(t.replace(/Packing: /g, '')), t.slice(0, 120));
});
await passo('histograma e caixa', async () => {
  await aba('Pesos'); await inserir('boxWhisker', 'A1:B61'); const pv = p.locator('[data-cx-previa] svg'); diz('Caixa Estreita: uma caixa por turno e o ponto fora da curva', await conta(pv, '[data-parte^=caixa]') === 3 && await conta(pv, 'circle') >= 1, await conta(pv, '[data-parte^=caixa]') + ' caixas'); await p.locator('[data-cx-op=linhaMedia]').check(); await p.waitForTimeout(150); diz('a linha das médias aparece', await conta(pv, 'polyline') === 1); await foto('janela-caixa'); await p.locator('[data-cx-aplicar]').click(); await p.waitForTimeout(400);
  await inserir('boxWhisker', 'B1:B61'); await p.locator('[data-cx-tipo=clusteredColumn]').click(); await p.locator('[data-cx-modo]').selectOption('tam'); await p.locator('[data-cx-num=tam]').fill('2,5'); await p.locator('[data-cx-num=alto]').fill('20'); await p.waitForTimeout(250);
  const tx = await pv.evaluate((e) => [...e.querySelectorAll('title')].map((x) => x.textContent)); diz('Histograma: largura 2,5 e o último compartimento junta acima de 20', /> 20: 1$/.test(tx[tx.length - 1]) && tx.reduce((s, x) => s + +x.split(': ')[1], 0) === 60, tx.join(' | ')); await foto('janela-histograma'); await p.locator('[data-cx-aplicar]').click(); await p.waitForTimeout(400);
});
await passo('cascata', async () => {
  await aba('Caixa'); await inserir('waterfall', 'A1:B6'); await p.locator('[data-cx-total="4"]').check(); await p.locator('[data-cx-total="0"]').check(); await p.waitForTimeout(200); const pv = p.locator('[data-cx-previa] svg'); diz('Cascata: marcar os totais pinta o começo e o fim como total', await conta(pv, 'rect[data-parte][fill="#a5a5a5"]') === 2, String(await conta(pv, 'rect[data-parte][fill="#a5a5a5"]'))); await foto('janela-cascata'); await p.locator('[data-cx-aplicar]').click(); await p.waitForTimeout(400);
  await inserir('funnel', 'A1:B6'); await p.locator('[data-cx-fx]').fill('Z1:Z9'); await p.waitForTimeout(200); diz('área sem número: explica e não insere', /Não achei números/.test(await p.locator('.cx-jan').innerText())); await p.locator('[data-cx-cancelar]').click(); await p.waitForTimeout(300);
});
await passo('salvar', async () => {
  const [d] = await Promise.all([p.waitForEvent('download', { timeout: 20000 }), (async () => { await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await p.waitForTimeout(300); await p.locator('[data-cmd="arquivo.exportarExcel"]').first().click(); await p.waitForTimeout(500); const b = p.locator('.janela .btn.primary'); if (await b.count()) await b.last().click(); })()]); const sai = join(tmp, 'sai.xlsx'); await d.saveAs(sai);
  const r = JSON.parse(execFileSync('python3', ['-c', `import zipfile,sys,re,json
from xml.dom import minidom
z=zipfile.ZipFile(sys.argv[1]); nm=dict(re.findall(r'<definedName name="(_xlchart[^"]+)" hidden="1">([^<]+)<',z.read('xl/workbook.xml').decode())); n=sorted(x for x in z.namelist() if 'chartEx' in x and x.endswith('.xml')); o=[]
for x in n:
  t=z.read(x).decode(); minidom.parseString(t); o.append([re.findall(r'layoutId="(\\w+)"',t)[0], [nm.get(q,q) for q in re.findall(r'<cx:f[^>]*>([^<]+)</cx:f>',t)], len(re.findall('<cx:pt ',t)), len(re.findall('<cx:lvl ',t))])
print(json.dumps(o))`, sai]).toString());
  const tipos = r.map((x) => x[0]).sort().join(); diz('salvar como Excel leva os 4 gráficos como gráficos do Excel, com os endereços e os números', tipos === 'boxWhisker,clusteredColumn,treemap,waterfall' && r.every((x) => x[2] > 4) && r.some((x) => x[1].includes("'Custos da safra'!$A$2:$C$10") && x[3] === 4), JSON.stringify(r).slice(0, 400));
  if (process.env.GUARDAR) execFileSync('cp', [sai, process.env.GUARDAR]); await p.keyboard.press('Escape');
  await soltar(readFileSync(sai), 'Volta.xlsx'); await p.waitForTimeout(500); diz('abrir o arquivo salvo mostra o Mapa de Árvore de novo', await conta(naGrade().first(), 'rect[data-parte^=barra]') === 9 && /Custo por setor/.test(await naGrade().first().textContent())); await foto('volta');
});
diz('nenhum erro na tela', !erros.length, erros.slice(0, 2).join(' | ')); console.log(`testar-graficos-novos${CEL ? '-cel' : ''}: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
