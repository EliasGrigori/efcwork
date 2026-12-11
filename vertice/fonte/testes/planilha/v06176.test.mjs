/* Testes da v0.6.176 (0.8.3b): escala de cor e conjunto de ícones da formatação condicional (entram, aparecem e voltam ao salvar;
   antes sumiam) e Mesclar Através. Só dados inventados (testes/amostras/amostra-v06176.xlsx). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { normalizarPlanilha } from '../../src/planilha/modelo.js';
import { Motor } from '../../src/planilha/motor.js';
import { estiloCondicional, iconeCondicional } from '../../src/planilha/regras.js';
import { corNaEscala, iconeNaEscala, novosIcones, gravarIcones, lerIcones, CONJUNTOS } from '../../src/planilha/escalasIcones.js';
import { mesclarAtraves, perdeAoMesclarAtraves } from '../../src/planilha/mesclarAtraves.js';

const AMOSTRA = new Uint8Array(readFileSync(new URL('../amostras/amostra-v06176.xlsx', import.meta.url)));
const dados = (c) => c.abas[c.ordem.find((id) => c.abas[id].nome === 'Dados')];

test('v0.6.176: escala de cor e conjunto de ícones vêm do Excel (nada fica de fora) e voltam iguais depois de salvar', async () => {
  const { conteudo, relatorio } = await lerXlsx(AMOSTRA);
  assert.ok(!relatorio.fora.some((x) => /Escalas de cor|Conjuntos de ícones/.test(x.item)), JSON.stringify(relatorio.fora));
  const cf = dados(conteudo).cf;
  const es = cf.find((r) => r.t === 'colorScale'), ic = cf.find((r) => r.t === 'iconSet');
  assert.equal(es.fx, 'C3:C22'); assert.deepEqual(es.es.pts, [{ t: 'min', cor: '#f8696b' }, { t: 'max', cor: '#63be7b' }]);
  assert.equal(ic.fx, 'I2:I6'); assert.equal(ic.ic.nome, '3Arrows'); assert.deepEqual(ic.ic.pts.map((p) => p.v), [0, 33, 67]);
  const salvo = (await gravarXlsx(normalizarPlanilha(conteudo), null, { original: AMOSTRA })).bytes;
  const de2 = dados((await lerXlsx(salvo)).conteudo).cf;
  const tira = (l) => l.map(({ id, ...r }) => r);
  assert.deepEqual(tira(de2), tira(cf));
});

test('v0.6.176: a cor da escala e o ícone de cada célula (mínimo, meio e máximo, invertido, maior ou igual)', () => {
  const es = { pts: [{ t: 'min', cor: '#ff0000' }, { t: 'percentile', v: 50, cor: '#ffff00' }, { t: 'max', cor: '#00ff00' }] };
  assert.equal(corNaEscala(es, [0, 50, 100], -5), '#ff0000'); assert.equal(corNaEscala(es, [0, 50, 100], 100), '#00ff00');
  assert.equal(corNaEscala(es, [0, 50, 100], 25), '#ff8000'); assert.equal(corNaEscala(es, [0, 50, 100], 75), '#80ff00');
  const ic = novosIcones('3Arrows');
  assert.deepEqual(ic.pts.map((p) => p.v), [0, 33, 67]);
  assert.deepEqual([0, 32, 33, 66, 67, 100].map((v) => iconeNaEscala(ic, [0, 33, 67], v)), [0, 0, 1, 1, 2, 2]);
  assert.deepEqual([0, 100].map((v) => iconeNaEscala({ ...ic, rev: 1 }, [0, 33, 67], v)), [2, 0]);
  assert.equal(iconeNaEscala({ ...ic, pts: [ic.pts[0], { ...ic.pts[1], gte: 0 }, ic.pts[2]] }, [0, 33, 67], 33), 0, 'gte=0: precisa passar de 33');
});

test('v0.6.176: na planilha, a escala pinta o fundo e o ícone sai pelo valor da célula', async () => {
  const c = normalizarPlanilha((await lerXlsx(AMOSTRA)).conteudo), id = c.ordem.find((x) => c.abas[x].nome === 'Dados');
  const m = new Motor(c);
  const cores = [2, 3, 4].map((l) => (estiloCondicional(m, c, id, l, 2) || {}).fundo);
  assert.ok(cores.every((x) => /^#[0-9a-f]{6}$/.test(x)), JSON.stringify(cores));
  const valores = [1, 2, 3, 4, 5].map((l) => m.valor(id, l, 8)), maior = Math.max(...valores);
  const icones = [1, 2, 3, 4, 5].map((l) => iconeCondicional(m, c, id, l, 8).fig);
  assert.equal(icones[valores.indexOf(maior)], 'seta-c', 'o maior com a seta verde para cima');
  assert.equal(iconeCondicional(m, c, id, 1, 7), null, 'fora da faixa, sem ícone');
});

test('v0.6.176: conjunto do Excel 2010 (3 estrelas) vai no bloco x14 e volta igual', () => {
  const r = { fx: 'A1:A9', t: 'iconSet', ic: { ...novosIcones('3Stars'), semValor: 1 } };
  const [comum, x14] = gravarIcones(r, 3, (f) => f, (x) => x, 'ns');
  assert.equal(comum, ''); assert.match(x14, /<x14:iconSet iconSet="3Stars" showValue="0">/);
  const de2 = lerIcones(x14, true, (f) => f, 'A', 0);
  assert.deepEqual(de2, { nome: '3Stars', pts: r.ic.pts, semValor: 1 });
  assert.ok(Object.values(CONJUNTOS).every((l) => l.length >= 3 && l.length <= 5));
});

test('v0.6.176: Mesclar Através faz uma mescla por linha e fica só o valor da primeira célula de cada linha', () => {
  const c = { v: 1, ordem: ['a'], abas: { a: { id: 'a', nome: 'P', cel: { A1: { v: 'x' }, B1: { v: 'y' }, A2: { v: 'z' }, C3: { v: 5 }, A9: { v: 1 } }, mesc: ['A9:B9', 'B2:C3'] } }, estilos: [{}], nomes: {}, seq: 2 };
  const f = { l1: 0, c1: 0, l2: 2, c2: 2 };
  assert.equal(perdeAoMesclarAtraves(c, 'a', f), true);
  const mud = mesclarAtraves(c, 'a', f).mudancas();
  assert.deepEqual(mud['conteudo.abas.a.mesc'], ['A9:B9', 'A1:C1', 'A2:C2', 'A3:C3']);
  assert.deepEqual(Object.keys(mud).filter((k) => k.includes('.cel.')).sort(), ['conteudo.abas.a.cel.B1', 'conteudo.abas.a.cel.C3']);
  assert.equal(perdeAoMesclarAtraves(c, 'a', { l1: 0, c1: 0, l2: 0, c2: 0 }), false);
});
