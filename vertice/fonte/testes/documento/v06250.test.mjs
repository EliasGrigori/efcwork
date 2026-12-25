/* v0.6.250: a ligação do Documento com a Planilha (marca, conferência, gráfico para o Word) e o desenho do gráfico que não mudava (D-120). Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { textoDaMarca, lerMarca, marcarTabela, marcarGrafico, conferir, digital, seloDaFicha } from '../../src/documento/ligacoesPlanilha.js';
import { graficosDoLivro, graficoParaWord, pastaDoGrafico, comValoresDeAgora } from '../../src/documento/graficoDaPlanilha.js';
import { svgCache } from '../../src/documento/graficoDoc.js';
import { Motor } from '../../src/planilha/motor.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';

const livro = (b2 = 120) => ({ v: 1, ordem: ['a', 'b'], nomes: {}, seq: 5, estilos: [{}], abas: { a: { id: 'a', nome: "Colheita d'água", cel: { A1: { v: 'Talhão' }, B1: { v: 'Caixas' }, A2: { v: 'T-01' }, B2: { v: b2 }, A3: { v: 'T-02' }, B3: { f: 'B2/2' } },
  objs: [{ id: 'g1', tipo: 'grafico', l: 0, c: 3, w: 400, h: 240, g: { t: 'colunas', titulo: 'Caixas & mais', dados: { aba: '', fx: 'A1:B3' }, op: {} } }, { id: 'g2', tipo: 'grafico', l: 9, c: 3, w: 400, h: 240, g: { t: 'cx', cx: { tipo: 'funnel' } } }] }, b: { id: 'b', nome: 'Vazia', cel: {} } } });
const banco = (reg) => ({ backend: { um: async (id) => reg[id] && { ficha: reg[id].ficha } }, abrir: async (id) => { reg[id].vezes = (reg[id].vezes || 0) + 1; return { conteudo: reg[id].c }; } });

test('v0.6.250: a marca vai e volta com qualquer nome, e o texto comum do Texto Alternativo não é ligação', () => {
  const m = { tipo: 't', id: 'x|1', aba: 'a]', alvo: '*', op: { cores: true, grade: false, repetir: true }, modo: 's', dig: 'abc', selo: '2026.3', nome: 'Colheita "boa" [1]|' }, t = textoDaMarca(m), r = lerMarca(t);
  assert.deepEqual({ ...r, nome: 0 }, { ...m, nome: 0 }); assert.match(t, /^Tabela ligada à planilha/); assert.equal(lerMarca('Foto do pomar'), null); assert.equal(lerMarca('[vtc1|t|a]'), null);
  const x = marcarTabela('<w:tblPr><w:tblStyle w:val="A"/><w:tblLook w:val="04A0"/></w:tblPr><w:tblGrid/>', m); assert.match(x, /<w:tblLook[^>]*\/><w:tblDescription w:val="[^"]*\[vtc1\|/); assert.equal(marcarTabela(x, null).includes('vtc1'), false); assert.equal((marcarTabela(x, m).match(/tblDescription/g) || []).length, 1);
  const d = '<wp:docPr id="1" name="Gráfico 1"/>', g = marcarGrafico(d, { ...m, tipo: 'g' }); assert.match(g, /^<wp:docPr id="1" name="Gráfico 1" descr="[^"]*vtc1[^"]*"\/>$/); assert.equal(marcarGrafico(g, null), d);
});
test('v0.6.250: conferir diz o que mudou, o que está igual, o que sumiu, e não abre a planilha que ninguém mexeu', async () => {
  const f = { id: 'p1', tipo: 'planilha', nome: 'Colheita', alteradoEm: 10, gravacao: 2 }, reg = { p1: { ficha: f, c: livro() } }, B = banco(reg), m0 = { tipo: 't', id: 'p1', aba: 'a', alvo: '*', op: {}, modo: 'p', dig: '', selo: '' }, l = (m) => [{ pos: 1, m }];
  const [a] = await conferir(l(m0), B); assert.equal(a.estado, 'mudou'); const m1 = { ...m0, dig: a.novo.dig, selo: a.selo }; assert.equal((await conferir(l(m1), B))[0].estado, 'igual'); assert.equal(reg.p1.vezes, 1, 'com o mesmo selo não abre de novo');
  reg.p1.ficha = { ...f, alteradoEm: 11, gravacao: 3 }; assert.equal((await conferir(l(m1), B))[0].estado, 'igual', 'gravou sem mudar os valores'); reg.p1.c = livro(121); assert.equal((await conferir(l(m1), B))[0].estado, 'mudou');
  assert.equal((await conferir(l({ ...m1, id: 'nao' }), B))[0].estado, 'sumiu'); assert.match((await conferir(l({ ...m1, aba: 'zz' }), B))[0].erro, /aba não existe/); assert.match((await conferir(l({ ...m1, aba: 'b' }), B))[0].erro, /vazia/); assert.match((await conferir(l({ ...m1, tipo: 'g', alvo: 'g9' }), B))[0].erro, /não está mais/); reg.p1.ficha = { ...f, status: 'lixeira' }; assert.equal((await conferir(l(m1), B))[0].estado, 'sumiu');
  assert.notEqual(seloDaFicha(f, new Date(2026, 0, 1)), seloDaFicha(f, new Date(2026, 0, 2)), 'HOJE pode mudar de um dia para o outro'); assert.notEqual(digital('ab'), digital('ba'));
});
test('v0.6.250: o gráfico vai para o Word com os números de agora e a pasta de dados nos mesmos endereços', async () => {
  const c = livro(), m = new Motor(c); assert.deepEqual(graficosDoLivro(c).map((x) => [x.id, x.vai]), [['g1', true], ['g2', false]]); assert.match(graficoParaWord(c, m, 'a', 'g2').erro, /ainda não vai/);
  const r = graficoParaWord(c, m, 'a', 'g1'); assert.match(r.xml, /<c:externalData r:id="rId1"><c:autoUpdate val="0"\/><\/c:externalData><\/c:chartSpace>$/); assert.doesNotMatch(r.xml, /urn:efcdocs|userShapes/); assert.match(r.xml, /<c:v>120<\/c:v>/); assert.match(r.xml, /<c:v>60<\/c:v>/); assert.equal(r.w, 300);
  const z = lerZip(Uint8Array.from(atob(await pastaDoGrafico(c, m, r.xml)), (x) => x.charCodeAt(0))), t = async (n) => new TextDecoder().decode(await z.bytes(n)); assert.match(await t('xl/workbook.xml'), /name="Colheita d'água"/); assert.match(await t('xl/worksheets/sheet1.xml'), /<c r="B2"><v>120<\/v><\/c>[\s\S]*<c r="B3"><v>60<\/v><\/c>/);
  const velho = `<c:cat><c:numRef><c:f>'Colheita d''água'!$A$2:$A$3</c:f></c:numRef></c:cat><c:val><c:numRef><c:f>'Colheita d''água'!$B$2:$B$3</c:f><c:numCache><c:formatCode>0.0</c:formatCode><c:ptCount val="1"/><c:pt idx="0"><c:v>9</c:v></c:pt></c:numCache></c:numRef></c:val>`, n = comValoresDeAgora(velho, c, m, 'a'); assert.match(n, /<c:strRef>.*<c:v>T-02<\/c:v>.*<\/c:strRef>/); assert.match(n, /<c:formatCode>0.0<\/c:formatCode><c:ptCount val="2"\/><c:pt idx="0"><c:v>120<\/c:v>/); assert.doesNotMatch(n, /<c:v>9</);
});
test('v0.6.250 (D-120): mudar um número para outro do mesmo tamanho desenha o gráfico de novo', () => {
  const c = livro(), a = graficoParaWord(c, new Motor(c), 'a', 'g1').xml, c2 = livro(200), b = graficoParaWord(c2, new Motor(c2), 'a', 'g1').xml.replace('<c:v>100</c:v>', '<c:v>60</c:v>'); assert.equal(svgCache(a, 300, 180) === svgCache(b, 300, 180), false);
});
