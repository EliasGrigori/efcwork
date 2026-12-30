/* v0.6.292: nomes que só valem numa aba, repetidos. */
import test from 'node:test';
import assert from 'node:assert/strict';
import * as O from '../../src/planilha/operacoes.js';
import { Motor } from '../../src/planilha/motor.js';
import { aplicarDiff, criarDiff } from '../../src/nucleo/diff.js';
import { planilhaVazia } from '../../src/planilha/modelo.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
const ap = (c, m) => aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, m)).conteudo;
const monta = () => { const c = planilhaVazia(), id = c.ordem[0]; c.abas[id].nome = 'Um'; c.abas[id].cel = { A1: { v: 10 }, B1: { f: 'Meta*2' } }; c.abas.b = { ...JSON.parse(JSON.stringify(c.abas[id])), id: 'b', nome: 'Dois', cel: { A1: { v: 50 }, B1: { f: 'Meta*2' } } }; c.abas.d = { ...JSON.parse(JSON.stringify(c.abas.b)), id: 'd', nome: 'Três' }; c.ordem = [id, 'b', 'd']; c.seq = 9;
  c.nomes = { meta: { n: 'Meta', ref: 'Um!$A$1' }, 'meta@b': { n: 'Meta', ref: 'Dois!$A$1', loc: 'b' } }; return [c, id]; };
test('o nome da aba ganha do nome da pasta, na conta e na ida e volta', async () => {
  const [c, id] = monta(), m = new Motor(c); assert.deepEqual([m.valor(id, 0, 1), m.valor('b', 0, 1), m.valor('d', 0, 1)], [20, 100, 20]);
  const v = await lerXlsx((await gravarXlsx(c, m)).bytes), n = v.conteudo, mm = new Motor(n); assert.equal(v.relatorio.fora.length, 0); assert.deepEqual(n.ordem.map((x) => mm.valor(x, 0, 1)), [20, 100, 20]); assert.equal(Object.values(n.nomes).filter((x) => x.loc).length, 1);
});
test('mudar o valor recalcula; renomear, excluir e duplicar respeitam a aba', () => {
  const [c, id] = monta(), m = new Motor(c); const c1 = ap(c, { 'conteudo.abas.b.cel.A1': { v: 7 } }); m.atualizar ? m.atualizar(c1) : 0; assert.equal(new Motor(c1).valor('b', 0, 1), 14);
  const local = c.nomes['meta@b'], r = ap(c, O.renomearNome(c, 'Meta', 'Alvo', O.chaveDoNome(c, local))); assert.deepEqual([r.abas[id].cel.B1.f, r.abas.b.cel.B1.f, r.nomes['alvo@b'].loc], ['Meta*2', 'Alvo*2', 'b']);
  const g = ap(monta()[0], O.renomearNome(monta()[0], 'Meta', 'Geral')); assert.deepEqual(['b', 'd'].map((x) => g.abas[x].cel.B1.f), ['Meta*2', 'Geral*2']);
  const c2 = monta()[0], e = ap(c2, O.excluirNome(c2, 'Meta', 'meta@b')); assert.equal(new Motor(e).valor('b', 0, 1), 20);
  const c3 = monta()[0], q = O.duplicarAba(c3, 'b'), k = ap(c3, q.mud); assert.equal(k.nomes['meta@' + q.id].ref, "'Dois (2)'!$A$1"); assert.equal(new Motor(ap(k, { [`conteudo.abas.${q.id}.cel.A1`]: { v: 1 } })).valor(q.id, 0, 1), 2);
  const c4 = monta()[0], x = ap(c4, O.excluirAba(c4, 'b')); assert.deepEqual(Object.keys(x.nomes), ['meta']);
});
test('nome com ponto', () => { const c = planilhaVazia(), id = c.ordem[0]; const d = ap(c, { ...O.definirNome(c, 'Meta.Cloro', '5'), [`conteudo.abas.${id}.cel.A1`]: { f: 'Meta.Cloro+1' } }); assert.equal(new Motor(d).valor(id, 0, 0), 6); });
import * as F from '../../src/planilha/filtroCriterios.js';
test('filtro por data do Excel: ano, mês, dia e hora; duas condições; trimestre e mês do ano', () => {
  const cr = F.colunaDoXlsx('<filters blank="1"><filter val="sem data"/><dateGroupItem year="2026" month="3" dateTimeGrouping="month"/><dateGroupItem year="2025" dateTimeGrouping="year"/></filters>');
  assert.deepEqual(cr, { v: ['sem data', ''], dg: ['2026-03', '2025'] }); const s = (a, m, d) => F.serial(new Date(a, m - 1, d));
  assert.deepEqual([[2026, 3, 9], [2026, 4, 1], [2025, 12, 31]].map((x) => F.passaCriterio(cr, s(...x), 'x')), [true, false, true]); assert.equal(F.passaCriterio(cr, null, ''), true);
  assert.equal(F.gruposParaXlsx(['2026-03', '2025', '2026-01-05']), '<dateGroupItem year="2026" month="3" dateTimeGrouping="month"/><dateGroupItem year="2025" dateTimeGrouping="year"/><dateGroupItem year="2026" month="1" day="5" dateTimeGrouping="day"/>');
  assert.deepEqual(F.gruposDe(['2025-01-01', '2025-02-01', '2026-01-02'], ['2025-01-01', '2025-02-01', '2026-01-02', '2026-01-03', '2026-02-01']), ['2025', '2026-01-02']);
  const x = '<customFilters and="1"><customFilter operator="greaterThan" val="5"/><customFilter operator="notEqual" val="8"/></customFilters>', d = F.colunaDoXlsx(x); assert.deepEqual([4, 6, 8].map((n) => F.passaCriterio(d, n, String(n))), [false, true, false]); assert.equal(F.criterioParaXlsx(d), `<filterColumn>${x}</filterColumn>`); assert.equal(F.textoDoCriterio(d), 'É maior que 5 e é diferente de 8');
  assert.deepEqual([s(2020, 5, 2), s(2020, 7, 2)].map((n) => F.passaCriterio({ k: 'data', op: 'Q2' }, n, '')), [true, false]); assert.equal(F.criterioParaXlsx({ k: 'data', op: 'M5' }), '<filterColumn><dynamicFilter type="M5"/></filterColumn>');
});
test('filtro por data e por cor na ida e volta do .xlsx', async () => {
  const c = planilhaVazia(), id = c.ordem[0], a = c.abas[id]; c.estilos = [{}, { fundo: '#FFEB9C' }, { cor: '#C00000' }]; a.cel = { A1: { v: 'Data' }, B1: { v: 'Nível' }, C1: { v: 'Obs' }, A2: { v: 46000 }, B2: { v: 1, s: 1 }, C2: { v: 'x', s: 2 }, A3: { v: 46400 }, B3: { v: 2 }, C3: { v: 'y' } };
  a.fil = { fx: 'A1:C3', cr: { 0: { v: [], dg: ['2025-12'] }, 1: { k: 'cor', fundo: '#FFEB9C' }, 2: { k: 'cor', cor: '#C00000' } } };
  const v = await lerXlsx((await gravarXlsx(c, new Motor(c))).bytes); assert.deepEqual(JSON.parse(JSON.stringify(v.conteudo.abas[v.conteudo.ordem[0]].fil.cr).toUpperCase().replace(/"(DG|V|K|COR|FUNDO)"/g, (x) => x.toLowerCase())), { 0: { v: [], dg: ['2025-12'] }, 1: { k: 'cor', fundo: '#FFEB9C' }, 2: { k: 'cor', cor: '#C00000' } }); assert.equal(v.relatorio.fora.length, 0);
});
import { gerarImpressao } from '../../src/planilha/imprimirLivro.js';
import { normalizarImp, cabCompleto, cabParaExcel } from '../../src/planilha/impressao.js';
import * as K from '../../src/planilha/cabecalhoPagina.js';
import { quebrasDaAba } from '../../src/planilha/quebrasVista.js';
import { linkDeArquivo } from '../../src/planilha/inserir.js';
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
test('área de impressão com partes, cabeçalho com letra, figura e primeira página diferente: papel e ida e volta', async () => {
  const c = planilhaVazia(), id = c.ordem[0], a = c.abas[id]; a.nome = 'Um'; for (let l = 1; l <= 70; l++) a.cel['A' + l] = { v: l }; a.cel.D1 = { v: 'fora' }; a.cel.F1 = { v: 'segunda' };
  let cab = cabCompleto('&L&"-,Bold"&14&KC00000Relatório &P&R&G'); assert.deepEqual([cab.e, cab.d], ['Relatório &[Página]', '&[Imagem]']); cab = { ...cab, img: { d: { src: PNG, w: 40, h: 20 } } };
  a.imp = normalizarImp({ area: 'A1:B70;F1:G3', cab, cab1: { e: 'Capa', c: '', d: '' }, rod1: { e: '', c: '', d: '' }, num1: 5 });
  const g = gerarImpressao(c, new Motor(c), { imp: a.imp, alvo: 'aba', abaId: id }), ts = g.paginas.map((p) => p.ops.filter((o) => o.k === 'text').map((o) => o.t)); assert.equal(g.paginas.length, 3); assert.ok(ts[0].includes('Capa') && ts[1].includes('Relatório 6') && ts[2].includes('segunda') && ts[2].includes('Relatório 7')); assert.ok(!ts.flat().includes('fora'));
  const r = g.paginas[1].ops.find((o) => o.t === 'Relatório 6'); assert.deepEqual([r.bold, r.size, r.cor], [true, 14, '#c00000']); assert.equal(g.paginas[1].ops.filter((o) => o.k === 'img').length, 1); assert.equal(g.paginas[0].ops.filter((o) => o.k === 'img').length, 0);
  assert.equal(quebrasDaAba(c, new Motor(c), id).partes.length, 2);
  const v = await lerXlsx((await gravarXlsx(c, new Motor(c))).bytes); assert.deepEqual(v.conteudo.abas[v.conteudo.ordem[0]].imp, a.imp); assert.equal(v.relatorio.fora.length, 0);
});
test('mudar o texto e a letra do cabeçalho guarda os códigos do Excel', () => {
  let q = { e: '', c: '', d: '' }; q = K.comTextoDoLado(q, 'c', '12 meses & cia'); assert.equal(cabParaExcel(q), '&C12 meses && cia'); q = K.comLetraDoLado(q, 'c', { b: true, tam: 12 }); assert.equal(cabParaExcel(q), '&C&12&"-,Bold"12 meses && cia'); q = K.comTextoDoLado(q, 'c', 'Outro'); assert.equal(cabParaExcel(q), '&C&12&"-,Bold"Outro'); q = K.comLetraDoLado(q, 'c', { b: false, tam: 0 }); assert.deepEqual(q, { e: '', c: 'Outro', d: '' });
  q = K.comImagemDoLado(q, 'e', { src: PNG, w: 10, h: 10 }); assert.equal(q.e, '&[Imagem]'); q = K.comImagemDoLado(q, 'e', null); assert.deepEqual(q, { e: '', c: 'Outro', d: '' });
});
test('duas abas: a numeração das páginas segue; inserir e excluir linhas leva a área, as quebras e os títulos', () => {
  const [c, id] = monta(), g = gerarImpressao(c, new Motor(c), { imp: normalizarImp({}), alvo: 'todas', abaId: id }); assert.deepEqual(g.paginas.map((p) => p.ops.filter((o) => o.k === 'text').pop().t), ['Página 1 de 3', 'Página 2 de 3', 'Página 3 de 3']);
  const imp = normalizarImp({ area: 'A2:B9;D20:E30', qL: [5, 12], titLin: '1:2' }); assert.deepEqual((({ area, qL, titLin }) => ({ area, qL, titLin }))(O.moverImp(imp, 'l', 4, 3)), { area: 'A2:B12;D23:E33', qL: [8, 15], titLin: '1:2' });
  assert.deepEqual((({ area, qL, titLin }) => ({ area, qL, titLin }))(O.moverImp(imp, 'l', 0, -1)), { area: 'A1:B8;D19:E29', qL: [4, 11], titLin: '1:1' }); assert.equal(O.moverImp(imp, 'c', 9, 2), imp);
});
test('links: arquivo, nome e mesma aba voltam', async () => {
  assert.deepEqual(['foo.xlsx', 'file:///C:\\x\\a.xlsx', '..\\b.pdf', '\\\\srv\\p\\a.docx', 'www.site.com/x.pdf', 'https://s.com/a.xlsx', 'exemplo.com.br'].map(linkDeArquivo), [true, true, true, true, false, false, false]);
  const c = planilhaVazia(), id = c.ordem[0]; c.nomes = { meta: { n: 'Meta', ref: `${c.abas[id].nome}!$B$1` } }; c.abas[id].cel = { A1: { v: 'a', lk: { t: 'f', u: '..\\b.xlsx', l: 'Plan1!A1' } }, A2: { v: 'b', lk: { t: 'n', n: 'Meta' } }, A3: { v: 'c', lk: { t: 'u', u: 'https://x.com/#t' } } };
  const v = await lerXlsx((await gravarXlsx(c, new Motor(c))).bytes), x = v.conteudo.abas[v.conteudo.ordem[0]].cel; assert.deepEqual([x.A1.lk, x.A2.lk, x.A3.lk], [c.abas[id].cel.A1.lk, c.abas[id].cel.A2.lk, c.abas[id].cel.A3.lk]); assert.equal(v.relatorio.fora.length, 0);
});
import { iconeCondicional, estiloCondicional } from '../../src/planilha/regras.js';
test('regra sem formato que para, desvio padrão, ícones um a um e plano de fundo: valem e voltam', async () => {
  const c = planilhaVazia(), id = c.ordem[0], a = c.abas[id]; [1, 2, 3, 4, 20].forEach((v, i) => { a.cel['A' + (i + 1)] = { v }; a.cel['B' + (i + 1)] = { v }; a.cel['C' + (i + 1)] = { v }; }); a.fig = { src: PNG, w: 1, h: 1 };
  a.cf = [{ id: 'r1', fx: 'A1:A5', t: 'cellIs', op: 'greaterThan', f1: '10', e: {}, par: 1 }, { id: 'r2', fx: 'A1:A5', t: 'cellIs', op: 'greaterThan', f1: '2', e: { fundo: '#FF0000' } }, { id: 'r3', fx: 'B1:B5', t: 'aboveAverage', dp: 1, e: { b: true } }, { id: 'r4', fx: 'C1:C5', t: 'iconSet', ic: { nome: '3Arrows', pts: [{ t: 'percent', v: 0 }, { t: 'num', v: 3 }, { t: 'num', v: 10 }], cus: ['', 'estrela-1', 'bandeira-g'] }, e: {} }];
  const ve = (cc) => { const m = new Motor(cc), i = cc.ordem[0]; return [estiloCondicional(m, cc, i, 4, 0), !!(estiloCondicional(m, cc, i, 3, 0) || {}).fundo, [0, 1, 2, 3, 4].filter((l) => (estiloCondicional(m, cc, i, l, 1) || {}).b), [0, 2, 4].map((l) => (iconeCondicional(m, cc, i, l, 2) || {}).fig)]; };
  const esperado = [null, true, [4], [undefined, 'estrela-1', 'bandeira-g']]; const um = ve(c); um[0] = um[0] && Object.keys(um[0]).length ? um[0] : null; assert.deepEqual(um, esperado);
  const v = await lerXlsx((await gravarXlsx(c, new Motor(c))).bytes), dois = ve(v.conteudo); dois[0] = dois[0] && Object.keys(dois[0]).length ? dois[0] : null; assert.deepEqual(dois, esperado); assert.equal(v.conteudo.abas[v.conteudo.ordem[0]].fig.src, PNG); assert.equal(v.relatorio.fora.length, 0);
});
