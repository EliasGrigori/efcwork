/* v0.6.231: Minigráficos, Preenchimento Relâmpago e Consolidar (as contas, sem tela) */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../src/planilha/minigraficos.js';
import { relampago, aprender, aplicarReceita } from '../../src/planilha/relampago.js';
import { consolidar, contar } from '../../src/planilha/consolidar.js';

const c = { ordem: ['a1', 'a2'], abas: { a1: { nome: 'Dados', cel: {} }, a2: { nome: 'Outra aba', cel: {} } } };
test('minigráfico: uma linha de dados para cada célula, coluna, uma só e os avisos', () => {
  assert.deepEqual(M.parear(c, 'a1', 'B2:F4', 'G2:G4').pares, [['G2', 'B2:F2'], ['G3', 'B3:F3'], ['G4', 'B4:F4']]);
  assert.deepEqual(M.parear(c, 'a1', 'B2:D9', 'B10:D10').pares, [['B10', 'B2:B9'], ['C10', 'C2:C9'], ['D10', 'D2:D9']]);
  assert.deepEqual(M.parear(c, 'a1', "'Outra aba'!A1:A9", 'C1'), { a: 'a2', pares: [['C1', 'A1:A9']] });
  assert.match(M.parear(c, 'a1', 'B2:F4', 'G2:G9').erro, /precisa ser 8/); assert.match(M.parear(c, 'a1', 'B2:F4', 'G2').erro, /uma célula só/); assert.match(M.parear(c, 'a1', 'B2:F4', 'G2:H4').erro, /linha só/);
});
test('minigráfico: inserir e apagar linhas leva o lugar e os dados; copiar anda junto', () => {
  const c2 = { ordem: ['a1', 'a2'], abas: { a1: { nome: 'D', mini: { G2: { g: 'x', r: 'B2:F2' }, G5: { g: 'x', r: 'B5:F5' } } }, a2: { nome: 'E', mini: { A1: { g: 'y', a: 'a1', r: 'B2:B9' } } } } };
  const r = M.moverMinis(c2, 'a1', 'l', 3, 2);
  assert.deepEqual(Object.keys(r.a1), ['G2', 'G7']); assert.equal(r.a1.G7.r, 'B7:F7'); assert.equal(r.a2.A1.r, 'B2:B11');
  assert.deepEqual(Object.keys(M.moverMinis(c2, 'a1', 'l', 1, -1).a1), ['G4']);
  assert.equal(M.andar({ r: 'B2:F2' }, 3, 0).r, 'B5:F5'); assert.equal(M.andar({ r: 'B2:F2' }, 0, -2), null);
});
test('minigráfico: os três desenhos, os pontos e o vai e volta do Excel', () => {
  const base = { ...M.MINI_NOVO, alto: 1 }, v = [3, 1, null, 5, -2];
  const li = M.pecasDoMini({ m: base, v }, 80, 20), co = M.pecasDoMini({ m: { ...base, t: 'coluna' }, v }, 80, 20), ga = M.pecasDoMini({ m: { ...base, t: 'ganho', alto: 0 }, v }, 80, 20);
  assert.equal(li.filter((p) => p.t === 'l').length, 2); assert.equal(li.filter((p) => p.t === 'o').length, 1);
  assert.equal(co.length, 4); assert.equal(co.filter((p) => p.cor === base.dest).length, 1); assert.ok(co.every((p) => p.y >= 0 && p.y + p.h <= 20.01));
  assert.equal(ga.length, 4); assert.equal(ga[3].cor, base.neg);
  const c3 = { ordem: ['a1', 'a2'], abas: { a1: { nome: "Dado's 1", mini: { G2: { g: 'x', ...M.soOpcoes({ ...base, t: 'coluna', mesma: 1 }), r: 'B2:F2' }, G3: { g: 'x', ...M.soOpcoes({ ...base, t: 'coluna', mesma: 1 }), r: 'A1:A9', a: 'a2' } } }, a2: { nome: 'E' } } };
  const xml = M.gravarMinis(c3, 'a1'), l = M.lerMinis(xml, "Dado's 1", (x, t) => { const m = new RegExp(`<x14:${t} rgb="FF(\\w+)"`).exec(x); return m ? '#' + m[1].toLowerCase() : null; });
  assert.equal(l.n, 2); assert.deepEqual(l.outras, [['G3', 'E']]);
  for (const k of ['G2', 'G3']) { const { g: _a, a: _b, ...x } = c3.abas.a1.mini[k], { g: _c, ...y } = l.mapa[k]; assert.deepEqual(JSON.parse(JSON.stringify(y, (_, z) => (z === true ? 1 : z))), x); }
});
const linhas = (src, exs) => src.map((linha, i) => ({ l: i, linha, sai: exs[i] || '' }));
const saida = (src, exs) => { const r = relampago(linhas(src, exs)); return r.erro || r.novos.map((x) => x.t); };
test('preenchimento relâmpago: nome, sobrenome, iniciais, junções, código, e-mail e caixa', () => {
  const nomes = [['Ana Souza', '12'], ['Bruno Costa Lima', '7'], ['Carla Dias', '30']];
  assert.deepEqual(saida(nomes, ['Ana']), ['Bruno', 'Carla']);
  assert.deepEqual(saida(nomes, ['Souza']), ['Lima', 'Dias']);
  assert.deepEqual(saida(nomes, ['Souza', 'Costa']), ['Dias']);
  assert.deepEqual(saida(nomes, ['Souza', 'Lima']), ['Dias']);
  assert.deepEqual(saida(nomes, ['A.S.', 'B.L.']), ['C.D.']);
  assert.deepEqual(saida(nomes, ['ANA SOUZA']), ['BRUNO COSTA LIMA', 'CARLA DIAS']);
  assert.deepEqual(saida(nomes, ['Souza, Ana', 'Lima, Bruno']), ['Dias, Carla']);
  assert.deepEqual(saida(nomes, ['Ana (12)']), ['Bruno (7)', 'Carla (30)']);
  assert.deepEqual(saida([['LOTE-104/A'], ['LOTE-98/B'], ['LOTE-7/C']], ['104']), ['98', '7']);
  assert.deepEqual(saida([['ana@fazenda.com'], ['bruno@campo.com.br'], ['c@x.com']], ['fazenda.com']), ['campo.com.br', 'x.com']);
  assert.deepEqual(saida([['João', 'Silva'], ['Zé', 'Araújo']], ['joao.silva@exemplo.com']), ['ze.araujo@exemplo.com']);
  assert.deepEqual(saida([['PED 2026/015', 'Mamão'], ['PED 2026/016', 'Acerola']], ['015 - MAMÃO']), ['016 - ACEROLA']);
});
test('preenchimento relâmpago: a 1ª linha vazia não é preenchida (é o lugar do título)', () => assert.deepEqual(relampago(linhas([['Nome'], ['Ana Souza'], ['Bia Dias']], ['', 'Ana'])).novos, [{ l: 2, t: 'Bia' }]));
test('preenchimento relâmpago: a 1ª linha é o título; sem exemplo, sem padrão e texto só fixo avisam', () => {
  const l = [['Nome'], ['Ana Souza'], ['Bruno Costa']];
  assert.deepEqual(saida(l, ['Primeiro nome', 'Ana']), ['Bruno']);
  assert.match(saida(l, []), /exemplo/); assert.match(saida([['Ana'], ['Bia']], ['xyz']), /padrão/); assert.equal(aprender([{ linha: ['a'], sai: 'qqq' }]), null);
  assert.equal(aplicarReceita([{ c: 0, q: 'pal', n: 3 }], ['a b']), null);
});
test('consolidar: por posição, por rótulo, com vínculo e as funções', () => {
  const D = { a1: [['', 'Jan', 'Fev'], ['Mamão', 10, 20], ['Acerola', 5, null]], a2: [['', 'Fev', 'Mar'], ['Acerola', 7, 1], ['Mamão', 3, 4]] };
  const val = (a, l, k) => D[a][l][k], tx = (a, l, k) => String(D[a][l][k] ?? ''), f = { l1: 0, l2: 2, c1: 0, c2: 2 }, areas = [{ aba: 'a1', f }, { aba: 'a2', f }];
  const r = consolidar(c, 'a1', areas, { fn: 'soma', cima: 1, esq: 1 }, val, tx);
  assert.deepEqual(r.linhas.map((l) => l.map((x) => (x ? x.t ?? x.v : null))), [[null, 'Jan', 'Fev', 'Mar'], ['Mamão', 10, 23, 4], ['Acerola', 5, 7, 1]]);
  const v = consolidar(c, 'a1', areas, { fn: 'media', cima: 1, esq: 1, vinculo: 1 }, val, tx);
  assert.equal(v.linhas[1][2].f, "AVERAGE(C2,'Outra aba'!B3)");
  const n = { l1: 1, l2: 2, c1: 1, c2: 2 }; assert.deepEqual(consolidar(c, 'a1', [{ aba: 'a1', f: n }, { aba: 'a2', f: n }], { fn: 'max' }, val, tx).linhas.map((l) => l.map((x) => x.v)), [[10, 20], [5, 4]]);
  assert.match(consolidar(c, 'a1', [], {}, val, tx).erro, /Adicione/); assert.equal(contar('contaNum', [1, 'a', null, 2]), 2); assert.equal(contar('conta', [1, 'a', null, 2]), 3); assert.ok(Math.abs(contar('desv', [2, 4, 4, 4, 5, 5, 7, 9]) - 2.138) < 0.001); assert.equal(contar('desvp', [2, 4, 4, 4, 5, 5, 7, 9]), 2);
});
