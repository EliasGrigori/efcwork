/* v0.6.276 (0.8.72): a semana de uso: o diário quando a gravação falha, o banco sem espaço e a frase de quem fica sem espaço. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { novoDiarioSeguro, anotar, anotarSoltas, gravou, lerPendencia, recuperar } from '../../src/nucleo/pendencias.js';
import { criarBanco, bancoNaMemoria } from '../../src/nucleo/banco.js';
import { criarArquivo } from '../../src/nucleo/modelo.js';
import { semEspaco } from '../../src/nucleo/erroClaro.js';

const loja = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) }; };
const op = (c, d) => [{ c, d }], solta = (id, seq, t, ops) => ({ id, seq, t, ops });

test('a gravação falhou: as mudanças soltas vão para o diário, na ordem, uma vez só, e voltam ao abrir', () => {
  const a = loja(), d = novoDiarioSeguro(), l = [solta('x', 1, 't1', op('conteudo.a', 1)), solta('y', 2, 'u1', op('conteudo.z', 9)), solta('x', 3, 't2', op('conteudo.a', 2))];
  assert.equal(anotarSoltas(d, 'x', 't0', l, a), true); assert.equal(anotarSoltas(d, 'x', 't0', l, a), true); assert.deepEqual(lerPendencia('x', a).lotes.map((q) => q.t), ['t1', 't2']);
  const arq = { ficha: { alteradoEm: 't0' }, conteudo: { a: 0 } }; assert.equal(recuperar(arq, lerPendencia('x', a)), 2); assert.equal(arq.conteudo.a, 2);
  gravou(d, 'x', 3, 't2', a); assert.equal(lerPendencia('x', a), null);
});
test('ir a outro arquivo e voltar não apaga o que o primeiro ainda não gravou', () => {
  const a = loja(), d = novoDiarioSeguro(); anotar(d, 'x', 't0', 1, 't1', op('conteudo.a', 1), a); anotar(d, 'y', 'u0', 2, 'u1', op('conteudo.b', 1), a); anotar(d, 'x', 't0', 3, 't2', op('conteudo.c', 3), a);
  assert.deepEqual(lerPendencia('x', a).lotes.map((q) => q.t), ['t1', 't2']); assert.equal(lerPendencia('y', a).lotes.length, 1);
  assert.equal(anotarSoltas(d, 'y', 'u0', [solta('y', 2, 'u1', op('conteudo.b', 1))], a), true); assert.equal(lerPendencia('y', a).lotes.length, 1); assert.equal(lerPendencia('x', a).lotes.length, 2);
  /* gravado noutro estado: o diário velho não se mistura com o novo */
  const e = novoDiarioSeguro(); anotar(e, 'x', 't9', 4, 't10', op('conteudo.a', 5), a); assert.deepEqual(lerPendencia('x', a).lotes.map((q) => q.t), ['t10']);
});
test('sem espaço só para o histórico, o arquivo está gravado: não é erro nem conflito na próxima', async () => {
  const b = bancoNaMemoria(); let falhar = false; const anota = b.anota; b.anota = async (e) => { if (falhar) throw Object.assign(new Error('x'), { name: 'QuotaExceededError' }); return anota(e); };
  const banco = criarBanco({ backend: b }), q = criarArquivo({ tipo: 'planilha', autor: { nome: 'Fulano' } }); await banco.criar(q); falhar = true; const m0 = (await b.um(q.ficha.id)).marca;
  const r = await banco.salvar(q, 'alterou', m0); assert.ok(r.marca && !r.conflito); assert.equal(r.ficha.id, q.ficha.id); assert.equal(r.ficha.gravacao, r.gravacao); const r2 = await banco.salvar(q, 'alterou', r.marca); assert.ok(!r2.conflito);
});
test('reconhece a falta de espaço nos navegadores', () => {
  assert.ok(semEspaco({ name: 'QuotaExceededError', message: '' })); assert.ok(semEspaco({ name: 'NS_ERROR_DOM_QUOTA_REACHED' })); assert.ok(semEspaco(new Error('Encountered full disk while opening backing store'.replace('full disk', 'disk full')))); assert.ok(!semEspaco(new Error('outra coisa'))); assert.ok(!semEspaco(null));
});
