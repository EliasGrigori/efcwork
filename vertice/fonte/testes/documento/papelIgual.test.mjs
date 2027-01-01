/* v0.6.323 a v0.6.325: as contas do papel igual à tela, sem tela: espaço dos parágrafos (D-285 e D-286), foto do SmartArt (D-284), proposta que esvazia a célula (D-287). */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { daFila, entre, ladosDe } from '../../src/documento/espacos.js'; import { lerEstilos } from '../../src/documento/estilos.js';
import { conteudoDoDocx } from '../../src/documento/conteudo.js'; import { desenhoDe, fotosDoDesenho, lerDesenho } from '../../src/documento/smartArtDoc.js';
import { prenderLinhas, semPartirJuntas } from '../../src/documento/paginar.js'; import { cssDoTrecho } from '../../src/documento/esquema.js'; import { cssDoTab } from '../../src/documento/tabsDoc.js';
import { aplicarItens, avaliar, itensDe, paragrafosDe } from '../../src/documento/propostaDoc.js'; import { semGradeVelha } from '../../src/documento/tabelaPm.js'; import { comecaNaLinhaNova } from '../../src/documento/tabelaParte.js';
const abre = async (n) => conteudoDoDocx(new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url))), { nome: n });
test('o espaço entre dois parágrafos: o maior; a soma com a opção do Word; o contextual some no mesmo estilo', () => {
  const a = { estilo: 'N', depois: 8 }, b = { estilo: 'N', antes: 12 }; assert.equal(entre(a, b), 12); assert.equal(entre(a, b, true), 20); assert.equal(entre(a, null), 8);
  assert.equal(entre({ ...a, contextual: true }, { estilo: 'N', antes: 3 }), 3); assert.equal(entre({ ...a, contextual: true }, { estilo: 'X', antes: 3 }), 8);
  assert.deepEqual(daFila([{ estilo: 'N', antes: 6, depois: 8 }, b, null]), [{ cima: 6, baixo: 0 }, { cima: 12, baixo: 0 }, { cima: 0, baixo: 0 }], 'a célula leva o antes do 1º');
  assert.deepEqual(daFila([{ estilo: 'N', antes: 0, depois: 8 }]), [{ cima: 0, baixo: 8 }], 'e o depois do último');
  assert.deepEqual(ladosDe({ f: { estilo: 'A' }, fFim: { estilo: 'B', contextual: true }, depois: 9 }, { f: { estilo: 'B' }, antes: 4 }), { depois: 0, antes: 4 }, 'o controle responde pelo último parágrafo dele');
});
test('o espaço Automático vale 14 pt (5 pt com a opção antiga), some na lista e no começo da célula', () => {
  const S = '<w:styles><w:style w:type="paragraph" w:default="1" w:styleId="N"><w:pPr><w:spacing w:before="100" w:beforeAutospacing="1" w:after="100" w:afterAutospacing="1"/></w:pPr></w:style></w:styles>', E = lerEstilos({ estilos: S, ajustes: '' });
  const p = E.paragrafo('').p; assert.equal(p.antes, 14); assert.equal(p.depois, 14); assert.deepEqual(daFila([p]), [{ cima: 0, baixo: 14 }]); assert.equal(entre(p, p), 14); assert.equal(entre({ ...p, numId: '3' }, { ...p, numId: '3' }), 0);
  const q = E.paragrafo('<w:pPr><w:spacing w:before="240" w:beforeAutospacing="0"/></w:pPr>').p; assert.equal(q.antes, 12); assert.equal(q.depois, 14); assert.equal(E.paragrafo('<w:pPr><w:spacing w:afterAutospacing="0"/></w:pPr>').p.depois, 5, 'desligado volta ao número guardado');
  assert.equal(E.paragrafo('<w:pPr><w:spacing w:before="40"/></w:pPr>').p.antes, 14, 'ligado no estilo, o número do parágrafo não conta');
  assert.equal(lerEstilos({ estilos: S, ajustes: '<w:doNotUseHTMLParagraphAutoSpacing/>' }).paragrafo('').p.antes, 5); assert.equal(E.paragrafo('').p.antes, 14, 'um documento não muda o outro');
});
test('a foto de fundo da forma do SmartArt: qual é, o quanto passa da forma e o endereço', async () => {
  const c = await abre('papel/amostra-smartart-foto.docx'), b = c.corpo.blocos.flatMap((x) => x.itens || []).find((i) => /dgm:relIds/.test(i.bruto || '')).bruto, fs = lerDesenho(desenhoDe(c.partes, b)).formas.filter((f) => f.foto), onde = fotosDoDesenho(c.partes, b);
  assert.equal(fs.length, 3); assert.deepEqual(fs[1].foto.folga, [0, -0.2, 0, -0.2]); assert.deepEqual(fs[0].foto.corte, [0, 0, 0, 0]); assert.ok(fs.every((f) => f.fundo === null && /^data:image\/png;base64,/.test(onde(f.foto.id)))); assert.equal(onde('rId99'), null);
});
test('proposta que tira todos os parágrafos da célula: fica um vazio e o resto é aplicado', async () => {
  const c = (await abre('notas-e-comentario-teste.docx')).corpo, { lista } = paragrafosDe(c), cel = lista.filter((x) => /^(Título na tabela|conteudo)$/.test(x.t)), it = itensDe(lista, { textos: Object.fromEntries(cel.map((x) => [x.n, null])), novos: [] });
  assert.equal(cel.length, 2); const d = aplicarItens(c, avaliar(c, it)), t = paragrafosDe(d).lista.map((x) => x.t); assert.equal(t.length, lista.length - 1); assert.ok(!t.includes('conteudo') && !t.includes('Título na tabela')); assert.ok(aplicarItens(c, avaliar(c, it), { autor: 'Rui' }));
});
test('as colunas de antes da revisão não entram na grade; a quebra de linha no começo do pedaço', () => {
  assert.equal(semGradeVelha('<w:tblGrid><w:gridCol w:w="10"/><w:tblGridChange w:id="1"><w:tblGrid><w:gridCol w:w="9"/></w:tblGrid></w:tblGridChange></w:tblGrid>'), '<w:tblGrid><w:gridCol w:w="10"/></w:tblGrid>');
  const par = (texto) => ({ content: { size: 1 }, nodeAt: () => ({ isText: false, attrs: { texto } }) }); assert.equal(comecaNaLinhaNova(par('\nabc'), 0), true); assert.equal(comecaNaLinhaNova(par('abc'), 0), false); assert.equal(comecaNaLinhaNova(par('\n'), 0), false);
});
test('dentro do controle cada parágrafo tem a regra dele: o sumário comprido não pula inteiro', () => {
  const L = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [2, 3], [2, 4], [3, 0], [3, 1]].map(([filho, sub]) => ({ filho, sub })); prenderLinhas(L, [{ manterProx: true, manterLinhas: true }, {}, {}, { manterLinhas: true }]);
  assert.deepEqual(L.map((l) => !!l.presa), [false, true, false, true, false, false, true, false, true]); assert.equal(semPartirJuntas(L, 0, 1), 0, 'o título não fica sozinho no pé'); assert.equal(semPartirJuntas(L, 0, 2), 2); assert.equal(semPartirJuntas(L, 0, 6), 5, 'viúva');
});
test('sobrescrito e tabulação não deixam a linha mais alta', () => {
  const b = { fonte: 'Calibri', pt: 11 }; assert.match(cssDoTrecho({ ...b, posicao: 'super' }, b), /line-height:0;/); assert.doesNotMatch(cssDoTrecho({ ...b }, b), /line-height/); assert.match(cssDoTab(10, 'dot'), /overflow:clip/);
});
