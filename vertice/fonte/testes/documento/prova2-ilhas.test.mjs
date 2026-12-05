/* Documento · prova 2 (ilhas), 02/12/2026: o .docx passa pelo modelo e pelo ProseMirror e volta sem perder nada.
   Arquivo de teste: testes/amostras/pop-teste-documento.docx (MODELO NÃO OFICIAL · SÓ PARA TESTE, dados inventados). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { EditorState } from 'prosemirror-state';
import { lerDocx } from '../../src/documento/docx/lerDocx.js';
import { gravarDocx, corpoXml } from '../../src/documento/docx/gravarDocx.js';
import { paraPm, dePm, esquema } from '../../src/documento/esquema.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';

const bytes = new Uint8Array(readFileSync(new URL('../amostras/pop-teste-documento.docx', import.meta.url)));
const original = async () => { const z = lerZip(bytes); return z.texto('word/document.xml'); };
const ilhasDe = (corpo) => corpo.blocos.flatMap((b) => (b.tipo === 'p' ? b.itens.filter((i) => i.tipo === 'ilha').map((i) => i.bruto) : [b.bruto]));
const conta = (s, sub) => s.split(sub).length - 1;

test('o POP de teste tem ilhas de todo tipo (tabela, campo, link, indicador, alteração, imagem, comentário, seção)', async () => {
  const m = await lerDocx(bytes);
  const nomes = new Set([...m.corpo.blocos.filter((b) => b.tipo !== 'p').map((b) => b.nome), ...m.corpo.blocos.flatMap((b) => (b.tipo === 'p' ? b.itens.filter((i) => i.tipo === 'ilha').map((i) => i.nome) : []))]);
  for (const n of ['w:tbl', 'w:sdt', 'w:sectPr', 'w:hyperlink', 'w:bookmarkStart', 'w:fldSimple', 'w:commentRangeStart']) assert.ok(nomes.has(n), 'falta ilha ' + n + ' em ' + [...nomes]);
  /* desde a v0.6.145 a alteração controlada (w:ins) deixou de ser ilha: vira texto com a marca de inserção (aprovado V145-09, opção A) */
  assert.ok(!nomes.has('w:ins'), 'a alteração controlada não deve ser ilha');
  let achou = false;
  paraPm(m.corpo).descendants((no) => { if (no.isText && no.text.includes('texto inserido com controle') && no.marks.some((k) => k.type.name === 'revisao')) achou = true; });
  assert.ok(achou, 'a alteração deve virar texto com a marca de inserção');
});

test('sem editar: .docx, modelo, ProseMirror e .docx de novo dão o mesmo document.xml, letra por letra', async () => {
  const m = await lerDocx(bytes);
  const pm = paraPm(m.corpo);
  assert.equal(corpoXml(dePm(pm, m.corpo)), await original());
  const z2 = lerZip(await gravarDocx({ partes: m.partes, corpo: dePm(pm, m.corpo) }));
  assert.equal(await z2.texto('word/document.xml'), await original());
  for (const p of m.partes) assert.deepEqual(await z2.bytes(p.nome), p.dados, 'parte mudou: ' + p.nome);
});

test('o texto das ilhas aparece (link, campo de bloco, data, alteração marcada)', async () => {
  const m = await lerDocx(bytes);
  const t = paraPm(m.corpo).textContent;
  for (const s of ['o objetivo', 'Bloco de campo para preencher.', '02/12/2026', 'texto inserido com controle', 'Responsável']) assert.ok(t.includes(s), 'não aparece: ' + s);
});

test('editando pelo ProseMirror: as ilhas voltam intactas e só o parágrafo mexido muda', async () => {
  const m = await lerDocx(bytes), xml0 = await original();
  let st = EditorState.create({ doc: paraPm(m.corpo) });
  /* acha o parágrafo "Definir a limpeza..." (começa com uma ilha: o indicador) e o "Ver a norma em ..." (tem link e campo) */
  const alvo = [];
  st.doc.forEach((n, pos) => { if (n.type.name === 'paragrafo' && /Definir a limpeza|Ver a norma em/.test(n.textContent)) alvo.push({ n, pos }); });
  assert.equal(alvo.length, 2);
  const [a, b] = alvo;
  let ia = -1; a.n.forEach((f, off) => { if (ia < 0 && f.isText) ia = a.pos + 1 + off; });
  st = st.apply(st.tr.insertText('(revisado) ', ia));
  const b2 = st.doc.nodeAt(st.tr.mapping.map(b.pos)) ? b.pos + 11 : b.pos;
  let ib = -1; st.doc.nodeAt(b2).forEach((f, off) => { if (ib < 0 && f.isText) ib = b2 + 1 + off; });
  st = st.apply(st.tr.delete(ib, ib + 4)); /* apaga "Ver " */
  const corpo = dePm(st.doc, m.corpo), xml = corpoXml(corpo);
  for (const ilha of ilhasDe(m.corpo)) assert.equal(conta(xml, ilha), conta(xml0, ilha), 'ilha mudou: ' + ilha.slice(0, 60));
  assert.ok(xml.includes('(revisado) Definir a limpeza'));
  assert.ok(xml.includes('>a norma em <'));
  const iguais = m.corpo.blocos.filter((x) => x.tipo === 'p' && xml.includes(x.bruto)).length, total = m.corpo.blocos.filter((x) => x.tipo === 'p').length;
  assert.equal(iguais, total - 2, 'só os 2 parágrafos mexidos podem mudar');
  /* o .docx gravado abre de novo no Vértice com o texto novo */
  const m2 = await lerDocx(await gravarDocx({ partes: m.partes, corpo }));
  assert.ok(paraPm(m2.corpo).textContent.includes('(revisado) Definir a limpeza'));
});

test('o formato de cada trecho vai junto (negrito continua negrito)', async () => {
  const m = await lerDocx(bytes);
  const pm = paraPm(m.corpo);
  let achou = false;
  pm.descendants((n) => { if (n.isText && n.text.includes('Texto em negrito.')) achou = n.marks.some((k) => k.type === esquema.marks.formato && k.attrs.rPr.includes('<w:b/>')); });
  assert.ok(achou);
});
