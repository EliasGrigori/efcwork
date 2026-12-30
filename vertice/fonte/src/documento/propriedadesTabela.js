/* Vértice Docs · Documento (v0.6.122, 6ª parte da v0.7.1): Propriedades da Tabela e Excluir Células com deslocar.
   Propriedades: Tabela (largura, alinhamento, recuo), Linha (altura, permitir quebra entre folhas, repetir como cabeçalho),
   Coluna (largura), Célula (alinhamento vertical) e Texto Alt (título e descrição). Um OK é um passo só no Desfazer.
   Excluir Células: deslocar para a esquerda, deslocar para cima, linha inteira, coluna inteira. Ao deslocar, o Word deixa a linha
   (ou a coluna) mais curta; o Vértice põe uma célula vazia no fim, para a tabela continuar reta (dá para mexer nela depois). */
import { TextSelection } from 'prosemirror-state';
import * as G from './tabelaGrade.js';
import { noTblPr, noTrPr, noTcPr, temCabecalho, alturaDe } from './estilosTabela.js';
import { comandoTabela, tabelaDaSelecao, AVISO_TORTA } from './comandosTabela.js';

const cm = (tw) => Math.round((tw / 567) * 100) / 100;
const attr = (xml, nome, a = 'w:val') => (new RegExp(`<w:${nome}\\b[^>]*${a}="([^"]*)"`).exec(xml || '') || [])[1];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const des = (s) => String(s || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** v0.6.169 (0.8.1a): a Direção da tabela (rtl com w:bidiVisual) */
export const direcaoDaTabela = (i) => (/<w:bidiVisual\s*\/>|<w:bidiVisual w:val="(1|true|on)"/.test((i && i.t.attrs.cabeca) || '') ? 'rtl' : 'ltr');
/** o que a janela mostra, da tabela do cursor */
export function infoPropriedades(i) {
  const { t, g, q } = i, cab = t.attrs.cabeca, linha = t.child(q.r0).attrs.cabeca;
  return {
    largura: cm(g.W.reduce((a, b) => a + b, 0)), jc: { center: 'centro', right: 'direita', end: 'direita' }[attr(cab, 'jc')] || 'esquerda',
    recuo: cm(Number(attr(cab, 'tblInd', 'w:w') || 0)), altura: cm(alturaDe(linha)), quebra: !/<w:cantSplit\s*\/>|<w:cantSplit w:val="(1|true)"/.test(linha),
    cabecalho: q.r0 === 0 && temCabecalho(linha), podeCabecalho: q.r0 === 0, coluna: cm(g.W[q.c0] || 0),
    vAlign: { center: 'c', bottom: 'b' }[attr(q.celAtual && q.celAtual.tcPr, 'vAlign')] || 't',
    titulo: des(attr(cab, 'tblCaption')), descricao: des(attr(cab, 'tblDescription')),
  };
}

/** aplica as Propriedades (o: os campos da janela; antes: infoPropriedades de quando abriu); devolve { tr } num passo só */
export function aplicarPropriedades(state, o, antes, extra = {}) {
  let s = state;
  const tr = state.tr;
  const { anchor, head } = state.selection;
  /* cada parte é um passo do mesmo tr; depois de cada uma o cursor volta para onde estava (a tabela trocada tem as mesmas posições) */
  const volta = () => { const n = s.doc.content.size - 1; s = s.apply(s.tr.setSelection(TextSelection.create(s.doc, Math.min(anchor, n), Math.min(head, n)))); };
  const passo = (f) => { const r = f(s); if (r && r.aviso) return r.aviso; if (r && r.tr && r.tr.docChanged) { r.tr.steps.forEach((x) => tr.step(x)); s = s.apply(r.tr); volta(); } return null; };
  const cabeca = (f) => passo((st) => { const i = tabelaDaSelecao(st); return i ? { tr: st.tr.setNodeMarkup(i.pos, null, { ...i.t.attrs, cabeca: f(i.t.attrs.cabeca) }) } : {}; });
  /* Tabela: largura total (as colunas crescem ou encolhem na proporção), alinhamento e recuo */
  if (o.largura > 0 && Math.abs(o.largura - antes.largura) >= 0.01) passo((st) => {
    const i = tabelaDaSelecao(st); if (!i || !i.g.ok) return { aviso: AVISO_TORTA };
    const total = i.g.W.reduce((a, b) => a + b, 0), novo = Math.round(o.largura * 567);
    i.g.W = i.g.W.map((w) => Math.max(20, Math.floor((w * novo) / total))); i.g.W[i.g.W.length - 1] += novo - i.g.W.reduce((a, b) => a + b, 0);
    i.g.gradeMudou = true; for (const c of i.g.cels) c.mudou = true;
    const cab = noTblPr(noTblPr(i.t.attrs.cabeca, 'tblW', `<w:tblW w:w="${novo}" w:type="dxa"/>`), 'tblLayout', '<w:tblLayout w:type="fixed"/>');
    return { tr: st.tr.replaceWith(i.pos, i.pos + i.t.nodeSize, G.montarTabela(st.schema, i.g, { ...i.t.attrs, cabeca: cab })) };
  });
  if (o.jc !== antes.jc) cabeca((c) => noTblPr(c, 'jc', o.jc === 'esquerda' ? null : `<w:jc w:val="${o.jc === 'centro' ? 'center' : 'right'}"/>`));
  if (o.direcao && o.direcao !== (antes.direcao || direcaoDaTabela(tabelaDaSelecao(state)))) cabeca((c) => noTblPr(c, 'bidiVisual', o.direcao === 'rtl' ? '<w:bidiVisual/>' : null)); /* v0.6.169 */
  if (Math.abs((o.recuo || 0) - antes.recuo) >= 0.01) cabeca((c) => noTblPr(c, 'tblInd', o.recuo ? `<w:tblInd w:w="${Math.round(o.recuo * 567)}" w:type="dxa"/>` : null));
  /* Linha: altura, permitir quebra entre folhas (cantSplit), repetir como cabeçalho */
  if (Math.abs((o.altura || 0) - antes.altura) >= 0.01) passo((st) => comandoTabela(st, 'tabelaDoc.altura', String(o.altura || 0)));
  if (o.quebra !== antes.quebra) passo((st) => { const i = tabelaDaSelecao(st); if (!i) return {}; const t2 = st.tr; i.t.forEach((l, off, r) => { if (r >= i.q.r0 && r <= i.q.r1) t2.setNodeMarkup(i.pos + 1 + off, null, { ...l.attrs, cabeca: noTrPr(l.attrs.cabeca, 'cantSplit', o.quebra ? null : '<w:cantSplit/>') }); }); return { tr: t2 }; });
  if (antes.podeCabecalho && o.cabecalho !== antes.cabecalho) passo((st) => comandoTabela(st, 'tabelaDoc.repetirCabecalho'));
  /* Coluna e Célula */
  if (o.coluna > 0 && Math.abs(o.coluna - antes.coluna) >= 0.01) passo((st) => comandoTabela(st, 'tabelaDoc.largura', String(o.coluna)));
  if (o.vAlign !== antes.vAlign) passo((st) => {
    const i = tabelaDaSelecao(st); if (!i || !i.g.ok) return { aviso: AVISO_TORTA };
    const { q } = i, va = { t: null, c: 'center', b: 'bottom' }[o.vAlign];
    for (const c of i.g.cels) if (!c.falta && !(c.r0 > q.r1 || c.r0 + c.rs - 1 < q.r0 || c.c0 > q.c1 || c.c0 + c.cs - 1 < q.c0)) G.mudarTcPr(c, (x) => noTcPr(x, 'vAlign', va ? `<w:vAlign w:val="${va}"/>` : null));
    return { tr: st.tr.replaceWith(i.pos, i.pos + i.t.nodeSize, G.montarTabela(st.schema, i.g, i.t.attrs)) };
  });
  /* Texto Alt */
  if ((o.titulo || '') !== antes.titulo) cabeca((c) => noTblPr(c, 'tblCaption', o.titulo ? `<w:tblCaption w:val="${esc(o.titulo)}"/>` : null));
  if ((o.descricao || '') !== antes.descricao) cabeca((c) => noTblPr(c, 'tblDescription', o.descricao ? `<w:tblDescription w:val="${esc(o.descricao)}"/>` : null));
  if (!tr.docChanged) return {};
  const sel = state.selection;
  tr.setSelection(TextSelection.create(tr.doc, Math.min(sel.anchor, tr.doc.content.size - 1), Math.min(sel.head, tr.doc.content.size - 1)));
  return { tr, ...extra };
}

/** Excluir Células › deslocar para a esquerda ou para cima: o conteúdo anda e a célula do fim fica vazia */
export function deslocarCelulas(state, sentido) {
  const i = tabelaDaSelecao(state);
  if (!i) return { aviso: 'Ponha o cursor numa tabela.' };
  const { g, q, t } = i;
  if (!g.ok) return { aviso: AVISO_TORTA };
  const s = state.schema, vazio = () => [s.nodes.paragrafo.create({ abre: '<w:p>', pPr: '', bruto: '', assin: '' })];
  const nL = t.childCount, nC = g.W.length;
  const na = (r, c) => g.cels.find((x) => x.r0 <= r && r < x.r0 + x.rs && x.c0 <= c && c < x.c0 + x.cs);
  const simples = (x) => x && !x.falta && x.rs === 1 && x.cs === 1;
  if (sentido === 'esquerda') {
    const k = q.c1 - q.c0 + 1;
    for (let r = q.r0; r <= q.r1; r++) {
      const fila = []; for (let c = q.c0; c < nC; c++) fila.push(na(r, c));
      if (!fila.every(simples)) return { aviso: 'Nessa linha há células mescladas: para deslocar, divida-as antes (o Word também não desloca mesclada).' };
      const conteudos = fila.map((x) => x.conteudo);
      fila.forEach((x, j) => { x.conteudo = j + k < fila.length ? conteudos[j + k] : vazio(); x.mudou = true; });
    }
  } else if (sentido === 'cima') {
    const k = q.r1 - q.r0 + 1;
    for (let c = q.c0; c <= q.c1; c++) {
      const col = []; for (let r = q.r0; r < nL; r++) col.push(na(r, c));
      if (!col.every(simples)) return { aviso: 'Nessa coluna há células mescladas: para deslocar, divida-as antes (o Word também não desloca mesclada).' };
      const conteudos = col.map((x) => x.conteudo);
      col.forEach((x, j) => { x.conteudo = j + k < col.length ? conteudos[j + k] : vazio(); x.mudou = true; });
    }
  } else return {};
  const tr = state.tr.replaceWith(i.pos, i.pos + t.nodeSize, G.montarTabela(s, g, t.attrs));
  const rel = G.posNaGrade(tr.doc.nodeAt(i.pos), q.r0, q.c0);
  if (rel != null) tr.setSelection(TextSelection.near(tr.doc.resolve(i.pos + rel + 1)));
  return { tr: tr.scrollIntoView() };
}
