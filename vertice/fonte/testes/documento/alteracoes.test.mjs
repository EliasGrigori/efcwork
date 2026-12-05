/* v0.6.145 (0.7.5b): Controlar Alterações (w:ins, w:del, w:rPrChange, w:pPrChange e o w:trackRevisions do settings.xml) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { paragrafoXml } from '../../src/documento/docx/gravarDocx.js';
import { comControle, xmlDecidido, rPrAceito, rPrRejeitado, pPrAceito, pPrRejeitado, semMarcaPar } from '../../src/documento/comandosAlteracoes.js';
import { revOculta, cssRev, corDoAutor } from '../../src/documento/revisaoModo.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const doc = (p) => `<w:document ${W}><w:body>${p}<w:sectPr/></w:body></w:document>`;
const P = '<w:p><w:r><w:t xml:space="preserve">Cloro de </w:t></w:r><w:ins w:id="3" w:author="Ana Lima" w:date="2026-12-05T10:00:00Z"><w:r><w:rPr><w:b/></w:rPr><w:t>0,8</w:t></w:r></w:ins><w:del w:id="4" w:author="Rui" w:date="2026-12-05T10:01:00Z"><w:r><w:delText xml:space="preserve">1,2 </w:delText></w:r></w:del><w:r><w:t xml:space="preserve"> mg/L</w:t></w:r></w:p>';

test('w:ins e w:del de trechos de texto viram texto editável com a marca (quem, quando, id); o parágrafo sem mudança volta igual', () => {
  const c = lerCorpo(doc(P)), it = c.blocos[0].itens;
  assert.deepEqual(it.map((i) => [i.tipo, i.texto, i.rev ? i.rev.t + ':' + i.rev.autor + ':' + i.rev.id : '']), [['texto', 'Cloro de ', ''], ['texto', '0,8', 'ins:Ana Lima:3'], ['texto', '1,2 ', 'del:Rui:4'], ['texto', ' mg/L', '']]);
  assert.equal(paragrafoXml(c.blocos[0]), P);
});

test('parágrafo editado: os trechos da mesma alteração saem dentro de <w:ins>/<w:del>, o excluído em <w:delText>', () => {
  const c = lerCorpo(doc(P)), p = c.blocos[0];
  p.itens = [...p.itens, { tipo: 'texto', texto: ' ok', rPr: '', rev: { t: 'ins', id: '9', autor: 'Bia & Cia', data: '2026-12-05T11:00:00Z' } }];
  const x = paragrafoXml(p);
  assert.match(x, /<w:ins w:id="3" w:author="Ana Lima" w:date="2026-12-05T10:00:00Z"><w:r><w:rPr><w:b\/><\/w:rPr><w:t xml:space="preserve">0,8<\/w:t><\/w:r><\/w:ins>/);
  assert.match(x, /<w:del w:id="4" w:author="Rui" w:date="2026-12-05T10:01:00Z"><w:r><w:delText xml:space="preserve">1,2 <\/w:delText><\/w:r><\/w:del>/);
  assert.match(x, /<w:ins w:id="9" w:author="Bia &amp; Cia" w:date="2026-12-05T11:00:00Z"><w:r><w:t xml:space="preserve"> ok<\/w:t><\/w:r><\/w:ins><\/w:p>$/);
  assert.equal(lerCorpo(doc(x)).blocos[0].itens.length, 5);
});

test('w:ins com algo que não é texto (desenho, campo) continua ilha', () => {
  const c = lerCorpo(doc('<w:p><w:ins w:id="1" w:author="A"><w:r><w:drawing/></w:r></w:ins></w:p>'));
  assert.equal(c.blocos[0].itens[0].tipo, 'ilha');
});

test('w:trackRevisions no settings.xml, antes do defaultTabStop (a ordem do Word); desligar tira', () => {
  const s = '<w:settings><w:zoom w:percent="100"/><w:defaultTabStop w:val="708"/></w:settings>';
  const lig = comControle(s, true);
  assert.equal(lig, '<w:settings><w:zoom w:percent="100"/><w:trackRevisions/><w:defaultTabStop w:val="708"/></w:settings>');
  assert.equal(comControle(lig, false), s);
  assert.equal(comControle(comControle(lig, true), true).match(/trackRevisions/g).length, 1);
});

test('aceitar e rejeitar dentro de XML do Word (ilha): inserido, excluído, movido e formatação', () => {
  const x = '<w:ins w:id="1" w:author="A"><w:r><w:t>novo</w:t></w:r></w:ins><w:del w:id="2" w:author="A"><w:r><w:delText>velho</w:delText></w:r></w:del><w:r><w:rPr><w:b/><w:rPrChange w:id="5" w:author="A"><w:rPr><w:i/></w:rPr></w:rPrChange></w:rPr><w:t>f</w:t></w:r>';
  assert.equal(xmlDecidido(x, true), '<w:r><w:t>novo</w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>f</w:t></w:r>');
  assert.equal(xmlDecidido(x, false), '<w:r><w:t>velho</w:t></w:r><w:r><w:rPr><w:i/></w:rPr><w:t>f</w:t></w:r>');
  assert.equal(xmlDecidido('<w:moveFromRangeStart w:id="7" w:name="m"/><w:moveFrom w:id="8" w:author="A"><w:r><w:delText>a</w:delText></w:r></w:moveFrom><w:moveFromRangeEnd w:id="7"/>', true), '');
});

test('formatação controlada do trecho e do parágrafo; marca de parágrafo', () => {
  const r = '<w:rPr><w:b/><w:rPrChange w:id="1" w:author="A" w:date="2026-12-05T10:00:00Z"><w:rPr><w:i/></w:rPr></w:rPrChange></w:rPr>';
  assert.equal(rPrAceito(r), '<w:rPr><w:b/></w:rPr>');
  assert.equal(rPrRejeitado(r), '<w:rPr><w:i/></w:rPr>');
  assert.equal(rPrRejeitado('<w:rPr><w:b/><w:rPrChange w:id="1" w:author="A"><w:rPr/></w:rPrChange></w:rPr>'), '');
  const p = '<w:pPr><w:jc w:val="center"/><w:rPr><w:b/></w:rPr><w:pPrChange w:id="2" w:author="A"><w:pPr><w:jc w:val="left"/></w:pPr></w:pPrChange></w:pPr>';
  assert.equal(pPrAceito(p), '<w:pPr><w:jc w:val="center"/><w:rPr><w:b/></w:rPr></w:pPr>');
  assert.equal(pPrRejeitado(p), '<w:pPr><w:jc w:val="left"/><w:rPr><w:b/></w:rPr></w:pPr>');
  assert.equal(semMarcaPar('<w:pPr><w:rPr><w:ins w:id="3" w:author="A"/></w:rPr></w:pPr>'), '<w:pPr></w:pPr>');
});

test('modos de exibir: Marcação Simples esconde o excluído; Original esconde o inserido; Todas mostra riscado e sublinhado na cor da pessoa', () => {
  assert.deepEqual([revOculta('del', 'simples'), revOculta('ins', 'simples'), revOculta('del', 'original'), revOculta('ins', 'original'), revOculta('del', 'todas'), revOculta('del', 'nenhuma')], [true, false, false, true, false, true]);
  assert.match(cssRev({ t: 'del', autor: 'Ana' }, 'todas'), /line-through/);
  assert.match(cssRev({ t: 'ins', autor: 'Ana' }, 'todas'), /underline/);
  assert.equal(cssRev({ t: 'ins', autor: 'Ana' }, 'simples'), '');
  assert.equal(corDoAutor('Ana'), corDoAutor('Ana'));
});
