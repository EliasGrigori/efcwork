import test from 'node:test';
import assert from 'node:assert/strict';
import { campoSimples, comResultado, seqXml, refXml, numerosSeq, legendaXml, comEstiloLegenda, legendaDoParagrafo, indiceXml, ehIndiceIlustracoes, rotuloDoIndice, nomeValido, limparNome, maiorId } from '../../src/documento/legendasXml.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';

const EST = '<w:styles xmlns:w="w"><w:style w:type="paragraph" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>';
test('legendas: campo SEQ e REF simples, ler e trocar o resultado', () => {
  const s = seqXml('Figura', 3);
  assert.deepEqual(campoSimples(s).codigo, 'SEQ'); assert.equal(campoSimples(s).args[0], 'Figura');
  const t = comResultado(s, '7'); assert.match(t, /<w:t xml:space="preserve">7<\/w:t>/); assert.match(t, /SEQ Figura/);
  assert.equal(campoSimples(refXml('_Ref1', 'PAGEREF', '2')).codigo, 'PAGEREF');
});
test('legendas: os números seguem a ordem do texto, um contador por rótulo; \\r recomeça', () => {
  const l = [seqXml('Figura', 9), seqXml('Tabela', 9), seqXml('Figura', 9), seqXml('Figura', 9).replace('\\* ARABIC', '\\r 10'), seqXml('Tabela', 9)].map((b, i) => ({ chave: i, bruto: b }));
  assert.deepEqual([...numerosSeq(l).values()], ['1', '1', '2', '10', '2']);
});
test('legenda: estilo caption acrescentado uma vez; parágrafo com indicador em volta de rótulo e número', () => {
  const e = comEstiloLegenda(EST); assert.equal(comEstiloLegenda(e.xml).xml, e.xml);
  const x = legendaXml({ rotulo: 'Figura', numero: 1, texto: 'pH & cálcio', estilo: e.id, marca: '_Ref123', idMarca: 5 });
  assert.match(x, /<w:bookmarkStart w:id="5" w:name="_Ref123"\/><w:r><w:t xml:space="preserve">Figura <\/w:t><\/w:r><w:fldSimple[^>]*SEQ Figura[\s\S]*<w:bookmarkEnd w:id="5"\/><w:r><w:t xml:space="preserve"> – pH &amp; cálcio/);
  const p = lerCorpo('<w:document><w:body>' + x + '</w:body></w:document>').blocos[0];
  const l = legendaDoParagrafo(p.itens);
  assert.equal(l.rotulo, 'Figura'); assert.equal(l.marca, '_Ref123'); assert.equal(l.texto, 'Figura 1 – pH & cálcio');
});
test('índice de ilustrações: campo TOC \\c, links, pontinhos, PAGEREF; lê o rótulo de volta', () => {
  const x = indiceXml([{ texto: 'Figura 1 – A', marca: '_Ref1', pagina: '2' }], { rotulo: 'Figura', lider: 'dot', numeros: true, links: true }, 'IndicedeIlustracoes', 8000, 3);
  assert.ok(ehIndiceIlustracoes(x)); assert.match(x, /TOC \\h \\z \\c "Figura"/); assert.match(x, /PAGEREF _Ref1 \\h/); assert.match(x, /w:anchor="_Ref1"/); assert.equal(rotuloDoIndice(x), 'Figura');
  assert.match(indiceXml([], { rotulo: 'Tabela' }, 'X', 8000), /Nenhuma entrada/);
});
test('indicador: nome válido, limpeza e maior id', () => {
  assert.ok(nomeValido('ponto_tres')); assert.ok(!nomeValido('1abc')); assert.ok(!nomeValido('a b'));
  assert.equal(limparNome(' 3 Ponto três! '), 'Ponto_três'); assert.equal(maiorId('<w:bookmarkStart w:id="4" w:name="a"/><w:bookmarkEnd w:id="9"/>'), 9);
});
