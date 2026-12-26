/* Vértice Docs · Documento (v0.6.160, 0.7.8b): Localização Avançada e Ir Para (abrem a janela), Selecionar Texto com Formatação
   Semelhante (vários trechos escolhidos de uma vez, como no Word), Alt+X (código Unicode e letra), F8 e Shift+F8 (Modo de
   Extensão) e a Estrutura de Tópicos (Promover, Rebaixar, Nível, Mover, Expandir, Recolher, Mostrar Nível). Carrega no uso. */
import { Selection, SelectionRange, TextSelection } from 'prosemirror-state';
import { chaveBusca, nivelTopico } from './buscaDoc.js';
import { garantirTitulo, idNormal, estilosDoArquivo } from './partesDoc.js';
import * as F from './formatar.js';

/** vários trechos escolhidos ao mesmo tempo: a formatação (negrito, fonte, cor, estilo...) vale para todos */
export class SelecaoVarios extends Selection {
  constructor(ranges) { super(ranges[0].$from, ranges[ranges.length - 1].$to, ranges); }
  map(doc, mapping) {
    const rs = this.ranges.map((r) => { const a = mapping.map(r.$from.pos, 1), b = mapping.map(r.$to.pos, -1); return b > a ? new SelectionRange(doc.resolve(a), doc.resolve(b)) : null; }).filter(Boolean);
    if (rs.length > 1) return new SelecaoVarios(rs);
    return rs.length ? TextSelection.between(rs[0].$from, rs[0].$to) : TextSelection.near(doc.resolve(Math.min(doc.content.size, mapping.map(this.from))));
  }
  eq(o) { return o instanceof SelecaoVarios && o.ranges.length === this.ranges.length && o.ranges.every((r, i) => r.$from.pos === this.ranges[i].$from.pos && r.$to.pos === this.ranges[i].$to.pos); }
  toJSON() { return { type: 'verticeVarios', ranges: this.ranges.map((r) => [r.$from.pos, r.$to.pos]) }; }
  static fromJSON(doc, j) { return new SelecaoVarios(j.ranges.map(([a, b]) => new SelectionRange(doc.resolve(a), doc.resolve(b)))); }
}
try { Selection.jsonID('verticeVarios', SelecaoVarios); } catch { /* já registrada */ }

export function acoesLocalizar({ ctx, pars, comando }) {
  const v = () => ctx.view, st = () => ctx.view.state;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  const pode = () => v().editable || aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
  const nomes = () => new Map(estilosDoArquivo(ctx.parte('word/styles.xml') || '').map((s) => [s.id, s.nome]));

  /* ---------- Selecionar Texto com Formatação Semelhante ---------- */
  const PROPS = ['fonte', 'pt', 'negrito', 'italico', 'sublinhado', 'tachado', 'cor', 'realce', 'posicao', 'versalete', 'maiusculas'];
  const assinatura = (par, marks) => { const E = ctx.E(), b = F.base(E, par), r = E.trecho(b.r, F.rPrDe(marks)); return JSON.stringify([b.p.estilo || '', ...PROPS.map((k) => r[k] ?? null)]); };
  function semelhante() {
    const s = st(), { $from } = s.selection;
    let alvo = null;
    s.doc.nodesBetween(s.selection.from, Math.max(s.selection.to, s.selection.from + 1), (n, pos, pai) => { if (!alvo && n.isText) alvo = assinatura(pai, n.marks); return !alvo; });
    if (!alvo && $from.parent.type.name === 'paragrafo') alvo = assinatura($from.parent, s.storedMarks || $from.marks());
    if (!alvo) return aviso('Ponha o cursor no texto que tem a formatação a procurar.');
    const trechos = [];
    s.doc.descendants((n, pos, pai) => {
      if (!n.isText) return true;
      if (assinatura(pai, n.marks) !== alvo) return false;
      const u = trechos[trechos.length - 1];
      if (u && u.ate === pos) u.ate = pos + n.nodeSize; else trechos.push({ de: pos, ate: pos + n.nodeSize });
      return false;
    });
    if (!trechos.length) return aviso('Nenhum outro texto com essa formatação.');
    const tr = s.tr;
    if (trechos.length === 1) tr.setSelection(TextSelection.create(s.doc, trechos[0].de, trechos[0].ate));
    else tr.setSelection(new SelecaoVarios(trechos.map((t) => new SelectionRange(s.doc.resolve(t.de), s.doc.resolve(t.ate))))).setMeta(chaveBusca, { achados: trechos, estilo: 'selecao', atual: -1 });
    v().dispatch(tr); v().focus();
    if (trechos.length > 1) ouvirDigitar();
    return aviso(`${trechos.length} ${trechos.length === 1 ? 'trecho escolhido' : 'trechos escolhidos'} com a mesma formatação (a formatação que mudar vale para todos).`);
  }
  /* com vários trechos, digitar ou apagar troca todos (o texto novo entra no último), como no Word */
  function ouvirDigitar() {
    const dom = v().dom;
    const f = (e) => {
      const s = st();
      if (!(s.selection instanceof SelecaoVarios)) { dom.removeEventListener('keydown', f, true); return; }
      const apaga = e.key === 'Backspace' || e.key === 'Delete', letra = e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
      if (!apaga && !letra) return;
      e.preventDefault(); e.stopPropagation(); dom.removeEventListener('keydown', f, true);
      if (!v().editable) return;
      const ult = s.selection.ranges[s.selection.ranges.length - 1].$to.pos;
      let tr = s.tr.deleteSelection();
      const p = tr.mapping.map(ult);
      if (letra) tr = tr.insertText(e.key, p);
      v().dispatch(tr.setSelection(TextSelection.create(tr.doc, letra ? p + 1 : p)).scrollIntoView());
    };
    dom.addEventListener('keydown', f, true);
  }

  /* ---------- Alt+X: o código Unicode vira a letra, e a letra vira o código ---------- */
  function altX() {
    if (!pode()) return true;
    const s = st(), { $from, empty, from, to } = s.selection;
    if ($from.parent.type.name !== 'paragrafo') return true;
    const hex = (cp) => cp.toString(16).toUpperCase().padStart(4, '0');
    if (!empty) {
      const t = s.doc.textBetween(from, to);
      const m = /^(?:U\+)?([0-9A-Fa-f]{1,6})$/.exec(t), cp = m ? parseInt(m[1], 16) : null;
      if (cp != null && cp >= 0x20 && cp <= 0x10ffff && !(cp >= 0xd800 && cp <= 0xdfff)) { const c = String.fromCodePoint(cp); v().dispatch(s.tr.insertText(c, from, to).setSelection(TextSelection.create(s.tr.doc, from))); return true; }
      if ([...t].length === 1) { const c = hex(t.codePointAt(0)); const tr = s.tr.insertText(c, from, to); v().dispatch(tr.setSelection(TextSelection.create(tr.doc, from, from + c.length))); }
      return true;
    }
    const antes = $from.parent.textBetween(0, $from.parentOffset, '\u0000', '\u0000');
    /* o código mais longo (até 6 dígitos) que é uma letra de verdade: fora das áreas de uso particular, como "café" em caf00E9 */
    const pua = (c) => (c >= 0xe000 && c <= 0xf8ff) || c >= 0xf0000, valido = (c) => c >= 0x20 && c <= 0x10ffff && !(c >= 0xd800 && c <= 0xdfff) && !pua(c);
    for (const n of [6, 5, 4]) { const m = new RegExp(`(?:U\\+)?([0-9A-Fa-f]{${n}})$`).exec(antes); if (!m) continue; const cp = parseInt(m[1], 16); if (valido(cp)) { const tira = /U\+/i.test(m[0]) || n === m[1].length ? m[0].length : n; v().dispatch(s.tr.insertText(String.fromCodePoint(cp), from - tira, from)); return true; } }
    const ult = [...antes].pop();
    if (!ult || ult === '\u0000') return true;
    v().dispatch(s.tr.insertText(hex(ult.codePointAt(0)), from - ult.length, from));
    return true;
  }

  /* ---------- F8: Modo de Extensão (as setas e o clique estendem a seleção; F8 de novo: palavra, frase, parágrafo, documento) ---------- */
  let ext = null; /* { ancora, nivel, tirar } */
  const MOVE = { ArrowLeft: ['backward', 'character'], ArrowRight: ['forward', 'character'], ArrowUp: ['backward', 'line'], ArrowDown: ['forward', 'line'], Home: ['backward', 'lineboundary'], End: ['forward', 'lineboundary'], PageUp: ['backward', 'paragraph'], PageDown: ['forward', 'paragraph'] };
  function sairExt() { if (ext) { ext.tirar(); ext = null; } }
  function faixaDoNivel(nivel) {
    const s = st(), $a = s.doc.resolve(ext.ancora), par = $a.parent, ini = $a.start(), txt = par.textBetween(0, par.content.size, '\u0000', '\u0000'), o = $a.parentOffset;
    if (nivel >= 5) return [0, s.doc.content.size];
    if (nivel === 4 || par.type.name !== 'paragrafo') return [ini, $a.end()];
    if (nivel === 3) { let a = o, b = o; while (a > 0 && !/[.!?]\s*$/.test(txt.slice(0, a))) a--; while (a < txt.length && /\s/.test(txt[a])) a++; while (b < txt.length && !/[.!?]/.test(txt[b])) b++; b = Math.min(txt.length, b + 1); while (b < txt.length && txt[b] === ' ') b++; return [ini + a, ini + b]; }
    let a = o, b = o; const L = /[\p{L}\p{N}_]/u; while (a > 0 && L.test(txt[a - 1])) a--; while (b < txt.length && L.test(txt[b])) b++; while (b < txt.length && txt[b] === ' ') b++;
    return [ini + a, ini + b];
  }
  function estender() {
    if (!ext) {
      const dom = v().dom, s0 = st().selection;
      const tecla = (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sairExt(); aviso('Modo de Extensão desligado.'); return; }
        if (e.key === 'F8' || e.key === 'Shift' || e.key === 'Control') return;
        const mv = MOVE[e.key];
        if (mv && !e.altKey) { e.preventDefault(); const sel = dom.ownerDocument.getSelection(); if (sel && sel.modify) sel.modify('extend', mv[0], e.ctrlKey ? (mv[1] === 'character' ? 'word' : mv[1] === 'line' ? 'paragraph' : mv[1]) : mv[1]); return; }
        sairExt(); /* outra tecla: sai e deixa a tecla fazer o que faz */
      };
      const clique = (e) => {
        if (e.button > 0) return;
        const p = v().posAtCoords({ left: e.clientX, top: e.clientY }); if (!p) return;
        e.preventDefault(); e.stopPropagation();
        v().dispatch(st().tr.setSelection(TextSelection.between(st().doc.resolve(ext.ancora), st().doc.resolve(p.pos)))); v().focus();
      };
      dom.addEventListener('keydown', tecla, true); dom.addEventListener('mousedown', clique, true);
      ext = { ancora: s0.anchor, nivel: 1, tirar: () => { dom.removeEventListener('keydown', tecla, true); dom.removeEventListener('mousedown', clique, true); } };
      return aviso('Modo de Extensão: as setas e o clique estendem a seleção; F8 de novo escolhe a palavra, a frase, o parágrafo e o documento. Esc sai.');
    }
    ext.nivel = Math.min(5, ext.nivel + 1);
    const [a, b] = faixaDoNivel(ext.nivel);
    v().dispatch(st().tr.setSelection(TextSelection.between(st().doc.resolve(a), st().doc.resolve(b)))); v().focus();
    return true;
  }
  function encolher() {
    if (!ext) { ext = null; return true; }
    ext.nivel = Math.max(1, ext.nivel - 1);
    const [a, b] = ext.nivel === 1 ? [ext.ancora, ext.ancora] : faixaDoNivel(ext.nivel);
    v().dispatch(st().tr.setSelection(TextSelection.between(st().doc.resolve(a), st().doc.resolve(b)))); v().focus();
    return true;
  }

  /* ---------- Estrutura de Tópicos ---------- */
  const top = () => (chaveBusca.getState(st()) || {}).topicos;
  const mudarTop = (m) => { const t = top(); if (!t && !m.ligar) return true; v().dispatch(st().tr.setMeta(chaveBusca, { topicos: m.ligar ? { nomes: [...nomes()], recolhidos: [], mostrar: 10, formatacao: true, primeira: false } : m.desligar ? null : { ...t, ...m } })); return true; };
  const parsDaSelecao = () => F.paragrafosDa(st());
  /** põe cada parágrafo no nível n (1 a 9 = Título n, 10 = Corpo de Texto) */
  function nivelar(f) {
    if (!pode()) return true;
    let xml = ctx.parte('word/styles.xml') || ''; const N = nomes(), lista = parsDaSelecao();
    const quer = lista.map((p) => ({ ...p, nivel: Math.max(1, Math.min(10, f(nivelTopico(p.node.attrs.pPr, N), p))) }));
    const ids = {};
    for (const q of quer) if (q.nivel < 10 && !ids[q.nivel]) { const g = garantirTitulo(xml, q.nivel); if (g.xml !== xml) xml = g.xml; ids[q.nivel] = g.id; }
    if (xml !== (ctx.parte('word/styles.xml') || '')) ctx.mudarParte('word/styles.xml', xml);
    const normal = idNormal(xml);
    for (const nv of new Set(quer.map((q) => q.nivel))) {
      const grupo = quer.filter((q) => q.nivel === nv).map(({ node, pos }) => ({ node: st().doc.nodeAt(pos) || node, pos }));
      pars((pPr) => F.ESTILO(nv < 10 ? ids[nv] : normal, normal)(nv < 10 ? pPr : String(pPr || '').replace(/<w:outlineLvl w:val="\d"\/>/, '')), grupo);
    }
    if (top()) mudarTop({ nomes: [...nomes()] });
    return true;
  }
  const anterior = (pos) => { const N = nomes(); let n = 0; st().doc.forEach((x, p) => { if (p < pos && x.type.name === 'paragrafo') { const l = nivelTopico(x.attrs.pPr, N); if (l < 10) n = l; } }); return n || 1; };
  /** o que se move junto: o parágrafo, ou o Título recolhido com tudo que está embaixo dele */
  function blocoDe(pos) {
    const d = st().doc, N = nomes(), n = d.nodeAt(pos), t = top(), l = n.type.name === 'paragrafo' ? nivelTopico(n.attrs.pPr, N) : 10;
    let fim = pos + n.nodeSize;
    if (t && l < 10 && t.recolhidos.includes(pos)) { d.forEach((x, p) => { if (p >= fim && fim === p) { const lx = x.type.name === 'paragrafo' ? nivelTopico(x.attrs.pPr, N) : 10; if (lx > l && !(x.type.name === 'ilhaBloco' && /^<w:sectPr\b/.test(x.attrs.bruto || ''))) fim = p + x.nodeSize; } }); }
    return [pos, fim];
  }
  function mover(dir) {
    if (!pode()) return true;
    const s = st(), $f = s.selection.$from; if ($f.depth < 1) return true;
    const ini = $f.before(1), [a, b] = blocoDe(ini), d = s.doc, $a = d.resolve(a);
    const vizinho = dir < 0 ? $a.nodeBefore : d.resolve(b).nodeAfter;
    if (!vizinho || (dir > 0 && vizinho.type.name === 'ilhaBloco' && /^<w:sectPr\b/.test(vizinho.attrs.bruto || ''))) return true;
    const fatia = d.slice(a, b), off = s.selection.from - a;
    let tr = s.tr.delete(a, b);
    const onde = dir < 0 ? a - vizinho.nodeSize : tr.mapping.map(b) + vizinho.nodeSize;
    tr = tr.insert(onde, fatia.content);
    const t = top(); if (t) tr.setMeta(chaveBusca, { topicos: { ...t, recolhidos: t.recolhidos.map((p) => (p === a ? onde : tr.mapping.map(p))) } });
    v().dispatch(tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(tr.doc.content.size, onde + off)))).scrollIntoView());
    return true;
  }
  function recolher(sim) {
    const t = top(); if (!t) return true;
    const pos = st().selection.$from.before(1), N = nomes(), n = st().doc.nodeAt(pos);
    if (!n || nivelTopico(n.attrs.pPr, N) >= 10) return true;
    const r = new Set(t.recolhidos); if (sim) r.add(pos); else r.delete(pos);
    return mudarTop({ recolhidos: [...r] });
  }
  ctx.topicosLigado = (id) => {
    const t = top();
    if (id === 'topicos.formatacao') return !!t && t.formatacao !== false;
    if (id === 'topicos.primeiraLinha') return !!t && !!t.primeira;
    if (id === 'valor.mostrarNivel') return t ? String(t.mostrar >= 10 ? 'todos' : t.mostrar) : 'todos';
    if (id === 'valor.nivelTopico') { const p = st().selection.$from; return p.depth ? String(nivelTopico(p.node(1).attrs.pPr, nomes())) : '10'; }
    return false;
  };

  return {
    'editar.localizacaoAvancada': () => { if (ctx.aoJanela) ctx.aoJanela('localizarAvancado', { aba: 'localizar', texto: st().selection.empty ? '' : st().doc.textBetween(st().selection.from, st().selection.to).slice(0, 255) }); return true; },
    'editar.irPara': () => { if (ctx.aoJanela) ctx.aoJanela('localizarAvancado', { aba: 'irpara' }); return true; },
    'editar.selecionarSemelhante': () => semelhante(),
    'editar.altX': () => altX(),
    'editar.estender': () => estender(),
    'editar.encolher': () => encolher(),
    'topicos.ligar': () => mudarTop({ ligar: true }),
    'topicos.desligar': () => mudarTop({ desligar: true }),
    'topicos.promover': () => nivelar((l, p) => (l >= 10 ? anterior(p.pos) : l - 1)),
    'topicos.rebaixar': () => nivelar((l) => (l >= 10 ? 10 : l + 1)),
    'topicos.titulo1': () => nivelar(() => 1),
    'topicos.corpo': () => nivelar(() => 10),
    'topicos.nivel': (n) => nivelar(() => (n === 'corpo' ? 10 : Number(n) || 10)),
    'topicos.subir': () => mover(-1),
    'topicos.descer': () => mover(1),
    'topicos.expandir': () => recolher(false),
    'topicos.recolher': () => recolher(true),
    'topicos.mostrarNivel': (n) => mudarTop({ mostrar: n === 'todos' ? 10 : Math.max(1, Math.min(9, Number(n) || 10)) }),
    'topicos.formatacao': () => mudarTop({ formatacao: !(top() && top().formatacao !== false) }),
    'topicos.primeiraLinha': () => mudarTop({ primeira: !(top() && top().primeira) }),
    'topicos.fechar': () => (ctx.aoAtalho ? (ctx.aoAtalho('exibir.impressao'), true) : comando('topicos.desligar')),
  };
}
