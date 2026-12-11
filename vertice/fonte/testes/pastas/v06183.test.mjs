/* v0.6.183 (0.8.5b) · Lançar na pasta, Cancelar com motivo e Nova revisão (src/pastas/lancamento.js). Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { proximoNumero, planoDoLancamento, dadosDoLancamento, fichaDoRegistro, mudancasObsoleto, cancelamento, mudancasArquivar, fichaDaRevisao,
  bloqueioRevisao, situacaoLanc, numeroComRev, ehRegistro, textoDoSelo, etapasDoRegistro } from '../../src/pastas/lancamento.js';
import { criarArquivo } from '../../src/nucleo/modelo.js';
import { deEdicao } from '../../src/nucleo/separar.js';
import { COMANDOS } from '../../src/nucleo/comandos.js';

const quem = { id: 'u1', nome: 'Pessoa Teste' };
const TRE = { id: 'p-tre', nome: 'Treinamentos', sigla: 'TRE' };
const AGORA = new Date('2026-12-11T15:00:00Z');
const lancar = (fichas, f, pasta = TRE, em = '2026-12-11T15:00:00.000Z') => {
  const pl = planoDoLancamento(fichas, f, pasta, AGORA);
  assert.equal(pl.erro, '');
  return { pl, nova: fichaDoRegistro(f, dadosDoLancamento({ pasta, plano: pl, quem, agora: em }), { copia: pl.copia, id: pl.copia ? 'copia1' : null }) };
};

test('número em sequência por pasta e ano: TRE-2026-0001, 0002...; outra sigla e outro ano começam do 1', () => {
  const fs = [{ lanc: { numero: 'TRE-2026-0001' } }, { lanc: { numero: 'TRE-2026-0007' } }, { lanc: { numero: 'AVE-2026-0003' } }, { lanc: { numero: 'TRE-2025-0040' } }];
  assert.equal(proximoNumero([], 'TRE', 2026), 'TRE-2026-0001');
  assert.equal(proximoNumero(fs, 'TRE', 2026), 'TRE-2026-0008');
  assert.equal(proximoNumero(fs, 'AVE', 2026), 'AVE-2026-0004');
  assert.equal(proximoNumero(fs, 'TRE', 2027), 'TRE-2027-0001');
});

test('lançar: vira registro só para ler (status lancado), com selo; sai das abas de edição; o mesmo arquivo (mesmo id)', () => {
  const a = criarArquivo({ tipo: 'planilha', nome: 'Lista de presença 11/12', autor: quem, id: 'a1' }).ficha;
  assert.equal(deEdicao(a), true);
  const { nova } = lancar([], a);
  assert.equal(nova.id, 'a1'); assert.equal(nova.status, 'lancado'); assert.equal(ehRegistro(nova), true); assert.equal(situacaoLanc(nova), 'lancado');
  assert.equal(nova.lanc.numero, 'TRE-2026-0001'); assert.equal(nova.lanc.por, 'Pessoa Teste'); assert.equal(nova.lanc.pastaNome, 'Treinamentos');
  assert.equal(deEdicao(nova), false);
  assert.match(textoDoSelo(nova), /Registro lançado: TRE-2026-0001 · Treinamentos · lançado por Pessoa Teste/);
  assert.match(planoDoLancamento([nova], nova, TRE).erro, /já é um registro/);
});

test('documento interno (modelo do Cwork): lançar faz uma cópia; o modelo continua igual', () => {
  const m = { ...criarArquivo({ tipo: 'planilha', nome: 'Registro de inspeção', autor: quem, id: 'm1' }).ficha, pastaNome: 'Formulários', codigo: 'FOR-021', nuvem: { versao: 3 } };
  const { pl, nova } = lancar([], m);
  assert.equal(pl.copia, true);
  assert.equal(nova.id, 'copia1'); assert.equal(nova.pastaNome, undefined); assert.equal(nova.codigo, undefined); assert.equal(nova.nuvem, undefined);
  assert.equal(nova.lanc.modelo, undefined); /* o modelo vem da tela (usarLancamentos) */
  assert.equal(m.pastaNome, 'Formulários');
});

test('pasta arquivada e pasta do Cwork só de leitura não recebem lançamento', () => {
  const a = criarArquivo({ tipo: 'docx', nome: 'Ata', autor: quem }).ficha;
  assert.match(planoDoLancamento([], a, { ...TRE, arquivada: { em: 'x' } }).erro, /arquivada/);
  assert.match(planoDoLancamento([], a, { id: 'cw:Etiquetas', nome: 'Etiquetas', sigla: 'ETI', doCwork: true, salvar: false }).erro, /só lê/);
  assert.equal(planoDoLancamento([], a, { id: 'cw:Etiquetas', nome: 'Etiquetas', sigla: 'ETI', doCwork: true, salvar: true }).erro, '');
  assert.match(planoDoLancamento([], { ...a, status: 'lixeira' }, TRE).erro, /lixeira/);
});

test('Cancelar com motivo: motivo obrigatório; o registro fica guardado, com quem, quando e motivo', () => {
  const { nova } = lancar([], criarArquivo({ tipo: 'postits', nome: 'Quadro da semana', autor: quem, id: 'q1' }).ficha);
  assert.match(cancelamento(nova, 'abc', quem).erro, /motivo/);
  assert.match(cancelamento(criarArquivo({ tipo: 'docx', nome: 'x' }).ficha, 'motivo longo', quem).erro, /Só um registro/);
  const c = cancelamento(nova, 'Lançado na pasta errada', quem, '2026-12-12T10:00:00.000Z');
  const canc = { ...nova, ...c.mudancas };
  assert.equal(situacaoLanc(canc), 'cancelado'); assert.equal(canc.status, 'cancelado'); assert.equal(canc.motivo, 'Lançado na pasta errada');
  assert.equal(canc.lanc.cancelado.por, 'Pessoa Teste'); assert.equal(canc.lanc.numero, nova.lanc.numero);
  assert.match(cancelamento(canc, 'de novo aqui', quem).erro, /já está cancelado/);
  assert.match(textoDoSelo(canc), /^Cancelado: .*Motivo: Lançado na pasta errada/);
  assert.equal(etapasDoRegistro(canc).at(-1).nome, 'Cancelado');
  /* o número cancelado não volta a ser usado */
  assert.equal(proximoNumero([canc], 'TRE', 2026), 'TRE-2026-0002');
});

test('Nova revisão: cópia para editar (Rev. 01), o lançado continua; ao lançar a revisão, mesmo número e o anterior vira Obsoleto', () => {
  const { nova: r0 } = lancar([], criarArquivo({ tipo: 'planilha', nome: 'Avaliação de eficácia', autor: quem, id: 'r0' }).ficha);
  assert.equal(bloqueioRevisao([r0], r0), '');
  const rv = fichaDaRevisao(r0, quem, '2026-12-12T09:00:00.000Z', 'r1');
  assert.equal(rv.status, 'rascunho'); assert.equal(rv.lanc, undefined); assert.equal(rv.rev, 1); assert.equal(deEdicao(rv), true);
  assert.deepEqual(rv.revisaoDe, { id: 'r0', numero: 'TRE-2026-0001', pasta: 'p-tre', pastaNome: 'Treinamentos', rev: 0 });
  assert.match(bloqueioRevisao([r0, rv], r0), /em andamento/);
  const pl = planoDoLancamento([r0, rv], rv, TRE);
  assert.equal(pl.numero, 'TRE-2026-0001'); assert.equal(pl.rev, 1); assert.equal(pl.substitui, 'r0');
  const r1 = fichaDoRegistro(rv, dadosDoLancamento({ pasta: TRE, plano: pl, quem, agora: '2026-12-12T11:00:00.000Z' }));
  assert.equal(numeroComRev(r1.lanc), 'TRE-2026-0001 · Rev. 01'); assert.equal(r1.revisaoDe, undefined);
  const obs = { ...r0, ...mudancasObsoleto(r0, r1, quem, '2026-12-12T11:00:00.000Z') };
  assert.equal(situacaoLanc(obs), 'obsoleto'); assert.equal(obs.lanc.obsoleto.novo, r1.id);
  assert.match(cancelamento(obs, 'motivo qualquer', quem).erro, /Obsoleto/);
  assert.match(bloqueioRevisao([obs, r1], obs), /vigente/);
  /* lançada em outra pasta, a revisão ganha número novo */
  const outra = planoDoLancamento([r0, rv], rv, { id: 'p-ave', nome: 'Avaliação de Eficácia', sigla: 'AVE' }, AGORA);
  assert.equal(outra.numero, 'AVE-2026-0001'); assert.equal(outra.substitui, null); assert.equal(outra.revisaoPerdida, true);
});

test('arquivar e desarquivar o registro não muda o selo', () => {
  const { nova } = lancar([], criarArquivo({ tipo: 'docx', nome: 'Ata', autor: quem, id: 'd1' }).ficha);
  const arq = { ...nova, ...mudancasArquivar(nova, true, quem) };
  assert.ok(arq.lanc.arquivado); assert.equal(situacaoLanc(arq), 'lancado');
  assert.equal({ ...arq, ...mudancasArquivar(arq, false, quem) }.lanc.arquivado, null);
});

test('comandos ligados na v0.6.183: Lançar, Cancelar com motivo e Nova revisão', () => {
  for (const id of ['arquivo.lancar', 'arquivo.cancelar', 'arquivo.novaRevisao']) {
    const c = COMANDOS.find((x) => x.id === id); assert.ok(c, id); assert.equal(c.chega, 'v0.6.183', id);
  }
});
