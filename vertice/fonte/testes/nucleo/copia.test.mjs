/* v0.6.278 (0.8.74): a cópia de segurança: guarda tudo, volta igual, nunca apaga nem troca, e recusa o que está estragado. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { montarCopia, abrirCopia, situar, restaurarCopia, restaurarAjustes, lerAjustes, nomeDaCopia, juntarPastasDaCopia, fichaAoLado } from '../../src/copia/copia.js';
import { horaDeLembrar, copiasQueSaem, horaDaPasta } from '../../src/copia/quando.js';
import { criarBanco, bancoNaMemoria } from '../../src/nucleo/banco.js';
import { criarArquivo } from '../../src/nucleo/modelo.js';
import { registroInicial } from '../../src/pastas/pastas.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';

const loja = (ini = {}) => { const m = new Map(Object.entries(ini)); return { get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };
async function aparelho(nomes) { const b = criarBanco({ backend: bancoNaMemoria() }), l = []; for (const [n, tipo] of nomes) { const a = criarArquivo({ tipo, nome: n, autor: { id: 'u1', nome: 'Fulano' }, agora: '2026-12-20T10:00:00.000Z' }); if (tipo === 'planilha') a.conteudo.abas[a.conteudo.ordem[0]].cel.A1 = { v: n }; await b.criar(a); l.push(a.ficha.id); } return { b, ids: l }; }
const copiar = async (b, op = {}) => (await montarCopia({ fichas: await b.fichas(), ler: (id) => b.backend.um(id), ...op })).blob;
const voltar = async (b, blob, op = {}) => { const copia = await abrirCopia(blob), itens = situar(copia.itens, await b.fichas()); return { itens, r: await restaurarCopia({ copia, escolhidos: itens, por: (x) => b.backend.por(x), ...op }) }; };

test('num aparelho vazio, tudo volta igual, com o original e a lixeira', async () => {
  const { b, ids } = await aparelho([['Coletas', 'planilha'], ['Ata', 'docx'], ['Quadro da semana', 'postits']]); await b.mandarParaLixeira(ids[2]); const orig = new Map([[ids[0], { nome: 'coletas.xlsx', tipo: 'x/y', blob: new Blob([new Uint8Array([1, 2, 3])]) }]]);
  const blob = await copiar(b, { original: async (id) => orig.get(id) || null }), novo = criarBanco({ backend: bancoNaMemoria() }), voltaOrig = new Map(), { r } = await voltar(novo, blob, { porOriginal: async (id, o) => voltaOrig.set(id, o) });
  assert.equal(r.voltaram.length, 3); assert.equal(r.falharam.length, 0); for (const id of ids) { const x = await b.abrir(id), y = await novo.abrir(id); assert.deepEqual(y.conteudo, x.conteudo); assert.deepEqual(y.ficha, x.ficha); } assert.equal((await novo.abrir(ids[2])).ficha.status, 'lixeira'); assert.deepEqual([...new Uint8Array(await voltaOrig.get(ids[0]).blob.arrayBuffer())], [1, 2, 3]);
  /* é um ZIP comum: outro programa abre */ const z = lerZip(new Uint8Array(await blob.arrayBuffer())); assert.ok(z.tem('vertice.json'));
});
test('o igual fica, o diferente entra ao lado com outro nome, e nada do aparelho muda', async () => {
  const { b, ids } = await aparelho([['Coletas', 'planilha'], ['Ata', 'docx']]), blob = await copiar(b, { agora: new Date('2026-12-21T12:00:00.000Z') }); const a = await b.abrir(ids[0]); a.conteudo.abas[a.conteudo.ordem[0]].cel.A1 = { v: 'mudou depois' }; a.ficha = { ...a.ficha, alteradoEm: '2026-12-22T10:00:00.000Z', codigo: 'X-1', pastaNome: 'Formulários', nuvem: { versao: 3 } }; await b.salvar(a);
  const { itens, r } = await voltar(b, blob); assert.deepEqual(itens.map((x) => x.s).sort(), ['diferente', 'igual']); assert.equal(r.voltaram.length, 1); const l = await b.fichas(); assert.equal(l.length, 3); const meu = await b.abrir(ids[0]); assert.equal(meu.conteudo.abas[meu.conteudo.ordem[0]].cel.A1.v, 'mudou depois'); const lado = l.find((f) => !ids.includes(f.id)); assert.equal(lado.nome, 'Coletas (cópia de 21-12)'); assert.equal((await b.abrir(lado.id)).conteudo.abas[meu.conteudo.ordem[0]].cel.A1.v, 'Coletas');
});
test('na lixeira volta; registro lançado e o que vem da nuvem não duplicam', () => {
  const f = (o) => ({ id: 'a', tipo: 'docx', nome: 'N', status: 'rascunho', alteradoEm: 't1', ...o }), s = (c, aqui, nv) => situar([{ ficha: f(c) }], aqui ? [f(aqui)] : [], nv)[0].s;
  assert.equal(s({}, { status: 'lixeira' }), 'lixeira'); assert.equal(s({ lanc: { n: 1 } }, { alteradoEm: 't2' }), 'registro'); assert.equal(s({}, null, () => true), 'nuvem'); assert.equal(s({}, null), 'novo'); const l = fichaAoLado(f({ nome: 'x'.repeat(120), lanc: { n: 1 }, codigo: 'C', nuvem: { versao: 1 } }), '2026-12-21T12:00:00Z'); assert.equal(l.nome.length, 120); assert.ok(!l.lanc && !l.codigo && !l.nuvem && l.id !== 'a');
});
test('arquivo cortado, trocado ou de outro programa: explica e não grava nada estragado', async () => {
  const { b } = await aparelho([['Coletas', 'planilha'], ['Ata', 'docx']]), blob = await copiar(b), u = new Uint8Array(await blob.arrayBuffer()); await assert.rejects(abrirCopia(new Blob([u.slice(0, u.length - 40)])), /não é uma cópia/); await assert.rejects(abrirCopia(new Blob(['oi'])), /não é uma cópia/); await assert.rejects(abrirCopia(new Blob([new Uint8Array(500)])), /não é uma cópia/);
  const m = u.slice(); m[70] ^= 255; m[71] ^= 255; const novo = criarBanco({ backend: bancoNaMemoria() }), { r } = await voltar(novo, new Blob([m])); assert.equal(r.voltaram.length, 1); assert.equal(r.falharam.length, 1); assert.equal((await novo.fichas()).length, 1);
});
test('sem espaço no meio: para, diz quais faltaram e o que entrou está inteiro', async () => {
  const { b } = await aparelho([['A', 'planilha'], ['B', 'planilha'], ['C', 'planilha']]), blob = await copiar(b), novo = criarBanco({ backend: bancoNaMemoria() }); let n = 0; const { r } = await voltar(novo, blob, { por: async (x) => { if (++n > 1) throw Object.assign(new Error(''), { name: 'QuotaExceededError' }); return novo.backend.por(x); }, semEspaco: (e) => e.name === 'QuotaExceededError' }); assert.equal(r.voltaram.length, 1); assert.equal(r.falharam.length, 2);
});
test('as preferências: só as da pessoa vão, e nunca as filas nem o diário', async () => {
  const g = loja({ 'efcdocs:prefs': '{"tema":"dark"}', 'vertice-macros-docx': '[1]', 'efcdocs:pend:x': 'segredo', 'efcdocs:nuvem-fila:u': '[]', 'efcdocs:clip-quadro': '{}', 'outro-app': '1' }); assert.deepEqual(Object.keys(lerAjustes(g)).sort(), ['efcdocs:prefs', 'vertice-macros-docx']); const { b } = await aparelho([['A', 'planilha']]), c = await abrirCopia(await copiar(b, { guarda: g })), h = loja(); assert.equal(await restaurarAjustes(c, h), 2); assert.equal(h.getItem('efcdocs:prefs'), '{"tema":"dark"}');
  const r0 = registroInicial(), nova = { ...r0.pastas[0], id: 'p-x', nome: 'Minha', sigla: 'MIN' }; assert.equal(juntarPastasDaCopia(r0, { pastas: [...r0.pastas, nova] }).pastas.length, 6); assert.equal(juntarPastasDaCopia(r0, r0), r0);
});
test('parar no meio não deixa arquivo; arquivo que não lê é dito', async () => { const { b, ids } = await aparelho([['A', 'planilha'], ['B', 'planilha']]); assert.equal(await montarCopia({ fichas: await b.fichas(), ler: (id) => b.backend.um(id), parou: () => true }), null); const r = await montarCopia({ fichas: await b.fichas(), ler: (id) => (id === ids[0] ? null : b.backend.um(id)) }); assert.equal(r.quantos, 1); assert.deepEqual(r.faltou, ['A']); });
test('quando lembrar: 7 dias sem nenhuma, 15 depois da última se mudou algo; adiar vale 7 dias', () => {
  const D = 86400000, h = Date.parse('2027-02-01T12:00:00Z'), fs = [1, 2, 3].map((i) => ({ id: i, criadoEm: '2027-01-01T00:00:00Z', alteradoEm: '2027-01-30T00:00:00Z' })), iso = (d) => new Date(h - d * D).toISOString(); assert.equal(horaDeLembrar({}, fs, h), null); assert.equal(horaDeLembrar({ desde: h - 8 * D }, fs, h), 'nunca'); assert.equal(horaDeLembrar({ desde: h - 8 * D, adiado: h - D }, fs, h), null); assert.equal(horaDeLembrar({ em: iso(16) }, fs, h), 16); assert.equal(horaDeLembrar({ em: iso(1) }, fs, h), null); assert.equal(horaDeLembrar({ em: iso(16) }, fs.slice(1), h), null);
  assert.equal(horaDaPasta({}, fs), true); assert.equal(horaDaPasta({ pastaEm: iso(1) }, fs, new Date(h)), false); assert.equal(horaDaPasta({ pastaEm: iso(5) }, fs, new Date(h)), true); const l = Array.from({ length: 12 }, (_, i) => nomeDaCopia(new Date(2027, 0, i + 1))); assert.deepEqual(copiasQueSaem([...l, 'meu.vertice', 'foto.png', 'Copia-Vertice-2026-01-01.vertice']), [l[1], l[0], 'Copia-Vertice-2026-01-01.vertice']);
});
