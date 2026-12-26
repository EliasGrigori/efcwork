/* Vértice Docs 0.8.62 a 0.8.65 (v0.6.266 a v0.6.269): lançamentos e número único na nuvem do Cwork, lançar sem internet, pastas próprias em todos os aparelhos,
   avisos vistos na conta. Nuvem de mentira com a regra de versão do Cwork. Dados inventados. */
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { criarBanco, bancoNaMemoria } from '../../src/nucleo/banco.js'; import { criarSincronia, remotoDoCwork, filaNoAparelho, PASTAS_NUVEM } from '../../src/nucleo/sincroniza.js';
import { comRegistros, embrulhar, idNaNuvem, registroSobe, pastaPropria, juntarRegistro, juntarPdf, reservarNumero, maiorUsado, preverNumero, PASTA_BASE } from '../../src/nucleo/registrosNuvem.js';
import { numerarPendentes, numerosRepetidos, correnteDoRegistro, comNumeroNovo, partesDoNumero, numeroProvisorio } from '../../src/pastas/numerar.js'; import { numeroComRev, bloqueioRevisao, etapasDoRegistro } from '../../src/pastas/lancamento.js';
import { juntarPastas, emOrdem, reabrirComLancamento, semRepetir } from '../../src/pastas/juntarPastas.js'; import { registroInicial, criarPasta, renomearPasta, arquivarPasta, excluirPasta, pastasEmVigor, lancamentosDa } from '../../src/pastas/pastas.js';
import { acertarAjuste } from '../../src/nucleo/ajustesNuvem.js'; import { juntarVistos } from '../../src/pastas/validade.js';

function nuvem() {
  const docs = new Map(); let fora = false; const rede = () => { if (fora) throw new Error('sem internet'); };
  const porta = {
    listar: async () => { rede(); return [...docs.values()].map((d) => ({ id: d.ficha.id, versao: d.versao, pasta: d.ficha.pastaNome, nome: d.ficha.nome, status: d.ficha.status || '', codigo: d.ficha.codigo || '' })); },
    ler: async (id) => { rede(); await null; const d = docs.get(id); return d ? structuredClone(d) : null; },
    gravar: async ({ ficha, pacote }, esperada) => { rede(); assert.ok(PASTAS_NUVEM.includes(ficha.pastaNome), 'a regra só aceita as 5 pastas'); assert.ok(!/[/_]/.test(ficha.id) && ficha.id.length <= 80, ficha.id); await null; const v = docs.has(ficha.id) ? docs.get(ficha.id).versao : 0; if (v !== esperada) return { conflito: true }; docs.set(ficha.id, structuredClone({ ficha, pacote, versao: v + 1 })); return { ok: true, versao: v + 1 }; },
  };
  return { porta, docs, sair: (v = true) => { fora = v; } };
}
const guarda = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const reg = (id, numero, x = {}, f = {}) => ({ id, nome: 'Registro ' + id, tipo: 'planilha', status: 'lancado', ...f, lanc: { pasta: 'cw:Formulários', pastaNome: 'Formulários', numero, rev: 0, em: '2026-12-26T10:00:00.000Z', por: 'Ana', porId: 'u1', arquivado: null, cancelado: null, obsoleto: null, ...x } });
const aparelho = (n, opcoes = {}) => { const banco = criarBanco({ backend: bancoNaMemoria() }), remoto = comRegistros(remotoDoCwork({ nuvem: n.porta }), opcoes); return { banco, remoto, s: criarSincronia({ banco, remoto, fila: filaNoAparelho(guarda(), 'x'), podeSalvar: opcoes.podeSalvar !== false, espera: 99999, ...opcoes }) }; };
const grava = (a, ficha) => a.banco.salvar({ ficha, conteudo: { t: ficha.id } }, 'lançou');

test('o registro sobe num envelope que o Cwork não mostra e chega inteiro ao outro aparelho', async () => {
  const n = nuvem(), a = aparelho(n), b = aparelho(n); await grava(a, reg('r1', 'FOR-2026-0001')); await a.s.iniciar(); const env = n.docs.get('reg-r1');
  assert.equal(env.ficha.status, 'lixeira'); assert.equal(env.ficha.pastaNome, 'Formulários'); assert.equal(env.ficha.codigo, 'FOR-2026-0001'); assert.equal(env.ficha.registro.nuvem, undefined);
  await b.s.iniciar(); const r = await b.banco.abrir('r1'); assert.equal(r.ficha.lanc.numero, 'FOR-2026-0001'); assert.equal(r.ficha.status, 'lancado'); assert.deepEqual(r.conteudo, { t: 'r1' }); assert.equal(r.ficha.nuvem.versao, 1);
});

test('registro de pasta própria vai com o prefixo dele e quem só lê não recebe', async () => {
  const n = nuvem(), a = aparelho(n), c = aparelho(n, { podeSalvar: false }); const f = reg('r2', 'TRE-2026-0001', { pasta: 'p-tre', pastaNome: 'Treinamentos' });
  assert.ok(pastaPropria(f)); assert.equal(idNaNuvem(f), 'rgp-r2'); assert.equal(embrulhar(f).pastaNome, PASTA_BASE); await grava(a, f); await grava(a, reg('r3', 'FOR-2026-0001')); await a.s.iniciar(); await c.s.iniciar(); assert.deepEqual((await c.banco.fichas()).map((x) => x.id), ['r3']);
});

test('número único: vinte pedidos ao mesmo tempo, de dois aparelhos, dão vinte números seguidos', async () => {
  const n = nuvem(), l = await Promise.all(Array.from({ length: 20 }, (_, i) => reservarNumero({ remoto: n.porta, sigla: 'FOR', ano: 2026, quem: 'q' + i, espera: 1, tentativas: 60 })));
  assert.deepEqual(l.map((x) => x.numero).sort(), Array.from({ length: 20 }, (_, i) => 'FOR-2026-' + String(i + 1).padStart(4, '0'))); assert.equal(n.docs.get('seq-FOR-2026').ficha.dados.length, 20);
});

test('a sequência começa depois do maior número já usado, aqui ou na nuvem, e não mistura sigla nem ano', async () => {
  const fs = [reg('a', 'FOR-2026-0007'), reg('b', 'FOR-2025-0090'), reg('c', 'FLU-2026-0050'), reg('d', numeroProvisorio('FOR', 2026), { aguarda: { sigla: 'FOR', ano: 2026 } }), reg('e', 'FOR-2026-0002', { antigos: [{ numero: 'FOR-2026-0008' }] })], lista = [{ id: 'reg-z', codigo: 'FOR-2026-0011' }, { id: 'doc', codigo: 'FOR-2026-0099' }];
  assert.equal(maiorUsado(fs, [], 'FOR', 2026), 8); assert.equal(maiorUsado(fs, lista, 'FOR', 2026), 11); const n = nuvem(); assert.equal(await preverNumero({ remoto: n.porta, sigla: 'FOR', ano: 2026, minimo: 11 }), 'FOR-2026-0012'); assert.equal((await reservarNumero({ remoto: n.porta, sigla: 'FOR', ano: 2026, minimo: 11 })).numero, 'FOR-2026-0012');
});

test('sem internet: o registro espera, não sobe e não ganha revisão; depois recebe o número na ordem do lançamento', async () => {
  const n = nuvem(), a = aparelho(n), ag = { aguarda: { sigla: 'FOR', ano: 2026 } }, p = numeroProvisorio('FOR', 2026); await grava(a, reg('x2', p, { ...ag, em: '2026-12-26T11:00:00.000Z' })); await grava(a, reg('x1', p, ag)); const f = (await a.banco.fichas())[0];
  assert.equal(registroSobe(f), false); assert.equal(numeroComRev(f.lanc), 'FOR-2026 (aguardando número)'); assert.match(bloqueioRevisao([], f), /espera o número/); await a.s.iniciar(); assert.equal(n.docs.size, 0);
  const res = (s, y) => reservarNumero({ remoto: n.porta, sigla: s, ano: y }); n.sair(); assert.deepEqual((await numerarPendentes({ banco: a.banco, reservar: res })).feitos, []); n.sair(false);
  assert.deepEqual((await numerarPendentes({ banco: a.banco, reservar: res })).feitos.map((x) => [x.id, x.numero]), [['x1', 'FOR-2026-0001'], ['x2', 'FOR-2026-0002']]); await a.s.iniciar(); assert.ok(n.docs.has('reg-x1') && n.docs.has('reg-x2')); assert.equal((await a.banco.abrir('x1')).ficha.lanc.aguarda, undefined);
});

test('números repetidos: só o mais novo é marcado; o número novo vale para as revisões dele e o antigo fica no histórico', () => {
  const v = reg('v', 'FOR-2026-0001'), o = reg('o', 'FOR-2026-0001', { em: '2026-12-20T10:00:00.000Z', obsoleto: { em: 'x', por: 'B', novo: 'n', rev: 1 } }, { status: 'obsoleto' }), nv = reg('n', 'FOR-2026-0001', { em: '2026-12-27T10:00:00.000Z', rev: 1, substitui: 'o' }), l = [v, o, nv, reg('k', 'FOR-2026-0002')];
  const r = numerosRepetidos(l); assert.deepEqual([...r.keys()], ['n']); assert.equal(r.get('n').id, 'v'); assert.deepEqual(correnteDoRegistro(l, nv).map((x) => x.id), ['n', 'o']); assert.deepEqual(correnteDoRegistro(l, v).map((x) => x.id), ['v']);
  const m = comNumeroNovo(nv, 'FOR-2026-0003', { nome: 'Bia' }, '2026-12-28T10:00:00.000Z'); assert.equal(m.lanc.numero, 'FOR-2026-0003'); assert.equal(m.lanc.antigos[0].numero, 'FOR-2026-0001'); assert.ok(etapasDoRegistro({ ...nv, ...m }).some((e) => e.txt === 'Era FOR-2026-0001')); assert.deepEqual(partesDoNumero('AUD2-2026-0012'), { sigla: 'AUD2', ano: 2026 }); assert.equal(partesDoNumero('x'), null);
});

test('o mesmo registro mudado nos dois lados junta as mudanças, sem cópia em conflito', async () => {
  const n = nuvem(), a = aparelho(n), b = aparelho(n); await grava(a, reg('r9', 'FOR-2026-0001')); await a.s.iniciar(); await b.s.iniciar();
  const c = { em: '2026-12-26T12:00:00.000Z', por: 'Ana', motivo: 'pasta errada' }, fa = (await a.banco.abrir('r9')).ficha, fb = (await b.banco.abrir('r9')).ficha; await a.banco.mudarFicha('r9', { status: 'cancelado', cancelado: true, motivo: c.motivo, lanc: { ...fa.lanc, cancelado: c } }); await b.banco.mudarFicha('r9', { lanc: { ...fb.lanc, arquivado: { em: '2026-12-26T12:01:00.000Z', por: 'Bia' } } }); await a.s.enviar(); await b.s.enviar(); await a.s.puxar();
  for (const x of [a, b]) { const l = await x.banco.fichas(); assert.equal(l.length, 1); assert.equal(l[0].status, 'cancelado'); assert.equal(l[0].motivo, 'pasta errada'); assert.ok(l[0].lanc.arquivado); }
  assert.equal(juntarRegistro({ id: 1 }, reg('q', 'A-2026-0001')), null);
});

test('PDF igual com a ficha mudada nos dois lados: vale a mais nova e a renovação não se perde; conteúdo diferente segue como cópia', () => {
  const p = { fmt: 'gzip', dados: 'QUJD' }, a = { ficha: { id: 'p', tipo: 'pdf', nome: 'A', pastaNome: 'Formulários', alteradoEm: '2026-12-26T10', substituido: { em: '2', novo: 'z' } }, pacote: p }, b = { ficha: { id: 'p', tipo: 'pdf', nome: 'B', pastaNome: 'Formulários', alteradoEm: '2026-12-26T11' }, pacote: { ...p } };
  const j = juntarPdf(a, b); assert.equal(j.nome, 'B'); assert.equal(j.substituido.novo, 'z'); assert.equal(juntarPdf(a, { ...b, pacote: { fmt: 'gzip', dados: 'outro' } }), null); assert.equal(juntarPdf({ ...a, ficha: { ...a.ficha, tipo: 'planilha' } }, b), null);
});

test('pastas próprias: juntar dá o mesmo resultado em qualquer ordem, guarda as mudanças dos dois e separa nomes repetidos', () => {
  const r0 = registroInicial(), q = { nome: 'Ana' }, a1 = criarPasta(r0, { nome: 'Auditorias', sigla: 'AUD' }, q, '2026-12-26T10:00:00.000Z'), a = renomearPasta(a1.r, 'p-tre', { nome: 'Treinamento', sigla: 'TRE' }, q, '2026-12-26T10:05:00.000Z').r, b1 = criarPasta(r0, { nome: 'auditorias', sigla: 'AUD' }, { nome: 'Bia' }, '2026-12-26T10:01:00.000Z'), b = arquivarPasta(b1.r, 'p-tre', { nome: 'Bia' }, '2026-12-26T10:09:00.000Z').r;
  const x = juntarPastas(a, b), y = juntarPastas(b, a); assert.deepEqual(x, y); assert.deepEqual(juntarPastas(x, a), x); assert.deepEqual(juntarPastas(b, x), x); const nomes = x.pastas.map((p) => p.nome + '/' + p.sigla); assert.ok(nomes.includes('Auditorias/AUD') && nomes.includes('auditorias (2)/AUD2'), nomes.join()); assert.ok(x.pastas.find((p) => p.id === 'p-tre').arquivada); assert.equal(x.pastas.find((p) => p.id === 'p-tre').eventos.length, 3); assert.deepEqual(emOrdem(semRepetir(x)), x);
});

test('pasta excluída que recebeu lançamento de outro aparelho volta; vista do Cwork junta as 5 e as próprias', () => {
  const r = excluirPasta(registroInicial(), 'p-ave', 'criada por engano', { nome: 'Ana' }, 0, '2026-12-26T10:00:00.000Z').r, fs = [reg('w', 'AVE-2026-0001', { pasta: 'p-ave' })]; assert.equal(reabrirComLancamento(r, []), r); assert.equal(reabrirComLancamento(r, fs).pastas.find((p) => p.id === 'p-ave').excluida, null);
  const cinco = PASTAS_NUVEM.map((nome) => ({ nome, ler: true, editar: true, salvar: true })), v = pastasEmVigor(registroInicial(), { pastas: cinco, proprias: true }), s = pastasEmVigor(registroInicial(), { pastas: cinco });
  assert.equal(s.lista.length, 5); assert.deepEqual(v.lista.slice(5).map((p) => p.nome), ['Treinamentos', 'Avaliação de Eficácia', 'Documentos Internos']); const f = v.lista.find((p) => p.nome === 'Formulários'); assert.deepEqual(f.tambem, ['p-for']); assert.equal(lancamentosDa([reg('1', 'a'), reg('2', 'b', { pasta: 'p-for' })], f).length, 2); assert.equal(new Set(v.lista.map((p) => p.sigla)).size, v.lista.length);
});

test('o ajuste sobe só quando muda, junta quando os dois mudaram e quem só lê não grava', async () => {
  const n = nuvem(), g1 = guarda(), g2 = guarda(); let a = {}, b = {}; const roda = async (ler, gravar, g, podeSalvar = true) => acertarAjuste({ remoto: n.porta, lista: await n.porta.listar(), id: 'cfg-vistos-u1', nome: 'Vistos', local: { ler, gravar }, junta: juntarVistos, comeco: {}, podeSalvar, guarda: g }), A = (p) => roda(() => a, (v) => { a = v; }, g1, p), B = () => roda(() => b, (v) => { b = v; }, g2);
  assert.equal(await A(), 'igual'); assert.equal(n.docs.size, 0); a = { d1: '60' }; assert.equal(await A(false), 'igual'); assert.equal(await A(), 'enviou'); assert.equal(await A(), 'igual'); assert.equal(n.docs.get('cfg-vistos-u1').versao, 1);
  b = { d2: '30' }; await B(); assert.deepEqual(b, { d1: '60', d2: '30' }); a = { d1: '7' }; await A(); assert.deepEqual(a, { d1: '7', d2: '30' }); await B(); assert.deepEqual(b, { d1: '7', d2: '30' }); const v = n.docs.get('cfg-vistos-u1').versao; await A(); await B(); assert.equal(n.docs.get('cfg-vistos-u1').versao, v, 'parou de gravar');
});
