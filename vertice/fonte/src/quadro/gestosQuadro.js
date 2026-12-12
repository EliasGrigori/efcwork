/* Vértice Docs v0.6.102 (item 9 do pacote de 01/12): toque e mouse no quadro: baixar, mover, encaixar, soltar e os dois cliques.
   Tirado do Quadro.jsx sem mudar o código (o Quadro passava do limite de 800 linhas). q: o que o Quadro passa a cada desenho. */
import * as Q from './modelo.js';
import { ancora, itemNoPonto, itensNoRet, limites, normalizarRet } from './geometria.js';
import { rolarNaBorda } from './celular.js';
import { LIGAVEL, NOME_TIPO, limitarZ } from './comumQuadro.js';
import { membrosDo, comGrupos } from './grupos.js'; /* v0.6.181 */

export function criarGestos(q) {
  const { aplicarQ, areaRef, arrasto, c, cd, comecarEdicao, descidas, editando, espaco, gesto, ligar, modo, paraMundo, proximo, selValida, setArrasto, setEditando, setModo, setSel, setView, somenteLeitura, toques, viewRef } = q;
  /* ---------- toque e mouse no quadro ---------- */
  const aoBaixar = (ev) => {
    if (editando) return; /* o blur do campo salva */
    const el = ev.target;
    if (el.closest('.qd-barra,.qd-mini,.qd-timer,.qd-zoom,.qd-vistas,.qd-vazio,.qd-modo,.qd-ferr,.qd-lamp,.qd-assist,.qd-cores-cel')) return;
    descidas.current = [descidas.current[1], ev.timeStamp];
    toques.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    if (toques.current.size === 2) {
      const [a, b] = [...toques.current.values()];
      const r = areaRef.current.getBoundingClientRect();
      gesto.current = { tipo: 'pinca', d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, c0: { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top }, v0: viewRef.current };
      setArrasto(null);
      return;
    }
    if (toques.current.size > 2) return;
    /* o ponteiro só é "preso" quando o arrasto começa (assim o duplo clique chega no item ou na seta) */
    const p = paraMundo(ev.clientX, ev.clientY);
    const base = { x0: ev.clientX, y0: ev.clientY, moveu: false, pid: ev.pointerId };
    if (ev.button === 1 || espaco.current) { gesto.current = { tipo: 'pan', ...base, v0: viewRef.current }; return; }

    const ponto = el.closest('[data-ponto]');
    const alca = el.closest('[data-alca]');
    const itemEl = el.closest('[data-item]');
    const setaEl = el.closest('[data-seta]');

    if (ponto && !somenteLeitura) {
      const de = ponto.dataset.de, lado = ponto.dataset.ponto;
      gesto.current = { tipo: 'ligar', ...base, de, lado, inicio: ancora(c.itens[de], lado) };
      ev.preventDefault();
      return;
    }
    if (alca && !somenteLeitura) {
      const it = c.itens[alca.dataset.alca];
      gesto.current = { tipo: 'tamanho', ...base, id: it.id, w0: it.w, h0: it.h };
      return;
    }
    if (modo && modo.tipo === 'seta') {
      if (itemEl && LIGAVEL(c.itens[itemEl.dataset.item])) {
        const id = itemEl.dataset.item;
        if (!modo.de) setModo({ tipo: 'seta', de: id });
        else if (id !== modo.de) { ligar(modo.de, id); setModo(null); }
      }
      gesto.current = null;
      return;
    }
    if (modo && modo.tipo === 'pincel' && itemEl) {
      const id = itemEl.dataset.item;
      const it = c.itens[id];
      const campos = { fonte: modo.estilo.fonte, alinh: modo.estilo.alinh };
      if (modo.estilo.cor && it.tipo !== 'texto' && it.tipo !== 'imagem' && it.tipo !== 'grafico') campos.cor = modo.estilo.cor;
      aplicarQ(Q.mudancasCampo(c, [id], campos), 'Pincel de formatação', 'formatou');
      setModo(null);
      setSel({ itens: [id], seta: null });
      gesto.current = null;
      return;
    }
    if (itemEl) {
      const id = itemEl.dataset.item;
      /* v0.6.181 (0.8.4c): item de um grupo, como no PowerPoint: o clique escolhe o grupo inteiro; com o grupo já escolhido, o clique
         (sem arrastar) escolhe só o item; arrastar leva o grupo */
      const grupo = c.itens[id] && c.itens[id].grp ? membrosDo(c, c.itens[id].grp) : null;
      if (ev.shiftKey || ev.ctrlKey || ev.metaKey) {
        const juntos = grupo || [id];
        setSel((s) => ({ itens: s.itens.includes(id) ? s.itens.filter((x) => !juntos.includes(x)) : [...new Set([...s.itens, ...juntos])], seta: null }));
        gesto.current = null;
        return;
      }
      let ids = selValida.itens, filho = null;
      if (grupo && grupo.every((g) => ids.includes(g)) && ids.length === grupo.length) filho = id;
      else if (grupo && !ids.includes(id)) { ids = grupo; setSel({ itens: grupo, seta: null }); }
      else if (!ids.includes(id)) { ids = [id]; setSel({ itens: [id], seta: null }); }
      /* raia e página levam junto o que está dentro delas */
      const levar = new Set(ids);
      for (const rid of ids) {
        const r = c.itens[rid];
        if (r && Q.ehFundo(r)) for (const o of Q.listaItens(c)) {
          if (Q.ehFundo(o)) continue;
          const cxo = o.x + o.w / 2, cyo = o.y + o.h / 2;
          if (cxo >= r.x && cxo <= r.x + r.w && cyo >= r.y && cyo <= r.y + r.h) levar.add(o.id);
        }
      }
      gesto.current = somenteLeitura || ![...levar].some((i) => c.itens[i] && !c.itens[i].trava) ? (filho ? { tipo: 'filho', ...base, filho } : null) : { tipo: 'mover', ...base, ids: [...levar].filter((i) => !(c.itens[i] && c.itens[i].trava)), filho }; /* v0.6.59: travado não se arrasta */
      return;
    }
    if (setaEl) {
      setSel({ itens: [], seta: setaEl.dataset.seta });
      gesto.current = null;
      return;
    }
    if (ev.pointerType === 'mouse' && ev.button === 0) gesto.current = { tipo: 'area', ...base, a: p, somar: ev.shiftKey };
    else gesto.current = { tipo: 'pan', ...base, v0: viewRef.current };
  };

  const aoMover = (ev) => {
    if (toques.current.has(ev.pointerId)) toques.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    const g = gesto.current;
    if (!g) return;
    if (g.tipo === 'pinca') {
      if (toques.current.size < 2) return;
      const [a, b] = [...toques.current.values()];
      const r = areaRef.current.getBoundingClientRect();
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const cAtual = { x: (a.x + b.x) / 2 - r.left, y: (a.y + b.y) / 2 - r.top };
      const z = limitarZ(g.v0.z * (d / g.d0));
      const wx = (g.c0.x - g.v0.x) / g.v0.z, wy = (g.c0.y - g.v0.y) / g.v0.z;
      setView({ z, x: cAtual.x - wx * z, y: cAtual.y - wy * z });
      return;
    }
    const dx = ev.clientX - g.x0, dy = ev.clientY - g.y0;
    if (!g.moveu && Math.hypot(dx, dy) < (ev.pointerType === 'touch' ? 6 : 3)) return;
    if (!g.moveu) { try { areaRef.current.setPointerCapture(g.pid); } catch { /* sem captura */ } }
    g.moveu = true;
    const z = viewRef.current.z;
    if (g.tipo === 'pan') setView({ ...g.v0, x: g.v0.x + dx, y: g.v0.y + dy });
    else if (g.tipo === 'mover') { setArrasto({ tipo: 'mover', ids: g.ids, ...encaixar(g.ids, (dx + (g.px || 0)) / z, (dy + (g.py || 0)) / z, z, ev.altKey) }); rolarNaBorda(g, ev, areaRef.current, gesto, setView, aoMover); } /* v0.6.32 (PL11) */
    else if (g.tipo === 'tamanho') { const mn = Q.tamanhoMinimo(c.itens[g.id]); setArrasto({ tipo: 'tamanho', id: g.id, w: Math.max(mn.w, Math.round(g.w0 + dx / z)), h: Math.max(mn.h, Math.round(g.h0 + dy / z)) }); }
    else if (g.tipo === 'ligar') {
      const p = paraMundo(ev.clientX, ev.clientY);
      const alvo = itemNoPonto(Q.listaItens(c).filter((i) => LIGAVEL(i)), p, g.de);
      /* a linha "gruda" no centro do item de destino; solta no vazio cria um item novo ali */
      setArrasto({ tipo: 'ligar', de: g.inicio, p: alvo ? { x: alvo.x + alvo.w / 2, y: alvo.y + alvo.h / 2 } : p, alvo: alvo ? alvo.id : null });
    } else if (g.tipo === 'area') setArrasto({ tipo: 'area', a: g.a, b: paraMundo(ev.clientX, ev.clientY) });
  };

  /* alinhamento automático: o centro do que está sendo arrastado encaixa no centro de outro item
     (tolerância de 7 px na tela) e aparece uma linha guia. Alt solta o encaixe. */
  const encaixar = (ids, dx, dy, z, livre) => {
    if (livre) return { dx, dy, guias: [] };
    const movidos = ids.map((id) => c.itens[id]).filter(Boolean);
    const bb = limites(movidos.map((it) => ({ ...it, x: it.x + dx, y: it.y + dy })));
    if (!bb) return { dx, dy, guias: [] };
    const cx0 = bb.x + bb.w / 2, cy0 = bb.y + bb.h / 2, tol = 7 / z;
    let mx = null, my = null;
    for (const o of Q.listaItens(c)) {
      if (ids.includes(o.id) || Q.ehFundo(o)) continue;
      const ox = o.x + o.w / 2, oy = o.y + o.h / 2;
      if (Math.abs(ox - cx0) < tol && (!mx || Math.abs(ox - cx0) < Math.abs(mx.v - cx0))) mx = { v: ox, o };
      if (Math.abs(oy - cy0) < tol && (!my || Math.abs(oy - cy0) < Math.abs(my.v - cy0))) my = { v: oy, o };
    }
    const ndx = mx ? dx + (mx.v - cx0) : dx, ndy = my ? dy + (my.v - cy0) : dy;
    const guias = [];
    if (mx) { const y1 = Math.min(bb.y + ndy - dy, mx.o.y), y2 = Math.max(bb.y + bb.h + ndy - dy, mx.o.y + mx.o.h); guias.push({ x: mx.v, y: y1 - 16, h: y2 - y1 + 32 }); }
    if (my) { const x1 = Math.min(bb.x + ndx - dx, my.o.x), x2 = Math.max(bb.x + bb.w + ndx - dx, my.o.x + my.o.w); guias.push({ y: my.v, x: x1 - 16, w: x2 - x1 + 32 }); }
    return { dx: ndx, dy: ndy, guias };
  };

  const aoSoltar = (ev) => {
    toques.current.delete(ev.pointerId);
    const g = gesto.current;
    if (!g) return;
    if (g.tipo === 'pinca') { if (toques.current.size === 0) gesto.current = null; return; }
    gesto.current = null;
    const a = arrasto;
    setArrasto(null);
    if (ev.type === 'pointercancel') return;
    if (g.tipo === 'mover' && g.moveu && a && a.tipo === 'mover') {
      const n = g.ids.length;
      aplicarQ(Q.mudancasMover(c, g.ids, a.dx, a.dy), n === 1 ? 'Mover ' + NOME_TIPO(c.itens[g.ids[0]]).toLowerCase() : `Mover ${n} itens`, 'moveu');
    } else if (g.tipo === 'tamanho' && g.moveu && a && a.tipo === 'tamanho') {
      aplicarQ(Q.mudancasCampo(c, [g.id], { w: a.w, h: a.h }), 'Mudar tamanho', 'redimensionou');
    } else if (g.tipo === 'ligar') {
      if (!g.moveu) proximo(g.de, g.lado);
      else if (a && a.alvo) ligar(g.de, a.alvo);
      else if (a) {
        /* soltou no vazio: cria um item igual ali, já ligado */
        const base = c.itens[g.de];
        const tipo = Q.tipoDoProximo(base);
        const t = Q.TIPOS_ITEM[tipo];
        const w = base.tipo === tipo ? base.w : t.w, h = base.tipo === tipo ? base.h : t.h;
        const novo = Q.novoItem(c, tipo, { x: Math.round(a.p.x - w / 2), y: Math.round(a.p.y - h / 2), w, h, ...(base.tipo === tipo && base.cor ? { cor: base.cor } : {}) });
        const c2 = { ...c, itens: { ...c.itens, [novo.item.id]: novo.item } };
        const s = Q.novaSeta(c2, g.de, novo.item.id);
        aplicarQ({ ...novo.mudancas, ...s.mudancas }, 'Novo item ligado', 'criou item');
        setSel({ itens: [novo.item.id], seta: null });
        setEditando({ id: novo.item.id, valor: '' });
      }
    } else if (g.tipo === 'area') {
      if (g.moveu && a && a.tipo === 'area') {
        const ids = comGrupos(c, itensNoRet(Q.listaItens(cd), normalizarRet(a.a, a.b))).filter((i) => cd.itens[i]); /* v0.6.181: um item de um grupo traz o grupo */
        setSel((s) => ({ itens: g.somar ? [...new Set([...s.itens, ...ids])] : ids, seta: null }));
      } else setSel({ itens: [], seta: null });
    } else if (g.tipo === 'pan' && !g.moveu) setSel({ itens: [], seta: null });
    if (g.filho && !g.moveu) setSel({ itens: [g.filho], seta: null }); /* v0.6.181: o segundo clique no grupo escolhe só o item */
  };

  /* dois cliques só valem se os dois toques foram no quadro (um toque no "Fluxograma" do quadro vazio
     seguido de um toque na forma nova, no mesmo lugar, não abre a edição) */
  const aoDuploClique = (ev) => {
    if (somenteLeitura || modo) return;
    if (ev.timeStamp - descidas.current[0] > 700) return;
    const itemEl = ev.target.closest('[data-item]');
    const setaEl = ev.target.closest('[data-seta]');
    const alvoItem = itemEl && c.itens[itemEl.dataset.item];
    /* raia e página: dois toques no título trocam o nome; no resto da área, criam um post-it ali */
    const noTitulo = !!ev.target.closest('.qi-raia-h, .qi-pg-h');
    if (alvoItem && !(Q.ehFundo(alvoItem) && !noTitulo)) { comecarEdicao(alvoItem); return; }
    if (setaEl) { const s = c.setas[setaEl.dataset.seta]; setSel({ itens: [], seta: s.id }); setEditando({ seta: s.id, valor: s.rotulo || '' }); return; }
    if (ev.target.closest('.qd-barra,.qd-mini,.qd-timer,.qd-zoom,.qd-vistas,.qd-vazio,.qd-ok-cel,.qd-ferr,.qd-lamp,.qd-assist,.qd-cores-cel')) return;
    const p = paraMundo(ev.clientX, ev.clientY);
    const t = Q.TIPOS_ITEM.postit;
    const r = Q.novoItem(c, 'postit', { x: Math.round(p.x - t.w / 2), y: Math.round(p.y - t.h / 2) });
    aplicarQ(r.mudancas, 'Novo post-it', 'criou item', { criou: r.item.id });
    setSel({ itens: [r.item.id], seta: null });
    setEditando({ id: r.item.id, valor: '' });
  };
  return { aoBaixar, aoMover, aoSoltar, aoDuploClique };
}
