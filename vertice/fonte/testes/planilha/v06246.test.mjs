/* v0.6.246 · a foto da função IMAGEM (V244-S1): o motor diz qual foto cada célula mostra. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Motor } from '../../src/planilha/motor.js';
import { paraGuardar } from '../../src/planilha/formula.js';
import { fotoDaCelula, lugarDaFoto } from '../../src/planilha/fotoInternet.js';
import { politicaCsp } from '../../scripts/csp.mjs';

const U = 'https://fotos.exemplo.test/', livro = (cels, extra = {}) => ({ v: 1, seq: 2, nomes: {}, estilos: [{}], ordem: ['a'], abas: { a: { id: 'a', nome: 'A', cel: Object.fromEntries(Object.entries(cels).map(([k, v]) => [k, typeof v === 'object' ? v : typeof v === 'string' && v[0] === '=' ? { f: paraGuardar(v.slice(1)) } : { v }])) } }, ...extra });
const foto = (m, l, c) => { const f = fotoDaCelula(m, 'a', l, c); return f && f.url.replace(U, ''); };

test('IMAGEM: a célula vale a descrição e tem a foto; sem descrição, o nome do arquivo', () => {
  const m = new Motor(livro({ A1: `=IMAGEM("${U}mamao.png";"Mamão")`, A2: `=IMAGEM("${U}caixa%20verde.png")`, A3: `=IMAGEM("http://x.test/a.png";"a")`, A4: `=IMAGEM("${U}a.png";"a";3)`, A5: `=IMAGEM("${U}a.png";"b";3;40;60)`, A6: 'Mamão' }));
  assert.equal(m.valor('a', 0, 0), 'Mamão'); assert.equal(foto(m, 0, 0), 'mamao.png');
  assert.equal(m.valor('a', 1, 0), 'Imagem: caixa verde.png'); assert.equal(foto(m, 1, 0), 'caixa%20verde.png');
  assert.equal(m.valor('a', 2, 0).cod, '#VALUE!'); assert.equal(foto(m, 2, 0), null); assert.equal(m.valor('a', 3, 0).cod, '#VALUE!');
  assert.deepEqual(fotoDaCelula(m, 'a', 4, 0), { url: U + 'a.png', modo: 3, alt: 40, larg: 60 });
  assert.equal(foto(m, 5, 0), null, 'o texto igual digitado à mão não vira foto');
});
test('a foto acompanha quem repassa a célula (=A1, SE, PROCX, em cadeia e pela faixa guardada) e some quando a conta usa só o texto', () => {
  const cels = { D1: '=A1', D2: '=D1', D3: '=SE(1=1;A2;A1)', D4: '=A1&"!"', D5: '=NÚM.CARACT(A1)', E1: 'f7', E2: '=PROCX(E1;B1:B20;A1:A20)', E3: '=PROCX("f9";B1:B20;A1:A20)' };
  for (let i = 1; i <= 20; i++) { cels['A' + i] = `=IMAGEM("${U}f${i}.png";"Foto ${i}")`; cels['B' + i] = 'f' + i; }
  const c = livro(cels), m = new Motor(c);
  assert.deepEqual([foto(m, 0, 3), foto(m, 1, 3), foto(m, 2, 3), foto(m, 3, 3), foto(m, 4, 3)], ['f1.png', 'f1.png', 'f2.png', null, null]);
  assert.equal(foto(m, 1, 4), 'f7.png'); assert.equal(foto(m, 2, 4), 'f9.png');
  const n = { ...c, abas: { a: { ...c.abas.a, cel: { ...c.abas.a.cel, E1: { v: 'f3' }, A1: { v: 'texto' } } } } }; m.atualizar(n);
  assert.equal(foto(m, 1, 4), 'f3.png'); assert.equal(foto(m, 0, 0), null); assert.equal(foto(m, 1, 3), null);
});
test('IMAGEM com uma lista de endereços se espalha: cada célula com a sua', () => {
  const m = new Motor(livro({ A1: U + 'a.png', A2: U + 'b.png', B1: '=IMAGEM(A1:A2;{"Um";"Dois"})' }));
  assert.equal(m.valor('a', 1, 1), 'Dois'); assert.equal(foto(m, 0, 1), 'a.png'); assert.equal(foto(m, 1, 1), 'b.png');
});
test('arquivo do Excel (valores guardados): a IMAGEM e quem usa ela calculam de novo; o resto não', () => {
  const m = new Motor(livro({ A1: { f: `IMAGE("${U}x.png","X")`, v: 'velho' }, B1: { f: 'A1', v: 'velho' }, C1: { f: '1+1', v: 5 } }, { calcExcel: true }));
  assert.equal(foto(m, 0, 0), 'x.png'); assert.equal(foto(m, 0, 1), 'x.png'); assert.equal(m.valor('a', 0, 2), 5);
});
test('o lugar da foto nos 4 jeitos', () => {
  const f = (modo, alt = 0, larg = 0) => { const r = lugarDaFoto({ modo, alt, larg }, 200, 100, 0, 0, 100, 80); return [r.x, r.y, r.w, r.h]; };
  assert.deepEqual(f(0), [0, 15, 100, 50]); assert.deepEqual(f(1), [0, 0, 100, 80]); assert.deepEqual(f(2), [-50, -10, 200, 100]); assert.deepEqual(f(3, 40), [10, 20, 80, 40]); assert.deepEqual(f(3, 40, 60), [20, 20, 60, 40]);
});
test('a regra de segurança só libera imagem de https (nada de http nem outro conteúdo)', () => {
  const r = Object.fromEntries(politicaCsp('<html></html>').split('; ').map((x) => [x.split(' ')[0], x])); assert.equal(r['img-src'], "img-src 'self' data: blob: https:");
  for (const [k, v] of Object.entries(r)) if (k !== 'img-src') assert.ok(!/https?:/.test(v), k);
});
