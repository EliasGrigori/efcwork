/* v0.6.257: revisão geral do Documento: D-127 (hora do comentário), D-135 (controle dentro de controle), D-137 (documento sem parágrafo). Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { dataWord, instante, definirHoraDoWord } from '../../src/documento/comentariosXml.js';
import { itensDaSecao, paragrafosDoBloco } from '../../src/documento/controlesBase.js';
import { conteudoDoDocx, docxDoConteudo } from '../../src/documento/conteudo.js';
import { criarZip } from '../../src/planilha/xlsx/zip.js';
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', docx = (corpo) => criarZip([{ nome: 'word/document.xml', dados: `<?xml version="1.0"?><w:document ${W}><w:body>${corpo}</w:body></w:document>` }]);
test('D-127: a hora do comentário é a do relógio de quem escreveu, na ida e na volta do Word', () => {
  const d = new Date(2026, 11, 25, 9, 30, 5); assert.equal(dataWord(d), '2026-12-25T09:30:05'); assert.equal(instante(dataWord(d)), d.getTime());
  definirHoraDoWord([{ nome: 'docProps/app.xml', texto: '<Properties><Application>Microsoft Office Word</Application></Properties>' }]); assert.equal(instante('2026-12-25T09:30:05Z'), d.getTime()); assert.equal(instante(dataWord(d)), d.getTime()); definirHoraDoWord([]); assert.equal(instante('2026-12-25T12:30:05Z'), Date.UTC(2026, 11, 25, 12, 30, 5), 'os comentários antigos do Vértice continuam na hora certa'); assert.ok(Number.isNaN(instante('')));
});
test('D-135: a seção repetida com outro controle dentro de cada item', () => {
  const p = (t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`, sdt = (pr, c) => `<w:sdt><w:sdtPr>${pr}</w:sdtPr><w:sdtContent>${c}</w:sdtContent></w:sdt>`, b = sdt('<w15:repeatingSection/>', ['Ana', 'Bia'].map((n) => sdt('<w15:repeatingSectionItem/>', sdt('<w:text/>', p(n)) + p('depois de ' + n))).join('') + sdt('<w:text/>', p('fora')));
  assert.deepEqual(itensDaSecao(b).map((i) => i.texto), ['Ana\ndepois de Ana', 'Bia\ndepois de Bia']); const x = paragrafosDoBloco(b); assert.equal((x.match(/<w:sdt>/g) || []).length, (x.match(/<\/w:sdt>/g) || []).length); assert.deepEqual(itensDaSecao('<w:sdt><w:sdtContent>'), []);
});
test('D-137: documento só com tabela, ou vazio, ganha um parágrafo para escrever; o que já tem fica como está', async () => {
  const t = '<w:tbl><w:tr><w:tc><w:p/></w:tc></w:tr></w:tbl>', s = '<w:sectPr/>'; for (const [c, q] of [['', ['p']], [s, ['p', 'w:sectPr']], [t, ['w:tbl', 'p']], [t + s, ['w:tbl', 'p', 'w:sectPr']], ['<w:p/>' + t + s, ['p', 'w:tbl', 'w:sectPr']]]) { const x = await conteudoDoDocx(await docx(c)); assert.deepEqual(x.corpo.blocos.map((b) => b.nome || b.tipo), q); const y = await conteudoDoDocx((await docxDoConteudo(x)).bytes || await docxDoConteudo(x)); assert.deepEqual(y.corpo.blocos.map((b) => b.nome || b.tipo), q); }
  await assert.rejects(conteudoDoDocx(new Uint8Array([1, 2, 3])), /do Word \(\.docx\)/); await assert.rejects(conteudoDoDocx(await criarZip([{ nome: 'word/document.xml', dados: '<!DOCTYPE x><w:document/>' }])), /quebrado/);
});
