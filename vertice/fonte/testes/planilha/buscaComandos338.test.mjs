/* v0.6.338: comando novo não toma, na busca, o lugar do comando de sempre */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { buscarComandos } from '../../src/nucleo/comandos.js';
test('a busca continua achando o de sempre, e o novo pelo nome dele', () => {
  for (const [t, id] of [['Filtro', 'dados.filtrar'], ['filtro avançado', 'dados.avancado'], ['análise de dados', 'dados.analise'], ['Dividir', 'exibir.dividirVista'], ['Solver', 'dados.solver'], ['Ícones', 'inserir.iconePl']]) assert.equal(buscarComandos(t, 'planilha')[0].id, id, t);
  assert.match(buscarComandos('fonte', 'planilha')[0].nome, /Fonte e tamanho/); assert.match(buscarComandos('word', 'planilha')[0].nome, /Novo documento/);
});
