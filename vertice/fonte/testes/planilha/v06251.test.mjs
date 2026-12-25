/* v0.6.251: colar, ordenar e deslocar células em pedaços dão o mesmo resultado de fazer de uma vez, e o motor preparado aos poucos dá os
   mesmos valores de um motor novo. Planilhas sorteadas (sempre as mesmas), com dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Lote, passosColar, copiar } from '../../src/planilha/operacoes.js';
import { passosClassificar, passosCicloDeOrdem } from '../../src/planilha/dados.js';
import { passosDeslocarCelulas, deslocarCelulas } from '../../src/planilha/deslocarCelulas.js';
import { passosColarDeFora, avisosDaColagem } from '../../src/planilha/colarDeFora.js';
import { comMudancas } from '../../src/planilha/estruturaUi.js';
import { prepararTroca, serve } from '../../src/planilha/motorEstado.js';
import { indiceDe } from '../../src/planilha/indice.js';
import { chavesDe } from '../../src/nucleo/diario.js';
import { algumaRef, descerNoTexto } from '../../src/planilha/molde.js';
import { Motor } from '../../src/planilha/motor.js';
import { tudo } from '../../src/nucleo/tarefa.js';
import { chave } from '../../src/planilha/ref.js';

const sorteio = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const L = 60;
function livro(r, { circular = false, derrama = false } = {}) {
  const a = {}, b = {}, n = (x) => Math.floor(r() * x);
  a.A1 = { v: 'Talhão' }; a.B1 = { v: 'Caixas' }; a.C1 = { v: 'Peso' }; a.D1 = { v: 'Dobro' }; a.E1 = { v: 'Acumulado' }; a.F1 = { v: 'Busca' };
  for (let l = 2; l <= L; l++) {
    a['A' + l] = { v: 'T-' + n(9), ...(r() < 0.2 ? { s: 1 } : {}) }; if (r() < 0.9) a['B' + l] = { v: n(200) }; a['C' + l] = r() < 0.8 ? { v: n(90) / 10 } : { f: `B${l}/10` };
    a['D' + l] = { f: `B${l}*2+C${l}` }; a['E' + l] = { f: `SUM(B$2:B${l})` }; a['F' + l] = { f: `SUMIFS($B$2:$B$${L},$A$2:$A$${L},A${l})` };
  }
  a.H1 = { f: `SUM(B2:B${L})` }; a.H2 = { f: `VLOOKUP("T-3",A2:D${L},4,0)` }; a.H3 = { f: `INDEX(B2:B${L},5)` }; a.H4 = { f: 'Resumo!A1+1' }; a.H5 = { f: `COUNTIF(A:A,"T-1")` };
  if (derrama) { a.J1 = { f: 'B2:B6*2', da: true }; a.K1 = { f: 'SUM(J1:J5)' }; a.L1 = { f: 'J3+1' }; }
  if (circular) { a.M1 = { f: 'M2+B2' }; a.M2 = { f: 'M1+1' }; }
  b.A1 = { f: `SUM(Dados!D2:D${L})` }; b.A2 = { f: 'Dados!B7' }; b.A3 = { f: "SUMPRODUCT((Dados!A2:A20=\"T-2\")*Dados!B2:B20)" }; b.A4 = { v: 5 };
  return { v: 1, ordem: ['a', 'b'], nomes: {}, seq: 9, estilos: [{}, { b: 1 }], abas: { a: { id: 'a', nome: 'Dados', cel: a }, b: { id: 'b', nome: 'Resumo', cel: b } } };
}
const celulas = (c) => Object.fromEntries(c.ordem.map((id) => [id, Object.fromEntries(Object.entries(c.abas[id].cel).sort(([x], [y]) => (x < y ? -1 : 1)))]));
const valores = (m, c) => { const o = {}; for (const id of c.ordem) for (let l = 0; l < L + 25; l++) for (let k = 0; k < 16; k++) { const v = m.valor(id, l, k); if (v != null && v !== '') o[id + chave(l, k)] = v && v.cod ? v.cod : v; } return o; };
function confere(c, m, r, qual) {
  const { mud, trocadas } = r.lote ? tudo(r.lote.passosMudancas()) : r, novo = comMudancas(c, mud);
  if (r.lote) assert.deepEqual(celulas(novo), celulas(comMudancas(structuredClone(c), r.lote.mudancas())), qual + ': as células');
  const antes = valores(m, c), est = tudo(prepararTroca(m, novo, trocadas)); assert.deepEqual(valores(m, c), antes, qual + ': o motor da tela não muda'); assert.equal(serve(est, novo), true, qual);
  m.pronto = est; m.atualizar(novo); const zero = new Motor(novo); assert.deepEqual(valores(m, novo), valores(zero, novo), qual + ': os valores'); assert.deepEqual([...m.circ].sort(), [...zero.circ].sort());
  for (const id of novo.ordem) { const cel = novo.abas[id].cel, limpo = indiceDe({ ...cel }), i = indiceDe(cel), o = (q) => [...q].sort((x, y) => x[0] - y[0]); assert.deepEqual(o(i.porCol), o(limpo.porCol)); assert.deepEqual(o(i.porLin), o(limpo.porLin)); assert.deepEqual([...chavesDe(cel)].sort(), Object.keys(cel).sort()); }
  /* depois da troca, uma mudança comum continua certa; e o desfazer volta na hora */
  m.atualizar(c); assert.deepEqual(valores(m, c), antes, qual + ': desfazer'); m.atualizar(novo);
  const x = comMudancas(novo, { 'conteudo.abas.a.cel': { ...novo.abas.a.cel, B9: { v: 777 } } }); m.atualizar(x); assert.deepEqual(valores(m, x), valores(new Motor(x), x), qual + ': mudar depois'); return novo;
}
test('v0.6.251: ordenar, colar, mover e deslocar aos poucos dão os mesmos valores de calcular tudo', () => {
  for (let s = 1; s <= 24; s++) {
    const r = sorteio(s), op = { circular: s % 6 === 0, derrama: s % 3 === 0 }, novo = () => { const c = livro(r, op); return [c, new Motor(c)]; }, n = (x) => Math.floor(r() * x);
    { const [c, m] = novo(); confere(c, m, tudo(passosClassificar(c, 'a', { l1: 0, c1: 0, l2: L - 1, c2: 5 }, [{ col: n(5), desc: r() < 0.5 }, { col: 1 }], { cabecalho: true, valorDe: (l, k) => m.valor('a', l, k) })), 'ordenar ' + s); }
    for (const modo of ['tudo', 'valores', 'formulas', 'transpor', 'formatos', 'vinculo']) { const [c, m] = novo(), clip = copiar(c, 'a', { l1: 1 + n(5), c1: 0, l2: 8 + n(12), c2: 5 }, m), para = r() < 0.3 ? 'b' : 'a'; confere(c, m, tudo(passosColar(c, para, 2 + n(40), n(3), clip, { modo })), `colar ${modo} ${s}`); }
    { const [c, m] = novo(), clip = copiar(c, 'a', { l1: 3, c1: 0, l2: 12, c2: 5 }, m); confere(c, m, tudo(passosColar(c, r() < 0.4 ? 'b' : 'a', 20 + n(45), n(4), clip, { modo: 'tudo', recortar: true })), 'mover ' + s); }
    for (const como of ['direita', 'baixo', 'esquerda', 'cima']) { const [c, m] = novo(), l1 = 1 + n(30), c1 = n(5), q = tudo(passosDeslocarCelulas(c, 'a', { l1, c1, l2: l1 + n(6), c2: c1 + n(2) }, como)); assert.equal(q.erro, undefined); confere(c, m, q, `${como} ${s}`); }
  }
});
test('v0.6.251: a fórmula que não cita o que andou fica como está, e a que cita acompanha', () => {
  const c = livro(sorteio(3)), r = deslocarCelulas(c, 'a', { l1: 4, c1: 1, l2: 5, c2: 1 }, 'cima'), cel = r.mud['conteudo.abas.a.cel']; assert.equal(cel.D3, c.abas.a.cel.D3); assert.equal(cel.D5.f, '#REF!*2+C5'); assert.equal(cel.D10.f, 'B8*2+C10'); assert.equal(cel.H1.f, `SUM(B2:B${L - 2})`); assert.equal(r.mud['conteudo.abas.b.cel'].A2.f, 'Dados!B5'); assert.equal(r.trocadas.a.includes('A9'), false);
  const t = (l1, l2, c1, c2) => c1 <= 1 && c2 >= 1 && l2 >= 4; assert.equal(algumaRef('B3+C9', 'dados', true, t), false); assert.equal(algumaRef('B5', 'dados', true, t), true); assert.equal(algumaRef('B5', 'dados', false, t), false); assert.equal(algumaRef("'Dados'!A1:C9", 'dados', false, t), true); assert.equal(algumaRef('SUM(Tabela[x])', 'dados', true, t), null); assert.equal(descerNoTexto('A$1+B2&"A1"', 3), 'A$1+B5&"A1"');
});
test('v0.6.251: a ordem em pedaços é a mesma do sort, e o ciclo do filtro volta ao padrão', () => {
  const cel = { A1: { v: 'N' } }, r = sorteio(9); for (let l = 2; l <= 5200; l++) cel['A' + l] = { v: Math.floor(r() * 300) }; const c = { v: 1, ordem: ['a'], nomes: {}, estilos: [{}], abas: { a: { id: 'a', nome: 'P', cel, fil: { fx: 'A1:A5200' } } } }, m = new Motor(c), valorDe = (l, k) => m.valor('a', l, k);
  const q = tudo(passosClassificar(c, 'a', { l1: 0, c1: 0, l2: 5199, c2: 0 }, [{ col: 0 }], { valorDe })), certo = Array.from({ length: 5199 }, (_, i) => i + 1).sort((x, y) => cel['A' + (x + 1)].v - cel['A' + (y + 1)].v || x - y); assert.deepEqual(q.perm.map((p) => p[1]), certo);
  let d = c; for (const dir of ['asc', 'desc', null]) { const mm = new Motor(d), z = tudo(passosCicloDeOrdem(d, 'a', 0, { valorDe: (l, k) => mm.valor('a', l, k) })); assert.equal(z.dir, dir); d = comMudancas(d, tudo(z.lote.passosMudancas()).mud); } assert.deepEqual(celulas(d), celulas(c));
});
test('v0.6.251: colar de fora aos poucos: números, datas, fórmulas, zero na frente e avisos', () => {
  const c = { v: 1, ordem: ['a'], nomes: {}, estilos: [{}], abas: { a: { id: 'a', nome: 'P', cel: {} } } }, t = (x) => ({ texto: x });
  const r = tudo(passosColarDeFora({ c, abaId: 'a', destino: { l1: 1, c1: 1 }, linhasTx: [[t('1,5'), t('05/1O/2026'), t('0042')], [t('=B2*2'), t('texto'), { texto: '3', formula: '=SUM(B2:B3)' }]], zero: 't', lembrar: true, nfDe: () => null })), k = r.lote.cels.a;
  assert.equal(k.B2.v, 1.5); assert.equal(k.D2.v, '0042'); assert.equal(k.B3.f, 'B2*2'); assert.equal(k.D3.f, 'SUM(B2:B3)'); assert.equal(r.corrigidas, 1); assert.match(avisosDaColagem(r), /^1 data tinha a letra O/); assert.deepEqual(r.lote.outras['conteudo.abas.a.zeros'], { 3: 't' }); assert.deepEqual(r.area, { l1: 1, c1: 1, l2: 2, c2: 3 }); assert.equal(avisosDaColagem({}), '');
});
test('v0.6.251: o lote procura cada estilo uma vez só e devolve o número certo', () => { const c = { estilos: [{}, { b: 1 }], abas: {} }, l = new Lote(c), e = { i: 1 }; assert.equal(l.estilo({ b: 1 }), 1); const s = l.estilo(e); assert.equal(l.estilo(e), s); assert.equal(l.estilo({ i: 1 }), s); assert.equal(l.estilos.length, 3); });
