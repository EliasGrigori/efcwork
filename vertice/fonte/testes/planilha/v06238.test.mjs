/* Vértice Docs v0.6.238 (0.8.34) — funções do Excel que faltavam. Os números esperados vêm do LibreOffice 24 (testes/amostras/funcoes-esperado.json,
   gerado por scripts/gerar-esperado-funcoes.py) e dos exemplos da documentação do Excel. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Motor } from '../../src/planilha/motor.js';
import { planilhaVazia } from '../../src/planilha/modelo.js';
import { FUNCOES, acharFuncao, sugerirFuncoes } from '../../src/planilha/nomesFuncoes.js';
import { IMPL } from '../../src/planilha/funcoes.js';
import { GAVETAS, itensDaGaveta } from '../../src/planilha/biblioteca.js';
import { porPrefixos, tirarPrefixos } from '../../src/planilha/xlsx/formulas.js';
import { diagnosticar } from '../../src/planilha/ajuda.js';
import { paraGuardar, paraMostrar } from '../../src/planilha/formula.js';

const perto = (v, e) => (typeof e === 'number' ? typeof v === 'number' && Math.abs(v - e) <= 2e-8 * Math.max(1, Math.abs(e)) : v === e);
const calc = (f, dados = {}, extra = {}) => { const c = planilhaVazia(); for (const k in dados) c.abas.a1.cel[k] = { v: dados[k] }; c.abas.a1.cel.Z900 = { f }; Object.assign(c, extra); const v = new Motor(c).valor('a1', 899, 25); return v && v.cod ? v.cod : v; };

test('mais de 370 contas iguais às do LibreOffice', () => {
  const J = JSON.parse(fs.readFileSync(new URL('../amostras/funcoes-esperado.json', import.meta.url))), c = planilhaVazia(), cel = c.abas.a1.cel;
  for (const [k, v] of Object.entries(J.dados)) cel[k] = { v };
  J.contas.forEach(([f], i) => { cel['AC' + (i * 8 + 101)] = { f }; });
  const m = new Motor(c); assert.ok(J.contas.length >= 370, 'contas: ' + J.contas.length);
  J.contas.forEach(([f, e], i) => { let v = m.valor('a1', i * 8 + 100, 28); if (v && v.cod) v = v.cod; assert.ok(perto(v, e), `${f}: ${v} (esperado ${e})`); });
});
test('exemplos da documentação do Excel (o que o LibreOffice não tem ou faz diferente)', () => {
  const D = (a, m, d) => `DATE(${a},${m},${d})`;
  for (const [f, e] of [
    [`ODDFPRICE(${D(2008, 11, 11)},${D(2021, 3, 1)},${D(2008, 10, 15)},${D(2009, 3, 1)},0.0785,0.0625,100,2,1)`, 113.59771747], [`ODDFYIELD(${D(2008, 11, 11)},${D(2021, 3, 1)},${D(2008, 10, 15)},${D(2009, 3, 1)},0.0575,84.5,100,2,0)`, 0.0772455416],
    [`DURATION(${D(2008, 1, 1)},${D(2016, 1, 1)},0.08,0.09,2,1)`, 5.993774956], [`MDURATION(${D(2008, 1, 1)},${D(2016, 1, 1)},0.08,0.09,2,1)`, 5.735669814],
    ['BINOM.DIST.RANGE(60,0.75,48)', 0.083974967], ['BINOM.DIST.RANGE(60,0.75,45,50)', 0.523629793], [`ACCRINT(${D(2008, 3, 5)},${D(2008, 8, 31)},${D(2008, 5, 1)},0.1,1000,2,0,FALSE)`, 15.555555556],
    [`WORKDAY.INTL(${D(2012, 1, 1)},90,11)`, 41013], [`WORKDAY.INTL(${D(2012, 1, 1)},30,17)`, 40944], [`NETWORKDAYS.INTL(${D(2006, 1, 1)},${D(2006, 1, 31)})`, 22], [`NETWORKDAYS.INTL(${D(2006, 2, 28)},${D(2006, 1, 31)})`, -21],
    ['IMABS(IMTAN("4+3i"))', 1.000721573], ['CONVERT(1,"lbm","kg")', 0.45359237], ['CONVERT(1,"ha","m2")', 10000], ['CONVERT(10,"m2","ft2")', 107.639104167], ['CONVERT(1,"m","kg")', '#N/A'],
    ['XIRR({-10000,2750,4250,3250,2750},{39448,39508,39751,39859,39904})', 0.373362533], ['PERCENTRANK.INC({13,12,11,8,4,3,2,1,1,1},2)', 0.333], ['VDB(2400,300,10,0,0.875,1.5)', 315],
  ]) { const v = calc(f); assert.ok(perto(v, e), `${f}: ${v} (esperado ${e})`); }
});
test('juntar, cortar e dividir (derramam)', () => {
  const d = { A1: 1, A2: 2, A3: 3, B1: 'x', B2: 'y', B3: 'z' };
  for (const [f, e] of [['TEXTJOIN("|",FALSE,VSTACK(A1:B1,A3:B3))', '1|x|3|z'], ['TEXTJOIN("|",FALSE,HSTACK(A1:A2,B2:B3))', '1|y|2|z'], ['TEXTJOIN("|",FALSE,TAKE(A1:B3,-1))', '3|z'], ['TEXTJOIN("|",FALSE,DROP(A1:B3,1,1))', 'y|z'], ['TEXTJOIN("|",FALSE,TOCOL(A1:B3,0,TRUE))', '1|2|3|x|y|z'],
    ['TEXTJOIN("|",FALSE,TEXTSPLIT("a-b--c","-",,TRUE))', 'a|b|c'], ['TEXTJOIN("|",FALSE,WRAPROWS(TOCOL(A1:B3),4,"?"))', '1|x|2|y|3|z|?|?'], ['TEXTBEFORE("a-b-c","-",-1)', 'a-b'], ['TEXTAFTER("aXbxc","x",1,1)', 'bxc'], ['TEXTBEFORE("abc","-")', '#N/A'], ['ARRAYTOTEXT(A1:B2)', '1; x; 2; y'], ['CHOOSEROWS(A1:A3,9)', '#VALUE!']]) assert.equal(calc(f, d), e, f);
});
test('LAMBDA: na hora, no LET, como nome da planilha, com argumento que falta e chamando a si mesma', () => {
  assert.equal(calc('LAMBDA(x,y,x*y)(3,4)'), 12); assert.equal(calc('LET(f,LAMBDA(x,x*2),f(5))'), 10); assert.equal(calc('LAMBDA(x,x)'), '#CALC!'); assert.equal(calc('LAMBDA(x,y,x)(1)'), '#VALUE!');
  assert.equal(calc('LAMBDA(x,y,IF(ISOMITTED(y),"falta",x+y))(1)'), 'falta'); assert.equal(calc('REDUCE(0,{1,2,3},LAMBDA(a,x,a+x*x))'), 14); assert.equal(calc('TEXTJOIN("|",TRUE,SCAN(0,{1,2,3},LAMBDA(a,x,a+x)))'), '1|3|6');
  assert.equal(calc('SUM(BYROW({1,5;7,2},LAMBDA(l,MAX(l))))'), 12); assert.equal(calc('SUM(MAKEARRAY(3,4,LAMBDA(r,c,r*c)))'), 60); assert.equal(calc('SUM(MAP({1,2,3},{4,5,6},LAMBDA(a,b,a*b)))'), 32);
  const nomes = { DOBRO: 'LAMBDA(x,x*2)', FATO: 'LAMBDA(n,IF(n<2,1,n*FATO(n-1)))', SEMFIM: 'LAMBDA(n,SEMFIM(n+1))' };
  const c = planilhaVazia(); c.nomes = Object.fromEntries(Object.entries(nomes).map(([n, ref]) => [n.toLowerCase(), { n, ref }]));
  for (const [f, e] of [['DOBRO(21)', 42], ['FATO(10)', 3628800], ['SEMFIM(1)', '#NUM!']]) { c.abas.a1.cel.A1 = { f }; const v = new Motor(c).valor('a1', 0, 0); assert.equal(v && v.cod ? v.cod : v, e, f); }
  assert.ok(diagnosticar('LET(f;LAMBDA(x;x*2);f(5))').every((x) => x.nivel !== 'erro' && x.nivel !== 'aviso')); assert.ok(diagnosticar('DOBRO(2)', { nomes: new Set(['dobro']) }).every((x) => x.nivel !== 'aviso'));
});
test('catálogo: toda função calcula, tem um nome só, exemplo que o Vértice entende e lugar na Biblioteca', () => {
  assert.ok(FUNCOES.length >= 496); const pt = new Set(), en = new Set(), nas = new Set(GAVETAS.flatMap((g) => itensDaGaveta(g.chave)).filter((x) => x.id).map((x) => x.id.split('|')[1]));
  for (const f of FUNCOES) { assert.ok(IMPL[f.en], 'sem cálculo: ' + f.en); assert.ok(!pt.has(f.pt) && !en.has(f.en), f.pt); pt.add(f.pt); en.add(f.en); assert.ok(f.desc && f.ex.startsWith('='), f.pt); assert.ok(nas.has(f.en), 'fora da Biblioteca: ' + f.pt); assert.ok(f.args.every((a) => a.n && a.d), 'argumento sem explicação: ' + f.pt);
    const ruins = diagnosticar(f.ex.slice(1)).filter((x) => x.nivel === 'erro' || (x.nivel === 'aviso' && !/número|texto/.test(x.msg))); assert.deepEqual(ruins.map((x) => x.msg), [], f.ex); assert.equal(paraMostrar(paraGuardar(f.ex.slice(1))), f.ex.slice(1), f.ex); }
  assert.equal(acharFuncao('inclinacao').f.en, 'SLOPE'); assert.equal(acharFuncao('ORDEM.MED').f.en, 'RANK.AVG'); assert.equal(sugerirFuncoes('proc')[0].pt, 'PROCX'); assert.equal(sugerirFuncoes('sen')[0].pt, 'SEN'); assert.equal(sugerirFuncoes('so')[0].pt, 'SOMA');
});
test('no arquivo do Excel: prefixos das funções novas e dos nomes da LAMBDA, ida e volta', () => {
  for (const [f, g] of [['TEXTSPLIT(A1,",")', '_xlfn.TEXTSPLIT(A1,",")'], ['LET(f,LAMBDA(x,x*2),f(5))', '_xlfn.LET(_xlpm.f,_xlfn.LAMBDA(_xlpm.x,_xlpm.x*2),_xlpm.f(5))'], ['LAMBDA(x,y,IF(ISOMITTED(y),x,x+y))(1)', '_xlfn.LAMBDA(_xlpm.x,_xlop.y,IF(_xlfn.ISOMITTED(_xlpm.y),_xlpm.x,_xlpm.x+_xlpm.y))(1)'], ['PMT(0.01,12,A1)', 'PMT(0.01,12,A1)'], ['NETWORKDAYS.INTL(A1,A2,11)', 'NETWORKDAYS.INTL(A1,A2,11)']]) { assert.equal(porPrefixos(f), g); assert.equal(tirarPrefixos(g), f); }
});
