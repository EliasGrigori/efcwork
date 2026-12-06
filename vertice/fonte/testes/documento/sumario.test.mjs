import test from 'node:test';
import assert from 'node:assert/strict';
import { titulosDoCorpo, comMarcasDeTitulo, sumarioXml, sumarioManualXml, linhasDoSumario, opcoesDoSumario, comEstilosDoToc, estilosDoToc, ehSumario, larguraTwips, marcasDoSumario, codigoDoToc } from '../../src/documento/sumarioXml.js';

const ESTILOS = '<?xml version="1.0"?><w:styles xmlns:w="w"><w:style w:type="paragraph" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Ttulo1"><w:name w:val="heading 1"/></w:style><w:style w:type="paragraph" w:styleId="Ttulo2"><w:name w:val="heading 2"/></w:style></w:styles>';
const p = (estilo, texto, itens) => ({ tipo: 'p', pPr: estilo ? `<w:pPr><w:pStyle w:val="${estilo}"/></w:pPr>` : '', itens: itens || [{ tipo: 'texto', texto, rPr: '' }], bruto: '', assin: '' });
const corpo = { antes: '', depois: '', blocos: [p('Ttulo1', 'Introdução'), p('', 'texto'), p('Ttulo2', 'Método'), p('Ttulo1', 'Resultados & Discussão')] };

test('sumário: acha os Títulos pelo nome do estilo, em qualquer id', () => {
  const t = titulosDoCorpo(corpo, ESTILOS);
  assert.deepEqual(t.map((x) => [x.bloco, x.nivel, x.texto]), [[0, 1, 'Introdução'], [2, 2, 'Método'], [3, 1, 'Resultados & Discussão']]);
});
test('sumário: parágrafo com outlineLvl também é título', () => {
  const c = { ...corpo, blocos: [{ ...p('', 'Capítulo'), pPr: '<w:pPr><w:outlineLvl w:val="1"/></w:pPr>' }] };
  assert.equal(titulosDoCorpo(c, ESTILOS)[0].nivel, 2);
});
test('sumário: cada Título ganha um indicador _Toc, sem repetir nome nem id', () => {
  const r = comMarcasDeTitulo(corpo, titulosDoCorpo(corpo, ESTILOS));
  const nomes = r.titulos.map((t) => t.marca);
  assert.equal(new Set(nomes).size, 3);
  assert.ok(nomes.every((n) => /^_Toc\d+$/.test(n)));
  const b = r.corpo.blocos[0];
  assert.match(b.itens[0].bruto, /bookmarkStart/); assert.match(b.itens[b.itens.length - 1].bruto, /bookmarkEnd/);
  const de2 = titulosDoCorpo(r.corpo, ESTILOS);
  assert.deepEqual(de2.map((t) => t.marca), nomes); /* já marcado: não marca de novo */
});
test('sumário: o XML tem campo TOC, links, tabulação com pontinhos e PAGEREF', () => {
  const r = comMarcasDeTitulo(corpo, titulosDoCorpo(corpo, ESTILOS));
  const est = estilosDoToc(comEstilosDoToc(ESTILOS, 3), 3);
  const pg = new Map([[0, '1'], [2, '2'], [3, '3']]);
  const xml = sumarioXml(linhasDoSumario(r.titulos, pg, 3), { titulo: 'Sumário', niveis: 3, hiperlinks: true, numeros: true, alinhar: true, lider: 'dot' }, est, larguraTwips({ largura: 595.3, esq: 85, dir: 85 }), 5);
  assert.ok(ehSumario(xml));
  assert.match(xml, /TOC \\o "1-3" \\h \\z \\u/);
  assert.match(xml, /w:leader="dot"/);
  assert.equal((xml.match(/PAGEREF _Toc\d+ \\h/g) || []).length, 3);
  assert.equal((xml.match(/w:hyperlink w:anchor/g) || []).length, 3);
  assert.match(xml, /Resultados &amp; Discussão/);
  assert.equal((xml.match(/fldCharType="begin"/g) || []).length, 4); /* 1 do TOC + 3 PAGEREF */
  assert.equal(marcasDoSumario(xml).size, 3);
});
test('sumário: lê de volta as opções e o título', () => {
  const est = estilosDoToc(comEstilosDoToc(ESTILOS, 3), 3);
  const xml = sumarioXml([], { titulo: 'Conteúdo', niveis: 2, hiperlinks: false, numeros: true, alinhar: true, lider: 'hyphen' }, est, 8000, 1);
  const o = opcoesDoSumario(xml);
  assert.equal(o.niveis, 2); assert.equal(o.hiperlinks, false); assert.equal(o.lider, 'hyphen'); assert.equal(o.titulo, 'Conteúdo');
  assert.match(xml, /Nenhum título encontrado/);
});
test('sumário: sem números de página não há tabulação nem PAGEREF', () => {
  const est = estilosDoToc(comEstilosDoToc(ESTILOS, 3), 3);
  const xml = sumarioXml([{ nivel: 1, texto: 'A', marca: '_Toc1', pagina: '1' }], { titulo: '', niveis: 3, hiperlinks: true, numeros: false, alinhar: true, lider: 'dot' }, est, 8000, 1);
  assert.ok(!/PAGEREF|w:tabs/.test(xml)); assert.match(codigoDoToc({ niveis: 3, numeros: false }), /\\n/);
});
test('sumário: estilos TOC 1 a 3 e TOC Heading entram quando faltam e não duplicam', () => {
  const a = comEstilosDoToc(ESTILOS, 3), b = comEstilosDoToc(a, 3);
  assert.equal(a, b);
  const e = estilosDoToc(a, 3);
  assert.equal(e.niveis.length, 3); assert.ok(e.niveis.every(Boolean)); assert.ok(e.cabecalho);
});
test('sumário manual: tem três níveis de exemplo e é reconhecido como sumário', () => {
  const est = estilosDoToc(comEstilosDoToc(ESTILOS, 3), 3);
  const x = sumarioManualXml(est, 8000, 2);
  assert.ok(ehSumario(x)); assert.match(x, /Digite o título do capítulo \(nível 2\)/);
});
