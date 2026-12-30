/* v0.6.301: as notas e os comentários vão junto ao copiar, no Texto de Arquivo e ao colar do Word. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { juntar, soOQueUsa } from '../../src/documento/juntarDocx.js';
import { renovarNotas, idsUsados } from '../../src/documento/juntarNotas.js';
import { pedacosDoHtml } from '../../src/documento/colarDeFora.js';
import { comNota, lerNotas } from '../../src/documento/notasXml.js';
import { comComentario, comResolvido, lerComentarios, marcas } from '../../src/documento/comentariosXml.js';
const NS = 'xmlns:w="w"', T = (ps, n) => (ps.find((p) => p.nome === n) || {}).texto || '';
const vazio = () => [{ nome: '[Content_Types].xml', texto: '<Types></Types>' }, { nome: 'word/_rels/document.xml.rels', texto: '<Relationships></Relationships>' }, { nome: 'word/styles.xml', texto: `<w:styles ${NS}><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>` }];
const ref = (t, id) => `<w:r><w:${t}Reference w:id="${id}"/></w:r>`, tx = (t) => `<w:r><w:t>${t}</w:t></w:r>`;
const comNotas = (nomes) => nomes.reduce((ps, n, i) => comNota(ps, 'f', String(i + 1), n), vazio());

test('para outro documento: a nota ganha número livre, com o texto e o link dela', () => {
  let o = comNotas(['zero', 'da origem']); o = o.map((p) => (p.nome === 'word/footnotes.xml' ? { ...p, texto: p.texto.replace('da origem</w:t>', 'da origem</w:t></w:r><w:hyperlink r:id="rId9"><w:r><w:t>site</w:t></w:r></w:hyperlink><w:r><w:t>.</w:t>') } : p)); o.push({ nome: 'word/_rels/footnotes.xml.rels', texto: '<Relationships><Relationship Id="rId9" Type="t/hyperlink" Target="https://exemplo.com" TargetMode="External"/></Relationships>' });
  const X = `<w:p>${tx('a')}${ref('footnote', 2)}</w:p>`, d = comNotas(['minha', 'outra', 'mais uma']);
  for (const origem of [o, null]) { /* direto e passando pela cópia guardada */
    const g = origem ? { partes: o, corpo: X } : soOQueUsa(o, X), j = juntar(d, g.partes, g.corpo), n = lerNotas(j.partes, 'f');
    assert.deepEqual(n.map((x) => x.id), ['1', '2', '3', '4']); assert.match(j.corpo, /footnoteReference w:id="4"/); assert.match(n[3].paragrafos[0], /da origem/); assert.equal(T(j.partes, 'word/footnotes.xml').split('minha').length, 2);
    const id = /<w:hyperlink r:id="([^"]+)"/.exec(n[3].paragrafos[0])[1]; assert.match(T(j.partes, 'word/_rels/footnotes.xml.rels'), new RegExp(`Id="${id}"[^>]*exemplo.com`));
  }
  const s = juntar(vazio(), o, X); assert.match(T(s.partes, '[Content_Types].xml'), /footnotes\.xml/); assert.match(T(s.partes, 'word/_rels/document.xml.rels'), /relationships\/footnotes"/); assert.equal(T(s.partes, 'word/styles.xml').match(/w:name w:val="footnote text"/g).length, 1);
});
test('comentário com resposta e resolvido vai inteiro; o pedaço sem a marca do fim não leva', () => {
  let o = comComentario(vazio(), { id: '3', autor: 'Ana', data: '2026-12-30T10:00:00', texto: 'Conferir' }); o = comComentario(o, { id: '4', autor: 'Bia', data: '2026-12-30T11:00:00', texto: 'Feito', pai: '3' }); o = comResolvido(o, '3', true);
  const M = marcas('3'), R = marcas('4'), X = `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>${M.ini}${R.ini}${tx('texto')}${M.fim}${M.ref}${R.fim}${R.ref}</w:p>`, d = comComentario(vazio(), { id: '0', autor: 'Eu', data: '2026-12-30T09:00:00', texto: 'meu' });
  const j = juntar(d, o, X), c = lerComentarios(j.partes); assert.deepEqual(c.map((x) => [x.id, x.autor, x.texto, x.pai, x.resolvido]), [['0', 'Eu', 'meu', null, false], ['1', 'Ana', 'Conferir', null, true], ['2', 'Bia', 'Feito', '1', true]]); assert.deepEqual(idsUsados(j.corpo).c, ['1', '2']); assert.equal(new Set(c.map((x) => x.paraId)).size, 3);
  const meio = juntar(d, o, `<w:p><w:pPr><w:jc w:val="center"/></w:pPr>${tx('xto')}${M.fim}${M.ref}</w:p>`); assert.match(meio.corpo, /<\/w:pPr><w:commentRangeStart w:id="1"\/>/);
  const ini = juntar(d, o, `<w:p>${M.ini}${tx('te')}</w:p>`); assert.ok(!/comment/.test(ini.corpo)); assert.equal(lerComentarios(ini.partes).length, 1);
});
test('no mesmo documento: copiar faz outra nota; recortar e colar devolve a mesma', () => {
  const ps = comNotas(['um', 'dois']), X = `<w:p>${tx('a')}${ref('footnote', 1)}${ref('footnote', 2)}</w:p>`;
  const r = renovarNotas(ps, X, { f: ['1'], e: [], c: [] }); assert.deepEqual(idsUsados(r.corpo).f, ['3', '2']); const n = lerNotas(r.partes, 'f'); assert.equal(n.length, 3); assert.equal(n[2].texto.trim(), 'um');
  const s = renovarNotas(ps, X, { f: [], e: [], c: [] }); assert.equal(s.partes, ps); assert.equal(s.corpo, X);
});
const FT = (n, t, k = 'ftn') => `<div style='mso-element:${k === 'ftn' ? 'footnote' : 'endnote'}' id=${k}${n}><p class=MsoFootnoteText><a style='mso-footnote-id:${k}${n}' href="#_${k}ref${n}" name="_${k}${n}" title=""><span class=MsoFootnoteReference><span style='mso-special-character:footnote'><![if !supportFootnotes]><span>[${n}]</span><![endif]></span></span></a> ${t}</p></div>`;
const REF = (n, k = 'ftn') => `<a style='mso-footnote-id:${k}${n}' href="#_${k}${n}" name="_${k}ref${n}" title=""><span class=MsoFootnoteReference><span style='mso-special-character:footnote'><![if !supportFootnotes]><span class=MsoFootnoteReference>[${n}]</span><![endif]></span></span></a>`;
test('do Word pela área de transferência: nota de rodapé, nota de fim e comentário', () => {
  const h = `<html xmlns:o="urn:schemas-microsoft-com:office:office"><body><!--StartFragment--><p class=MsoNormal>Mel${REF(1)} puro${REF(1, 'edn')} e <a style='mso-comment-reference:AS_1;mso-comment-date:20261230T0915'>claro</a><span class=MsoCommentReference><span style='font-size:8.0pt'><![if !supportAnnotations]><a class=msocomanchor id="_anchor_1" href="#_msocom_1" language=JavaScript name="_msoanchor_1">[AS1]</a><![endif]><span style='mso-special-character:comment'>&nbsp;</span></span></span>.</p><!--EndFragment--><div style='mso-element:footnote-list'><![if !supportFootnotes]><br clear=all><hr align=left size=1 width="33%"><![endif]>${FT(1, 'Lote <b>inventado</b>')}</div><div style='mso-element:endnote-list'><hr>${FT(1, 'Fim', 'edn')}</div><div style='mso-element:comment-list'><![if !supportAnnotations]><hr class=msocomoff><![endif]><div style='mso-element:comment'><![if !supportAnnotations]><div id="_com_1" class=msocomtxt><![endif]><span style='mso-comment-author:"Ana Souza"'><![if !supportAnnotations]><a name="_msocom_1"></a><![endif]><p class=MsoCommentText><span class=MsoCommentReference><span style='mso-special-character:comment'>&nbsp;<![if !supportAnnotations]><a class=msocomoff href="#_msoanchor_1">[AS1]</a><![endif]></span></span>Qual cor?</p></span><![if !supportAnnotations]></div><![endif]></div></div></body></html>`;
  const q = pedacosDoHtml(h, { base: { f: 'Calibri', tam: 11 }, util: 480 }); assert.ok(!/\[1\]|\[AS1\]|[\uE0F0-\uE0F2]|inventado|Qual/.test(q.corpo), q.corpo); assert.equal((q.corpo.match(/<w:p>/g) || []).length, 1);
  const j = juntar(vazio(), q.partes, q.corpo), n = lerNotas(j.partes, 'f'), e = lerNotas(j.partes, 'e'), c = lerComentarios(j.partes);
  assert.equal(n.length, 1); assert.match(n[0].texto.trim(), /^Lote inventado$/); assert.match(n[0].paragrafos[0], /<w:footnoteRef\/>[\s\S]*<w:b\/>/); assert.equal(e[0].texto.trim(), 'Fim'); assert.deepEqual(c.map((x) => [x.autor, x.texto, x.data, x.iniciais]), [['Ana Souza', 'Qual cor?', '2026-12-30T09:15:00', 'AS']]);
  assert.match(j.corpo, /Mel[\s\S]*footnoteReference[\s\S]*puro[\s\S]*endnoteReference[\s\S]*commentRangeStart[\s\S]*claro[\s\S]*commentRangeEnd[\s\S]*commentReference/);
  assert.ok(!T(j.partes, 'word/footnotes.xml').match(/[\uE0F0-\uE0F2]/));
});
test('a nota e o comentário apagados do texto não contam mais, mesmo com o parágrafo guardando o XML de quando chegou', async () => {
  const { numerosDasNotas, limparNotas } = await import('../../src/documento/notasXml.js'), { limparComentarios } = await import('../../src/documento/comentariosXml.js'), M = marcas('0');
  const bruto = `<w:p>${ref('footnote', 1)}${ref('footnote', 2)}${M.ini}${M.fim}${M.ref}</w:p>`, corpo = { antes: '', depois: '', blocos: [{ tipo: 'p', abre: '<w:p>', pPr: '', bruto, assin: 'x', itens: [{ tipo: 'ilha', bruto: ref('footnote', 2) }] }] };
  assert.equal(numerosDasNotas(corpo).get('f:2'), 1); const ps = comComentario(comNotas(['um', 'dois']), { id: '0', autor: 'Ana', data: '2026-12-30T10:00:00', texto: 'x' }); assert.deepEqual(lerNotas(limparNotas(ps, corpo).partes, 'f').map((n) => n.id), ['2']); assert.equal(lerComentarios(limparComentarios(ps, corpo).partes).length, 0);
});
