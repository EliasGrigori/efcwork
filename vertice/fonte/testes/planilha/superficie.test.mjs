/* v0.6.339: gráfico de Superfície: leitura do Excel, desenho, legenda por faixa e ida e volta. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { Motor } from '../../src/planilha/motor.js'; import { lerXlsx } from '../../src/planilha/xlsx/ler.js'; import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js'; import { gravarOds } from '../../src/planilha/xlsx/odsSaida.js'; import { lerOds } from '../../src/planilha/xlsx/ods.js';
import { novoGrafico } from '../../src/planilha/objetos.js'; import { svgDoGrafico, svgDoPlano } from '../../src/planilha/desenhoGrafico.js'; import { degraus } from '../../src/planilha/graficoSuperficie.js';
const abrir = async () => (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-superficie.xlsx', import.meta.url))))).conteudo, objs = (c) => c.abas[c.ordem[0]].objs, G = (o) => o.g.plano.grupos[0];
const d = (cats, ...ser) => ({ cats, temCat: true, series: ser.map((vals, i) => ({ nome: 'S' + (i + 1), vals, j: i + 1 })) });
test('os quatro tipos do Excel abrem, com a vista e as cores das faixas', async () => {
  const l = objs(await abrir()).map(G); assert.deepEqual(l.map((g) => [g.tipo, !!g.topo, !!g.arame]), [['surface', false, false], ['surface', true, false], ['surface', false, true], ['surface', true, true]]); assert.deepEqual([l[0].rotX, l[0].rotY], [15, 20]); assert.equal(l[0].faixas[0].cor.toLowerCase(), '#264653'); assert.equal(l[0].series.length, 7);
});
test('o desenho: uma cor por faixa e a legenda com as faixas', async () => {
  const c0 = await abrir(), cel = c0.abas[c0.ordem[0]].cel, P = objs(c0)[0].g.plano; P.grupos[0].series.forEach((S, j) => { S.vals.num = Array.from({ length: 9 }, (_, k) => cel['BCDEFGH'[j] + (k + 2)].v); S.cats = { txt: Array.from({ length: 9 }, (_, k) => String(cel['A' + (k + 2)].v)) }; }); const s = svgDoPlano(P, { w: 560, h: 320 }), t = degraus(P); assert.ok(!/NaN|undefined/.test(s)); const usadas = new Set([...s.matchAll(/data-faixa="(\d+)"/g)].map((m) => +m[1])); assert.ok(usadas.size >= 4, [...usadas].join()); assert.ok(s.includes(`${t[0]}-${t[1]}`), 'legenda ' + t);
  const g = (op) => novoGrafico({ t: 'superficie', dados: { aba: '', fx: 'A1:D4' }, op }, { l: 0, c: 0 }).g, dd = d(['a', 'b', 'c'], [1, 2, 3], [2, 9, 4], [3, 4, 20]); for (const op of [{}, { topo: true }, { arame: true }, { topo: true, arame: true }, { girar: 200 }]) { const q = svgDoGrafico(g(op), dd); assert.ok(!/NaN|undefined/.test(q), JSON.stringify(op)); assert.match(q, /data-parte="superficie"/); }
  /* plano, sem variação, um ponto só e célula vazia não quebram */ for (const q of [d(['a', 'b'], [5, 5], [5, 5]), d(['a'], [1]), d(['a', 'b'], [1, null], [null, 3]), d(['a', 'b', 'c'], [1, 2, 3])]) assert.ok(!/NaN|undefined/.test(svgDoGrafico(g({}), q)));
});
test('vai e volta do .xlsx igual; no .ods vira colunas', async () => {
  const c = await abrir(), m = new Motor(c), id = c.ordem[0]; c.abas[id].objs.push(novoGrafico({ t: 'superficie', dados: { aba: id, fx: 'A1:H10' }, op: { girar: 130 } }, { l: 40, c: 1 })); for (const o of c.abas[id].objs) delete o.g.xo;
  const x = await gravarXlsx(c, m), v = objs((await lerXlsx(x.bytes || x)).conteudo); assert.deepEqual(v.slice(0, 4).map(G).map((g) => [!!g.topo, !!g.arame, g.rotX, g.rotY]), [[false, false, 15, 20], [true, false, undefined, undefined], [false, true, 15, 20], [true, true, undefined, undefined]]); assert.equal(G(v[0]).faixas[3].cor.toLowerCase(), '#e76f51'); assert.deepEqual([v[4].g.t, v[4].g.op.girar], ['superficie', 130]);
  const z = (await lerOds((await gravarOds(c, m)).bytes)).conteudo; assert.ok(objs(z).every((o) => G(o).tipo === 'bar'));
});
