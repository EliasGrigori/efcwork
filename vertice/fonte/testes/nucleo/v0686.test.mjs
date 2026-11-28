/* v0.6.86 · cada arquivo mora num lugar só (pedido do Elias, 28/11/2026 12:51; respostas 12:5x).
   Mover para a rede tira das abas de edição; a lixeira das abas nunca mexe na rede, e a da rede nunca mexe nas abas;
   tirar da rede sai para todos e volta como arquivo novo, só deste aparelho. Parte sem tela, com a nuvem falsa. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarBanco, bancoNaMemoria } from '../../src/nucleo/banco.js';
import { criarSincronia, filaNoAparelho, PASTAS_NUVEM } from '../../src/nucleo/sincroniza.js';
import { ativos, naLixeira } from '../../src/nucleo/modelo.js';
import { deEdicao, comoTirar, tirarDaRede, ABA_DE_EDICAO } from '../../src/nucleo/separar.js';

function nuvemFalsa() {
  const docs = new Map();
  return {
    docs,
    remoto: {
      listar: async () => [...docs.values()].map((d) => ({ id: d.ficha.id, versao: d.versao, status: d.ficha.status || '' })),
      ler: async (id) => { const d = docs.get(id); return d ? structuredClone(d) : null; },
      gravar: async ({ ficha, pacote }, esperada) => {
        if (!PASTAS_NUVEM.includes(ficha.pastaNome)) throw new Error('Só sobe arquivo numa das 5 pastas.');
        const a = docs.get(ficha.id), cur = a ? a.versao : 0;
        if (cur !== esperada) return { conflito: true };
        docs.set(ficha.id, structuredClone({ ficha, pacote, versao: cur + 1 }));
        return { ok: true, versao: cur + 1 };
      },
    },
  };
}
const guarda = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) }; };
const arq = (id, extra = {}) => ({ ficha: { id, nome: 'Arquivo ' + id, tipo: 'planilha', status: 'rascunho', ...extra }, conteudo: { abas: [{ nome: 'A', celulas: { A1: { v: id } } }] } });
const espere = (ms) => new Promise((r) => setTimeout(r, ms));
async function doisAparelhos() {
  const n = nuvemFalsa();
  const eu = criarBanco({ backend: bancoNaMemoria() }), outro = criarBanco({ backend: bancoNaMemoria() });
  const s1 = criarSincronia({ banco: eu, remoto: n.remoto, fila: filaNoAparelho(guarda(), 'a'), podeSalvar: true, espera: 5 });
  const s2 = criarSincronia({ banco: outro, remoto: n.remoto, fila: filaNoAparelho(guarda(), 'b'), podeSalvar: true, espera: 5 });
  return { n, eu, outro, s1, s2 };
}
/* o que as telas mostram (mesmos filtros de paginas.jsx e internos.jsx) */
const abas = (fichas, tipo = 'planilha') => ativos(fichas).filter((f) => f.tipo === tipo && deEdicao(f)).map((f) => f.id);
const internos = (fichas) => ativos(fichas).filter((f) => f.pastaNome && f.tipo !== 'pdf').map((f) => f.id);

test('as abas de edição mostram só o que não está em pasta (nem PDF)', () => {
  assert.equal(deEdicao({ tipo: 'planilha' }), true);
  assert.equal(deEdicao({ tipo: 'planilha', pastaNome: 'Etiquetas' }), false);
  assert.equal(deEdicao({ tipo: 'postits', pastaNome: 'Recebidos do Cwork' }), false);
  assert.equal(deEdicao({ tipo: 'pdf' }), false);
  assert.equal(deEdicao(null), false);
  assert.deepEqual(ABA_DE_EDICAO, { planilha: 'Planilhas', docx: 'Documentos', postits: 'Quadros' });
});

test('mover para Documentos internos tira das abas de edição: fica só lá', async () => {
  const banco = criarBanco({ backend: bancoNaMemoria() });
  await banco.salvar(arq('a'), 'criou'); await banco.salvar(arq('b'), 'criou');
  assert.deepEqual(abas(await banco.fichas()).sort(), ['a', 'b']);
  await banco.mudarFicha('a', { pastaNome: 'Fichas e custódias', codigo: 'FIC-01' }, 'documento interno');
  const f = await banco.fichas();
  assert.deepEqual(abas(f), ['b'], 'saiu de Planilhas');
  assert.deepEqual(internos(f), ['a'], 'está em Documentos internos');
});

test('o que já estava nos dois lugares (antes da v0.6.86) fica só na rede, sem perder nada', async () => {
  const banco = criarBanco({ backend: bancoNaMemoria() });
  await banco.salvar(arq('x', { pastaNome: 'Etiquetas', nuvem: { versao: 3 } }), 'criou');
  const f = await banco.fichas();
  assert.deepEqual(abas(f), []); assert.deepEqual(internos(f), ['x']);
  assert.equal((await banco.abrir('x')).conteudo.abas[0].celulas.A1.v, 'x');
});

test('lixeira nas abas de edição não mexe na rede (o arquivo da rede nem está lá)', async () => {
  const { n, eu, outro, s1, s2 } = await doisAparelhos();
  await eu.salvar(arq('rede', { pastaNome: 'Fichas e custódias' }), 'criou');
  await eu.salvar(arq('meu'), 'criou');
  await s1.iniciar(); await s2.iniciar();
  /* o único que dá para mandar à lixeira pela lista Planilhas é o "meu" */
  assert.deepEqual(abas(await eu.fichas()), ['meu']);
  await eu.mandarParaLixeira('meu'); await espere(30); await s1.enviar();
  assert.equal(n.docs.has('meu'), false, 'o arquivo das abas nunca vai para a nuvem');
  assert.equal(n.docs.get('rede').ficha.status, 'rascunho', 'o da rede continua');
  await s2.puxar();
  assert.deepEqual(internos(await outro.fichas()), ['rede'], 'a outra pessoa ainda vê o documento');
});

test('lixeira na rede não mexe nas abas de edição', async () => {
  const { n, eu, outro, s1, s2 } = await doisAparelhos();
  await eu.salvar(arq('rede', { pastaNome: 'Etiquetas' }), 'criou');
  await eu.salvar(arq('meu'), 'criou');
  await s1.iniciar(); await s2.iniciar();
  await outro.mandarParaLixeira('rede'); await espere(30); await s2.enviar(); /* excluído na rede por outra pessoa */
  assert.equal(n.docs.get('rede').ficha.status, 'lixeira');
  await s1.puxar();
  const f = await eu.fichas();
  assert.deepEqual(abas(f), ['meu'], 'as abas de edição continuam iguais');
  assert.deepEqual(internos(f), [], 'saiu da rede');
});

test('tirar da rede: arquivo novo nas abas, o da rede vai para a lixeira de todos', async () => {
  const { n, eu, outro, s1, s2 } = await doisAparelhos();
  await eu.salvar(arq('rede', { pastaNome: 'Fichas e custódias', codigo: 'FIC-02' }), 'criou');
  await s1.iniciar(); await s2.iniciar();
  const antes = (await eu.backend.um('rede')).ficha;
  assert.equal(comoTirar(antes, true, true).como, 'copia');
  const novo = await tirarDaRede({ banco: eu, id: 'rede', autor: 'Elias' });
  assert.notEqual(novo.id, 'rede', 'outro id: nada da rede chega nele');
  assert.equal(novo.nome, 'Arquivo rede');
  assert.equal(novo.pastaNome, undefined); assert.equal(novo.codigo, undefined); assert.equal(novo.nuvem, undefined);
  assert.equal((await eu.abrir(novo.id)).conteudo.abas[0].celulas.A1.v, 'rede', 'mesmo conteúdo');
  await espere(30); await s1.enviar();
  assert.equal(n.docs.get('rede').ficha.status, 'lixeira', 'saiu da rede para todos');
  assert.equal(n.docs.has(novo.id), false, 'o novo não sobe');
  let f = await eu.fichas();
  assert.deepEqual(abas(f), [novo.id]); assert.deepEqual(internos(f), []);
  assert.deepEqual(naLixeira(f).map((x) => x.id), ['rede'], 'na Lixeira, Restaurar devolve à rede');
  await s2.puxar();
  assert.deepEqual(internos(await outro.fichas()), [], 'sumiu da rede da outra pessoa');
  /* depois: apagar o da rede para sempre não leva o arquivo novo */
  await eu.excluirDeVez('rede');
  f = await eu.fichas();
  assert.deepEqual(abas(f), [novo.id]);
});

test('tirar da rede com o arquivo aberto leva o que está na tela', async () => {
  const banco = criarBanco({ backend: bancoNaMemoria() });
  await banco.salvar(arq('r', { pastaNome: 'Etiquetas', nuvem: { versao: 1 } }), 'criou');
  const tela = { abas: [{ nome: 'A', celulas: { A1: { v: 'mudei agora' } } }] };
  const novo = await tirarDaRede({ banco, id: 'r', conteudo: tela, autor: 'Elias' });
  assert.equal((await banco.abrir(novo.id)).conteudo.abas[0].celulas.A1.v, 'mudei agora');
  tela.abas[0].celulas.A1.v = 'depois'; /* cópia: mexer na tela não muda o gravado */
  assert.equal((await banco.abrir(novo.id)).conteudo.abas[0].celulas.A1.v, 'mudei agora');
});

test('como tirar: quem salva no Cwork tira da rede; o que nunca subiu só muda de lugar; fora do Cwork o que subiu fica bloqueado', () => {
  assert.equal(comoTirar({ pastaNome: 'Recebidos do Cwork' }, true, true).como, 'mover');
  assert.equal(comoTirar({ pastaNome: 'Etiquetas' }, false, false).como, 'mover', 'fora do Cwork, nunca subiu: não há rede');
  assert.equal(comoTirar({ pastaNome: 'Etiquetas' }, true, true).como, 'copia', 'quem salva: vai subir, tira como da rede');
  assert.equal(comoTirar({ pastaNome: 'Etiquetas' }, true, false).como, 'mover', 'quem não salva nunca sobe: devolve às abas (revisor, defeito 3)');
  const subiu = { pastaNome: 'Etiquetas', nuvem: { versao: 2 } };
  assert.deepEqual(comoTirar(subiu, false, true), { como: 'bloqueado', motivo: 'Para tirar da rede, abra o Vértice pelo Cwork.' }, 'revisor, defeito 2');
  assert.equal(comoTirar(subiu, true, false).como, 'bloqueado');
  assert.match(comoTirar(subiu, true, false).motivo, /Administrador ou o Líder/);
  assert.equal(comoTirar(subiu, true, true).como, 'copia');
});

test('tirar da rede logo depois de outra pessoa salvar: a lixeira vence, sem cópia em conflito, sem perder a gravação dela (revisor, defeito 1)', async () => {
  const { n, eu, outro, s1, s2 } = await doisAparelhos();
  await eu.salvar(arq('X', { pastaNome: 'Fichas e custódias' }), 'criou');
  await s1.iniciar(); await s2.iniciar();
  /* B salva por cima na rede (versão 2); A ainda conhece a versão 1 */
  const rb = await outro.abrir('X'); rb.conteudo.abas[0].celulas.A1.v = 'gravado por B';
  await outro.salvar(rb, 'salvou'); await espere(30); await s2.enviar();
  assert.equal(n.docs.get('X').versao, 2);
  const novo = await tirarDaRede({ banco: eu, id: 'X', autor: 'A' });
  await espere(30); const r = await s1.enviar();
  assert.deepEqual(r.conflitos, [], 'sem cópia em conflito');
  assert.equal(n.docs.get('X').ficha.status, 'lixeira', 'saiu da rede para todos');
  assert.equal(n.docs.get('X').versao, 3);
  const f = await eu.fichas();
  assert.deepEqual(internos(f), [], 'não volta para Documentos internos');
  assert.deepEqual(f.filter((x) => /conflito/.test(x.nome)), [], 'nenhuma cópia em conflito no aparelho');
  assert.deepEqual(abas(f), [novo.id]);
  assert.equal((await eu.abrir('X')).conteudo.abas[0].celulas.A1.v, 'gravado por B', 'na lixeira fica o que B gravou: Restaurar não perde nada');
  await s2.puxar();
  assert.deepEqual(internos(await outro.fichas()), [], 'sumiu da rede de B');
});

test('mandar para a lixeira em Documentos internos com a nuvem mais nova: a lixeira vence também', async () => {
  const { n, eu, outro, s1, s2 } = await doisAparelhos();
  await eu.salvar(arq('Y', { pastaNome: 'Etiquetas' }), 'criou');
  await s1.iniciar(); await s2.iniciar();
  const rb = await outro.abrir('Y'); await outro.salvar(rb, 'salvou'); await espere(30); await s2.enviar();
  await eu.mandarParaLixeira('Y'); await espere(30); await s1.enviar();
  assert.equal(n.docs.get('Y').ficha.status, 'lixeira');
  assert.deepEqual((await eu.fichas()).map((x) => x.id), ['Y'], 'sem cópia');
});

test('tirar da rede sem o documento no aparelho: erro, nada muda', async () => {
  const banco = criarBanco({ backend: bancoNaMemoria() });
  await assert.rejects(() => tirarDaRede({ banco, id: 'nao-tem', autor: 'Elias' }), /não está mais/);
  assert.deepEqual(await banco.fichas(), []);
});
