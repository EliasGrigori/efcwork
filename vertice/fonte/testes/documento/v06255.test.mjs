/* v0.6.255: os gráficos novos no Documento (partes do Word, foto de reserva) e o gráfico ligado que leva as linhas novas. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { graficosDoLivro, graficoParaWord, pastaDoGrafico } from '../../src/documento/graficoDaPlanilha.js';
import { svgDoXml, comGraficoDaPlanilha, trechoGrafico, parteDoGrafico } from '../../src/documento/graficoDoc.js';
import { comNovoPartes } from '../../src/documento/graficoNovoDoc.js';
import { comReserva, lerFigura, comTamanhoPt } from '../../src/documento/figura.js';
import { paraFlutuante } from '../../src/documento/imagemAjustes.js';
import { ehGrafico } from '../../src/documento/graficoVista.js';
import { marcarGrafico, lerMarca, textoDaMarca } from '../../src/documento/ligacoesPlanilha.js';
import { novoCx, TIPOS_CX } from '../../src/planilha/xlsx/cxFeito.js';
import { gDoXml } from '../../src/planilha/xlsx/graficosXlsx.js';
import { Motor } from '../../src/planilha/motor.js';

const livro = (linhas, objs, nome = "Colheita d'água") => { const cel = {}; linhas.forEach((l, i) => l.forEach((v, k) => { if (v !== null) cel['ABCDEFGH'[k] + (i + 1)] = typeof v === 'string' && v[0] === '=' ? { f: v.slice(1) } : { v }; })); return { v: 1, ordem: ['a'], nomes: {}, seq: 5, estilos: [{}], abas: { a: { id: 'a', nome, cel, objs: objs.map((g, i) => ({ id: 'g' + i, tipo: 'grafico', l: 0, c: 6, w: 480, h: 300, g })) } } }; };
const col = (fx, mais = {}) => ({ t: 'colunas', titulo: '', dados: { aba: '', fx }, op: {}, ...mais }), cx = (tipo, cats, vals, niveis = 1) => novoCx({ tipo, titulo: 'T', cats: { aba: '', fx: cats, niveis }, series: [{ aba: '', fx: vals, rs: null, nome: 'S' }], op: {}, subtotais: [], rotulos: true }, () => "Colheita d'água");
const novas = (linhas, g) => { const c = livro(linhas, [g]); return graficoParaWord(c, new Motor(c), 'a', 'g0', true); }, base = [['Etapa', 'Caixas'], ['Um', 5], ['Dois', 7], ['Três', 9]];

test('v0.6.255: quais linhas entram: as da lista sim; total, vazia, texto e outro quadro não', () => {
  const n = (mais, g = col('A1:B4')) => novas([...base, ...mais], g).novas;
  assert.equal(n([]), 0); assert.equal(n([['Quatro', 3]]), 1); assert.equal(n([['Quatro', 3], ['Cinco', 4], [null, null], ['Seis', 1]]), 2); assert.equal(n([['Total', 21]]), 0); assert.equal(n([['Quatro', 3], ['TOTAL GERAL', 24]]), 1); assert.equal(n([['Subtotal', 1]]), 0); assert.equal(n([['Média', 7]]), 0);
  assert.equal(n([['Quatro', '=SUM(B2:B4)']]), 0, 'a conta que junta a coluna é de total mesmo sem o nome'); assert.equal(n([['Quatro', '=B4*2']]), 1); assert.equal(n([['Etapa', 'Caixas'], ['x', 1]]), 0); assert.equal(n([[null, 21]]), 0); assert.equal(n([['Totalmente novo', 2]]), 1); assert.equal(n([['Quatro', '=1/0']]), 0);
  const ac = [['Etapa', 'Soma até aqui'], ['Um', '=SUM(C$2:C2)', 5], ['Dois', '=SUM(C$2:C3)', 6], ['Três', '=SUM(C$2:C4)', 7], ['Quatro', '=SUM(B$2:B4)', 7]]; assert.equal(novas(ac, col('A1:B4')).novas, 0); ac[1][1] = '=SUM(B$9:B10)'; ac[3][1] = '=SUM(B$1:B2)'; ac[4][1] = '=SUM(B$1:B3)'; assert.equal(novas(ac, col('A1:B4')).novas, 1, 'lista que já é de somas acumuladas');
  const c = livro([...base, ['Quatro', 3]], [col('A1:B4')]), m = new Motor(c); assert.equal(graficoParaWord(c, m, 'a', 'g0').novas, 0); assert.doesNotMatch(graficoParaWord(c, m, 'a', 'g0').xml, /Quatro/); const r = graficoParaWord(c, m, 'a', 'g0', true); assert.match(r.xml, /\$B\$2:\$B\$5/); assert.match(r.xml, /<c:v>Quatro<\/c:v>/); assert.match(svgDoXml(r.xml, 300, 200), /Quatro/);
});
test('v0.6.255: a lista que cresce para o lado, o gráfico que veio do Excel e as várias colunas também levam as novas', () => {
  const lado = [['', 'Jan', 'Fev', 'Mar'], ['Mamão', 5, 7, 9], ['Acerola', 1, 2, 3]], r = novas(lado, col('A1:C3', { porLinhas: true })); assert.equal(r.novas, 1); assert.match(r.xml, /\$B\$2:\$D\$2/); assert.match(r.xml, /<c:v>Mar<\/c:v>/);
  const xl = (f) => `<?xml version="1.0"?><c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><c:chart><c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:ser><c:idx val="0"/><c:order val="0"/><c:tx><c:strRef><c:f>'Colheita d''água'!$B$1</c:f></c:strRef></c:tx><c:cat><c:strRef><c:f>'Colheita d''água'!$A$2:$A$4</c:f></c:strRef></c:cat><c:val><c:numRef><c:f>'Colheita d''água'!$B$2:$B$${f}</c:f></c:numRef></c:val></c:ser><c:axId val="1"/><c:axId val="2"/></c:barChart><c:catAx><c:axId val="1"/><c:axPos val="b"/><c:crossAx val="2"/></c:catAx><c:valAx><c:axId val="2"/><c:axPos val="l"/><c:crossAx val="1"/></c:valAx></c:plotArea><c:plotVisOnly val="1"/></c:chart></c:chartSpace>`;
  const g = (f) => { const q = gDoXml(xl(f)); return q.g || q; }, e = novas([...base, ['Quatro', 3], ['Total', 24]], g(4)); assert.equal(e.novas, 1); assert.match(e.xml, /'Colheita d''água'!\$A\$2:\$A\$5/); assert.match(e.xml, /!\$B\$1</); assert.match(e.xml, /<c:v>Quatro<\/c:v>[\s\S]*<c:v>3<\/c:v>/); assert.equal(novas([...base, ['Quatro', 3]], g(3)).novas, 0, 'nomes e valores de tamanhos diferentes: não mexe');
  const duas = novas([['E', 'A', 'B'], ['x', 1, 2], ['y', 3, 4], ['z', null, 6]], col('A1:C3')); assert.equal(duas.novas, 1); assert.match(duas.xml, /\$C\$2:\$C\$4/);
});
test('v0.6.255: os sete gráficos novos vão para o Documento, com as linhas novas, a pasta de dados e o desenho', async () => {
  for (const [t, nome] of TIPOS_CX) {
    const c = livro([...base, ['Quatro', 3]], [cx(t, 'A2:A4', 'B2:B4')]), m = new Motor(c); assert.deepEqual(graficosDoLivro(c).map((x) => [x.vai, x.tipo.toLowerCase()]), [[true, nome.toLowerCase()]]);
    const r = graficoParaWord(c, m, 'a', 'g0', true); assert.equal(r.novas, 1, t); assert.match(r.xml, /<cx:chartData><cx:externalData r:id="rId1" cx:autoUpdate="0"\/><cx:data /); assert.match(r.xml, /\$B\$2:\$B\$5/); assert.equal((r.xml.match(/externalData/g) || []).length, 1); assert.match(svgDoXml(r.xml, 360, 225), new RegExp(`data-cx="${t}"`)); assert.ok((await pastaDoGrafico(c, m, r.xml)).length > 500);
  }
  const h = livro([['Setor', 'Item', 'Custo'], ['Campo', 'Diária', 3], [null, 'Luva', 4], ['Packing', 'Caixa', 5], [null, 'Água', 2], ['Total', null, 14]], [cx('treemap', 'A2:B4', 'C2:C4', 2)]), r = graficoParaWord(h, new Motor(h), 'a', 'g0', true); assert.equal(r.novas, 1); assert.match(r.xml, /\$A\$2:\$B\$5/); assert.match(r.xml, /Água/); assert.doesNotMatch(r.xml, /Total/);
  const mapa = livro(base, [{ t: 'cx', cx: { tipo: 'regionMap', xml: '<x/>' } }]); assert.equal(graficosDoLivro(mapa)[0].vai, false); assert.match(graficoParaWord(mapa, new Motor(mapa), 'a', 'g0').erro, /ainda não vai/);
});
test('v0.6.255: as partes do Word e a foto de reserva que acompanha tamanho, posição e Texto Alternativo', async () => {
  const c = livro(base, [cx('funnel', 'A2:A4', 'B2:B4')]), m = new Motor(c), g = graficoParaWord(c, m, 'a', 'g0'), ini = [{ nome: '[Content_Types].xml', texto: '<Types></Types>' }, { nome: 'word/_rels/document.xml.rels', texto: '<Relationships></Relationships>' }];
  const r = await comGraficoDaPlanilha(ini, g, 'QQ=='); assert.equal(r.novo, true); assert.equal(r.rImg, null); assert.equal(parteDoGrafico(r.partes, r.rId), 'word/charts/chartEx1.xml'); const f = comNovoPartes(r.partes, g.xml, 'QQ==', 'iVBO'), nomes = f.partes.map((p) => p.nome), ct = f.partes.find((p) => p.nome === '[Content_Types].xml').texto;
  for (const n of ['charts/chartEx2.xml', 'charts/styleEx2.xml', 'charts/colorsEx2.xml']) { assert.ok(nomes.includes('word/' + n)); assert.equal(ct.split(`"/word/${n}"`).length, 2); } assert.ok(nomes.includes('word/media/graficoEx2.png')); assert.equal((ct.match(/Extension="xlsx"/g) || []).length, 1); assert.match(ct, /Extension="png"/); assert.equal(new Set(nomes).size, nomes.length);
  let b = trechoGrafico({ rId: f.rId, rImg: f.rImg, novo: true, cx: 1270000, cy: 635000, id: 7 }); assert.equal(ehGrafico(b), false); assert.equal(lerFigura(b).tipo, 'grafico'); assert.equal(comReserva(b), b);
  b = comReserva(comTamanhoPt(b, 200, 100)); assert.equal((b.match(/cx="2540000" cy="1270000"/g) || []).length, 3); b = comReserva(paraFlutuante(b, 'quadrado', { x: 10, y: 5 })); assert.equal((b.match(/<wp:anchor\b/g) || []).length, 2); assert.equal(/<wp:inline\b/.test(b), false); assert.match(b, /<mc:Fallback><w:drawing>[\s\S]*r:embed="rIdGraf2foto"/); assert.match(b, /<mc:Choice[\s\S]*<cx:chart[\s\S]*<mc:Fallback>/);
  const mk = { tipo: 'g', id: 'p', aba: 'a', alvo: 'g0', op: { novas: true }, modo: 'p', dig: 'd', selo: 's', nome: 'N' }, q = marcarGrafico(b, mk); assert.equal((q.match(/vtc1/g) || []).length, 2); assert.equal(marcarGrafico(q, null), b); assert.equal(lerMarca(textoDaMarca(mk)).op.novas, true); assert.equal('novas' in lerMarca(textoDaMarca({ ...mk, op: {} })).op, false);
  const comum = '<w:r><w:drawing><wp:inline><wp:extent cx="1" cy="1"/></wp:inline></w:drawing></w:r>'; assert.equal(comReserva(comum), comum);
});
