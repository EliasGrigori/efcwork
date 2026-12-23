/* v0.6.233: Tabela dinâmica, parte 2: campo calculado, mais de uma na mesma aba e linha do tempo, com a ida e volta do Excel. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { Motor } from '../../src/planilha/motor.js';
import * as T from '../../src/planilha/dinamica.js';
import * as V from '../../src/planilha/dinamicasVarias.js';
import * as L from '../../src/planilha/linhaTempo.js';
import * as S from '../../src/planilha/segmentacao.js';
import * as O from '../../src/planilha/operacoes.js';
import { lerConta, erroDoNome, trocarNome } from '../../src/planilha/campoCalculado.js';
import { aplicarDin } from '../../src/planilha/dinamicaAcoes.js';
import { bloqueioDaDinamica, naDinamica, quantasDinamicas } from '../../src/planilha/dinamicaGuarda.js';
import { faixaDoResumo, fxDoResumo } from '../../src/planilha/graficos.js';
import { criarDiff, aplicarDiff } from '../../src/nucleo/diff.js';
import { serialDe, dataDe } from '../../src/planilha/valores.js';
import { chave } from '../../src/planilha/ref.js';

const fazer = (c, m) => aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, m)).conteudo;
const base = async () => (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-dinamica.xlsx', import.meta.url))))).conteudo;
const P = 'Peso (kg)', registros = (c) => Array.from({ length: 96 }, (_, i) => [0, 1, 2, 3, 4].map((cc) => c.abas.a1.cel[chave(i + 1, cc)].v));
/** Faz o que o painel faz: refaz o resumo e grava. */
function mexer(c, ref, campos, mais) {
  let out = null, aviso = '';
  aplicarDin({ c, abaId: ref, motor: new Motor(c), mudar: (m) => { out = fazer(c, m); return true; }, avisar: (t) => { aviso = t; }, perguntar: (x) => x.aoConfirmar(), novo: { ...V.expandir(c).abas[ref].din, ...campos }, rotulo: 'x', mais });
  return { c: out || c, aviso };
}
async function comUma(campos) {
  const c = await base(), o = T.origemDaCelula(c, new Motor(c), 'a1', { l: 3, c: 1 }, { l1: 3, c1: 1, l2: 3, c2: 1 }), k = T.criarDinamica(c, 'a1', o.src, o.fonte.campos);
  return { c: mexer(fazer(c, k.mud), k.id, campos).c, id: k.id, o };
}
async function comDuas() {
  const u = await comUma({ lin: [{ n: 'Produto' }], val: [{ n: P, fn: 'soma' }] }), n = T.criarOutraDinamica(u.c, u.id, u.o.src, u.o.fonte.campos, V.lugarParaMaisUma(u.c.abas[u.id]));
  const c = mexer(fazer(u.c, n.mud), n.ref, { lin: [{ n: 'Talhão' }], col: [{ n: 'Produto' }], val: [{ n: P, fn: 'soma' }] }).c; return { ...u, c, ref: n.ref };
}
const soma = (rs, f) => rs.filter(f).reduce((s, x) => s + x[4], 0), v = (c, id, e) => (c.abas[id].cel[e] || {}).v;

test('a conta do campo calculado: sinais, parênteses, funções, vírgula, nomes com espaço e erros claros', () => {
  const C = ['Receita', 'Custo', 'Preço (R$)', 'Peso kg', '2026'], q = { Receita: 100, Custo: 40, 'Preço (R$)': 5, 'Peso kg': 8, 2026: 3 }, r = (t) => { const x = lerConta(t, C); return x.erro || x.avaliar((n) => q[n]); };
  assert.equal(r('= Receita - Custo'), 60); assert.equal(r('(receita-custo)/receita'), 0.6); assert.equal(r("'Preço (R$)' * Peso kg"), 40); assert.equal(r('Preço (R$) * 1.234,5'), 6172.5);
  assert.equal(r('SE(Custo>50;Receita;-Receita)'), -100); assert.equal(r('ARRED(Receita/3;2)'), 33.33); assert.deepEqual(r('Receita/0'), { e: '#DIV/0!' }); assert.equal(r('-Receita^2'), 10000, 'como no Excel');
  assert.equal(r('10%*Receita'), 10); assert.equal(r('MÁXIMO(Receita;Custo)-MÍNIMO(Receita;Custo)'), 60);
  for (const [t, m] of [['Receita +', /termina antes/], ['Receita + Outro', /Não existe o campo "Outro"/], ['SOMA(Receita;Custo', /parêntese/], ['PROCV(1)', /não vale/], ['Receita Custo', /Não entendi/], ['', /Escreva a conta/]]) assert.match(r(t), m);
  assert.equal(lerConta("= Receita/'Preço (R$)'*1,5", C).xl, "Receita /'Preço (R$)' *1.5"); assert.equal(lerConta("Receita /'Preço (R$)' *1.5", C, true).pt, "Receita / 'Preço (R$)' * 1,5");
  assert.equal(trocarNome('Receita-Custo*Receita', C, 'Receita', 'Venda bruta'), "'Venda bruta' - Custo * 'Venda bruta'");
  assert.match(erroDoNome('custo', C), /Já existe/); assert.equal(erroDoNome('Margem', C), '');
});
test('campo calculado no resumo: usa a soma de cada campo em cada linha e no total, não linha por linha', async () => {
  const rs = registros(await base()), { c, id } = await comUma({ lin: [{ n: 'Produto' }], val: [{ n: P, fn: 'conta' }, { n: 'Meta', fn: 'soma' }], calc: [{ n: 'Meta', f: "'Peso (kg)' * 1,1 - 100" }, { n: 'Dobro', f: 'Meta*2' }] });
  assert.equal(v(c, id, 'C1'), 'Soma de Meta'); const p = soma(rs, (x) => x[1] === 'Acerola'); assert.equal(v(c, id, 'A2'), 'Acerola'); assert.ok(Math.abs(v(c, id, 'C2') - (p * 1.1 - 100)) < 1e-6);
  assert.ok(Math.abs(v(c, id, 'C5') - (52950 * 1.1 - 100)) < 1e-6, 'no total a conta é refeita (não é a soma das linhas)');
  const d = mexer(c, id, { val: [{ n: 'Dobro', fn: 'media' }], lin: [{ n: 'Produto', ord: 'maior' }] }).c; assert.ok(Math.abs(v(d, id, 'B5') - 2 * (52950 * 1.1 - 100)) < 1e-6, 'conta que usa outra conta, sempre com a soma'); assert.ok(v(d, id, 'B2') > v(d, id, 'B3'));
  const e = mexer(c, id, { calc: [{ n: 'Meta', f: 'Dobro' }, { n: 'Dobro', f: 'Meta*2' }] }).c; assert.equal(v(e, id, 'C2').e, '#REF!', 'conta que usa ela mesma');
  assert.equal(T.porCampo(T.arrumarDin({}), { n: 'Meta', num: true, calc: 'x' }, 'lin').lin.length, 0, 'só em Valores'); assert.equal(T.moverItem(T.arrumarDin({ val: [{ n: 'Meta' }] }), 'val', 0, 'lin', 0, { n: 'Meta', calc: 'x' }).val.length, 1);
});
test('título trocado na lista: a conta e o período acompanham', async () => {
  const { c, id } = await comUma({ lin: [{ n: 'Produto' }], val: [{ n: 'Meta', fn: 'soma' }], calc: [{ n: 'Meta', f: "'Peso (kg)'*2" }], per: [{ n: 'Data', de: 1, ate: 90000 }] });
  const c2 = fazer(c, { 'conteudo.abas.a1.cel.E1': { v: 'Quilos' }, 'conteudo.abas.a1.cel.A1': { v: 'Dia' } }), r = T.calcularDinamica(c2, new Motor(c2), c2.abas[id].din);
  assert.equal(r.din.calc[0].f, "'Quilos' * 2"); assert.equal(r.din.per[0].n, 'Dia'); assert.equal([...r.cels.values()].find((x) => x.tipo === 'total' && typeof x.v === 'number').v, 105900);
});
test('duas na mesma aba: cada uma com os seus números, trava, gráfico e linhas inseridas', async () => {
  const { c, id, ref } = await comDuas(), a = c.abas[id], d2 = a.dins[0], rs = registros(c);
  assert.equal(ref, id + '~d2'); assert.equal(quantasDinamicas(c), 2); assert.equal(v(c, id, 'B5'), 52950);
  const q = d2.area, tot = v(c, id, chave(q.l2, q.c2)); assert.equal(tot, 52950); assert.equal(v(c, id, chave(q.l1 + 2, q.c1 + 1)), soma(rs, (x) => x[1] === 'Acerola' && x[2] === 'Talhão 1'));
  assert.ok(naDinamica(a, q.l1, q.c1)); assert.ok(bloqueioDaDinamica(c, { [`conteudo.abas.${id}.cel.${chave(q.l1 + 2, q.c1 + 1)}`]: { v: 1 } })); assert.equal(bloqueioDaDinamica(c, { [`conteudo.abas.${id}.cel.${chave(q.l2 + 3, q.c1)}`]: { v: 1 } }), null);
  assert.ok(d2.graf); assert.equal(faixaDoResumo(a, fxDoResumo(ref)).f.c1, q.c1); assert.equal(faixaDoResumo(a, 'resumo').f.c1, 0);
  const n = O.estrutura(c, id, 'c', q.c1 - 1, 2), e = fazer(c, n); assert.equal(e.abas[id].dins[0].area.c1, q.c1 + 2); assert.equal(e.abas[id].din.area.c1, 0); assert.equal(bloqueioDaDinamica(c, n), null);
  const at = fazer(c, { 'conteudo.abas.a1.cel.E2': { v: 100000 } }), r = mexer(at, ref, {}).c; assert.notEqual(v(r, id, chave(q.l2, q.c2)), 52950); assert.equal(v(r, id, 'B5'), 52950, 'só a pedida muda');
});
test('uma não passa por cima da outra; mudar de lugar; excluir a primeira deixa a segunda', async () => {
  const { c, id, ref } = await comDuas(), x = mexer(c, id, { col: [{ n: 'Talhão' }] }); assert.match(x.aviso, /passaria por cima/); assert.equal(x.c, c);
  const m = mexer(c, ref, { em: { l: 9, c: 0 } }).c, a = m.abas[id].dins[0].area; assert.deepEqual([a.l1, a.c1], [9, 0]); assert.equal(v(m, id, chave(c.abas[id].dins[0].area.l1, c.abas[id].dins[0].area.c1)), undefined); assert.equal(v(m, id, chave(a.l2, a.c2)), 52950);
  const s = fazer(c, V.recolher(c, { [`conteudo.abas.${id}.din`]: undefined })); assert.deepEqual(V.refsDaAba(s.abas[id], id), [ref]); assert.equal(V.refAtiva(s.abas[id], id, 0, 0), ref);
  assert.deepEqual(V.recolher(c, { [`conteudo.abas.${ref}.din`]: undefined }), { [`conteudo.abas.${id}.dins`]: undefined }); assert.equal(V.expandir(s).abas[ref].din.k, undefined);
  const dup = O.duplicarAba(c, id), y = fazer(c, dup.mud).abas[dup.id]; assert.equal(y.dins.length, 1);
});
test('botões de filtro da segunda tabela dinâmica mexem só nela', async () => {
  const { c, id, ref } = await comDuas(), n = mexer(c, ref, {}, S.novasSegsDin(c, ref, ref, [{ n: 'Produto' }], new Motor(c))).c, s = n.abas[id].seg[0]; assert.equal(s.din, ref);
  const e = S.estadoDaSeg(n, new Motor(n), s); assert.equal(e.itens.length, 3); const f = mexer(n, ref, S.dinComFora(n, e, S.foraAoTocar(e, e.itens[0].k, false))).c;
  const q = f.abas[id].dins[0].area; assert.equal(v(f, id, chave(q.l2, q.c2)), soma(registros(f), (x) => x[1] === 'Acerola')); assert.equal(v(f, id, 'B5'), 52950);
});
test('linha do tempo: períodos, textos, filtro por dia inteiro e as linhas de um número', async () => {
  const d = (a, m, x) => serialDe(a, m, x); for (const p of ['ano', 'tri', 'mes', 'dia']) { const i = L.numDoPeriodo(d(2026, 11, 17), p); assert.ok(L.inicioDe(i, p) <= d(2026, 11, 17) && L.fimDe(i, p) >= d(2026, 11, 17)); assert.equal(L.numDoPeriodo(L.fimDe(i, p) + 1, p), i + 1); }
  assert.deepEqual([L.textoDoPeriodo(null), L.textoDoPeriodo(d(2026, 1, 1), d(2026, 12, 31)), L.textoDoPeriodo(d(2026, 10, 1), d(2026, 12, 31)), L.textoDoPeriodo(d(2026, 1, 1), d(2026, 2, 28)), L.textoDoPeriodo(d(2025, 12, 1), d(2026, 1, 31)), L.textoDoPeriodo(d(2026, 1, 5), d(2026, 1, 9))], ['Todos os períodos', '2026', 'T4 2026', 'jan a fev 2026', 'dez 2025 a jan 2026', '05/01/2026 a 09/01/2026']);
  const { c, id } = await comUma({ lin: [{ n: 'Produto' }], val: [{ n: P, fn: 'soma' }] }), rs = registros(c), m = new Motor(c); assert.deepEqual(L.camposDeData(c, m, id), ['Data']);
  const seg = L.novasLinhasDoTempo(c, id, id, ['Data'], { usados: new Set(), nomeLivre: S.nomeLivre, motor: m }); assert.equal(seg[0].tempo, 'mes'); let n = mexer(c, id, {}, { [`conteudo.abas.${id}.seg`]: seg }).c;
  const e = S.estadoDaSeg(n, new Motor(n), n.abas[id].seg[0]); assert.equal(e.filtrada, false); assert.equal(e.min, Math.min(...rs.map((x) => Math.floor(x[0]))));
  n = mexer(n, id, L.dinComPeriodo(n, id, 'Data', d(2026, 11, 1), d(2026, 11, 30))).c; const nov = soma(rs, (x) => dataDe(x[0]).mes === 11); assert.equal(v(n, id, 'B5'), nov); assert.equal(S.estadoDaSeg(n, new Motor(n), n.abas[id].seg[0]).filtrada, true);
  const r = T.calcularDinamica(n, new Motor(n), n.abas[id].din), ls = T.linhasDoNumero(new Motor(n), r, r.area.l2, r.area.c2); assert.equal(ls.length, rs.filter((x) => dataDe(x[0]).mes === 11).length);
  const ap = S.apagarSeg(n, new Motor(n), id, 'Data'); assert.equal(ap.din.per.length, 0); assert.equal(v(mexer(n, id, ap.din, ap.mud).c, id, 'B5'), 52950, 'excluir a caixa tira o filtro');
});
const partes = async (b) => { const z = lerZip(b), o = {}; for (const n of z.nomes) if (/\.(xml|rels)$/.test(n)) o[n] = await z.texto(n); return o; };
test('ida e volta com o Excel: conta, duas na mesma aba e linha do tempo voltam no painel', async () => {
  let { c, id, ref } = await comDuas(); const m = new Motor(c);
  c = mexer(c, id, { calc: [{ n: 'Meta', f: "'Peso (kg)'*1,1" }], val: [{ n: P, fn: 'soma' }, { n: 'Meta', fn: 'soma', nf: '#,##0.00' }].slice(1) }).c;
  c = mexer(c, ref, {}, { [`conteudo.abas.${id}.seg`]: L.novasLinhasDoTempo(c, id, ref, ['Data'], { usados: new Set(), nomeLivre: S.nomeLivre, motor: m, passo: 'tri' }) }).c;
  c = mexer(c, ref, L.dinComPeriodo(c, ref, 'Data', serialDe(2026, 11, 1), serialDe(2026, 12, 31))).c;
  const g = await gravarXlsx(c, new Motor(c), 'x', null), bytes = g.bytes || g, x = await partes(bytes), n = Object.keys(x);
  assert.equal(n.filter((q) => /pivotTables\/pivotTable\d+\.xml$/.test(q)).length, 2); assert.equal(n.filter((q) => /timelineCaches\//.test(q)).length, 1);
  const cache = n.map((q) => x[q]).find((t) => /<pivotCacheDefinition/.test(t) && /formula=/.test(t)); assert.match(cache, /<cacheField name="Meta" numFmtId="0" formula="'Peso \(kg\)' \*1.1" databaseField="0"\/>/);
  const pt = n.map((q) => x[q]).filter((t) => /<pivotTableDefinition/.test(t)); assert.ok(pt.some((t) => /type="dateBetween"/.test(t) && /<filters count="1">/.test(t))); assert.equal(new Set(pt.map((t) => /name="([^"]*)"/.exec(t)[1])).size, 2);
  const tc = x[n.find((q) => /timelineCaches\//.test(q))]; assert.match(tc, /selection startDate="2026-11-01T00:00:00" endDate="2026-12-31T00:00:00"/); assert.match(x['[Content_Types].xml'], /timelineCache\+xml/); assert.match(x['xl/workbook.xml'], /timelineCacheRef r:id/); assert.match(x['xl/workbook.xml'], /<definedName name="LinhadoTempoNativa_Data">#N\/A/);
  const v2 = await lerXlsx(bytes), k = v2.conteudo, a = k.abas[k.ordem.find((q) => k.abas[q].nome === c.abas[id].nome)];
  assert.ok(a.din && a.dins && a.dins.length === 1, JSON.stringify(a.dinNao)); assert.deepEqual(a.din.calc, [{ n: 'Meta', f: "'Peso (kg)' * 1,1" }]); assert.equal(a.din.val[0].n, 'Meta'); assert.deepEqual(a.dins[0].per, [{ n: 'Data', de: serialDe(2026, 11, 1), ate: serialDe(2026, 12, 31) }]);
  const t = a.seg.find((q) => q.tempo); assert.deepEqual([t.tempo, t.din, t.cn], ['tri', a.id + '~d2', 'Data']);
  /* sem mexer, volta igual; mexendo só na primeira, a segunda continua a do arquivo */
  const b2 = await partes(((await gravarXlsx(k, new Motor(k), 'x', bytes)).bytes)), tab = (q) => Object.keys(q).filter((z) => /pivotTables\/pivotTable\d+\.xml$/.test(z)).length; assert.equal(tab(b2), 2); assert.equal(Object.keys(b2).filter((z) => /timelines\//.test(z) && !/_rels/.test(z)).length, 1);
  const mx = mexer(k, a.id, { lin: [{ n: 'Responsável' }] }).c, b3 = await gravarXlsx(mx, new Motor(mx), 'x', bytes), q3 = await partes(b3.bytes); assert.equal(tab(q3), 2); assert.equal(Object.keys(q3).filter((z) => /timelines\//.test(z) && !/_rels/.test(z)).length, 1);
  const k3 = (await lerXlsx(b3.bytes)).conteudo, a3 = k3.abas[a.id]; assert.ok(a3.din && a3.dins && a3.seg.some((q) => q.tempo)); assert.deepEqual([a3.din, ...a3.dins].map((d) => d.lin[0].n).sort(), ['Responsável', 'Talhão']);
  /* mexendo na segunda (com a linha do tempo), ela vai como a daqui, uma vez só */
  const my = mexer(k, a.id + '~d2', { col: [] }).c, q4 = await partes((await gravarXlsx(my, new Motor(my), 'x', bytes)).bytes); assert.equal(tab(q4), 2); assert.equal(Object.keys(q4).filter((z) => /timelineCaches\//.test(z) && !/_rels/.test(z)).length, 1);
});
