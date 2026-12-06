/* v0.6.148 (0.7.6a): notas de rodapé e de fim (footnotes.xml, endnotes.xml e as marcas no texto) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { lerNotas, comNota, comTextoDaNota, semNotas, idNotaLivre, refXml, marcasNoCorpo, numerosDasNotas, limparNotas, estiloDaNota } from '../../src/documento/notasXml.js';
import { documentoEmBranco } from '../../src/documento/conteudo.js';

const base = () => documentoEmBranco().partes;
const parte = (p, n) => (p.find((x) => x.nome === n) || {}).texto || '';
const corpoCom = (...itens) => ({ blocos: [{ tipo: 'p', abre: '<w:p>', pPr: '', itens: itens.map((b) => ({ tipo: 'ilha', nome: 'w:r', bruto: b, texto: '' })) }] });

test('nota de rodapé nova: footnotes.xml com os traços -1 e 0, rels, content types, settings e estilos; lê de volta o texto', () => {
  const p = comNota(base(), 'f', '1', 'Fonte: laudo do lote\nsegunda linha');
  assert.match(parte(p, 'word/_rels/document.xml.rels'), /relationships\/footnotes" Target="footnotes.xml"/);
  assert.match(parte(p, '[Content_Types].xml'), /PartName="\/word\/footnotes.xml" ContentType="application\/vnd.openxmlformats-officedocument.wordprocessingml.footnotes\+xml"/);
  assert.match(parte(p, 'word/footnotes.xml'), /<w:footnote w:type="separator" w:id="-1">/);
  assert.match(parte(p, 'word/footnotes.xml'), /<w:footnote w:type="continuationSeparator" w:id="0">/);
  assert.match(parte(p, 'word/settings.xml'), /<w:footnotePr><w:footnote w:id="-1"\/><w:footnote w:id="0"\/><\/w:footnotePr>/);
  assert.match(parte(p, 'word/styles.xml'), /w:styleId="FootnoteText"/);
  assert.match(parte(p, 'word/styles.xml'), /w:styleId="FootnoteReference"/);
  const l = lerNotas(p, 'f');
  assert.equal(l.length, 1);
  assert.equal(l[0].id, '1');
  assert.equal(l[0].texto, 'Fonte: laudo do lote\nsegunda linha');
  assert.match(l[0].paragrafos[0], /<w:footnoteRef\/>/);
});

test('o separador não é nota; a segunda nota e a de fim ficam em partes diferentes', () => {
  let p = comNota(base(), 'f', '1', 'Um');
  p = comNota(p, 'f', '2', 'Dois');
  p = comNota(p, 'e', '1', 'Fim');
  assert.deepEqual(lerNotas(p, 'f').map((n) => n.id + ':' + n.texto), ['1:Um', '2:Dois']);
  assert.deepEqual(lerNotas(p, 'e').map((n) => n.id + ':' + n.texto), ['1:Fim']);
  assert.match(parte(p, 'word/settings.xml'), /<w:endnotePr><w:endnote w:id="-1"\/>/);
  assert.equal(idNotaLivre(p, 'f'), '3');
  assert.equal(idNotaLivre(p, 'e'), '2');
});

test('estilo do Word em outra língua: usa o id que já existe no arquivo', () => {
  const b = base().map((x) => (x.nome === 'word/styles.xml' ? { ...x, texto: x.texto.replace('</w:styles>', '<w:style w:type="paragraph" w:styleId="Textodenotaderodap"><w:name w:val="footnote text"/></w:style><w:style w:type="character" w:styleId="Refdenotaderodap"><w:name w:val="footnote reference"/></w:style></w:styles>') } : x));
  assert.deepEqual(estiloDaNota(b, 'f'), { texto: 'Textodenotaderodap', ref: 'Refdenotaderodap' });
  const p = comNota(b, 'f', '1', 'X');
  assert.doesNotMatch(parte(p, 'word/styles.xml'), /w:styleId="FootnoteText"/);
  assert.match(parte(p, 'word/footnotes.xml'), /w:val="Textodenotaderodap"/);
});

test('trocar o texto e excluir a nota', () => {
  let p = comNota(base(), 'f', '1', 'Um');
  p = comNota(p, 'f', '2', 'Dois');
  p = comTextoDaNota(p, 'f', '1', 'Um & mais <b>');
  assert.equal(lerNotas(p, 'f')[0].texto, 'Um & mais <b>');
  p = semNotas(p, 'f', ['1']);
  assert.deepEqual(lerNotas(p, 'f').map((n) => n.id), ['2']);
});

test('o número vem da ordem das marcas no texto, por tipo', () => {
  const c = corpoCom(refXml('f', '5'), refXml('e', '1'), refXml('f', '2'), refXml('f', '5'));
  assert.deepEqual(marcasNoCorpo(c).map((m) => m.t + m.id), ['f5', 'e1', 'f2', 'f5']);
  const n = numerosDasNotas(c);
  assert.equal(n.get('f:5'), 1); assert.equal(n.get('e:1'), 1); assert.equal(n.get('f:2'), 2);
});

test('antes de salvar: a nota sem marca sai; a com marca fica; sem nada, nada muda', () => {
  let p = comNota(base(), 'f', '1', 'Fica');
  p = comNota(p, 'f', '2', 'Sai');
  const r = limparNotas(p, corpoCom(refXml('f', '1')));
  assert.deepEqual(lerNotas(r.partes, 'f').map((n) => n.id), ['1']);
  const vazio = limparNotas(base(), corpoCom());
  assert.equal(vazio.partes.length, base().length);
});

import { opcoesDeNotas, comOpcoesDeNotas, formatoDeNumero, converterNotas } from '../../src/documento/notasXml.js';
test('opções de notas: formato e começo no settings.xml; padrões do Word (1, 2, 3 e i, ii, iii)', () => {
  let p = comNota(base(), 'f', '1', 'A');
  p = comNota(p, 'e', '1', 'B');
  assert.deepEqual(opcoesDeNotas(p, 'f'), { fmt: 'decimal', ini: 1 });
  assert.deepEqual(opcoesDeNotas(p, 'e'), { fmt: 'lowerRoman', ini: 1 });
  p = comOpcoesDeNotas(p, 'f', { fmt: 'upperLetter', ini: 3 });
  assert.deepEqual(opcoesDeNotas(p, 'f'), { fmt: 'upperLetter', ini: 3 });
  assert.match(parte(p, 'word/settings.xml'), /<w:footnotePr><w:numFmt w:val="upperLetter"\/><w:numStart w:val="3"\/><w:footnote w:id="-1"\/><w:footnote w:id="0"\/><\/w:footnotePr>/);
  assert.equal(formatoDeNumero('lowerRoman', 14), 'xiv'); assert.equal(formatoDeNumero('lowerLetter', 27), 'aa'); assert.equal(formatoDeNumero('chicago', 5), '**');
});

test('converter nota de rodapé em nota de fim: o texto passa para endnotes.xml e a marca muda de nome', () => {
  let p = comNota(base(), 'f', '1', 'Texto da nota');
  const c = corpoCom(refXml('f', '1'));
  const r = converterNotas(p, c, 'f', ['1']);
  assert.deepEqual(lerNotas(r.partes, 'f'), []);
  assert.deepEqual(lerNotas(r.partes, 'e').map((n) => n.texto), ['Texto da nota']);
  assert.match(r.corpo.blocos[0].itens[0].bruto, /<w:endnoteReference w:id="1"\/>/);
  assert.match(r.corpo.blocos[0].itens[0].bruto, /w:val="EndnoteReference"/);
});
