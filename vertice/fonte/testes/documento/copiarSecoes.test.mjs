/* v0.6.308: copiar e colar com seções (colarSecoes.js), sem tela: 150 cópias ao acaso; ninguém muda de papel, margem ou cabeçalho sem querer. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { EditorState, TextSelection } from 'prosemirror-state'; import { Fragment, Slice } from 'prosemirror-model';
import { conteudoDoDocx } from '../../src/documento/conteudo.js'; import { esquema, paraPm, dePm } from '../../src/documento/esquema.js'; 
import { comRefs, inserirComSecoes, secoesDaCopia } from '../../src/documento/colarSecoes.js'; import { sectDoPPr, todasAsSecoes } from '../../src/documento/secoes.js';
const dir = process.env.PASTA || new URL('../amostras/', import.meta.url).pathname, nomes = process.env.ARQS ? process.env.ARQS.split('|') : ['amostra-secoes-origem.docx', 'amostra-papel.docx'];
const ref = (s, t) => (/r:id="([^"]+)"/.exec((s.match(new RegExp(`<w:${t}Reference\\b(?=[^>]*w:type="default")[^>]*/>`)) || [''])[0]) || [])[1] || '';
/** a página de cada bloco: papel, margem e cabeçalho */
const paginas = (doc) => { const S = todasAsSecoes(doc), cr = S.map((_, i) => comRefs(S.map((x) => x.sect), i)); return (i) => { const k = S.findIndex((x) => x.indice >= i), s = cr[k] || ''; return [(/<w:pgSz\b[^>]*>/.exec(s) || [''])[0], (/<w:pgMar\b[^>]*>/.exec(s) || [''])[0], ref(s, 'header'), ref(s, 'footer')].join('|'); }; };
test('cópias ao acaso no mesmo documento: cada parágrafo fica com a página que tinha', async () => {
  let sm = 3; const rnd = () => { sm |= 0; sm = sm + 0x6D2B79F5 | 0; let t = Math.imul(sm ^ sm >>> 15, 1 | sm); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, n = (k) => Math.floor(rnd() * k); let com = 0;
  for (const nome of nomes) {
    let c; try { c = await conteudoDoDocx(new Uint8Array(readFileSync(nome[0] === '/' ? nome : dir + '/' + nome)), { nome }); } catch (e) { if (process.env.ARQS) continue; throw e; } const doc = paraPm(c.corpo), ps = []; doc.forEach((b, pos, i) => { if (b.type.name === 'paragrafo') ps.push({ b, pos, i }); }); if (ps.length < 3 || doc.lastChild.attrs.nome !== 'w:sectPr') continue;
    const P0 = paginas(doc);
    for (let v = 0; v < 75; v++) {
      let [a, z] = [ps[n(ps.length)], ps[n(ps.length)]]; if (a.i > z.i) [a, z] = [z, a]; const de = a.pos + 1 + n(a.b.content.size + 1), ate = z.pos + 1 + (a === z ? a.b.content.size : n(z.b.content.size + 1)); if (ate <= de) continue;
      const fatia = doc.slice(de, ate), f = secoesDaCopia(fatia.content, doc, true), blocos = []; f.forEach((b) => blocos.push(b)); if (!blocos.some((b) => b.type.name === 'paragrafo' && sectDoPPr(b.attrs.pPr))) continue; com += 1;
      const alvo = ps[n(ps.length)], onde = alvo.pos + 1 + n(alvo.b.content.size + 1), st = EditorState.create({ doc, selection: TextSelection.create(doc, onde) }); let partes = c.partes; const ctx = { PM: { TextSelection, Fragment, Slice }, mudarPartes: (g) => { partes = g(partes); } };
      const tr = inserirComSecoes(ctx, { state: st }, blocos), d = tr.doc, diz = `${nome} ${v}: ${a.i}..${z.i} em ${alvo.i}`; d.check(); const P1 = paginas(d);
      assert.equal(d.textContent.length, doc.textContent.length + f.textBetween(0, f.size).length, diz + ' texto'); const antes = todasAsSecoes(doc).length; assert.ok(todasAsSecoes(d).length > antes, diz);
      /* os de cima e os de baixo do cursor (pelo mesmo nó) */ const cima = [], baixo = []; doc.forEach((b, _, i) => { if (i < alvo.i) cima.push([b, i]); else if (i > alvo.i) baixo.push([b, i]); });
      for (const [, i] of cima) assert.equal(P1(i), P0(i), `${diz}: bloco ${i} de cima mudou de página`); const dif = d.childCount - doc.childCount; const semIds = (x) => x.replace(/rIdV\d+/g, '');
      for (const [, i] of baixo) assert.equal(semIds(P1(i + dif)), P0(i), `${diz}: bloco ${i} de baixo mudou de página`);
      /* os colados até a última quebra têm a página de lá */ const ult = blocos.map((b) => b.type.name === 'paragrafo' && !!sectDoPPr(b.attrs.pPr)).lastIndexOf(true), ini = alvo.i + dif - (blocos.length - 1);
      for (let k = 0; k <= ult; k++) { const x = P1(ini + k).split('|'), y = P0(a.i + k).split('|'); y.forEach((q, j) => { if (q.trim()) assert.equal(x[j], q, `${diz}: o bloco colado ${k} perdeu a página`); }); } /* sem cabeçalho lá: herda o de cima, como no Word */
assert.ok(dePm(d, c.corpo).blocos.length === d.childCount);
    }
  }
  assert.ok(com > (process.env.ARQS ? 0 : 40), 'cópias com seção: ' + com); if (process.env.ARQS) console.log('copias', com);
});
