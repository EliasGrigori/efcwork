/* v0.6.254: remover duplicados reescreve cada conta uma vez só (D-123) e dá o mesmo de excluir as linhas uma por uma; copiar, apagar e
   preencher em pedaços dão o mesmo de fazer de uma vez. Planilhas sorteadas (sempre as mesmas), com dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { removerDuplicados, acharDuplicados } from '../../src/planilha/dados.js';
import { reescrever, ajustarEstrutura, tirarLinhasNaArvore } from '../../src/planilha/formula.js';
import { trocarLinhasNoTexto } from '../../src/planilha/molde.js';
import { limparConteudo, passosLimparConteudo, preencher, preencherSelecao, passosExistentes, existentes } from '../../src/planilha/operacoes.js';
import { passosCopiaCompleta, escreverDepois } from '../../src/planilha/copiarParaFora.js';
import { comMudancas } from '../../src/planilha/estruturaUi.js';
import { prepararTroca } from '../../src/planilha/motorEstado.js';
import { Motor } from '../../src/planilha/motor.js';
import { tudo } from '../../src/nucleo/tarefa.js';

const sorteio = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const livro = (r, L = 50) => { const cel = { A1: { v: 'Talhão' }, B1: { v: 'Caixas' }, C1: { v: 'Conta' }, D1: { v: 'Outra' } }, n = (x) => Math.floor(r() * x); for (let l = 2; l <= L; l++) { cel['A' + l] = { v: 'T-' + n(8) }; cel['B' + l] = { v: n(3) }; const a = 2 + n(L), b = a + n(10); cel['C' + l] = { f: [`B${l}*2`, `SUM(B${a}:B${b})`, `$B$${a}+B${b}`, `SUM(B:B)+Outra!B${a}`, `Dados!B${a}&"B3"`, `SUM(B2:B${l})`][n(6)] }; cel['D' + l] = { f: `C${l}+1` }; } return { v: 1, ordem: ['a', 'b'], nomes: {}, seq: 1, estilos: [{}, { b: 1 }], abas: { a: { id: 'a', nome: 'Dados', cel }, b: { id: 'b', nome: 'Outra', cel: { B3: { v: 4 } } } } }; };

test('v0.6.254 (D-123): remover duplicados dá o mesmo de excluir as linhas uma por uma', () => {
  for (let s = 1; s <= 40; s++) {
    const c = livro(sorteio(s)), m = new Motor(c), valorDe = (l, k) => m.valor('a', l, k), f = { l1: 0, c1: 0, l2: 49, c2: 3 }, op = { cabecalho: true, valorDe }, rep = acharDuplicados(f, [0, 1], op), r = removerDuplicados(c, 'a', f, [0, 1], op); assert.equal(r.removidas, rep.length); assert.ok(rep.length > 5);
    const um = (fx) => [...rep].sort((x, y) => y - x).reduce((g, l) => reescrever(g, (arv) => ajustarEstrutura(arv, { abaAlvo: 'Dados', abaDaFormula: 'Dados', eixo: 'l', i: l, n: -1 })), fx);
    let d = 1; for (let l = 1; l < 50; l++) { if (rep.includes(l)) continue; for (const k of 'ABCD') { const x = c.abas.a.cel[k + (l + 1)], y = r.lote.pegar('a', k + (d + 1)); assert.equal(y.f, x.f == null ? undefined : um(x.f), `${s} ${k}${l + 1} ${x.f}`); if (x.f == null) assert.equal(y.v, x.v); } d++; } for (let l = d; l < 50; l++) assert.equal(r.lote.pegar('a', 'A' + (l + 1)), undefined);
  }
  const antes = (l) => [2, 5].filter((x) => x < l).length, op = { abaAlvo: 'P', abaDaFormula: 'P', antes }, t = (f) => reescrever(f, (a) => tirarLinhasNaArvore(a, op)); assert.equal(t('A3'), '#REF!'); assert.equal(t('SUM(A3:A6)'), 'SUM(A3:A4)'); assert.equal(t('SUM(A3:A3)'), 'SUM(#REF!)'); assert.equal(t('A10+Z!A10'), 'A8+Z!A10'); assert.equal(t('SUM(A:A)'), 'SUM(A:A)');
  assert.equal(trocarLinhasNoTexto('A$10&"A10"+Z!A9', 'p', true, (l) => l - 1), 'A$9&"A10"+Z!A9'); assert.equal(trocarLinhasNoTexto('A3', 'p', true, () => -1), null); assert.equal(trocarLinhasNoTexto('A3', 'p', false, () => -1), 'A3');
});
test('v0.6.254: apagar e preencher em pedaços: as células e o motor ficam certos', () => {
  const val = (m) => { const o = []; for (let l = 0; l < 70; l++) for (let k = 0; k < 6; k++) o.push(String(m.valor('a', l, k))); return o; };
  for (let s = 1; s <= 12; s++) for (const faz of [(c) => limparConteudo(c, 'a', [{ l1: 3, c1: 0, l2: 20, c2: 2 }]), (c) => preencher(c, 'a', { l1: 1, c1: 1, l2: 2, c2: 3 }, { l1: 3, c1: 1, l2: 40, c2: 3 }, 'b'), (c) => preencherSelecao(c, 'a', [{ l1: 5, c1: 4, l2: 60, c2: 5 }], { f: 'B6*2' }, 5, 4)]) {
    const c = livro(sorteio(s)), m = new Motor(c), l = faz(c), { mud, trocadas } = tudo(l.passosMudancas()), novo = comMudancas(c, mud), est = tudo(prepararTroca(m, novo, trocadas)); m.pronto = est; m.atualizar(novo); assert.deepEqual(val(m), val(new Motor(novo)));
  }
  const g = { cel: {} }; for (let i = 1; i <= 7000; i++) g.cel['A' + i] = { v: i }; const f = { l1: 10, c1: 0, l2: 6500, c2: 1 }; assert.deepEqual(tudo(passosExistentes(g, f)), existentes(g, f)); assert.equal(typeof passosLimparConteudo({ estilos: [], abas: { a: g } }, 'a', [f]).next, 'function');
});
test('v0.6.254: copiar: o texto e o HTML saem completos, e sem navegador que espere o texto a cópia fica só aqui', async () => {
  const c = livro(sorteio(2)); c.abas.a.cel.A2 = { v: 'a<b"\n', s: 1 }; const m = new Motor(c), r = tudo(passosCopiaCompleta({ c, abaId: 'a', lim: { l1: 0, c1: 0, l2: 49, c2: 3 }, motor: m, marca: 'zz' }));
  assert.equal(r.tsv.split('\r\n').length, 51); assert.match(r.tsv, /"a<b""\n"\t/); assert.equal((r.html.match(/<tr>/g) || []).length, 50); assert.match(r.html, /^<table data-efc="zz"><tr><td>Talhão<\/td>/); assert.match(r.html, /<td style="font-weight:700">a&lt;b&quot;/); assert.match(r.html, / x:fmla="=[^"]+">/); assert.equal(r.clip.linhas.length, 50); assert.equal(r.clip.marca, 'zz'); assert.equal(r.mud, null);
  assert.equal(await escreverDepois(Promise.resolve(r)), false);
});
