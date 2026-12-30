/* Vértice Docs · Documento (v0.6.145, 0.7.5b): Controlar Alterações na folha, como no Word (W298 a W302).
   - ligado (o <w:trackRevisions/> do settings.xml, como o Word guarda), o texto digitado ganha a marca de inserção e o apagado
     não some: fica com a marca de exclusão (quem e quando); apagar o que a própria revisão inseriu tira de vez, como no Word;
   - Exibir para Revisão: Marcação Simples (padrão: o texto como fica e a barra vermelha na margem; clicar na barra mostra tudo),
     Todas as Marcações, Sem Marcação e Original (revisaoModo.js);
   - a lista das alterações (texto inserido e excluído, formatação, parágrafo e o que ficou nas ilhas) para Aceitar, Rejeitar,
     Anterior, Próxima e o Painel de Revisão (os comandos carregam no uso: comandosAlteracoes.js). */
import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import { Decoration } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';
import { ReplaceStep } from 'prosemirror-transform';
import { Slice } from 'prosemirror-model';
import { marcarFormatacao } from './formatoControlado.js';
import { apagadoMarcado, tabelaMarcada, marcaPar, comMarcaPar, semMarcaPar, comMarcaLinha, marcaLinha, figuraSolta, figuraMarcada, autorXml } from './estruturaControlada.js'; /* v0.6.298 */
import { modoRev, definirModoRev, tiposRev, definirTiposRev, corDoAutor } from './revisaoModo.js';

export const chaveAlteracoes = new PluginKey('alteracoes');
const SETTINGS = 'word/settings.xml';
const RE_ILHA_REV = /<w:(?:ins|del|moveFrom|moveTo)\b[^>]*w:author=|<w:(?:rPrChange|pPrChange)\b/;
const RE_PAR_REV = /<w:rPr>(?:(?!<\/w:rPr>)[\s\S])*<w:(?:ins|del)\b|<w:pPrChange\b/;
import { comSinal } from './blocosCom.js';
import { dataWord } from './comentariosXml.js'; /* v0.6.257 (D-127) */
const atr = (t, a) => { const m = new RegExp(`\\s${a}="([^"]*)"`).exec(t || ''); return m ? m[1].replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : ''; };

const comRevisao = comSinal((n) => (n.isText ? n.marks.some((m) => m.type.name === 'revisao' || (m.type.name === 'formato' && /<w:rPrChange\b/.test(m.attrs.rPr))) : n.type.name === 'paragrafo' ? RE_PAR_REV.test(n.attrs.pPr || '') : !!(n.attrs && n.attrs.bruto) && RE_ILHA_REV.test(n.attrs.bruto))); /* v0.6.262 */
/** as alterações do documento, na ordem do texto: [{ tipo: 'ins'|'del'|'formato'|'paragrafo'|'ilha', de, ate, autor, data, texto, id }] */
export function listaAlteracoes(doc) {
  const out = [];
  let atual = null;
  const fechar = () => { if (atual) { out.push(atual); atual = null; } };
  comRevisao(doc, (n, pos, pai) => {
    if (n.isText) {
      const r = n.marks.find((m) => m.type.name === 'revisao');
      const f = n.marks.find((m) => m.type.name === 'formato');
      if (r) {
        if (atual && atual.tipo === r.attrs.t && atual.chave === r.attrs.t + r.attrs.id + r.attrs.autor + (r.attrs.ins ? r.attrs.ins.autor : '') && atual.ate === pos && atual.pai === pai) { atual.ate = pos + n.nodeSize; atual.texto += n.text; }
        else { fechar(); atual = { tipo: r.attrs.t, de: pos, ate: pos + n.nodeSize, autor: r.attrs.autor, data: r.attrs.data, id: r.attrs.id, texto: n.text, chave: r.attrs.t + r.attrs.id + r.attrs.autor + (r.attrs.ins ? r.attrs.ins.autor : ''), pai }; }
      } else fechar();
      if (f && /<w:rPrChange\b/.test(f.attrs.rPr)) { const ch = /<w:rPrChange\b[^>]*>/.exec(f.attrs.rPr)[0]; out.push({ tipo: 'formato', de: pos, ate: pos + n.nodeSize, autor: atr(ch, 'w:author'), data: atr(ch, 'w:date'), texto: n.text }); }
      return false;
    }
    if (n.type.name === 'paragrafo') { fechar(); if (RE_PAR_REV.test(n.attrs.pPr || '')) { /* v0.6.298: a ¶ e a formatação do parágrafo são duas alterações */
      const q = marcaPar(n.attrs.pPr), base = { tipo: 'paragrafo', de: pos, ate: pos + n.nodeSize }, ch = (/<w:pPrChange\b[^>]*>/.exec(n.attrs.pPr) || [''])[0]; if (q) { const x = new RegExp(`<w:${q.t}\\b[^>]*>`).exec(n.attrs.pPr)[0]; out.push({ ...base, autor: atr(x, 'w:author'), data: atr(x, 'w:date'), texto: q.t === 'del' ? 'Marca de parágrafo excluída' : 'Marca de parágrafo inserida', sub: q.t }); }
      if (ch) out.push({ ...base, autor: atr(ch, 'w:author'), data: atr(ch, 'w:date'), texto: 'Formatação do parágrafo', sub: 'pPr' }); } return true; }
    if ((n.type.name === 'ilhaInline' || n.type.name === 'ilhaBloco') && RE_ILHA_REV.test(n.attrs.bruto || '')) { fechar(); const ch = /<w:(?:ins|del|moveFrom|moveTo|rPrChange|pPrChange)\b[^>]*>/.exec(n.attrs.bruto)[0]; out.push({ tipo: 'ilha', de: pos, ate: pos + n.nodeSize, autor: atr(ch, 'w:author'), data: atr(ch, 'w:date'), texto: n.attrs.texto || (n.attrs.nome === 'w:tbl' ? 'Tabela' : 'Objeto') }); return false; }
    if (n.type.name === 'ilhaInline' || n.type.name === 'ilhaBloco') { fechar(); return false; }
    return true;
  }, fechar);
  fechar();
  return out.map(({ chave, pai, ...x }) => x).sort((a, b) => a.de - b.de);
}

export function criarAlteracoes(ctx) {
  const tipoRev = () => ctx.view.state.schema.marks.revisao;
  const controlando = () => /<w:trackRevisions\b(?![^>]*w:val="(?:0|false)")/.test(ctx.parte(SETTINGS));
  let proximoId = null;
  const novoId = (doc) => {
    if (proximoId == null) {
      let n = 0;
      doc.descendants((x) => { if (x.isText) for (const m of x.marks) if (m.type.name === 'revisao') n = Math.max(n, Number(m.attrs.id) || 0); if (x.attrs && x.attrs.bruto) for (const m of x.attrs.bruto.matchAll(/w:id="(\d+)"/g)) n = Math.max(n, Number(m[1])); return true; });
      for (const p of ctx.partes()) if (p.nome === 'word/comments.xml' && p.texto) for (const m of p.texto.matchAll(/w:id="(\d+)"/g)) n = Math.max(n, Number(m[1]));
      proximoId = n + 100;
    }
    return String(proximoId++);
  };
  /* a mesma alteração da mesma pessoa do lado: usa a mesma marca (o Word junta num <w:ins> só) */
  const vizinha = (doc, pos, t, autor) => {
    const $p = doc.resolve(pos);
    for (const n of [$p.nodeBefore, $p.nodeAfter]) { const r = n && n.isText && n.marks.find((m) => m.type.name === 'revisao'); if (r && r.attrs.t === t && r.attrs.autor === autor) return r; }
    return null;
  };
  /* a exclusão da mesma pessoa que já está no pedaço apagado (o texto escondido da Marcação Simples entra junto na mudança) */
  const delNoSlice = (slice, autor, tipo) => { let r = null; slice.content.descendants((n) => { if (!r && n.isText) { const m = n.marks.find((x) => x.type === tipo && x.attrs.t === 'del' && x.attrs.autor === autor); if (m) r = m; } return !r; }); return r; };
  const plugin = new Plugin({
    key: chaveAlteracoes,
    appendTransaction(trs, velho, novo) {
      if (!controlando() || !novo.schema.marks.revisao) return null;
      const usar = trs.map((t, i) => [t, i]).filter(([t]) => t.docChanged && !t.getMeta('semControle') && !t.getMeta('history$') && t.getMeta('addToHistory') !== false);
      if (!usar.length) return null;
      const autor = (ctx.autor && ctx.autor()) || 'Autor', data = dataWord(), tipo = novo.schema.marks.revisao;
      const mapaDepois = (ti, k) => (pos, lado) => { let p = trs[ti].mapping.slice(k + 1).map(pos, lado); for (let j = ti + 1; j < trs.length; j++) p = trs[j].mapping.map(p, lado); return p; };
      const ops = [];
      for (const [t, ti] of usar) t.steps.forEach((st, k) => {
        if (!(st instanceof ReplaceStep)) return;
        const antes = t.docs[k], m = mapaDepois(ti, k), unico = st.slice.content.childCount === 1 && !st.slice.openStart && !st.slice.openEnd ? st.slice.content.firstChild : null, era = unico && st.to > st.from ? antes.nodeAt(st.from) : null;
        if (era && era.type === unico.type && st.to === st.from + era.nodeSize) { /* v0.6.298: a mesma peça trocada no lugar */
          if (unico.type.name === 'ilhaInline') return; /* tamanho, corte, estilo: o Word também não controla */
          if (unico.type.name === 'tabela') { ops.push({ tab: era, pos: m(st.from, -1) }); return; }
        }
        if (st.slice.size) ops.push({ ins: true, a: m(st.from, -1), b: m(st.from + st.slice.size, 1) });
        if (st.to > st.from) ops.push({ ins: false, pos: m(st.from, -1), slice: antes.slice(st.from, st.to), puro: !st.slice.size, tras: t.getMeta('apagarTras') || (!t.getMeta('apagarFrente') && velho.selection.empty && velho.selection.head === st.to && st.to - st.from <= 2) });
      });
      if (!ops.length) { const trF = novo.tr.setMeta('semControle', true); return marcarFormatacao({ trs: usar.map(([t]) => t), velho: velho.doc, novo: novo.doc, tr: trF, autor, data, novoId: () => novoId(novo.doc) }) ? trF.setSelection(novo.selection.map(trF.doc, trF.mapping)) : null; } /* v0.6.230 (Grok 145.6): a formatação também é controlada */
      const tr = novo.tr.setMeta('semControle', true);
      for (const o of ops.filter((x) => x.ins)) {
        const a = tr.mapping.map(o.a, -1), b = tr.mapping.map(o.b, 1);
        if (b <= a) continue;
        const viz = vizinha(tr.doc, a, 'ins', autor) || vizinha(tr.doc, b, 'ins', autor);
        const marca = viz || tipo.create({ t: 'ins', id: novoId(novo.doc), autor, data });
        tr.doc.nodesBetween(a, b, (n, pos) => { if (n.isText && !n.marks.some((x) => x.type === tipo && x.attrs.t === 'ins' && x.attrs.autor === autor)) tr.addMark(Math.max(a, pos), Math.min(b, pos + n.nodeSize), marca); return true; }); /* v0.6.298: escrever no meio de um trecho excluído (ou inserido por outra pessoa) herdava a marca dele: Rejeitar deixava a letra nova */
        const troca = [], minha = (m) => !!m && m.t === 'ins' && m.autor === autorXml(autor); tr.doc.nodesBetween(a, b, (n, pos) => { const fim = pos + n.nodeSize; /* v0.6.298: a ¶, a figura e a linha de tabela que entraram */
          if (n.type.name === 'paragrafo' && fim - 1 >= a && fim <= b && !minha(marcaPar(n.attrs.pPr))) troca.push([pos, { ...n.attrs, pPr: comMarcaPar(semMarcaPar(n.attrs.pPr), marca.attrs) }]);
          else if (n.type.name === 'linha' && pos >= a && fim <= b && !minha(marcaLinha(n.attrs.cabeca))) troca.push([pos, { ...n.attrs, cabeca: comMarcaLinha(n.attrs.cabeca, marca.attrs) }]);
          else if (figuraSolta(n) && pos >= a && fim <= b) troca.push([pos, figuraMarcada(n, marca.attrs).attrs]); return true; });
        for (const [pos, attrs] of troca) tr.setNodeMarkup(pos, null, attrs, tr.doc.nodeAt(pos).marks);
      }
      let cursor = null;
      for (const o of ops.filter((x) => !x.ins && !x.tab).reverse()) {
        const pos = tr.mapping.map(o.pos, -1);
        const viz = vizinha(tr.doc, pos, 'del', autor) || delNoSlice(o.slice, autor, tipo);
        const r = viz ? { ...viz.attrs, t: 'del', ins: null } : { t: 'del', id: novoId(novo.doc), autor, data }, q = apagadoMarcado(o.slice, r, tipo); if (!q) continue;
        const pri = q.itens.firstChild, ult = q.itens.lastChild, par = (n) => !!n && n.type.name === 'paragrafo', s = new Slice(q.itens, par(pri) && o.slice.openStart ? 1 : 0, par(ult) && o.slice.openEnd ? 1 : 0);
        if (s.size > 0) { try { tr.replace(pos, pos, s); } catch { continue; } } else if (!q.par) continue;
        if (q.par) { const $l = tr.doc.resolve(pos), l = $l.parent; if (par(l)) tr.setNodeMarkup($l.before(), null, { ...l.attrs, pPr: q.par(l.attrs.pPr) }); }
        if (o.puro) cursor = o.tras ? pos : tr.mapping.map(o.pos, 1); /* Backspace: o cursor fica antes do excluído; Delete: depois */
      }
      let naTab = null;
      for (const o of ops.filter((x) => x.tab)) {
        const pos = tr.mapping.map(o.pos, -1), nova = tr.doc.nodeAt(pos); if (!nova || nova.type.name !== 'tabela') continue;
        const m = tabelaMarcada(o.tab, nova, { id: novoId(novo.doc), autor, data }, tipo); if (!m) continue; naTab = Math.min(novo.selection.head, pos + m.nodeSize - 2); tr.replaceWith(pos, pos + nova.nodeSize, m);
      }
      if (!tr.docChanged) return null;
      if (naTab != null) { try { tr.setSelection(TextSelection.near(tr.doc.resolve(naTab))); } catch { /* fica onde está */ } return tr; }
      if (cursor != null && novo.selection.empty) { try { tr.setSelection(TextSelection.create(tr.doc, Math.min(cursor, tr.doc.content.size))); } catch { /* fica onde está */ } }
      return tr;
    },
    props: {
      /* com o controle ligado, Backspace e Delete apagam a letra de antes (ou de depois) que ainda não está excluída, pulando o texto
         excluído (que na Marcação Simples nem aparece); o apagado fica marcado e o cursor anda, como no Word */
      handleKeyDown(v, ev) {
        if (!controlando() || !v.editable || ev.ctrlKey || ev.metaKey || ev.altKey || (ev.key !== 'Backspace' && ev.key !== 'Delete')) return false;
        const st = v.state, tras = ev.key === 'Backspace';
        if (!st.selection.empty) { if (st.selection.node) return false; v.dispatch(st.tr.deleteSelection().setMeta(tras ? 'apagarTras' : 'apagarFrente', true).scrollIntoView()); return true; }
        const $c = st.selection.$head;
        if (!$c.parent.inlineContent) return false;
        const ehDel = (n) => n && n.isText && n.marks.some((m) => m.type.name === 'revisao' && m.attrs.t === 'del');
        let pos = $c.pos;
        for (;;) { const $p = st.doc.resolve(pos), n = tras ? $p.nodeBefore : $p.nodeAfter; if (!ehDel(n)) break; pos += tras ? -n.nodeSize : n.nodeSize; }
        const $p = st.doc.resolve(pos), n = tras ? $p.nodeBefore : $p.nodeAfter;
        if (!n || !n.isText) { if (pos !== $c.pos) { v.dispatch(st.tr.setSelection(TextSelection.create(st.doc, pos))); return true; } return false; } /* começo ou fim do parágrafo: o de sempre (juntar não é controlado) */
        const t = n.text, cp = tras ? t.codePointAt(t.length - 1 - (t.length > 1 && /[\uDC00-\uDFFF]/.test(t[t.length - 1]) ? 1 : 0)) : t.codePointAt(0), tam = cp > 0xffff ? 2 : 1;
        const de = tras ? pos - tam : pos, ate = tras ? pos : pos + tam;
        v.dispatch(st.tr.delete(de, ate).setMeta(tras ? 'apagarTras' : 'apagarFrente', true).scrollIntoView());
        return true;
      },
      attributes: () => ({ 'data-rev-modo': modoRev(), 'data-rev-tipos': (tiposRev().insercoes ? 'i' : '') + (tiposRev().formatacao ? 'f' : '') }),
      decorations(st) {
        const m = modoRev();
        if (m === 'nenhuma' || m === 'original') return null;
        const l = listaAlteracoes(st.doc);
        if (!l.length) return null;
        const pars = new Set();
        for (const x of l) {
          if (x.tipo === 'formato' && !tiposRev().formatacao) continue;
          const $a = st.doc.resolve(Math.min(x.de + (x.tipo === 'paragrafo' || x.tipo === 'ilha' ? 1 : 0), st.doc.content.size));
          for (let d = $a.depth; d >= 0; d--) if ($a.node(d).type.name === 'paragrafo') { pars.add($a.before(d)); break; }
          if (x.tipo === 'paragrafo') pars.add(x.de);
        }
        const barra = () => { const d = document.createElement('span'); d.className = 'dc-rev-barra'; d.setAttribute('contenteditable', 'false'); d.setAttribute('aria-hidden', 'true'); d.title = m === 'simples' ? 'Mostrar as marcações' : 'Esconder as marcações'; return d; };
        /* v0.6.298: a ¶ inserida ou excluída aparece no fim do parágrafo (sem ocupar lugar, para as linhas não mudarem) */
        const sinal = (q) => () => { const d = document.createElement('span'); d.className = 'dc-rev-par-sinal ' + q.t; d.style.setProperty('--rev-cor', corDoAutor(q.autor)); d.setAttribute('contenteditable', 'false'); d.textContent = '¶'; d.title = (q.t === 'del' ? 'Fim de parágrafo excluído por ' : 'Fim de parágrafo inserido por ') + (q.autor || 'Autor'); return d; };
        const sinais = [...pars].flatMap((p) => { const n = st.doc.nodeAt(p), q = n && tiposRev().insercoes ? marcaPar(n.attrs.pPr) : null; return q && (m === 'todas' || q.t === 'del') ? [Decoration.widget(p + n.nodeSize - 1, sinal(q), { side: 1, key: 'rs' + q.t + q.autor, ignoreSelection: true })] : []; });
        return criarDecos(st.doc, sinais.concat([...pars].flatMap((p) => { const n = st.doc.nodeAt(p); return n ? [Decoration.node(p, p + n.nodeSize, { class: 'dc-rev-par' }), Decoration.widget(p + 1, barra, { side: -1, key: 'rb' + m, ignoreSelection: true })] : []; })));
      },
      handleDOMEvents: {
        /* Marcação Simples: clicar na barra vermelha da margem mostra todas as marcações (e de novo volta), como no Word */
        mousedown: (v, ev) => {
          if (!ev.target || !ev.target.closest || !ev.target.closest('.dc-rev-barra')) return false;
          ev.preventDefault();
          ctx.alteracoes.definirModo(modoRev() === 'simples' ? 'todas' : 'simples');
          return true;
        },
      },
    },
  });
  const ouvintes = new Set();
  ctx.alteracoes = {
    controlando, lista: () => listaAlteracoes(ctx.view.state.doc),
    modo: () => modoRev(),
    definirModo(m) { definirModoRev(m); if (ctx.refazer) ctx.refazer(); for (const f of ouvintes) f(); },
    tipos: () => tiposRev(),
    definirTipos(t) { definirTiposRev(t); if (ctx.refazer) ctx.refazer(); for (const f of ouvintes) f(); },
    ouvir(f) { ouvintes.add(f); return () => ouvintes.delete(f); },
  };
  return [plugin];
}
