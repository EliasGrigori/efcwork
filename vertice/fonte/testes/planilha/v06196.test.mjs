/* v0.6.196 (etapa 0.8.9, R51): Avaliar Fórmula troca cada endereço pelo valor da célula, como no Excel. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trocarRefsPorValores } from '../../src/planilha/avaliarFormula.js';
import { PorId } from '../../src/nucleo/comandos.js';
import { DESCRICAO as DICAS } from '../../src/nucleo/dicas.js';

const vals = { C3: '5', D3: '7', $B$2: '10', "'Aba 2'!A1": '3', 'Custos!B4': '2,5' };
const v = (r) => (r in vals ? vals[r] : null);
test('Avaliar Fórmula: endereços soltos viram o valor; faixas, funções e textos ficam', () => {
  assert.equal(trocarRefsPorValores('C3+D3*2', v), '5+7*2');
  assert.equal(trocarRefsPorValores('SOMA(C3:D3)+C3', v), 'SOMA(C3:D3)+5');
  assert.equal(trocarRefsPorValores('$B$2*Custos!B4', v), '10*2,5');
  assert.equal(trocarRefsPorValores("'Aba 2'!A1+1", v), '3+1');
  assert.equal(trocarRefsPorValores('SE(C3>1;"C3 ok";LOG10(D3))', v), 'SE(5>1;"C3 ok";LOG10(7))');
  assert.equal(trocarRefsPorValores('Z99+1', v), 'Z99+1');
});
test('Auditoria de Fórmulas e Cálculo: os comandos com os nomes do Excel, atalhos e dicas', () => {
  const nomes = { 'formula.rastrearPrecedentes': 'Rastrear Precedentes', 'formula.rastrearDependentes': 'Rastrear Dependentes', 'formula.removerSetas': 'Remover Setas', 'formula.mostrarFormulas': 'Mostrar Fórmulas', 'formula.avaliar': 'Avaliar Fórmula', 'formula.calcularAgora': 'Calcular Agora', 'formula.inserir': 'Inserir Função', 'formula.nome': 'Definir Nome', 'formula.nomes': 'Gerenciador de Nomes' };
  for (const [id, n] of Object.entries(nomes)) { assert.equal(PorId[id] && PorId[id].nome, n, id); assert.ok(DICAS[id], 'sem dica: ' + id); }
  assert.equal(PorId['formula.mostrarFormulas'].atalho, 'Ctrl+`', "Ctrl+' já copia a fórmula da célula de cima");
  assert.equal(PorId['formula.calcularAgora'].atalho, 'F9');
});
test('Mostrar Fórmulas vai e volta no arquivo do Excel (showFormulas)', async () => {
  const { normalizarPlanilha, planilhaVazia } = await import('../../src/planilha/modelo.js');
  const { gravarXlsx } = await import('../../src/planilha/xlsx/gravar.js');
  const { lerXlsx } = await import('../../src/planilha/xlsx/ler.js');
  const { lerZip } = await import('../../src/planilha/xlsx/zip.js');
  const c = normalizarPlanilha(planilhaVazia()); const a = c.abas[c.ordem[0]]; a.verF = 1; a.cel.A1 = { v: 2 };
  const { bytes } = await gravarXlsx(c, null, {});
  assert.match(await (await lerZip(bytes)).texto('xl/worksheets/sheet1.xml'), /showFormulas="1"/);
  const v = (await lerXlsx(bytes, {})).conteudo;
  assert.equal(v.abas[v.ordem[0]].verF, 1);
});
