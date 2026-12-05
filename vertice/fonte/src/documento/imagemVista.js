/* Vértice Docs · Documento (v0.6.131, 0.7.3a): a imagem no texto, selecionada com as alças, e o Formato da Imagem.
   Aqui fica o que o editor usa já ao abrir (desenhar, selecionar, arrastar as alças); ler a foto e montar o XML ficam em
   imagemDoc.js e imagemAjustes.js, que só carregam ao inserir ou formatar.
   v0.6.133 (0.7.3c): a flutuante também (arrastar para mudar de lugar), as alças dos lados, a alça de girar e o modo Cortar. */
import { NodeSelection } from 'prosemirror-state';
import { ehImagemEditavel, tamanhoEmu } from './desenhoDoc.js';
import { lerFigura, comRotacao, comCorte, comTamanhoPt, comPosicaoXY, cssDaFigura, estiloDaFigura } from './figura.js';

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
  if (!des.classList.contains('dc-ancora')) {
    img = des; caixa = doc.createElement('span'); caixa.appendChild(img); dom = caixa;
  } else { dom = des; caixa = des.querySelector('.dc-flut'); img = caixa.querySelector('.dc-img'); caixa.classList.add('dc-flutuante'); }
  const forma = img.classList.contains('dc-forma'); /* v0.6.134: a forma (sem corte; os cantos não travam a proporção) */
  if (forma) { caixa.classList.add('dc-sel-forma'); caixa.addEventListener('dblclick', (ev) => { if (!ed.podeEditar() || !ed.editarTexto) return; ev.preventDefault(); ev.stopPropagation(); ed.editarTexto(getPos()); }); } /* duplo clique escreve dentro, como no Word */
  if (img.classList.contains('dc-grafico')) caixa.classList.add('dc-sel-grafico'); /* v0.6.136: o gráfico não gira, como no Word */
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
  const tamanho = (ev, a = arrasto) => {
    const k = escala(), dx = (ev.clientX - a.x) / k * (a.lado.includes('w') ? -1 : 1), dy = (ev.clientY - a.y) / k * (a.lado.includes('n') ? -1 : 1);
    const lim = (v, max) => Math.min(max, Math.max(MIN_PT, v));
    if (a.lado.length === 1) return a.lado === 'e' || a.lado === 'w' ? { w: lim(a.wPt + dx, ed.largura()), h: a.hPt } : { w: a.wPt, h: lim(a.hPt + dy, 2000) };
    if (forma && !ev.shiftKey) return { w: lim(a.wPt + dx, ed.largura() * 3), h: lim(a.hPt + dy, 2000) }; /* forma: canto livre (Shift trava), como no Word */
    const kk = Math.abs(dx) / a.wPt >= Math.abs(dy) / a.hPt ? (a.wPt + dx) / a.wPt : (a.hPt + dy) / a.hPt;
    const kf = Math.min(ed.largura() / a.wPt, Math.max(MIN_PT / Math.min(a.wPt, a.hPt), kk));
    return { w: a.wPt * kf, h: a.hPt * kf };
  };
  const angulo = (ev) => { const r = caixa.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let g = Math.atan2(ev.clientX - cx, cy - ev.clientY) * 180 / Math.PI; g = (g + 360) % 360; return ev.shiftKey ? Math.round(g / 15) * 15 % 360 : Math.round(g); };
  caixa.addEventListener('pointerdown', (ev) => {
    if (!ed.podeEditar() || ev.button > 0) return;
    if ((ev.ctrlKey || ev.shiftKey) && ed.alternar && !ev.target.closest('[data-alca]')) { ev.preventDefault(); ev.stopPropagation(); ed.alternar(getPos()); return; } /* v0.6.135: escolher vários */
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
    if (a.tipo === 'girar') { if (caixa.classList.contains('dc-flutuante')) caixa.style.transform = `rotate(${angulo(ev)}deg)`; else img.style.transform = `rotate(${angulo(ev)}deg)${a.f.flipH || a.f.flipV ? ` scale(${a.f.flipH ? -1 : 1},${a.f.flipV ? -1 : 1})` : ''}`; return; }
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
    if (a.tipo === 'girar') { const g = angulo(ev); if (g !== Math.round(a.f.rot)) gravar(comRotacao(node.attrs.bruto, g)); else { img.style.transform = ''; caixa.style.transform = a.f.rot && caixa.classList.contains('dc-flutuante') ? `rotate(${a.f.rot}deg)` : ''; } return; }
    const t = tamanho(ev, a);
    if (Math.abs(t.w - a.wPt) < 0.05 && Math.abs(t.h - a.hPt) < 0.05) return;
    gravar(comTamanhoPt(node.attrs.bruto, t.w, t.h));
  };
  caixa.addEventListener('pointerup', soltar);
  caixa.addEventListener('pointercancel', () => { arrasto = null; caixa.style.translate = ''; img.style.width = ''; img.style.height = ''; img.style.transform = ''; if (corte) corte.lado = null; });

  /* ---- Cortar: a figura inteira clarinha atrás, a parte que fica por cima e as 8 alças pretas; Enter, Esc ou Cortar de novo termina ---- */
  function abrirCorte() {
    if (forma) return;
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
    stopEvent: (ev) => !!(ev.target && ev.target.closest && ((/^(pointer|mouse)/.test(ev.type) && (ev.ctrlKey || ev.shiftKey)) || (forma && ev.type === 'dblclick') || ev.target.closest('[data-alca]') || (corte && ev.target.closest('.dc-img-sel')) || (/^(pointer|mouse)/.test(ev.type) && caixa.classList.contains('sel') && caixa.classList.contains('dc-flutuante') && ev.target.closest('.dc-img-sel')))),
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

/** Formato da Imagem: o que a faixa pergunta na hora (escolhida, tamanho, figura) fica aqui; os comandos (inserir, quebra, posição,
    cores, estilos, cortar...) ficam em imagemFormato.js, que carrega só no 1º uso (v0.6.133: a parte do Documento não cresce à toa).
    ed: { view, esquema, partes(), porPartes(p), largura(), podeEditar(), aviso(msg), editandoCabecalho(), imagem() } */
const ASSINCRONOS = ['inserir', 'assinatura', 'tamanho', 'alterar', 'redefinir', 'dadosAlt', 'textoAlt', 'quebra', 'posicao', 'ordem', 'girar', 'correcao', 'recolorir', 'transparencia', 'borda', 'estilo', 'dadosLayout', 'layout', 'compactar'];
export function criarImagens(ed) {
  let F = null;
  const carregar = () => (F ? Promise.resolve(F) : import('./imagemFormato.js').then((m) => (F = m.criarFormato({ ...ed, NodeSelection, sel }))));
  const sel = () => imagemSelecionada(ed.view.state);
  const api = {
    selecionada: () => !!sel(),
    valor(eixo) { const s = sel(); if (!s) return ''; const t = tamanhoEmu(s.node.attrs.bruto); return Math.round(((eixo === 'altura' ? t.cy : t.cx) / EMU_CM) * 100) / 100; },
    figura: () => { const s = sel(); if (!s) return null; const f = lerFigura(s.node.attrs.bruto); return f && { ...f, src: ed.imagem()(s.node.attrs.bruto) || '', estilo: estiloDaFigura(f) }; },
    src: () => { const s = sel(); return s ? ed.imagem()(s.node.attrs.bruto) || '' : ''; },
    /** Cortar: liga e desliga o modo de corte na própria folha */
    cortar(ligar) { const s = sel(); if (!s || !ed.podeEditar()) return false; const dom = ed.view.nodeDOM(s.from); return dom && dom._cortar ? (dom._cortar(ligar), true) : false; },
    cortando() { const s = sel(); const dom = s && ed.view.nodeDOM(s.from); return !!(dom && dom._cortando && dom._cortando()); },
  };
  for (const n of ASSINCRONOS) api[n] = (...a) => carregar().then((f) => f[n](...a));
  return api;
}
