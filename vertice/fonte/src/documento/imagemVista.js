/* Vértice Docs · Documento (v0.6.131, 0.7.3a): a imagem no texto, selecionada com as alças, e o Formato da Imagem.
   Aqui fica o que o editor usa já ao abrir (desenhar, selecionar, arrastar as alças); ler a foto e montar o XML ficam em
   imagemDoc.js e imagemAjustes.js, que só carregam ao inserir ou formatar.
   v0.6.133 (0.7.3c): a flutuante também (arrastar para mudar de lugar), as alças dos lados, a alça de girar e o modo Cortar. */
import { NodeSelection } from 'prosemirror-state';
import { ehImagemEditavel, tamanhoEmu, comTamanhoEmu, altDe } from './desenhoDoc.js';
import { lerFigura, comRotacao, comCorte, comTamanhoPt, comPosicaoXY, comXfrm, cssDaFigura, xNaColuna, estiloDaFigura } from './figura.js';

const EMU_PT = 12700, EMU_CM = 360000, MIN_PT = 6, PX = 4 / 3;
const CANTOS = ['nw', 'ne', 'sw', 'se'], LADOS = ['n', 's', 'e', 'w'];

/** a imagem selecionada (NodeSelection numa ilha com a figura do Word), ou null */
export function imagemSelecionada(state) {
  const s = state.selection;
  return s instanceof NodeSelection && s.node.type.name === 'ilhaInline' && ehImagemEditavel(s.node.attrs.bruto) ? s : null;
}

/** a vista da imagem: a figura com 8 alças (os cantos guardam a proporção, como no Word) e a de girar.
    des: o <img> (alinhada com o texto) ou a âncora da flutuante; ed: { view, podeEditar, largura } */
export function vistaDaImagem(doc, node, getPos, des, ed) {
  let caixa, img, dom;
  if (des.tagName === 'IMG') {
    img = des; caixa = doc.createElement('span'); caixa.appendChild(img); dom = caixa;
  } else { dom = des; caixa = des.querySelector('.dc-flut'); img = caixa.querySelector('img'); caixa.classList.add('dc-flutuante'); }
  caixa.classList.add('dc-img-sel');
  dom.setAttribute('data-bruto', node.attrs.bruto); /* como as outras ilhas (toDOM): o XML do Word à vista para conferir */
  caixa.setAttribute('contenteditable', 'false');
  for (const a of [...CANTOS, ...LADOS]) { const h = doc.createElement('span'); h.className = 'dc-alca' + (LADOS.includes(a) ? ' lado' : ''); h.setAttribute('data-alca', a); h.setAttribute('aria-hidden', 'true'); caixa.appendChild(h); }
  const gir = doc.createElement('span'); gir.className = 'dc-girar'; gir.setAttribute('data-alca', 'girar'); gir.setAttribute('aria-hidden', 'true'); gir.title = 'Girar (Shift: de 15 em 15°)'; caixa.appendChild(gir);
  const fig = () => lerFigura(node.attrs.bruto);
  const escala = () => { const r = caixa.getBoundingClientRect(); return (r.width && caixa.offsetWidth ? r.width / caixa.offsetWidth : 1) * PX; }; /* px da tela por pt */
  const gravar = (bruto) => {
    const pos = getPos(), v = ed.view, n = v.state.doc.nodeAt(pos);
    if (!n) return;
    const tr = v.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto });
    v.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)));
  };
  let arrasto = null, corte = null;
  const tamanho = (ev) => {
    const a = arrasto, k = escala(), dx = (ev.clientX - a.x) / k * (a.lado.includes('w') ? -1 : 1), dy = (ev.clientY - a.y) / k * (a.lado.includes('n') ? -1 : 1);
    const lim = (v, max) => Math.min(max, Math.max(MIN_PT, v));
    if (a.lado.length === 1) return a.lado === 'e' || a.lado === 'w' ? { w: lim(a.wPt + dx, ed.largura()), h: a.hPt } : { w: a.wPt, h: lim(a.hPt + dy, 2000) };
    const kk = Math.abs(dx) / a.wPt >= Math.abs(dy) / a.hPt ? (a.wPt + dx) / a.wPt : (a.hPt + dy) / a.hPt;
    const kf = Math.min(ed.largura() / a.wPt, Math.max(MIN_PT / Math.min(a.wPt, a.hPt), kk));
    return { w: a.wPt * kf, h: a.hPt * kf };
  };
  const angulo = (ev) => { const r = caixa.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let g = Math.atan2(ev.clientX - cx, cy - ev.clientY) * 180 / Math.PI; g = (g + 360) % 360; return ev.shiftKey ? Math.round(g / 15) * 15 % 360 : Math.round(g); };
  caixa.addEventListener('pointerdown', (ev) => {
    if (!ed.podeEditar() || ev.button > 0) return;
    const h = ev.target.closest('[data-alca]'), sel = caixa.classList.contains('sel');
    if (corte) { if (h && h.hasAttribute('data-corte')) { iniciarCorte(ev, h.getAttribute('data-corte')); } return; }
    if (!h && !(sel && caixa.classList.contains('dc-flutuante'))) return;
    ev.preventDefault(); ev.stopPropagation();
    const f = fig();
    if (!h) arrasto = { tipo: 'mover', x: ev.clientX, y: ev.clientY, f };
    else if (h.getAttribute('data-alca') === 'girar') arrasto = { tipo: 'girar', f };
    else { const t = tamanhoEmu(node.attrs.bruto); arrasto = { tipo: 'tam', x: ev.clientX, y: ev.clientY, lado: h.getAttribute('data-alca'), wPt: t.cx / EMU_PT, hPt: t.cy / EMU_PT, f }; }
    try { (h || caixa).setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
  });
  caixa.addEventListener('pointermove', (ev) => {
    if (corte && corte.lado) return moverCorte(ev);
    if (!arrasto) return;
    const a = arrasto;
    if (a.tipo === 'mover') { const k = escala() / PX; caixa.style.translate = `${(ev.clientX - a.x) / k}px ${(ev.clientY - a.y) / k}px`; caixa.classList.add('movendo'); return; }
    if (a.tipo === 'girar') { img.style.transform = `rotate(${angulo(ev)}deg)${a.f.flipH || a.f.flipV ? ` scale(${a.f.flipH ? -1 : 1},${a.f.flipV ? -1 : 1})` : ''}`; return; }
    const t = tamanho(ev); img.style.width = t.w + 'pt'; img.style.height = t.h + 'pt'; caixa.style.width = t.w + 'pt'; caixa.style.height = t.h + 'pt';
  });
  const soltar = (ev) => {
    if (corte && corte.lado) { corte.lado = null; return; }
    if (!arrasto) return;
    const a = arrasto;
    arrasto = null;
    if (a.tipo === 'mover') {
      const k = escala(), dx = (ev.clientX - a.x) / k, dy = (ev.clientY - a.y) / k;
      caixa.style.translate = ''; caixa.classList.remove('movendo');
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      gravar(comPosicaoXY(node.attrs.bruto, Number(caixa.dataset.x) + dx, Number(caixa.dataset.yf) + dy, caixa.dataset.vf === 'folha'));
      return;
    }
    if (a.tipo === 'girar') { const g = angulo(ev); if (g !== Math.round(a.f.rot)) gravar(comRotacao(node.attrs.bruto, g)); else img.style.transform = ''; return; }
    const t = tamanho(ev);
    if (Math.abs(t.w - a.wPt) < 0.05 && Math.abs(t.h - a.hPt) < 0.05) return;
    gravar(comTamanhoPt(node.attrs.bruto, t.w, t.h));
  };
  caixa.addEventListener('pointerup', soltar);
  caixa.addEventListener('pointercancel', () => { arrasto = null; caixa.style.translate = ''; img.style.width = ''; img.style.height = ''; img.style.transform = ''; if (corte) corte.lado = null; });

  /* ---- Cortar: a figura inteira clarinha atrás, a parte que fica por cima e as 8 alças pretas; Enter, Esc ou Cortar de novo termina ---- */
  function abrirCorte() {
    const f = fig(), c = f.corte, FW = f.w / Math.max(0.01, 1 - c.l - c.r), FH = f.h / Math.max(0.01, 1 - c.t - c.b);
    corte = { f, l: c.l, t: c.t, r: c.r, b: c.b, FW, FH, lado: null, cssImg: img.style.cssText, cssCaixa: caixa.style.cssText };
    corte.tecla = (ev) => { if (ev.key === 'Enter' || ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fecharCorte(true); } };
    doc.addEventListener('keydown', corte.tecla, true);
    caixa.classList.add('cortando');
    const fant = doc.createElement('img'); fant.className = 'dc-corte-fundo'; fant.src = img.src; fant.alt = ''; fant.draggable = false;
    caixa.insertBefore(fant, img);
    for (const a of [...CANTOS, ...LADOS]) { const h = doc.createElement('span'); h.className = 'dc-corte-alca ' + (LADOS.includes(a) ? 'lado' : 'canto'); h.setAttribute('data-alca', 'corte'); h.setAttribute('data-corte', a); caixa.appendChild(h); }
    desenharCorte();
  }
  function desenharCorte() {
    const k = corte, w = k.FW * (1 - k.l - k.r), h = k.FH * (1 - k.t - k.b);
    const fant = caixa.querySelector('.dc-corte-fundo');
    fant.style.cssText = `position:absolute;left:${-k.l * k.FW}pt;top:${-k.t * k.FH}pt;width:${k.FW}pt;height:${k.FH}pt;opacity:.38;pointer-events:none;max-width:none`;
    img.style.cssText = `display:block;position:relative;${cssDaFigura({ ...k.f, corte: { l: k.l, t: k.t, r: k.r, b: k.b }, rot: 0, flipH: false, flipV: false }, w, h)}`;
    caixa.style.width = w + 'pt'; caixa.style.height = h + 'pt';
  }
  function iniciarCorte(ev, lado) { ev.preventDefault(); ev.stopPropagation(); corte.lado = lado; corte.x = ev.clientX; corte.y = ev.clientY; corte.ini = { l: corte.l, t: corte.t, r: corte.r, b: corte.b }; try { ev.target.setPointerCapture(ev.pointerId); } catch { /* */ } }
  function moverCorte(ev) {
    const k = corte, e = escala(), dx = (ev.clientX - k.x) / e / k.FW, dy = (ev.clientY - k.y) / e / k.FH, i = k.ini, MIN = 0.02;
    if (k.lado.includes('w')) k.l = Math.min(1 - i.r - MIN, Math.max(0, i.l + dx));
    if (k.lado.includes('e')) k.r = Math.min(1 - i.l - MIN, Math.max(0, i.r - dx));
    if (k.lado.includes('n')) k.t = Math.min(1 - i.b - MIN, Math.max(0, i.t + dy));
    if (k.lado.includes('s')) k.b = Math.min(1 - i.t - MIN, Math.max(0, i.b - dy));
    desenharCorte();
  }
  function fecharCorte(salvar = true) {
    if (!corte) return;
    const k = corte;
    corte = null;
    doc.removeEventListener('keydown', k.tecla, true);
    caixa.classList.remove('cortando');
    caixa.querySelectorAll('.dc-corte-fundo, .dc-corte-alca').forEach((x) => x.remove());
    const c0 = k.f.corte;
    if (!salvar || ['l', 't', 'r', 'b'].every((x) => Math.abs(k[x] - c0[x]) < 1e-4)) { img.style.cssText = k.cssImg; caixa.style.cssText = k.cssCaixa; return; }
    let b = comCorte(node.attrs.bruto, { l: k.l, t: k.t, r: k.r, b: k.b });
    b = comTamanhoPt(b, k.FW * (1 - k.l - k.r), k.FH * (1 - k.t - k.b));
    if (k.f.flut) b = comPosicaoXY(b, Number(caixa.dataset.x) + (k.l - c0.l) * k.FW, Number(caixa.dataset.yf) + (k.t - c0.t) * k.FH, caixa.dataset.vf === 'folha');
    gravar(b);
  }
  dom._cortar = (ligar) => { if (ligar === false || corte) fecharCorte(ligar !== false); else abrirCorte(); return !!corte; };
  dom._cortando = () => !!corte;
  return {
    dom,
    selectNode: () => { if (ed.podeEditar()) caixa.classList.add('sel'); },
    deselectNode: () => { if (corte) fecharCorte(true); caixa.classList.remove('sel'); },
    stopEvent: (ev) => !!(ev.target && ev.target.closest && (ev.target.closest('[data-alca]') || (corte && ev.target.closest('.dc-img-sel')) || (/^(pointer|mouse)/.test(ev.type) && caixa.classList.contains('sel') && caixa.classList.contains('dc-flutuante') && ev.target.closest('.dc-img-sel')))),
    ignoreMutation: () => true,
  };
}

/** v0.6.133: a imagem Atrás do Texto fica por baixo das linhas: o clique onde não há letra em cima dela a escolhe, como no Word */
export function cliqueAtras(view, ev) {
  if (!view.editable || ev.button > 0 || !ev.target || !ev.target.closest || ev.target.closest('.dc-img-sel')) return false;
  const doc = view.dom.ownerDocument, x = ev.clientX, y = ev.clientY;
  const caixa = [...view.dom.querySelectorAll('.dc-flut[data-quebra="atras"]')].reverse().find((c) => { const r = c.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; });
  if (!caixa) return false;
  const pc = doc.caretPositionFromPoint ? doc.caretPositionFromPoint(x, y) : null, no = pc ? pc.offsetNode : null;
  if (no && no.nodeType === 3 && no.data.length) {
    const rg = doc.createRange(), i = Math.min(pc.offset, no.data.length - 1);
    for (const k of [i, Math.max(0, i - 1)]) { rg.setStart(no, k); rg.setEnd(no, k + 1); const q = rg.getBoundingClientRect(); if (q.width && x >= q.left - 1 && x <= q.right + 1 && y >= q.top && y <= q.bottom) return false; }
  }
  const pos = view.posAtDOM(caixa.closest('[data-bruto]') || caixa, 0);
  const n = view.state.doc.nodeAt(pos);
  if (!n || n.type.name !== 'ilhaInline') return false;
  ev.preventDefault();
  view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, pos)));
  view.focus();
  return true;
}

/** Formato da Imagem: tamanho (cm), o natural (Redefinir), Alterar Imagem e Texto Alternativo; v0.6.133: quebra, posição, ordem,
    girar, cortar, cores, transparência, borda, estilos, Layout e Compactar.
    ed: { view, esquema, partes(), porPartes(p), largura(), podeEditar(), aviso(msg), editandoCabecalho(), imagem() } */
export function criarImagens(ed) {
  let IM = null, AJ = null;
  const carregar = () => (IM ? Promise.resolve(IM) : import('./imagemDoc.js').then((m) => (IM = m)));
  const ajustes = () => (AJ ? Promise.resolve(AJ) : import('./imagemAjustes.js').then((m) => (AJ = m)));
  const sel = () => imagemSelecionada(ed.view.state);
  const trocar = (pos, attrs) => { const v = ed.view, tr = v.state.tr.setNodeMarkup(pos, null, attrs); v.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos))); v.focus(); };
  const proximoId = () => {
    let m = 0;
    ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) m = Math.max(m, +x[1]); });
    return m + 1;
  };
  const brutos = () => { const l = []; ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto && /<wp:anchor\b/.test(n.attrs.bruto)) l.push(n.attrs.bruto); }); return l; };
  /** muda o XML da imagem escolhida (f: bruto => bruto novo, pode ser assíncrona com o módulo de ajustes) */
  const mudar = async (f) => {
    const s = sel();
    if (!s || !ed.podeEditar()) return false;
    const pos = s.from, A = await ajustes(), n = ed.view.state.doc.nodeAt(pos);
    if (!n || !ehImagemEditavel(n.attrs.bruto)) return false;
    const novo = f(n.attrs.bruto, A);
    if (novo && novo !== n.attrs.bruto) trocar(pos, { ...n.attrs, bruto: novo });
    return true;
  };
  const ler = async (file) => { const m = await carregar(); try { return { m, li: await m.lerImagemDoc(file) }; } catch (e) { ed.aviso(e.message); return null; } };
  /** onde a imagem está agora: x (pt, da margem esquerda) e y (pt, do alto do parágrafo), pela tela */
  const lugarNaTela = (pos) => {
    const v = ed.view, dom = v.nodeDOM(pos), alvo = dom && (dom.querySelector ? dom.querySelector('img') || dom : dom), p = dom && dom.closest && dom.closest('.dc-p, p');
    if (!alvo || !p) return { x: 0, y: 0 };
    const ri = alvo.getBoundingClientRect(), rp = p.getBoundingClientRect(), k = (v.dom.offsetWidth ? v.dom.getBoundingClientRect().width / v.dom.offsetWidth : 1) * PX;
    return { x: Math.max(0, (ri.left - rp.left) / k), y: Math.max(0, (ri.top - rp.top) / k) };
  };
  /** troca a quebra; de alinhada para flutuante, a imagem fica onde estava e a âncora vai para o começo do parágrafo, como no Word */
  async function quebra(q) {
    const s = sel();
    if (!s || !ed.podeEditar()) return false;
    const A = await ajustes(), v = ed.view, pos = s.from, n = v.state.doc.nodeAt(pos), f = lerFigura(n.attrs.bruto);
    if (!f || f.quebra === q) return true;
    if (f.flut || q === 'inline') return mudar((b) => A.comQuebra(b, q));
    const lugar = lugarNaTela(pos), novo = A.paraFlutuante(n.attrs.bruto, q, { ...lugar, z: A.maiorZ(brutos()) + 1024 });
    const $p = v.state.doc.resolve(pos), ini = $p.start();
    let tr = v.state.tr.delete(pos, pos + n.nodeSize);
    tr = tr.insert(ini, n.type.create({ ...n.attrs, bruto: novo }));
    v.dispatch(tr.setSelection(NodeSelection.create(tr.doc, ini))); v.focus();
    return true;
  }
  const api = {
    selecionada: () => !!sel(),
    async inserir(file) {
      if (!ed.podeEditar()) return false;
      if (ed.editandoCabecalho()) { ed.aviso('Feche o cabeçalho para pôr a imagem no texto (imagem no cabeçalho chega depois).'); return false; }
      const r0 = await ler(file);
      if (!r0) return false;
      return colocar(r0.m, r0.li.b64, r0.li.ext, r0.m.ajustar(r0.li.w, r0.li.h, ed.largura()), r0.li.nome, '');
    },
    /** v0.6.132 (0.7.3b): Linha de Assinatura: { signatario, cargo, email } vira a imagem com o X, a linha, o nome e o cargo */
    async assinatura(v) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } }
      if (!d || !String(d.signatario || '').trim() || !ed.podeEditar()) return false;
      if (ed.editandoCabecalho()) { ed.aviso('Feche o cabeçalho para pôr a linha de assinatura no texto.'); return false; }
      const m = await carregar(), a = m.desenharAssinatura(d);
      return colocar(m, a.b64, 'png', { cx: Math.round(a.wPt * m.EMU_PT), cy: Math.round(a.hPt * m.EMU_PT) }, 'Linha de assinatura', ['Linha de assinatura: ' + d.signatario, d.cargo, d.email].filter(Boolean).join(', '));
    },
  };
  /** a imagem nova no lugar da seleção, já selecionada */
  function colocar(m, b64, ext, tam, nome, descr) {
    const r = m.comMidiaDoc(ed.partes(), b64, ext);
    ed.porPartes(r.partes);
    const no = ed.esquema.nodes.ilhaInline.create({ bruto: m.trechoImagem({ rId: r.rId, ...tam, id: proximoId(), nome, descr }), nome: 'w:r', texto: '' });
    const v = ed.view;
    let tr = v.state.tr.replaceSelectionWith(no, false);
    const pos = tr.selection.from - no.nodeSize;
    if (tr.doc.nodeAt(pos) && tr.doc.nodeAt(pos).type.name === 'ilhaInline') tr = tr.setSelection(NodeSelection.create(tr.doc, pos));
    v.dispatch(tr.scrollIntoView()); v.focus();
    return true;
  }
  return {
    ...api,
    /** cm de altura ou de largura; a outra acompanha (proporção travada, como no Word) */
    tamanho(eixo, cm) {
      const s = sel(), n = Number(String(cm).replace(',', '.'));
      if (!s || !(n > 0)) return false;
      const t = tamanhoEmu(s.node.attrs.bruto), alvo = n * EMU_CM, k = eixo === 'altura' ? alvo / t.cy : alvo / t.cx;
      const kMax = (ed.largura() * EMU_PT) / t.cx, f = Math.max((MIN_PT * EMU_PT) / Math.min(t.cx, t.cy), Math.min(k, kMax * 22)); /* até 22 vezes a largura do texto: a do Word é 55,87 cm */
      trocar(s.from, { ...s.node.attrs, bruto: comTamanhoEmu(s.node.attrs.bruto, t.cx * f, t.cy * f) });
      return true;
    },
    valor(eixo) { const s = sel(); if (!s) return ''; const t = tamanhoEmu(s.node.attrs.bruto); return Math.round(((eixo === 'altura' ? t.cy : t.cx) / EMU_CM) * 100) / 100; },
    /** Alterar Imagem: a figura nova com a mesma largura (a altura segue a figura nova) */
    async alterar(file) {
      const s = sel();
      if (!s || !ed.podeEditar()) return false;
      const pos = s.from, r0 = await ler(file);
      if (!r0) return false;
      const { m, li } = r0, r = m.comMidiaDoc(ed.partes(), li.b64, li.ext);
      ed.porPartes(r.partes);
      const n = ed.view.state.doc.nodeAt(pos);
      if (!n || !ehImagemEditavel(n.attrs.bruto)) return false;
      const t = tamanhoEmu(n.attrs.bruto);
      trocar(pos, { ...n.attrs, bruto: comTamanhoEmu(m.comEmbed(comCorte(n.attrs.bruto, {}), r.rId), t.cx, (t.cx * li.h) / li.w) }); /* v0.6.133: a figura nova vem sem o corte da antiga */
      return true;
    },
    /** Redefinir Imagem e Tamanho: o tamanho natural da figura, cabendo na largura do texto; tira corte, cores, borda, estilo e giro */
    async redefinir() {
      const s = sel();
      if (!s) return false;
      const pos = s.from, url = ed.imagem()(s.node.attrs.bruto), m = await carregar(), A = await ajustes();
      if (!url) return false;
      const im = new Image();
      await new Promise((ok) => { im.onload = ok; im.onerror = ok; im.src = url; });
      const n = ed.view.state.doc.nodeAt(pos);
      if (!im.naturalWidth || !n) return false;
      const { cx, cy } = m.ajustar(im.naturalWidth, im.naturalHeight, ed.largura());
      let b = comCorte(n.attrs.bruto, {});
      b = A.comEstilo(A.comTransparencia(A.comRecolorir(A.comCorrecao(b, 0, 0), 'nenhum'), 0), 'nenhum');
      b = comXfrm(b, { rot: null, flipH: null, flipV: null });
      trocar(pos, { ...n.attrs, bruto: comTamanhoEmu(b, cx, cy) });
      return true;
    },
    /** Texto Alternativo: { descr, decorativa } */
    async dadosAlt() { const s = sel(); if (!s) return null; const m = await carregar(); return { descr: altDe(s.node.attrs.bruto), decorativa: m.ehDecorativa(s.node.attrs.bruto) }; },
    async textoAlt(v) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } }
      const s = sel();
      if (!s || !d) return false;
      const pos = s.from, m = await carregar(), n = ed.view.state.doc.nodeAt(pos);
      trocar(pos, { ...n.attrs, bruto: m.comAlt(n.attrs.bruto, String(d.descr || '').slice(0, 1000), !!d.decorativa) });
      return true;
    },
    /* ---- v0.6.133 (0.7.3c) ---- */
    figura: () => { const s = sel(); if (!s) return null; const f = lerFigura(s.node.attrs.bruto); return f && { ...f, src: ed.imagem()(s.node.attrs.bruto) || '', estilo: estiloDaFigura(f) }; },
    src: () => { const s = sel(); return s ? ed.imagem()(s.node.attrs.bruto) || '' : ''; },
    quebra,
    async posicao(lugar) {
      if (lugar === 'inline') return quebra('inline');
      const s = sel();
      if (!s) return false;
      if (!lerFigura(s.node.attrs.bruto).flut) await quebra('quadrado');
      return mudar((b, A) => A.comPosicaoGaleria(b, lugar));
    },
    ordem: (acao) => mudar((b, A) => {
      const f = lerFigura(b);
      if (acao === 'frenteTexto' || acao === 'trasTexto') return f.flut ? A.comQuebra(b, acao === 'frenteTexto' ? 'frente' : 'atras') : A.paraFlutuante(b, acao === 'frenteTexto' ? 'frente' : 'atras');
      if (!f.flut) return b; /* alinhada com o texto não tem ordem (o Word deixa os botões apagados) */
      return A.comZ(b, A.novoZ(f.z, brutos().map((x) => lerFigura(x)?.z || 0).concat(f.z), acao));
    }),
    girar: (acao) => mudar((b) => {
      const f = lerFigura(b);
      if (acao === 'direita' || acao === 'esquerda') return comRotacao(b, f.rot + (acao === 'direita' ? 90 : -90));
      if (acao === 'horizontal') return comXfrm(b, { flipH: !f.flipH });
      if (acao === 'vertical') return comXfrm(b, { flipV: !f.flipV });
      const g = Number(String(acao).replace(',', '.'));
      return Number.isFinite(g) ? comRotacao(b, g) : b;
    }),
    correcao: (bc) => mudar((b, A) => { const [br, ct] = String(bc).split(':').map(Number); return A.comCorrecao(b, (br || 0) / 100, (ct || 0) / 100); }),
    recolorir: (k) => mudar((b, A) => A.comRecolorir(b, k)),
    transparencia: (t) => mudar((b, A) => A.comTransparencia(b, Math.min(1, Math.max(0, Number(t) / 100)))),
    borda: (d) => mudar((b, A) => { if (/^[0-9A-Fa-f]{6}$/.test(String(d))) return A.comBorda(b, { cor: String(d) }); const [k, v] = String(d).split(':'); if (k === 'nenhuma') return A.comBorda(b, null); if (k === 'cor') return A.comBorda(b, { cor: v }); if (k === 'peso') return A.comBorda(b, { w: Number(v) }); if (k === 'traco') return A.comBorda(b, { traco: v }); return b; }),
    estilo: (k) => mudar((b, A) => A.comEstilo(b, k)),
    async estiloAtual() { const s = sel(); if (!s) return ''; const A = await ajustes(); return A.estiloAtual(s.node.attrs.bruto); },
    /** Cortar: liga e desliga o modo de corte na própria folha */
    cortar(ligar) {
      const s = sel();
      if (!s || !ed.podeEditar()) return false;
      const dom = ed.view.nodeDOM(s.from);
      return dom && dom._cortar ? (dom._cortar(ligar), true) : false;
    },
    cortando() { const s = sel(); const dom = s && ed.view.nodeDOM(s.from); return !!(dom && dom._cortando && dom._cortando()); },
    /** Mais Opções de Layout: os dados para a janela e o OK dela */
    dadosLayout() {
      const s = sel();
      if (!s) return null;
      const f = lerFigura(s.node.attrs.bruto);
      return { quebra: f.quebra, H: f.H || { de: 'column', off: 0, alin: null }, V: f.V || { de: 'paragraph', off: 0, alin: null }, dist: f.dist || { t: 0, b: 0, l: 9, r: 9 }, w: f.w, h: f.h, rot: f.rot, x: f.flut ? xNaColuna(f) : 0 };
    },
    async layout(v) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } }
      if (!d || !sel()) return false;
      if (d.quebra) await quebra(d.quebra);
      return mudar((b, A) => {
        let s = b;
        if (d.w > 0 && d.h > 0) s = comTamanhoPt(s, d.w, d.h);
        if (d.rot != null) s = comRotacao(s, d.rot);
        if (/<wp:anchor\b/.test(s)) {
          if (d.H && d.V) s = A.comPosicao(s, { h: d.H, v: d.V });
          if (d.dist) s = A.comDistancias(s, d.dist);
        }
        return s;
      });
    },
    /** Compactar Imagens: { ppp, todas, cortadas } (a conta fica em imagemDoc.js) */
    async compactar(v, simular = false) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return null; } }
      const m = await carregar(), s = sel(), alvo = [], todos = [];
      ed.view.state.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline' && ehImagemEditavel(n.attrs.bruto)) { todos.push(n.attrs.bruto); if (d.todas || (s && pos === s.from)) alvo.push({ pos, n }); } });
      const r = await m.compactarImagens(ed.partes(), alvo.map((x) => x.n.attrs.bruto), d, ed.imagem(), todos);
      if (simular || !ed.podeEditar()) return r;
      if (r.partes !== ed.partes()) ed.porPartes(r.partes);
      let tr = ed.view.state.tr;
      alvo.forEach((x, i) => { if (r.brutos[i] !== x.n.attrs.bruto) tr = tr.setNodeMarkup(x.pos, null, { ...x.n.attrs, bruto: r.brutos[i] }); });
      if (tr.docChanged) { if (s) tr = tr.setSelection(NodeSelection.create(tr.doc, s.from)); ed.view.dispatch(tr); }
      return r;
    },
  };
}
