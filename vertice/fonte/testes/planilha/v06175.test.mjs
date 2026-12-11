/* Testes da v0.6.175 (0.8.3a), planilha grande: as faixas grandes passam pelo índice vivo da aba e as faixas montadas ficam
   de um recálculo para o outro (sai só a que tem célula mudada). O resultado tem de ser o MESMO de quem refaz tudo do zero.
   Só dados inventados (sorteio com semente fixa). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Motor } from '../../src/planilha/motor.js';
import { criarDiff, novoHistorico, fazer, desfazer } from '../../src/nucleo/diff.js';
import { chave } from '../../src/planilha/ref.js';

const sorteio = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const copia = (x) => JSON.parse(JSON.stringify(x));
const N = 21000;
const SETORES = ['Packing', 'Campo', 'Lab'];
function planilha() {
  const cel = {};
  for (let l = 1; l <= N; l++) { cel[chave(l, 0)] = { v: (l * 7) % 50 }; cel[chave(l, 1)] = { v: SETORES[l % 3] }; cel[chave(l, 2)] = { f: `A${l + 1}*2` }; }
  const F = {
    H1: `SUM(A2:A${N + 1})`, H2: `SUM(C2:C${N + 1})`, H3: 'SUMIF(B:B,"Campo",A:A)', H4: 'SUMIF(B:B,"Lab",C:C)', H5: 'COUNTIF(B:B,"Packing")',
    H6: `AVERAGE(A2:A${N + 1})`, H7: 'MAX(C:C)', H8: 'H1+H2', H9: `SUMPRODUCT((B2:B${N + 1}="Lab")*A2:A${N + 1})`, H10: 'SEQUENCE(4,1,A2,1)', H15: 'SUM(H11:H13)', H16: 'SUM(A2:B30000)',
  };
  for (const [k, f] of Object.entries(F)) cel[k] = { f };
  return { v: 1, ordem: ['a1', 'a2'], abas: { a1: { id: 'a1', nome: 'Leituras', cel }, a2: { id: 'a2', nome: 'Resumo', cel: { A1: { f: 'SUMIF(Leituras!B:B,"Packing",Leituras!C:C)' }, A2: { f: 'Leituras!H8/2' } } } }, estilos: [{}], nomes: {}, seq: 3 };
}
const OLHAR = [['a1', 'H1'], ['a1', 'H2'], ['a1', 'H3'], ['a1', 'H4'], ['a1', 'H5'], ['a1', 'H6'], ['a1', 'H7'], ['a1', 'H8'], ['a1', 'H9'], ['a1', 'H11'], ['a1', 'H13'], ['a1', 'H15'], ['a1', 'H16'], ['a2', 'A1'], ['a2', 'A2']];
const ler = (m) => OLHAR.map(([id, k]) => { const c = k.charCodeAt(0) - 65, l = Number(k.slice(1)) - 1; const v = m.valor(id, l, c); return v && typeof v === 'object' ? String(v.cod || v) : v; });

test('v0.6.175: 120 mudanças sorteadas numa aba de 63 mil células: SOMA, SOMASE, CONT.SE, MÉDIA, MÁXIMO, SOMARPRODUTO e área derramada iguais aos refeitos do zero', () => {
  const rnd = sorteio(20261210); let estado = { ficha: {}, conteudo: planilha() }; let h = novoHistorico(500); const motor = new Motor(estado.conteudo);
  assert.deepEqual(ler(motor), ler(new Motor(copia(estado.conteudo))));
  for (let passo = 0; passo < 120; passo++) {
    const l = 1 + Math.floor(rnd() * N), x = rnd();
    let mud;
    if (x < 0.45) mud = { [`conteudo.abas.a1.cel.${chave(l, 0)}`]: { v: Math.floor(rnd() * 90) } };
    else if (x < 0.65) mud = { [`conteudo.abas.a1.cel.${chave(l, 1)}`]: { v: SETORES[Math.floor(rnd() * 3)] } };
    else if (x < 0.75) mud = { [`conteudo.abas.a1.cel.${chave(l, 2)}`]: { f: `A${l + 1}*3+1` } };
    else if (x < 0.82) mud = { [`conteudo.abas.a1.cel.${chave(l, 0)}`]: null };
    else if (x < 0.88) mud = { 'conteudo.abas.a1.cel.A2': { v: Math.floor(rnd() * 9) } }; /* muda o começo da área derramada */
    else mud = null;
    if (mud) { const r = fazer(h, estado, criarDiff(estado, mud, 'Digitar')); estado = r.estado; h = r.h; }
    else { const r = desfazer(h, estado); estado = r.estado; h = r.h; }
    motor.atualizar(estado.conteudo);
    if (passo % 20 === 19) assert.deepEqual(ler(motor), ler(new Motor(copia(estado.conteudo))), 'passo ' + passo);
  }
  assert.deepEqual(ler(motor), ler(new Motor(copia(estado.conteudo))));
});

test('v0.6.175: a faixa montada fica guardada entre um recálculo e outro e sai só quando uma célula dela muda', () => {
  let estado = { ficha: {}, conteudo: planilha() }; const motor = new Motor(estado.conteudo);
  const r1 = fazer(novoHistorico(), estado, criarDiff(estado, { 'conteudo.abas.a1.cel.A5': { v: 77 } }, 'Digitar')); estado = r1.estado; motor.atualizar(estado.conteudo);
  const faixasB = () => [...motor.cacheMat.keys()].filter((k) => k.startsWith('a1|') && k.split('|')[2] === '1');
  assert.ok(faixasB().length > 0, 'a coluna B ficou guardada');
  const kB = faixasB()[0], guardada = motor.cacheMat.get(kB);
  const r2 = fazer(r1.h, estado, criarDiff(estado, { 'conteudo.abas.a1.cel.A9': { v: 3 } }, 'Digitar')); estado = r2.estado; motor.atualizar(estado.conteudo);
  assert.equal(motor.cacheMat.get(kB), guardada, 'mudar a coluna A não remonta a coluna B');
  const r3 = fazer(r2.h, estado, criarDiff(estado, { 'conteudo.abas.a1.cel.B9': { v: 'Packing' } }, 'Digitar')); estado = r3.estado; motor.atualizar(estado.conteudo);
  assert.notEqual(motor.cacheMat.get(kB), guardada, 'mudar a coluna B remonta');
  assert.deepEqual(ler(motor), ler(new Motor(copia(estado.conteudo))));
});

import * as O from '../../src/planilha/operacoes.js';
function variada() {
  const cel = {};
  for (let l = 1; l <= 60; l++) { cel[chave(l, 0)] = { v: (l * 7) % 50 }; cel[chave(l, 1)] = { v: SETORES[l % 3] }; cel[chave(l, 2)] = { f: `A${l + 1}*2` }; cel[chave(l, 3)] = { f: `IF(A${l + 1}>20,"alto","baixo")` }; }
  cel.A30 = undefined; delete cel.A30; /* uma vazia no meio (CONTAR.VAZIO, CONT.SE com "") */
  const F = {
    H1: 'SUM(A2:A61)', H2: 'SUMIF(B:B,"Lab",C:C)', H3: 'COUNTIF(B2:B61,"")', H4: 'COUNTBLANK(A2:A61)', H5: 'INDEX(A2:A61,5)', H6: 'MATCH(30,A2:A61,0)',
    H7: 'ROW(A10)', H8: 'ROWS(A2:A61)', H9: 'VLOOKUP(14,A2:C61,3,FALSE)', H10: 'VLOOKUP(14,A2:C61,3,TRUE)', H11: 'OFFSET(A2,3,0)', H12: 'SEQUENCE(3,1,H1,1)',
    H16: 'SUM(H12#)', H17: 'Dados*2', H18: 'COLUMN(C5)', H19: 'XLOOKUP("Lab",B2:B61,A2:A61)', H20: 'AVERAGE(C2:C61)+MAX(A:A)', H21: 'H5+H6',
  };
  for (const [k, f] of Object.entries(F)) cel[k] = { f };
  return { v: 1, ordem: ['a1', 'a2'], abas: { a1: { id: 'a1', nome: 'Leituras', cel }, a2: { id: 'a2', nome: 'Resumo', cel: { A1: { f: 'Leituras!H1+Leituras!H5' }, A2: { f: 'SUM(Leituras!A:A)' } } } }, estilos: [{}], nomes: { dados: { ref: 'Leituras!$A$5' } }, seq: 3 };
}
const todasFormulas = (m, c) => { const out = {}; for (const id of c.ordem) for (const k of Object.keys(c.abas[id].cel)) if (c.abas[id].cel[k].f != null) { const ref = /^([A-Z]+)(\d+)$/.exec(k); const col = ref[1].charCodeAt(0) - 65; const v = m.valor(id, Number(ref[2]) - 1, col); out[id + '!' + k] = v && typeof v === 'object' ? String(v.cod || JSON.stringify(v)) : v; } return out; };

test('v0.6.175: inserir linhas e colunas leva os valores para o lugar novo e recalcula o que pode mudar (LIN, ÍNDICE, CORRESP, CONT.SE, PROCV aproximado, DESLOC, matriz, nome): igual ao refeito do zero', () => {
  const casos = [['a1', 'l', 0, 1], ['a1', 'l', 3, 2], ['a1', 'l', 9, 1], ['a1', 'l', 40, 5], ['a1', 'c', 0, 1], ['a1', 'c', 1, 1], ['a1', 'c', 2, 2], ['a2', 'l', 0, 1], ['a1', 'l', 70, 1]];
  for (const [aba, eixo, i, n] of casos) {
    let estado = { ficha: {}, conteudo: variada() }; const motor = new Motor(estado.conteudo);
    motor.avisarInsercao(estado.conteudo, aba, eixo, i, n);
    const r = fazer(novoHistorico(), estado, criarDiff(estado, O.estrutura(estado.conteudo, aba, eixo, i, n), 'Inserir')); estado = r.estado;
    assert.equal(motor.atualizar(estado.conteudo), -1);
    assert.equal(motor.dica, null);
    assert.deepEqual(todasFormulas(motor, estado.conteudo), todasFormulas(new Motor(copia(estado.conteudo)), estado.conteudo), `${aba} ${eixo} ${i} ${n}`);
    /* depois disso, digitar continua certo */
    const r2 = fazer(r.h, estado, criarDiff(estado, { 'conteudo.abas.a1.cel.A12': { v: 99 } }, 'Digitar')); estado = r2.estado; motor.atualizar(estado.conteudo);
    assert.deepEqual(todasFormulas(motor, estado.conteudo), todasFormulas(new Motor(copia(estado.conteudo)), estado.conteudo), `${aba} ${eixo} ${i} ${n} e digitar`);
  }
});

test('v0.6.175: inserir uma linha numa planilha de 21 mil linhas de SOMA, SOMASE e contas recalcula só o que pode mudar', () => {
  let estado = { ficha: {}, conteudo: planilha() }; const motor = new Motor(estado.conteudo);
  let chamadas = 0; const orig = motor.valorFormula.bind(motor); motor.valorFormula = (fm) => { if (!motor.vals[fm.abaId].has(fm.k)) chamadas++; return orig(fm); };
  motor.avisarInsercao(estado.conteudo, 'a1', 'l', 100, 1);
  const r = fazer(novoHistorico(), estado, criarDiff(estado, O.estrutura(estado.conteudo, 'a1', 'l', 100, 1), 'Inserir')); estado = r.estado;
  motor.atualizar(estado.conteudo);
  assert.ok(chamadas < 100, 'recalculou ' + chamadas + ' fórmulas (de 21 mil)');
  delete motor.valorFormula;
  assert.deepEqual(ler(motor), ler(new Motor(copia(estado.conteudo))));
  /* aviso sem a inserção acontecer (mudança recusada): o motor não usa */
  motor.avisarInsercao(estado.conteudo, 'a1', 'l', 5, 1); motor.avisarInsercao(null);
  const r2 = fazer(r.h, estado, criarDiff(estado, { 'conteudo.abas.a1.cel.A20': { v: 5 } }, 'Digitar')); estado = r2.estado; motor.atualizar(estado.conteudo);
  assert.deepEqual(ler(motor), ler(new Motor(copia(estado.conteudo))));
});

import { inserirLinhasNoTexto } from '../../src/planilha/deslocarFormula.js';
import { reescrever, ajustarEstrutura, lerGuardada, escrever } from '../../src/planilha/formula.js';
test('v0.6.175: inserir linhas direto no texto da fórmula dá o mesmo que pela árvore (ou passa a vez para a árvore)', () => {
  const formulas = ['F5*G5', 'IF(F5>0,J5/F5,0)', 'SUM(F3:F30002)', 'SUM($F$3:$F$30002)+F$2', 'VLOOKUP(D7,$A$2:$C$201,2,FALSE)', 'LOG10(A12)+ATAN2(B3,C4)', 'SUM(A:A)', 'A1+A49+A50+A51+A100',
    'ROUND(AVERAGE(H3:H900),2)', 'MAX(A1:B60)*1E5', 'DAYS360(A2,B70)', 'SUM(5:5)', 'Leituras!A5+A6', '"A70"&B70', 'Tabela1[Coluna]', 'SUM(H12#)', 'SUM({1,2;3,4})', 'A1048570+1', 'SUM(A1048000:A1048576)'];
  const vezes = [[0, 1], [49, 1], [50, 3], [4, 2], [1047000, 100]];
  let rapidas = 0;
  for (const f of formulas) for (const [i, n] of vezes) {
    const arvore = reescrever(f, (a) => ajustarEstrutura(a, { abaAlvo: 'Leituras', abaDaFormula: 'Leituras', eixo: 'l', i, n }));
    const texto = inserirLinhasNoTexto(f, i, n);
    if (texto == null) continue;
    rapidas++;
    assert.equal(escrever(lerGuardada(texto), 'en'), arvore, `${f} com ${n} em ${i}`);
  }
  assert.ok(rapidas >= 40, 'poucas pelo texto: ' + rapidas);
  for (const f of ['Leituras!A5+A6', '"A70"&B70', 'Tabela1[Coluna]', 'SUM(5:5)', 'SUM(H12#)']) assert.equal(inserirLinhasNoTexto(f, 0, 1), null, f);
});

import { indiceDe } from '../../src/planilha/indice.js';
test('v0.6.175: o índice das células depois de inserir linhas ou colunas é igual ao montado do zero', () => {
  for (const [eixo, i, n] of [['l', 0, 1], ['l', 30, 4], ['c', 1, 2], ['c', 0, 1]]) {
    const c = variada(); c.abas.a1.cel.A1048576 = { v: 1 }; c.abas.a1.cel.XFD3 = { v: 2 };
    indiceDe(c.abas.a1.cel);
    const mud = O.estrutura(c, 'a1', eixo, i, n), novo = mud['conteudo.abas.a1.cel'];
    const vivo = indiceDe(novo), limpo = indiceDe(copia(novo));
    const ord = (m) => [...m].sort((a, b) => a[0] - b[0]);
    assert.deepEqual(ord(vivo.porCol), ord(limpo.porCol), `${eixo} ${i} ${n}`); assert.deepEqual(ord(vivo.porLin), ord(limpo.porLin), `${eixo} ${i} ${n}`);
  }
});
