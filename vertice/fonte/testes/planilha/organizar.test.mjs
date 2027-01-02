/* v0.6.337: Organizar: ordem, alinhar, distribuir, agrupar, esconder e o arquivo. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as OG from '../../src/planilha/organizar.js';
import { normalizarObjetos } from '../../src/planilha/objetos.js';
import { eixo, largPadrao, altPadrao } from '../../src/planilha/modelo.js';
import { fonteImpressao } from '../../src/planilha/imprimirLivro.js';
import { Motor } from '../../src/planilha/motor.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';

const ex = { linhas: eixo({}, {}, 20, 1048576), colunas: eixo({}, {}, 80, 16384) }, O = (id, x, y, w = 100, h = 50, m = {}) => ({ id, tipo: 'imagem', ...OG.levar({}, x, y, ex), w, h, nome: '', ...m }), ids = (l) => l.map((o) => o.id).join(''), cx = (o) => { const r = OG.caixa(o, ex); return [r.x, r.y]; };
test('frente, trás, avançar e recuar; o grupo anda junto', () => {
  const l = [O('a', 0, 0), O('b', 10, 10), O('c', 20, 20), O('d', 30, 30)]; assert.equal(ids(OG.ordenar(l, ['a'], 'frente')), 'bcda'); assert.equal(ids(OG.ordenar(l, ['d'], 'tras')), 'dabc'); assert.equal(ids(OG.ordenar(l, ['a', 'b'], 'avancar')), 'cabd'); assert.equal(ids(OG.ordenar(l, ['c'], 'recuar')), 'acbd'); assert.equal(OG.ordenar(l, ['d'], 'frente'), l); assert.equal(OG.ordenar(l, [], 'frente'), l);
  const g = OG.agrupar(l, ['a', 'c'], 'g1').lista; assert.equal(ids(g), 'bacd'); assert.equal(ids(OG.ordenar(g, ['a'], 'frente')), 'bdac'); assert.ok(OG.agrupar(l, ['a'], 'x').erro); assert.ok(!OG.desagrupar(g, ['c']).lista.some((o) => o.grp)); assert.ok(OG.desagrupar(l, ['a']).erro); assert.equal(ids(OG.porNaPosicao(l, 'a', 2)), 'bcad');
});
test('alinhar e distribuir, com grupo e sem sair da folha', () => {
  const l = [O('a', 10, 10, 100, 40), O('b', 250, 90, 60, 20), O('c', 400, 30, 200, 100)], al = (k, q = l, s = ['a', 'b', 'c']) => OG.alinhar(q, s, k, ex).lista.map(cx); assert.deepEqual(al('esquerda').map((q) => q[0]), [10, 10, 10]); assert.deepEqual(al('direita').map((q) => q[0]), [500, 540, 400]); assert.deepEqual(al('cima').map((q) => q[1]), [10, 10, 10]); assert.deepEqual(al('meio').map((q) => q[1]), [50, 60, 20]); assert.deepEqual(al('distH').map((q) => q[0]), [10, 225, 400]);
  assert.match(OG.alinhar(l, ['a'], 'esquerda', ex).erro, /dois objetos/); assert.match(OG.alinhar(l, ['a', 'b'], 'distV', ex).erro, /três/); const g = OG.agrupar(l, ['a', 'b'], 'g').lista; assert.deepEqual(OG.alinhar(g, ['a', 'c'], 'direita', ex).lista.map(cx).map((q) => q[0]), [300, 540, 400]); assert.deepEqual(OG.acompanhar(l, ['b', 'c'], 'a', -300, 5, ex).map(cx), [[10, 10], [0, 95], [100, 35]]);
});
test('esconder e dar nome: não imprime, guarda no modelo e vai e volta no .xlsx', async () => {
  const c = (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-organizar.xlsx', import.meta.url))))).conteudo, a = c.abas[c.ordem[0]], n = () => fonteImpressao(c, new Motor(c), a.id, '').objetos.length; assert.equal(a.objs.length, 4); assert.equal(n(), 4); a.objs = OG.esconder(a.objs, [a.objs[1].id, a.objs[3].id], true).map((o, i) => ({ ...o, ...(i === 3 ? { nm: 'Logo & "marca"' } : {}) })); assert.equal(n(), 2); assert.deepEqual(OG.visiveis(a.objs).length, 2); a.objs = normalizarObjetos(a.objs); assert.deepEqual(a.objs.map((o) => !!o.oc), [false, true, false, true]); assert.equal(OG.nomeDoObjeto(a.objs[3], a.objs), 'Logo & "marca"'); assert.equal(OG.nomeDoObjeto(a.objs[0], a.objs), 'Colunas');
  const g = await gravarXlsx(c, new Motor(c)), v = (await lerXlsx(g.bytes)).conteudo, w = v.abas[v.ordem[0]].objs; assert.deepEqual(w.map((o) => [o.tipo, !!o.oc]), [['grafico', false], ['grafico', true], ['grafico', false], ['imagem', true]]); assert.equal(w[3].nm, 'Logo & "marca"'); void largPadrao; void altPadrao;
});
test('v0.6.340: o grupo vai para o Excel como grupo e volta com os mesmos objetos, no lugar', async () => {
  const c = (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-organizar.xlsx', import.meta.url))))).conteudo, a = c.abas[c.ordem[0]], um = (o) => [o.tipo, o.l, o.c, Math.round(o.dx), Math.round(o.dy), Math.round(o.w), Math.round(o.h)], g1 = OG.agrupar(a.objs, [a.objs[0].id, a.objs[3].id], 'gx').lista; a.objs = g1;
  const g = await gravarXlsx(c, new Motor(c)), { lerZip } = await import('../../src/planilha/xlsx/zip.js'), d = await (await lerZip(g.bytes)).texto('xl/drawings/drawing1.xml'); assert.equal((d.match(/<xdr:twoCellAnchor/g) || []).length, 3); assert.match(d, /<xdr:grpSp><xdr:nvGrpSpPr><xdr:cNvPr id="\d+" name="Agrupar \d+" title="Grupo do Vértice Docs"\/>/); assert.match(d, /<xdr:xfrm><a:off x="\d+" y="\d+"\/><a:ext cx="[1-9]\d+"/);
  const v = (await lerXlsx(g.bytes)).conteudo, w = v.abas[v.ordem[0]].objs; assert.deepEqual(w.map(um), g1.map(um)); const gs = w.map((o) => o.grp || ''); assert.deepEqual(gs.map((q) => !!q), g1.map((o) => !!o.grp)); assert.equal(new Set(gs.filter(Boolean)).size, 1);
});
