/* Testes da v0.6.173 (0.8.2b): o "Página X de Y" do Word (campo composto) no cabeçalho e no rodapé. Falha na v0.6.172. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { camposDePagina } from '../../src/documento/camposPagina.js';

const r = (x) => ({ tipo: 'ilha', bruto: `<w:r>${x}</w:r>` });
const t = (texto) => ({ tipo: 'texto', texto });
const campo = (instr, ...res) => [r('<w:fldChar w:fldCharType="begin"/>'), r(`<w:instrText xml:space="preserve"> ${instr} </w:instrText>`), r('<w:fldChar w:fldCharType="separate"/>'), ...res, r('<w:fldChar w:fldCharType="end"/>')];

test('v0.6.173: "Página X de Y" com o número guardado: o 1.º trecho do resultado vira o número; o resto some', () => {
  const itens = [t('Página '), ...campo('PAGE \\* MERGEFORMAT', t('1')), t(' de '), ...campo('NUMPAGES', t('1'), t('0'))];
  const m = camposDePagina(itens);
  assert.equal(m.get(4), 'pagina');
  assert.equal(m.get(10), 'total');
  assert.equal(m.get(11), 'oculto');
  assert.equal(m.has(0), false, 'o texto de fora do campo fica como está');
  assert.equal(m.has(6), false);
});

test('v0.6.173: campo sem resultado guardado ganha o número no fim; outros campos (DATE) e campo dentro de campo não mudam', () => {
  const sem = [r('<w:fldChar w:fldCharType="begin"/>'), r('<w:instrText> PAGE </w:instrText>'), r('<w:fldChar w:fldCharType="end"/>')];
  assert.equal(camposDePagina(sem).get(2), 'paginaFim');
  assert.equal(camposDePagina(campo('DATE \\@ "dd/MM/yyyy"', t('10/12/2026'))).size, 0);
  const dentro = [r('<w:fldChar w:fldCharType="begin"/>'), r('<w:instrText> IF </w:instrText>'), ...campo('PAGE', t('3')), r('<w:fldChar w:fldCharType="separate"/>'), t('x'), r('<w:fldChar w:fldCharType="end"/>')];
  assert.equal([...camposDePagina(dentro).values()].length, 0, 'o PAGE de dentro do IF fica com o resultado do IF');
  assert.equal(camposDePagina(campo('SECTIONPAGES', t('2'))).get(3), 'total');
});
