/* Testes da v0.6.172 (0.8.2a): documento grande sem travar ao escrever. As folhas esperam a pessoa parar de escrever só quando
   custam caro e a mudança é só de letras dentro de um parágrafo; as marcas dos comentários andam com o texto pelo mapa da
   transação e dão o mesmo resultado da conta inteira. Falha na v0.6.171. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema, paraPm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { ehDigitacao, criarAdiador, LIMITE } from '../../src/documento/adiarFolhas.js';
import { ancorasDe, ancorasMapeadas } from '../../src/documento/revisaoVista.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const abrir = (corpo) => EditorState.create({ doc: paraPm(lerCorpo(`<w:document ${W}><w:body>${corpo}<w:sectPr/></w:body></w:document>`), esquema) });
const P = (t) => `<w:p><w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`;
const COM = '<w:p><w:r><w:t xml:space="preserve">Antes </w:t></w:r><w:commentRangeStart w:id="3"/><w:r><w:t>trecho comentado</w:t></w:r><w:commentRangeEnd w:id="3"/><w:r><w:commentReference w:id="3"/></w:r><w:r><w:t xml:space="preserve"> depois.</w:t></w:r></w:p>';
const achar = (st, txt) => { let r = null; st.doc.descendants((n, pos) => { if (r == null && n.isText && n.text.includes(txt)) r = pos + n.text.indexOf(txt); }); return r; };

test('v0.6.172: escrever e apagar letras num parágrafo é digitação; Enter, juntar parágrafos e negrito não são', () => {
  const st = abrir(P('Primeiro parágrafo.') + P('Segundo.'));
  const a = achar(st, 'parágrafo');
  assert.equal(ehDigitacao(st.tr.insertText('x', a)), true);
  assert.equal(ehDigitacao(st.tr.delete(a, a + 3)), true);
  assert.equal(ehDigitacao(st.tr.split(a)), false, 'Enter muda os blocos: refaz na hora');
  const b = achar(st, 'Segundo');
  assert.equal(ehDigitacao(st.tr.delete(a, b)), false, 'apagar juntando dois parágrafos');
  assert.equal(ehDigitacao(st.tr.setMeta('x', 1)), false, 'sem mudança no texto');
  assert.equal(ehDigitacao(st.tr.addMark(a, a + 3, esquema.marks.formato.create({ rPr: '<w:rPr><w:b/></w:rPr>' }))), false, 'negrito refaz na hora');
});

test('v0.6.172: as folhas só esperam quando custam caro; esperam no máximo MAXIMO escrevendo sem parar; medir de novo cancela a espera', () => {
  let t = 0, agendados = [], refeitas = 0;
  const ad = criarAdiador(() => { refeitas++; }, { relogio: () => t, agendar: (f, ms) => { agendados.push({ f, ms, vivo: true }); return agendados.length; }, cancelar: (id) => { agendados[id - 1].vivo = false; }, maximo: 1000 });
  const st = abrir(P('Texto de teste.'));
  const tr = () => st.tr.insertText('a', 3);
  ad.medir(() => { t += 2; });
  assert.equal(ad.adiar(tr()), false, 'documento pequeno (conta barata): refaz na hora');
  ad.medir(() => { t += LIMITE + 30; });
  assert.equal(ad.adiar(tr()), true, 'documento grande: espera');
  assert.equal(ad.pendente(), true);
  t += 400; assert.equal(ad.adiar(tr()), true);
  t += 700; assert.equal(ad.adiar(tr()), false, 'passou do máximo escrevendo sem parar: refaz agora');
  ad.medir(() => {}); assert.equal(ad.pendente(), false, 'refazer cancela a espera');
  ad.medir(() => { t += LIMITE + 30; }); ad.adiar(tr());
  const vivo = agendados.filter((x) => x.vivo).pop(); vivo.f(); assert.equal(refeitas, 1, 'parou de escrever: refaz');
  assert.equal(ad.adiar(st.tr.split(3)), false, 'Enter refaz na hora');
});

test('v0.6.172: as marcas dos comentários andam com o texto e dão o mesmo da conta inteira', () => {
  let st = abrir(P('Um.') + COM + P('Fim.'));
  const ant = ancorasDe(st.doc);
  assert.ok(ant.get('3') && ant.get('3').ini != null && ant.get('3').fim != null && ant.get('3').ref != null);
  const casos = [achar(st, 'Um.'), achar(st, 'Antes'), achar(st, 'trecho'), achar(st, 'comentado') + 9, achar(st, ' depois') , achar(st, 'Fim.')];
  for (const pos of casos) {
    const tr = st.tr.insertText('XY', pos);
    const m = ancorasMapeadas(tr, ant);
    assert.ok(m, 'só escreveu: anda pelo mapa');
    const novo = st.apply(tr);
    const conta = (() => { const d = novo.doc.copy(novo.doc.content); return ancorasDe(d); })();
    assert.deepEqual(m.get('3'), conta.get('3'), 'escrevendo na posição ' + pos);
  }
  const fim = ant.get('3').fim;
  assert.equal(ancorasMapeadas(st.tr.delete(fim, fim + 1), ant), null, 'apagar a marca: faz a conta toda');
  const sel = st.apply(st.tr.setSelection(TextSelection.create(st.doc, 2)));
  assert.equal(ancorasDe(sel.doc), ant, 'o mesmo documento usa a conta guardada');
});
