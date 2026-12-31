/* v0.6.308: copiar e colar com a quebra de seção junto: papel, margens, cabeçalho e rodapé. Documentos inventados. CEL=1: celular. */
import { execFileSync } from 'node:child_process'; import { comecar } from './ferramentas/base.mjs';
const { CEL, BASE, ctx, p, diz, passo, foto, abrir, comando, fim, erros } = await comecar(), w = (n) => p.waitForTimeout(n), am = (n) => `testes/amostras/amostra-secoes-${n}.docx`; await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
let n = 0; const secs = async () => { const d = p.waitForEvent('download', { timeout: 20000 }); await comando('Salvar como Word'); const a = `/tmp/copsec${CEL ? 'c' : ''}${++n}.docx`; await (await d).saveAs(a); await w(300); return { a, ...JSON.parse(execFileSync('python3', ['-I', '-c', `
import zipfile,re,json,sys
z=zipfile.ZipFile('${a}'); t=lambda n: z.read(n).decode('utf8') if n in z.namelist() else ''
d=t('word/document.xml'); r=dict((re.search(r'Id="([^"]+)"',m).group(1),re.search(r'Target="([^"]+)"',m).group(1)) for m in re.findall(r'<Relationship\\b[^>]*>',t('word/_rels/document.xml.rels')))
def fala(s,k):
    m=re.search(r'<w:'+k+r'Reference\\b(?=[^>]*w:type="default")[^>]*r:id="([^"]+)"',s); return None if not m else ''.join(re.findall(r'<w:t[^>]*>([^<]*)',t('word/'+r[m.group(1)].replace('/word/',''))))
print(json.dumps({'secs':[[('deitada' if 'landscape' in s else 'em pe'), re.search(r'w:left="(\\d+)"',s).group(1), fala(s,'header'), fala(s,'footer')] for s in re.findall(r'<w:sectPr\\b.*?</w:sectPr>',d,re.S)],'ps':[''.join(re.findall(r'<w:t[ >][^<]*|<w:sectPr',x)).replace('<w:t>','').replace('<w:t xml:space="preserve">','').replace('<w:sectPr','|') for x in re.findall(r'<w:p\\b.*?</w:p>',re.sub(r'<w:tbl>.*?</w:tbl>','<w:p><w:r><w:t>TABELA</w:t></w:r></w:p>',d,flags=re.S),re.S)],'cabs':len([x for x in z.namelist() if re.match(r'word/header',x)])}))`], { encoding: 'utf8' })) }; };
const vai = async (t, k) => { await p.locator('.dc-texto > .dc-p', { hasText: t }).first().click(); await p.keyboard.press(k); await w(150); }, escolhe = async (a, b, fimB = 'End') => { await vai(a, 'Home'); await p.locator('.dc-texto > .dc-p', { hasText: b }).first().click({ modifiers: ['Shift'] }); await p.keyboard.press('Shift+' + fimB); await w(200); };
const copia = async () => { await p.keyboard.press('Control+c'); await w(500); }, cola = async () => { await p.keyboard.press('Control+v'); await w(1500); };
const DEIT = ['deitada', '680', 'Cabeçalho da tabela deitada', 'Rodapé do manual'], REL = ['em pe', '1800', 'Cabeçalho do relatório', null], diga = (s) => JSON.stringify(s.secs) + ' ' + JSON.stringify(s.ps), igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

await passo('de um documento para outro', async () => {
  await abrir(am('origem'), '.dc-texto .dc-p', 3000); await foto('secao-origem'); await escolhe('Tabela larga', 'Última parte'); await copia(); await abrir(am('destino'), '.dc-texto .dc-p', 3000); await foto('secao-antes'); await vai('Parágrafo 2', 'End'); await cola(); await foto('secao-colada');
  const s = await secs(), rod = s.secs.map((x) => x[3]); diz('a parte deitada chega com margem, cabeçalho e rodapé; a de cima e a de baixo ficam como eram', s.secs.length === 3 && igual(s.secs[0], REL) && igual(s.secs[1], DEIT) && igual(s.secs[2].slice(0, 3), REL.slice(0, 3)) && !rod[2], diga(s));
  diz('o texto de antes não muda de lugar', igual(s.ps, ['Parágrafo 1 do relatório.', '|Parágrafo 2 do relatório.', 'Tabela larga dos pontos', 'TABELA', 'Fim da tabela larga', '|', 'Última parte, em pé de novo.', 'Parágrafo 3 do relatório.', 'Parágrafo 4 do relatório.']), JSON.stringify(s.ps));
  diz('na tela, a folha do meio é deitada', await p.locator('.dc-pg').evaluateAll((l) => l.some((e) => e.offsetWidth > e.offsetHeight)) || await p.evaluate(() => [...document.querySelectorAll('[data-folha], .dc-folha')].some((e) => e.offsetWidth > e.offsetHeight)));
  await p.keyboard.press('Control+z'); await w(600); const q = await secs(); diz('Desfazer volta tudo de uma vez', igual(q.secs, [REL]) && q.ps.length === 4, diga(q)); await p.keyboard.press('Control+y'); await w(600); diz('Refazer também', (await secs()).secs.length === 3);
  try { execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', '/tmp', s.a], { stdio: 'ignore', timeout: 90000 }); const o = execFileSync('pdfinfo', ['-f', '1', '-l', '9', s.a.replace('.docx', '.pdf')], { encoding: 'utf8' }), pg = [...o.matchAll(/Page\s+\d+ size:\s+([\d.]+) x ([\d.]+)/g)].map((m) => +m[1] > +m[2]); diz('no LibreOffice: em pé, deitada, em pé', igual(pg, [false, true, false]), JSON.stringify(pg)); } catch (e) { diz('no LibreOffice: em pé, deitada, em pé', false, String(e.message).slice(0, 120)); }
});
await passo('Texto de Arquivo', async () => { /* v0.6.313 */
  await abrir(am('destino'), '.dc-texto .dc-p', 3000); await vai('Parágrafo 2', 'End'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), comando('Texto de Arquivo')]); await fc.setFiles(am('origem')); await w(2500); await foto('secao-arquivo'); const s = await secs();
  diz('Texto de Arquivo traz as seções do outro Word', s.secs.length > 2 && s.secs.some((x) => igual(x, DEIT)) && igual(s.secs[0], REL) && igual(s.secs[s.secs.length - 1].slice(0, 3), REL.slice(0, 3)), diga(s)); await p.keyboard.press('Control+z'); await w(600); diz('Desfazer volta', igual((await secs()).secs, [REL]));
});
await passo('sem a quebra', async () => {
  await abrir(am('origem'), '.dc-texto .dc-p', 3000); await escolhe('Tabela larga', 'Fim da tabela'); await copia(); await abrir(am('destino'), '.dc-texto .dc-p', 3000); await vai('Parágrafo 2', 'End'); await cola(); const s = await secs(); diz('sem copiar a quebra, entra só o texto, como no Word', igual(s.secs, [REL]) && s.ps.includes('TABELA'), diga(s));
});
await passo('na tabela', async () => {
  await abrir(am('origem'), '.dc-texto .dc-p', 3000); await escolhe('Primeira parte', 'Tabela larga'); await copia(); await p.getByText('L2C2', { exact: true }).first().click(); await w(200); await cola(); const s = await secs(); diz('dentro da tabela não entra seção', s.secs.length === 3, diga(s));
});
await passo('no mesmo documento', async () => {
  await abrir(am('origem'), '.dc-texto .dc-p', 3000); await escolhe('Tabela larga', 'Última parte', 'Home'); await copia(); await vai('Manual de coleta', 'End'); await cola(); const s = await secs(); diz('o que estava em cima continua em pé, e a de baixo também', igual(s.secs.map((x) => x[0]), ['em pe', 'deitada', 'em pe', 'deitada', 'em pe']) && igual(s.secs.map((x) => x[2]), ['Cabeçalho do manual', 'Cabeçalho da tabela deitada', 'Cabeçalho do manual', 'Cabeçalho da tabela deitada', 'Cabeçalho do fim']) && /^\|Manual de coleta/.test(s.ps[0]), diga(s)); await foto('secao-mesmo');
});
await passo('recortar e colar no lugar, e em outro', async () => {
  await abrir(am('origem'), '.dc-texto .dc-p', 3000); const de = await secs(); await escolhe('Primeira parte', 'Última parte', 'Home'); await p.keyboard.press('Control+x'); await w(700); await cola(); const s = await secs(); diz('recortar e colar no mesmo lugar deixa tudo como era', igual(s.secs, de.secs) && igual(s.ps, de.ps), diga(s) + ' ERA ' + diga(de)); await escolhe('Tabela larga', 'Última parte', 'Home'); await cola(); const r = await secs(); diz('colar por cima de uma seção não mexe na de cima', r.secs[0][0] === 'em pe' && igual(r.secs[0], de.secs[0]), diga(r));
  await abrir(am('origem'), '.dc-texto .dc-p', 3000); await escolhe('Tabela larga', 'Última parte', 'Home'); await p.keyboard.press('Control+x'); await w(700); await abrir(am('destino'), '.dc-texto .dc-p', 3000); await vai('Parágrafo 2', 'End'); await cola(); const q = await secs(); diz('recortada, a seção leva o rodapé que vinha da anterior', igual(q.secs[1], DEIT), diga(q));
});
await passo('documento novo', async () => {
  await abrir(am('origem'), '.dc-texto .dc-p', 3000); await escolhe('Tabela larga', 'Última parte'); await copia(); await p.goto(BASE + '#/docx'); await w(400); await p.locator('[data-novo=docx]').first().click(); await p.waitForSelector('.dc-texto .dc-p'); await w(2200); await p.locator('.dc-texto').first().click(); await cola(); const s = await secs(); diz('num documento vazio, a primeira folha já é a deitada', s.secs.length === 2 && igual(s.secs[0], DEIT) && s.secs[1][0] === 'em pe' && !s.secs[1][2], diga(s));
});
diz('sem erro na página', !erros.length, erros.join(' | ').slice(0, 300)); await fim();
