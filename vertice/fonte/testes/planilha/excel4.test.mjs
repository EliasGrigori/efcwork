/* v0.6.331: Filtro Avançado, Análise de Dados (conferida com o scipy e o statsmodels) e as funções novas. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Motor } from '../../src/planilha/motor.js';
import { planilhaVazia } from '../../src/planilha/modelo.js';
import { chave, lerEndereco } from '../../src/planilha/ref.js';
import { aplicarDiff, criarDiff } from '../../src/nucleo/diff.js';
import * as FA from '../../src/planilha/filtroAvancado.js';
import * as AD from '../../src/planilha/analiseDados.js';
import { estrutura } from '../../src/planilha/operacoes.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';

const com = (linhas) => { const c = planilhaVazia(), id = c.ordem[0]; linhas.forEach((r, i) => r.forEach((v, j) => { if (v != null) c.abas[id].cel[chave(i, j)] = typeof v === 'string' && v[0] === '§' ? { f: v.slice(1) } : { v }; })); return { c, id, motor: new Motor(c) }; };
const muda = (c, mud) => aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, mud)).conteudo;
const perto = (a, b, t = 1e-6) => assert.ok(Math.abs(a - b) <= t * Math.max(1, Math.abs(b)), `${a} ≠ ${b}`);
const COLHEITA = [['Fruta', 'Caixas', null], ['Mamão', '>=20', null], ['Acerola', null, null], [], ['Fruta', 'Caixas', 'Turno'], ['Mamão', 30, 'Manhã'], ['Mamão', 10, 'Tarde'], ['Acerola', 8, 'Manhã'], ['Mamão', 45, 'Manhã'], ['Manga', 50, 'Tarde'], ['Acerola', 8, 'Manhã'], ['Mamão doce', 22, 'Tarde'], ['Manga', 12, 'Manhã']];

test('Filtro Avançado: E na linha, OU entre as linhas, começa com, exato, conta e sem repetir', () => {
  const x = com(COLHEITA), L = FA.lerArea(x.c, x.id, 'A5:C13'), q = (t, o = {}) => FA.filtrarAvancado(x, { lista: L, crit: t ? FA.lerArea(x.c, x.id, t) : null, ...o });
  assert.deepEqual(q('A1:B3').linhas, [5, 7, 8, 10, 11]); assert.deepEqual(q('A1:B2').linhas, [5, 8, 11]); assert.deepEqual(q('A1:B3', { unicos: true }).linhas, [5, 7, 8, 11]); assert.equal(q(null, { unicos: true }).linhas.length, 7); assert.equal(q('A1:B3').total, 8);
  const y = com([['Fruta', 'maior que a média'], ['=Mamão', '§B6>AVERAGE($B$6:$B$13)'], ...COLHEITA.slice(2)]); assert.deepEqual(FA.filtrarAvancado(y, { lista: FA.lerArea(y.c, y.id, 'A5:C13'), crit: FA.lerArea(y.c, y.id, 'A1:B2') }).linhas, [5, 8]);
  const z = com([['Frutas'], ['Mamão'], ...COLHEITA.slice(2)]); assert.match(FA.filtrarAvancado(z, { lista: FA.lerArea(z.c, z.id, 'A5:C13'), crit: FA.lerArea(z.c, z.id, 'A1:A2') }).erro, /não existe na lista/);
});

test('Filtro Avançado no lugar: esconde, anda com a linha nova, vai e volta do Excel e o Limpar mostra tudo', async () => {
  const x = com(COLHEITA), L = FA.lerArea(x.c, x.id, 'A5:C13'); let c = muda(x.c, FA.mudancasNoLugar(x.c, L, [5, 7, 8, 10, 11])); let a = c.abas[x.id]; assert.deepEqual(Object.keys(a.ocL).map(Number), [6, 9, 12]); assert.equal(a.filA, 'A5:C13');
  const d = estrutura(c, x.id, 'l', 0, 1); assert.equal(muda(c, d.mud || d).abas[x.id].filA, 'A6:C14');
  const g = await gravarXlsx(c, 'x'), v = (await lerXlsx(g.bytes || g)).conteudo, b = v.abas[v.ordem[0]]; assert.equal(b.filA, 'A5:C13'); assert.deepEqual(Object.keys(b.ocF).map(Number), [6, 9, 12]); assert.equal(b.fil, undefined);
  c = muda(c, FA.limparAvancado(a, x.id)); a = c.abas[x.id]; assert.ok(!a.ocL && !a.ocF && !a.filA);
});

test('Filtro Avançado copiado: tudo, só as colunas pedidas e por cima da lista não', () => {
  const x = com(COLHEITA), L = FA.lerArea(x.c, x.id, 'A5:C13'); let r = FA.copiarAvancado(x, L, [5, 8], FA.lerArea(x.c, x.id, 'F1')); let c = muda(x.c, r.lote.mudancas()); assert.equal(c.abas[x.id].cel.F1.v, 'Fruta'); assert.equal(c.abas[x.id].cel.G3.v, 45); assert.equal(r.cheias, 0);
  const y = com([['Fruta', 'Caixas', null, null, 'Turno', 'Fruta'], ...COLHEITA.slice(1)]); r = FA.copiarAvancado(y, L, [5, 9], FA.lerArea(y.c, y.id, 'E1:F1')); c = muda(y.c, r.lote.mudancas()); assert.equal(c.abas[y.id].cel.E3.v, 'Tarde'); assert.equal(c.abas[y.id].cel.F3.v, 'Manga'); assert.match(FA.copiarAvancado(x, L, [5], FA.lerArea(x.c, x.id, 'A4')).erro, /por cima da lista/);
});

const MED = [['L', 'A', 'B', 'C'], ['r1', 24.5, 28.4, 26.1], ['r2', 23.5, 34.2, 28.3], ['r3', 26.4, 29.5, 24.3], ['r4', 27.1, 32.2, 26.2], ['r5', 29.9, 30.1, 27.8], [], ['', 'x', 'y', 'z'], ['g1', 10, 12, 15], ['', 11, 14, 13], ['', 9, 13, 17], ['g2', 14, 18, 22], ['', 15, 17, 25], ['', 13, 20, 21]];
function roda(id, q) { const x = com(MED), ar = (t) => ({ abaId: x.id, f: lerEndereco(t) }); const r = AD.analisar(x, id, Object.fromEntries(Object.entries(q).map(([k, v]) => [k, typeof v === 'string' && /^[A-Z]\d/.test(v) ? ar(v) : v]))); assert.ok(!r.erro, r.erro); const g = AD.gravarAnalise(x.c, x.id, r, null), c = muda(x.c, g.mud), m = new Motor(c); const V = (k) => { const e = lerEndereco(k), v = m.valor(g.id, e.l1, e.c1); return v; }; V.acha = (t, col) => { for (let l = 0; l < 80; l++) if (m.valor(g.id, l, 0) === t) return m.valor(g.id, l, col); return undefined; }; V.aba = c.abas[g.id]; return V; }
test('Anova: fator único, duplo sem e com repetição', () => {
  let v = roda('anova1', { ent: 'B1:D6', por: 'cols', rot: true, alfa: 0.05 }); perto(v.acha('Entre grupos', 4), 7.137827822120864); perto(v.acha('Entre grupos', 5), 0.009073317468563076); perto(v.acha('Entre grupos', 6), 3.8852938346523942);
  v = roda('anova2', { ent: 'A1:D6', rot: true, alfa: 0.05 }); perto(v.acha('Linhas', 1), 19.893333333333338); perto(v.acha('Colunas', 5), 0.015312134949769973); perto(v.acha('Erro', 1), 36.234666666666726);
  v = roda('anova2r', { ent: 'A8:D14', rep: 3, alfa: 0.05 }); perto(v.acha('Amostra', 1), 144.5); perto(v.acha('Colunas', 1), 140.33333333333343); perto(v.acha('Interações', 4), 2.2682926829268246); perto(v.acha('Interações', 5), 0.1460200367482266);
});
test('Testes F, T e Z', () => {
  const b = { v1: 'B1:B6', v2: 'C1:C6', rot: true, alfa: 0.05, hip: 0 }; let v = roda('testeF', b); perto(v.acha('F', 1), 1.1521373903304069); perto(v.acha('P(F<=f) uni-caudal', 1), 0.4470698405507417);
  v = roda('tPar', b); perto(v.acha('Stat t', 1), -2.6656031010908836); perto(v.acha('P(T<=t) bi-caudal', 1), 0.056062066744660126); v = roda('tIgual', b); perto(v.acha('Stat t', 1), -3.029332988825465); perto(v.acha('P(T<=t) bi-caudal', 1), 0.01632597279595389); v = roda('tDif', b); assert.equal(v.acha('gl', 1), 8); perto(v.acha('P(T<=t) bi-caudal', 1), 0.01632597279595389);
  v = roda('testeZ', { ...b, var1: 4, var2: 5 }); perto(v.acha('z', 1), -3.4286375654996784); perto(v.acha('P(Z<=z) bi-caudal', 1), 0.0006066190209832502);
});
test('Regressão com duas colunas e com a constante zero', () => {
  let v = roda('regressao', { y: 'D1:D6', x: 'B1:C6', rot: true, conf: 95, resid: true, graf: true }); perto(v.acha('R-Quadrado', 1), 0.3741632639226017); perto(v.acha('R-quadrado ajustado', 1), -0.25167347215479663); perto(v.acha('Erro padrão', 1), 1.770010932396593); perto(v.acha('Regressão', 5), 0.6258367360773984); perto(v.acha('Interseção', 1), 10.013615760008504); perto(v.acha('A', 1), 0.11514762296891545); perto(v.acha('B', 1), 0.43718603330208394); perto(v.acha('B', 4), 0.38833021274094376); perto(v.acha('B', 5), -1.2831336948068004); perto(v.acha('B', 6), 2.157505761410968); perto(v.acha(1, 2), 25.250815868526114); assert.equal(v.aba.objs.length, 1);
  v = roda('regressao', { y: 'D1:D6', x: 'B1:B6', rot: true, zero: true, conf: 95 }); perto(v.acha('R-Quadrado', 1), 0.9900322770331756); perto(v.acha('A', 1), 1.0026970453264634); perto(v.acha('A', 2), 0.05030521879587283);
});
test('Correlação, covariância, médias, histograma, Fourier, ordem e sorteio', () => {
  let v = roda('correl', { ent: 'B1:D6', por: 'cols', rot: true }); perto(v.acha('B', 1), -0.29225687412615026); v = roda('covar', { ent: 'B1:D6', por: 'cols', rot: true }); perto(v.acha('C', 2), 1.7188); v = roda('movel', { ent: 'B1:B6', n: 3, rot: true }); perto(v('C4'), 24.8); v = roda('suave', { ent: 'B1:B6', amort: 0.3, rot: true }); perto(v('C6'), 26.656);
  v = roda('histograma', { ent: 'B1:D6', bloco: null, rot: true, acum: true }); assert.deepEqual([v('B2'), v('B3'), v('B4'), v('B5')], [1, 5, 7, 2]); perto(v('C5'), 1); v = roda('fourier', { ent: 'B2:B5', rot: false }); assert.equal(v('A3'), '-1,9+3,6i'); v = roda('ordem', { ent: 'B1:B6', por: 'cols', rot: true }); assert.deepEqual([v('A2'), v('B2'), v('C2'), v('D2'), v('D3')], [5, 29.9, 1, 1, 0.75]);
  const a = roda('aleatorio', { vars: 2, qtd: 500, dist: 'normal', p1: 10, p2: 2, semente: 7 }), b = roda('aleatorio', { vars: 2, qtd: 500, dist: 'normal', p1: 10, p2: 2, semente: 7 }); assert.equal(a('A9'), b('A9')); let s = 0; for (let i = 2; i <= 501; i++) s += a('A' + i); perto(s / 500, 10, 0.03);
  const x = com(MED); assert.match(AD.analisar(x, 'fourier', { ent: { abaId: x.id, f: lerEndereco('B2:B4') } }).erro, /2, 4, 8/); assert.match(AD.analisar(x, 'anova1', { ent: { abaId: x.id, f: lerEndereco('B1:B6') }, rot: true, alfa: 0.05 }).erro, /dois grupos/);
});
test('CONVERTEREURO, DBCS e FONÉTICA', () => { const x = com([['a 1', '§EUROCONVERT(100,"DEM","EUR")', '§EUROCONVERT(1,"FRF","DEM",TRUE)', '§DBCS(A1)', '§PHONETIC(A1)', '§EUROCONVERT(1,"BRL","EUR")']]); const v = (c) => x.motor.valor(x.id, 0, c); perto(v(1), 51.13); perto(v(2), 0.298163883); assert.equal(v(3), 'ａ　１'); assert.equal(v(4), 'a 1'); assert.equal(v(5).cod, '#VALUE!'); });
