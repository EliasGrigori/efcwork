/* Vértice Docs · Documento (v0.6.135, 0.7.3e): os objetos flutuantes escolhidos juntos (Ctrl ou Shift + clique, ou o laço do
   Selecionar Objetos), e os comandos Alinhar, Agrupar, Desagrupar e o Painel de Seleção. As contas ficam em objetosDoc.js (só no uso). */
import { NodeSelection } from 'prosemirror-state';
import { imagemSelecionada } from './imagemVista.js';
import { ehImagemEditavel } from './desenhoDoc.js';
import { lerFigura } from './figura.js';

const PX = 4 / 3;
/** ed: { view, multi() (posições), porMulti(lista), papel(), geometria(), podeEditar(), aviso(m), aoPainel(), esquema } */
export function criarObjetos(ed) {
  let D = null;
  const carregar = () => (D ? Promise.resolve(D) : import('./objetosDoc.js').then((m) => (D = m)));
  const v = () => ed.view;
  /** os escolhidos: os do Ctrl+clique; senão, o da seleção comum */
  const escolhidos = () => { const m = ed.multi(); if (m.length) return m; const s = imagemSelecionada(v().state); return s ? [s.from] : []; };
  const todos = () => { const l = []; v().state.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline' && ehImagemEditavel(n.attrs.bruto)) l.push({ pos, bruto: n.attrs.bruto }); }); return l; };
  const escala = () => { const p = ed.papel(); return p && p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth : 1; };
  /** onde o objeto está na folha (pt): o retângulo, a folha dele e as margens */
  function medida(pos) {
    const dom = v().nodeDOM(pos), c = dom && dom.querySelector && dom.querySelector('.dc-flut');
    if (!c) return null;
    const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const folha = [...ed.papel().querySelectorAll('.dc-folha')].find((f) => { const q = f.getBoundingClientRect(); return cy >= q.top && cy <= q.bottom; });
    if (!folha) return null;
    const q = folha.getBoundingClientRect(), g = ed.geometria(), k = q.width / g.pag.largura;
    const n = v().state.doc.nodeAt(pos), f = lerFigura(n.attrs.bruto);
    return { pos, bruto: n.attrs.bruto, r: { l: (r.left - q.left) / k, t: (r.top - q.top) / k, r: (r.right - q.left) / k, b: (r.bottom - q.top) / k }, folha, cx: (cx - q.left) / k, cy: (cy - q.top) / k, w: f.w, h: f.h,
      x: Number(c.dataset.x), yf: Number(c.dataset.yf), vf: c.dataset.vf, pagina: { l: 0, t: 0, r: g.pag.largura, b: g.pag.altura }, margem: { l: g.pag.esq, t: g.pag.cima, r: g.pag.largura - g.pag.dir, b: g.pag.altura - g.pag.baixo } };
  }
  const trocar = (mapa) => {
    let tr = v().state.tr;
    for (const [pos, bruto] of mapa) { const n = tr.doc.nodeAt(pos); if (n && bruto !== n.attrs.bruto) tr = tr.setNodeMarkup(pos, null, { ...n.attrs, bruto }); }
    if (tr.docChanged) v().dispatch(tr);
  };
  let ref = 'auto';
  const api = {
    escolhidos,
    quantos: () => escolhidos().length,
    referencia: () => ref,
    /** Alinhar e Distribuir; v: esq, centro, dir, topo, meio, base, distH, distV, ou ref:pagina | ref:margem | ref:objetos */
    async alinhar(acao) {
      if (acao.startsWith('ref:')) { ref = acao.slice(4); return true; }
      if (!ed.podeEditar()) return false;
      const ms = escolhidos().map(medida).filter(Boolean);
      if (!ms.length) { ed.aviso('Escolha uma forma ou imagem com o texto em volta (flutuante) para alinhar.'); return false; }
      const D2 = await carregar();
      const r = ref === 'pagina' ? ms[0].pagina : ref === 'margem' || (ref === 'auto' && ms.length === 1) ? ms[0].margem : null;
      if ((acao === 'distH' || acao === 'distV') && ms.length < 3 && !r) { ed.aviso('Para distribuir, escolha três ou mais objetos (Ctrl + clique).'); return false; }
      const novos = D2.alinhar(ms, acao, r);
      trocar(ms.map((m, i) => [m.pos, novos[i]]));
      return true;
    },
    /** Agrupar (2 ou mais) e Desagrupar */
    async agrupar(acao = 'agrupar') {
      if (!ed.podeEditar()) return false;
      const D2 = await carregar(), view = v();
      if (acao === 'desagrupar') {
        const pos = escolhidos()[0], n = pos != null && view.state.doc.nodeAt(pos);
        if (!n || !/<wpg:wgp\b/.test(n.attrs.bruto)) { ed.aviso('Escolha um grupo para desagrupar.'); return false; }
        let id = 0; view.state.doc.descendants((x) => { if (x.attrs && x.attrs.bruto) for (const m of x.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) id = Math.max(id, +m[1]); });
        const partes = D2.desagrupar(n.attrs.bruto, { proximoId: () => ++id });
        const nos = partes.map((b) => ed.esquema.nodes.ilhaInline.create({ bruto: b, nome: 'w:r', texto: '' }));
        let tr = view.state.tr.replaceWith(pos, pos + n.nodeSize, nos);
        ed.porMulti([]);
        tr = tr.setSelection(NodeSelection.create(tr.doc, pos));
        view.dispatch(tr); view.focus();
        return true;
      }
      const lista = [...escolhidos()].sort((a, b) => a - b);
      if (lista.length < 2) { ed.aviso('Para agrupar, escolha duas ou mais formas ou imagens (Ctrl + clique).'); return false; }
      const p0 = lista[0], $p = view.state.doc.resolve(p0), ini = $p.start();
      const pDom = view.nodeDOM(ini - 1), rp = pDom.getBoundingClientRect(), rt = view.dom.getBoundingClientRect(), k = escala() * PX;
      const objs = lista.map((pos) => {
        const n = view.state.doc.nodeAt(pos), f = lerFigura(n.attrs.bruto), dom = view.nodeDOM(pos), c = dom.querySelector('.dc-flut') || dom.querySelector('.dc-img') || dom;
        const r = c.getBoundingClientRect(), cx = (r.left + r.width / 2 - rt.left) / k, cy = (r.top + r.height / 2 - rp.top) / k;
        return { bruto: n.attrs.bruto, x: cx - f.w / 2, y: cy - f.h / 2, w: f.w, h: f.h, z: f.z || 0 };
      });
      let id = 0; view.state.doc.descendants((x) => { if (x.attrs && x.attrs.bruto) for (const m of x.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) id = Math.max(id, +m[1]); });
      const grupo = D2.agrupar(objs, { id: id + 1, z: Math.max(...objs.map((o) => o.z), 251658240) });
      let tr = view.state.tr;
      for (const pos of [...lista].reverse()) { const n = tr.doc.nodeAt(pos); tr = tr.delete(pos, pos + n.nodeSize); }
      const novoIni = tr.mapping.map(ini, -1);
      tr = tr.insert(novoIni, ed.esquema.nodes.ilhaInline.create({ bruto: grupo, nome: 'w:r', texto: '' }));
      ed.porMulti([]);
      tr = tr.setSelection(NodeSelection.create(tr.doc, novoIni));
      view.dispatch(tr); view.focus();
      return true;
    },
    /** Painel de Seleção: a lista, escolher, renomear, mostrar e ocultar */
    async lista() { const D2 = await carregar(); return D2.listarObjetos(todos().filter((o) => lerFigura(o.bruto)?.flut)); },
    selecionar(pos) { const view = v(), n = view.state.doc.nodeAt(Number(pos)); if (!n) return false; ed.porMulti([]); view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, Number(pos))).scrollIntoView()); view.focus(); return true; },
    async renomear(pos, nome) { const D2 = await carregar(), n = v().state.doc.nodeAt(Number(pos)); if (!n || !ed.podeEditar()) return false; trocar([[Number(pos), D2.comNome(n.attrs.bruto, String(nome).slice(0, 80))]]); return true; },
    async ocultar(pos, sim) { const D2 = await carregar(), n = v().state.doc.nodeAt(Number(pos)); if (!n || !ed.podeEditar()) return false; trocar([[Number(pos), D2.comOculto(n.attrs.bruto, !!sim)]]); return true; },
    async todos(sim) { const D2 = await carregar(); if (!ed.podeEditar()) return false; trocar(todos().filter((o) => lerFigura(o.bruto)?.flut).map((o) => [o.pos, D2.comOculto(o.bruto, !!sim)])); return true; },
    /** Selecionar Objetos: o clique escolhe a forma ou imagem (também atrás do texto) e o laço escolhe várias; Esc sai */
    modo() {
      const papel = ed.papel(), doc = papel.ownerDocument;
      if (papel.classList.contains('dc-sel-objetos')) { papel.classList.remove('dc-sel-objetos'); return false; }
      papel.classList.add('dc-sel-objetos');
      let ini = null; const laco = doc.createElement('div'); laco.className = 'dc-laco';
      const sair = () => { papel.classList.remove('dc-sel-objetos'); laco.remove(); papel.removeEventListener('pointerdown', baixo, true); doc.removeEventListener('pointermove', move, true); doc.removeEventListener('pointerup', cima, true); doc.removeEventListener('keydown', tecla, true); ed.aoModo && ed.aoModo(); };
      const tecla = (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); sair(); } };
      const pt = (ev) => { const r = papel.getBoundingClientRect(), k = escala(); return { x: (ev.clientX - r.left) / k, y: (ev.clientY - r.top) / k, cx: ev.clientX, cy: ev.clientY }; };
      function baixo(ev) {
        if (!papel.classList.contains('dc-sel-objetos')) return sair();
        const c = ev.target.closest && ev.target.closest('.dc-flut, .dc-img-sel');
        if (c) { const pos = v().posAtDOM(c.closest('[data-bruto]') || c, 0); if (ev.ctrlKey || ev.shiftKey) { ev.preventDefault(); ev.stopPropagation(); ed.alternar(pos); } return; }
        ev.preventDefault(); ev.stopPropagation(); ini = pt(ev); papel.appendChild(laco); laco.style.cssText = `left:${ini.x}px;top:${ini.y}px;width:0;height:0`;
      }
      function move(ev) { if (!ini) return; const p = pt(ev); laco.style.cssText = `left:${Math.min(ini.x, p.x)}px;top:${Math.min(ini.y, p.y)}px;width:${Math.abs(p.x - ini.x)}px;height:${Math.abs(p.y - ini.y)}px`; }
      function cima(ev) {
        if (!ini) return;
        const a = ini, b = { cx: ev.clientX, cy: ev.clientY }; ini = null; laco.remove();
        const L = Math.min(a.cx, b.cx), R = Math.max(a.cx, b.cx), T = Math.min(a.cy, b.cy), B = Math.max(a.cy, b.cy);
        const dentro = [...v().dom.querySelectorAll('.dc-flut')].filter((c) => { const r = c.getBoundingClientRect(); return r.left >= L - 1 && r.right <= R + 1 && r.top >= T - 1 && r.bottom <= B + 1; })
          .map((c) => v().posAtDOM(c.closest('[data-bruto]') || c, 0)).filter((p) => v().state.doc.nodeAt(p));
        if (dentro.length === 1) api.selecionar(dentro[0]); else if (dentro.length > 1) { v().dispatch(v().state.tr.setSelection(NodeSelection.create(v().state.doc, dentro[0]))); ed.porMulti(dentro); }
      }
      papel.addEventListener('pointerdown', baixo, true);
      doc.addEventListener('pointermove', move, true);
      doc.addEventListener('pointerup', cima, true);
      doc.addEventListener('keydown', tecla, true);
      return true;
    },
    ativo: () => !!(ed.papel() && ed.papel().classList.contains('dc-sel-objetos')),
  };
  return api;
}
