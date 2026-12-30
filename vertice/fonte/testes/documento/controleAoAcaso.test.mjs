/* v0.6.298: mil edições ao acaso com o Controlar Alterações ligado: Rejeitar tudo volta SEMPRE o documento de antes, e Aceitar tudo não deixa marca. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EditorState, TextSelection } from 'prosemirror-state';
import { esquema as S, dePm, paraPm } from '../../src/documento/esquema.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { corpoXml } from '../../src/documento/docx/gravarDocx.js';
import { criarAlteracoes, listaAlteracoes } from '../../src/documento/alteracoesVista.js';
import { acoesAlteracoes } from '../../src/documento/comandosAlteracoes.js';
const rv = (d) => { let s = ''; d.descendants((x) => { if (x.isText) { const m = x.marks.find((q) => q.type.name === 'revisao'); s += m ? '{' + m.attrs.t + m.attrs.autor + (m.attrs.ins ? '+' + m.attrs.ins.autor : '') + ':' + x.text + '}' : x.text; } else if (x.isBlock) s += '|'; }); return s; };
/* o que tem de sobrar ao aceitar: sem o texto excluído e sem as linhas excluídas inteiras */
const fica = (d) => { let s = ''; d.descendants((x) => { if (x.type.name === 'linha' && /<w:del\b/.test(x.attrs.cabeca)) return false; if (x.isText && !x.marks.some((m) => m.attrs.t === 'del')) s += x.text; return true; }); return s; };
const P = (t, pPr = '') => S.nodes.paragrafo.create({ pPr }, t ? S.text(t) : null), fig = () => S.nodes.ilhaInline.create({ bruto: '<w:r><w:drawing><a/></w:drawing></w:r>', nome: 'w:r' }), L = (...c) => S.nodes.linha.create(null, c.map((t) => S.nodes.celula.create(null, P(t))));
const doc0 = () => S.nodes.doc.create(null, [P('primeiro parágrafo'), P('segundo aqui', '<w:pPr><w:jc w:val="center"/></w:pPr>'), S.nodes.paragrafo.create(null, [S.text('antes '), fig(), S.text(' depois')]), S.nodes.tabela.create(null, [L('a', 'b'), L('c', 'd'), L('e', 'f')]), P('quarto'), P(''), P('último texto')]);
const como = (d) => { const o = []; const anda = (n) => { if (n.isText) { const u = o[o.length - 1]; if (typeof u === 'string' && u[0] === '"') o[o.length - 1] = u + n.text; else o.push('"' + n.text); return; } o.push(n.type.name + (n.attrs.pPr ? n.attrs.pPr : '') + (n.type.name === 'linha' ? n.attrs.cabeca : '') + (n.type.name === 'ilhaInline' ? n.attrs.bruto : '')); n.forEach(anda); o.push('/'); }; anda(d); return o.join(' '); };
function abre(autor = 'Ana') {
  const v = { editable: true, dispatch(tr) { v.state = v.state.apply(tr); }, focus() {} }, ctx = { view: v, parte: () => '<w:trackRevisions/>', partes: () => [], E: () => null, autor: () => ctx.nome, nome: autor };
  v.state = EditorState.create({ doc: doc0(), plugins: criarAlteracoes(ctx) }); return { v, ctx, A: acoesAlteracoes({ ctx }) };
}
for (const duas of [false, true]) test(duas ? 'duas pessoas mexendo no mesmo documento' : 'uma pessoa', () => {
  for (let seed = 1; seed <= (+process.env.N || 500); seed++) {
    let s = seed * 7919; const r = (n) => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; }, { v, ctx, A } = abre(), ini = como(v.state.doc), log = [];
    for (let k = 0; k < (+process.env.K || 14); k++) {
      const st = v.state, d = st.doc, lugar = () => { for (;;) { const $p = d.resolve(r(d.content.size)); if ($p.parent.inlineContent) return $p.pos; } }, op = r(8); if (duas) ctx.nome = r(2) ? 'Ana' : 'Rui'; let tr = null;
      try {
        if (op < 2) { const p = lugar(); tr = st.tr.insertText('xyz'.slice(r(3)), p); }
        else if (op === 2) tr = st.tr.split(lugar());
        else if (op === 3) { const $p = d.resolve(lugar()), i = $p.index(0); if ($p.depth === 1 && i + 1 < d.childCount && d.child(i + 1).type.name === 'paragrafo' && d.child(i).type.name === 'paragrafo') { const f = $p.after(1); tr = st.tr.setSelection(TextSelection.create(d, f + 1)).join(f); } }
        else if (op < 6) { const a = lugar(), b = lugar(), x = Math.min(a, b), y = Math.max(a, b); if (y > x && y - x < 40) { const $a = d.resolve(x), $b = d.resolve(y); if ($a.depth === $b.depth && ($a.depth === 1 || $a.parent === $b.parent)) tr = r(3) ? st.tr.delete(x, y) : st.tr.insertText('troca', x, y); } }
        else { let pos = -1, t = null; d.forEach((n, p) => { if (n.type.name === 'tabela') { pos = p; t = n; } }); if (t) { const ls = []; t.forEach((x) => ls.push(x)); if (op === 6) ls.splice(r(ls.length + 1), 0, L('', 'novo')); else if (ls.length > 1) ls.splice(r(ls.length), 1); else continue; tr = st.tr.replaceWith(pos, pos + t.nodeSize, t.copy(t.content.constructor.fromArray(ls))); } }
      } catch { continue; }
      if (tr && tr.docChanged) { v.dispatch(tr); v.state.doc.check(); log.push(op + '@' + (tr.steps[0].from ?? '')); }
    }
    const meio = v.state; { const volta = paraPm(lerCorpo('<w:document><w:body>' + corpoXml(dePm(meio.doc, { antes: '', depois: '' })) + '</w:body></w:document>')); assert.equal(rv(volta), rv(meio.doc), 'grava e reabre com as marcas ' + seed); } A['revisao.rejeitarTodas'](); { const x = como(v.state.doc); if (x !== ini) { let i = 0; while (x[i] === ini[i]) i++; assert.fail(`rejeitar ${seed} ${log.join(' ')}\n veio …${x.slice(Math.max(0, i - 60), i + 90)}\n era  …${ini.slice(Math.max(0, i - 60), i + 90)}`); } } assert.equal(listaAlteracoes(v.state.doc).length, 0);
    v.state = meio; A['revisao.aceitarTodas'](); v.state.doc.check(); assert.equal(listaAlteracoes(v.state.doc).length, 0, 'aceitar ' + seed); assert.equal(v.state.doc.textContent, fica(meio.doc), 'o texto aceito ' + seed); assert.ok(!/w:author/.test(como(v.state.doc)), 'marca que sobrou ' + seed);
  }
});
