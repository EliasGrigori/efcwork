/* Vértice Docs · Documento (v0.6.174, 0.8.2c): colar imagem (Ctrl+V) e arrastar imagem para o documento, como no Word (fecha o L-44 b).
   Cola quando a área de transferência tem só a imagem (print da tela, imagem copiada do navegador ou do Explorador); texto copiado do
   Word (que leva junto uma figura do trecho) continua colando o texto. Arrastar um arquivo de imagem põe a imagem onde ela foi solta.
   Usa o mesmo caminho do Inserir › Imagens (o tamanho cabe na largura do texto). */
import { Plugin, TextSelection } from 'prosemirror-state';
import { Slice, Fragment } from 'prosemirror-model';
import { esquema, paraPm, dePm } from './esquema.js';
import { lerCorpo } from './docx/lerDocx.js';
import { paragrafoXml } from './docx/gravarDocx.js';

/** as imagens que dá para colar: só quando não há texto junto */
export function imagensDaTransferencia(dt) {
  if (!dt) return [];
  const texto = (dt.getData && dt.getData('text/plain')) || '';
  if (texto.trim()) return [];
  const fs = [...(dt.files || [])].filter((f) => /^image\/(png|jpe?g|gif|webp|bmp)$/.test(f.type));
  if (fs.length) return fs;
  return [...(dt.items || [])].filter((i) => i.kind === 'file' && /^image\//.test(i.type)).map((i) => i.getAsFile()).filter(Boolean);
}

export function colarImagem(ctx) {
  const por = (view, files) => {
    if (!view.editable || !ctx.imagemDoc) return false;
    (async () => { for (const f of files) await ctx.imagemDoc.inserir(f); })();
    return true;
  };
  return new Plugin({
    props: {
      handlePaste: (view, ev) => { const fs = imagensDaTransferencia(ev.clipboardData); if (!fs.length) return false; ev.preventDefault(); return por(view, fs); },
      handleDrop: (view, ev) => {
        const fs = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length ? imagensDaTransferencia(ev.dataTransfer) : [];
        if (!fs.length) return false;
        ev.preventDefault();
        const p = view.posAtCoords({ left: ev.clientX, top: ev.clientY });
        if (p) view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve(p.pos))));
        return por(view, fs);
      },
    },
  });
}

/* v0.6.293: colar com o que veio junto (colarDeFora.js, que carrega logo depois de abrir). O caminho comum do ProseMirror continua para o texto simples. */
export function colarComForma(ctx) {
  let M = null, html = '', fatia = null, view0 = null;
  ctx.idDoc = Math.random().toString(36).slice(2); ctx.PM = { Slice, Fragment, TextSelection, esquema, paraPm, dePm, lerCorpo, blocoXml: (b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto) };
  const carregar = () => (M ? Promise.resolve(M) : import('./colarDeFora.js').then((m) => (M = m)));
  const guarda = (v) => { fatia = v.state.selection.empty ? null : { f: v.state.selection.content(), doc: v.state.doc }; return false; }; /* v0.6.308: o documento de antes de recortar, para as seções */
  /* depois do ProseMirror escrever a cópia: o código dela vai no HTML */
  const depois = (ev) => {
    const q = fatia, f = q && q.f; fatia = null; if (!f || !M || !ev.clipboardData) return;
    try { const id = M.guardarCopia(ctx, f, q.doc), h = id && ev.clipboardData.getData('text/html'); if (h) ev.clipboardData.setData('text/html', h.replace(/data-pm-slice=/, `data-vtx-doc="${id}" data-pm-slice=`)); } catch { /* a cópia comum já foi */ }
  };
  return new Plugin({
    view(view) { view0 = view; const t = setTimeout(() => carregar().catch(() => {}), 1500); for (const e of ['copy', 'cut']) view.dom.addEventListener(e, depois); return { destroy() { clearTimeout(t); for (const e of ['copy', 'cut']) view0.dom.removeEventListener(e, depois); } }; },
    props: {
      handleDOMEvents: { copy: guarda, cut: guarda },
      transformPastedHTML: (h) => { html = h; return h; },
      handlePaste(view, ev, slice) {
        const h = html; html = ''; if (!h || !view.editable) return false;
        const comum = () => { if (!view.isDestroyed) view.dispatch(view.state.tr.replaceSelection(slice).setMeta('paste', true).setMeta('uiEvent', 'paste')); };
        if (M) return M.colarHtml(ctx, view, h, comum);
        carregar().then(() => { if (!view.isDestroyed && !M.colarHtml(ctx, view, h, comum)) comum(); }, comum);
        return true;
      },
      handleDrop(view, ev, slice, moveu) { /* v0.6.301: copiar arrastando (Ctrl) com nota ou comentário */
        const p = !moveu && M && view.editable && view.dragging && slice && view.posAtCoords({ left: ev.clientX, top: ev.clientY }); if (!p) return false;
        const f = view.dragging.slice; return M.soltarCopia(ctx, view, f, p.pos) ? (ev.preventDefault(), true) : false;
      },
    },
  });
}
