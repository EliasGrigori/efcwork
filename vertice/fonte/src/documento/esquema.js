/* Vértice Docs · Documento (prova 2, 02/12/2026): o esquema do ProseMirror com as ilhas.
   O ProseMirror joga fora o que o esquema não conhece; por isso o que o Vértice ainda não edita entra como nó-ilha
   (fechado, com o XML original num atributo), e o formato de cada trecho vai numa marca com o rPr original. */
import { Schema } from 'prosemirror-model';
import { juntar } from './docx/lerDocx.js';

export const esquema = new Schema({
  nodes: {
    doc: { content: 'bloco+' },
    paragrafo: { group: 'bloco', content: 'inline*', attrs: { abre: { default: '<w:p>' }, pPr: { default: '' }, bruto: { default: '' }, assin: { default: '' } },
      toDOM: () => ['p', { class: 'dc-p' }, 0] },
    ilhaBloco: { group: 'bloco', atom: true, selectable: true, attrs: { bruto: {}, nome: {}, texto: { default: '' } }, leafText: (n) => n.attrs.texto,
      toDOM: (n) => ['div', { class: 'dc-ilha', 'data-ilha': n.attrs.nome, contenteditable: 'false' }, n.attrs.texto] },
    text: { group: 'inline' },
    ilhaInline: { group: 'inline', inline: true, atom: true, attrs: { bruto: {}, nome: {}, texto: { default: '' } }, leafText: (n) => n.attrs.texto,
      toDOM: (n) => ['span', { class: 'dc-ilha-i', 'data-ilha': n.attrs.nome, contenteditable: 'false' }, n.attrs.texto] },
  },
  marks: {
    formato: { attrs: { rPr: {} }, toDOM: () => ['span', 0] },
  },
});

/** modelo do .docx → documento do ProseMirror */
export function paraPm(corpo, s = esquema) {
  const blocos = corpo.blocos.map((b) => {
    if (b.tipo !== 'p') return s.nodes.ilhaBloco.create({ bruto: b.bruto, nome: b.nome, texto: b.texto });
    const inl = b.itens.flatMap((i) => (i.tipo === 'ilha' ? [s.nodes.ilhaInline.create({ bruto: i.bruto, nome: i.nome, texto: i.texto })]
      : i.texto ? [s.text(i.texto, i.rPr ? [s.marks.formato.create({ rPr: i.rPr })] : [])] : []));
    return s.nodes.paragrafo.create({ abre: b.abre, pPr: b.pPr, bruto: b.bruto, assin: b.assin }, inl);
  });
  return s.nodes.doc.create(null, blocos);
}

/** documento do ProseMirror → corpo do modelo (antes e depois do corpo vêm do original) */
export function dePm(doc, original) {
  const blocos = [];
  doc.forEach((n) => {
    if (n.type.name === 'ilhaBloco') { blocos.push({ tipo: 'ilha', nome: n.attrs.nome, bruto: n.attrs.bruto, texto: n.attrs.texto }); return; }
    const itens = [];
    n.forEach((f) => {
      if (f.isText) { const m = f.marks.find((x) => x.type.name === 'formato'); itens.push({ tipo: 'texto', texto: f.text, rPr: m ? m.attrs.rPr : '' }); }
      else itens.push({ tipo: 'ilha', bruto: f.attrs.bruto, nome: f.attrs.nome, texto: f.attrs.texto });
    });
    blocos.push({ tipo: 'p', abre: n.attrs.abre, pPr: n.attrs.pPr, bruto: n.attrs.bruto, assin: n.attrs.assin, itens: juntar(itens) });
  });
  return { antes: original.antes, depois: original.depois, blocos };
}
