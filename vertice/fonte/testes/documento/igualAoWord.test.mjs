/* v0.6.326: as contas que deixam a folha igual à do Word, sem tela: listas (D-292, D-294, D-296, D-297), campo com texto (D-293, D-295) e tabulação (D-298). */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { lerEstilos } from '../../src/documento/estilos.js'; import { conteudoDoDocx } from '../../src/documento/conteudo.js'; import { camposDePagina } from '../../src/documento/camposPagina.js';
import { alturaPedaco } from '../../src/documento/colunas.js'; import { porExtenso } from '../../src/documento/numeroExtenso.js'; import { lerParagrafo } from '../../src/documento/docx/lerDocx.js'; import { filhos } from '../../src/documento/docx/xmlBruto.js'; import { cssDoTrecho } from '../../src/documento/esquema.js';
const abre = async (n) => conteudoDoDocx(new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url))), { nome: n }), parte = (c, n) => c.partes.find((p) => p.nome === n).texto;
test('a amostra de listas: a conta é da lista de base, o recomeço vale uma vez, o estilo de lista e o número por extenso', async () => {
  const c = await abre('papel/amostra-listas.docx'), E = lerEstilos({ estilos: parte(c, 'word/styles.xml'), numeracao: parte(c, 'word/numbering.xml') }), ps = c.corpo.blocos.filter((b) => b.tipo === 'p').map((b) => E.paragrafo(b.pPr).p);
  assert.deepEqual(ps.filter((p) => p.marcador).map((p) => p.marcador), ['1.', '2.', '2.1', '3.', '1.', '2.', '3.', '4.', '5.', 'Etapa Um:', 'Etapa Dois:']);
  const [estilo, margem] = ps.filter((p) => p.marcador).slice(7, 9); assert.deepEqual([estilo.esq, estilo.primeira], [85, -25], 'o recuo do estilo ganha do da lista'); assert.deepEqual([margem.esq, margem.primeira], [70, -18], 'mudar só a margem não tira o recuo pendurado');
});
test('recuo: sem lista vale o do estilo; lista ligada no parágrafo ganha do estilo; níveis que não recomeçam', () => {
  const L = (i, mais = '') => `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${i ? 'decimal' : 'upperRoman'}"/>${mais}<w:lvlText w:val="%1.%${i + 1}"/><w:pPr><w:ind w:left="${720 * (i + 1)}" w:hanging="360"/></w:pPr></w:lvl>`;
  const num = (mais) => `<w:numbering><w:abstractNum w:abstractNumId="7">${L(0)}${L(1, mais)}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="7"/></w:num></w:numbering>`, est = '<w:styles><w:style w:type="paragraph" w:default="1" w:styleId="N"/><w:style w:type="paragraph" w:styleId="L"><w:pPr><w:ind w:left="200"/></w:pPr></w:style></w:styles>';
  const p = (n) => `<w:pPr><w:pStyle w:val="L"/><w:numPr><w:ilvl w:val="${n}"/><w:numId w:val="1"/></w:numPr></w:pPr>`, E = lerEstilos({ estilos: est, numeracao: num('') }); assert.equal(E.paragrafo(p(0)).p.esq, 36); assert.equal(E.paragrafo('<w:pPr><w:pStyle w:val="L"/></w:pPr>').p.esq, 10);
  const conta = (E2) => [0, 1, 1, 0, 1].map((n) => E2.paragrafo(p(n)).p.marcador); assert.deepEqual(conta(lerEstilos({ estilos: est, numeracao: num('') })), ['I.I', 'I.1', 'I.2', 'II.II', 'II.1']); assert.deepEqual(conta(lerEstilos({ estilos: est, numeracao: num('<w:lvlRestart w:val="0"/>') })).slice(-1), ['II.3']);
  assert.deepEqual(conta(lerEstilos({ estilos: est, numeracao: num('<w:isLgl/>') })).slice(1, 3), ['1.1', '1.2'], 'estilo jurídico: os de cima em algarismo');
});
test('por extenso e ordinal, em português e inglês', () => {
  assert.deepEqual([1, 21, 100, 142].map((n) => porExtenso(n, 'cardinalText')), ['Um', 'Vinte e um', 'Cem', 'Cento e quarenta e dois']); assert.deepEqual([1, 12, 40].map((n) => porExtenso(n, 'ordinalText')), ['Primeiro', 'Décimo segundo', 'Quadragésimo']);
  assert.deepEqual([1, 12, 21, 30].map((n) => porExtenso(n, 'ordinalText', 'en-US')), ['First', 'Twelfth', 'Twenty-first', 'Thirtieth']); assert.deepEqual([2, 11, 23].map((n) => porExtenso(n, 'ordinal', 'en')), ['2nd', '11th', '23rd']); assert.equal(porExtenso(3, 'ordinal'), '3º'); assert.equal(porExtenso(1000, 'cardinalText'), '1000');
});
test('campo e texto no mesmo trecho: cada um no seu lugar, e o arquivo guarda como veio', () => {
  const F = (t) => `<w:fldChar w:fldCharType="${t}"/>`, C = (n, v) => F('begin') + `<w:instrText>${n}</w:instrText>` + F('separate') + `<w:t>${v}</w:t>` + F('end'), x = `<w:p><w:r><w:t xml:space="preserve">Página </w:t>${C('PAGE', '7')}<w:t xml:space="preserve"> de </w:t>${C('SECTIONPAGES', '9')}</w:r></w:p>`, p = lerParagrafo(x, filhos(x)[0]);
  assert.equal(p.bruto, x); assert.deepEqual(p.itens.filter((i) => i.tipo === 'texto').map((i) => i.texto), ['Página ', '7', ' de ', '9']); const m = camposDePagina(p.itens), k = (t) => p.itens.findIndex((i) => i.texto === t); assert.equal(m.get(k('7')), 'pagina'); assert.equal(m.get(k('9')), 'total'); assert.ok(m.sec.has(k('9')) && !m.sec.has(k('7')));
  const so = `<w:p><w:r>${F('begin')}<w:instrText>PAGE</w:instrText>${F('separate')}</w:r></w:p>`; assert.equal(lerParagrafo(so, filhos(so)[0]).itens.length, 1, 'só campo: o trecho fica inteiro');
});
test('a tabulação que sai do estilo não leva junto a nova do lado dela; o que o trecho desliga é escrito', () => {
  const E = lerEstilos({ estilos: '<w:styles><w:style w:type="paragraph" w:default="1" w:styleId="N"><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="8504"/></w:tabs></w:pPr></w:style></w:styles>' });
  assert.deepEqual(E.paragrafo('<w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="8503"/><w:tab w:val="clear" w:pos="8504"/></w:tabs></w:pPr>').p.tabs.map((t) => [t.pos, t.lider]), [[425.15, 'dot']]);
  const b = { fonte: 'Calibri', pt: 11, caps: true, negrito: true, oculto: true }, c = cssDoTrecho({ fonte: 'Calibri', pt: 11 }, b); assert.match(c, /font-weight:400/); assert.match(c, /text-transform:none/); assert.match(cssDoTrecho({ ...b }, b), /display:var\(--dc-oculto,none\)/, 'o que continua oculto some');
});
test('a altura do pedaço acompanha a tabela que foi dividida no meio da conta (D-302)', () => {
  const m = [{ i: 4, linhas: [{ altura: 30 }, { altura: 90 }] }]; assert.equal(alturaPedaco(m, { bloco: 4, de: 0, ate: 2 }), 120); m[0] = { i: 4, linhas: [{ altura: 30 }, { altura: 50 }, { altura: 45 }] }; assert.equal(alturaPedaco(m, { bloco: 4, de: 0, ate: 2 }), 80); assert.equal(alturaPedaco(m, { bloco: 9, de: 0, ate: 1 }), 0);
});
