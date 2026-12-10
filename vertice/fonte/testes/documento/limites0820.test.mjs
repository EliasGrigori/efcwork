/* Testes da v0.6.174 (0.8.2c): limites fechados. Localizar acha o texto dos links e campos (L-26 a), sem o Substituir mexer neles;
   colar imagem só quando não há texto junto (L-44 b). Falha na v0.6.173. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState } from 'prosemirror-state';
import { esquema, paraPm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { acharTodos } from '../../src/documento/buscaDoc.js';
import { imagensDaTransferencia } from '../../src/documento/colarImagem.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const abrir = (corpo) => EditorState.create({ doc: paraPm(lerCorpo(`<w:document ${W}><w:body>${corpo}<w:sectPr/></w:body></w:document>`), esquema) });

test('v0.6.174: Localizar acha o texto dentro do link e do campo; o achado é o link inteiro', () => {
  const st = abrir('<w:p><w:r><w:t xml:space="preserve">Veja o </w:t></w:r><w:hyperlink r:id="rId9"><w:r><w:t>procedimento de exemplo</w:t></w:r></w:hyperlink><w:r><w:t xml:space="preserve"> e o procedimento antigo.</w:t></w:r></w:p>'
    + '<w:p><w:fldSimple w:instr=" DATE "><w:r><w:t>Data do procedimento</w:t></w:r></w:fldSimple></w:p>');
  const a = acharTodos(st.doc, 'procedimento');
  assert.equal(a.length, 3, JSON.stringify(a));
  assert.deepEqual(a.map((x) => !!x.ilha), [true, false, true], 'em ordem: o link, o texto, o campo');
  const link = st.doc.nodeAt(a[0].de);
  assert.equal(link.type.name, 'ilhaInline'); assert.equal(a[0].ate - a[0].de, link.nodeSize);
  assert.equal(acharTodos(st.doc, 'antigo').length, 1, 'o texto comum continua igual');
});

test('v0.6.174: colar imagem só quando a área de transferência não tem texto (texto do Word leva uma figura junto)', () => {
  const img = { type: 'image/png', name: 'print.png' };
  const dt = (texto, files) => ({ getData: (t) => (t === 'text/plain' ? texto : ''), files, items: [] });
  assert.deepEqual(imagensDaTransferencia(dt('', [img])), [img], 'print da tela: cola a imagem');
  assert.deepEqual(imagensDaTransferencia(dt('Texto copiado do Word', [img])), [], 'com texto: cola o texto');
  assert.deepEqual(imagensDaTransferencia(dt('', [{ type: 'application/pdf' }])), [], 'só imagem');
  assert.deepEqual(imagensDaTransferencia(null), []);
});

test('v0.6.174: nenhum ícone da faixa com nome repetido (o segundo apagava o primeiro: largura da coluna x largura de leitura)', async () => {
  const { readFileSync } = await import('node:fs');
  const nomes = [...readFileSync(new URL('../../src/ui/iconesFaixa.js', import.meta.url), 'utf8').matchAll(/^\s{2}([a-zA-Z0-9_]+):/gm)].map((m) => m[1]);
  const vistos = new Set(), repetidos = nomes.filter((n) => (vistos.has(n) ? true : (vistos.add(n), false)));
  assert.ok(nomes.length > 100, String(nomes.length));
  assert.deepEqual(repetidos, []);
});
