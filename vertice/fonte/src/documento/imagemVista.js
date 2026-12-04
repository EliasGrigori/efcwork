/* Vértice Docs · Documento (v0.6.131, 0.7.3a): a imagem no texto, selecionada com as alças, e o Formato da Imagem.
   Aqui fica o que o editor usa já ao abrir (desenhar, selecionar, arrastar as alças); ler a foto e montar o XML ficam em
   imagemDoc.js, que só carrega ao inserir ou formatar. */
import { NodeSelection } from 'prosemirror-state';
import { ehImagemEditavel, tamanhoEmu, comTamanhoEmu, altDe } from './desenhoDoc.js';

const EMU_PT = 12700, EMU_CM = 360000, MIN_PT = 6;

/** a imagem selecionada (NodeSelection numa ilha com wp:inline + pic:pic), ou null */
export function imagemSelecionada(state) {
  const s = state.selection;
  return s instanceof NodeSelection && s.node.type.name === 'ilhaInline' && ehImagemEditavel(s.node.attrs.bruto) ? s : null;
}

/** a vista da imagem: a figura dentro de uma caixa com 4 alças (os cantos guardam a proporção, como no Word).
    img: o <img> já desenhado; ed: { view, podeEditar, largura } */
export function vistaDaImagem(doc, node, getPos, img, ed) {
  const caixa = doc.createElement('span');
  caixa.className = 'dc-img-sel';
  caixa.setAttribute('contenteditable', 'false');
  caixa.appendChild(img);
  for (const a of ['nw', 'ne', 'sw', 'se']) { const h = doc.createElement('span'); h.className = 'dc-alca'; h.setAttribute('data-alca', a); h.setAttribute('aria-hidden', 'true'); caixa.appendChild(h); }
  let arrasto = null;
  const novo = (ev) => {
    const a = arrasto, dx = (ev.clientX - a.x) * (a.lado.includes('w') ? -1 : 1), dy = (ev.clientY - a.y) * (a.lado.includes('n') ? -1 : 1);
    const k = Math.abs(dx) / a.w >= Math.abs(dy) / a.h ? (a.w + dx) / a.w : (a.h + dy) / a.h;
    const kMax = ed.largura() / a.wPt, kMin = MIN_PT / Math.min(a.wPt, a.hPt);
    return Math.min(kMax, Math.max(kMin, k));
  };
  caixa.addEventListener('pointerdown', (ev) => {
    const h = ev.target.closest('.dc-alca');
    if (!h || !ed.podeEditar()) return;
    ev.preventDefault(); ev.stopPropagation();
    const t = tamanhoEmu(node.attrs.bruto), r = img.getBoundingClientRect();
    arrasto = { x: ev.clientX, y: ev.clientY, w: r.width || 1, h: r.height || 1, lado: h.getAttribute('data-alca'), wPt: t.cx / EMU_PT, hPt: t.cy / EMU_PT };
    try { h.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
  });
  caixa.addEventListener('pointermove', (ev) => {
    if (!arrasto) return;
    const k = novo(ev);
    img.style.width = arrasto.wPt * k + 'pt'; img.style.height = arrasto.hPt * k + 'pt';
  });
  const soltar = (ev) => {
    if (!arrasto) return;
    const k = novo(ev), a = arrasto;
    arrasto = null;
    if (Math.abs(k - 1) < 0.005) return;
    const pos = getPos(), v = ed.view, n = v.state.doc.nodeAt(pos);
    if (!n) return;
    const tr = v.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: comTamanhoEmu(n.attrs.bruto, a.wPt * k * EMU_PT, a.hPt * k * EMU_PT) });
    v.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)));
  };
  caixa.addEventListener('pointerup', soltar);
  caixa.addEventListener('pointercancel', () => { arrasto = null; img.style.width = ''; img.style.height = ''; });
  return {
    dom: caixa,
    selectNode: () => { if (ed.podeEditar()) caixa.classList.add('sel'); },
    deselectNode: () => caixa.classList.remove('sel'),
    stopEvent: (ev) => !!(ev.target && ev.target.closest && ev.target.closest('.dc-alca')),
    ignoreMutation: () => true,
  };
}

/** Formato da Imagem: tamanho (cm), o natural (Redefinir), Alterar Imagem e Texto Alternativo.
    ed: { view, esquema, partes(), porPartes(p), largura(), podeEditar(), aviso(msg), editandoCabecalho(), imagem() } */
export function criarImagens(ed) {
  let IM = null;
  const carregar = () => (IM ? Promise.resolve(IM) : import('./imagemDoc.js').then((m) => (IM = m)));
  const sel = () => imagemSelecionada(ed.view.state);
  const trocar = (pos, attrs) => { const v = ed.view, tr = v.state.tr.setNodeMarkup(pos, null, attrs); v.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos))); v.focus(); };
  const proximoId = () => {
    let m = 0;
    ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) m = Math.max(m, +x[1]); });
    return m + 1;
  };
  const ler = async (file) => { const m = await carregar(); try { return { m, li: await m.lerImagemDoc(file) }; } catch (e) { ed.aviso(e.message); return null; } };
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
      trocar(pos, { ...n.attrs, bruto: comTamanhoEmu(m.comEmbed(n.attrs.bruto, r.rId), t.cx, (t.cx * li.h) / li.w) });
      return true;
    },
    /** Redefinir Imagem e Tamanho: o tamanho natural da figura, cabendo na largura do texto */
    async redefinir() {
      const s = sel();
      if (!s) return false;
      const pos = s.from, url = ed.imagem()(s.node.attrs.bruto), m = await carregar();
      if (!url) return false;
      const im = new Image();
      await new Promise((ok) => { im.onload = ok; im.onerror = ok; im.src = url; });
      const n = ed.view.state.doc.nodeAt(pos);
      if (!im.naturalWidth || !n) return false;
      const { cx, cy } = m.ajustar(im.naturalWidth, im.naturalHeight, ed.largura());
      trocar(pos, { ...n.attrs, bruto: comTamanhoEmu(n.attrs.bruto, cx, cy) });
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
  };
}
