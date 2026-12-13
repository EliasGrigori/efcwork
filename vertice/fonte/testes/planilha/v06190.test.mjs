/* v0.6.190 (etapa 0.8.7, F197): a frase da regra da Validação de dados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fraseDaValidacao, itensDaLista } from '../../src/planilha/validacaoFrase.js';

test('lista escrita: um item, alguns itens e muitos itens', () => {
  assert.equal(fraseDaValidacao({ t: 'list', itens: 'Conforme' }).regra, 'Só aceita "Conforme".');
  assert.equal(fraseDaValidacao({ t: 'list', itens: 'Conforme\nNão conforme\nNão se aplica' }).regra, 'Só aceita um destes itens: Conforme, Não conforme ou Não se aplica.');
  assert.equal(fraseDaValidacao({ t: 'list', itens: 'A;B;C;D;E;F;G;H' }).regra, 'Só aceita um destes 8 itens: A, B, C, D, E e mais 3.');
  assert.match(fraseDaValidacao({ t: 'list', itens: '  ' }).regra, /falta escrever os itens/);
  assert.deepEqual(itensDaLista('a\n\n b ;c,'), ['a', 'b', 'c']);
});
test('lista de uma faixa ou de um nome', () => {
  assert.equal(fraseDaValidacao({ t: 'list', origem: 'faixa', faixa: '=Apoio!$A$2:$A$20' }).regra, 'Só aceita um item da lista que está em Apoio!$A$2:$A$20.');
  assert.match(fraseDaValidacao({ t: 'list', origem: 'faixa', faixa: '' }).regra, /falta dizer a faixa/);
});
test('números, datas, horas e tamanho do texto com cada jeito de comparar', () => {
  assert.equal(fraseDaValidacao({ t: 'whole', op: 'between', a: '1', b: '10' }).regra, 'Só aceita número inteiro entre 1 e 10.');
  assert.equal(fraseDaValidacao({ t: 'decimal', op: 'greaterThanOrEqual', a: '0,5' }).regra, 'Só aceita número de 0,5 para cima.');
  assert.equal(fraseDaValidacao({ t: 'decimal', op: 'notBetween', a: '5', b: '9' }).regra, 'Só aceita número fora de 5 até 9.');
  assert.equal(fraseDaValidacao({ t: 'date', op: 'lessThan', a: '31/12/2026' }).regra, 'Só aceita data antes de 31/12/2026.');
  assert.equal(fraseDaValidacao({ t: 'time', op: 'between', a: '07:00', b: '' }).regra, 'Só aceita hora entre 07:00 e ….');
  assert.equal(fraseDaValidacao({ t: 'textLength', op: 'lessThanOrEqual', a: '20' }).regra, 'Só aceita texto com tamanho até 20 letras.');
  assert.equal(fraseDaValidacao({ t: 'custom', a: 'CONT.SE($B$2:$B$9;B2)=1' }).regra, 'Só aceita o que fizer a fórmula =CONT.SE($B$2:$B$9;B2)=1 dar VERDADEIRO.');
});
test('célula vazia e o que acontece quando digitam outra coisa', () => {
  const f = (x) => fraseDaValidacao({ t: 'whole', a: '1', b: '2', ...x });
  assert.equal(f({ vz: true }).vazio, 'A célula vazia também vale.');
  assert.equal(f({ vz: false }).vazio, 'A célula vazia não vale.');
  assert.equal(f({ ee: 'stop' }).erro, 'Se digitarem outra coisa, o valor não entra.');
  assert.match(f({ ee: 'warning' }).erro, /pergunta se quer continuar/);
  assert.match(f({ ee: 'information' }).erro, /só um recado/);
  assert.match(f({ me: false }).erro, /Circular dados inválidos/);
  assert.deepEqual(fraseDaValidacao({ t: 'any', mi: true }), { regra: 'Aceita qualquer valor; só mostra o aviso ao selecionar a célula.', vazio: '', erro: '' });
});
