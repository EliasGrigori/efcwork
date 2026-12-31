/* v0.6.307: a formatação na proposta de mudança do Documento (propostaFormato.js), parte sem tela, com documentos inventados. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs';
import { conteudoDoDocx, parteTexto } from '../../src/documento/conteudo.js'; import { lerEstilos } from '../../src/documento/estilos.js';
import { paragrafosDe, itensDe, avaliar, aplicarItens, rascunhoDe, trechosMudados, vistaDoRascunho, podeTirar, lugarDe, entradaDe } from '../../src/documento/propostaDoc.js';
import { CAMPOS_F, comLetra, lerOps, mudarBase, opsDe } from '../../src/documento/propostaFormato.js'; import { nomeDaCor } from '../../src/nucleo/nomeCor.js';
const dir = new URL('../amostras/', import.meta.url), abre = async (n) => conteudoDoDocx(new Uint8Array(readFileSync(new URL(n, dir))), { nome: n }), doc = (c) => { const q = (n) => parteTexto(c, n); return lerEstilos({ estilos: q('word/styles.xml'), numeracao: q('word/numbering.xml'), tema: q('word/theme/theme1.xml') }); };
const P = (...itens) => ({ tipo: 'p', abre: '<w:p>', pPr: '', bruto: '', assin: '', itens }), T = (texto, rPr = '') => ({ tipo: 'texto', texto, rPr }), corpo = (...blocos) => ({ antes: '', depois: '', blocos }), E0 = lerEstilos({});
const itensP = (c, n) => paragrafosDe(c).lista[n - 1].p.itens.map((i) => [i.texto, i.rPr || '', ...(i.rev ? [i.rev.t] : [])]);
const ops = [{ a: 6, z: 8, m: { b: 1, cor: 'C00000' } }];

test('a letra em XML, na ordem do Word; o que veio de fora é conferido', () => {
  assert.equal(comLetra('<w:rPr><w:rFonts w:ascii="Arial"/><w:sz w:val="20"/></w:rPr>', { b: 1, cor: 'C00000', re: 'yellow', u: 1, s: 0, tam: 14 }), '<w:rPr><w:rFonts w:ascii="Arial"/><w:b/><w:bCs/><w:strike w:val="0"/><w:color w:val="C00000"/><w:sz w:val="28"/><w:szCs w:val="28"/><w:highlight w:val="yellow"/><w:u w:val="single"/></w:rPr>');
  assert.equal(lerOps('[{"a":0,"z":3,"m":{"cor":"\\"/><w:x"}}]'), null); assert.equal(lerOps('{}'), null); assert.equal(lerOps('[{"a":3,"z":1,"m":{"b":1}}]'), null); assert.deepEqual(lerOps('[{"a":0,"z":3,"m":{"b":1,"x":2}},{"al":"both"}]'), [{ a: 0, z: 3, m: { b: 1 } }, { al: 'both' }]);
  assert.deepEqual(['C00000', 'FFC000', '92D050', '0070C0'].map(nomeDaCor), ['vermelho', 'amarelo', 'verde', 'azul']);
});
test('só a formatação: o texto fica, e a mudança aparece marcada para quem decide', () => {
  const c = corpo(P(T('Lavar 15 minutos')), P(T('Fim'))), l = paragrafosDe(c).lista, it = itensDe(l, { textos: {}, novos: [], fmts: { 1: ops } }, E0);
  assert.deepEqual(it.map((x) => [x.cel, x.at, x.dt, lugarDe(x), entradaDe(x)]), [['F1', '"15": sem negrito, letra preta', '"15": negrito, letra vermelha', 'Parágrafo 1, formatação', 1]]);
  const a = avaliar(c, it); assert.equal(a[0].sit, 'ok'); const f = aplicarItens(c, a), N = '<w:rPr><w:b/><w:bCs/><w:color w:val="C00000"/></w:rPr>'; assert.deepEqual(itensP(f, 1), [['Lavar ', ''], ['15', N], [' minutos', '']]);
  assert.equal(avaliar(f, it)[0].sit, 'ja'); const m = aplicarItens(c, a, { autor: 'Rui' }); assert.match(itensP(m, 1)[1][1], /<w:rPrChange w:id="\d+" w:author="Rui"/); assert.deepEqual(rascunhoDe(c, it).fmts, { 1: ops });
});
test('texto e formatação juntos, cada um com a sua caixa: dá para aceitar só um', () => {
  const c = corpo(P(T('Lavar 15 minutos'))), l = paragrafosDe(c).lista, novo = 'Lavar bem 15 minutos', it = itensDe(l, { textos: { 1: novo }, novos: [], fmts: { 1: [{ a: 10, z: 12, m: { b: 1 } }, { al: 'center' }] } }, E0); assert.deepEqual(it.map((x) => x.cel), ['P1', 'F1']); assert.match(it[1].dt, /^"15": negrito; alinhado no centro$/);
  const a = avaliar(c, it); assert.deepEqual(a.map((x) => x.sit), ['ok', 'ok']); const N = '<w:rPr><w:b/><w:bCs/></w:rPr>', os2 = aplicarItens(c, a); assert.deepEqual(itensP(os2, 1), [['Lavar bem ', ''], ['15', N], [' minutos', '']]); assert.match(os2.blocos[0].pPr, /<w:jc w:val="center"\/>/);
  assert.deepEqual(itensP(aplicarItens(c, [a[1]]), 1), [['Lavar ', ''], ['15', N], [' minutos', '']]); assert.deepEqual(itensP(aplicarItens(c, [a[0]]), 1), [[novo, '']]); assert.deepEqual(avaliar(os2, it).map((x) => x.sit), ['ja', 'ja']);
  /* alguém já trocou o texto do mesmo jeito: a formatação ainda vale */ assert.deepEqual(avaliar(aplicarItens(c, [a[0]]), it).map((x) => x.sit), ['ja', 'ok']);
});
test('parágrafo novo formatado, e o documento que mudou depois', () => {
  const c = corpo(P(T('Um ponto qualquer aqui')), P(T('Fim'))), l = paragrafosDe(c).lista, it = itensDe(l, { textos: {}, novos: [{ n: 1, texto: 'Atenção: use luvas', ops: [{ a: 0, z: 8, m: { b: 1, re: 'yellow' } }] }], fmts: { 1: [{ a: 3, z: 8, m: { i: 1 } }] } }, E0);
  assert.deepEqual(it.map((x) => [x.cel, entradaDe(x)]), [['F1', 1], ['NA1', 'NA1'], ['FA1', 'NA1']]); const f = aplicarItens(c, avaliar(c, it)); assert.deepEqual(itensP(f, 2), [['Atenção:', '<w:rPr><w:b/><w:bCs/><w:highlight w:val="yellow"/></w:rPr>'], [' use luvas', '']]); assert.equal(itensP(f, 1)[1][0], 'ponto');
  const r = rascunhoDe(c, it); assert.deepEqual([r.novos[0].ops.length, Object.keys(r.fmts)], [1, ['1']]); assert.deepEqual(avaliar(c, it.filter((x) => x.cel !== 'NA1')).map((x) => x.sit), ['ok', 'sem']);
  const d = corpo(P(T('Capa')), P(T('Um ponto bem qualquer aqui')), P(T('Fim'))), a = avaliar(d, it); assert.deepEqual(a.map((x) => x.sit), ['mudou', 'sem', 'sem']); assert.equal(itensP(aplicarItens(d, [a[0]]), 2)[1][0], 'ponto');
  assert.deepEqual(mudarBase([{ a: 0, z: 9, m: { b: 1 } }], 'um dois três', 'um três'), [{ a: 0, z: 4, m: { b: 1 } }]); assert.deepEqual(opsDe([null], [null], 'left', 'left'), []);
});
test('nas amostras: 40 formatações ao acaso por documento, a letra fica como pedida e o texto não muda', async () => {
  let s = 9; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, n = (k) => Math.floor(rnd() * k);
  const M = [() => ({ b: n(2) }), () => ({ i: n(2) }), () => ({ u: n(2) }), () => ({ s: n(2) }), () => ({ cor: ['', 'C00000', '0070C0'][n(3)] }), () => ({ re: ['', 'yellow', 'green'][n(3)] }), () => ({ tam: [9, 12, 14.5][n(3)] })], so = (L) => L.map((q) => q && CAMPOS_F.map((k) => q[k]).join());
  for (const nome of readdirSync(dir).filter((x) => x.endsWith('.docx'))) {
    const c = await abre(nome), E = doc(c), { lista } = paragrafosDe(c.corpo), bons = lista.filter((x) => x.t.length > 3); if (!bons.length) continue;
    for (let v = 0; v < 40; v++) {
      const x = bons[n(bons.length)], muda = rnd() < 0.5, k = n(x.t.length), t = muda ? x.t.slice(0, k) + ' zz' + n(99) + ' ' + x.t.slice(k) : x.t, vis = vistaDoRascunho(x, t, false, null, E), L = [...vis.letras]; assert.equal(L.length, t.length, nome);
      for (let q = 0; q < 1 + n(3); q++) { const a = n(t.length), z = Math.min(t.length, a + 1 + n(20)), m = M[n(M.length)](); for (let j = a; j < z; j++) if (L[j]) L[j] = { ...L[j], ...m }; }
      const al = rnd() < 0.2 ? 'both' : vis.al, o = trechosMudados(x, t, false, L, al, E); const it = JSON.parse(JSON.stringify(itensDe(lista, { textos: muda ? { [x.n]: t } : {}, novos: [], fmts: { [x.n]: o } }, E))); if (!it.length) continue;
      const av = avaliar(c.corpo, it); assert.ok(av.every((y) => y.sit === 'ok'), nome + JSON.stringify(av.map((y) => [y.cel, y.sit]))); const f = aplicarItens(c.corpo, av), d = paragrafosDe(f).lista; assert.equal(d.length, lista.length); const y = d[av[0].alvo - 1];
      assert.equal(y.t, t, nome); const fim = vistaDoRascunho(y, y.t, false, null, E); assert.deepEqual(so(fim.letras), so(L), nome + ' ' + JSON.stringify(o)); assert.equal(fim.al, al); assert.deepEqual(d.filter((q) => q.n !== y.n).map((q) => q.t), lista.filter((q) => q.n !== y.n).map((q) => q.t)); aplicarItens(c.corpo, av, { autor: 'Rui' });
    }
  }
  assert.ok(podeTirar);
});
