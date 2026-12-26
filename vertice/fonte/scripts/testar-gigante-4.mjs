/* v0.6.261: planilha com 600 mil células: abre inteira, sem parar a tela, guarda, reabre e salva. Dados inventados.
   CEL=1: 390 × 844 com toque. Uso: node scripts/_rodar.mjs testar-gigante-4 */
import { execFileSync } from 'node:child_process';
import { mkdtempSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { comecar } from './ferramentas/base.mjs';
const { CEL, p, diz, passo, foto, valor, ir, fim } = await comecar({ h: 760 }), arq = join(mkdtempSync(join(tmpdir(), 'gi-')), 'Colheita de 60 mil linhas.xlsx'); p.setDefaultTimeout(90000);
execFileSync('python3', ['-c', `import sys,zipfile
L=60000; T=['Data','Talhao','Fruta','Caixas','Peso','Preco','Total','Turno','Equipe','Lote']; S=T+['Talhao %d'%i for i in range(1,41)]+['Mamao','Acerola','Banana','Manha','Tarde']+['Equipe %d'%i for i in range(1,8)]
def linha(l):
    r=l+1; n=lambda c,v,s='':'<c r="%s%d"%s><v>%s</v></c>'%(c,r,s,v); t=lambda c,v:'<c r="%s%d" t="s"><v>%d</v></c>'%(c,r,v)
    return '<row r="%d">'%r+n('A',45000+l%700,' s="1"')+t('B',10+l%40)+t('C',50+l%3)+n('D',l%90+1)+n('E',(l*37%9000)/10)+n('F',(l*13%90)/10)+'<c r="G%d"><f>E%d*F%d</f><v>%s</v></c>'%(r,r,r,round((l*37%9000)/10*(l*13%90)/10,4))+t('H',53+l%2)+t('I',55+l%7)+n('J',l)+'</row>'
R='http://schemas.openxmlformats.org/officeDocument/2006/relationships'; N='http://schemas.openxmlformats.org/spreadsheetml/2006/main'; P='http://schemas.openxmlformats.org/package/2006/relationships'; C='application/vnd.openxmlformats-officedocument.spreadsheetml.'
z=zipfile.ZipFile(sys.argv[1],'w',zipfile.ZIP_DEFLATED); H='<?xml version="1.0" encoding="UTF-8"?>'
z.writestr('[Content_Types].xml',H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="%ssheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="%sworksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="%sstyles+xml"/><Override PartName="/xl/sharedStrings.xml" ContentType="%ssharedStrings+xml"/></Types>'%(C,C,C,C))
z.writestr('_rels/.rels',H+'<Relationships xmlns="%s"><Relationship Id="r1" Type="%s/officeDocument" Target="xl/workbook.xml"/></Relationships>'%(P,R))
z.writestr('xl/workbook.xml',H+'<workbook xmlns="%s" xmlns:r="%s"><sheets><sheet name="Colheita" sheetId="1" r:id="r1"/></sheets></workbook>'%(N,R))
z.writestr('xl/_rels/workbook.xml.rels',H+'<Relationships xmlns="%s">'%P+''.join('<Relationship Id="r%d" Type="%s/%s" Target="%s"/>'%(i+1,R,a,b) for i,(a,b) in enumerate([('worksheet','worksheets/sheet1.xml'),('styles','styles.xml'),('sharedStrings','sharedStrings.xml')]))+'</Relationships>')
z.writestr('xl/styles.xml',H+'<styleSheet xmlns="%s"><fonts count="1"><font><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs></styleSheet>'%N)
z.writestr('xl/sharedStrings.xml',H+'<sst xmlns="%s">'%N+''.join('<si><t>%s</t></si>'%s for s in S)+'</sst>')
z.writestr('xl/worksheets/sheet1.xml',H+'<worksheet xmlns="%s"><cols><col min="1" max="1" width="12" customWidth="1"/></cols><sheetData><row r="1">'%N+''.join('<c r="%s1" t="s"><v>%d</v></c>'%('ABCDEFGHIJ'[i],i) for i in range(10))+'</row>'+''.join(linha(l) for l in range(1,L))+'</sheetData></worksheet>'); z.close()`, arq]);
const olhar = () => p.evaluate(() => { window.__par = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__par.push(Math.round(e.duration)); }).observe({ entryTypes: ['longtask'] }); } catch { /* sem medida */ } }), parada = () => p.evaluate(() => Math.max(0, ...(window.__par || [])));
await passo('abrir', async () => {
  await p.click('[data-abrir-excel]'); await p.setInputFiles('[data-excel-arquivo]', arq); await p.waitForSelector('[data-excel-abrir]'); const t = await p.locator('.janela').innerText(); diz('a leitura não corta nada', !/passou de|parou na linha/.test(t), t.slice(0, 200)); await foto('gigante-janela'); await olhar();
  await p.click('[data-excel-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(800); const x = await parada(); diz('a tela não para ao abrir', x < 600, x + ' ms'); console.log('     maior parada', x, 'ms');
});
await passo('fim', async () => { const v = await valor('J60000'); diz('a última linha está lá', /59[.]?999/.test(v), v); await foto('gigante-fim'); const g = await valor('G60000'); diz('a conta da última linha tem valor', /\d/.test(g), g); });
await passo('mudar e reabrir', async () => {
  await ir('F60000'); await p.keyboard.type('10'); await p.keyboard.press('Enter'); await p.waitForTimeout(9000); await p.reload(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(1500); const v = await valor('F60000'); diz('o que foi escrito volta ao reabrir', /^F60000.*10|(^|\D)10(\D|$)/.test(v), v);
});
if (!CEL) await passo('salvar', async () => { await olhar(); await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('[data-cmd="arquivo.exportarExcel"]').first().click()]), f = await d.path(); diz('salva como .xlsx com tudo', statSync(f).size > 1500000, String(statSync(f).size)); const x = await parada(); diz('a tela não para ao salvar', x < 600, x + ' ms'); const r = execFileSync('python3', ['-c', 'import sys,openpyxl\nw=openpyxl.load_workbook(open(sys.argv[1],"rb"),read_only=True); s=w.active; n=0\nfor r in s.iter_rows(min_row=59999,values_only=True): u=r; n+=1\nprint(s.max_row,u[9],u[5],u[6])', f]).toString().trim(); diz('o arquivo salvo tem as 60 mil linhas', r === '60000 59999 10 =E60000*F60000', r); });
await fim();
