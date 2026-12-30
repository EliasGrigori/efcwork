/* Vértice Docs v0.6.293: o que ainda ficava de fora do Word. Logotipo no cabeçalho (pôr, mudar o tamanho, desfazer, salvar e reabrir),
   escrever dentro do controle que ocupa parágrafos (modelos e capas) e mexer na tabela com linhas de tamanhos diferentes. Dados inventados. */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { comecar } from './ferramentas/base.mjs';
const { CEL, p, diz, passo, foto, abrir, comando, fim } = await comecar();
const w = (ms) => p.waitForTimeout(ms);
const LOGO = '/tmp/logo-doc.png'; writeFileSync(LOGO, Buffer.from(await p.evaluate(() => { const x = document.createElement('canvas'); x.width = 240; x.height = 80; const g = x.getContext('2d'); g.fillStyle = '#2e7d32'; g.fillRect(0, 0, 240, 80); g.fillStyle = '#fff'; g.font = 'bold 40px sans-serif'; g.fillText('SÍTIO', 50, 54); return x.toDataURL('image/png').split(',')[1]; }), 'base64'));
/* o documento de teste: capa num controle, tabela torta */
const MOLDE = '/tmp/word-fora.docx';
execFileSync('python3', ['-I', '-c', `
import zipfile
W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
def p(t,b=''): return '<w:p><w:r>'+('<w:rPr><w:b/><w:sz w:val="32"/></w:rPr>' if b else '')+'<w:t>'+t+'</w:t></w:r></w:p>'
def tc(t,n=1): return '<w:tc><w:tcPr><w:tcW w:w="%d" w:type="dxa"/>%s</w:tcPr>%s</w:tc>'%(2000*n,'<w:gridSpan w:val="%d"/>'%n if n>1 else '',p(t))
sdt='<w:sdt><w:sdtPr><w:alias w:val="Objetivo"/><w:id w:val="77"/></w:sdtPr><w:sdtContent>'+p('Objetivo do ensaio',1)+p('Escreva aqui.')+'</w:sdtContent></w:sdt>'
B='<w:tblBorders>'+''.join('<w:%s w:val="single" w:sz="4" w:space="0" w:color="auto"/>'%k for k in('top','left','bottom','right','insideH','insideV'))+'</w:tblBorders>'
tab='<w:tbl><w:tblPr><w:tblW w:w="6000" w:type="dxa"/>'+B+'</w:tblPr><w:tblGrid>'+'<w:gridCol w:w="2000"/>'*3+'</w:tblGrid><w:tr>'+tc('Ponto')+tc('Cloro')+tc('pH')+'</w:tr><w:tr><w:trPr><w:gridBefore w:val="1"/><w:wBefore w:w="2000" w:type="dxa"/></w:trPr>'+tc('1,2')+tc('7,1')+'</w:tr><w:tr>'+tc('Total',2)+'</w:tr></w:tbl>'
d='<w:document '+W+'><w:body>'+p('Relatório inventado',1)+sdt+p('Texto depois.')+tab+p('Fim.')+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1701" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>'
z=zipfile.ZipFile('${MOLDE}','w')
z.writestr('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
z.writestr('_rels/.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
z.writestr('word/_rels/document.xml.rels','<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>')
z.writestr('word/document.xml',d); z.close()`]);
let nSalvo = 0;
const salvar = async () => { const d = p.waitForEvent('download', { timeout: 20000 }); await comando('Salvar como Word'); const a = `/tmp/word-fora-${CEL ? 'c' : 'p'}${++nSalvo}.docx`; await (await d).saveAs(a); await w(300); return { a, le: (n) => { try { return execFileSync('unzip', ['-p', a, n], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return ''; } }, nomes: execFileSync('unzip', ['-Z1', a], { encoding: 'utf8' }).split('\n') }; };
await abrir(MOLDE, '.dc-texto .dc-p'); await w(600);
await passo('controle de bloco', async () => {
  const b = p.locator('.dc-texto [data-ilha="w:sdt"]').first(); { const q = await b.boundingBox(); await b.click({ position: { x: Math.min(60, q.width / 3), y: q.height * 0.7 } }); }; await p.waitForSelector('.dc-bloco-edicao .dc-texto'); await w(300);
  diz('o clique abre o texto na própria folha, com os parágrafos', await p.locator('.dc-bloco-edicao .dc-p, .dc-bloco-edicao p').count() >= 2);
  await p.keyboard.press('Control+End'); await p.keyboard.type(' Medir o cloro todo dia.'); await p.keyboard.press('Enter'); await p.keyboard.type('Terceira linha.'); await foto('1-controle');
  await p.locator('.dc-texto .dc-p', { hasText: 'Fim.' }).first().click(); await w(600);
  diz('fecha e mostra o que foi escrito', /Medir o cloro todo dia\.[\s\S]*Terceira linha/.test(await b.innerText()) && !(await p.locator('.dc-bloco-edicao').count()));
  const s = await salvar(), x = s.le('word/document.xml'), m = /<w:sdt>[\s\S]*?<\/w:sdt>/.exec(x); diz('no Word, continua dentro do controle, com a letra do título', !!m && /Terceira linha/.test(m[0]) && /<w:b\/>/.test(m[0]) && /w:val="77"/.test(m[0]));
  await p.keyboard.press('Control+z'); await w(500); diz('um Desfazer tira a escrita toda', !/Terceira linha/.test(await b.innerText())); await p.keyboard.press('Control+y'); await w(400);
});
await passo('tabela com linhas diferentes', async () => {
  const td = (t) => p.locator('.dc-texto table td', { hasText: t }).first(); await td('1,2').click(); await comando('Inserir Abaixo'); await w(500);
  diz('inserir linha funciona (antes avisava que não dava)', await p.locator('.dc-texto table tr:not(.dc-vao)').count() === 4, String(await p.locator('.dc-texto table tr').count())); { const x = (t) => td(t).evaluate((e) => Math.round(e.getBoundingClientRect().left)); diz('a linha que começa na 2ª coluna aparece na 2ª coluna', Math.abs((await x('1,2')) - (await x('Cloro'))) < 3, (await x('1,2')) + ' ' + (await x('Cloro'))); } await foto('2-tabela');
  const x = (await salvar()).le('word/document.xml'); diz('o vão do começo da linha fica no Word, também na linha nova', (x.match(/<w:gridBefore w:val="1"\/>/g) || []).length === 2);
});
await passo('logotipo no cabeçalho', async () => {
  await comando('Editar Cabeçalho'); await p.waitForSelector('.dc-cr-edicao .dc-texto'); await w(300); await p.keyboard.type('Relatório ');
  const [fc] = await Promise.all([p.waitForEvent('filechooser', { timeout: 8000 }), p.locator('.ribbon [data-cmd="inserir.imagem"]').first().click()]); await fc.setFiles(LOGO); await p.waitForSelector('.dc-cr-edicao .dc-img-sel img'); await w(400);
  diz('a imagem entra no cabeçalho aberto', await p.locator('.dc-cr-edicao .dc-img-sel img').count() === 1); const larg = () => p.locator('.dc-cr-edicao .dc-img-sel img').evaluate((e) => e.offsetWidth); const l0 = await larg();
  if (!CEL) { const al = await p.locator('.dc-cr-edicao [data-alca="se"]').boundingBox(); await p.mouse.move(al.x + 3, al.y + 3); await p.mouse.down(); await p.mouse.move(al.x - 60, al.y - 20, { steps: 5 }); await p.mouse.up(); await w(400); diz('as alças mudam o tamanho', (await larg()) < l0 - 20, `${l0} → ${await larg()}`); }
  await foto('3-cabecalho'); await p.locator('[data-cr-fechar]').click(); await w(700); diz('fora da edição, o logotipo aparece no cabeçalho', await p.locator('.dc-cab img').count() >= 1);
  const s = await salvar(), h = s.nomes.find((n) => /^word\/header\d*\.xml$/.test(n)), hx = s.le(h), id = (/r:embed="([^"]+)"/.exec(hx) || [])[1], rel = s.le(h.replace('word/', 'word/_rels/') + '.rels');
  diz('no Word, a figura fica ligada ao cabeçalho, não ao texto', !!id && rel.includes(`Id="${id}"`) && /media\//.test(rel) && !/rIdCab/.test(s.le('word/_rels/document.xml.rels') + hx), id + ' ' + rel.slice(0, 200)); diz('a figura vai uma vez só', s.nomes.filter((n) => /^word\/media\//.test(n)).length === 1);
  await abrir(s.a, '.dc-texto .dc-p'); await w(900); diz('reaberto, o logotipo está lá', await p.locator('.dc-cab img').count() >= 1); await foto('4-reaberto');
});
await fim();
