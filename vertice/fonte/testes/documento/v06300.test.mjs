/* v0.6.300: letra da nota e do comentário, sumário com título em tabela, referência a nota. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { comLinhasNovas, trechosComLetra } from '../../src/documento/notaTrecho.js';
import { comTexto, lerComentarios } from '../../src/documento/comentariosXml.js';
import { comTextoDaNota, lerNotas } from '../../src/documento/notasXml.js';
import { titulosDoCorpo, comMarcasDeTitulo, linhasDoSumario } from '../../src/documento/sumarioXml.js';
import { refXml, campoSimples } from '../../src/documento/legendasXml.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
const P = (t, r = '', a = '') => `<w:p${a}><w:r>${r && `<w:rPr>${r}</w:rPr>`}<w:t xml:space="preserve">${t}</w:t></w:r></w:p>`, simples = (t) => P(t);
test('linhas a mais e a menos: o que não mudou fica com a letra', () => {
  const ps = [P('um', '<w:b/>'), P('dois', '<w:i/>'), P('três')]; assert.deepEqual(comLinhasNovas(ps, ['um', 'novo', 'dois', 'três'], simples), [ps[0], P('novo'), ps[1], ps[2]]); assert.deepEqual(comLinhasNovas(ps, ['um', 'três'], simples), [ps[0], ps[2]]); assert.match(comLinhasNovas(ps, ['um', 'dois e meio', 'três'], simples)[1], /<w:i\/><\/w:rPr><w:t[^>]*>dois e meio</);
  assert.deepEqual(trechosComLetra(P('a', '<w:b/>').replace('</w:p>', '') + '<w:r><w:rPr><w:b w:val="0"/><w:u w:val="single"/></w:rPr><w:t>c</w:t></w:r></w:p>'), [{ t: 'a', n: true, i: false, s: false, r: false }, { t: 'c', n: false, i: false, s: true, r: false }]);
});
const com = (c) => [{ nome: 'word/comments.xml', texto: `<w:comments xmlns:w="w" xmlns:w14="x">${c}</w:comments>` }];
test('editar o comentário do Word não tira o negrito dele', () => {
  const ref = '<w:r><w:annotationRef/></w:r>', p = com(`<w:comment w:id="3" w:author="Ana" w:date="D" w:initials="A"><w:p w14:paraId="00000001">${ref}<w:r><w:rPr><w:b/></w:rPr><w:t>Confira</w:t></w:r><w:r><w:t xml:space="preserve"> o valor</w:t></w:r></w:p><w:p w14:paraId="00000002"><w:r><w:rPr><w:i/></w:rPr><w:t>fim</w:t></w:r></w:p></w:comment>`);
  assert.deepEqual(lerComentarios(p)[0].letra[0].map((x) => [x.t, x.n]), [['Confira', true], [' o valor', false]]); const a = comTexto(p, '3', 'Confira o valor novo\nfim'), x = a[0].texto; assert.equal(lerComentarios(a)[0].texto, 'Confira o valor novo\nfim'); assert.match(x, /<w:b\/><\/w:rPr><w:t>Confira/); assert.match(x, /<w:i\/>/); assert.equal(lerComentarios(a)[0].paraId, '00000002');
  const b = comTexto(p, '3', 'Confira o valor\nmais uma\nfim'); assert.equal(lerComentarios(b)[0].texto, 'Confira o valor\nmais uma\nfim'); assert.equal(lerComentarios(b)[0].paraId, '00000002'); assert.equal((b[0].texto.match(/annotationRef/g) || []).length, 1); assert.equal(new Set(b[0].texto.match(/paraId="[^"]*"/g)).size, b[0].texto.match(/paraId="[^"]*"/g).length); const c = comTexto(p, '3', 'Confira'); assert.equal(lerComentarios(c)[0].paraId, '00000002'); assert.equal(lerComentarios(c)[0].texto, 'Confira');
  assert.ok(!lerComentarios(com('<w:comment w:id="1" w:author="A"><w:p><w:r><w:t>x</w:t></w:r></w:p></w:comment>'))[0].letra);
});
test('nota com uma linha a mais guarda a letra do resto', () => {
  const xml = `<w:footnotes xmlns:w="w"><w:footnote w:id="2"><w:p><w:pPr><w:pStyle w:val="FootnoteText"/></w:pPr><w:r><w:footnoteRef/></w:r><w:r><w:t xml:space="preserve"> </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>Norma</w:t></w:r></w:p></w:footnote></w:footnotes>`, r = comTextoDaNota([{ nome: 'word/footnotes.xml', texto: xml }, { nome: 'word/styles.xml', texto: '<w:styles/>' }], 'f', '2', 'Norma\nde 2026'), n = lerNotas(r, 'f')[0]; assert.equal(n.texto, 'Norma\nde 2026'); assert.match(n.paragrafos[0], /<w:b\/>/); assert.equal((r[0].texto.match(/footnoteRef\/>/g) || []).length, 1);
});
const EST = '<w:styles><w:style w:type="paragraph" w:styleId="T1"><w:name w:val="heading 1"/></w:style></w:styles>', T = (t) => P(t).replace('<w:p>', '<w:p><w:pPr><w:pStyle w:val="T1"/></w:pPr>');
test('sumário: título dentro de tabela (e de tabela dentro de tabela) entra, com a página da linha', () => {
  const c = lerCorpo(`<w:document><w:body>${T('Um')}<w:tbl><w:tr><w:tc>${P('x')}</w:tc></w:tr><w:tr><w:tc>${T('Dois')}<w:tbl><w:tr><w:tc>${T('Três')}</w:tc></w:tr></w:tbl>${P('')}</w:tc></w:tr></w:tbl></w:body></w:document>`);
  assert.deepEqual(titulosDoCorpo(c, EST).map((t) => t.texto), ['Um']); const l = titulosDoCorpo(c, EST, { tabelas: true }); assert.deepEqual(l.map((t) => [t.texto, t.dentro, t.linha]), [['Um', undefined, undefined], ['Dois', 1, 1], ['Três', 2, 1]]);
  const r = comMarcasDeTitulo(c, l); assert.equal((r.corpo.blocos[1].bruto.match(/_Toc/g) || []).length, 2); assert.ok(titulosDoCorpo(r.corpo, EST, { tabelas: true }).every((t) => /^_Toc/.test(t.marca))); assert.deepEqual(linhasDoSumario(r.titulos, new Map([[0, '1'], ['1.1', '4']])).map((x) => x.pagina), ['1', '4', '4']);
});
test('campo da referência: acima ou abaixo e nota', () => { assert.deepEqual(campoSimples(refXml('_Ref1', 'NOTEREF', '2', true, ' \\p')), { instr: 'NOTEREF _Ref1 \\p \\h', codigo: 'NOTEREF', args: ['_Ref1', '\\p', '\\h'] }); });
