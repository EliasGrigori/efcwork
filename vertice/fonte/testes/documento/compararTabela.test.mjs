/* v0.6.296: o Comparar dentro das tabelas. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { compararDocumentos, combinarDocumentos } from '../../src/documento/comparar.js';
import { xmlDecidido } from '../../src/documento/comandosAlteracoes.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { corpoXml } from '../../src/documento/docx/gravarDocx.js';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', T = (ls) => `<w:tbl><w:tblPr/><w:tblGrid><w:gridCol w:w="1000"/><w:gridCol w:w="1000"/></w:tblGrid>${ls.map((l) => `<w:tr>${l.map((c) => `<w:tc><w:tcPr><w:tcW w:w="1000" w:type="dxa"/></w:tcPr>${String(c).split('/').map((t) => `<w:p><w:r><w:t>${t}</w:t></w:r></w:p>`).join('')}</w:tc>`).join('')}</w:tr>`).join('')}</w:tbl>`;
const C = (x) => lerCorpo(`<w:document ${NS}><w:body>${x}<w:p/><w:sectPr/></w:body></w:document>`), comp = (a, b) => corpoXml(compararDocumentos({ corpoA: C(a), corpoB: C(b), partesB: [], autor: 'Rui', data: 'D' }).corpo), limpo = (x) => x.replace(/<w:tcPr>.*?<\/w:tcPr>|<w:tblGrid>.*?<\/w:tblGrid>|<w:tblPr\/>/g, '').replace(/ w:id="\d+" w:author="Rui" w:date="D"/g, '').replace(/ xml:space="preserve"/g, '');
const texto = (x) => [...x.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map((l) => [...l[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map((c) => [...c[0].matchAll(/<w:t(?: [^>]*)?>([^<]*)</g)].map((t) => t[1]).join('')).join('|'));
const A = [['Ponto', 'Cloro'], ['Poço 1', '1,2 ppm'], ['Poço 2', '0,8'], ['Caixa', '1,0']];
test('valor trocado: só a palavra fica marcada, o resto da tabela igual', () => {
  const B = structuredClone(A); B[1][1] = '1,5 ppm'; const x = limpo(comp(T(A), T(B))); assert.match(x, /<w:del><w:r><w:delText>1,2<\/w:delText><\/w:r><\/w:del><w:ins><w:r><w:t>1,5<\/w:t><\/w:r><\/w:ins><w:r><w:t> ppm/); assert.equal((x.match(/<w:(?:ins|del)>/g) || []).length, 2); assert.ok(!/trPr/.test(x));
});
test('linha nova, linha que saiu e linha renomeada', () => {
  const B = [A[0], ['Poço 1', '1,2 ppm'], ['Poço novo', '2,0'], A[2]], x = comp(T(A), T(B)), l = limpo(x); assert.match(l, /<w:trPr><w:ins\/><\/w:trPr><w:tc><w:p>.*?Poço/); assert.match(l, /<w:trPr><w:del\/><\/w:trPr><w:tc><w:p>.*?<w:delText>Caixa/);
  assert.deepEqual(texto(xmlDecidido(x, true)), B.map((r) => r.join('|')), 'aceitar tudo dá o revisado'); assert.deepEqual(texto(xmlDecidido(x, false)), A.map((r) => r.join('|')), 'rejeitar tudo dá o original');
});
test('tabela nova e tabela que saiu', () => {
  const n = comp('<w:p><w:r><w:t>x</w:t></w:r></w:p>', '<w:p><w:r><w:t>x</w:t></w:r></w:p>' + T(A)); assert.equal((n.match(/<w:trPr><w:ins /g) || []).length, 4); const s = comp(T(A), '<w:p><w:r><w:t>x</w:t></w:r></w:p>'); assert.equal((s.match(/<w:trPr><w:del /g) || []).length, 4); assert.match(s, /<w:delText[^>]*>Poço 1/);
});
test('parágrafos dentro da célula e tabela igual', () => {
  const B = structuredClone(A); B[3][1] = '1,0/conferido'; const x = comp(T(A), T(B)); assert.equal((x.match(/<w:ins [^>]*><w:r>/g) || []).length, 1); assert.ok(!/<w:(?:ins|del)\b/.test(comp(T(A), T(A)))); assert.deepEqual(texto(xmlDecidido(x, false)), A.map((r) => r.join('|')));
});
test('ao acaso: aceitar dá sempre o revisado e rejeitar dá sempre o original', () => {
  let s = 7; const r = (n) => (s = (s * 1103515245 + 12345) % 2147483648) % n, pal = ['um', 'dois', 'três', 'a b', 'c, d', '1,5', ''];
  for (let k = 0; k < 400; k++) { const a = Array.from({ length: 1 + r(6) }, () => [pal[r(7)], pal[r(7)]]), b = structuredClone(a); for (let i = 0; i < 1 + r(4); i++) { const q = r(3), p = r(b.length); if (q === 0) b.splice(p, 0, [pal[r(7)], pal[r(7)]]); else if (q === 1 && b.length > 1) b.splice(p, 1); else b[p % b.length][r(2)] = pal[r(7)]; }
    const x = comp(T(a), T(b)); assert.deepEqual(texto(xmlDecidido(x, true)), b.map((l) => l.join('|')), 'aceitar ' + k); assert.deepEqual(texto(xmlDecidido(x, false)), a.map((l) => l.join('|')), 'rejeitar ' + k); }
});
test('Combinar também', () => { const B = structuredClone(A); B[2][1] = '0,9'; const x = corpoXml(combinarDocumentos({ corpoA: C(T(A)), partesA: [], corpoB: C(T(B)), partesB: [], autor: 'Rui', data: 'D' }).corpo); assert.match(x, /<w:delText[^>]*>0,8<\/w:delText>/); });
test('tabela com controle entre as linhas: compara também e a caixa continua no lugar (v0.6.299; na v0.6.297 só avisava)', () => {
  const s = (v, x = '') => T(A).replace('<w:tr>', '<w:sdt><w:sdtPr/><w:sdtContent><w:tr>').replace('</w:tbl>', '</w:sdtContent></w:sdt></w:tbl>').replace('0,8', v).replace(/<w:tr>(?=<w:tc>(?:(?!<w:tr>)[\s\S])*Caixa)/, x + '<w:tr>'), r = compararDocumentos({ corpoA: C(s('0,8')), corpoB: C(s('0,9', '<w:tr><w:tc><w:p><w:r><w:t>n</w:t></w:r></w:p></w:tc><w:tc><w:p/></w:tc></w:tr>')), partesB: [], autor: 'Rui', data: 'D' }), x = corpoXml(r.corpo);
  assert.equal(r.semMarca, 0); assert.match(x, /<w:delText[^>]*>0,8</); assert.equal((x.match(/<w:trPr><w:ins /g) || []).length, 1); assert.equal((x.match(/<w:sdtContent>/g) || []).length, 1); assert.deepEqual(texto(xmlDecidido(x, false)), A.map((l) => l.join('|'))); lerCorpo(x);
});
test('controle do Word que ocupa parágrafos: o texto de dentro também se compara; o sumário não', () => {
  const s = (t, g = '') => `<w:sdt><w:sdtPr>${g}</w:sdtPr><w:sdtContent><w:p><w:r><w:t>${t}</w:t></w:r></w:p></w:sdtContent></w:sdt>`, x = comp(s('um dois'), s('um três')); assert.match(x, /<w:sdtContent><w:p><w:r><w:t[^>]*>um <\/w:t><\/w:r><w:del /); assert.ok(!/<w:del /.test(comp(s('um', '<w:docPartObj><w:docPartGallery w:val="Table of Contents"/></w:docPartObj>'), s('dois', '<w:docPartObj><w:docPartGallery w:val="Table of Contents"/></w:docPartObj>'))));
});
