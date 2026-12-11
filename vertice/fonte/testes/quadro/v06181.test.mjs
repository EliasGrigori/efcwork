/* Vértice Docs v0.6.181 (0.8.4c): Agrupar (F514), Organizar em árvore e em grade (F515), Recolher e abrir ramos (F517). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizarQuadro, colar as mudancasColar } from '../../src/quadro/modelo.js';
import { mudancasAgrupar, mudancasDesagrupar, comGrupos, gruposEscolhidos, membrosDo } from '../../src/quadro/grupos.js';
import { mudancasArvore, mudancasGrade, mudancasRecolher, escondidos, semRecolhidos, raizDe, ramoDe } from '../../src/quadro/organizarMapa.js';
import { PorId } from '../../src/nucleo/comandos.js';

const aplicar = (c, mud) => { const itens = { ...c.itens }, setas = { ...c.setas }; for (const [k, v] of Object.entries(mud)) { const [t, id] = k.split('.'); if (t === 'itens') { if (v === undefined) delete itens[id]; else itens[id] = v; } else if (t === 'setas') setas[id] = v; } return { ...c, itens, setas }; };
const P = (id, x, y, extra = {}) => ({ id, tipo: 'postit', x, y, w: 170, h: 130, z: 1, texto: id, ...extra });
const S = (id, de, para) => ({ id, de: { id: de }, para: { id: para }, rotulo: '', estilo: 'cotovelo', pontas: 'fim' });

test('Agrupar: Ctrl+G junta (com o grupo inteiro de quem já estava em um); Ctrl+Shift+G separa; raia e página não entram', () => {
  let c = normalizarQuadro({ itens: { a: P('a', 0, 0), b: P('b', 200, 0), d: P('d', 400, 0), r: { id: 'r', tipo: 'raia', x: 0, y: 300, w: 900, h: 200, z: -1, texto: '' } } });
  assert.ok(mudancasAgrupar(c, ['a']).erro);
  assert.ok(mudancasAgrupar(c, ['a', 'r']).erro);
  let g = mudancasAgrupar(c, ['a', 'b'], 'g1'); c = aplicar(c, g.mud);
  assert.deepEqual(membrosDo(c, 'g1'), ['a', 'b']);
  assert.deepEqual(comGrupos(c, ['a']).sort(), ['a', 'b']);
  assert.deepEqual(gruposEscolhidos(c, ['a', 'b']), [{ grp: 'g1', ids: ['a', 'b'] }]);
  assert.deepEqual(gruposEscolhidos(c, ['a']), []);
  g = mudancasAgrupar(c, ['a', 'd'], 'g2'); c = aplicar(c, g.mud);
  assert.equal(g.n, 3); assert.deepEqual(membrosDo(c, 'g2'), ['a', 'b', 'd']);
  c = aplicar(c, mudancasDesagrupar(c, ['b']).mud);
  assert.ok(!c.itens.a.grp && !c.itens.b.grp && !c.itens.d.grp);
  assert.ok(mudancasDesagrupar(c, ['a']).erro);
});

test('Agrupar: a cópia de um grupo é um grupo novo; ao abrir, grupo de um item só ou nome estranho some', () => {
  const c = normalizarQuadro({ itens: { a: P('a', 0, 0, { grp: 'g1' }), b: P('b', 200, 0, { grp: 'g1' }), s: P('s', 0, 300, { grp: 'sozinho' }), x: P('x', 0, 600, { grp: '<script>' }) } });
  assert.equal(c.itens.a.grp, 'g1'); assert.ok(!c.itens.s.grp); assert.ok(!c.itens.x.grp);
  const r = mudancasColar(c, { itens: [c.itens.a, c.itens.b], setas: [] }, { x: 20, y: 20 });
  const novos = Object.values(r.mudancas).filter((v) => v && v.tipo === 'postit');
  assert.equal(novos.length, 2); assert.equal(novos[0].grp, novos[1].grp); assert.notEqual(novos[0].grp, 'g1');
});

const mapa = () => normalizarQuadro({
  itens: { r: P('r', 0, 0), a: P('a', 900, 500), b: P('b', 700, -300), a1: P('a1', 50, 900), a2: P('a2', 40, 1200), solto: P('solto', 3000, 3000) },
  setas: { s1: S('s1', 'r', 'a'), s2: S('s2', 'r', 'b'), s3: S('s3', 'a', 'a1'), s4: S('s4', 'a', 'a2') },
});

test('Organizar em árvore: a partir de qualquer cartão, a raiz fica parada e os filhos vão à direita, sem se encostar', () => {
  let c = mapa();
  assert.equal(raizDe(c, 'a2'), 'r');
  assert.deepEqual(ramoDe(c, 'a').sort(), ['a1', 'a2']);
  const r = mudancasArvore(c, ['a2']);
  assert.equal(r.n, 5); c = aplicar(c, r.mud);
  assert.deepEqual([c.itens.r.x, c.itens.r.y], [0, 0]);
  assert.equal(c.itens.a.x, c.itens.b.x); assert.ok(c.itens.a.x >= 170 + 60);
  assert.equal(c.itens.a1.x, c.itens.a2.x); assert.ok(c.itens.a1.x > c.itens.a.x);
  const caixas = ['r', 'a', 'b', 'a1', 'a2'].map((k) => c.itens[k]);
  for (let i = 0; i < caixas.length; i++) for (let j = i + 1; j < caixas.length; j++) { const p = caixas[i], q = caixas[j]; assert.ok(!(p.x < q.x + q.w && p.x + p.w > q.x && p.y < q.y + q.h && p.y + p.h > q.y), p.id + ' em cima de ' + q.id); }
  assert.ok(c.itens.b.y < c.itens.a.y, 'a ordem de cima para baixo fica');
  assert.equal(c.itens.solto.x, 3000);
  assert.ok(mudancasArvore(c, ['solto']).erro); assert.ok(mudancasArvore(c, ['a', 'b']).erro);
});

test('Organizar em grade: os escolhidos em linhas e colunas na ordem de leitura; travado fica', () => {
  let c = normalizarQuadro({ itens: { a: P('a', 500, 10), b: P('b', 0, 0), d: P('d', 100, 700), e: P('e', 900, 300), t: P('t', 40, 40, { trava: true }) } });
  const r = mudancasGrade(c, ['a', 'b', 'd', 'e', 't']);
  assert.equal(r.n, 4); assert.equal(r.cols, 2); c = aplicar(c, r.mud);
  assert.deepEqual([c.itens.b.x, c.itens.b.y], [0, 0]);
  assert.deepEqual([c.itens.a.x, c.itens.a.y], [200, 0]);
  assert.deepEqual([c.itens.e.x, c.itens.e.y], [0, 160]);
  assert.deepEqual([c.itens.d.x, c.itens.d.y], [200, 160]);
  assert.deepEqual([c.itens.t.x, c.itens.t.y], [40, 40]);
  assert.ok(mudancasGrade(c, ['a']).erro);
});

test('Recolher e abrir ramo: o ramo some da tela (itens e setas), o cartão conta quantos; abrir volta; nada é apagado', () => {
  let c = mapa();
  assert.ok(mudancasRecolher(c, ['a1'], true).erro);
  c = aplicar(c, mudancasRecolher(c, ['a'], true).mud);
  assert.equal(c.itens.a.rec, true);
  const e = escondidos(c); assert.deepEqual([...e.fora].sort(), ['a1', 'a2']); assert.equal(e.conta.get('a'), 2);
  const v = semRecolhidos(c);
  assert.ok(!v.itens.a1 && !v.itens.a2 && v.itens.a && !v.setas.s3 && v.setas.s1);
  assert.ok(c.itens.a1 && c.setas.s3);
  c = aplicar(c, mudancasRecolher(c, ['r'], true).mud);
  assert.deepEqual([...escondidos(c).fora].sort(), ['a', 'a1', 'a2', 'b']);
  c = aplicar(c, mudancasRecolher(c, ['r'], false).mud);
  assert.deepEqual([...escondidos(c).fora].sort(), ['a1', 'a2']);
  assert.ok(mudancasRecolher(c, ['b'], false).erro);
  assert.equal(normalizarQuadro({ itens: { a: P('a', 0, 0, { rec: 'sim' }) } }).itens.a.rec, undefined);
});

test('os comandos estão no catálogo (v0.6.181, só no Quadro); Ctrl+G e Ctrl+Shift+G', () => {
  for (const id of ['organizar.agrupar', 'organizar.desagrupar', 'organizar.arvore', 'organizar.grade', 'organizar.recolher', 'organizar.expandir']) { assert.ok(PorId[id], id); assert.equal(PorId[id].chega, 'v0.6.181'); assert.deepEqual(PorId[id].mods, ['postits']); }
  assert.equal(PorId['organizar.agrupar'].atalho, 'Ctrl+G'); assert.equal(PorId['organizar.desagrupar'].atalho, 'Ctrl+Shift+G');
});
