/* Vértice Docs · Documento (v0.6.174, 0.8.2c): colar imagem (Ctrl+V) e arrastar imagem para o documento, como no Word (fecha o L-44 b).
   Cola quando a área de transferência tem só a imagem (print da tela, imagem copiada do navegador ou do Explorador); texto copiado do
   Word (que leva junto uma figura do trecho) continua colando o texto. Arrastar um arquivo de imagem põe a imagem onde ela foi solta.
   Usa o mesmo caminho do Inserir › Imagens (o tamanho cabe na largura do texto). */
import { Plugin, TextSelection } from 'prosemirror-state';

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
