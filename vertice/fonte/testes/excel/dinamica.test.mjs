/* v0.6.227 (0.8.24, PD-05): Tabela dinâmica: datas por mês/trimestre/ano, % do total, ver as linhas e ida e volta com o arquivo do Excel. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, writeFileSync, mkdtempSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerZip, criarZip } from '../../src/planilha/xlsx/zip.js';
import { Motor } from '../../src/planilha/motor.js';
import * as T from '../../src/planilha/dinamica.js';
import * as S from '../../src/planilha/segmentacao.js';
import { novoGrafico } from '../../src/planilha/objetos.js';
import * as O from '../../src/planilha/operacoes.js';
import { bloqueioDaDinamica } from '../../src/planilha/dinamicaGuarda.js';
import { criarDiff, aplicarDiff } from '../../src/nucleo/diff.js';
import { dataDe, serialDe } from '../../src/planilha/valores.js';
import { chave } from '../../src/planilha/ref.js';

const amostra = (n) => new Uint8Array(readFileSync(new URL(`../amostras/${n}`, import.meta.url)));
const fazer = (c, m) => aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, m)).conteudo;
const base = async () => (await lerXlsx(amostra('amostra-dinamica.xlsx'))).conteudo;
const registros = (c) => Array.from({ length: 96 }, (_, i) => [0, 1, 2, 3, 4].map((cc) => c.abas.a1.cel[chave(i + 1, cc)].v));
const P = 'Peso (kg)';
async function montar(campos, c0) {
  const c = c0 || (await base()), o = T.origemDaCelula(c, new Motor(c), 'a1', { l: 3, c: 1 }, { l1: 3, c1: 1, l2: 3, c2: 1 }), k = T.criarDinamica(c, 'a1', o.src, o.fonte.campos);
  const n = fazer(c, k.mud), r = T.calcularDinamica(n, new Motor(n), { ...n.abas[k.id].din, ...campos }); assert.equal(r.erro, undefined, r.erro);
  const f = fazer(n, T.mudancasDaDinamica(n, k.id, r)); return { c: f, id: k.id, r, v: (e) => (f.abas[k.id].cel[e] || {}).v };
}
const soma = (rs, f) => rs.filter(f).reduce((s, x) => s + x[4], 0);
const partes = async (bytes) => { const z = lerZip(bytes), o = {}; for (const n of z.nomes) if (/pivot|workbook\.xml$/.test(n)) o[n] = await z.texto(n); return o; };

test('data por mês, trimestre e ano: cada número igual à soma feita à parte', async () => {
  const rs = registros(await base());
  const m = await montar({ lin: [{ n: 'Data', g: 'mes' }], val: [{ n: P, fn: 'soma' }] });
  assert.deepEqual(['A1', 'A2', 'A3', 'A4'].map(m.v), ['Data (mês)', 'out', 'nov', 'dez']);
  [10, 11, 12].forEach((k, i) => assert.equal(m.v('B' + (i + 2)), soma(rs, (x) => dataDe(x[0]).mes === k)));
  const t = await montar({ lin: [{ n: 'Data', g: 'ano' }, { n: 'Data', g: 'tri' }], val: [{ n: P, fn: 'soma' }] });
  assert.deepEqual([t.v('A2'), t.v('A3'), t.v('B3')], [2026, 'Trim4', 52950]);
});
test('data entra por mês (e ano, com mais de um ano); trocar o agrupamento mantém o lugar', () => {
  const campo = { n: 'D', data: true }; let d = T.arrumarDin({ lin: [{ n: 'A' }] });
  d = T.alternarCampo(d, campo, ['ano', 'mes']); assert.deepEqual(d.lin, [{ n: 'A' }, { n: 'D', g: 'ano' }, { n: 'D', g: 'mes' }]);
  d = T.agruparData(d, 'lin', 1, ['tri']); assert.deepEqual(d.lin, [{ n: 'A' }, { n: 'D', g: 'tri' }]); d = T.agruparData(d, 'lin', 1, ['']); assert.deepEqual(d.lin, [{ n: 'A' }, { n: 'D' }]);
  d = T.agruparData(d, 'lin', 1, ['ano', 'mes']); d = T.moverItem(d, 'lin', 2, 'col', 0, campo); assert.deepEqual([d.lin.length, d.col], [2, [{ n: 'D', g: 'mes' }]]); assert.equal(T.alternarCampo(d, campo).col.length, 0);
});
test('% do total geral, da linha e da coluna; nome repetido ganha 2', async () => {
  const rs = registros(await base()), op = (p) => ({ lin: [{ n: 'Talhão' }], col: [{ n: 'Produto' }], val: [{ n: P, fn: 'soma', p }] }), a = soma(rs, (x) => x[1] === 'Acerola' && x[2] === 'Talhão 1');
  const perto = (x, y) => assert.ok(Math.abs(x - y) < 1e-12, `${x} ${y}`);
  const t = await montar(op('tot')); perto(t.v('B3'), a / 52950); assert.equal(t.v('E7'), 1); assert.equal(t.v('A1'), 'Soma de Peso (kg) (% do total)');
  const l = await montar(op('lin')); perto(l.v('B3'), a / soma(rs, (x) => x[2] === 'Talhão 1')); assert.equal(l.v('E3'), 1);
  const c = await montar(op('col')); perto(c.v('B3'), a / soma(rs, (x) => x[1] === 'Acerola')); assert.equal(c.v('B7'), 1);
  assert.deepEqual(T.nomesDosValores([{ n: 'X', fn: 'soma' }, { n: 'X', fn: 'soma' }]), ['Soma de X', 'Soma de X2']);
});
test('ver as linhas de um número: as mesmas que somam aquele valor, com filtro, grupo e total', async () => {
  const x = await montar({ fil: [{ n: 'Responsável', fora: ['tana'] }], lin: [{ n: 'Talhão' }, { n: 'Data', g: 'mes' }], col: [{ n: 'Produto' }], val: [{ n: P, fn: 'soma' }] }), m = new Motor(x.c), r = T.calcularDinamica(x.c, m, x.c.abas[x.id].din);
  let n = 0; for (const l of r.linhasP.keys()) for (const cc of r.colsP.keys()) { const ls = T.linhasDoNumero(m, r, l, cc), v = x.v(chave(l, cc)); assert.equal(ls.reduce((s, i) => s + x.c.abas.a1.cel[chave(i, 4)].v, 0), v || 0); n++; }
  assert.ok(n > 40); assert.equal(T.linhasDoNumero(m, r, 0, 0), null);
  const ls = T.linhasDoNumero(m, r, r.area.l2, r.area.c2), d = T.criarDetalhe(x.c, m, x.id, r, ls), c = fazer(x.c, d.mud), a = c.abas[d.id];
  assert.equal(a.nome, 'Detalhe 1'); assert.equal(a.cel.A1.v, 'Data'); assert.equal(c.estilos[a.cel.A2.s].nf, 'dd/mm/yyyy'); assert.equal(Object.keys(a.cel).length, (ls.length + 1) * 5);
});

const CASOS = {
  simples: { lin: [{ n: 'Talhão' }], val: [{ n: P, fn: 'soma' }] },
  cruzada: { fil: [{ n: 'Responsável' }], lin: [{ n: 'Talhão' }], col: [{ n: 'Produto' }], val: [{ n: P, fn: 'soma' }] },
  grupos: { lin: [{ n: 'Talhão', ord: 'maior' }, { n: 'Responsável' }], col: [{ n: 'Produto', ord: 'za' }], val: [{ n: P, fn: 'soma' }, { n: P, fn: 'media' }, { n: P, fn: 'soma', p: 'tot' }] },
  fechados: { lin: [{ n: 'Talhão', fech: ['\u0001ttalhão 2'] }, { n: 'Produto' }, { n: 'Responsável' }], val: [{ n: P, fn: 'maior' }] },
  datas: { fil: [{ n: 'Responsável', fora: ['tana'] }], lin: [{ n: 'Data', g: 'ano' }, { n: 'Data', g: 'tri' }, { n: 'Data', g: 'mes' }], col: [{ n: 'Produto' }], val: [{ n: P, fn: 'soma', nf: '"R$" #,##0.00' }] },
  filtros: { fil: [{ n: 'Responsável', fora: ['tana', 'tbruno'] }, { n: 'Data', g: 'tri' }], lin: [{ n: 'Produto', fora: ['tacerola'] }], val: [{ n: P, fn: 'conta' }], op: { gl: false } },
  colunas: { lin: [{ n: 'Talhão' }], col: [{ n: 'Responsável' }, { n: 'Produto' }], val: [{ n: P, fn: 'soma' }, { n: P, fn: 'menor', p: undefined }], op: { gc: false } },
  semSubtotal: { lin: [{ n: 'Talhão' }, { n: 'Produto' }], val: [{ n: P, fn: 'soma', p: 'col' }], op: { sub: false } },
  porDia: { lin: [{ n: 'Data' }], val: [{ n: P, fn: 'soma' }] },
};
const XSD = '/mnt/skills/public/xlsx/scripts/office/schemas/ISO-IEC29500-4_2016/sml.xsd';
for (const [nome, d] of Object.entries(CASOS)) test(`Excel, ida e volta (${nome}): sai como tabela dinâmica de verdade e volta com os mesmos campos e números`, async () => {
  const x = await montar(d), g = await gravarXlsx(x.c, new Motor(x.c)); assert.match(g.avisos.join(' '), /vai como tabela dinâmica do Excel/);
  const q = await partes(g.bytes); assert.ok(q['xl/pivotTables/pivotTable1.xml'] && q['xl/pivotCache/pivotCacheRecords1.xml']); assert.match(q['xl/pivotCache/pivotCacheDefinition1.xml'], /refreshOnLoad="1"/); assert.match(q['xl/pivotCache/pivotCacheDefinition1.xml'], /worksheetSource name="Colheitas"/); assert.match(q['xl/workbook.xml'], /<pivotCaches><pivotCache cacheId="1"/);
  if (existsSync(XSD)) { /* o esquema oficial do formato, quando está à mão */
    const p = mkdtempSync(join(tmpdir(), 'din-')); for (const n of ['xl/pivotTables/pivotTable1.xml', 'xl/pivotCache/pivotCacheDefinition1.xml', 'xl/pivotCache/pivotCacheRecords1.xml']) { const f = join(p, n.split('/').pop()); writeFileSync(f, q[n]); const s = spawnSync('xmllint', ['--noout', '--schema', XSD, f], { encoding: 'utf8' }); if (!s.error) assert.equal(s.status, 0, s.stderr.slice(0, 400)); }
  }
  const { conteudo: v, relatorio } = await lerXlsx(g.bytes), a = v.abas[v.ordem[1]], esp = T.arrumarDin(d); assert.ok(a.din, JSON.stringify(a.dinNao)); assert.equal(a.din.xl.igual, 1);
  const so = (l) => l.map((f) => ({ n: f.n, g: f.g, ord: f.ord, fora: f.fora && [...f.fora].sort(), fech: f.fech })); for (const z of ['fil', 'col', 'lin']) assert.deepEqual(so(a.din[z]), so(esp[z]), z);
  assert.deepEqual(a.din.val.map((f) => [f.n, f.fn, f.p]), esp.val.map((f) => [f.n, f.fn, f.p])); assert.deepEqual(a.din.op, esp.op); assert.match(relatorio.avisos.join(' '), /painel de campos/);
  for (const [k, cel] of Object.entries(x.c.abas[x.id].cel)) if (typeof cel.v === 'number') assert.equal(a.cel[k].v, cel.v, k);
  assert.equal(v.estilos[a.cel[chave(a.din.area.l2, 0)].s].b, d.op && d.op.gl === false ? undefined : true, 'as cores do app voltam');
});
test('sem mexer, a do arquivo original volta igual e as células voltam com o estilo que tinham', async () => {
  const x = await montar(CASOS.cruzada), g = await gravarXlsx(x.c, new Motor(x.c)), v = (await lerXlsx(g.bytes)).conteudo, g2 = await gravarXlsx(v, new Motor(v), { original: g.bytes }), a = await partes(g.bytes), b = await partes(g2.bytes);
  assert.equal(b['xl/pivotTables/pivotTable1.xml'], a['xl/pivotTables/pivotTable1.xml']); assert.equal(Object.keys(b).filter((n) => /pivotTable\d+\.xml$/.test(n)).length, 1); assert.match(g2.avisos.join(' '), /como vieram: 1 tabela dinâmica/);
  const v2 = (await lerXlsx(g2.bytes)).conteudo; assert.deepEqual(v2.abas.a2.din.xl.s, v.abas.a2.din.xl.s);
});
test('mexida no app, a original não volta: vai só a feita aqui; excluída, não vai nenhuma', async () => {
  const x = await montar(CASOS.cruzada), g = await gravarXlsx(x.c, new Motor(x.c)), v = (await lerXlsx(g.bytes)).conteudo, din = { ...v.abas.a2.din, col: [] }; delete din.xl;
  const c = fazer(v, T.mudancasDaDinamica(v, 'a2', T.calcularDinamica(v, new Motor(v), din))); assert.deepEqual(c.abas.a2.dinX, ['xl/pivotTables/pivotTable1.xml']);
  const g2 = await gravarXlsx(c, new Motor(c), { original: g.bytes }), b = await partes(g2.bytes), ts = Object.keys(b).filter((n) => /pivotTable\d+\.xml$/.test(n)); assert.equal(ts.length, 1); assert.doesNotMatch(b[ts[0]], /axisCol/); assert.equal(b['xl/workbook.xml'].match(/<pivotCache /g).length, 1);
  const g3 = await gravarXlsx(fazer(c, { 'conteudo.abas.a2.din': undefined }), new Motor(c), { original: g.bytes }); assert.equal(Object.keys(await partes(g3.bytes)).filter((n) => /pivotTable/.test(n)).length, 0);
});
test('arquivo do LibreOffice abre no painel; com segmentação ligada também (v0.6.228); campo calculado e outras contas ficam guardados, com o motivo', async () => {
  const v = (await lerXlsx(amostra('amostra-dinamica-libreoffice.xlsx'))).conteudo; assert.equal(v.abas.a2.din.lin[0].n, 'Talhão'); assert.equal(v.abas.a2.din.xl.igual, 1);
  const s = (await lerXlsx(amostra('amostra-v0613.xlsx'))).conteudo; assert.equal(s.abas.a2.din.lin[0].n, 'Região'); assert.equal(s.abas.a2.seg[0].din, 'a2'); assert.ok(!Object.values(s.abas).some((a) => a.dinNao));
  const x = await montar(CASOS.cruzada), g = await gravarXlsx(x.c, new Motor(x.c));
  const troca = async (parte, de, para) => { const z = lerZip(g.bytes), l = []; for (const n of z.nomes) { let t = await z.texto(n); if (n.endsWith(parte)) { assert.ok(t.includes(de), de); t = t.replace(de, para); } l.push({ nome: n, dados: t }); } return (await lerXlsx(await criarZip(l))).conteudo.abas.a2; };
  assert.match((await troca('pivotTable1.xml', 'fld="4"', 'fld="4" subtotal="stdDev"')).dinNao[0].m, /conta que o Vértice não tem/);
  assert.match((await troca('Definition1.xml', '<cacheField name="Talhão"', '<cacheField name="Talhão" formula="1"')).dinNao[0].m, /calculado/);
  assert.match((await troca('Definition1.xml', 'type="worksheet"', 'type="external"')).dinNao[0].m, /banco de dados/);
  const t = await troca('pivotTable1.xml', '<item x="0"/><item x="1"/>', '<item x="1"/><item x="0"/>'); assert.ok(t.din, 'ordem à mão ainda abre');
});
test('o que não cabe no Excel vai só com os valores, com o motivo', async () => {
  const motivo = async (d, c0) => { const x = await montar(d, c0), g = await gravarXlsx(x.c, new Motor(x.c)); assert.equal(Object.keys(await partes(g.bytes)).filter((n) => /pivotTable/.test(n)).length, 0); return g.avisos.join(' '); };
  assert.match(await motivo({ val: [{ n: P, fn: 'soma' }] }), /Só com os valores: Dinâmica 1 \(não tem campo em Linhas\)/); assert.match(await motivo({ lin: [{ n: 'Talhão' }] }), /não tem campo em Valores/);
  const c = await base(); assert.match(await motivo({ lin: [{ n: 'Data', g: 'mes' }], val: [{ n: P, fn: 'soma' }] }, fazer(c, { 'conteudo.abas.a1.cel.A5': undefined })), /data vazia/);
});
test('inserir linhas acima do resumo o leva inteiro; no meio, não deixa; cópia da aba fica independente do original', async () => {
  const x = await montar(CASOS.simples), g = await gravarXlsx(x.c, new Motor(x.c)), v = (await lerXlsx(g.bytes)).conteudo;
  let c = fazer(v, O.estrutura(v, 'a2', 'l', 3, 1)); assert.ok(bloqueioDaDinamica(v, O.estrutura(v, 'a2', 'l', 3, 1))); c = v;
  const din = { ...c.abas.a2.din, em: { l: 2, c: 1 } }; delete din.xl; c = fazer(c, T.mudancasDaDinamica(c, 'a2', T.calcularDinamica(c, new Motor(c), din))); assert.equal(c.abas.a2.cel.B3.v, 'Talhão'); assert.equal(c.abas.a2.cel.A1, undefined);
  const m = O.estrutura(c, 'a2', 'l', 0, 2); assert.equal(bloqueioDaDinamica(c, m), null); c = fazer(c, m); assert.deepEqual(c.abas.a2.din.area, { l1: 4, c1: 1, l2: 9, c2: 2 }); assert.equal(T.mudancasDaDinamica(c, 'a2', T.calcularDinamica(c, new Motor(c), c.abas.a2.din)), null);
  const d = O.duplicarAba(v, 'a2'), e = fazer(v, d.mud); assert.equal(e.abas[d.id].din.xl, undefined); assert.ok(e.abas.a2.din.xl); void serialDe;
});
test('devolvida do original: formato de número e estilo próprio (dxf) continuam os mesmos, mesmo com outra numeração no arquivo novo', async () => {
  const z0 = lerZip(amostra('amostra-dinamica-libreoffice.xlsx')), l = []; for (const n of z0.nomes) { let t = await z0.texto(n); if (/pivotTable1\.xml$/.test(n)) t = t.replace('<pivotTableStyleInfo', '<formats count="1"><format dxfId="1"><pivotArea type="all" dataOnly="0" outline="0" fieldPosition="0"/></format></formats><pivotTableStyleInfo'); if (/styles\.xml$/.test(n)) t = t.replace(/<dxfs\b[^>]*?(?:\/>|>[\s\S]*?<\/dxfs>)/, '').replace(/(<\/cellStyles>)/, '$1<dxfs count="2"><dxf><font><i/></font></dxf><dxf><font><b/><color rgb="FF123456"/></font></dxf></dxfs>'); l.push({ nome: n, dados: t }); }
  const orig = await criarZip(l), v = (await lerXlsx(orig)).conteudo, g = await gravarXlsx(v, new Motor(v), { original: orig }), z = lerZip(g.bytes), p = await z.texto('xl/pivotTables/pivotTable1.xml'), e = await z.texto('xl/styles.xml');
  const id = /<dataField [^>]*numFmtId="(\d+)"/.exec(p)[1], cod = new RegExp(`<numFmt numFmtId="${id}" formatCode="([^"]*)"`).exec(e); assert.equal(cod && cod[1], 'General');
  const d = +/<format [^>]*dxfId="(\d+)"/.exec(p)[1], ds = /<dxfs count="(\d+)">([\s\S]*?)<\/dxfs>/.exec(e), it = ds[2].match(/<dxf>[\s\S]*?<\/dxf>/g); assert.equal(+ds[1], it.length); assert.match(it[d], /FF123456/);
});

/* ---------------- v0.6.228 (0.8.25, PD-06) ---------------- */
const botoes = (x, campos) => fazer(x.c, S.novasSegsDin(x.c, x.id, x.id, campos));
const todas = async (bytes) => { const z = lerZip(bytes), o = {}; for (const n of z.nomes) if (/\.(xml|rels)$/.test(n)) o[n] = await z.texto(n); return o; };
const semX = (d) => { const { xl: _x, larg: _l, tit: _t, ...r } = d; return r; };
test('botões de filtro, estilo e gráfico vão para o Excel e voltam: segmentação ligada à tabela dinâmica, com os itens escolhidos', async () => {
  const x = await montar({ lin: [{ n: 'Talhão' }], col: [{ n: 'Produto', fora: ['tacerola'] }], val: [{ n: P, fn: 'soma' }], ocu: [{ n: 'Data', g: 'mes', fora: ['n12'] }], est: { cor: 'verde', tom: 'forte', fx: 1 } });
  let c = botoes(x, [{ n: 'Produto' }, { n: 'Data', g: 'mes' }]); c = fazer(c, { [`conteudo.abas.${x.id}.objs`]: [novoGrafico({ t: 'colunas', titulo: '', dados: { aba: '', fx: 'resumo' }, op: {} }, { l: 20, c: 0 })] });
  const g = await gravarXlsx(c, new Motor(c)), p = await todas(g.bytes), mem = Object.entries(p).filter(([n]) => /slicerCaches\//.test(n)).map(([, t]) => t);
  assert.equal(mem.length, 2); assert.ok(!g.avisos.some((a) => /ficou de fora|Só com os valores/.test(a)), g.avisos.join(' '));
  const cid = /<pivotCache cacheId="(\d+)"/.exec(p['xl/workbook.xml'])[1]; for (const t of mem) { assert.ok(t.includes(`pivotCacheId="${cid}"`)); assert.match(t, /<pivotTable tabId="2" name="Tabela dinâmica2"\/>/); }
  assert.match(p['xl/pivotTables/pivotTable1.xml'], /name="Tabela dinâmica2"/); assert.match(p['xl/pivotTables/pivotTable1.xml'], /<pivotTableStyleInfo name="PivotStyleMedium\d+"[^>]*showRowStripes="1"/); assert.match(p['xl/pivotCache/pivotCacheDefinition1.xml'], new RegExp(`x14:pivotCacheDefinition pivotCacheId="${cid}"`));
  assert.equal((mem.find((t) => /sourceName="Produto"/.test(t)).match(/ s="1"/g) || []).length, 2); assert.match(p['xl/workbook.xml'], /BBE1A952[^>]*>[\s\S]*slicerCache r:id/); assert.match(p['xl/worksheets/sheet2.xml'], /A8765BA9/);
  assert.match(p['xl/charts/chart1.xml'], /<c:f>'Dinâmica 1'!\$B/);
  const v = (await lerXlsx(g.bytes)).conteudo, a = v.abas.a2; assert.deepEqual([a.din.col, a.din.ocu, a.din.est], [[{ n: 'Produto', fora: ['tacerola'] }], [{ n: 'Data', g: 'mes', fora: ['n12'] }], { cor: 'verde', tom: 'forte', fx: 1 }]);
  assert.deepEqual(a.seg.map((s) => [s.din, s.cn, s.g || '']), [['a2', 'Produto', ''], ['a2', 'Data', 'mes']]); assert.equal(a.din.xl.igual, 1);
  /* sem mexer: volta igual; mexendo num botão: refeita pelo app, sem dizer que se perdeu */
  const g2 = await gravarXlsx(v, new Motor(v), { original: g.bytes }), p2 = await todas(g2.bytes); assert.equal(Object.keys(p2).filter((n) => /slicerCaches\/[^_]/.test(n) && !/rels/.test(n)).length, 2); assert.equal(Object.keys(p2).filter((n) => /pivotTable\d+\.xml$/.test(n)).length, 1);
  const m = new Motor(v), e = S.estadoDaSeg(v, m, a.seg[0]), novo = T.guardarOcultos(v, 'a2', T.arrumarDin(a.din), S.dinComFora(v, e, S.foraAoTocar(e, 'tacerola', false))), r = T.calcularDinamica(v, m, novo); delete r.din.xl;
  const c3 = fazer(v, T.mudancasDaDinamica(v, 'a2', r)); assert.ok(c3.abas.a2.seg.every((s) => s.novo)); const g3 = await gravarXlsx(c3, new Motor(c3), { original: g.bytes }), p3 = await todas(g3.bytes);
  assert.ok(!g3.avisos.some((t) => /ficou de fora|ficaram de fora|Só com os valores/.test(t)), g3.avisos.join(' | ')); assert.equal(Object.keys(p3).filter((n) => /slicerCaches\/[^_]/.test(n) && !/rels/.test(n)).length, 2); assert.equal(Object.keys(p3).filter((n) => /pivotTable\d+\.xml$/.test(n)).length, 1);
  assert.deepEqual(semX((await lerXlsx(g3.bytes)).conteudo.abas.a2.din).col[0].fora.length, 2);
  if (process.env.GUARDAR) { writeFileSync(join(process.env.GUARDAR, 'botoes1.xlsx'), g.bytes); writeFileSync(join(process.env.GUARDAR, 'botoes2.xlsx'), g2.bytes); writeFileSync(join(process.env.GUARDAR, 'botoes3.xlsx'), g3.bytes); }
});
test('botões de tabela e de tabela dinâmica na mesma aba vão em listas separadas, com nomes diferentes', async () => {
  const x = await montar({ lin: [{ n: 'Talhão' }], val: [{ n: P, fn: 'soma' }] }); let c = botoes(x, [{ n: 'Produto' }]); c = fazer(c, S.novasSegs(c, x.id, 'colheitas', ['Produto']));
  const g = await gravarXlsx(c, new Motor(c)), p = await todas(g.bytes), f = p['xl/worksheets/sheet2.xml']; assert.match(f, /A8765BA9/); assert.match(f, /3A4CF648/); assert.match(p['xl/workbook.xml'], /BBE1A952/); assert.match(p['xl/workbook.xml'], /46BE6895/);
  const n = Object.values(p).join('').match(/<slicer name="[^"]+"/g) || Object.values(p).join('').match(/<(?:x14:)?slicer name="[^"]+"/g); assert.equal(new Set(n).size, 2);
  assert.deepEqual((await lerXlsx(g.bytes)).conteudo.abas.a2.seg.map((s) => !!s.din).sort(), [false, true]);
  if (process.env.GUARDAR) writeFileSync(join(process.env.GUARDAR, 'botoes4.xlsx'), g.bytes);
});
test('gráfico ligado cuja tabela dinâmica não abre no painel: aparece pelas células do arquivo, com os números', async () => {
  const v = (await lerXlsx(amostra('amostra-dinamica-guardada.xlsx'))).conteudo, o = v.abas.a2.objs[0]; assert.ok(v.abas.a2.dinNao && !v.abas.a2.din); assert.equal(o.g.t, 'excel');
  assert.match(JSON.stringify(o.g.plano), /"num":\[/); const g = await gravarXlsx(v, new Motor(v), { original: amostra('amostra-dinamica-guardada.xlsx') }), w = (await lerXlsx(g.bytes)).conteudo; assert.equal(w.abas.a2.objs.length, 1); assert.equal(w.abas.a2.objs[0].g.t, 'excel');
  const b = (await lerXlsx(amostra('amostra-dinamica-botoes.xlsx'))).conteudo; assert.equal(b.abas.a2.objs[0].g.dados.fx, 'resumo');
});
