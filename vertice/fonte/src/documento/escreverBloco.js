/* Vértice Docs · Documento (v0.6.293). Carrega só no uso; as peças do editor vêm em I (editor.js, internos). */
/* ---- v0.6.293: escrever dentro do controle de conteúdo que ocupa parágrafos inteiros (modelos, capas e formulários do Word) ----
   Antes ele era só para ver: o clique abria uma janela com o texto todo junto, sem os parágrafos nem a letra. */
export async function editarBloco(I, pos) {
  const { view, doc, alvo, ctx, PX } = I;
  if (!I.podeEditar()) return false;
  if (I.estado()) I.estado().F.fecharTexto(I);
  const { abrirEdicao } = await I.carregar(), n = view.state.doc.nodeAt(pos), dom = view.nodeDOM(pos);
  if (!n || !dom || !I.CT.daParaEscrever(n.attrs.bruto)) return false;
  view.dispatch(view.state.tr.setSelection(I.NodeSelection.create(view.state.doc, pos)));
  const c = I.CT.miolo(n.attrs.bruto), papel = alvo.parentElement, k = papel.offsetWidth ? papel.getBoundingClientRect().width / papel.offsetWidth : 1, r = dom.getBoundingClientRect(), rp = papel.getBoundingClientRect();
  const box = doc.createElement('div'); box.className = 'dc-bloco-edicao';
  box.style.cssText = `left:${(r.left - rp.left) / k}px;top:${(r.top - rp.top) / k}px;width:${r.width / k}px;min-height:${r.height / k}px`;
  papel.appendChild(box); dom.style.visibility = 'hidden';
  const plc = /<w:showingPlcHdr\b/.test(I.CT.sdtPrDe(n.attrs.bruto));
  const blocos = I.lerCabecalho(`<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">${n.attrs.bruto.slice(c.dentroIni, c.dentroFim)}</w:hdr>`);
  const vista = abrirEdicao(I.deps(), { doc, raiz: box, blocos, E: I.E(), largura: r.width / k / PX, imagem: I.imagem(), numero: () => '1', css: I.cssDoParagrafo, teclas: I.cmds.teclas, editavel: () => I.podeEditar(), aoSair: () => fecharBloco(I), aoMudar: () => I.informar() });
  vista.view.dom.setAttribute('aria-label', 'Texto do controle');
  if (plc) { const v = vista.view; v.dispatch(v.state.tr.setSelection(I.TextSelection.create(v.state.doc, 1, Math.max(1, v.state.doc.content.size - 1)))); } /* o texto de exemplo sai com a primeira letra */
  const fora = (ev) => { if (!box.contains(ev.target) && !ev.target.closest('.ribbon, .rb-lista, .janela, .topbar, header')) fecharBloco(I); };
  doc.addEventListener('pointerdown', fora, true);
  I.guardar({ pos, box, t: dom, vista, fora, plc, F: { fecharTexto: fecharBloco } });
  ctx.view = vista.view; vista.view.focus(); I.informar();
  return true;
}
function fecharBloco(I) {
  const e = I.estado(); if (!e) return false;
  const { view, doc, ctx } = I; I.guardar(null); ctx.view = view; doc.removeEventListener('pointerdown', e.fora, true);
  const blocos = e.vista.blocos(), mudou = e.vista.mudou(); e.vista.destruir(); e.box.remove(); e.t.style.visibility = '';
  const n = view.state.doc.nodeAt(e.pos), c = mudou && n && I.CT.miolo(n.attrs.bruto);
  if (c) {
    const b = n.attrs.bruto, xml = blocos.map((x) => (x.tipo === 'p' ? I.paragrafoXml(x) : x.bruto)).join('');
    let novo = b.slice(0, c.dentroIni) + (xml || '<w:p/>') + b.slice(c.dentroFim); if (e.plc) novo = novo.replace(/<w:showingPlcHdr\b[^>]*\/>/, '');
    view.dispatch(view.state.tr.setNodeMarkup(e.pos, null, { ...n.attrs, bruto: novo, texto: I.CT.textoVisivel(novo) }).setMeta('controle', true).setMeta('rotulo', 'Escrever no controle'));
  }
  view.focus(); I.informar(); return true;
}
