import { test } from 'node:test'; import assert from 'node:assert/strict';
import { baixarVarios, nomeLivre } from '../../src/varios/prontos.js'; import { compactar } from '../../src/nucleo/compacta.js'; import { lerZip } from '../../src/planilha/xlsx/zip.js'; import { planilhaVazia } from '../../src/planilha/modelo.js'; import { documentoEmBranco } from '../../src/documento/conteudo.js';
const banco = (m) => ({ backend: { um: async (id) => (m[id] ? { ficha: { id }, pacote: await compactar(m[id]) } : null) } });
test('v0.6.284: vários num .zip, cada um no seu formato, nomes sem repetir, e o que falta é dito', async () => {
  const b = banco({ a: planilhaVazia(), b: planilhaVazia(), c: documentoEmBranco(), d: { v: 1, itens: {}, setas: {}, colunas: [], seq: 0 } });
  const r = await baixarVarios(b, [{ id: 'a', tipo: 'planilha', nome: 'Coleta: 1/2' }, { id: 'b', tipo: 'planilha', nome: 'coleta_ 1_2' }, { id: 'c', tipo: 'docx', nome: 'POP', codigo: 'P-01' }, { id: 'd', tipo: 'postits', nome: 'Quadro' }, { id: 'x', tipo: 'planilha', nome: 'Sumiu' }]);
  assert.equal(r.feitos, 4); assert.deepEqual(r.falhas.map((f) => f.nome), ['Sumiu']); assert.match(r.nome, /^Vertice 4 arquivos .*\.zip$/);
  const z = await lerZip(new Uint8Array(await r.blob.arrayBuffer())), n = [...(z.nomes || z.keys?.() || Object.keys(z))].map(String); assert.deepEqual(n, ['Coleta_ 1_2.xlsx', 'coleta_ 1_2 (2).xlsx', 'P-01 POP.docx', 'Quadro.vquadro']);
});
test('v0.6.284: um só sai solto; parar no meio não entrega nada', async () => {
  const b = banco({ a: planilhaVazia() }), f = [{ id: 'a', tipo: 'planilha', nome: 'Um' }]; assert.equal((await baixarVarios(b, f)).nome, 'Um.xlsx'); assert.equal(await baixarVarios(b, f, { parou: () => true }), null); const u = new Set(); assert.deepEqual([nomeLivre('A', '.x', u), nomeLivre('a', '.x', u), nomeLivre('A', '.y', u)], ['A.x', 'a (2).x', 'A.y']);
});
