/* v0.6.182 (0.8.5a) · regras das Pastas (src/pastas/pastas.js). Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { registroInicial, normalizar, lerRegistro, gravarRegistro, criarPasta, renomearPasta, arquivarPasta, reabrirPasta, excluirPasta, conferirPasta,
  siglaSugerida, abertas, arquivadas, excluidas, pastasEmVigor, lancamentosDa, etapasDaPasta, INICIAIS } from '../../src/pastas/pastas.js';
import { pode } from '../../src/nucleo/perfis.js';

const quem = { id: 'u1', nome: 'Pessoa Teste' };
const guarda = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };

test('as 5 pastas iniciais da decisão de 25/10, cada uma com sigla', () => {
  const r = registroInicial();
  assert.deepEqual(abertas(r).map((p) => p.nome), ['Treinamentos', 'Avaliação de Eficácia', 'Documentos Internos', 'Formulários', 'Fluxogramas']);
  assert.deepEqual(abertas(r).map((p) => p.sigla), ['TRE', 'AVE', 'DOC', 'FOR', 'FLU']);
  assert.equal(INICIAIS.length, 5);
});

test('criar: nome e sigla conferidos; repetido (sem acento, sem maiúscula) não passa', () => {
  let r = registroInicial();
  assert.match(criarPasta(r, { nome: '  ', sigla: 'XX' }, quem).erro, /nome/);
  assert.match(criarPasta(r, { nome: 'treinamentos', sigla: 'TRX' }, quem).erro, /Já existe/);
  assert.match(criarPasta(r, { nome: 'Calibracao', sigla: 'TRE' }, quem).erro, /sigla já é/);
  assert.match(criarPasta(r, { nome: 'Calibração', sigla: '1A' }, quem).erro, /sigla/);
  assert.match(criarPasta(r, { nome: 'A/B', sigla: 'AB' }, quem).erro, /Não use/);
  const res = criarPasta(r, { nome: 'Calibração', sigla: 'cal' }, quem, '2026-12-11T10:00:00.000Z');
  assert.equal(res.erro, ''); r = res.r;
  const p = r.pastas.find((x) => x.id === res.id);
  assert.equal(p.sigla, 'CAL'); assert.equal(p.criadaPor, 'Pessoa Teste'); assert.equal(p.eventos[0].o, 'criada');
  assert.equal(abertas(r).length, 6);
});

test('renomear guarda o de/para no histórico; sigla de outra pasta não pode', () => {
  let r = registroInicial();
  assert.match(renomearPasta(r, 'p-tre', { nome: 'Treinamentos', sigla: 'AVE' }, quem).erro, /sigla/);
  r = renomearPasta(r, 'p-tre', { nome: 'Treinamentos e capacitações', sigla: 'TRE' }, quem).r;
  const p = r.pastas.find((x) => x.id === 'p-tre');
  assert.equal(p.nome, 'Treinamentos e capacitações');
  const ev = p.eventos.at(-1); assert.equal(ev.o, 'renomeada'); assert.match(ev.de, /Treinamentos \(TRE\)/);
  assert.match(etapasDaPasta(p).at(-1).txt, /para Treinamentos e capacitações/);
});

test('arquivar e reabrir; pasta arquivada sai de "em uso"', () => {
  let r = arquivarPasta(registroInicial(), 'p-flu', quem).r;
  assert.equal(abertas(r).length, 4); assert.equal(arquivadas(r)[0].id, 'p-flu');
  assert.match(arquivarPasta(r, 'p-flu', quem).erro, /já está arquivada/);
  r = reabrirPasta(r, 'p-flu', quem).r;
  assert.equal(abertas(r).length, 5);
  assert.deepEqual(r.pastas.find((x) => x.id === 'p-flu').eventos.map((e) => e.o), ['criada', 'arquivada', 'reaberta']);
});

test('excluir: só vazia, com motivo; a pasta fica guardada com o motivo', () => {
  const r0 = registroInicial();
  assert.match(excluirPasta(r0, 'p-for', 'sem uso', quem, 2).erro, /só arquivada/);
  assert.match(excluirPasta(r0, 'p-for', ' ab ', quem, 0).erro, /motivo/);
  const r = excluirPasta(r0, 'p-for', 'Criada em duplicidade', quem, 0).r;
  assert.equal(abertas(r).length, 4);
  assert.equal(excluidas(r)[0].excluida.motivo, 'Criada em duplicidade');
  assert.equal(excluidas(r)[0].excluida.por, 'Pessoa Teste');
  /* o nome volta a ficar livre */
  assert.equal(conferirPasta(r, { nome: 'Formulários', sigla: 'FOR' }), '');
  assert.match(excluirPasta(r, 'p-for', 'de novo aqui', quem, 0).erro, /não existe mais/);
});

test('guardar e ler do aparelho; conteúdo estragado volta para o começo sem quebrar', () => {
  const g = guarda();
  assert.equal(lerRegistro(g).pastas.length, 5);
  const r = criarPasta(lerRegistro(g), { nome: 'Calibração', sigla: 'CAL' }, quem).r;
  assert.ok(gravarRegistro(r, g));
  assert.equal(lerRegistro(g).pastas.length, 6);
  g.setItem('efcdocs:pastas', '{quebrado'); assert.equal(lerRegistro(g).pastas.length, 5);
  assert.equal(normalizar({ pastas: [{ id: 'x', nome: '' }, { id: 'y', nome: 'Ok', sigla: 'a-b!' }, { id: 'y', nome: 'Dupla' }] }).pastas.length, 1);
});

test('sigla sugerida: 3 letras da 1ª palavra; se já usada, muda', () => {
  assert.equal(siglaSugerida('Calibração'), 'CAL');
  assert.equal(siglaSugerida('de Ações'), 'ACO');
  assert.equal(siglaSugerida('Treinamentos Externos', ['TRE']), 'TEX');
  assert.equal(siglaSugerida('Tre', ['TRE']), 'TRE2');
});

test('dentro do Cwork valem as pastas dele (só as que a pessoa lê); sem a lista, as do aparelho', () => {
  const r = registroInicial();
  const login = { uid: 'u', pastas: [{ nome: 'Etiquetas', ler: true, salvar: true }, { nome: 'Fichas e custódias', ler: false }, { nome: 'Formulários', ler: true, salvar: false }] };
  const v = pastasEmVigor(r, login);
  assert.equal(v.doCwork, true);
  assert.deepEqual(v.lista.map((p) => p.nome), ['Etiquetas', 'Formulários']);
  assert.equal(v.lista[1].salvar, false);
  assert.equal(pastasEmVigor(r, { uid: 'u' }).doCwork, false);
  assert.equal(pastasEmVigor(r, null).lista.length, 5);
});

test('lançamentos da pasta: pelo campo lanc.pasta', () => {
  const f = [{ id: 'a', lanc: { pasta: 'p-tre' } }, { id: 'b' }, { id: 'c', lanc: { pasta: 'p-ave' } }];
  assert.deepEqual(lancamentosDa(f, 'p-tre').map((x) => x.id), ['a']);
});

test('permissões: Principal e Estrela criam, renomeiam, arquivam e excluem; Secundário e Visitante não', () => {
  for (const a of ['pasta.criar', 'pasta.renomear', 'pasta.arquivar', 'pasta.excluir']) {
    assert.equal(pode('admin', a), true, a); assert.equal(pode('editor', a), true, a);
    assert.equal(pode('operador', a), false, a); assert.equal(pode('leitor', a), false, a);
  }
});
