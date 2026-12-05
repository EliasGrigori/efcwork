/* v0.6.147 (0.7.5d): Comparar, Combinar e Histórico de Versões */
import test from 'node:test';
import assert from 'node:assert/strict';
import { compararDocumentos, combinarDocumentos, aceitarCorpo } from '../../src/documento/comparar.js';
import { paragrafoXml } from '../../src/documento/docx/gravarDocx.js';
import { novaVersao, comVersao, precisaAuto, conteudoDaVersao, MAX_VERSOES } from '../../src/documento/versoesDoc.js';
import { comComentario, lerComentarios, marcas } from '../../src/documento/comentariosXml.js';
import { documentoEmBranco } from '../../src/documento/conteudo.js';

const P = (t, extra = {}) => ({ tipo: 'p', abre: '<w:p>', pPr: '', bruto: '', assin: '', itens: [{ tipo: 'texto', texto: t, rPr: '' }], ...extra });
const corpo = (...ps) => ({ antes: '<w:document><w:body>', depois: '</w:body></w:document>', blocos: [...ps, { tipo: 'ilha', nome: 'w:sectPr', bruto: '<w:sectPr/>', texto: '' }] });
const comoTexto = (b) => b.itens.map((i) => (i.tipo === 'texto' ? (i.rev ? `[${i.rev.t}:${i.texto}]` : i.texto) : '')).join('');

test('Comparar: palavra trocada vira excluída + inserida, com o rótulo; parágrafo igual fica igual', () => {
  const a = corpo(P('Cloro de 1,2 mg/L na saída.'), P('Fim.'));
  const b = corpo(P('Cloro de 0,8 mg/L na saída da ETA.'), P('Fim.'));
  const r = compararDocumentos({ corpoA: a, corpoB: b, partesB: [], autor: 'Rui', data: '2026-12-05T12:00:00Z' }).corpo;
  assert.equal(comoTexto(r.blocos[0]), 'Cloro de [del:1,2][ins:0,8] mg/L na saída[ins: da ETA].');
  assert.equal(r.blocos[0].itens.find((i) => i.rev).rev.autor, 'Rui');
  assert.equal(comoTexto(r.blocos[1]), 'Fim.');
  assert.equal(r.blocos[r.blocos.length - 1].nome, 'w:sectPr');
});

test('Comparar: parágrafo novo e parágrafo que saiu levam a marca ¶ (aceitar ou rejeitar tira a linha)', () => {
  const a = corpo(P('Um.'), P('Dois.'), P('Três.'));
  const b = corpo(P('Um.'), P('Três.'), P('Quatro.'));
  const r = compararDocumentos({ corpoA: a, corpoB: b, partesB: [], autor: 'Ana', data: '2026-12-05T12:00:00Z' }).corpo;
  const txt = r.blocos.filter((x) => x.tipo === 'p').map(comoTexto);
  assert.deepEqual(txt, ['Um.', '[del:Dois.]', 'Três.', '[ins:Quatro.]']);
  assert.match(r.blocos[1].pPr, /<w:pPr><w:rPr><w:del w:id="\d+" w:author="Ana" w:date="2026-12-05T12:00:00Z"\/><\/w:rPr><\/w:pPr>/);
  assert.match(r.blocos[3].pPr, /<w:ins w:id="\d+" w:author="Ana"/);
  assert.match(paragrafoXml(r.blocos[1]), /<w:del w:id="\d+" w:author="Ana"[^>]*><w:r><w:delText xml:space="preserve">Dois\.<\/w:delText><\/w:r><\/w:del>/);
});

test('Comparar trata as alterações que já estavam como aceitas; aceitarCorpo tira as marcas', () => {
  const comRev = { ...P(''), itens: [{ tipo: 'texto', texto: 'Velho ', rPr: '', rev: { t: 'del', id: '1', autor: 'X', data: '' } }, { tipo: 'texto', texto: 'Novo', rPr: '', rev: { t: 'ins', id: '2', autor: 'X', data: '' } }] };
  assert.equal(comoTexto(aceitarCorpo(corpo(comRev)).blocos[0]), 'Novo');
  const r = compararDocumentos({ corpoA: corpo(P('Novo')), corpoB: corpo(comRev), partesB: [], autor: 'A', data: '' }).corpo;
  assert.equal(comoTexto(r.blocos[0]), 'Novo');
});

test('Combinar: guarda a alteração que o revisado já tinha e junta os comentários dos dois (com números novos)', () => {
  const base = documentoEmBranco().partes;
  const MA = marcas('0');
  const pA = comComentario(base, { id: '0', autor: 'Ana', data: '2026-12-05T10:00:00Z', texto: 'Do original' });
  const pB = comComentario(base, { id: '0', autor: 'Bia', data: '2026-12-05T11:00:00Z', texto: 'Do revisado' });
  const a = corpo({ ...P(''), itens: [{ tipo: 'ilha', nome: 'w:commentRangeStart', bruto: MA.ini, texto: '' }, { tipo: 'texto', texto: 'Texto base', rPr: '' }, { tipo: 'ilha', nome: 'w:commentRangeEnd', bruto: MA.fim, texto: '' }, { tipo: 'ilha', nome: 'w:r', bruto: MA.ref, texto: '' }] });
  const b = corpo({ ...P(''), itens: [{ tipo: 'ilha', nome: 'w:commentRangeStart', bruto: MA.ini, texto: '' }, { tipo: 'texto', texto: 'Texto base', rPr: '' }, { tipo: 'texto', texto: ' extra', rPr: '', rev: { t: 'ins', id: '7', autor: 'Bia', data: '' } }, { tipo: 'ilha', nome: 'w:commentRangeEnd', bruto: MA.fim, texto: '' }, { tipo: 'ilha', nome: 'w:r', bruto: MA.ref, texto: '' }] });
  const r = combinarDocumentos({ corpoA: a, partesA: pA, corpoB: b, partesB: pB, autor: 'C', data: '' });
  const l = lerComentarios(r.partes);
  assert.deepEqual(l.map((c) => c.texto).sort(), ['Do original', 'Do revisado']);
  const ids = [...JSON.stringify(r.corpo.blocos).matchAll(/commentRangeStart w:id=\\"(\d+)/g)].map((m) => m[1]).sort();
  assert.deepEqual(ids, l.map((c) => c.id).sort());
  assert.ok(r.corpo.blocos[0].itens.some((i) => i.rev && i.rev.autor === 'Bia' && i.texto === ' extra'));
});

test('Histórico de Versões: só as partes de texto vão na versão; restaurar traz as imagens de agora; limite de versões; automática a cada 10 min', () => {
  const c = { corpo: corpo(P('Versão 1')), partes: [{ nome: 'word/styles.xml', texto: '<s/>' }, { nome: 'word/media/a.png', b64: 'AAAA' }] };
  const v = novaVersao(c, { por: 'Ana', motivo: 'Antes da auditoria', em: '2026-12-05T10:00:00.000Z' });
  assert.deepEqual(v.partes.map((p) => p.nome), ['word/styles.xml']);
  const volta = conteudoDaVersao(v, { partes: [{ nome: 'word/styles.xml', texto: '<s2/>' }, { nome: 'word/media/a.png', b64: 'BBBB' }] });
  assert.deepEqual(volta.partes.map((p) => [p.nome, p.texto || p.b64]), [['word/styles.xml', '<s/>'], ['word/media/a.png', 'BBBB']]);
  let l = [];
  for (let i = 0; i < MAX_VERSOES + 3; i++) l = comVersao(l, novaVersao(c, { em: new Date(Date.parse('2026-12-05T10:00:00Z') + i * 60000).toISOString() }));
  assert.equal(l.length, MAX_VERSOES);
  assert.equal(precisaAuto([], Date.now()), true);
  assert.equal(precisaAuto([{ em: new Date().toISOString() }]), false);
  assert.equal(precisaAuto([{ em: new Date(Date.now() - 11 * 60000).toISOString() }]), true);
});
