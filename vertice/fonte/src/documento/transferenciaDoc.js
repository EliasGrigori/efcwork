/* Vértice Docs · Documento (v0.6.154, 0.7.7a): Página Inicial › Área de Transferência, como no Word.
   - O painel guarda os últimos 24 itens copiados ou recortados nos documentos (só neste aparelho e só enquanto o app está aberto: some ao fechar).
   - Pincel de Formatação: um clique pinta uma vez; dois cliques seguidos deixam ligado até o Esc ou um novo clique no botão.
     Ctrl+Shift+C copia a formatação e Ctrl+Shift+V cola (sem formatação copiada, o Ctrl+Shift+V continua colando só o texto). */
import { TextSelection } from 'prosemirror-state';
import { esquema, cssDoTrecho } from './esquema.js';

export const MAX_ITENS = 24;
const itens = []; /* [{ id, texto, html, quando }] o mais novo primeiro */
const ouvintes = new Set();
const avisar = () => ouvintes.forEach((f) => { try { f(); } catch { /* o painel fechou */ } });
export const itensCopiados = () => itens.slice();
export const ouvirCopiados = (f) => { ouvintes.add(f); return () => ouvintes.delete(f); };
export function guardarCopiado(texto, html = '') {
  const t = String(texto || ''); if (!t.trim() && !html) return;
  const i = itens.findIndex((x) => x.texto === t && x.html === html); if (i >= 0) itens.splice(i, 1);
  itens.unshift({ id: Date.now() + Math.random(), texto: t, html: String(html || ''), quando: Date.now() });
  itens.length = Math.min(itens.length, MAX_ITENS);
  avisar();
}
export function tirarCopiado(id) { const i = itens.findIndex((x) => x.id === id); if (i >= 0) { itens.splice(i, 1); avisar(); } }
export function limparCopiados() { itens.length = 0; avisar(); }
/* o que se copia ou recorta no texto de um documento entra no painel (o editor já escreveu no clipboardData quando chega aqui) */
if (typeof document !== 'undefined') for (const ev of ['copy', 'cut']) document.addEventListener(ev, (e) => {
  if (!e.target || !e.target.closest || !e.target.closest('.dc-texto') || !e.clipboardData) return;
  try { guardarCopiado(e.clipboardData.getData('text/plain'), e.clipboardData.getData('text/html')); } catch { /* sem acesso */ }
});

/* ---------- Pincel de Formatação ---------- */
const formatoDe = (marks) => { const m = marks.find((x) => x.type.name === 'formato'); return m ? m.attrs.rPr : ''; };
/** o pincel de um editor: copia o formato do cursor (ou do começo da seleção) e pinta onde a pessoa escolher */
export function criarPincel(ctx, { E, aviso, aoMudar }) {
  let copiado = null, ligado = false, fixo = false, ultimoClique = 0, ouvindo = null;
  const v = () => ctx.view;
  function copiar() {
    const s = v().state, { $from, empty, from, to } = s.selection;
    let rPr = '';
    if (empty) rPr = formatoDe(s.storedMarks || $from.marks());
    else { let achou = false; s.doc.nodesBetween(from, to, (n) => { if (!achou && n.isText) { rPr = formatoDe(n.marks); achou = true; } return !achou; }); }
    const par = $from.parent.type.name === 'paragrafo' ? $from.parent : null;
    const inteiro = !empty && $from.parentOffset === 0 && (s.selection.$to.parent !== $from.parent || s.selection.$to.parentOffset === $from.parent.content.size);
    copiado = { rPr, pPr: par ? par.attrs.pPr : '', comParagrafo: empty || inteiro };
    return copiado;
  }
  /** a palavra do cursor (o pincel sem seleção pinta a palavra inteira, como no Word) */
  function palavra(s) {
    const { $from } = s.selection; const t = $from.parent.textContent; let a = $from.parentOffset, b = a;
    while (a > 0 && /[\p{L}\p{N}_-]/u.test(t[a - 1])) a--; while (b < t.length && /[\p{L}\p{N}_-]/u.test(t[b])) b++;
    return a === b ? null : { de: $from.start() + a, ate: $from.start() + b };
  }
  function colar() {
    if (!copiado) return aviso('Copie a formatação antes (Pincel de Formatação ou Ctrl+Shift+C).');
    if (!v().editable) return aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
    let s = v().state; const tr = s.tr;
    let { from, to, empty } = s.selection;
    if (empty) { const w = palavra(s); if (w) { from = w.de; to = w.ate; } }
    const e = E();
    s.doc.nodesBetween(from, to, (n, pos, pai) => {
      if (!n.isText || from === to) return true;
      const de = Math.max(from, pos), ate = Math.min(to, pos + n.nodeSize), rp = e.paragrafo(pai.attrs.pPr, { semNumero: true }).r;
      if (copiado.rPr) tr.addMark(de, ate, esquema.marks.formato.create({ rPr: copiado.rPr, css: cssDoTrecho(e.trecho(rp, copiado.rPr), rp) })); else tr.removeMark(de, ate, esquema.marks.formato);
      return true;
    });
    /* o formato do parágrafo vai junto quando veio do cursor ou de um parágrafo inteiro e o destino é um clique ou parágrafos inteiros */
    const $a = tr.doc.resolve(from), $b = tr.doc.resolve(to), inteiros = empty || ($a.parentOffset === 0 && ($b.parent !== $a.parent || $b.parentOffset === $a.parent.content.size));
    if (copiado.comParagrafo && inteiros) {
      const sect = (p) => (/<w:sectPr\b[\s\S]*<\/w:sectPr>|<w:sectPr\b[^>]*\/>/.exec(p || '') || [''])[0];
      tr.doc.nodesBetween(Math.min(from, s.selection.from), Math.max(to, s.selection.to), (n, pos) => {
        if (n.type.name !== 'paragrafo') return true;
        const sc = sect(n.attrs.pPr), sem = (copiado.pPr || '').replace(/<w:sectPr\b[\s\S]*<\/w:sectPr>|<w:sectPr\b[^>]*\/>/, '');
        const novo = sc ? (sem ? sem.replace(/<\/w:pPr>$/, sc + '</w:pPr>') : `<w:pPr>${sc}</w:pPr>`) : sem;
        if (novo !== n.attrs.pPr) tr.setNodeMarkup(pos, null, { ...n.attrs, pPr: novo });
        return false;
      });
    }
    if (!tr.docChanged) return true;
    tr.setSelection(TextSelection.create(tr.doc, s.selection.from, s.selection.to));
    v().dispatch(tr);
    return true;
  }
  function desligar() {
    ligado = false; fixo = false;
    v().dom.classList.remove('dc-pincel-fmt');
    if (ouvindo) { ouvindo.d.removeEventListener('pointerup', ouvindo.up, true); ouvindo.d.removeEventListener('keydown', ouvindo.esc, true); ouvindo = null; }
    if (aoMudar) aoMudar();
  }
  /** o botão: liga (um uso), dois cliques seguidos (até meio segundo) deixam fixo, clicar ligado desliga */
  function botao() {
    const agora = Date.now();
    if (ligado && agora - ultimoClique < 500 && !fixo) { fixo = true; ultimoClique = agora; if (aoMudar) aoMudar(); return true; }
    if (ligado) { desligar(); return true; }
    ultimoClique = agora; copiar(); ligado = true;
    v().dom.classList.add('dc-pincel-fmt');
    const d = v().dom.ownerDocument;
    const up = (e) => { if (!v().dom.contains(e.target)) return; setTimeout(() => { if (!ligado) return; colar(); if (!fixo) desligar(); }, 0); };
    const esc = (e) => { if (e.key === 'Escape' && !d.querySelector('.janela, [role=dialog], .rb-lista')) { e.preventDefault(); e.stopPropagation(); desligar(); } };
    d.addEventListener('pointerup', up, true); d.addEventListener('keydown', esc, true);
    ouvindo = { d, up, esc };
    if (aoMudar) aoMudar();
    return true;
  }
  return { botao, copiar: () => { copiar(); aviso('Formatação copiada. Ctrl+Shift+V cola no texto escolhido.'); return true; }, colar, ativo: () => ligado, fixo: () => fixo, temCopiado: () => !!copiado, desligar };
}
