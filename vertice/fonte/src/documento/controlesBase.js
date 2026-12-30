/* Vértice Docs · Documento (v0.6.142, S1): o pouco dos Controles de Conteúdo que o editor usa já ao abrir (desenhar o controle,
   a seção repetida, a trava de apagar). O resto (inserir, preencher, Propriedades) fica em controlesDoc.js e carrega no uso. */
import { comSinal } from './blocosCom.js';
import { Plugin, NodeSelection } from 'prosemirror-state';
import { filhos, blocosDe } from './docx/xmlBruto.js';

export const sdtPrDe = (b) => (/<w:sdtPr\b[^>]*>([\s\S]*?)<\/w:sdtPr>/.exec(b || '') || [])[1] || '';
export const des = (t) => String(t || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
export const ehControle = (b) => /^<w:sdt\b/.test(b || '');
/** o tipo do controle pelo sdtPr */
export function tipoDoControle(p) {
  return /<w15:repeatingSection\b/.test(p) ? 'repetida' : /<w:docPart(List|Obj)\b/.test(p) ? 'galeria' : /<w14:checkbox\b/.test(p) ? 'caixa' : /<w:dropDownList\b/.test(p) ? 'lista'
    : /<w:comboBox\b/.test(p) ? 'combinacao' : /<w:date\b/.test(p) ? 'data' : /<w:picture\b/.test(p) ? 'imagem' : /<w:text\b/.test(p) ? 'texto' : 'formatado';
}
/** o que a tela precisa: { tipo, titulo, plc } */
export function basicoDoControle(b) {
  const p = sdtPrDe(b);
  return { tipo: tipoDoControle(p), titulo: des((/<w:alias\b[^>]*w:val="([^"]*)"/.exec(p) || [])[1] || ''), plc: /<w:showingPlcHdr\b/.test(p) };
}
export const naoApaga = (b) => /<w:lock w:val="(sdtLocked|sdtContentLocked)"/.test(sdtPrDe(b));
/** os itens da seção repetida: [{ xml (o sdt do item), paragrafos (XML de dentro), texto }] */
export function itensDaSecao(b) {
  /* v0.6.257 (D-135): pelos pares de verdade. Com outro controle dentro do item (os modelos de currículo do Word são assim), o corte saía no meio e o documento não abria */
  const conteudoDe = (x, n) => filhos(x, n.dentroIni, n.dentroFim).find((q) => q.nome === 'w:sdtContent'), texto = (x) => [...x.matchAll(/<w:p\b[\s\S]*?<\/w:p>|<w:p\/>/g)].map((p) => [...p[0].matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((t) => des(t[1])).join('')).join('\n');
  let raiz; try { raiz = filhos(b)[0]; } catch { return []; } const c = raiz && raiz.nome === 'w:sdt' && conteudoDe(b, raiz); if (!c) return [];
  return filhos(b, c.dentroIni, c.dentroFim).filter((x) => x.nome === 'w:sdt').map((x) => ({ xml: b.slice(x.ini, x.fim), d: conteudoDe(b, x) })).filter((x) => x.d && /<w15:repeatingSectionItem\b/.test(sdtPrDe(x.xml))).map(({ xml, d }) => { const paragrafos = b.slice(d.dentroIni, d.dentroFim); return { xml, paragrafos, texto: texto(paragrafos) }; });
}
/** os parágrafos que a tela desenha (os de todos os itens da seção repetida, ou os de dentro de outro controle de bloco) */
export function paragrafosDoBloco(b) {
  const itens = /<w15:repeatingSectionItem\b/.test(b) ? itensDaSecao(b) : null;
  if (itens) return itens.map((i) => i.paragrafos).join('');
  return blocosDe(b).map((x) => b.slice(x.ini, x.fim)).join(''); /* v0.6.263: e os de dentro de outros controles */
}
/** não deixa apagar o controle que tem "O controle não pode ser excluído" (a não ser pelo próprio controle) */
const comTrava = comSinal((x) => !!x.attrs && x.attrs.nome === 'w:sdt' && naoApaga(x.attrs.bruto)); /* v0.6.262 */
const contas = new WeakMap();
const conta = (doc) => { if (contas.has(doc)) return contas.get(doc); let n = 0; comTrava(doc, (x) => { if (x.attrs && x.attrs.nome === 'w:sdt' && naoApaga(x.attrs.bruto)) n++; return x.type.name !== 'paragrafo' || x.childCount > 0; }); contas.set(doc, n); return n; };
export function travaControles(aviso) {
  return new Plugin({
    filterTransaction(tr, state) {
      if (!tr.docChanged || tr.getMeta('controle') || tr.getMeta('history$') || !conta(state.doc)) return true;
      if (conta(tr.doc) < conta(state.doc)) { if (aviso) aviso('Este controle não pode ser excluído (Propriedades › O controle não pode ser excluído).'); return false; }
      return true;
    },
    props: { handleTextInput: digitarNoControle },
  });
}
/* v0.6.143 (Grok 2): com o controle escolhido (recém-inserido ou clicado), digitar escreve DENTRO dele, como no Word;
   antes o ProseMirror trocava o controle pelo texto. Nos controles que não são de texto (caixa, lista, data, imagem, blocos) a tecla não faz nada. */
let fila = '', indo = false;
function digitarNoControle(view, de, ate, texto) {
  const s = view.state.selection;
  if (!(s instanceof NodeSelection) || !s.node.attrs || !ehControle(s.node.attrs.bruto)) return false;
  const t = tipoDoControle(sdtPrDe(s.node.attrs.bruto));
  if (!['texto', 'formatado', 'combinacao'].includes(t)) return true;
  fila += texto;
  if (indo) return true;
  indo = true;
  import('./controlesDoc.js').then((C) => {
    indo = false;
    const add = fila; fila = '';
    const st = view.state, sel = st.selection;
    if (!add || !(sel instanceof NodeSelection) || !ehControle(sel.node.attrs.bruto)) return;
    const b = sel.node.attrs.bruto;
    if (C.naoMuda(b)) return;
    const atual = basicoDoControle(b).plc ? '' : (sel.node.attrs.texto || '');
    const novo = C.comTexto(b, atual + add);
    const tr = st.tr.setNodeMarkup(sel.from, null, { ...sel.node.attrs, bruto: novo, texto: atual + add }).setMeta('controle', true).setMeta('rotulo', 'Escrever no controle');
    view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, sel.from)));
  }, () => { indo = false; fila = ''; });
  return true;
}
/** v0.6.293: o miolo (w:sdtContent) do controle; e se ele é de escrever na própria folha (texto ou capa, sem trava nem repetição) */
export const miolo = (b) => { try { const r = filhos(b)[0], c = r && r.nome === 'w:sdt' && filhos(b, r.dentroIni, r.dentroFim).find((x) => x.nome === 'w:sdtContent'); return c && !c.vazio ? c : null; } catch { return null; } };
export function daParaEscrever(b) { const p = sdtPrDe(b), t = tipoDoControle(p); return (t === 'formatado' || t === 'texto' || (t === 'galeria' && /<w:docPartObj\b/.test(p) && !/w:val="(Table of|Bibliograph|Index|Citation)/.test(p))) && !/<w:lock w:val="(contentLocked|sdtContentLocked)"/.test(p) && !/<w15:repeatingSection/.test(b) && !!miolo(b); }
