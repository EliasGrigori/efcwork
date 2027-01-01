/* v0.6.332: gráficos de radar, bolhas e ações: desenho, ida e volta do .xlsx e do .ods. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Motor } from '../../src/planilha/motor.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { gravarOds } from '../../src/planilha/xlsx/odsSaida.js';
import { lerOds } from '../../src/planilha/xlsx/ods.js';
import { novoGrafico } from '../../src/planilha/objetos.js';
import { svgDoGrafico } from '../../src/planilha/desenhoGrafico.js';
import { xmlDoGraficoObjeto, planoDoXml } from '../../src/planilha/xlsx/graficosXlsx.js';

const abrir = async () => (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-graficos-excel4.xlsx', import.meta.url))))).conteudo;
const planos = (c) => c.ordem.flatMap((id) => (c.abas[id].objs || []).filter((o) => o.g.t === 'excel').map((o) => o.g.plano));
const d = (cats, ...ser) => ({ cats, temCat: true, series: ser.map((vals, i) => ({ nome: 'S' + (i + 1), vals, j: i + 1 })) });

test('o arquivo do Excel abre com radar, bolhas e ações de verdade (antes eram linhas)', async () => {
  const P = planos(await abrir()); assert.deepEqual(P.map((p) => p.grupos[0].tipo), ['radar', 'radar', 'bubble', 'stock']); assert.equal(P[0].grupos[0].estilo, 'filled'); assert.equal(P[2].grupos[0].series[0].tams.ref.fx, 'C2:C5'); assert.ok(P[3].grupos[0].minMax && P[3].grupos[0].barras); assert.ok(!P.some((p) => p.avisos));
});
test('o desenho: teia fechada, bolhas pela área e caixas que sobem e descem', () => {
  const g = (t, op) => novoGrafico({ t, dados: { aba: '', fx: 'A1:E9' }, op }, { l: 0, c: 0 }).g; let s = svgDoGrafico(g('radar'), d(['a', 'b', 'c', 'd'], [1, 2, 3, 4], [4, 3, 2, 1])); assert.equal((s.match(/data-parte="serie:\d"/g) || []).length, 2); assert.match(s, /L[\d. ]+Z" fill="none"/); assert.match(svgDoGrafico(g('radar', { cheio: true }), d(['a', 'b', 'c'], [1, 2, 3])), /fill-opacity="0\.35"/);
  s = svgDoGrafico(g('bolhas'), d(['a', 'b'], [1, 2], [5, 6], [100, 25])); const r = [...s.matchAll(/<circle[^>]* r="([\d.]+)"[^>]*data-parte="ponto/g)].map((m) => +m[1]); assert.ok(Math.abs(r[0] / r[1] - 2) < 0.05, 'a área é que mostra o tamanho: ' + r);
  s = svgDoGrafico(g('acoes'), d(['seg', 'ter'], [10, 12], [14, 15], [8, 11], [12, 11.5])); assert.equal((s.match(/data-acao="alta"/g) || []).length, 1); assert.equal((s.match(/data-acao="baixa"/g) || []).length, 1); assert.equal((s.match(/data-acao="linha"/g) || []).length, 2); assert.match(svgDoGrafico(g('acoes'), d(['seg'], [900], [10], [14], [8], [12])), /data-parte="ponto:0:0"/);
});
test('vão e voltam do .xlsx e do .ods, os do Excel e os feitos aqui', async () => {
  const c = await abrir(), m = new Motor(c); [[0, 'radar', 'A1:C6'], [1, 'bolhas', 'A1:C5'], [2, 'acoes', 'A1:E6']].forEach(([i, t, fx]) => c.abas[c.ordem[i]].objs.push(novoGrafico({ t, dados: { aba: c.ordem[i], fx } }, { l: 20, c: 1 })));
  const tipos = (q) => q.ordem.flatMap((id) => (q.abas[id].objs || []).map((o) => (o.g.t === 'excel' ? o.g.plano.grupos[0].tipo : o.g.t))), x = await gravarXlsx(c, m); assert.deepEqual(tipos((await lerXlsx(x.bytes || x)).conteudo), ['radar', 'radar', 'radar', 'bubble', 'bolhas', 'stock', 'acoes']);
  const o = c.abas[c.ordem[1]].objs[1], P = planoDoXml(xmlDoGraficoObjeto(c, m, c.abas[c.ordem[1]], c.ordem[1], o)).plano.grupos[0]; assert.deepEqual([P.series[0].cats.num, P.series[0].vals.num, P.series[0].tams.num], [[14, 20, 18, 22], [122, 600, 2400, 3200], [15, 33, 10, 42]]);
  const z = await gravarOds(c, m), v = (await lerOds(z.bytes)).conteudo, Q = planos(v); assert.deepEqual(Q.map((p) => p.grupos[0].tipo), ['radar', 'radar', 'radar', 'bubble', 'bubble', 'stock', 'stock']); assert.equal(Q[0].grupos[0].estilo, 'filled'); assert.ok(!Q[0].eixos.x.inverter); assert.deepEqual([Q[4].grupos[0].series[0].vals.ref.fx, Q[4].grupos[0].series[0].cats.ref.fx, Q[4].grupos[0].series[0].tams.ref.fx], ['B2:B5', 'A2:A5', 'C2:C5']); assert.deepEqual(Q[6].grupos[0].series.map((s) => s.vals.ref.fx), ['B2:B6', 'C2:C6', 'D2:D6', 'E2:E6']);
});
