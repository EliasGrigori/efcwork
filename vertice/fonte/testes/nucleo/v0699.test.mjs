/* Testes da v0.6.99: pastas() do Cwork (quem lê e quem salva em cada uma das 5 pastas). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lerPastas, pastaVisivel, podeSalvarNaPasta, lerLogin } from '../../src/nucleo/loginCwork.js';

const PASTAS = [{ nome: 'Etiquetas', ler: true, editar: true, salvar: false }, { nome: 'Fichas e custódias', ler: false, editar: false, salvar: false }, { nome: 'Formulários', ler: true, editar: true, salvar: true }];

test('lerPastas: sem a porta, sem pastas() ou com lista vazia, nada muda (null)', () => {
  assert.equal(lerPastas(null), null); assert.equal(lerPastas({}), null); assert.equal(lerPastas({ pastas: () => [] }), null);
  assert.equal(lerPastas({ pastas: () => { throw new Error('x'); } }), null);
  assert.deepEqual(lerPastas({ pastas: () => [{ nome: 'Etiquetas', ler: 1, salvar: 0 }] }), [{ nome: 'Etiquetas', ler: true, editar: false, salvar: false }]);
});

test('pastaVisivel: só as que a pessoa lê; pasta que o Cwork não conhece continua visível; sem lista, tudo visível', () => {
  const lg = { uid: 'u', pastas: PASTAS };
  assert.equal(pastaVisivel(lg, 'Etiquetas'), true); assert.equal(pastaVisivel(lg, 'Fichas e custódias'), false);
  assert.equal(pastaVisivel(lg, 'Recebidos do Cwork'), true); assert.equal(pastaVisivel(null, 'Fichas e custódias'), true);
});

test('podeSalvarNaPasta: precisa salvar no Cwork e a pasta dizer salvar', () => {
  const lg = { uid: 'u', pastas: PASTAS };
  assert.equal(podeSalvarNaPasta(lg, 'Formulários'), true); assert.equal(podeSalvarNaPasta(lg, 'Etiquetas'), false);
  assert.equal(podeSalvarNaPasta(lg, 'Formulários', false), false); assert.equal(podeSalvarNaPasta(null, 'Etiquetas'), true);
});

test('lerLogin traz as pastas da porta do Cwork', () => {
  const win = { parent: { CworkPonteVertice: { versao: 1, usuario: () => ({ uid: 'u1', nome: 'Teste', perfil: 'principal', salvar: true }), pastas: () => PASTAS } } };
  const l = lerLogin(win); assert.equal(l.pastas.length, 3); assert.equal(l.pastas[1].ler, false);
});
