/* Vértice Docs · Documento (v0.6.168, 0.8.0d): a aba Desenhar, como no Word. Com uma caneta (caneta, lápis ou marca-texto) o
   traço vai direto na folha; os traços feitos em seguida (até 1 s parado) viram uma tinta só, na frente do texto, presa ao
   parágrafo. Borracha de Traço (apaga o traço inteiro) e de Ponto (só o pedaço por onde passa); Seleção a Laço (marca os traços
   de dentro: arrastar move, Delete apaga); Tinta para Forma (o traço que parece forma vira a forma); Tela de Desenho (a tinta
   feita dentro dela fica dentro dela); Repetição da Tinta (redesenha os traços na ordem); Ocultar Tinta (Revisão).
   ed: { view, esquema, partes(), porPartes(p), podeEditar(), aviso(m), largura(), forma (ctx.formaDoc), aoJanela(tipo, dados) } */
import * as TD from './tintaDoc.js';
import { PT, tracosLocais, inkLido, svgTexto, caminho, registrar } from './tintaVista.js';
import { gravarInk } from './tintaInk.js';
import * as S from './tintaEstado.js';
import { reconhecer } from './tintaForma.js';

const POR_VIEW = new WeakMap();
const PX_MM = 96 / 25.4, PT_PX = 0.75;
const RAIO = { ponto: 9, pontoPequena: 4 };

export function tintaDe(ed) {
  let t = POR_VIEW.get(ed.view);
  if (!t) { t = criarTinta(ed); POR_VIEW.set(ed.view, t); }
  t.trocarEd(ed);
  return t;
}

function criarTinta(ed0) {
  let ed = ed0, ligado = false, registrado = false;
  let pendentes = [], esperando = null, fila = Promise.resolve();
  let traco = null, previa = null, apagados = new Map(), mexidos = new Map(), laco = null, selecao = null, arrasto = null;
  const papel = () => ed.forma.papel();
  const escala = () => ed.forma.escala();
  const garantir = () => { if (!registrado) registrado = registrar(ed.partes); };
  const doc = () => papel().ownerDocument;

  /* ---------- coisas da folha ---------- */
  const ponto = (ev) => { const r = papel().getBoundingClientRect(), k = escala(); return [(ev.clientX - r.left) / k, (ev.clientY - r.top) / k, ev.timeStamp]; };
  const naFolha = (ev) => papel().contains(ev.target); /* toda a área das folhas (margens incluídas), como no Word */
  function camada() {
    if (previa && previa.isConnected) return previa;
    previa = doc().createElementNS('http://www.w3.org/2000/svg', 'svg');
    previa.setAttribute('class', 'dc-tinta-previa');
    const p = papel();
    previa.style.cssText = `position:absolute;left:0;top:0;width:${p.offsetWidth}px;height:${p.scrollHeight || p.offsetHeight}px;overflow:visible;pointer-events:none;z-index:60`;
    p.appendChild(previa);
    return previa;
  }
  const maiorZ = () => { let m = 251658240; ed.view.state.doc.descendants((n) => { const z = n.attrs && n.attrs.bruto && /relativeHeight="(\d+)"/.exec(n.attrs.bruto); if (z) m = Math.max(m, +z[1]); }); return m; };
  const proximoId = () => { let m = 0; ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<(?:wp:docPr|w14:cNvPr) id="(\d+)"/g)) m = Math.max(m, +x[1]); }); return m + 1; };
  /** o nó (pos) que tem o SVG da tinta */
  function posDe(el) {
    let achou = null;
    ed.view.state.doc.descendants((n, pos) => { if (achou != null) return false; if (n.attrs && TD.temTinta(n.attrs.bruto)) { const d = ed.view.nodeDOM(pos); if (d && d.contains(el)) achou = pos; } return true; });
    return achou;
  }
  const svgs = () => [...papel().querySelectorAll('svg.dc-tinta')];
  /* v0.6.230 (Grok 168.4): depois de arrastar, a tinta continua escolhida (Delete apaga, arrastar de novo leva) */
  const escolherDeNovo = (poli, dx, dy) => setTimeout(() => { if (S.estado().ferramenta === 'laco' && !selecao) escolherNoLaco(poli.map(([x, y]) => [x + dx, y + dy])); }, 60);

  /* ---------- figura PNG (a alternativa para quem não lê tinta) ---------- */
  async function png(svg, w, h) {
    try {
      const img = new Image();
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      await img.decode();
      const k = 2, c = doc().createElement('canvas');
      c.width = Math.max(1, Math.ceil((w / PT_PX) * k)); c.height = Math.max(1, Math.ceil((h / PT_PX) * k));
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      return c.toDataURL('image/png').split(',')[1] || null;
    } catch { return null; }
  }
  /** a figura da Tela inteira (todas as tintas de dentro, cada uma no lugar dela) */
  function svgDaTela(bruto, partes, w, h) {
    const dentro = TD.pedacos(bruto).map((p) => { const xml = TD.inkDe(partes, p.rId); return xml && p.ext ? svgTexto(tracosLocais(inkLido(xml).tracos, p.ext.w, p.ext.h), p.ext.w, p.ext.h, ` x="${p.off.x.toFixed(2)}" y="${p.off.y.toFixed(2)}"`, '') : ''; }).join('');
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}">${dentro}</svg>`;
  }
  const tamanhoTela = (bruto) => { const m = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto); return m ? { w: m[1] / 12700, h: m[2] / 12700 } : { w: 432, h: 216 }; };

  /* ---------- traços locais (pt na caixa) para InkML ---------- */
  function paraInk(locais) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const t of locais) { const f = t.larg / 2; for (const [x, y] of t.pts) { x0 = Math.min(x0, x - f); y0 = Math.min(y0, y - f); x1 = Math.max(x1, x + f); y1 = Math.max(y1, y + f); } }
    const w = Math.max(0.5, x1 - x0), h = Math.max(0.5, y1 - y0);
    const tracos = locais.map((t) => { const k = t.larg / (Math.max(t.pincel.w, t.pincel.tipo === 'marca' ? t.pincel.h : 0) * PT || 1); return { pincel: { ...t.pincel, w: t.pincel.w * k, h: t.pincel.h * k }, pts: t.pts.map(([x, y, tm]) => [(x - x0) / PT, (y - y0) / PT, tm]) }; });
    const novos = locais.map((t) => ({ ...t, pts: t.pts.map(([x, y, tm]) => [x - x0, y - y0, tm]) }));
    return { xml: gravarInk(tracos), w, h, dx: x0, dy: y0, novos };
  }
  /** grava as mudanças das tintas: [{ pos, k, locais }] (locais vazio = apaga); tudo numa transação */
  async function reescrever(lista) {
    if (!lista.length || !ed.podeEditar()) return false;
    let partes = ed.partes();
    const st = ed.view.state, mud = [];
    for (const it of lista.sort((a, b) => b.pos - a.pos || b.k - a.k)) {
      const n = st.doc.nodeAt(it.pos);
      if (!n || !TD.temTinta(n.attrs.bruto)) continue;
      const atual = mud.find((m) => m.pos === it.pos);
      let bruto = atual ? atual.bruto : n.attrs.bruto;
      if (!it.locais.length) {
        if (TD.ehTela(bruto)) bruto = TD.semPedaco(bruto, it.k); else bruto = null;
      } else {
        const r = paraInk(it.locais), solta = TD.ehTinta(bruto);
        const p = TD.pedacos(bruto)[it.k];
        const fig = solta ? await png(svgTexto(r.novos, r.w, r.h, '', ''), r.w, r.h) : null;
        const g = TD.comInkParte(partes, r.xml, fig);
        partes = g.partes;
        bruto = TD.comPedacoTrocado(bruto, it.k, { rId: g.rId, w: r.w, h: r.h, dx: solta ? r.dx : 0, dy: solta ? r.dy : 0, off: solta || !p ? null : { x: p.off.x + r.dx, y: p.off.y + r.dy } });
        if (solta) bruto = TD.comFiguraAlternativa(bruto, g.rImg);
      }
      if (atual) atual.bruto = bruto; else mud.push({ pos: it.pos, bruto, attrs: n.attrs });
    }
    for (const m of mud) if (m.bruto && TD.ehTela(m.bruto)) { const tm = tamanhoTela(m.bruto), fig = await png(svgDaTela(m.bruto, partes, tm.w, tm.h), tm.w, tm.h); if (fig) { const g = TD.comPng(partes, fig); partes = g.partes; m.bruto = TD.comAlternativa(m.bruto, { rImg: g.rImg, w: tm.w, h: tm.h, inline: true }); } }
    ed.porPartes(partes);
    let tr = ed.view.state.tr;
    for (const m of mud.sort((a, b) => b.pos - a.pos)) tr = m.bruto ? tr.setNodeMarkup(m.pos, null, { ...m.attrs, bruto: m.bruto }) : tr.delete(m.pos, m.pos + 1);
    ed.view.dispatch(tr);
    return true;
  }

  /* ---------- caneta ---------- */
  const pincelDe = (c) => ({ tipo: c.tipo, cor: c.cor.toUpperCase(), w: c.mm / 10, h: c.mm / 10, alfa: 1 });
  function desenharTraco(tr) {
    const c = tr.caneta, px = c.mm * PX_MM;
    if (!tr.el) { tr.el = doc().createElementNS('http://www.w3.org/2000/svg', 'path'); camada().appendChild(tr.el); }
    tr.el.setAttribute('d', caminho(tr.pts));
    tr.el.setAttribute('fill', 'none'); tr.el.setAttribute('stroke', c.cor); tr.el.setAttribute('stroke-width', px.toFixed(2));
    tr.el.setAttribute('stroke-linecap', c.tipo === 'marca' ? 'square' : 'round'); tr.el.setAttribute('stroke-linejoin', 'round');
    if (c.tipo === 'marca') { tr.el.setAttribute('opacity', '0.5'); tr.el.style.mixBlendMode = 'multiply'; } else if (c.tipo === 'lapis') tr.el.setAttribute('opacity', '0.8');
  }
  function terminarTraco() {
    const tr = traco; traco = null;
    if (!tr) return;
    if (S.estado().tintaParaForma && tr.caneta.tipo !== 'marca') {
      const f = reconhecer(tr.pts.map((p) => [p[0], p[1]]));
      if (f) {
        tr.el.remove();
        const r = papel().getBoundingClientRect(), k = escala();
        ed.forma.formaDaTinta({ prst: f.prst, wPt: Math.max(f.prst === 'line' ? 0 : 6, f.w * PT_PX), hPt: Math.max(f.prst === 'line' ? 0 : 6, f.h * PT_PX), esq: r.left + f.x * k, topo: r.top + f.y * k, flipH: f.flipH, flipV: f.flipV, cor: tr.caneta.cor, w: Math.max(0.5, tr.caneta.mm * 72 / 25.4) });
        return;
      }
    }
    pendentes.push(tr);
    clearTimeout(esperando);
    esperando = setTimeout(gravarPendentes, 1000);
  }
  /** os traços em espera viram uma tinta (ou entram na Tela de Desenho que estiver embaixo deles) */
  function gravarPendentes() {
    clearTimeout(esperando); esperando = null;
    const grupo = pendentes; pendentes = [];
    if (!grupo.length) return fila;
    fila = fila.then(() => gravarGrupo(grupo)).catch(() => false).then(() => { for (const g of grupo) if (g.el) g.el.remove(); });
    return fila;
  }
  async function gravarGrupo(grupo) {
    if (!ed.podeEditar()) return false;
    garantir();
    const t0 = grupo[0].pts[0][2];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const g of grupo) { const f = (g.caneta.mm * PX_MM) / 2; for (const [x, y] of g.pts) { x0 = Math.min(x0, x - f); y0 = Math.min(y0, y - f); x1 = Math.max(x1, x + f); y1 = Math.max(y1, y + f); } }
    const locais = grupo.map((g) => ({ pincel: pincelDe(g.caneta), larg: g.caneta.mm * PX_MM * PT_PX, pts: g.pts.map(([x, y, tm]) => [(x - x0) * PT_PX, (y - y0) * PT_PX, Math.round(tm - t0)]) }));
    const r = paraInk(locais);
    const pr = papel().getBoundingClientRect(), k = escala(), esq = pr.left + x0 * k, topo = pr.top + y0 * k, dir = pr.left + x1 * k, base = pr.top + y1 * k;
    /* dentro de uma Tela de Desenho? (o meio dos traços cai nela) */
    const meio = [(esq + dir) / 2, (topo + base) / 2];
    const tela = [...papel().querySelectorAll('.dc-tela')].find((el) => { const b = el.getBoundingClientRect(); return meio[0] >= b.left && meio[0] <= b.right && meio[1] >= b.top && meio[1] <= b.bottom; });
    const kpt = k / PT_PX;
    if (tela) {
      const pos = posDe(tela), n = pos != null && ed.view.state.doc.nodeAt(pos);
      if (n) {
        const b = tela.getBoundingClientRect(), id = proximoId();
        const g = TD.comInkParte(ed.partes(), r.xml);
        let partes = g.partes;
        let bruto = TD.comTintaNaTela(n.attrs.bruto, { rId: g.rId, off: { x: (esq - b.left) / kpt, y: (topo - b.top) / kpt }, w: r.w, h: r.h, id });
        const tm = tamanhoTela(bruto), fig = await png(svgDaTela(bruto, partes, tm.w, tm.h), tm.w, tm.h);
        if (fig) { const f = TD.comPng(partes, fig); partes = f.partes; bruto = TD.comAlternativa(bruto, { rImg: f.rImg, w: tm.w, h: tm.h, id, inline: true }); }
        ed.porPartes(partes);
        ed.view.dispatch(ed.view.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto }));
        return true;
      }
    }
    const fig = await png(svgTexto(r.novos, r.w, r.h, '', ''), r.w, r.h);
    const g = TD.comInkParte(ed.partes(), r.xml, fig);
    ed.porPartes(g.partes);
    /* o parágrafo embaixo do alto dos traços (como o colocar das formas) */
    const view = ed.view, alvo = view.posAtCoords({ left: Math.max(esq, view.dom.getBoundingClientRect().left + 2), top: topo }) || { pos: view.state.selection.from };
    const $p = view.state.doc.resolve(Math.min(alvo.pos, view.state.doc.content.size));
    let dep = $p.depth; while (dep > 0 && $p.node(dep).type.name !== 'paragrafo') dep--;
    const ini = dep > 0 ? $p.start(dep) : ($p.depth ? $p.start($p.depth) : 1);
    const pDom = view.nodeDOM(ini - 1) || view.dom.firstElementChild;
    const rp = pDom.getBoundingClientRect(), rt = view.dom.getBoundingClientRect();
    const no = ed.esquema.nodes.ilhaInline.create({ bruto: TD.trechoTinta({ rId: g.rId, rImg: g.rImg, x: (esq - rt.left) / kpt, y: (topo - rp.top) / kpt, w: r.w, h: r.h, z: maiorZ() + 1024, id: proximoId() }), nome: 'w:r', texto: '' });
    view.dispatch(view.state.tr.insert(ini, no));
    return true;
  }

  /* ---------- borracha ---------- */
  function apagarTracoEm(ev) {
    const d = doc(), achados = new Set();
    for (const [dx, dy] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) for (const el of d.elementsFromPoint(ev.clientX + dx, ev.clientY + dy)) if (el.matches && el.matches('svg.dc-tinta path[data-i]')) achados.add(el);
    for (const p of achados) { const s = p.ownerSVGElement; if (!apagados.has(s)) apagados.set(s, new Set()); apagados.get(s).add(Number(p.dataset.i)); p.style.display = 'none'; }
  }
  function densificar(pts, passo) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      if (i) { const a = pts[i - 1], b = pts[i], n = Math.floor(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo); for (let j = 1; j < n; j++) out.push([a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n, a[2] != null && b[2] != null ? a[2] + ((b[2] - a[2]) * j) / n : a[2]]); }
      out.push(pts[i]);
    }
    return out;
  }
  function apagarPontoEm(ev) {
    const raio = RAIO[S.estado().borracha] || RAIO.ponto, k = escala();
    for (const s of svgs()) {
      const b = s.getBoundingClientRect(), info = s._tinta;
      if (!info || ev.clientX < b.left - raio * k || ev.clientX > b.right + raio * k || ev.clientY < b.top - raio * k || ev.clientY > b.bottom + raio * k) continue;
      const fx = info.w / (b.width || 1), fy = info.h / (b.height || 1), lx = (ev.clientX - b.left) * fx, ly = (ev.clientY - b.top) * fy, r = raio * k * Math.max(fx, fy);
      let atual = mexidos.get(s);
      if (!atual) { atual = info.locais.map((t) => ({ ...t, pts: densificar(t.pts, Math.max(0.6, r / 2)) })); }
      const novos = [];
      let mudou = false;
      for (const t of atual) {
        let pedaco = [];
        for (const p of t.pts) { if (Math.hypot(p[0] - lx, p[1] - ly) <= r + t.larg / 2) { mudou = true; if (pedaco.length) novos.push({ ...t, pts: pedaco }); pedaco = []; } else pedaco.push(p); }
        if (pedaco.length) novos.push({ ...t, pts: pedaco });
      }
      if (!mudou && mexidos.has(s)) continue;
      mexidos.set(s, novos);
      if (mudou) redesenhar(s, novos);
    }
  }
  function redesenhar(s, locais) {
    const tmp = doc().createElement('div');
    tmp.innerHTML = svgTexto(locais, s._tinta.w, s._tinta.h);
    s.replaceChildren(...tmp.firstElementChild.childNodes);
  }
  function aplicarBorracha() {
    const lista = [];
    for (const [s, idx] of apagados) { const pos = posDe(s); if (pos != null) lista.push({ pos, k: Number(s.dataset.k) || 0, locais: s._tinta.locais.filter((_, i) => !idx.has(i)) }); }
    for (const [s, locais] of mexidos) { const pos = posDe(s); if (pos != null && locais !== s._tinta.locais) lista.push({ pos, k: Number(s.dataset.k) || 0, locais }); }
    apagados = new Map(); mexidos = new Map();
    return reescrever(lista);
  }

  /* ---------- laço ---------- */
  const dentro = (p, poli) => { let c = false; for (let i = 0, j = poli.length - 1; i < poli.length; j = i++) { const a = poli[i], b = poli[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  function limparSelecao() { if (selecao && selecao.caixa) selecao.caixa.remove(); selecao = null; }
  function escolherNoLaco(poli) {
    limparSelecao();
    const pr = papel().getBoundingClientRect(), k = escala(), itens = [];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const s of svgs()) {
      const b = s.getBoundingClientRect(), info = s._tinta;
      if (!info) continue;
      info.locais.forEach((t, i) => {
        const tela = t.pts.map(([x, y]) => [(b.left - pr.left + (x / info.w) * b.width) / k, (b.top - pr.top + (y / info.h) * b.height) / k]);
        if (tela.filter((p) => dentro(p, poli)).length >= 0.75 * tela.length) {
          itens.push({ s, i });
          for (const [x, y] of tela) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
        }
      });
    }
    if (!itens.length) return;
    const caixa = doc().createElement('div');
    caixa.className = 'dc-tinta-sel';
    caixa.style.cssText = `left:${x0 - 4}px;top:${y0 - 4}px;width:${x1 - x0 + 8}px;height:${y1 - y0 + 8}px`;
    papel().appendChild(caixa);
    selecao = { itens, caixa, x: x0 - 4, y: y0 - 4, poli };
  }
  function moverSelecao(dx, dy) {
    if (!selecao) return;
    selecao.caixa.style.transform = `translate(${dx}px,${dy}px)`;
    for (const { s, i } of selecao.itens) { const b = s.getBoundingClientRect(), info = s._tinta, p = s.querySelector(`path[data-i="${i}"]`); if (p) p.setAttribute('transform', `translate(${((dx * escala()) / b.width) * info.w} ${((dy * escala()) / b.height) * info.h})`); }
  }
  function aplicarSelecao(fazer) {
    if (!selecao) return Promise.resolve(false);
    const porSvg = new Map();
    for (const { s, i } of selecao.itens) { if (!porSvg.has(s)) porSvg.set(s, new Set()); porSvg.get(s).add(i); }
    const lista = [];
    for (const [s, idx] of porSvg) { const pos = posDe(s); if (pos != null) lista.push({ pos, k: Number(s.dataset.k) || 0, locais: fazer(s, idx) }); }
    limparSelecao();
    return reescrever(lista);
  }

  /* ---------- ponteiro ---------- */
  function baixo(ev) {
    if (ev.button > 0 || !naFolha(ev)) return;
    const f = S.estado().ferramenta;
    if (!f) return;
    ev.preventDefault(); ev.stopPropagation();
    if (!ed.podeEditar()) { ed.aviso('Este documento está só para leitura.'); return; }
    const p = ponto(ev);
    if (f.caneta != null) {
      const c = S.canetaAtual();
      if (!c) return;
      clearTimeout(esperando);
      traco = { caneta: { ...c }, pts: [p], el: null };
      desenharTraco(traco);
    } else if (f === 'borracha') { arrasto = { tipo: 'borracha' }; if (S.estado().borracha === 'traco') apagarTracoEm(ev); else apagarPontoEm(ev); } else if (f === 'laco') {
      if (selecao) {
        const b = selecao.caixa.getBoundingClientRect();
        if (ev.clientX >= b.left && ev.clientX <= b.right && ev.clientY >= b.top && ev.clientY <= b.bottom) { arrasto = { tipo: 'mover', ini: p }; return; }
        limparSelecao();
      }
      laco = { pts: [p], el: doc().createElementNS('http://www.w3.org/2000/svg', 'path') };
      laco.el.setAttribute('class', 'dc-tinta-laco');
      camada().appendChild(laco.el);
    }
  }
  function move(ev) {
    if (traco) {
      ev.preventDefault();
      const evs = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
      for (const e of evs.length ? evs : [ev]) { const p = ponto(e), u = traco.pts[traco.pts.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) >= 1) traco.pts.push(p); }
      desenharTraco(traco);
    } else if (arrasto && arrasto.tipo === 'borracha') { ev.preventDefault(); if (S.estado().borracha === 'traco') apagarTracoEm(ev); else apagarPontoEm(ev); } else if (arrasto && arrasto.tipo === 'mover') { const p = ponto(ev); moverSelecao(p[0] - arrasto.ini[0], p[1] - arrasto.ini[1]); } else if (laco) { ev.preventDefault(); laco.pts.push(ponto(ev)); laco.el.setAttribute('d', caminho(laco.pts) + 'Z'); }
  }
  function cima(ev) {
    if (traco) { ev.preventDefault(); terminarTraco(); return; }
    if (arrasto && arrasto.tipo === 'borracha') { arrasto = null; aplicarBorracha(); return; }
    if (arrasto && arrasto.tipo === 'mover') {
      const p = ponto(ev), dx = p[0] - arrasto.ini[0], dy = p[1] - arrasto.ini[1];
      arrasto = null;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) { moverSelecao(0, 0); return; }
      const k = escala(), poli = selecao.poli;
      aplicarSelecao((s, idx) => { const b = s.getBoundingClientRect(), info = s._tinta, mx = ((dx * k) / b.width) * info.w, my = ((dy * k) / b.height) * info.h; return info.locais.map((t, i) => (idx.has(i) ? { ...t, pts: t.pts.map(([x, y, tm]) => [x + mx, y + my, tm]) } : t)); }).then(() => escolherDeNovo(poli, dx, dy));
      return;
    }
    if (laco) { const l = laco; laco = null; l.el.remove(); if (l.pts.length > 2) escolherNoLaco(l.pts); }
  }
  function tecla(ev) {
    if (ev.key === 'Escape') {
      if (traco || laco) return;
      ev.preventDefault(); ev.stopPropagation();
      if (selecao) limparSelecao(); else api.ligar(null);
    } else if ((ev.key === 'Delete' || ev.key === 'Backspace') && selecao) {
      ev.preventDefault(); ev.stopPropagation();
      aplicarSelecao((s, idx) => s._tinta.locais.filter((_, i) => !idx.has(i)));
    }
  }
  function cursor() {
    const p = papel(), f = S.estado().ferramenta, c = S.canetaAtual();
    p.classList.toggle('dc-tinta-modo', !!f);
    p.dataset.ferramentaTinta = f ? (f.caneta != null ? 'caneta' : f) : '';
    if (c) {
      const d = Math.max(4, Math.min(24, c.mm * PX_MM)), r = d / 2 + 1, sz = Math.ceil(d + 4);
      const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${sz}' height='${sz}'><circle cx='${sz / 2}' cy='${sz / 2}' r='${(r - 1).toFixed(1)}' fill='${c.cor}' fill-opacity='${c.tipo === 'marca' ? 0.55 : 1}' stroke='white' stroke-width='1'/></svg>`;
      p.style.setProperty('--dc-cursor-tinta', `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${sz / 2} ${sz / 2}, crosshair`);
    }
  }
  function prender() {
    if (ligado) return;
    ligado = true;
    const p = papel(), d = doc();
    p.addEventListener('pointerdown', baixo, true);
    d.addEventListener('pointermove', move, true);
    d.addEventListener('pointerup', cima, true);
    d.addEventListener('pointercancel', cima, true);
    d.addEventListener('keydown', tecla, true);
  }
  function soltar() {
    if (!ligado) return;
    ligado = false;
    const p = papel(), d = doc();
    p.removeEventListener('pointerdown', baixo, true);
    d.removeEventListener('pointermove', move, true);
    d.removeEventListener('pointerup', cima, true);
    d.removeEventListener('pointercancel', cima, true);
    d.removeEventListener('keydown', tecla, true);
  }

  /* ---------- Repetição da Tinta ---------- */
  function repeticao() {
    const itens = svgs().flatMap((s) => [...s.querySelectorAll('path[data-i]')]).map((p) => ({ p, L: Math.max(1, p.getTotalLength ? p.getTotalLength() : 40) }));
    if (!itens.length) return null;
    const dur = itens.map((x) => Math.max(140, (x.L / 320) * 1000)), total = dur.reduce((a, b) => a + b, 0), ini = [];
    dur.reduce((a, b, i) => { ini[i] = a; return a + b; }, 0);
    let t = 0, tocando = false, raf = 0, ult = 0;
    const ouvintes = new Set();
    papel().classList.add('dc-tinta-repetindo');
    const pintar = () => {
      itens.forEach((x, i) => { const f = Math.max(0, Math.min(1, (t - ini[i]) / dur[i])); x.p.style.strokeDasharray = `${x.L} ${x.L}`; x.p.style.strokeDashoffset = String(x.L * (1 - f)); x.p.style.visibility = f > 0 ? 'visible' : 'hidden'; });
      for (const f of ouvintes) f();
    };
    const quadroTinta = (agora) => { t = Math.min(total, t + (agora - ult)); ult = agora; pintar(); if (t >= total) { tocando = false; for (const f of ouvintes) f(); return; } raf = requestAnimationFrame(quadroTinta); };
    const c = {
      tocar() { if (t >= total) t = 0; tocando = true; ult = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(quadroTinta); pintar(); },
      pausar() { tocando = false; cancelAnimationFrame(raf); pintar(); },
      ir(fr) { t = Math.max(0, Math.min(1, fr)) * total; pintar(); },
      voltar() { const i = ini.findIndex((v, k) => t < v + dur[k] + 1); c.ir(Math.max(0, (ini[Math.max(0, (i < 0 ? itens.length : i) - 1)] || 0)) / total); },
      avancar() { const i = ini.findIndex((v) => v > t + 1); c.ir(i < 0 ? 1 : ini[i] / total); },
      estado: () => ({ fr: total ? t / total : 0, tocando }),
      ouvir(f) { ouvintes.add(f); return () => ouvintes.delete(f); },
      fechar() { cancelAnimationFrame(raf); tocando = false; papel().classList.remove('dc-tinta-repetindo'); for (const x of itens) { x.p.style.strokeDasharray = ''; x.p.style.strokeDashoffset = ''; x.p.style.visibility = ''; } },
    };
    pintar();
    return c;
  }

  const api = {
    trocarEd(n) { ed = n; },
    /** f: null (Selecionar), { caneta: i }, 'borracha' ou 'laco' */
    ligar(f) {
      if (f && !ed.podeEditar()) { ed.aviso('Este documento está só para leitura.'); return false; }
      garantir();
      if (!f || f.caneta == null) gravarPendentes();
      if (f !== 'laco') limparSelecao();
      S.usar(f);
      if (f) prender(); else soltar();
      cursor();
      if (f) { if (ed.view.dom.blur) ed.view.dom.blur(); } else ed.view.focus(); /* Selecionar volta a escrever no texto, como no Word */
      return true;
    },
    gravarPendentes,
    tela() {
      if (!ed.podeEditar()) return false;
      garantir();
      const v = ed.view, w = Math.min(ed.largura ? ed.largura() : 432, 468), no = ed.esquema.nodes.ilhaInline.create({ bruto: TD.trechoTela({ id: proximoId(), w, h: Math.round(w / 2) }), nome: 'w:r', texto: '' });
      v.dispatch(v.state.tr.replaceSelectionWith(no, false).scrollIntoView());
      v.focus();
      return true;
    },
    repetir() {
      gravarPendentes(); limparSelecao();
      return fila.then(() => {
        const c = repeticao();
        if (!c) { ed.aviso('Não há tinta neste documento para repetir.'); return false; }
        if (ed.aoJanela) ed.aoJanela('repeticaoTinta', { controle: c });
        c.tocar();
        return true;
      });
    },
    ocultar(sim) { papel().classList.toggle('dc-tinta-oculta', !!sim); return true; },
    estado: () => ({ pendentes: pendentes.length, selecao: selecao ? selecao.itens.length : 0, ligado }),
  };
  return api;
}
