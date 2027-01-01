/* Vértice Docs · Documento (prova 2, 02/12/2026): o esquema do ProseMirror com as ilhas.
   O ProseMirror joga fora o que o esquema não conhece; por isso o que o Vértice ainda não edita entra como nó-ilha
   (fechado, com o XML original num atributo), e o formato de cada trecho vai numa marca com o rPr original. */
import { Schema } from 'prosemirror-model';
import { juntar } from './docx/lerDocx.js';
import { familiaCss, POSICAO_K, lhTrechoCss, cssEfeitos } from './estilos.js';
import { textoVisivel } from './docx/xmlBruto.js';
import { tabelaParaPm, tabelaDePm, gradeDe } from './tabelaPm.js';
import { corDoAutor } from './revisaoModo.js';
import { vmlEditavel } from './figura.js'; /* v0.6.273 */
/** v0.6.146 (0.7.5c): o idioma do trecho (w:lang) e o "não verificar ortografia" (w:noProof) viram lang e spellcheck na tela */
export function idiomaDoTrecho(rPr) {
  const o = {};
  if (!rPr) return o;
  const l = /<w:lang\b[^>]*\sw:val="([A-Za-z]{2,3}(?:-[A-Za-z0-9]{2,8})?)"/.exec(rPr);
  if (l) o.lang = l[1];
  if (/<w:noProof(?:\s+w:val="(?:1|true|on)")?\s*\/>/.test(rPr)) o.spellcheck = 'false';
  return o;
}

/** v0.6.148 (0.7.6a): a marca de nota de rodapé ou de fim vira data-nota (f ou e) e data-nota-id; o número sai de um contador de CSS */
export function notaDaIlha(bruto) {
  const m = bruto && bruto.length < 400 ? /<w:(foot|end)noteReference\b[^>]*?\sw:id="(-?\d+)"/.exec(bruto) : null;
  return m ? { 'data-nota': m[1] === 'foot' ? 'f' : 'e', 'data-nota-id': m[2] } : {};
}

/* v0.6.109: a razão da linha simples de cada fonte (o editor mede no navegador e avisa aqui) */
let razaoLinha = null;
export const definirRazaoLinha = (f) => { razaoLinha = f; };

export const esquema = new Schema({
  nodes: {
    doc: { content: 'bloco+' },
    paragrafo: { group: 'bloco', content: 'inline*', attrs: { abre: { default: '<w:p>' }, pPr: { default: '' }, bruto: { default: '' }, assin: { default: '' } },
      toDOM: (n) => ['p', { class: 'dc-p', 'data-ppr': n.attrs.pPr }, 0],
      /* colar: de dentro do Vértice o formato do parágrafo vem junto; de fora, vira Normal. Nunca leva a identidade do Word (abre) */
      parseDOM: [{ tag: 'p.dc-p', getAttrs: (d) => ({ pPr: d.getAttribute('data-ppr') || '' }) }, { tag: 'p' }, { tag: 'li' }, { tag: 'h1' }, { tag: 'h2' }, { tag: 'h3' }, { tag: 'h4' }, { tag: 'div', priority: 1 }] },
    ilhaBloco: { group: 'bloco', atom: true, selectable: true, attrs: { bruto: {}, nome: {}, texto: { default: '' } }, leafText: (n) => n.attrs.texto,
      toDOM: (n) => ['div', { class: 'dc-ilha', 'data-ilha': n.attrs.nome, 'data-bruto': n.attrs.bruto, contenteditable: 'false' }, n.attrs.texto],
      parseDOM: [{ tag: 'div[data-bruto]', getAttrs: (d) => ({ bruto: d.getAttribute('data-bruto'), nome: d.getAttribute('data-ilha') || 'w:sdt', texto: d.textContent }) }] },
    /* v0.6.113 (0.7.1a): a tabela editável. O XML que o editor não mexe vai nos atributos (abre e cabeca: tblPr/tblGrid, trPr, tcPr);
       bordas, larguras e células juntas vêm da medida (decorações), igual à tabela desenhada na folha */
    tabela: { group: 'bloco', content: 'linha+', isolating: true, attrs: { abre: { default: '<w:tbl>' }, cabeca: { default: '' }, bruto: { default: '' }, assin: { default: '' } },
      toDOM: (n) => ['table', { class: 'dc-tab dc-tab-ed' }, ['colgroup', ...gradeDe(n.attrs.cabeca).map((w) => ['col', { style: `width:${w}pt` }])], ['tbody', 0]] },
    linha: { content: 'celula+', attrs: { abre: { default: '<w:tr>' }, cabeca: { default: '' }, antes: { default: '' }, fim: { default: '' } } /* v0.6.263: a caixa em volta (controle) */, toDOM: () => ['tr', 0] },
    celula: { content: '(paragrafo | ilhaBloco | tabela)+' /* v0.6.236: tabela dentro de tabela */, isolating: true, attrs: { abre: { default: '<w:tc>' }, cabeca: { default: '' }, antes: { default: '' }, fim: { default: '' } }, toDOM: () => ['td', 0] },
    text: { group: 'inline' },
    ilhaInline: { group: 'inline', inline: true, atom: true, attrs: { bruto: {}, nome: {}, texto: { default: '' }, velho: { default: null } }, leafText: (n) => n.attrs.texto,
      toDOM: (n) => ['span', { class: 'dc-ilha-i', 'data-ilha': n.attrs.nome, 'data-bruto': n.attrs.bruto, contenteditable: 'false', ...notaDaIlha(n.attrs.bruto) }, n.attrs.texto],
      parseDOM: [{ tag: 'span[data-bruto]', getAttrs: (d) => ({ bruto: d.getAttribute('data-bruto'), nome: d.getAttribute('data-ilha') || 'w:r', texto: d.textContent }) }] },
  },
  marks: {
    /* o formato de um trecho: o rPr original (vai para o .docx) e o estilo de tela calculado dele (css) */
    formato: { attrs: { rPr: {}, css: { default: '' } }, toDOM: (m) => ['span', { 'data-rpr': m.attrs.rPr, style: m.attrs.css, ...idiomaDoTrecho(m.attrs.rPr) }, 0], /* v0.6.146: idioma e "não verificar" (w:lang, w:noProof) para o corretor do navegador */
      parseDOM: [{ tag: 'span[data-rpr]', getAttrs: (d) => ({ rPr: d.getAttribute('data-rpr'), css: d.getAttribute('style') || '' }) }] },
    /* v0.6.145 (0.7.5b): alteração controlada (<w:ins>, <w:del>). Não se estende ao digitar do lado (inclusive: false): quem marca o
       texto novo é o Controlar Alterações. Como aparece depende do modo (classe no editor, CSS) */
    revisao: { attrs: { t: {}, id: { default: '' }, autor: { default: '' }, data: { default: '' }, ins: { default: null } /* v0.6.298: excluído por um, mas inserido antes por outro: { id, autor, data } */ }, inclusive: false,
      toDOM: (m) => ['span', { class: 'dc-rev dc-rev-' + m.attrs.t, 'data-rev': m.attrs.t, 'data-rev-autor': m.attrs.autor, style: '--rev-cor:' + corDoAutor(m.attrs.autor), title: (m.attrs.t === 'del' ? 'Excluído por ' : 'Inserido por ') + (m.attrs.autor || 'Autor') }, 0],
      parseDOM: [{ tag: 'span[data-rev]', getAttrs: (d) => ({ t: d.getAttribute('data-rev') === 'del' ? 'del' : 'ins', autor: d.getAttribute('data-rev-autor') || '' }) }] },
  },
});

/** estilo de tela de um trecho (o que o rPr muda por cima do parágrafo) */
export function cssDoTrecho(r, base) {
  let c = '';
  const letra = r.fonte !== base.fonte || r.pt !== base.pt; /* v0.6.324 (D-268): os dois juntos: o parágrafo na tela pode estar com a letra da marca ¶ (1 pt), e o título com outra fonte sumia */
  if (letra) c += `font-family:${familiaCss(r.fonte)};`;
  if (letra || r.posicao) c += `font-size:${r.posicao ? r.pt * POSICAO_K : r.pt}pt;`;
  if (!!r.negrito !== !!base.negrito) c += `font-weight:${r.negrito ? 700 : 400};`;
  if (!!r.italico !== !!base.italico) c += `font-style:${r.italico ? 'italic' : 'normal'};`;
  const deco = [r.sublinhado && 'underline', r.tachado && 'line-through'].filter(Boolean).join(' ');
  if (deco || base.sublinhado || base.tachado) c += `text-decoration:${deco || 'none'};`;
  if ((r.cor || '') !== (base.cor || '')) c += `color:${r.cor || '#000'};`;
  if (!!r.caps !== !!base.caps) c += `text-transform:${r.caps ? 'uppercase' : 'none'};`; /* v0.6.326 (D-300) */
  if (r.posicao) c += `vertical-align:${r.posicao};`;
  if (r.realce) c += `background-color:${r.realce};`;
  if (r.posicao) c += 'line-height:0;'; /* v0.6.325 (D-288): o sobrescrito e o subscrito não deixam a linha mais alta (como no Word e como a marca da nota) */
  else if (razaoLinha && (r.fonte !== base.fonte || r.pt !== base.pt)) c += `line-height:${lhTrechoCss(razaoLinha(r.fonte))};`;
  return c + cssEfeitos(r, base.oculto ? { ...base, oculto: false } : base); /* v0.6.326 (D-300) */
}


/** v0.6.273: o desenho antigo (VML) entra no formato que dá para editar, com o original guardado; sem mudança, é o original que volta (dePm) */
function ilhaDoModelo(i, s) { const novo = vmlEditavel(i.bruto); return s.nodes.ilhaInline.create({ bruto: novo || i.bruto, nome: i.nome, texto: textoVisivel(i.bruto), ...(novo ? { velho: { novo, orig: i.bruto } } : {}) }); }
/** o que a ilha leva para o arquivo */
export const brutoDaIlha = (f) => (f.attrs.velho && f.attrs.velho.novo === f.attrs.bruto ? f.attrs.velho.orig : f.attrs.bruto);
/** modelo do .docx → documento do ProseMirror (E: os estilos do arquivo, para o estilo de tela de cada trecho) */
export function paraPm(corpo, s = esquema, E = null) {
  const blocos = corpo.blocos.map(function bloco(b) {
    const rp = E && b.tipo === 'p' ? E.paragrafo(b.pPr, { semNumero: true }).r : null;
    if (b.tipo !== 'p' && b.nome === 'w:tbl') { const t = tabelaParaPm(b, s, bloco); if (t) return t; }
    if (b.tipo !== 'p') return s.nodes.ilhaBloco.create({ bruto: b.bruto, nome: b.nome, texto: b.texto });
    /* v0.6.109: o texto da ilha é refeito do XML (documentos guardados antes ficam com a regra nova) */
    const inl = b.itens.flatMap((i) => (i.tipo === 'ilha' ? [ilhaDoModelo(i, s)]
      : i.texto ? [s.text(i.texto, [...(i.rPr ? [s.marks.formato.create({ rPr: i.rPr, css: rp ? cssDoTrecho(E.trecho(rp, i.rPr), rp) : '' })] : []), ...(i.rev ? [s.marks.revisao.create(i.rev)] : [])])] : [])); /* v0.6.145: a alteração controlada */
    return s.nodes.paragrafo.create({ abre: b.abre, pPr: b.pPr, bruto: b.bruto, assin: b.assin }, inl);
  });
  return s.nodes.doc.create(null, blocos);
}

/** um nó parágrafo → parágrafo do modelo */
function paragrafoDePm(n) {
  const itens = [];
  n.forEach((f) => {
    if (f.isText) { const m = f.marks.find((x) => x.type.name === 'formato'), r = f.marks.find((x) => x.type.name === 'revisao'); itens.push({ tipo: 'texto', texto: f.text, rPr: m ? m.attrs.rPr : '', ...(r ? { rev: { t: r.attrs.t, id: r.attrs.id, autor: r.attrs.autor, data: r.attrs.data, ...(r.attrs.ins ? { ins: r.attrs.ins } : {}) } } : {}) }); }
    else itens.push({ tipo: 'ilha', bruto: brutoDaIlha(f), nome: f.attrs.nome, texto: f.attrs.texto });
  });
  return { tipo: 'p', abre: n.attrs.abre, pPr: n.attrs.pPr, bruto: n.attrs.bruto, assin: n.attrs.assin, itens: juntar(itens) };
}

/** documento do ProseMirror → corpo do modelo (antes e depois do corpo vêm do original) */
export function dePm(doc, original) {
  const blocos = [];
  doc.forEach((n) => {
    if (n.type.name === 'ilhaBloco') { blocos.push({ tipo: 'ilha', nome: n.attrs.nome, bruto: n.attrs.bruto, texto: n.attrs.texto }); return; }
    if (n.type.name === 'tabela') { blocos.push(tabelaDePm(n, paragrafoDePm)); return; }
    blocos.push(paragrafoDePm(n));
  });
  return { antes: original.antes, depois: original.depois, blocos };
}
