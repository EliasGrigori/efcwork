/* Testes da v0.6.264: o gráfico do quadro se formata como na Planilha, e o quadro com muitos itens desenha só o que está perto da tela.
   Falha na v0.6.263 (a formatação era jogada fora e não havia lotes). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gValido, normalizarGraficoQ, svgDoGraficoQ, paraJanelaG, daJanelaG, comMenuG, comPacoteG, GRADE_PADRAO_Q, dadosDaGrade } from '../../src/quadro/graficoQuadro.js';
import { fxSeguro, normalizarG } from '../../src/planilha/graficos.js';
import { caminhoDaTendencia } from '../../src/planilha/tendencia.js';
import { emLotes, aVista } from '../../src/quadro/lotes.js';

const G = (x = {}) => ({ t: 'colunas', titulo: 'Caixas por turno', op: { legenda: 'baixo' }, ...x }), IT = (gr) => ({ gr, grade: GRADE_PADRAO_Q, w: 420, h: 280 });

test('v0.6.264: a cor da série, o fundo e a tendência ficam no item e aparecem no desenho', () => {
  const fx = { series: { 0: { preench: { t: 'solido', cor: '#7a1fa2' }, tendencia: { tipo: 'linear' } } }, fundo: { preench: { t: 'solido', cor: '#fff8e1' } } }, g = gValido(G({ fx }));
  assert.deepEqual(g.fx, fx); const s = svgDoGraficoQ(IT(g)); assert.match(s, /#7a1fa2/); assert.match(s, /#fff8e1/); assert.ok(!/#7a1fa2/.test(svgDoGraficoQ(IT(G()))));
  const it = normalizarGraficoQ({ gr: G({ fx }), grade: GRADE_PADRAO_Q, origem: 'grade' }); assert.deepEqual(it.gr.fx, fx, 'o .vquadro e o colar guardam a formatação');
});

test('v0.6.264: a linha de tendência aparece também em colunas, barras e áreas (só aparecia em linhas), e não nas empilhadas', () => {
  const com = (t, op = {}, tp = 'linear') => svgDoGraficoQ(IT(G({ t, op, fx: { series: { 0: { tendencia: { tipo: tp, periodo: 2 } } } } })));
  for (const t of ['colunas', 'barras', 'area']) { assert.equal((com(t).match(/data-tendencia/g) || []).length, 1, t); assert.equal((com(t, {}, 'media').match(/data-tendencia/g) || []).length, 1, t); assert.ok(!/NaN/.test(com(t))); }
  assert.ok(!/data-tendencia/.test(com('colunas', { empilhado: true })));
  assert.equal(caminhoDaTendencia({ tipo: 'linear' }, [[0, 2, 10], [1, 4, 20], [2, 6, 30]], (v) => 100 - v * 10), 'M10 80L30 40'); assert.equal(caminhoDaTendencia({ tipo: 'media', periodo: 2 }, [[0, 2, 10], [1, 4, 20], [2, 6, 30]], (v) => 100 - v * 10, true), 'M70 20L50 30'); assert.equal(caminhoDaTendencia({ tipo: 'linear' }, [[0, 1, 5]], (v) => v), '');
});

test('v0.6.264: nada escrito na formatação vira etiqueta no desenho (arquivo de fora)', () => {
  const mau = { series: { 0: { preench: { t: 'solido', cor: '#fff"/><script>alert(1)</script>' }, marcador: { forma: 'x" onload="y' } } }, titulo: { texto: 'A < B "ok"', cor: 'red' }, fonte: { fam: 'a"b' }, eixos: { y: { fmt: '"R$" #,##0' } } }, f = fxSeguro(mau);
  assert.equal(f.series[0].preench.cor, undefined); assert.equal(f.series[0].marcador.forma, undefined); assert.equal(f.titulo.texto, 'A < B "ok"'); assert.equal(f.titulo.cor, 'red'); assert.equal(f.fonte.fam, undefined); assert.equal(f.eixos.y.fmt, '"R$" #,##0');
  const s = svgDoGraficoQ(IT(G({ fx: mau }))); assert.ok(!/<script|onload/.test(s)); assert.match(s, /A &lt; B/);
  assert.ok(!/script/.test(JSON.stringify(normalizarG({ t: 'colunas', dados: { fx: 'A1:B2' }, fx: mau }))), 'vale também na Planilha'); assert.equal(fxSeguro('x'), null); assert.equal(fxSeguro([1]), null);
});

test('v0.6.264: ir para a janela da Planilha e voltar não muda o gráfico; a legenda em cima e à esquerda continua', () => {
  for (const legenda of ['baixo', 'dir', 'cima', 'esq', 'nao']) { const g = gValido(G({ op: { legenda, rotulos: true, meta: 3 } })), v = daJanelaG(normalizarG(paraJanelaG(g))); assert.equal(v.op.legenda, legenda); assert.equal(v.op.meta, 3); assert.equal(v.op.rotulos, true); assert.equal(svgDoGraficoQ(IT(v)).length > 500, true); }
  const v = daJanelaG({ ...paraJanelaG(G()), porLinhas: true }); assert.equal(v.porLinhas, true); assert.equal(dadosDaGrade(GRADE_PADRAO_Q, true).series.length, 4); assert.equal(dadosDaGrade(GRADE_PADRAO_Q).series.length, 3);
});

test('v0.6.264: os menus da faixa valem por cima da formatação já feita', () => {
  const g = comPacoteG(G(), 'estilo', 'escuro', GRADE_PADRAO_Q); assert.ok(g.fx); assert.equal(g.estilo, 'escuro');
  const d = comMenuG(g, { op: { legenda: 'dir' } }); assert.equal(d.fx.legenda.pos, 'r'); assert.equal(comMenuG(g, { op: { legenda: 'nao' } }).fx.legenda, null);
  const so = comPacoteG(g, 'layout', 'so', GRADE_PADRAO_Q); assert.equal(so.fx.titulo, null); assert.ok(!/Caixas por turno/.test(svgDoGraficoQ(IT(so)).replace(/aria-label="[^"]*"|<title>[^<]*/g, ''))); assert.match(svgDoGraficoQ(IT(comMenuG(so, { titulo: 'Voltou' }))).replace(/aria-label="[^"]*"|<title>[^<]*/g, ''), /Voltou/);
  const c = comPacoteG(g, 'cores', 'terra', GRADE_PADRAO_Q); assert.match(svgDoGraficoQ(IT(c)), /#8a5a2b/); assert.equal(comPacoteG(c, 'limpar', '', []).fx, undefined); assert.equal(comPacoteG(c, 'limpar', '', []).titulo, 'Caixas por turno');
  const semFx = comMenuG(G(), { titulo: '' }); assert.equal(semFx.titulo, ''); assert.equal(semFx.fx, undefined);
});

test('v0.6.264: os lotes têm todos os itens uma vez, com o número de antes, e só os perto da tela aparecem', () => {
  const its = Array.from({ length: 1200 }, (_, i) => ({ id: 'i' + i, x: (i % 40) * 200, y: Math.floor(i / 40) * 160, w: 160, h: 120 })), l = emLotes(its);
  const todos = l.flatMap((x) => x.itens); assert.equal(todos.length, 1200); assert.equal(new Set(todos.map(([it]) => it.id)).size, 1200); assert.ok(todos.every(([it, i]) => its[i] === it)); assert.ok(l.length > 15 && l.length < 60, String(l.length));
  const area = { w: 1200, h: 700 }, v = (x) => l.filter((k) => aVista(k, x, area)).length; assert.ok(v({ x: 0, y: 0, z: 1 }) < l.length / 2); assert.equal(v({ x: 0, y: 0, z: 0.1 }), l.length); assert.equal(v({ x: 90000, y: 0, z: 1 }), 0);
  const tela = l.filter((k) => aVista(k, { x: -2000, y: -900, z: 1 }, area)).flatMap((k) => k.itens).map(([it]) => it.id); for (const it of its) if (it.x - 2000 < 1200 && it.x + it.w - 2000 > 0 && it.y - 900 < 700 && it.y + it.h - 900 > 0) assert.ok(tela.includes(it.id), it.id);
  /* arrastando: o item fica no lote de onde saiu, e o lote cresce para ele não sumir */
  const longe = its.map((it) => (it.id === 'i0' ? { ...it, x: 7000, y: 4000 } : it)), la = emLotes(longe, (id) => its[+id.slice(1)]), do0 = la.find((k) => k.itens.some(([it]) => it.id === 'i0')); assert.equal(do0.k, '0:0'); assert.ok(do0.x2 >= 7160 && do0.y2 >= 4120);
});
