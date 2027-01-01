/* v0.6.330 (D-328): a configuração de página do .xls e do .ods. As três amostras são a mesma pasta inventada (gerar-pagina-antigos.py), salva pelo LibreOffice. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { lerQualquer } from '../../src/planilha/xlsx/lerQualquer.js'; import { registroDaPagina, paginaDoXls, areaDoOds } from '../../src/planilha/xlsx/paginaAntigos.js'; import { gerarImpressao } from '../../src/planilha/imprimirLivro.js'; import { Motor } from '../../src/planilha/motor.js'; import { gravarOds } from '../../src/planilha/xlsx/odsSaida.js';
const abre = async (n, b) => (await lerQualquer(b || new Uint8Array(readFileSync(new URL('../amostras/papel/' + n, import.meta.url))), { nomeArquivo: n })).conteudo, imps = (c) => c.ordem.map((i) => c.abas[i].imp);
const perto = (a, b, n) => { for (const k of ['l', 'r', 't', 'b', 'cab', 'rod']) assert.ok(Math.abs(a.marg[k] - b.marg[k]) < 0.06, `${n} ${k}: ${a.marg[k]} e ${b.marg[k]}`); };
for (const ext of ['xls', 'ods']) test(`.${ext}: folha deitada, margens, cabeçalho e rodapé, área, títulos, quebra, grade e escala iguais aos do .xlsx`, async () => {
  const X = imps(await abre('amostra-pagina.xlsx')), c = await abre('amostra-pagina.' + ext), Y = imps(c); assert.equal(Y.length, 4);
  for (const i of [0, 1, 2, 3]) { const { marg: _a, papel: pa, vx: _v, ...a } = X[i], { marg: _b, papel: pb, vx: _w, ...b } = Y[i]; assert.deepEqual(b, a, 'aba ' + i); perto(Y[i], X[i], ext + ' aba ' + i); if (i !== 2) assert.equal(pb, pa); }
  assert.equal(Y[0].orient, 'paisagem'); assert.equal(Y[0].area, 'A1:E40'); assert.equal(Y[0].titLin, '1:2'); assert.deepEqual(Y[0].qL, [20]); assert.equal(Y[1].escala.pct, 70); assert.equal(Y[2].escala.modo, 'colunas'); assert.equal(Y[3].rod.c, '', 'sem o rodapé do app');
  const { paginas } = gerarImpressao(c, new Motor(c), { imp: Y[0], alvo: 'aba', abaId: c.ordem[0] }); assert.equal(paginas.length, 2); assert.ok(paginas[0].W > paginas[0].H); assert.ok(paginas[1].ops.some((o) => o.t === 'Folha 2 de 2'));
});
test('.ods: gravar e abrir de novo não muda a página', async () => { const c = await abre('amostra-pagina.ods'), v = await abre('v.ods', (await gravarOds(c, new Motor(c))).bytes); imps(c).forEach((a, i) => { const b = imps(v)[i], { marg: _m, ...x } = a, { marg: _n, ...y } = b; assert.deepEqual(y, x); perto(b, a, 'volta ' + i); }); });
test('os registros do Excel 95, com texto de um byte e quebra curta; área de várias partes e colunas repetidas', () => {
  const b = new Uint8Array(64), v = new DataView(b.buffer), P = {}, K = { u16: (i) => v.getUint16(i, true), f64: (i) => v.getFloat64(i, true), texto: () => '&LFicha&RPágina &P', largo: 0 }; v.setUint16(0, 2, true); v.setUint16(2, 7, true); v.setUint16(4, 15, true);
  assert.equal(registroDaPagina(P, 0x1b, 0, 6, K), true); assert.deepEqual(P.qL, [7, 15]); registroDaPagina(P, 0x14, 0, 5, K); v.setFloat64(8, 0.5, true); registroDaPagina(P, 0x26, 8, 8, K); assert.equal(registroDaPagina(P, 0x203, 0, 4, K), false);
  const q = paginaDoXls(P, [[6, "'Aba um'!$A$1:$B$9,'Aba um'!$D$1:$E$9"], [7, "'Aba um'!$A$1:$B$65536,'Aba um'!$A$1:$IV$3"]]); assert.equal(q.area, 'A1:B9;D1:E9'); assert.equal(q.titCol, 'A:B'); assert.equal(q.titLin, '1:3'); assert.equal(q.marg.l, 1.27); assert.equal(q.cab.e, 'Ficha'); assert.equal(q.cab.d, 'Página &[Página]');
  assert.deepEqual(areaDoOds("'Aba 1'.A1:'Aba 1'.C9 'Aba 1'.E1:'Aba 1'.F2"), { area: 'A1:C9;E1:F2' }); assert.deepEqual(areaDoOds(null), {});
});
