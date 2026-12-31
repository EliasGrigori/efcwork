import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js'; import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js'; import { Motor } from '../../src/planilha/motor.js'; import { normalizarPlanilha } from '../../src/planilha/modelo.js';
import { assuntoDe, compararPlanilhas, linhasDoRelatorio } from '../../src/planilha/compararPlanilhas.js'; import { juntarFaixas, nomeDaCor, txtFaixa } from '../../src/planilha/compararVista.js';
const le = async (n) => normalizarPlanilha((await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url))))).conteudo);
const linhas = (r) => linhasDoRelatorio(r).map((l) => l.slice(1).join(' | '));
test('v0.6.306: formato, mescladas, escondidas, regra de cor, comentários, gráficos e imagem, com uma linha inserida no meio', async () => {
  const r = await compararPlanilhas(await le('amostra-comparar-vista-antes.xlsx'), await le('amostra-comparar-vista-depois.xlsx')), l = linhas(r);
  assert.deepEqual(l, [
    'Linha 3 | Linha nova |  | Reservatório · 0,9 · 7 · 0,7 · 97,0%',
    'A1:E1 | Formato | fundo azul claro; letra preta | fundo verde escuro; letra branca', 'A2, A4:A6 | Formato | alinhamento automático | no centro', 'E2, E4:E6 | Formato | formato Porcentagem | formato 0,0%', 'B4 | Formato | sem negrito; sem itálico; letra preta | negrito; itálico; letra vermelha',
    'A9:E9 | Células mescladas | A9:C9 | A9:E9', 'Coluna D | Escondida ou à mostra | à mostra | escondida', 'B2:B6 | Regra de cor | Valor da célula menor que 0,5 | Valor da célula menor que 0,8',
    'C2 | Comentário novo |  | Beto: Eletrodo novo', 'B4 | Comentário | Ana: Conferir o dosador | Ana: Dosador conferido em 10/12', 'D6 | Comentário que saiu | Ana: Refazer a leitura | ',
    'G2 | Gráfico "Cloro por ponto" | tipo colunas | tipo linhas', 'G16 | Gráfico "pH das coletas" | "pH" | "pH das coletas"', 'G30 | Gráfico novo |  | Gráfico "Turbidez"', 'A12 | Imagem | a figura de antes | outra figura']);
  const q = {}; for (const x of r.abas[0].itens) q[assuntoDe(x)] = (q[assuntoDe(x)] || 0) + 1; assert.deepEqual(q, { conteudo: 1, formato: 7, comentario: 3, objeto: 4 }); assert.equal(r.total, 15);
});
test('v0.6.306: a mesma planilha, e a mesma salva e aberta de novo, não têm diferença', async () => {
  for (const n of ['amostra-comparar-vista-depois.xlsx', 'amostra-v0610.xlsx', 'amostra-v0618.xlsx', 'amostra-qualidade.xlsx', 'amostra-formas.xlsx', 'amostra-painel-excel.xlsx', 'amostra-texto-rico.xlsx']) {
    const a = await le(n), v = normalizarPlanilha((await lerXlsx((await gravarXlsx(a, new Motor(a))).bytes)).conteudo); assert.deepEqual(linhas(await compararPlanilhas(a, await le(n))), [], n); assert.deepEqual(linhas(await compararPlanilhas(a, v)), n === 'amostra-v0610.xlsx' ? ['B1 | Valor | 2024 (número) | 2024 (texto)', 'C1 | Valor | 2025 (número) | 2025 (texto)'] : [], n + ' salva de novo'); /* título de tabela vira texto ao salvar, como no Excel */
  }
});
test('v0.6.306: faixas juntas e cor em palavras', () => {
  assert.deepEqual(juntarFaixas([[0, 0], [0, 1], [1, 0], [1, 1], [3, 0], [2, 5]]).map(txtFaixa), ['A1:B2', 'F3', 'A4']);
  assert.deepEqual(['#ffffff', '#000000', '#fff2cc', '#c00000', '#1f6e54', '#833c0b', '#7f7f7f', '#ddebf7'].map(nomeDaCor), ['branco', 'preto', 'amarelo claro', 'vermelho', 'verde escuro', 'marrom', 'cinza', 'azul claro']);
});
test('v0.6.310: parte do texto com outra letra aparece na comparação', async () => {
  const a = await le('amostra-texto-rico.xlsx'), b = await le('amostra-texto-rico.xlsx'); delete b.abas.a1.cel.A2.rt; const r = b.abas.a1.cel.B4.rt; r[1] = { ...r[1], b: 0, cor: '#c00000' };
  assert.deepEqual(linhas(await compararPlanilhas(a, b)), ['A2 | Formato | "Atenção:" negrito; "cloro" negrito, letra vermelha | texto todo com a letra da célula', 'B4 | Formato | "negrito" negrito | "negrito" letra vermelha']);
});
