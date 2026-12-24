/* v0.6.240: Proteger Pasta de Trabalho e Permitir Edição de Intervalos: regras, senha e ida e volta no Excel. Dados inventados. */
import { test } from 'node:test'; import assert from 'node:assert/strict';
import * as P from '../../src/planilha/protecao.js'; import * as O from '../../src/planilha/operacoes.js'; import { normalizarPlanilha } from '../../src/planilha/modelo.js'; import { escreverXlsx, abrirXlsx } from './_xlsx.mjs';
const novo = (mais = {}, pasta) => ({ v: 1, ordem: ['a1', 'a2'], estilos: [{}, { lib: true }], nomes: {}, seq: 3, abas: { a1: { id: 'a1', nome: 'Um', cel: { A1: { v: 1 }, B2: { v: 2 }, C3: { v: 3 }, D4: { v: 4, s: 1 } }, ...mais }, a2: { id: 'a2', nome: 'Dois', cel: {} } }, ...(pasta ? { protPasta: pasta } : {}) });
const muda = (k, v = { v: 9 }) => ({ [`conteudo.abas.a1.cel.${k}`]: v });

test('pasta protegida: a estrutura das abas não muda; as células e o resto sim', () => {
  const c = novo({}, {}); for (const r of [O.novaAba(c, 'a1').mud, O.duplicarAba(c, 'a1').mud, O.excluirAba(c, 'a2'), O.renomearAba(c, 'a1', 'Outro'), O.moverAba(c, 'a1', 1), { 'conteudo.abas.a1.oculta': true }, { 'conteudo.abas.a1.cor': '#f00' }]) assert.match(P.bloqueioDaPasta(c, r), /pasta de trabalho está protegida/);
  for (const r of [muda('A1'), { 'conteudo.abas.a1.larg': { 0: 90 } }, { 'conteudo.protPasta': undefined }, { 'conteudo.ordem': ['a1', 'a2'] }]) assert.equal(P.bloqueioDaPasta(c, r), null); assert.equal(P.bloqueioDaPasta(novo(), O.novaAba(novo(), 'a1').mud), null);
  assert.deepEqual(normalizarPlanilha(novo({}, { a: { password: 'CC1A', x: 1 } })).protPasta, { a: { password: 'CC1A', x: 1 } }); assert.deepEqual(normalizarPlanilha(novo({}, {})).protPasta, {}); assert.equal('protPasta' in normalizarPlanilha(novo()), false);
});

test('intervalos: sem senha fica livre, com senha diz qual abre, fora continua travado', async () => {
  const a = await P.embaralharSenha('segredo', 50), c = novo({ prot: 1, inter: [{ n: 'Livre', fx: 'A1:A5 F1' }, { n: 'Notas', fx: 'B2:B9', a }] });
  assert.equal(P.bloqueioDaAba(c, muda('A1')), null); assert.equal(P.bloqueioDaAba(c, muda('F1')), null); assert.equal(P.bloqueioDaAba(c, muda('D4')), null); const b = P.bloqueioDaAba(c, muda('B2')); assert.equal(b.intervalo.n, 'Notas');
  const f = P.bloqueioDaAba(c, muda('C3')); assert.ok(f.motivo && !f.intervalo); const j = P.bloqueioDaAba(c, { ...muda('B2'), ...muda('C3') }); assert.ok(!j.intervalo, 'uma fora de tudo: não adianta a senha'); assert.equal(P.bloqueioDaAba(c, { 'conteudo.abas.a1.cel': { ...c.abas.a1.cel, B2: { v: 7 }, A1: { v: 5 } } }).intervalo.n, 'Notas');
  assert.equal(await P.conferirSenha(a, 'segredo'), true); assert.equal(await P.conferirSenha(a, 'Segredo'), false); P.abrirIntervalo('a1', c.abas.a1.inter[1]); assert.equal(P.bloqueioDaAba(c, muda('B3')), null); P.fecharIntervalos('a1'); assert.ok(P.bloqueioDaAba(c, muda('B3')));
  assert.ok(P.bloqueioDaAba(c, { 'conteudo.abas.a1.inter': [] }), 'os intervalos não mudam com a aba protegida'); assert.equal(P.bloqueioDaAba(novo({ inter: c.abas.a1.inter }), muda('C3')), null);
});

test('células digitadas e linhas inseridas', () => {
  assert.equal(P.lerAreas('b2:c5; $E$1').fx, 'B2:C5 E1'); assert.match(P.lerAreas('Um!B2').erro, /não é uma área/); assert.match(P.lerAreas('xx').erro, /não é/); assert.match(P.lerAreas(' ').erro, /Diga/); assert.equal(P.lerAreas('C:C').fx ? 1 : 0, 1);
  const l = [{ n: 'x', fx: 'B2:B9 D1' }, { n: 'y', fx: 'A1' }]; const m = P.moverIntervalos(l, 'l', 3, 2); assert.equal(m[0].fx, 'B2:B11 D1'); assert.equal(m[1], l[1]);
});

test('no Excel: pasta, intervalos e senhas vão e voltam iguais', async () => {
  const a = await P.embaralharSenha('ab&1', 20), c = novo({ prot: 1, inter: [{ n: 'Livre', fx: 'A1:A5 F1' }, { n: 'Notas', fx: 'B2:B9', a, sd: 'O:WDG:WDD:(A;;CC;;;WD)' }] }, { a, j: 1 }), b = await escreverXlsx(c), wb = await b.ler('xl/workbook.xml');
  assert.match(wb, /<workbookPr\/><workbookProtection workbookAlgorithmName="SHA-512" workbookHashValue="[^"]+" workbookSaltValue="[^"]+" workbookSpinCount="20" lockStructure="1" lockWindows="1"\/><bookViews>/); assert.match(b.folha(1), /<sheetProtection[^>]*\/><protectedRanges><protectedRange sqref="A1:A5 F1" name="Livre"\/><protectedRange algorithmName="SHA-512"/);
  const v = await abrirXlsx(b.bytes); assert.deepEqual(v.protPasta, c.protPasta); assert.deepEqual(v.abas[v.ordem[0]].inter, c.abas.a1.inter); assert.equal(await P.conferirSenha(v.protPasta.a, 'ab&1'), true);
  const s = await escreverXlsx(novo()); assert.ok(!/Protection|protectedRange/.test(await s.ler('xl/workbook.xml') + s.folha(1))); assert.equal('protPasta' in await abrirXlsx(s.bytes), false);
});
