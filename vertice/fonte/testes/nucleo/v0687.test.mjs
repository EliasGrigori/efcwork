/* v0.6.87 · sobras do revisor da v0.6.86 (28/11/2026, escolhidas pelo Elias):
   - o salvar atrasado (Ctrl+B no instante de "Tirar da rede" ou da lixeira) não tira o documento da lixeira;
   - fora do Cwork, um documento que já subiu não vai para a lixeira (não chegaria à rede e voltaria sozinho);
   - a resposta do pedido leva a folha impressa (o Cwork guarda um PDF por folha). Parte sem tela. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarBanco, bancoNaMemoria } from '../../src/nucleo/banco.js';
import { tirarDaRede, bloqueioLixeira } from '../../src/nucleo/separar.js';

const arq = (id, extra = {}) => ({ ficha: { id, nome: 'Arquivo ' + id, tipo: 'planilha', status: 'rascunho', ...extra }, conteudo: { abas: [{ nome: 'A', celulas: { A1: { v: id } } }] } });

test('salvar forçado depois de mandar para a lixeira não tira de lá (e não grava por cima)', async () => {
  const b = criarBanco({ backend: bancoNaMemoria() });
  const a = arq('x1', { pastaNome: 'Fichas e custódias', nuvem: { versao: 3 } });
  await b.criar(a);
  await b.mandarParaLixeira('x1');
  const r = await b.salvar(a, 'salvou'); /* a cópia da tela ainda diz "rascunho" */
  assert.equal(r.conflito, true);
  assert.equal(r.lixeira, true);
  assert.equal((await b.abrir('x1')).ficha.status, 'lixeira');
});

test('tirar da rede + salvar atrasado do antigo: o antigo continua na lixeira e o novo grava', async () => {
  const b = criarBanco({ backend: bancoNaMemoria() });
  const a = arq('r1', { pastaNome: 'Formulários', nuvem: { versao: 2 } });
  await b.criar(a);
  const novo = await tirarDaRede({ banco: b, id: 'r1', conteudo: a.conteudo, autor: 'Teste' });
  assert.equal((await b.salvar(a, 'salvou')).conflito, true);
  assert.equal((await b.abrir('r1')).ficha.status, 'lixeira');
  const n = await b.abrir(novo.id);
  const r = await b.salvar({ ficha: n.ficha, conteudo: n.conteudo }, 'salvou');
  assert.ok(!r.conflito);
});

test('depois de restaurar, o salvar volta a gravar', async () => {
  const b = criarBanco({ backend: bancoNaMemoria() });
  const a = arq('z1');
  await b.criar(a);
  await b.mandarParaLixeira('z1');
  await b.restaurar('z1');
  const ab = await b.abrir('z1');
  const r = await b.salvar({ ficha: ab.ficha, conteudo: ab.conteudo }, 'salvou');
  assert.ok(!r.conflito);
  assert.equal((await b.abrir('z1')).ficha.status, 'rascunho');
});

test('restaurado por outro aparelho (a nuvem trouxe sem lixeira): o salvar não fica barrado', async () => {
  const backend = bancoNaMemoria(), b = criarBanco({ backend });
  const a = arq('w1');
  await b.criar(a);
  await b.mandarParaLixeira('w1');
  const r0 = await backend.um('w1'); /* a sincronia grava direto no backend, como o puxar */
  await backend.por({ ...r0, ficha: { ...r0.ficha, status: 'rascunho', lixeiraEm: null }, marca: 'nuvem' });
  const ab = await b.abrir('w1');
  const r = await b.salvar({ ficha: ab.ficha, conteudo: ab.conteudo }, 'salvou');
  assert.ok(!r.conflito);
});

test('lixeira: documento da rede fora do Cwork é barrado; dentro do Cwork, e arquivo que nunca subiu, passam', () => {
  const rede = { id: 'a', nuvem: { versao: 1 } }, local = { id: 'b' };
  assert.match(bloqueioLixeira(rede, false), /abra o Vértice pelo Cwork/);
  assert.equal(bloqueioLixeira(rede, true), '');
  assert.equal(bloqueioLixeira(local, false), '');
  assert.equal(bloqueioLixeira(null, false), '');
  assert.match(bloqueioLixeira(rede, true, false), /Administrador ou o Líder/); /* revisor: como o comoTirar */
  assert.equal(bloqueioLixeira(local, true, false), '');
});
