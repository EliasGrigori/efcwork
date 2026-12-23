/* Vértice Docs · Documento (v0.6.149): Arquivo › Campos do Cwork no Word. Marcar põe um Controle de Conteúdo com a marca do campo
   (efc_coleta_os…) no lugar do cursor (ou do texto escolhido, que sai); Ir leva ao campo; Tirar apaga o campo (todos os lugares).
   Carrega no primeiro uso. */
import { NodeSelection, TextSelection } from 'prosemirror-state';
import { esquema, dePm } from './esquema.js';
import { textoVisivel } from './docx/xmlBruto.js';
import { campoXml, chaveDoControle, rotuloDoCampo } from './camposDocx.js';

export function acoesCampos({ ctx }) {
  const v = () => ctx.view;
  const aviso = (m) => { if (ctx.aoAviso) ctx.aoAviso(m); return true; };
  /** a letra do texto onde está o cursor (o rPr do trecho), para o campo preenchido ficar igual ao texto em volta */
  function rPrDoCursor($from) {
    const b = dePm(esquema.nodes.doc.create(null, [$from.parent]), { antes: '', depois: '' }).blocos[0];
    let pos = 0, achado = '', ultimo = '';
    for (const it of (b && b.itens) || []) {
      const tam = it.tipo === 'texto' ? it.texto.length : 1;
      if (it.tipo === 'texto') { ultimo = it.rPr || ''; if (pos <= $from.parentOffset && $from.parentOffset <= pos + tam && !achado) achado = it.rPr || ''; }
      pos += tam;
    }
    return achado || ultimo;
  }
  /** os campos do texto: [{ pos, node, chave }] */
  function lugares(ch, w = v()) {
    const out = [];
    w.state.doc.descendants((n, pos) => {
      if (n.type.name === 'ilhaInline' && n.attrs.nome === 'w:sdt') { const k = chaveDoControle(n.attrs.bruto); if (k && (!ch || k === ch)) out.push({ pos, node: n, chave: k }); return false; }
      return true;
    });
    return out;
  }
  function marcar(ch) {
    if (!v().editable) return aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
    let st = v().state;
    if (st.selection instanceof NodeSelection) { const tr0 = st.tr.setSelection(TextSelection.near(st.doc.resolve(st.selection.to))); v().dispatch(tr0); st = v().state; }
    const { $from } = st.selection;
    if (!$from.parent.inlineContent || $from.parent.type.name !== 'paragrafo') return aviso('Ponha o cursor no texto (ou numa célula da tabela) e marque de novo.');
    const xml = campoXml(ch, rPrDoCursor($from));
    const ilha = esquema.nodes.ilhaInline.create({ bruto: xml, nome: 'w:sdt', texto: textoVisivel(xml) });
    const tr = st.tr.replaceSelectionWith(ilha, false).setMeta('controle', true);
    const pos = tr.selection.from - 1;
    v().dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos)).scrollIntoView());
    v().focus();
    if (ctx.gravarCab) ctx.gravarCab(); /* v0.6.230: marcado no cabeçalho aberto, o painel já conta */
    return true;
  }
  function ir(ch) {
    const l = lugares(ch);
    if (!l.length) return aviso(`O campo ${rotuloDoCampo(ch)} está no cabeçalho ou no rodapé (dê dois cliques nele para ver).`);
    const atual = v().state.selection.from, alvo = l.find((x) => x.pos > atual) || l[0];
    v().dispatch(v().state.tr.setSelection(NodeSelection.create(v().state.doc, alvo.pos)).scrollIntoView());
    v().focus();
    return true;
  }
  function tirar(ch) {
    if (!v().editable) return aviso('Este documento não aceita mudanças (está protegido ou só para ver).');
    /* v0.6.230 (Grok 149.8): com o cabeçalho aberto, sai dele e também do corpo e dos outros cabeçalhos */
    const aberto = ctx.corpoView && v() !== ctx.corpoView;
    if (aberto) { const lc = lugares(ch); if (lc.length) { const tr = v().state.tr; for (const x of lc.reverse()) tr.delete(x.pos, x.pos + x.node.nodeSize); v().dispatch(tr.setMeta('controle', true)); } ctx.gravarCab(); }
    const w = ctx.corpoView || v(), l = lugares(ch, w);
    const naParte = ctx.partes().some((p) => /^word\/(header|footer)\d*\.xml$/.test(p.nome) && p.texto && tirarDoXml(p.texto, ch) !== p.texto);
    if (naParte) ctx.gravarPartes((ps) => ps.map((p) => (/^word\/(header|footer)\d*\.xml$/.test(p.nome) && p.texto ? { nome: p.nome, texto: tirarDoXml(p.texto, ch) } : p)), 'Tirar campo');
    if (l.length) { const tr = w.state.tr; for (const x of l.reverse()) tr.delete(x.pos, x.pos + x.node.nodeSize); w.dispatch(tr.setMeta('controle', true)); }
    if (naParte) ctx.refazer();
    return true;
  }
  return {
    'campos.marcar': (ch) => (ch ? marcar(ch) : true),
    'campos.ir': (ch) => (ch ? ir(ch) : true),
    'campos.tirar': (ch) => (ch ? tirar(ch) : true),
  };
}
/** apaga do XML (cabeçalho ou rodapé) os controles do campo */
function tirarDoXml(xml, ch) {
  let out = xml, m;
  const re = /<w:sdt>/g;
  while ((m = re.exec(out))) {
    let fundo = 0, fim = -1, k; const r2 = /<w:sdt>|<\/w:sdt>/g; r2.lastIndex = m.index;
    while ((k = r2.exec(out))) { if (k[0] === '<w:sdt>') fundo++; else if (!--fundo) { fim = k.index + 8; break; } }
    if (fim < 0) break;
    if (chaveDoControle(out.slice(m.index, fim)) === ch) { out = out.slice(0, m.index) + out.slice(fim); re.lastIndex = m.index; }
  }
  return out;
}
