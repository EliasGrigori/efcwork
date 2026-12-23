/* v0.6.226: contas da Tabela dinâmica, conferidas com uma soma feita à parte (força bruta). Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { planilhaVazia } from '../../src/planilha/modelo.js';
import { Motor } from '../../src/planilha/motor.js';
import * as T from '../../src/planilha/dinamica.js';
import * as S from '../../src/planilha/segmentacao.js';
import { lerDadosGrafico } from '../../src/planilha/imprimirLivro.js';
import * as O from '../../src/planilha/operacoes.js';
import { bloqueioDaDinamica } from '../../src/planilha/dinamicaGuarda.js';
import { criarDiff, aplicarDiff } from '../../src/nucleo/diff.js';
import { chave } from '../../src/planilha/ref.js';

const P = ['Acerola', 'Mamão formosa', 'Mamão papaia'], TL = ['Talhão 1', 'Talhão 2', 'Talhão 10'], R = ['Ana', 'Bruno'];
const LINHAS = Array.from({ length: 60 }, (_, i) => [46000 + (i % 9), P[(i * 7) % 3], TL[(i * 5 + (i >> 2)) % 3], R[(i >> 1) % 2], ((i * 37) % 50) + 0.1]);
function livro(linhas = LINHAS, tit = ['Data', 'Produto', 'Talhão', 'Responsável', 'Peso (kg)']) {
  const c = planilhaVazia(); c.estilos = [{}, { nf: 'dd/mm/yyyy' }];
  [tit, ...linhas].forEach((x, l) => x.forEach((v, cc) => { if (v != null) c.abas.a1.cel[chave(l, cc)] = l && cc === 0 && typeof v === 'number' ? { v, s: 1 } : { v }; }));
  return c;
}
const fazer = (c, mud) => aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, mud)).conteudo;
function montar(c, campos) {
  const o = T.origemDaCelula(c, new Motor(c), 'a1', { l: 3, c: 1 }, { l1: 3, c1: 1, l2: 3, c2: 1 });
  assert.equal(o.erro, undefined, o.erro);
  const k = T.criarDinamica(c, 'a1', o.src, o.fonte.campos); let n = fazer(c, k.mud);
  const r = T.calcularDinamica(n, new Motor(n), { ...n.abas[k.id].din, ...campos }); if (r.erro) return { erro: r.erro };
  const m = T.mudancasDaDinamica(n, k.id, r); if (m) n = fazer(n, m);
  return { c: n, id: k.id, r, v: (e) => (n.abas[k.id].cel[e] || {}).v };
}
const soma = (f) => +LINHAS.filter(f).reduce((s, x) => s + x[4], 0).toPrecision(15);

test('acha a lista inteira e separa número, texto e data', () => {
  const c = livro(), o = T.origemDaCelula(c, new Motor(c), 'a1', { l: 30, c: 2 }, { l1: 30, c1: 2, l2: 30, c2: 2 });
  assert.deepEqual(o.src, { aba: 'a1', l1: 0, c1: 0, l2: 60, c2: 4, cresce: 1 });
  assert.equal(T.origemDoTexto(c, new Motor(c), 'Planilha1!A1:E11', 'a1').src.cresce, undefined, 'pedaço escolhido não cresce');
  assert.deepEqual(o.fonte.campos.map((x) => [x.num, x.data]), [[false, true], [false, false], [false, false], [false, false], [true, false]]);
  const grande = livro(Array.from({ length: 3000 }, (_, i) => [46000, 'A', 'B', 'C', i])); /* passa do limite da região comum */
  assert.equal(T.origemDaCelula(grande, new Motor(grande), 'a1', { l: 1500, c: 0 }, { l1: 1500, c1: 0, l2: 1500, c2: 0 }).fonte.total, 3000);
});
test('linhas × colunas: cada número igual à soma feita à parte, com os totais', () => {
  const x = montar(livro(), { lin: [{ n: 'Talhão' }], col: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] });
  assert.equal(x.v('A1'), 'Soma de Peso (kg)'); assert.equal(x.v('B1'), 'Produto'); assert.equal(x.v('A2'), 'Talhão'); assert.equal(x.v('E2'), 'Total geral');
  const cs = ['B', 'C', 'D'].map((k) => x.v(k + 2)); assert.deepEqual(cs, P);
  for (let l = 3; l <= 5; l++) { const t = x.v('A' + l); P.forEach((p, i) => assert.equal(x.v('BCD'[i] + l), soma((r) => r[2] === t && r[1] === p) || undefined)); assert.equal(x.v('E' + l), soma((r) => r[2] === t)); }
  assert.equal(x.v('E6'), soma(() => true));
});
test('dois campos em Linhas: grupo com subtotal; fechar esconde os itens e mantém o total', () => {
  const op = { lin: [{ n: 'Produto' }, { n: 'Talhão' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] };
  const x = montar(livro(), op); assert.equal(x.v('A2'), 'Acerola'); assert.equal(x.v('B2'), soma((r) => r[1] === 'Acerola'));
  assert.equal(x.v('B3'), soma((r) => r[1] === 'Acerola' && r[2] === x.v('A3')) || undefined);
  const g = x.r.marcas.find((m) => m.t === 'grupo'), d2 = T.alternarGrupo(x.r.din, g.i, g.p), r2 = T.calcularDinamica(x.c, new Motor(x.c), d2);
  assert.equal(r2.cels.get('A3').v, P[1]); assert.equal(r2.cels.get('B2').v, x.v('B2')); assert.equal([...r2.cels.values()].filter((q) => q.tipo === 'total' && q.v !== undefined)[1].v, soma(() => true));
  const depois = fazer(x.c, T.mudancasDaDinamica(x.c, x.id, r2)); assert.equal(depois.abas[x.id].cel['A' + (x.r.area.l2 + 1)], undefined, 'a sobra do resumo antigo sai');
});
test('contagem, média, maior e menor; a média do total é a de todas as linhas', () => {
  const x = montar(livro(), { lin: [{ n: 'Produto' }], val: ['conta', 'media', 'maior', 'menor'].map((fn) => ({ n: 'Peso (kg)', fn })) });
  const rs = LINHAS.filter((r) => r[1] === 'Acerola').map((r) => r[4]);
  assert.equal(x.v('B2'), rs.length); assert.ok(Math.abs(x.v('C2') - rs.reduce((a, b) => a + b, 0) / rs.length) < 1e-9); assert.equal(x.v('D2'), Math.max(...rs)); assert.equal(x.v('E2'), Math.min(...rs));
  assert.ok(Math.abs(x.v('C5') - LINHAS.reduce((a, b) => a + b[4], 0) / 60) < 1e-9);
});
test('filtro tira os itens, escreve (Tudo), o item ou (Vários itens)', () => {
  const op = (fora) => ({ fil: [{ n: 'Responsável', fora }], lin: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] });
  assert.equal(montar(livro(), op([])).v('B1'), '(Tudo)');
  const x = montar(livro(), op(['tana'])); assert.equal(x.v('B1'), 'Bruno'); assert.equal(x.v('B7'), soma((r) => r[3] === 'Bruno'));
  assert.equal(montar(livro(), { fil: [{ n: 'Produto', fora: ['tacerola'] }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }).v('B1'), '(Vários itens)');
});
test('ordem: A a Z com número no meio do texto, Z a A e pelo maior valor', () => {
  const de = (ord) => { const x = montar(livro(), { lin: [{ n: 'Talhão', ord }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }); return [2, 3, 4].map((l) => [x.v('A' + l), x.v('B' + l)]); };
  assert.deepEqual(de('za').map((x) => x[0]), de().map((x) => x[0]).reverse());
  const m = de('maior').map((x) => x[1]); assert.deepEqual(m, [...m].sort((a, b) => b - a)); const n = de('menor').map((x) => x[1]); assert.deepEqual(n, [...m].reverse());
});
test('maiúscula, espaço no fim, vazio, texto e erro na lista', () => {
  const c = livro([[1, 'Acerola', 'x', 'a', 1], [1, 'ACEROLA ', 'x', 'a', 2], [1, null, 'x', 'a', 4], [1, 'Mamão', 'x', 'a', 'sem peso'], [1, 'Uva', 'x', 'a', { e: '#N/A' }]]);
  const x = montar(c, { lin: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] });
  assert.deepEqual([2, 3, 4, 5].map((l) => x.v('A' + l)), ['Acerola', 'Mamão', 'Uva', '(vazio)']);
  assert.equal(x.v('B2'), 3); assert.equal(x.v('B3'), 0); assert.deepEqual(x.v('B4'), { e: '#N/A' }); assert.equal(x.v('B5'), 4); assert.deepEqual(x.v('B6'), { e: '#N/A' });
});
test('dois valores com coluna, e dois campos em Colunas com subtotal', () => {
  const x = montar(livro(), { lin: [{ n: 'Talhão' }], col: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }, { n: 'Peso (kg)', fn: 'conta' }] });
  assert.equal(x.v('B2'), 'Acerola'); assert.equal(x.v('B3'), 'Soma de Peso (kg)'); assert.equal(x.v('C3'), 'Contagem de Peso (kg)'); assert.equal(x.v('H2'), 'Total geral'); assert.equal(x.v('I7'), 60);
  const y = montar(livro(), { col: [{ n: 'Responsável' }, { n: 'Produto' }], lin: [{ n: 'Talhão' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] });
  assert.equal(y.v('B2'), 'Ana'); assert.equal(y.v('E2'), 'Ana Total'); assert.equal(y.v('E7'), soma((r) => r[3] === 'Ana')); assert.equal(y.v('J7'), soma(() => true));
});
test('linha nova na lista entra; título trocado é seguido; lista apagada não estraga o resumo', () => {
  const x = montar(livro(), { lin: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] });
  let c = fazer(x.c, { 'conteudo.abas.a1.cel.B62': { v: 'Uva' }, 'conteudo.abas.a1.cel.E62': { v: 1000 }, 'conteudo.abas.a1.cel.E1': { v: 'Peso' } });
  let r = T.calcularDinamica(c, new Motor(c), c.abas[x.id].din); assert.equal(r.cels.get('A5').v, 'Uva'); assert.equal(r.cels.get('B1').v, 'Soma de Peso'); assert.deepEqual(r.faltam, []);
  c = fazer(x.c, O.excluirAba(x.c, 'a1')); r = T.calcularDinamica(c, new Motor(c), c.abas[x.id].din); assert.match(r.erro, /não existe mais/);
});
test('inserir linha acima e coluna no meio da lista: a origem acompanha', () => {
  const x = montar(livro(), { lin: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] });
  let c = fazer(x.c, O.estrutura(x.c, 'a1', 'l', 0, 2)); c = fazer(c, O.estrutura(c, 'a1', 'c', 2, 1));
  const s = c.abas[x.id].din.src; assert.deepEqual([s.l1, s.c1, s.c2], [2, 0, 5]);
  assert.equal(T.calcularDinamica(c, new Motor(c), c.abas[x.id].din).cels.get('B2').v, x.v('B2'));
});
test('o resumo não é digitável, mas aceita cor; embaixo e ao lado é livre', () => {
  const x = montar(livro(), { lin: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }), p = `conteudo.abas.${x.id}.cel`;
  assert.ok(bloqueioDaDinamica(x.c, { [p + '.B2']: { v: 1 } })); assert.ok(bloqueioDaDinamica(x.c, { [p]: {} })); assert.ok(bloqueioDaDinamica(x.c, O.estrutura(x.c, x.id, 'l', 1, 1)));
  assert.equal(bloqueioDaDinamica(x.c, { [p + '.B2']: { v: x.v('B2'), s: 9 } }), null); assert.equal(bloqueioDaDinamica(x.c, { [p + '.H20']: { v: 1 } }), null); assert.equal(bloqueioDaDinamica(x.c, O.estrutura(x.c, x.id, 'l', 9, 1)), null);
  assert.deepEqual(T.porCima({ cel: { C3: { v: 1 }, B2: { v: 1 }, Z9: { v: 1 }, D3: { s: 1 } } }, { l1: 0, c1: 0, l2: 5, c2: 3 }, { l1: 0, c1: 0, l2: 2, c2: 1 }), ['C3']);
});
test('campos: marcar, mover, reordenar e tirar', () => {
  let d = T.arrumarDin({}); d = T.alternarCampo(d, { n: 'P' }); d = T.alternarCampo(d, { n: 'K', num: true }); d = T.alternarCampo(d, { n: 'T' });
  assert.deepEqual([d.lin.map((x) => x.n), d.val], [['P', 'T'], [{ n: 'K', fn: 'soma' }]]);
  d = T.moverItem(d, 'lin', 1, 'lin', 0, { n: 'T' }); assert.deepEqual(d.lin.map((x) => x.n), ['T', 'P']); d = T.moverItem(d, 'lin', 0, 'lin', 2, { n: 'T' }); assert.deepEqual(d.lin.map((x) => x.n), ['P', 'T']);
  d = T.moverItem(d, 'lin', 0, 'col', 0, { n: 'P' }); assert.deepEqual([d.lin.length, d.col[0].n], [1, 'P']); d = T.moverItem(d, 'col', 0, 'val', 0, { n: 'P' }); assert.deepEqual([d.col.length, d.val[0].fn], [0, 'conta']);
  d = T.alternarCampo(d, { n: 'K' }); assert.equal(d.val.length, 1);
});
test('50 mil linhas em menos de 3 segundos; limites avisam', () => {
  const c = livro(Array.from({ length: 50000 }, (_, i) => [46000 + (i % 300), P[i % 3], 'T' + (i % 40), 'R' + (i % 7), i % 100])), m = new Motor(c), t0 = performance.now();
  const din = { src: { aba: 'a1', l1: 0, c1: 0, l2: 50000, c2: 4 }, lin: [{ n: 'Talhão' }, { n: 'Responsável' }], col: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] };
  const r = T.calcularDinamica(c, m, din); const ms = performance.now() - t0; console.log('50 mil linhas:', Math.round(ms), 'ms'); assert.equal(r.erro, undefined); assert.ok(ms < 3000);
  const g = livro(Array.from({ length: 500 }, (_, i) => [1, 'p' + i, 'x', 'y', 1])); assert.match(T.calcularDinamica(g, new Motor(g), { src: { aba: 'a1', l1: 0, c1: 0, l2: 500, c2: 4 }, col: [{ n: 'Produto' }] }).erro, /itens demais/);
});

/* ---------------- v0.6.228 (0.8.25, PD-06): botões de filtro, gráfico ligado e estilos ---------------- */
const comSegs = (c, id, campos) => fazer(c, S.novasSegsDin(c, id, id, campos));
const refaz = (c, id, novo) => { const r = T.calcularDinamica(c, new Motor(c), T.guardarOcultos(c, id, T.arrumarDin(c.abas[id].din), T.arrumarDin(novo))); assert.equal(r.erro, undefined); return fazer(c, T.mudancasDaDinamica(c, id, r)); };
const toca = (c, id, i, t, somar) => { const e = S.estadoDaSeg(c, new Motor(c), c.abas[id].seg[i]), k = e.itens.find((x) => x.t === t).k, f = S.foraAoTocar(e, k, somar); return f == null ? null : refaz(c, id, S.dinComFora(c, e, f)); };
const totalDe = (c, id) => { const a = c.abas[id], x = a.din.area; return a.cel[chave(x.l2, x.c2)].v; };
const somaDe = (f) => LINHAS.filter(f).reduce((s, x) => s + x[4], 0), perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} e ${b}`);
test('botões de filtro: tocar, somar com Ctrl, limpar; campo fora das áreas também filtra e o total bate com a soma feita à parte', () => {
  const m = montar(livro(), { lin: [{ n: 'Talhão' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }); let c = comSegs(m.c, m.id, [{ n: 'Produto' }, { n: 'Talhão' }]); const id = m.id;
  perto(totalDe(c, id), somaDe(() => true));
  let x = toca(c, id, 0, 'Acerola'); perto(totalDe(x, id), somaDe((l) => l[1] === 'Acerola')); assert.equal(x.abas[id].din.ocu[0].n, 'Produto');
  x = toca(x, id, 0, 'Mamão papaia', true); perto(totalDe(x, id), somaDe((l) => l[1] !== 'Mamão formosa'));
  x = toca(x, id, 1, 'Talhão 2'); perto(totalDe(x, id), somaDe((l) => l[1] !== 'Mamão formosa' && l[2] === 'Talhão 2')); assert.deepEqual(x.abas[id].din.lin[0].fora.length, 2, 'campo que está em Linhas usa o filtro das Linhas');
  assert.equal(toca(x, id, 1, 'Talhão 2', true), null, 'fica pelo menos um escolhido');
  const e = S.estadoDaSeg(x, new Motor(x), x.abas[id].seg[0]); x = refaz(x, id, S.dinComFora(x, e, [])); assert.ok(!(x.abas[id].din.ocu || []).length); perto(totalDe(x, id), somaDe((l) => l[2] === 'Talhão 2'));
});
test('botões de filtro: levar o campo para uma área mantém o filtro; tirar volta para os botões; apagar os botões solta o filtro só deles', () => {
  const m = montar(livro(), { lin: [{ n: 'Talhão' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }), id = m.id; let c = toca(comSegs(m.c, id, [{ n: 'Produto' }]), id, 0, 'Acerola'); const t = somaDe((l) => l[1] === 'Acerola');
  c = refaz(c, id, { ...c.abas[id].din, col: [{ n: 'Produto' }] }); assert.ok(!(c.abas[id].din.ocu || []).length); assert.equal(c.abas[id].din.col[0].fora.length, 2); perto(totalDe(c, id), t);
  c = refaz(c, id, { ...c.abas[id].din, col: [] }); assert.equal(c.abas[id].din.ocu.length, 1); perto(totalDe(c, id), t);
  const r = S.apagarSeg(c, new Motor(c), id, c.abas[id].seg[0].nome); assert.deepEqual(r.din.ocu, []); c = refaz(fazer(c, r.mud), id, r.din); perto(totalDe(c, id), somaDe(() => true)); assert.equal(c.abas[id].seg, undefined);
});
test('botões por mês, trimestre e ano; a lista de campos separa a data; item sem linha com os outros filtros fica apagado', () => {
  const m = montar(livro(), { lin: [{ n: 'Talhão' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }), id = m.id, nomes = S.camposDaDinamica(m.c, new Motor(m.c), id).map((x) => x.t);
  assert.deepEqual(nomes, ['Data (ano)', 'Data (trimestre)', 'Data (mês)', 'Produto', 'Talhão', 'Responsável', 'Peso (kg)']);
  const c = comSegs(m.c, id, [{ n: 'Data', g: 'mes' }]); assert.ok(S.estadoDaSeg(c, new Motor(c), c.abas[id].seg[0]).itens.length >= 1);
  const l2 = [[46000, 'A', 'T1', 'Ana', 5], [46001, 'B', 'T2', 'Ana', 7]], n = montar(livro(l2), { lin: [{ n: 'Talhão' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }); let d = comSegs(n.c, n.id, [{ n: 'Produto' }, { n: 'Talhão' }]); d = toca(d, n.id, 0, 'A');
  assert.deepEqual(S.estadoDaSeg(d, new Motor(d), d.abas[n.id].seg[1]).itens.map((i) => [i.t, i.ok]), [['T1', true], ['T2', false]]);
});
test('gráfico ligado: acompanha o resumo, deixa os totais de fora e usa o subtotal do grupo; anda junto com linhas inseridas', () => {
  const m = montar(livro(), { lin: [{ n: 'Talhão' }, { n: 'Responsável' }], col: [{ n: 'Produto' }], val: [{ n: 'Peso (kg)', fn: 'soma' }] }), id = m.id, le = (c) => lerDadosGrafico(c, new Motor(c), 'resumo', false, id).d;
  let d = le(m.c); assert.deepEqual(d.cats, ['Talhão 1', 'Talhão 10', 'Talhão 2']); assert.deepEqual(d.series.map((s) => s.nome), P); perto(d.series[0].vals[2], somaDe((l) => l[1] === 'Acerola' && l[2] === 'Talhão 2'));
  const c = toca(comSegs(m.c, id, [{ n: 'Produto' }]), id, 0, 'Acerola'); assert.deepEqual(le(c).series.map((s) => s.nome), ['Acerola']);
  const b = refaz(m.c, id, { ...m.c.abas[id].din, em: { l: 2, c: 1 } }), mex = O.estrutura(b, id, 'l', 0, 2); assert.equal(bloqueioDaDinamica(b, mex), null);
  for (const q of [b, fazer(b, mex)]) { const y = le(q); assert.deepEqual([y.cats, y.series.map((s) => [s.nome, s.vals])], [d.cats, d.series.map((s) => [s.nome, s.vals])]); }
  assert.match(lerDadosGrafico(m.c, new Motor(m.c), 'resumo', false, 'a1').erro, /não existe mais/);
});
test('estilos: a cor muda o cabeçalho e o total, as faixas pintam uma linha sim e outra não, e o nome do Excel vai e volta', () => {
  for (const [cor] of T.CORES_DIN) for (const tom of ['claro', 'forte']) { const est = { ...(cor !== 'azul' ? { cor } : {}), ...(tom === 'forte' ? { tom } : {}) }, v = T.estiloVindoDoExcel(T.estiloDoExcel(est), false); assert.deepEqual(v || {}, est); }
  assert.deepEqual(T.estiloVindoDoExcel(T.estiloDoExcel({ tom: 'simples' }), true), { tom: 'simples', fx: 1 }); assert.equal(T.estiloVindoDoExcel('PivotStyleDark9', false), undefined);
  const m = montar(livro(), { lin: [{ n: 'Talhão' }], val: [{ n: 'Peso (kg)', fn: 'soma' }], est: { cor: 'verde', tom: 'forte', fx: 1 } }), a = m.c.abas[m.id], q = (l) => m.c.estilos[a.cel[chave(a.din.area.l1 + l, a.din.area.c1)].s] || {};
  assert.equal(q(0).cor, '#FFFFFF'); assert.notEqual(q(1).fundo, q(2).fundo);
});
