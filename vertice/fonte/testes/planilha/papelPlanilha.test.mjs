/* v0.6.328: a Planilha na tela, no papel e no Excel iguais: D-304 a D-319, com a amostra inventada amostras/papel/amostra-planilha-papel.xlsx. */
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { lerXlsx, larguraPadraoDoExcel } from '../../src/planilha/xlsx/ler.js'; import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js'; import { Motor } from '../../src/planilha/motor.js'; import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { formatar, geralQueCabe } from '../../src/planilha/formato.js'; import { lerEntrada } from '../../src/planilha/entrada.js'; import { lerValorTexto } from '../../src/planilha/valores.js';
import { gerarImpressao, areaUsada } from '../../src/planilha/imprimirLivro.js'; import { escalaExcel } from '../../src/planilha/graficos.js'; import { svgDoGrafico } from '../../src/planilha/desenhoGrafico.js'; import { arrumarTexto, folgaDoDesenho } from '../../src/planilha/formas.js';
import { lugarGirado } from '../../src/planilha/textoGirado.js'; import { larguraDoDigito, larguraDoPx, pxDaLargura } from '../../src/planilha/xlsx/larguraDigito.js'; import { normalizarObjetos, recorteDoObjeto } from '../../src/planilha/objetos.js'; import { sugestaoPainel } from '../../src/planilha/impressao.js'; import { pdfDasPaginas } from '../../src/planilha/impressaoPdf.js';
const AM = new URL('../amostras/papel/amostra-planilha-papel.xlsx', import.meta.url), abre = async (b) => (await lerXlsx(new Uint8Array(b || readFileSync(AM)))).conteudo, aba = (c, i) => c.abas[c.ordem[i]];
const t = (v, f) => formatar(v, f).t;

test('fração: o número inteiro, a parte que sobra e o alinhamento (D-309)', () => {
  assert.equal(t(25.378, '# ??/??'), '25 31/82'); assert.equal(t(0.389, '# ?/?'), ' 2/5'); assert.equal(t(2.5, '# ?/?'), '2 1/2'); assert.equal(t(-0.5, '# ?/?'), '- 1/2'); assert.equal(t(3, '# ?/?'), '3    '); assert.equal(t(0.99, '# ?/?'), '1    ');
  assert.equal(t(0.389, '# ?/8'), ' 3/8'); assert.equal(t(25.378, '# ??/16'), '25  6/16'); assert.equal(t(Math.PI, '?/?'), '22/7'); assert.equal(t(Math.PI, '# ???/???'), '3  16/113'); assert.equal(t(2.5, '"Lote "# ?/?" m"'), 'Lote 2 1/2 m'); assert.equal(t(0, '# ?/?'), '0    ');
  assert.equal(t(46000, 'dd/mm/yyyy'), '09/12/2025', 'a barra da data continua da data'); assert.equal(t(1234.5, '#,##0.00'), '1.234,50');
  assert.deepEqual(lerEntrada('0 1/2'), { v: 0.5, nf: '# ?/?' }); assert.deepEqual(lerEntrada('1 12/35'), { v: 1 + 12 / 35, nf: '# ??/??' }); assert.equal(lerEntrada('-2 3/4').v, -2.75); assert.equal(lerEntrada('1/2').nf, 'dd/mm/yyyy', 'sozinho é data'); assert.equal(lerEntrada('1/2', '# ?/?').v, 0.5, 'na célula Fração, não'); assert.equal(lerValorTexto('1 1/2'), 1.5);
});
test('mês e dia na língua do formato (D-312) e o Geral que não cabe (D-320)', () => {
  assert.equal(t(46000, '[$-409]dddd, mmmm d, yyyy'), 'Tuesday, December 9, 2025'); assert.equal(t(46000, '[$-409]d-mmm-yy'), '9-Dec-25'); assert.equal(t(46000, '[$-416]mmm/yy'), 'dez/25'); assert.equal(t(46000, '[$-F800]dddd'), 'terça-feira'); assert.equal(t(46000, 'dd/mmm'), '09/dez');
  const lg = (s) => s.length; assert.equal(geralQueCabe(0.9473684210, lg, 8), '0,947368'); assert.equal(geralQueCabe(1163030303, lg, 8), '1,16E+09'); assert.equal(geralQueCabe(1163030303, lg, 3), null);
});
test('a amostra: regra ligada a uma célula, sem rodapé do app, grupo escondido, forma virada no lugar (D-306, D-307, D-308, D-311)', async () => {
  const c = await abre(), a = aba(c, 0); assert.equal(a.cf.length, 1); assert.equal(a.cf[0].t, 'expression'); assert.match(a.cf[0].f1, /SEARCH\(\$A\$11/);
  assert.equal(a.imp.rod.c, ''); assert.equal(a.imp.vx, 1); assert.ok(Math.abs(a.imp.marg.l - 1.27) < 0.03); assert.equal(sugestaoPainel(a.imp, [{ w: 3000, h: 400, x: 0, y: 0 }]).imp.orient, 'paisagem', 'continua contando como nunca configurada');
  const o = aba(c, 1).objs; assert.equal(o.length, 4); assert.ok(!JSON.stringify(o).includes('não pode aparecer')); const [seta, pe, sub, bal] = o; assert.ok(seta.w > seta.h * 2 && Math.abs(seta.w - 190) < 1.5 && Math.abs(seta.h - 72) < 1.5, 'a caixa de antes de virar'); assert.ok(pe.dy < 0 && pe.l === 0 && pe.partes[0].texto.dp === 1);
  assert.deepEqual(normalizarObjetos(o).map((q) => [q.dx, q.dy]), o.map((q) => [q.dx, q.dy]), 'a folga negativa da virada não se perde'); assert.equal(normalizarObjetos([{ ...sub, dy: -50 }])[0].dy, 0);
  assert.ok(Math.abs(arrumarTexto(sub.partes[0].texto, 300).linhas[0].pedacos[0].tam - 20 * 4 / 3) < 0.01, 'sublinhado do tamanho certo (D-314)');
  const f = folgaDoDesenho(bal); assert.ok(f[0] > 80 && f[3] > 30, 'a ponta do balão'); assert.ok(folgaDoDesenho(seta)[3] > 50); assert.equal(folgaDoDesenho(sub), null);
  const G = { z: 1, cc: 0, cl: 0, hw: 30, hh: 20, fx: 0, fy: 0, W: 900, H: 600 }, r = recorteDoObjeto(pe, { x: 250, y: -50, w: 38, h: 216 }, G); assert.equal(r.visivel, true); assert.ok(r.corte.l < -80 && r.corte.r < -80, 'o que passa dos lados não é cortado');
});
test('ida e volta: o lugar das formas viradas, o grupo escondido, o rodapé vazio, as larguras e o rótulo escrito à mão', async () => {
  const c = await abre(), b = (await gravarXlsx(c, new Motor(c))).bytes, v = await abre(b), z = lerZip(b), x = async (n) => z.texto(n);
  assert.deepEqual(aba(v, 0).imp, aba(c, 0).imp); assert.match(await x('xl/worksheets/sheet1.xml'), /<headerFooter\/>/);
  aba(c, 1).objs.forEach((o, i) => { const q = aba(v, 1).objs[i]; for (const k of ['l', 'c', 'dx', 'dy', 'w', 'h']) assert.ok(Math.abs(o[k] - q[k]) < 1, `${o.nome} ${k}: ${o[k]} e ${q[k]}`); });
  const d = await x('xl/drawings/drawing2.xml'); assert.match(d, /upright="1"/); assert.match(d, /<xdr:from><xdr:col>1<\/xdr:col><xdr:colOff>\d{1,4}<\/xdr:colOff><xdr:row>1<\/xdr:row>/, 'a âncora é o lugar já virado');
  const bo = (await gravarXlsx(c, new Motor(c), { original: new Uint8Array(readFileSync(AM)) })).bytes, d1 = await lerZip(bo).texto('xl/drawings/drawing2.xml'); assert.equal((d1.match(/name="Grupo escondido" hidden="1"/g) || []).length, 1, 'o grupo escondido volta, uma vez'); assert.ok(d1.includes('não pode aparecer')); assert.equal(aba(await abre(bo), 1).objs.length, 4);
  assert.equal(aba(v, 0).larg[0], aba(c, 0).larg[0]); assert.equal(aba(v, 0).largP, 72); const g = aba(v, 2).objs[0].g; assert.equal(JSON.stringify(g).includes('Recorde da semana'), true);
});
test('a largura das colunas pela letra da pasta (D-317)', () => {
  assert.deepEqual([['Calibri', 11], ['Arial', 10], ['Arial', 11], ['Calibri', 12], ['Arial', 12], ['Verdana', 10], [undefined, undefined]].map((q) => larguraDoDigito(...q)), [7, 7, 8, 8, 9, 8, 7]);
  assert.equal(larguraPadraoDoExcel({}), 64); assert.equal(larguraPadraoDoExcel({}, 8), 72); assert.equal(pxDaLargura(8.43), 59); for (const d of [7, 8, 9, 13]) for (const px of [12, 64, 101, 333]) assert.equal(pxDaLargura(larguraDoPx(px, d), d), px);
});
test('o papel: texto que passa da última coluna sai inteiro e continua na outra folha; girado, recuado e cabendo (D-304, D-313, D-316)', async () => {
  const c = await abre(), m = new Motor(c), id = c.ordem[0]; assert.ok(areaUsada(c, m, id).c2 > 7); const { paginas } = gerarImpressao(c, m, { imp: aba(c, 0).imp, alvo: 'aba', abaId: id, nomeArquivo: 'x' }); assert.equal(paginas.length, 2);
  const ops = paginas[0].ops.filter((o) => o.k === 'text'), de = (s) => ops.find((o) => o.t === s); assert.ok(paginas[1].ops.some((o) => o.k === 'text' && o.t.startsWith('Observação que passa') && o.x < o.clip.x), 'continua na folha da direita'); assert.ok(!ops.some((o) => /Página/.test(o.t)));
  assert.equal(de('Insumo').gira[0], -90); assert.equal(de('Conferido').gira[0], 90); assert.equal(de('Fração').gira[0], -45); assert.ok(de('P').y < de('É').y && !de('P').gira); assert.ok(de('Calcário').x - Math.min(...ops.filter((o) => o.t === 'sim').map((o) => o.x)) > 10, 'com recuo'); assert.ok(de('2 1/2'));
  const tx = new TextDecoder('latin1').decode(pdfDasPaginas(paginas, {})); assert.match(tx, /0\.00000 1\.00000 -1\.00000 0\.00000 [\d.-]+ [\d.-]+ cm/, 'o giro no PDF'); c.estilos.push({}); const cel = aba(c, 0).cel; cel.B11 = { v: 1e9 / 3 }; const p2 = gerarImpressao(c, new Motor(c), { imp: aba(c, 0).imp, alvo: 'aba', abaId: id }).paginas[0].ops; assert.ok(p2.some((o) => /^3,3+E\+08$|^333333333(,\d+)?$/.test(o.t)), 'número em Geral igual à tela');
});
test('texto girado: cada alinhamento no seu canto', () => {
  const q = (rot, al, av, mais = {}) => lugarGirado({ texto: 'abcdefghij', rot, al, av, x: 0, y: 0, w: 100, h: 200, tam: 10, pad: 2, lg: (s) => s.length * 6, ...mais });
  assert.ok(q(90, 'e').cx < 20 && q(90, 'd').cx > 80 && q(90, 'c').cx === 50 && q(90).cx > 80 && q(180).cx < 20); assert.ok(q(90, 'c').cy > 150 && q(90, 'c', 't').cy < 50 && q(90, 'c', 'm').cy === 100); assert.equal(q(90, 'c').ang, -90); assert.equal(q(135, 'c').ang, 45); assert.ok(q(45, 'e').solto && q(45, 'e').cx > 15);
  const l = q(90, 'c', 'm', { h: 40, quebrar: (s, lg) => [s.slice(0, 5), s.slice(5)] }); assert.equal(l.linhas.length, 2); assert.ok(l.linhas[1].y - l.linhas[0].y > 12); assert.equal(q(255, 'c', 'm').linhas.length, 10);
});
test('a escala dos gráficos do Excel e o rótulo escrito à mão (D-318 e D-319)', async () => {
  const e = (...q) => { const r = escalaExcel(...q); return [r.min, r.max, r.passo]; }; assert.deepEqual(e(2, 8, 10), [0, 9, 1]); assert.deepEqual(e(1, 15, 9), [0, 16, 2]); assert.deepEqual(e(95, 99, 10), [93, 100, 1]); assert.deepEqual(e(0.1, 1, 10, { pct: true }), [0, 1, 0.1]); assert.deepEqual(e(1, 15, 9, { fx: { passo: 5 } }), [0, 20, 5]); assert.deepEqual(e(-20, -5, 8), [-25, 0, 5]); assert.deepEqual(e(1, 15, 9, { fx: { min: 0, max: 20 } }), [0, 20, 5]);
  const c = await abre(), m = new Motor(c), g = aba(c, 2).objs; for (const [i, q] of g.entries()) { const s = svgDoGrafico(q.g, null, { w: q.w, h: q.h, lerFaixa: () => null }); assert.match(s, />0<\/text>/, 'começa no zero'); assert.match(s, />9<\/text>/); assert.equal(s.includes('Recorde da semana'), i === 0); } assert.ok(m);
});
