/* Vértice Docs · Documento (v0.6.148, 0.7.6a): o sumário na tela. Desenha os parágrafos do campo TOC (cada linha com pontinhos e número)
   e leva ao título com Ctrl+clique no computador ou um toque no celular, como o Word (Ctrl+clique). */
import { TextSelection } from 'prosemirror-state';
import { filhos } from './docx/xmlBruto.js';
import { porEspacosNoBloco } from './espacos.js'; import { lerParagrafo } from './docx/lerDocx.js';
import { paragrafosDoBloco } from './controlesBase.js';
import { desenharParagrafo, comLider, desenharTabela } from './paginar.js'; import { geometriaFig } from './figura.js';
import { ehSumario as ehToc } from './sumarioXml.js';
import { ehIndiceIlustracoes } from './legendasXml.js';
import { ehBibliografia } from './bibliografiaXml.js';
import { ehIndiceRemissivo } from './camposWord.js';
import { ehIndiceAutoridades } from './autoridadesXml.js';

/** v0.6.150: o Índice de Ilustrações se desenha e navega do mesmo jeito que o Sumário */
export const ehSumario = (b) => ehToc(b) || ehIndiceIlustracoes(b) || ehBibliografia(b) || ehIndiceRemissivo(b) || ehIndiceAutoridades(b); /* v0.6.153: e o Índice de Autoridades; */ /* v0.6.152: e o Índice remissivo; v0.6.151: e a Bibliografia (os parágrafos de dentro) */

/** acha o parágrafo que tem o indicador e põe o cursor nele */
export function irParaAncora(view, nome) {
  let alvo = -1;
  view.state.doc.descendants((n, pos) => {
    if (alvo >= 0) return false;
    if (n.type.name === 'ilhaInline' && (n.attrs.bruto || '').includes(`w:name="${nome}"`)) { alvo = pos; return false; }
    return true;
  });
  if (alvo < 0) return false;
  const $p = view.state.doc.resolve(alvo);
  view.dispatch(view.state.tr.setSelection(TextSelection.near(view.state.doc.resolve($p.after($p.depth) - 1))).scrollIntoView());
  view.focus();
  return true;
}

export function desenharSumarioNo(dom, node, view, doc, E, imagem) {
  dom.classList.add('dc-sumario'); dom.setAttribute('data-tipo', 'sumario');
  const xml = paragrafosDoBloco(node.attrs.bruto);
  const fila = [], por = (x) => { dom.appendChild(x.el); fila.push(x); }; /* v0.6.325 (D-285) */
  for (const f of filhos(xml)) {
    if (f.nome === 'w:tbl') { por({ el: desenharTabela(doc, xml.slice(f.ini, f.fim), E, geometriaFig().largura, { imagem }) }); continue; } /* v0.6.263: a Bibliografia numerada do Word é uma tabela */
    if (f.nome !== 'w:p') continue;
    const p = lerParagrafo(xml, f), d = desenharParagrafo(doc, p, E, undefined, imagem);
    if (!d.el.hasAttribute('data-ancora') && /<w:tab w:val="right"/.test(p.pPr || '') && d.el.textContent.includes('\t') && d.el.firstElementChild) { const t = d.el.textContent; [...d.el.children].forEach((x, i) => i && x.remove()); comLider(doc, d.el, d.el.firstElementChild, t, p.pPr); } /* v0.6.153: a linha do Índice de Autoridades (citação, pontinhos e páginas) */
    if (d.el.hasAttribute('data-ancora')) d.el.title = 'Ctrl+clique (ou toque) para ir ao título';
    por(d);
  }
  porEspacosNoBloco(fila, E.somaEspaco);
  /* Ctrl+clique (computador) ou um toque (celular) leva ao título. Entra já no apertar, antes do editor escolher o bloco e rolar a folha;
     o toque só vale se o dedo não andou (senão é rolagem) */
  const achar = (e) => (doc.elementsFromPoint(e.clientX, e.clientY) || []).find((x) => x.hasAttribute && x.hasAttribute('data-ancora') && dom.contains(x));
  let ini = null;
  dom.onpointerdown = (e) => {
    const el = achar(e); if (!el) return;
    if (e.pointerType === 'touch') { ini = { x: e.clientX, y: e.clientY, a: el.getAttribute('data-ancora') }; e.preventDefault(); return; }
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); e.stopPropagation(); irParaAncora(view, el.getAttribute('data-ancora')); }
  };
  dom.onpointerup = (e) => {
    if (!ini) return;
    const { x, y, a } = ini; ini = null;
    if (Math.hypot(e.clientX - x, e.clientY - y) < 10) irParaAncora(view, a);
  };
  dom.onpointercancel = () => { ini = null; };
}
