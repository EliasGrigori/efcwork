/* Vértice Docs v0.6.140 (0.7.4a): regras dos Controles de Conteúdo (controlesDoc.js). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as C from '../../src/documento/controlesDoc.js';

test('novoControle: cada tipo com o XML do Word e o "clique aqui" cinza', () => {
  const t = C.novoControle('texto', { titulo: 'Lote' });
  assert.match(t, /^<w:sdt><w:sdtPr><w:alias w:val="Lote"\/><w:id w:val="-?\d+"\/><w:showingPlcHdr\/><w:text\/><\/w:sdtPr><w:sdtContent><w:r><w:rPr><w:color w:val="808080"\/><\/w:rPr><w:t xml:space="preserve">Clique ou toque aqui para inserir o texto\.<\/w:t><\/w:r><\/w:sdtContent><\/w:sdt>$/);
  assert.match(C.novoControle('caixa'), /<w14:checkbox xmlns:w14="[^"]+"><w14:checked w14:val="0"\/><w14:checkedState w14:val="2612" w14:font="MS Gothic"\/>/);
  assert.match(C.novoControle('lista'), /<w:dropDownList><w:listItem w:displayText="Escolher um item\." w:value=""\/><\/w:dropDownList>/);
  assert.match(C.novoControle('data'), /<w:date><w:dateFormat w:val="dd\/MM\/yyyy"\/><w:lid w:val="pt-BR"\/>/);
  assert.match(C.novoControle('imagem'), /<w:picture\/>/);
  for (const t2 of ['texto', 'formatado', 'caixa', 'lista', 'combinacao', 'data', 'imagem']) assert.equal(C.lerControle(C.novoControle(t2)).tipo, t2);
  assert.equal(C.lerControle(C.novaSecaoRepetida('<w:p/>')).tipo, 'repetida');
  assert.equal(C.lerControle(C.novaGaleria()).tipo, 'galeria');
});

test('preencher: texto (com escape e linhas), caixa, item da lista, data no formato, vazio volta ao "clique aqui"', () => {
  let b = C.comTexto(C.novoControle('texto'), 'A < B & "C"');
  assert.equal(C.textoDoControle(b), 'A < B & "C"'); assert.ok(!C.lerControle(b).plc); assert.match(b, /A &lt; B &amp; /);
  b = C.comTexto(b, ''); assert.ok(C.lerControle(b).plc); assert.match(C.textoDoControle(b), /Clique ou toque/);
  assert.equal(C.textoDoControle(C.comTexto(C.novoControle('formatado'), 'um\ndois')), 'um\ndois');
  const cx = C.comMarcado(C.novoControle('caixa'), true);
  assert.ok(C.lerControle(cx).marcado); assert.equal(C.textoDoControle(cx), '☒');
  let l = C.comPropriedades(C.novoControle('lista'), { itens: [{ texto: 'Conforme', valor: 'C' }, { texto: 'Não conforme', valor: 'NC' }] });
  l = C.comItem(l, 1); assert.equal(C.textoDoControle(l), 'Não conforme'); assert.ok(!C.lerControle(l).plc);
  const d = C.comData(C.novoControle('data'), '2026-12-05');
  assert.equal(C.textoDoControle(d), '05/12/2026'); assert.match(d, /w:fullDate="2026-12-05T00:00:00Z"/);
  assert.equal(C.textoDoControle(C.comPropriedades(d, { formato: "d 'de' MMMM 'de' yyyy" })), '5 de dezembro de 2026');
  assert.equal(C.formatarData('2026-12-05', "dddd, d 'de' MMMM 'de' yyyy"), 'sábado, 5 de dezembro de 2026');
});

test('bloqueio e Propriedades: título, marca e lock no lugar do Word; o conteúdo bloqueado não muda pela regra', () => {
  const b = C.comPropriedades(C.novoControle('texto'), { titulo: 'Lote', marca: 'efc_lote', bloqueio: 'sdtLocked' });
  assert.match(b, /<w:sdtPr><w:alias w:val="Lote"\/><w:tag w:val="efc_lote"\/><w:id w:val="-?\d+"\/><w:lock w:val="sdtLocked"\/><w:showingPlcHdr\/><w:text\/>/);
  assert.ok(C.naoApaga(b)); assert.ok(!C.naoMuda(b));
  assert.ok(C.naoMuda(C.comPropriedades(b, { bloqueio: 'contentLocked' })));
});

test('Seção repetida: itens, refazer com textos (um item por texto) e os parágrafos para desenhar', () => {
  const s = C.novaSecaoRepetida('<w:p><w:pPr><w:jc w:val="center"/></w:pPr><w:r><w:t>Ana</w:t></w:r></w:p>');
  assert.deepEqual(C.itensDaSecao(s).map((i) => i.texto), ['Ana']);
  const s2 = C.comItensDaSecao(s, ['Ana', 'Bruno']);
  assert.deepEqual(C.itensDaSecao(s2).map((i) => i.texto), ['Ana', 'Bruno']);
  assert.equal((C.paragrafosDoBloco(s2).match(/<w:jc w:val="center"\/>/g) || []).length, 2);
  assert.match(C.comBlocoPronto(C.novaGaleria(), 'aprovacao'), /Aprovado por/);
});
