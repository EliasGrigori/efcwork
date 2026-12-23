/* v0.6.234: Tabela dinâmica, parte 3: filtro de rótulo e de valor, 10 maiores, números em faixas, itens agrupados e botões ligados a mais de uma tabela. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { Motor } from '../../src/planilha/motor.js';
import * as T from '../../src/planilha/dinamica.js';
import * as F from '../../src/planilha/dinamicaFiltros.js';
import * as V from '../../src/planilha/dinamicasVarias.js';
import * as L from '../../src/planilha/linhaTempo.js';
import * as S from '../../src/planilha/segmentacao.js';
import { aplicarDin, aplicarDins } from '../../src/planilha/dinamicaAcoes.js';
import { criarDiff, aplicarDiff } from '../../src/nucleo/diff.js';
import { chave } from '../../src/planilha/ref.js';

const fazer = (c, m) => aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, m)).conteudo;
const base = async () => (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-dinamica.xlsx', import.meta.url))))).conteudo;
const P = 'Peso (kg)', registros = (c) => Array.from({ length: 96 }, (_, i) => [0, 1, 2, 3, 4].map((cc) => c.abas.a1.cel[chave(i + 1, cc)].v));
const gravaEm = (c, f) => { let out = null; f({ c, motor: new Motor(c), mudar: (m) => { out = fazer(c, m); return true; }, avisar: (t) => { throw new Error(t); }, perguntar: (x) => x.aoConfirmar(), rotulo: 'x' }); return out || c; };
const mexer = (c, ref, campos, mais) => gravaEm(c, (x) => aplicarDin({ ...x, abaId: ref, novo: { ...V.expandir(c).abas[ref].din, ...campos }, mais }));
const varias = (c, { mud, dins }) => gravaEm(c, (x) => aplicarDins({ ...x, lista: dins, mais: mud }));
async function comUma(campos) {
  const c = await base(), o = T.origemDaCelula(c, new Motor(c), 'a1', { l: 3, c: 1 }, { l1: 3, c1: 1, l2: 3, c2: 1 }), k = T.criarDinamica(c, 'a1', o.src, o.fonte.campos);
  return { c: mexer(fazer(c, k.mud), k.id, campos), id: k.id, o };
}
async function comDuas(a, b) {
  const u = await comUma(a), n = T.criarOutraDinamica(u.c, u.id, u.o.src, u.o.fonte.campos, V.lugarParaMaisUma(u.c.abas[u.id]));
  return { ...u, ref: n.ref, c: mexer(fazer(u.c, n.mud), n.ref, b) };
}
const soma = (rs, f) => rs.filter(f).reduce((s, x) => s + x[4], 0), v = (c, id, e) => (c.abas[id].cel[e] || {}).v;
/** As linhas do resumo ref: [[rótulo, número da última coluna], ...], sem o título. */
const tab = (c, ref) => { const id = V.abaDaRef(ref), q = V.expandir(c).abas[ref].din.area, out = []; for (let l = q.l1 + 1; l <= q.l2; l++) out.push([v(c, id, chave(l, q.c1)), v(c, id, chave(l, q.c2))]); return out; };
const VAL = [{ n: P, fn: 'soma' }], K = P + '|soma';
const partes = async (b) => { const z = lerZip(b), o = {}; for (const n of z.nomes) if (/\.(xml|rels)$/.test(n)) o[n] = await z.texto(n); return o; };
const salvar = async (c, orig = null) => { const g = await gravarXlsx(c, new Motor(c), 'x', orig); return { bytes: g.bytes || g, avisos: g.avisos || [], x: await partes(g.bytes || g) }; };
const lerDe = async (bytes) => { const k = (await lerXlsx(bytes)).conteudo; return { k, a: k.abas[k.ordem.find((q) => k.abas[q].din || k.abas[q].dinNao)] }; };

test('filtro de rótulo: contém, começa, curingas, entre, e os totais contam só o que aparece', async () => {
  const { c, id } = await comUma({ lin: [{ n: 'Produto', filt: { t: 'rot', op: 'contem', a: 'MAMÃO' } }], val: VAL }); assert.deepEqual(tab(c, id), [['Mamão formosa', 19860], ['Mamão papaia', 16495], ['Total geral', 36355]]);
  const com = (op, a, b) => tab(mexer(c, id, { lin: [{ n: 'Produto', filt: { t: 'rot', op, a, ...(b ? { b } : {}) } }] }), id).slice(0, -1).map((x) => x[0]).join();
  assert.equal(com('naoContem', 'mamão'), 'Acerola'); assert.equal(com('comeca', 'ac'), 'Acerola'); assert.equal(com('termina', 'a'), 'Acerola,Mamão formosa,Mamão papaia'); assert.equal(com('igual', 'mam?o*a'), 'Mamão formosa,Mamão papaia'); assert.equal(com('entre', 'B', 'Mamão g'), 'Mamão formosa'); assert.equal(com('fora', 'B', 'Mamão g'), 'Acerola,Mamão papaia'); assert.equal(com('maior', 'Mamão formosa'), 'Mamão papaia');
  assert.match(F.textoDoFiltro({ t: 'rot', op: 'entre', a: 'B', b: 'M' }), / B e M$/); assert.equal(F.textoDoFiltro({ t: 'top', n: 10, m: 'itens' }, 'Soma de Peso'), '10 maiores por Soma de Peso');
  const n = tab(mexer(c, id, { lin: [{ n: P, filt: { t: 'rot', op: 'maiorIg', a: '950' } }], val: [{ n: P, fn: 'conta' }] }), id); assert.ok(n.length > 1 && n.slice(0, -1).every((x) => Number(x[0]) >= 950), 'número compara como número');
});
test('filtro de valor e 10 maiores: por linha dentro do grupo, menores, porcentagem, até somar e empate', async () => {
  const { c, id } = await comUma({ lin: [{ n: 'Talhão', filt: { t: 'val', op: 'maior', a: 11000, v: K } }], val: VAL }); assert.deepEqual(tab(c, id), [['Talhão 1', 11760], ['Talhão 2', 18905], ['Talhão 3', 11410], ['Total geral', 42075]]);
  const com = (f, mais) => tab(mexer(c, id, { lin: [{ n: 'Talhão', filt: { v: K, ...f }, ...mais }] }), id).slice(0, -1).map((x) => x[0].slice(-1)).join('');
  assert.equal(com({ t: 'top', n: 2, m: 'itens' }), '12'); assert.equal(com({ t: 'top', n: 2, m: 'itens' }, { ord: 'maior' }), '21'); assert.equal(com({ t: 'top', n: 1, m: 'itens', b: 1 }), '4'); assert.equal(com({ t: 'top', n: 50, m: 'pct' }), '12'); assert.equal(com({ t: 'top', n: 18000, m: 'soma' }), '2'); assert.equal(com({ t: 'val', op: 'entre', a: 11000, b: 12000 }), '13');
  assert.deepEqual(F.saemPeloValor({ t: 'top', n: 1, m: 'itens' }, [{ p: 'a', n: 5 }, { p: 'b', n: 5 }, { p: 'c', n: 1 }]).map((x) => x.p), ['c'], 'empate no último entra junto');
  const d = mexer(c, id, { lin: [{ n: 'Produto' }, { n: 'Responsável', filt: { t: 'top', n: 1, m: 'itens', v: K } }] }), rs = registros(c), t = tab(d, id); let tot = 0;
  for (const p of ['Acerola', 'Mamão formosa', 'Mamão papaia']) { const m = Math.max(...['Ana', 'Bruno', 'Carla'].map((r) => soma(rs, (x) => x[1] === p && x[3] === r))); tot += m; assert.equal(t.find((x) => x[0] === p)[1], m, 'o melhor de cada produto'); } assert.equal(t.at(-1)[1], tot);
  const r = T.calcularDinamica(d, new Motor(d), d.abas[id].din), ls = T.linhasDoNumero(new Motor(d), r, r.area.l2, r.area.c2); assert.equal(ls.reduce((s, l) => s + rs[l - 1][4], 0), tot, 'as linhas do total são as que aparecem');
  const e = T.mudarItem(T.arrumarDin(c.abas[id].din), 'lin', 0, { fora: ['t:Talhão 1'] }); assert.equal(e.lin[0].filt, undefined, 'escolher itens tira o filtro de valor');
});
test('números em faixas: textos como no Excel, fora das pontas, quebrados e valor sugerido', async () => {
  const d = { de: 100, ate: 1000, por: 300 }; assert.deepEqual([0, 1, 2, -1, 3].map((i) => F.textoDaFaixa(i, d, true)), ['100-399', '400-699', '700-1000', '<100', '>1000'].map((x) => x.replace('1000', (1000).toLocaleString('pt-BR'))));
  assert.equal(F.textoDaFaixa(0, { de: 0, ate: 1, por: 0.5 }, false), '0-0,5'); assert.deepEqual(F.faixaInicial(120, 975), { de: 100, ate: 1000, por: 100 }); assert.equal(F.faixaServe({ de: 0, ate: 1e9, por: 1 }), false);
  assert.deepEqual(['1.500', '2,5', '-3', '1,2,3', 'x', '1.50'].map(F.numeroBr), [1500, 2.5, -3, null, null, null]);
  const { c, id } = await comUma({ lin: [{ n: P }], val: [{ n: P, fn: 'conta' }] }), rs = registros(c), n = mexer(c, id, T.agruparFaixas(T.arrumarDin(c.abas[id].din), P, { de: 200, ate: 900, por: 350 })), t = tab(n, id);
  assert.deepEqual(t.map((x) => x[0]), ['<200', '200-549', '550-900', '>900', 'Total geral']); const q = (f) => rs.filter((x) => f(x[4])).length; assert.deepEqual(t.map((x) => x[1]), [q((x) => x < 200), q((x) => x >= 200 && x < 550), q((x) => x >= 550 && x <= 900), q((x) => x > 900), 96]);
  const o = mexer(n, id, T.agruparFaixas(T.arrumarDin(n.abas[id].din), P, null)); assert.equal(o.abas[id].din.lin[0].g, undefined); assert.equal(tab(o, id).length, tab(c, id).length);
});
test('itens agrupados: o grupo entra antes do campo, soma certa, e desagrupar volta', async () => {
  const { c, id } = await comUma({ lin: [{ n: 'Talhão' }], val: VAL }), it = T.itensDoCampo(c, new Motor(c), T.calcularDinamica(c, new Motor(c), c.abas[id].din).fonte, { n: 'Talhão' }), k = (i) => it[i].k;
  const n = mexer(c, id, T.agruparItens(T.arrumarDin(c.abas[id].din), 'lin', 0, 'Talhão', [{ t: 'Baixada', ks: [k(0), k(1)] }])); assert.deepEqual(n.abas[id].din.lin.map((x) => x.g || ''), ['gi', '']);
  const t = tab(n, id); assert.equal(t.find((x) => x[0] === 'Baixada')[1], 11760 + 18905); assert.equal(t.at(-1)[1], 52950);
  const so = mexer(n, id, { lin: [{ n: 'Talhão', g: 'gi' }] }); assert.deepEqual(tab(so, id).map((x) => x[0]).sort(), ['Baixada', 'Talhão 3', 'Talhão 4', 'Total geral']);
  const o = mexer(n, id, T.agruparItens(T.arrumarDin(n.abas[id].din), 'lin', 0, 'Talhão', [])); assert.deepEqual(o.abas[id].din.lin, [{ n: 'Talhão' }]); assert.deepEqual(tab(o, id), tab(c, id));
  const c2 = fazer(n, { 'conteudo.abas.a1.cel.C1': { v: 'Área' } }), r = T.calcularDinamica(c2, new Motor(c2), c2.abas[id].din); assert.ok(r.din.ag['Área'], 'título trocado na lista: os grupos acompanham');
});
test('botões ligados a duas tabelas: filtram as duas, desligar solta, excluir uma deixa a outra', async () => {
  let { c, id, ref } = await comDuas({ lin: [{ n: 'Talhão' }], val: VAL }, { lin: [{ n: 'Responsável' }], val: VAL }); const rs = registros(c), ac = soma(rs, (x) => x[1] === 'Acerola');
  c = mexer(c, id, {}, S.novasSegsDin(c, id, id, [{ n: 'Produto' }], new Motor(c))); const nome = c.abas[id].seg[0].nome, tot = (k, r) => tab(k, r).at(-1)[1], cx = S.conexoesDoSeg(c, new Motor(c), c.abas[id].seg[0]); assert.deepEqual(cx.map((x) => [x.ref, x.on]), [[id, true], [ref, false]]);
  let e = S.estadoDaSeg(c, new Motor(c), c.abas[id].seg[0]); const f = mexer(c, id, S.dinComFora(c, e, S.foraAoTocar(e, e.itens[0].k, false))); assert.deepEqual([tot(f, id), tot(f, ref)], [ac, 52950]);
  const g = varias(f, S.ligarSeg(f, new Motor(f), id, nome, [id, ref])); assert.deepEqual(g.abas[id].seg[0].tb, [ref]); assert.deepEqual([tot(g, id), tot(g, ref)], [ac, ac], 'quem entra ganha o filtro');
  e = S.estadoDaSeg(g, new Motor(g), g.abas[id].seg[0]); assert.deepEqual(e.refs, [id, ref]); const h = gravaEm(g, (x) => aplicarDins({ ...x, lista: e.refs.map((r) => ({ ref: r, novo: S.dinComFora(g, e, [], r) })) })); assert.deepEqual([tot(h, id), tot(h, ref)], [52950, 52950]);
  const s = varias(g, S.ligarSeg(g, new Motor(g), id, nome, [id])); assert.equal(s.abas[id].seg[0].tb, undefined); assert.deepEqual([tot(s, id), tot(s, ref)], [ac, 52950], 'quem sai fica sem o filtro');
  const x = fazer(g, V.recolher(g, { ...T.semSegsDaDinamica(V.expandir(g), id, true), [`conteudo.abas.${id}.din`]: undefined })); assert.equal(x.abas[id].seg.length, 1); assert.equal(x.abas[id].seg[0].din, ref); assert.equal(x.abas[id].seg[0].tb, undefined);
  const ap = S.apagarSeg(g, new Motor(g), id, nome), z = varias(g, { mud: ap.mud, dins: ap.dins }); assert.deepEqual([tot(z, id), tot(z, ref)], [52950, 52950], 'excluir os botões tira o filtro das duas');
});
test('ida e volta: filtros, faixas e grupos abrem no painel com os mesmos números, e o arquivo diz isso do jeito do Excel', async () => {
  const casos = [{ lin: [{ n: 'Produto', filt: { t: 'rot', op: 'contem', a: 'mamão' } }], val: VAL }, { lin: [{ n: 'Talhão', filt: { t: 'val', op: 'entre', a: 11000, b: 12000, v: K } }], val: VAL }, { lin: [{ n: 'Talhão', filt: { t: 'top', n: 2, m: 'itens', v: K } }], val: VAL }, { lin: [{ n: 'Talhão', filt: { t: 'top', n: 50, m: 'pct', b: 1, v: K } }], val: VAL }];
  const marca = [/type="captionContains"[^>]*stringValue1="mamão"/, /type="valueBetween"/, /type="count"/, /type="percent"/];
  for (const [i, q] of casos.entries()) { const { c, id } = await comUma(q), g = await salvar(c), pt = Object.values(g.x).find((t) => /<pivotTableDefinition/.test(t)); assert.match(pt, marca[i]); const { a, k } = await lerDe(g.bytes); assert.ok(a.din, a.dinNao); assert.deepEqual(a.din.lin[0].filt, q.lin[0].filt); assert.deepEqual(tab(k, a.id), tab(c, id)); const d = mexer(k, a.id, {}); assert.deepEqual(tab(d, a.id), tab(c, id), 'refeita aqui dá o mesmo'); }
  const { c, id } = await comUma({ lin: [{ n: P }], col: [{ n: 'Produto' }], val: [{ n: P, fn: 'conta' }] }), fx = { de: 200, ate: 900, por: 350 }, n = mexer(c, id, T.agruparFaixas(T.arrumarDin(c.abas[id].din), P, fx)), g = await salvar(n), ca = Object.values(g.x).find((t) => /<pivotCacheDefinition/.test(t));
  assert.match(ca, /<rangePr[^>]*startNum="200"[^>]*endNum="900"[^>]*groupInterval="350"/); const { a, k } = await lerDe(g.bytes); assert.ok(a.din, a.dinNao); assert.deepEqual(a.din.fx, { [P]: fx }); assert.equal(a.din.lin[0].g, 'fx'); assert.deepEqual(tab(mexer(k, a.id, {}), a.id), tab(n, id));
  const u = await comUma({ lin: [{ n: 'Talhão' }], val: VAL }), ks = T.itensDoCampo(u.c, new Motor(u.c), T.calcularDinamica(u.c, new Motor(u.c), u.c.abas[u.id].din).fonte, { n: 'Talhão' }).map((x) => x.k), gs = [{ t: 'Baixada', ks: [ks[0], ks[1]] }];
  const m = mexer(u.c, u.id, T.agruparItens(T.arrumarDin(u.c.abas[u.id].din), 'lin', 0, 'Talhão', gs)), g2 = await salvar(m); assert.match(Object.values(g2.x).find((t) => /<pivotCacheDefinition/.test(t)), /<discretePr/); const b = await lerDe(g2.bytes); assert.ok(b.a.din, b.a.dinNao); assert.deepEqual(b.a.din.ag.Talhão.map((x) => [x.t, [...x.ks].sort()]), [['Baixada', gs[0].ks]]); assert.deepEqual(b.a.din.lin.map((x) => x.g || ''), ['gi', '']); assert.deepEqual(tab(mexer(b.k, b.a.id, {}), b.a.id), tab(m, u.id));
});
test('ida e volta: botões e linha do tempo ligados a duas tabelas, com uma memória só', async () => {
  let { c, id, ref } = await comDuas({ lin: [{ n: 'Talhão' }], val: VAL }, { lin: [{ n: 'Responsável' }], val: VAL }); c = mexer(c, id, {}, S.novasSegsDin(c, id, id, [{ n: 'Produto' }], new Motor(c))); const nome = c.abas[id].seg[0].nome; c = varias(c, S.ligarSeg(c, new Motor(c), id, nome, [id, ref]));
  c = mexer(c, id, {}, { [`conteudo.abas.${id}.seg`]: L.novasLinhasDoTempo(c, id, id, ['Data'], { usados: S.nomesDeSeg(c), nomeLivre: S.nomeLivre, motor: new Motor(c), passo: 'mes' }) }); const lt = c.abas[id].seg.find((x) => x.tempo).nome; c = varias(c, S.ligarSeg(c, new Motor(c), id, lt, [id, ref]));
  const e = S.estadoDaSeg(c, new Motor(c), c.abas[id].seg[0]), fora = S.foraAoTocar(e, e.itens[0].k, false); c = gravaEm(c, (x) => aplicarDins({ ...x, lista: e.refs.map((r) => ({ ref: r, novo: S.dinComFora(c, e, fora, r) })) }));
  const g = await salvar(c), n = Object.keys(g.x), cont = (r) => n.filter((q) => r.test(q)).length; assert.deepEqual([cont(/pivotTables\/pivotTable\d+\.xml$/), cont(/pivotCacheDefinition\d+\.xml$/), cont(/slicerCaches\/[^/]+\.xml$/), cont(/timelineCaches\/[^/]+\.xml$/)], [2, 1, 1, 1]); assert.equal(g.avisos.filter((x) => /ligados só|mesmo nome/.test(x)).length, 0);
  for (const r of [/slicerCaches\//, /timelineCaches\//]) assert.equal((g.x[n.find((q) => r.test(q) && !/_rels/.test(q))].match(/<(x15:)?pivotTable /g) || []).length, 2);
  const { a, k } = await lerDe(g.bytes); assert.ok(a.din && a.dins, a.dinNao); assert.deepEqual(a.seg.map((s) => [s.cn, !!s.tempo, [s.din, ...(s.tb || [])].map((q) => V.chaveDaRef(q))]).sort(), [['Data', true, ['', 'd2']], ['Produto', false, ['', 'd2']]]); assert.equal(tab(k, a.id).at(-1)[1], soma(registros(c), (x) => x[1] === 'Acerola')); assert.equal(tab(k, a.id + '~d2').at(-1)[1], tab(k, a.id).at(-1)[1]);
  const b2 = (await salvar(k, g.bytes)).x; assert.equal(Object.keys(b2).filter((q) => /slicerCaches\//.test(q)).length, 1, 'sem mexer volta igual');
  /* faixas diferentes do mesmo campo nas duas: o Excel não aceita a memória única; a ligação vai só com a primeira, com aviso */
  const fx = (k, r, por) => mexer(k, r, T.agruparFaixas({ ...T.arrumarDin(V.expandir(k).abas[r].din), lin: [{ n: P }] }, P, { de: 0, ate: 1000, por })), mx = fx(fx(c, id, 100), ref, 500), g3 = await salvar(mx); assert.match(g3.avisos.map((x) => x.texto || x).join(), /ligados só à primeira/); const w = await lerDe(g3.bytes); assert.ok(w.a.din && w.a.dins, w.a.dinNao); assert.ok(w.a.seg.every((x) => !x.tb));
});
test('openpyxl abre o arquivo com filtros, faixas, grupos e botões ligados', { skip: spawnSync('python3', ['-c', 'import openpyxl']).status !== 0 && 'sem openpyxl' }, async () => {
  let { c, id, ref } = await comDuas({ lin: [{ n: 'Talhão', filt: { t: 'top', n: 2, m: 'itens', v: K } }], val: VAL }, { lin: [{ n: 'Responsável' }], val: VAL }); c = mexer(c, id, {}, S.novasSegsDin(c, id, id, [{ n: 'Produto' }], new Motor(c))); c = varias(c, S.ligarSeg(c, new Motor(c), id, c.abas[id].seg[0].nome, [id, ref]));
  const p = mkdtempSync(join(tmpdir(), 'din3-')), arq = join(p, 'a.xlsx'); writeFileSync(arq, (await salvar(c)).bytes);
  const r = spawnSync('python3', ['-c', 'import openpyxl,sys\nw=openpyxl.load_workbook(sys.argv[1])\nprint(sum(len(s._pivots) for s in w.worksheets))', arq], { encoding: 'utf8' }); assert.equal(r.stdout.trim(), '2', r.stderr); rmSync(p, { recursive: true });
});
test('botões por faixa e por grupo: contam os grupos, filtram e vão e voltam do arquivo', async () => {
  const u = await comUma({ lin: [{ n: 'Talhão' }], val: VAL }), ks = T.itensDoCampo(u.c, new Motor(u.c), T.calcularDinamica(u.c, new Motor(u.c), u.c.abas[u.id].din).fonte, { n: 'Talhão' }).map((x) => x.k);
  let c = mexer(u.c, u.id, T.agruparItens(T.arrumarDin(u.c.abas[u.id].din), 'lin', 0, 'Talhão', [{ t: 'Baixada', ks: ks.slice(0, 2) }])); const cs = S.camposDaDinamica(c, new Motor(c), u.id); assert.ok(cs.some((x) => x.n === 'Talhão' && x.g === 'gi'), JSON.stringify(cs));
  c = mexer(c, u.id, {}, S.novasSegsDin(c, u.id, u.id, [{ n: 'Talhão', g: 'gi' }], new Motor(c))); const e = S.estadoDaSeg(c, new Motor(c), c.abas[u.id].seg[0]); assert.deepEqual(e.itens.map((x) => x.t).sort(), ['Baixada', 'Talhão 3', 'Talhão 4']);
  c = mexer(c, u.id, S.dinComFora(c, e, S.foraAoTocar(e, e.itens.find((x) => x.t === 'Baixada').k, false))); assert.equal(tab(c, u.id).at(-1)[1], 30665);
  const g = await salvar(c), { a, k } = await lerDe(g.bytes); assert.ok(a.din, a.dinNao); assert.equal(a.seg.length, 1); assert.equal(a.seg[0].g, 'gi'); assert.equal(tab(k, a.id).at(-1)[1], 30665); assert.equal(tab(mexer(k, a.id, {}), a.id).at(-1)[1], 30665);
});
