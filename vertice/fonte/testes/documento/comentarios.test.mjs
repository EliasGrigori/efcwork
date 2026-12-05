/* v0.6.144 (0.7.5a): os comentários do Word (comments.xml, commentsExtended.xml e as marcas no texto) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { lerComentarios, comComentario, comTexto, comResolvido, semComentarios, semParteDeComentarios, idLivre, marcas, marcaDaIlha, semMarcasXml, limparComentarios, iniciaisDe } from '../../src/documento/comentariosXml.js';
import { documentoEmBranco } from '../../src/documento/conteudo.js';
import { modoDe } from '../../src/documento/protecaoLer.js';

const base = () => documentoEmBranco().partes;
const parte = (p, n) => (p.find((x) => x.nome === n) || {}).texto || '';

test('comentário novo: comments.xml, commentsExtended.xml, rels e content types; lê de volta autor, data, texto e iniciais', () => {
  const p = comComentario(base(), { id: '0', autor: 'Carla Dias', data: '2026-12-05T14:00:00Z', texto: 'Conferir a data\nda coleta' });
  assert.match(parte(p, 'word/_rels/document.xml.rels'), /relationships\/comments" Target="comments.xml"/);
  assert.match(parte(p, 'word/_rels/document.xml.rels'), /2011\/relationships\/commentsExtended" Target="commentsExtended.xml"/);
  assert.match(parte(p, '[Content_Types].xml'), /PartName="\/word\/comments.xml" ContentType="application\/vnd.openxmlformats-officedocument.wordprocessingml.comments\+xml"/);
  const l = lerComentarios(p);
  assert.equal(l.length, 1);
  assert.deepEqual({ id: l[0].id, autor: l[0].autor, iniciais: l[0].iniciais, texto: l[0].texto, resolvido: l[0].resolvido, pai: l[0].pai }, { id: '0', autor: 'Carla Dias', iniciais: 'CD', texto: 'Conferir a data\nda coleta', resolvido: false, pai: null });
  assert.match(l[0].paraId, /^[0-7][0-9A-F]{7}$/);
  assert.match(parte(p, 'word/comments.xml'), /<w:annotationRef\/>/);
});

test('resposta e resolver: w15:paraIdParent liga a resposta; done="1" vale para a conversa; reabrir volta', () => {
  let p = comComentario(base(), { id: '0', autor: 'Ana', data: '2026-12-05T14:00:00Z', texto: 'A' });
  p = comComentario(p, { id: '1', autor: 'Bia', data: '2026-12-05T14:05:00Z', texto: 'B', pai: '0' });
  let l = lerComentarios(p);
  assert.equal(l[1].pai, '0');
  assert.match(parte(p, 'word/commentsExtended.xml'), new RegExp(`w15:paraId="${l[1].paraId}" w15:paraIdParent="${l[0].paraId}"`));
  p = comResolvido(p, '0', true); l = lerComentarios(p);
  assert.deepEqual(l.map((c) => c.resolvido), [true, true]);
  p = comResolvido(p, '0', false); l = lerComentarios(p);
  assert.deepEqual(l.map((c) => c.resolvido), [false, false]);
});

test('editar o texto mantém autor e data; trocar o autor refaz as iniciais', () => {
  let p = comComentario(base(), { id: '3', autor: 'Ana Lima', data: '2026-12-05T14:00:00Z', texto: '' });
  p = comTexto(p, '3', 'Texto & <novo>', 'Rui Melo Prado');
  const c = lerComentarios(p)[0];
  assert.deepEqual([c.texto, c.autor, c.iniciais, c.data], ['Texto & <novo>', 'Rui Melo Prado', 'RMP', '2026-12-05T14:00:00Z']);
  assert.equal(iniciaisDe(''), '?');
});

test('excluir leva as respostas; sem comentário nenhum, as partes e ligações saem', () => {
  let p = comComentario(base(), { id: '0', autor: 'Ana', data: '2026-12-05T14:00:00Z', texto: 'A' });
  p = comComentario(p, { id: '1', autor: 'Bia', data: '2026-12-05T14:00:00Z', texto: 'B', pai: '0' });
  p = comComentario(p, { id: '2', autor: 'Cid', data: '2026-12-05T14:00:00Z', texto: 'C' });
  p = semComentarios(p, ['0']);
  assert.deepEqual(lerComentarios(p).map((c) => c.id), ['2']);
  assert.doesNotMatch(parte(p, 'word/commentsExtended.xml'), /paraIdParent/);
  p = semParteDeComentarios(semComentarios(p, ['2']));
  assert.ok(!p.some((x) => /comments/.test(x.nome)));
  assert.doesNotMatch(parte(p, 'word/_rels/document.xml.rels'), /comments/);
  assert.doesNotMatch(parte(p, '[Content_Types].xml'), /comments/);
});

test('marcas: ids livres, reconhecer a marca sozinha e tirar marca de dentro de outra ilha', () => {
  const p = comComentario(base(), { id: '4', autor: 'A', data: '2026-12-05T14:00:00Z', texto: 'x' });
  assert.equal(idLivre(p, '<w:commentRangeStart w:id="7"/>'), '8');
  const M = marcas('5');
  assert.deepEqual([marcaDaIlha(M.ini), marcaDaIlha(M.fim), marcaDaIlha(M.ref)], [{ tipo: 'ini', id: '5' }, { tipo: 'fim', id: '5' }, { tipo: 'ref', id: '5' }]);
  assert.deepEqual(marcaDaIlha('<w:r><w:rPr><w:rStyle w:val="Refdecomentrio"/></w:rPr><w:commentReference w:id="9"/></w:r>'), { tipo: 'ref', id: '9' });
  assert.equal(marcaDaIlha('<w:r><w:t>a</w:t></w:r>'), null);
  const link = `<w:hyperlink r:id="rId9">${M.ini}<w:r><w:t>site</w:t></w:r>${M.fim}${M.ref}</w:hyperlink>`;
  assert.equal(semMarcasXml(link, ['5']), '<w:hyperlink r:id="rId9"><w:r><w:t>site</w:t></w:r></w:hyperlink>');
});

test('salvar como Word: comentário sem marca no texto sai; marca sem comentário sai; resposta fica com o comentário de cima', () => {
  let p = comComentario(base(), { id: '0', autor: 'A', data: '2026-12-05T14:00:00Z', texto: 'fica' });
  p = comComentario(p, { id: '1', autor: 'B', data: '2026-12-05T14:00:00Z', texto: 'resposta', pai: '0' });
  p = comComentario(p, { id: '2', autor: 'C', data: '2026-12-05T14:00:00Z', texto: 'texto apagado' });
  const M = marcas('0'), S = marcas('9');
  const corpo = { antes: '', depois: '', blocos: [{ tipo: 'p', abre: '<w:p>', pPr: '', bruto: '', assin: '', itens: [{ tipo: 'ilha', nome: 'w:commentRangeStart', bruto: M.ini, texto: '' }, { tipo: 'texto', texto: 'a', rPr: '' }, { tipo: 'ilha', nome: 'w:commentRangeEnd', bruto: M.fim, texto: '' }, { tipo: 'ilha', nome: 'w:r', bruto: M.ref, texto: '' }, { tipo: 'ilha', nome: 'w:commentRangeStart', bruto: S.ini, texto: '' }] }] };
  const l = limparComentarios(p, corpo);
  assert.deepEqual(lerComentarios(l.partes).map((c) => c.id), ['0', '1']);
  assert.equal(l.corpo.blocos[0].itens.length, 4);
});

test('a proteção "Comentários" vira o modo de só comentar', () => {
  assert.equal(modoDe({ ligada: true, edit: 'comments' }), 'comentarios');
  assert.equal(modoDe({ ligada: true, edit: 'readOnly' }), 'nada');
  assert.equal(modoDe({ ligada: true, edit: 'forms' }), 'campos');
});
