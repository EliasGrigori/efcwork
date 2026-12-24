/* v0.6.239: Dados › Teste de Hipóteses (Atingir Meta, Cenários, Tabela de Dados) e Planilha de Previsão, na tela. PC e, com CEL=1, celular. Dados inventados.
   Uso: node scripts/_rodar.mjs testar-hipoteses   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'hp-'));
const arq0 = join(tmp, 'Simulacao.xlsx'); execFileSync('python3', ['-c', `import openpyxl,datetime,math,sys
w=openpyxl.Workbook(); s=w.active; s.title='Conta'
for r in [['Preço por caixa',32],['Caixas',1500],['Custo fixo',18000],['Custo por caixa',14],['Receita','=B1*B2'],['Lucro','=B5-B3-B4*B2']]: s.append(r)
for k in ('B1','B3','B4','B5','B6'): s[k].number_format='"R$" #,##0.00'
s['D1']='=B6'
for i,v in enumerate([28,30,32,34,36]): s.cell(2+i,4,v)
s['E1']='=B6'
for i,v in enumerate([1000,1500,2000]): s.cell(9,5+i,v)
s['D9']='=B6'
for i,v in enumerate([28,32,36]): s.cell(10+i,4,v)
t=w.create_sheet('Colheita'); t.append(['Mês','Caixas'])
for i in range(36):
  t.append([datetime.date(2023+i//12,1+i%12,1),round(1200+12*i+260*math.sin(i*math.pi/6)+[15,-22,8,-11,19][i%5])]); t.cell(i+2,1).number_format='mmm/yy'
w.save(sys.argv[1])`, arq0]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : {}) }); p.setDefaultTimeout(6000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const soltar = async (arq, nome) => { await p.evaluate(([b, n]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(arq).toString('base64'), nome]); await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700); };
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(150); }, barra = async (e) => { await ir(e); return (await p.locator('.pl-fx-campo').innerText()).trim(); };
await p.context().grantPermissions(['clipboard-read', 'clipboard-write']); const ver = async (e) => { await ir(e); await p.keyboard.press('Control+c'); await p.waitForTimeout(150); return (await p.evaluate(() => navigator.clipboard.readText().catch(() => ''))).trim().replace(/\u00a0/g, ' '); };
const aba = async (n) => { await p.locator('.pl-aba', { hasText: n }).first().click(); await p.waitForTimeout(400); }, abas = async () => { if (CEL && !await p.locator('.tabs .tab:has-text("Dados")').first().isVisible().catch(() => false)) { await p.locator('button:has-text("Abas")').first().click(); await p.waitForTimeout(250); } }, cmd = async (c) => { await abas(); await p.locator('.tabs .tab:has-text("Dados")').first().click(); await p.waitForTimeout(150); if (c === 'dados.previsao') { await p.locator(`.ribbon [data-cmd="${c}"]`).first().click(); return; } await p.locator('.ribbon [data-menu="hipoteses"], .ribbon button:has-text("Teste de Hipóteses")').first().click(); await p.waitForTimeout(200); await p.locator('button', { hasText: { 'dados.cenarios': 'Gerenciador de Cenários', 'dados.atingirMeta': 'Atingir Meta', 'dados.tabelaDados': 'Tabela de Dados' }[c] }).last().click(); await p.waitForTimeout(300); };
const boa = async (n) => { const q = await p.evaluate(() => { const j = document.querySelector('.janela'), r = j.getBoundingClientRect(), min = matchMedia('(pointer: coarse)').matches || document.querySelector('.app.cel') ? 44 : 34, pq = [...j.querySelectorAll('button, input:not([type=checkbox]), select')].filter((x) => x.offsetWidth && x.getBoundingClientRect().height < min - 0.6).map((x) => (x.getAttribute('aria-label') || x.textContent || x.className).slice(0, 24) + ' ' + Math.round(x.getBoundingClientRect().height)); return { fora: r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || r.left < -1, rola: j.scrollWidth > j.clientWidth + 1, pq }; }); diz(`${n}: a janela cabe na tela e os alvos têm o tamanho certo`, !q.fora && !q.rola && !q.pq.length, JSON.stringify(q)); };
const pq = (s) => p.locator(`[data-${s}]`);
await soltar(arq0, 'Simulacao.xlsx'); await aba('Conta');
await passo('atingir meta', async () => {
  await ir('B6'); await cmd('dados.atingirMeta'); await pq('meta-valor').fill('20000'); await pq('meta-muda').fill('B1'); await p.waitForTimeout(200); await boa('Atingir Meta'); await foto('atingir-meta');
  diz('acha o preço que dá lucro de 20 mil: 39,333...', /B1 = 39,3333/.test(await pq('meta-res').innerText()), await pq('meta-res').innerText()); await pq('meta-muda').fill('B5'); await p.waitForTimeout(100); diz('célula com fórmula: explica', /tem fórmula/.test(await p.locator('.janela [role=alert]').innerText())); await pq('meta-muda').fill('E9'); await p.waitForTimeout(100); diz('célula que não influi: explica', /não depende/.test(await p.locator('.janela [role=alert]').innerText()));
  await pq('meta-muda').fill('B2'); await pq('meta-ok').click(); await p.waitForTimeout(300); diz('usar o valor grava na célula', /^2111,11/.test(await barra('B2')) && /20\.000,00/.test(await ver('B6')), await barra('B2') + ' ' + await ver('B6')); await p.keyboard.press('Control+z'); await p.waitForTimeout(300); diz('um Ctrl+Z volta', await barra('B2') === '1500', await barra('B2'));
});
await passo('tabela de dados', async () => {
  await ir('D1:E6'); await cmd('dados.tabelaDados'); await pq('td-col').fill('B1'); await p.waitForTimeout(100); await boa('Tabela de Dados'); await foto('tabela-dados'); await pq('td-ok').click(); await p.waitForTimeout(400); diz('uma entrada: o lucro com cada preço', /^3\.?000/.test(await ver('E2')) && /^15\.?000/.test(await ver('E6')), await ver('E2') + ' ' + await ver('E6')); diz('a barra mostra a conta TABELA', /^=TABELA\(E\$1;\$B\$1;\$D2\)$/.test(await barra('E2')), await barra('E2'));
  await ir('D9:G12'); await cmd('dados.tabelaDados'); await pq('td-lin').fill('B2'); await pq('td-col').fill('B1'); await pq('td-ok').click(); await p.waitForTimeout(400); diz('duas entradas: 2.000 caixas a R$ 36', /^26\.?000/.test(await ver('G12')), await ver('G12')); await foto('tabela-pronta');
  await ir('B3'); await p.keyboard.type('10000'); await p.keyboard.press('Enter'); await p.waitForTimeout(400); diz('mudou o custo, a tabela muda junto', /^34\.?000/.test(await ver('G12')), await ver('G12')); await p.keyboard.press('Control+z'); await p.waitForTimeout(300);
});
await passo('cenários', async () => {
  await ir('B1:B2'); await cmd('dados.cenarios'); await pq('cen-novo').click(); await pq('cen-nome').fill('Safra boa'); await pq('cen-val="B1"').fill('30'); await pq('cen-val="B2"').fill('2500'); await boa('Adicionar cenário'); await foto('cenario-editar'); await pq('cen-ok').click(); await p.waitForTimeout(200);
  await pq('cen-novo').click(); await pq('cen-nome').fill('safra BOA'); await p.waitForTimeout(100); diz('nome repetido: avisa', /Já existe/.test(await p.locator('.janela [role=alert]').innerText())); await pq('cen-nome').fill('Safra ruim'); await pq('cen-val="B1"').fill('40'); await pq('cen-val="B2"').fill('600'); await pq('cen-ok').click(); await p.waitForTimeout(200); await boa('Gerenciador de Cenários'); await foto('cenarios');
  await p.locator('.hp-it', { hasText: 'Safra boa' }).click(); await pq('cen-mostrar').click(); await p.waitForTimeout(400); diz('Mostrar põe os valores do cenário', await barra('B1') === '30' && /22\.000,00/.test(await ver('B6')), await ver('B6')); await p.keyboard.press('Control+z'); await p.waitForTimeout(300); diz('Ctrl+Z volta', await barra('B1') === '32');
  await cmd('dados.cenarios'); diz('os cenários ficam guardados', await p.locator('.hp-it').count() === 2); await pq('cen-resumo').click(); await p.waitForTimeout(200); diz('sugere o Lucro como resultado', await pq('cen-res').inputValue() === 'B6', await pq('cen-res').inputValue()); await pq('cen-res').fill('B5;B6'); await pq('cen-resumo-ok').click(); await p.waitForTimeout(700);
  diz('o resumo compara os dois', /Resumo do cenário/.test(await p.locator('.pl-aba.on, .pl-aba[aria-selected="true"]').first().innerText()) && /22\.000,00/.test(await ver('D9')) && /-?2\.400,00/.test(await ver('E9')), await ver('D9') + ' | ' + await ver('E9')); await foto('resumo');
});
await passo('previsão', async () => {
  await aba('Colheita'); await ir('B5'); await cmd('dados.previsao'); await p.waitForTimeout(500); await boa('Planilha de Previsão'); await foto('previsao-janela'); diz('descobre que o desenho se repete a cada 12 meses', /\(12\)/.test(await pq('prev-saz').innerText()), await pq('prev-saz').innerText()); diz('sugere 9 meses à frente', await pq('prev-graf-vista').getAttribute('data-prev-graf-vista') === '9', await pq('prev-graf-vista').getAttribute('data-prev-graf-vista'));
  await pq('prev-fim').fill('01/01/2020'); await p.waitForTimeout(150); diz('fim antes dos dados: explica', /depois de/.test(await p.locator('.janela [role=alert]').innerText())); await pq('prev-fim').fill('01/12/2026'); await p.waitForTimeout(200); await pq('prev-ok').click(); await p.waitForTimeout(1200);
  diz('a aba nova tem os 12 meses previstos', /PREVISÃO\.ETS\(A49/.test(await barra('C49')) && +(await ver('C49')).replace(/\./g, '').replace(',', '.') > 1000, await barra('C49')); await ir('A2'); await foto('previsao-pronta'); diz('com o gráfico', await p.locator('[data-obj] svg, .pl-obj svg, svg').count() > 0);
});
await passo('excel', async () => {
  await abas(); await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('.ribbon [data-cmd="arquivo.exportarExcel"]').first().click().then(async () => { await p.waitForTimeout(700); const b = p.locator('.janela .btn.primary'); if (await b.count()) await b.last().click(); })]); const arq = join(tmp, 's.xlsx'); await d.saveAs(arq);
  const r = execFileSync('python3', ['-c', `import zipfile,sys,re
z=zipfile.ZipFile(sys.argv[1]); s=z.read('xl/worksheets/sheet1.xml').decode(); print(len(re.findall('t="dataTable"',s)), len(re.findall('<scenario ',s)), 'TABLE(' in s, s.index('<scenarios')<(s.find('<autoFilter') if '<autoFilter' in s else 1e9)); import openpyxl; w=openpyxl.load_workbook(sys.argv[1]); print(w.sheetnames, w['Previsão']['C49'].value)`, arq]).toString();
  diz('no Excel: 2 tabelas de dados, 2 cenários e a previsão com a função', /^2 2 False True/.test(r) && /_xlfn\.FORECAST\.ETS\(A49/.test(r), r); await p.goto(BASE + '#/'); await p.waitForTimeout(500); await soltar(arq, 'Volta.xlsx'); await aba('Conta'); diz('abrir de novo: a tabela continua viva', /^=TABELA/.test(await barra('G12')), await barra('G12')); await cmd('dados.cenarios'); diz('e os cenários também', await p.locator('.hp-it').count() === 2);
});
diz('console sem erros', !erros.length, erros.slice(0, 2).join(' | '));
await nav.close(); console.log(`testar-hipoteses${CEL ? '-cel' : ''}: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
