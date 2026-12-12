/* v0.6.184 (0.8.5c) · Documentos externos com validade (src/pastas/validade.js). Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { situacaoValidade, diasAte, dataValida, conferirValidade, validadeDaFicha, avisosDeValidade, marcarVistos, lerVistos, mudancasSubstituido, anteriores, vigenteExterno } from '../../src/pastas/validade.js';

const HOJE = new Date(2026, 11, 11, 15, 0); /* 11/12/2026, hora local */
const pdf = (id, ate, extra = {}) => ({ id, tipo: 'pdf', nome: 'Certificado ' + id, status: 'rascunho', validade: ate === 'nao' ? { ate: null, naoVence: true } : ate ? { ate, naoVence: false } : undefined, ...extra });
const guarda = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('dias até a data contam o dia de hoje como 0', () => {
  assert.equal(diasAte('2026-12-11', HOJE), 0); assert.equal(diasAte('2026-12-12', HOJE), 1); assert.equal(diasAte('2026-12-10', HOJE), -1);
  assert.equal(diasAte('2027-02-09', HOJE), 60);
});

test('estágios: mais de 60 ok; 60, 30 e 7 a vencer (amarelo); vencido em vermelho (crit)', () => {
  const s = (ate) => situacaoValidade(pdf('x', ate), HOJE);
  assert.deepEqual([s('2027-03-01').estado, s('2027-03-01').tom], ['ok', 'ok']); assert.match(s('2027-03-01').texto, /Válido até 01\/03\/2027/);
  assert.equal(s('2027-02-09').estado, '60'); assert.equal(s('2027-02-09').tom, 'warn');
  assert.equal(s('2027-01-10').estado, '30'); assert.equal(s('2026-12-18').estado, '7');
  assert.equal(s('2026-12-11').texto, 'Vence hoje'); assert.equal(s('2026-12-12').texto, 'Vence amanhã');
  assert.deepEqual([s('2026-12-01').estado, s('2026-12-01').tom, s('2026-12-01').texto], ['vencido', 'crit', 'Vencido há 10 dias']);
  assert.equal(situacaoValidade(pdf('x', 'nao'), HOJE).texto, 'Não vence');
  assert.equal(situacaoValidade(pdf('x', null), HOJE).estado, 'falta');
  assert.equal(situacaoValidade(pdf('x', '2026-12-01', { substituido: { em: 'x' } }), HOJE).estado, 'substituido');
});

test('validade da janela: data obrigatória (ou Não vence), entre 2000 e 2100', () => {
  assert.match(conferirValidade({ ate: '' }), /Não vence/); assert.equal(conferirValidade({ naoVence: true }), '');
  assert.match(conferirValidade({ ate: '2026-02-30' }), /inválida/); assert.match(conferirValidade({ ate: '1999-12-31' }), /inválida/);
  assert.equal(dataValida('2028-02-29'), true); assert.equal(dataValida('2027-02-29'), false);
  assert.deepEqual(validadeDaFicha({ ate: '2027-01-01', naoVence: true, emissor: ' Lab X ', numero: 'C-1' }), { ate: null, naoVence: true, emissor: 'Lab X', numero: 'C-1' });
});

test('avisos do Início: vencido sempre; a vencer até ver o estágio; volta no estágio seguinte', () => {
  const g = guarda();
  const fs = [pdf('a', '2026-12-01'), pdf('b', '2027-01-20'), pdf('c', '2027-06-01'), pdf('d', 'nao'), pdf('e', '2026-12-13', { status: 'lixeira' }), pdf('f', '2026-12-13', { substituido: { em: 'x' } }), { id: 'g', tipo: 'planilha' }];
  let av = avisosDeValidade(fs, lerVistos(g), HOJE);
  assert.deepEqual(av.map((x) => x.f.id), ['a', 'b']);
  marcarVistos(av, g);
  assert.deepEqual(lerVistos(g), { b: '60' });
  av = avisosDeValidade(fs, lerVistos(g), HOJE);
  assert.deepEqual(av.map((x) => x.f.id), ['a'], 'o vencido não some com Entendi');
  /* 15 dias depois, b entra no estágio de 7 dias: o aviso volta */
  assert.deepEqual(avisosDeValidade(fs, lerVistos(g), new Date(2027, 0, 14)).map((x) => x.f.id), ['a', 'b']);
});

test('Renovar: o anterior vira Substituído (não é apagado) e aparece na corrente de versões', () => {
  const v1 = pdf('v1', '2026-12-20'), v2 = pdf('v2', '2027-12-20', { renovaDe: 'v1' }), v3 = pdf('v3', '2028-12-20', { renovaDe: 'v2' });
  const s1 = { ...v1, ...mudancasSubstituido('v2', { nome: 'Pessoa Teste' }, '2026-12-11T10:00:00Z') };
  assert.equal(s1.substituido.novo, 'v2'); assert.equal(s1.substituido.por, 'Pessoa Teste');
  assert.equal(vigenteExterno(s1), false); assert.equal(vigenteExterno(v2), true);
  assert.deepEqual(anteriores([s1, v2, v3], v3).map((x) => x.id), ['v2', 'v1']);
  assert.deepEqual(anteriores([{ ...v1, renovaDe: 'v1' }], { ...v1, renovaDe: 'v1' }), [], 'corrente que volta para si não trava');
});
