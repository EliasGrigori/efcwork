/* v0.6.302: a vista de cada aba (canto, célula, zoom, aba aberta) vai e volta no .xlsx, no .ods e vem do .xls; a altura da linha pelo texto. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { gravarOds } from '../../src/planilha/xlsx/odsSaida.js';
import { lerQualquer } from '../../src/planilha/xlsx/lerQualquer.js';
import { normalizarPlanilha } from '../../src/planilha/modelo.js';
import { Motor } from '../../src/planilha/motor.js';
import { vistaDeAgora } from '../../src/planilha/vistaXl.js';
import { acompanharTexto, alturaDaCelula, medirSemAltura, umaLinha } from '../../src/planilha/alturaTexto.js';
import { Lote } from '../../src/planilha/operacoes.js';
import { criarZip } from '../../src/planilha/xlsx/zip.js';
const um = (l, c) => ({ ativa: { l, c }, faixas: [{ l1: l, c1: c, l2: l, c2: c }] });
const livro = () => normalizarPlanilha({ v: 1, ordem: ['a', 'b', 'x'], estilos: [{}], abas: { a: { id: 'a', nome: 'Um', cel: { A1: { v: 1 } } }, b: { id: 'b', nome: 'Dois', cel: { A1: { v: 2 } }, cong: { l: 2, c: 1 } }, x: { id: 'x', nome: 'Três', cel: { A1: { v: 3 } }, oculta: true } } });
test('vistaDeAgora: só o que não é o padrão', () => {
  assert.equal(vistaDeAgora(null, { z: 1, canto: { l: 0, c: 0 }, sel: um(0, 0) }), null);
  assert.deepEqual(vistaDeAgora({ z: 80, tl: 'A9' }, { z: 1.2, canto: { l: 39, c: 1 }, sel: { ativa: { l: 44, c: 2 }, faixas: [{ l1: 44, c1: 2, l2: 50, c2: 3 }] } }), { z: 120, tl: 'B40', at: 'C45', sq: 'C45:D51' });
  assert.deepEqual(vistaDeAgora(null, { canto: { l: 2, c: 1 }, sel: um(0, 0) }, { l: 2, c: 1 }), null);
});
test('a vista da tela vai no .xlsx e no .ods, com a aba aberta, e volta', async () => {
  const c = livro(), m = new Motor(c), vista = { ativa: 'b', abas: { a: { z: 120, tl: 'B40', at: 'C45', sq: 'C45:D51' }, b: { z: 70, tl: 'D60', at: 'E61' } } };
  const x = (await lerQualquer((await gravarXlsx(c, m, { vista })).bytes, {})).conteudo; assert.deepEqual([x.abas[x.ordem[0]].vistaXl, x.abas[x.ordem[1]].vistaXl], [vista.abas.a, vista.abas.b]); assert.equal(x.abas[x.importado.ativa].nome, 'Dois');
  const o = (await lerQualquer((await gravarOds(c, m, { vista })).bytes, {})).conteudo; assert.deepEqual([o.abas[o.ordem[0]].vistaXl, o.abas[o.ordem[1]].vistaXl], [{ z: 120, tl: 'B40', at: 'C45' }, vista.abas.b]); assert.equal(o.abas[o.importado.ativa].nome, 'Dois');
  const n = (await lerQualquer((await gravarXlsx(c, m, { vista: { ativa: 'x', abas: {} } })).bytes, {})).conteudo; assert.equal(n.importado.ativa, undefined, 'aba escondida não abre');
});
const medidor = { font: '', measureText: (t) => ({ width: t.length * 7 }) };
test('altura pelo texto: a tabela do Excel e a quebra', () => {
  assert.deepEqual([11, 14, 16, 20, 24].map(umaLinha), [20, 25, 28, 35, 42]);
  const h = (e, t, w) => alturaDaCelula(medidor, 'x', e, t, w); assert.equal(h({}, 'texto comprido demais', 40), 0); assert.equal(h({ qb: true }, 'curto', 200), 0); assert.equal(h({ qb: true }, 'uma duas tres quatro', 78), 60); assert.equal(h({ tam: 20 }, 'A', 50), 35); assert.equal(h({ qb: true }, 'a\nb', 100), 40);
});
test('ao digitar, a linha cresce e volta; a altura escolhida à mão fica', () => {
  globalThis.document = { createElement: () => ({ getContext: () => medidor }), body: {} }; globalThis.getComputedStyle = () => ({ fontFamily: 'x' });
  try {
    const c = normalizarPlanilha({ v: 1, ordem: ['a'], estilos: [{}, { qb: true }], abas: { a: { id: 'a', nome: 'Um', largP: 78, altP: 20, cel: { A1: { v: 'oi', s: 1 }, A2: { v: 'oi', s: 1 }, A3: { v: 'uma duas tres quatro', s: 1 } }, alt: { 1: 33, 2: 60 } } } }), cheias = { porLin: new Map([[0, [0]], [1, [0]], [2, [0]]]) };
    const L2 = new Lote(c); L2.por('a', 'A1', { v: 'uma duas tres quatro', s: 1 }); L2.por('a', 'A2', { v: 'uma duas tres quatro', s: 1 }); L2.por('a', 'A3', { v: 'oi', s: 1 }); acompanharTexto({ c, abaId: 'a', lote: L2, linhas: [0, 1, 2], cheias, textoDe: (l, k, x) => String(x.v ?? '') });
    assert.deepEqual(L2.outras['conteudo.abas.a.alt'], { 0: 60, 1: 33 });
  } finally { delete globalThis.document; delete globalThis.getComputedStyle; }
});
test('arquivo de programa, sem altura de linha: marca as linhas para medir; com a padrão escolhida à mão, não', async () => {
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/relationships', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const faz = (sf) => criarZip([['[Content_Types].xml', '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"/>'], ['_rels/.rels', `<Relationships xmlns="${P}"><Relationship Id="r1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`], ['xl/workbook.xml', `<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="A" sheetId="1" r:id="r1"/></sheets></workbook>`], ['xl/_rels/workbook.xml.rels', `<Relationships xmlns="${P}"><Relationship Id="r1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="r2" Type="${R}/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><sz val="20"/><name val="Calibri"/></font></fonts><fills count="1"><fill/></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf applyAlignment="1"><alignment wrapText="1"/></xf><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`],
    ['xl/worksheets/sheet1.xml', `<worksheet xmlns="${M}">${sf}<sheetData><row r="1"><c r="A1" s="1" t="inlineStr"><is><t>uma duas tres quatro cinco seis</t></is></c></row><row r="2" ht="15"><c r="A2" s="1" t="inlineStr"><is><t>uma duas tres quatro cinco seis</t></is></c></row><row r="3"><c r="A3" s="2"><v>5</v></c></row><row r="4"><c r="A4"><v>5</v></c></row></sheetData></worksheet>`]].map(([nome, dados]) => ({ nome, dados })));
  const r = await lerQualquer(await faz('<sheetFormatPr defaultRowHeight="15"/>'), {}), id = r.conteudo.ordem[0]; assert.deepEqual(r.relatorio.semAlt, { [id]: [[0, [0]], [2, [0]]] });
  medirSemAltura(r.conteudo, r.relatorio.semAlt, medidor); assert.deepEqual(r.conteudo.abas[id].alt, { 0: 100, 2: 35 });
  const f = await lerQualquer(await faz('<sheetFormatPr defaultRowHeight="15" customHeight="1"/>'), {}); assert.equal(f.relatorio.semAlt, undefined);
});
