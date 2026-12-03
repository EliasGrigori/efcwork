/* Documento · v0.6.108 (5ª parte da v0.7.0): janela Parágrafo, Configurar Página e bibliotecas de listas, sem navegador. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as F from '../../src/documento/formatar.js';
import { garantirLista, tipoDaLista } from '../../src/documento/partesDoc.js';
import { lerEstilos } from '../../src/documento/estilos.js';

const E = lerEstilos({});
test('janela Parágrafo: grava só o que mudou, no lugar do Word', () => {
  const p = F.PARAGRAFO(E, { esq: 1.5, especial: 'primeira', por: 1.25, entre: 'exatamente', em: 18, manterProx: true })('');
  assert.equal(p, '<w:pPr><w:keepNext/><w:spacing w:line="360" w:lineRule="exact"/><w:ind w:left="850" w:firstLine="709"/></w:pPr>');
  const q = F.PARAGRAFO(E, { especial: 'deslocamento', por: 0.5, entre: '1,5', viuvas: false })(p);
  assert.match(q, /<w:widowControl w:val="0"\/>/);
  assert.match(q, /<w:ind w:left="850" w:hanging="283"\/>/);
  assert.match(q, /<w:spacing w:line="360" w:lineRule="auto"\/>/);
  assert.equal(F.PARAGRAFO(E, { manterProx: false })(p).includes('keepNext'), false);
});

test('Configurar Página: números de margem, papel personalizado e distância do cabeçalho', () => {
  const s = F.sectCom('<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>',
    { valores: { margens: { t: 1134, b: 1134, l: 1134, r: 1134 }, w: 11339, h: 14173, cab: 567, rod: 567 } });
  assert.match(s, /<w:pgSz w:w="11339" w:h="14173"\/>/);
  assert.match(s, /w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567"/);
  const pa = F.paginaAtual(s);
  assert.equal(pa.papel, '');
  assert.deepEqual([pa.w, pa.h, pa.cab], [11339, 14173, 567]);
});

test('bibliotecas: cada desenho é uma lista própria; Definir valor grava startOverride e o número começa nele', () => {
  const a = garantirLista('', 'numerada', { fmt: 'upperRoman', txt: '%1.' });
  const b = garantirLista(a.xml, 'numerada');
  const c = garantirLista(b.xml, 'marcadores', { marca: '■' });
  assert.notEqual(a.numId, b.numId);
  assert.equal(garantirLista(c.xml, 'numerada', { fmt: 'upperRoman', txt: '%1.' }).numId, a.numId);
  assert.deepEqual([tipoDaLista(c.xml, a.numId), tipoDaLista(c.xml, c.numId)], ['numerada', 'marcadores']);
  const v = garantirLista(c.xml, null, { reiniciarDe: a.numId, valor: 5 });
  assert.match(v.xml, new RegExp(`<w:num w:numId="${v.numId}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="5"/>`));
  const E2 = lerEstilos({ numeracao: v.xml });
  const m = (id) => E2.paragrafo(`<w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="${id}"/></w:numPr></w:pPr>`).p.marcador;
  assert.deepEqual([m(a.numId), m(v.numId), m(v.numId), m(c.numId)], ['I.', 'V.', 'VI.', '■']);
});
