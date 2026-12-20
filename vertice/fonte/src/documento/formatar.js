/* Vértice Docs · Documento (v0.6.105, 2ª parte da v0.7.0): a formatação, como o Word grava.
   Cada botão vira uma mudança no XML do Word que o arquivo já tem:
   - trecho (fonte, tamanho, negrito, cor...): o <w:rPr> guardado na marca "formato" de cada pedaço de texto;
   - parágrafo (alinhamento, estilo, lista, recuo, espaço): o <w:pPr> do parágrafo;
   - página (margens, orientação, tamanho): o <w:sectPr> do fim do corpo.
   Só o que a pessoa mudou é tocado; o resto do XML continua como veio. Funções puras: recebem o estado, devolvem a transação. */
import { TextSelection } from 'prosemirror-state';
import { esquema, cssDoTrecho } from './esquema.js';
import { porRPr, porPPr, porSect, filhoXml, atributo, comAtributos, partes as partesDe } from './docx/propsXml.js';
import { estilosDoArquivo, idNormal, tipoDaLista } from './partesDoc.js';

import { TAMANHOS_DOC, MARGENS_DOC, PAPEIS_DOC } from './listasDoc.js';
import { CAIXAS } from './tabelaPm.js';
export * from './listasDoc.js';
const TAB = 708; /* parada de tabulação padrão (1,25 cm): o Aumentar recuo anda de uma em uma */

/* ---------- leitura ---------- */
const marcaDe = (marks) => marks.find((m) => m.type.name === 'formato');
export const rPrDe = (marks) => { const m = marcaDe(marks); return m ? m.attrs.rPr : ''; };
export const base = (E, p) => E.paragrafo(p.attrs.pPr, { semNumero: true });

/** os parágrafos da seleção: [{ node, pos }] */
export function paragrafosDa(state) {
  const out = [], vistos = new Set();
  for (const r of state.selection.ranges) /* v0.6.160: a seleção de vários trechos (Selecionar Texto com Formatação Semelhante) */
    state.doc.nodesBetween(r.$from.pos, r.$to.pos, (n, pos) => { if (n.type.name === 'paragrafo') { if (!vistos.has(pos)) { vistos.add(pos); out.push({ node: n, pos }); } return false; } return CAIXAS.has(n.type.name); }); /* v0.6.113: e os das células */
  return out.sort((a, b) => a.pos - b.pos);
}

/** os pedaços de texto da seleção, com o parágrafo de cada um: [{ de, ate, node, par }] */
function trechosDa(state) {
  const out = [];
  for (const { $from, $to } of state.selection.ranges) { const from = $from.pos, to = $to.pos; state.doc.nodesBetween(from, to, (n, pos, pai) => { if (n.isText) out.push({ de: Math.max(from, pos), ate: Math.min(to, pos + n.nodeSize), node: n, par: pai }); return true; }); } /* v0.6.160: vários trechos */
  return out;
}

/** como está o que o cursor (ou o começo da seleção) toca: para a faixa marcar os botões e mostrar fonte, tamanho e estilo */
export function estadoDoc(state, E, partes) {
  const { $from, empty } = state.selection;
  const par = $from.parent.type.name === 'paragrafo' ? $from.parent : null;
  if (!par) return {};
  const b = base(E, par);
  const ts = empty ? [] : trechosDa(state);
  const marks = empty ? (state.storedMarks || $from.marks()) : ts.length ? ts[0].node.marks : $from.marks();
  const r = E.trecho(b.r, rPrDe(marks));
  /* botão de ligar: só fica aceso se a seleção inteira tem aquilo */
  const todos = (k, v = true) => (ts.length ? ts.every((t) => (E.trecho(base(E, t.par).r, rPrDe(t.node.marks))[k] || false) === v) : (r[k] || false) === v);
  const estilos = estilosDoArquivo(partes('word/styles.xml'));
  const id = b.p.estilo, nome = (estilos.find((s) => s.id === id) || {}).nome || '';
  const estilo = id === idNormal(partes('word/styles.xml')) || nome.toLowerCase() === 'normal' ? 'normal' : /^heading [1-3]$/i.test(nome) ? 't' + nome.slice(-1) : 'outro';
  const numId = atributo(filhoXml(par.attrs.pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:numId', 'w:val');
  const lista = numId && numId !== '0' ? tipoDaLista(partes('word/numbering.xml'), numId) : null;
  const ilvl = Number(atributo(filhoXml(par.attrs.pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:ilvl', 'w:val') || 0);
  return {
    negrito: todos('negrito'), italico: todos('italico'), sublinhado: todos('sublinhado'), tachado: todos('tachado'),
    sub: todos('posicao', 'sub'), sup: todos('posicao', 'super'),
    fonte: r.fonte, pt: r.pt, cor: r.cor || '', realce: r.realce || '',
    alin: { both: 'justificar', center: 'centro', right: 'direita', end: 'direita' }[b.p.alin] || 'esquerda',
    estilo, lista, nivel: ilvl, numId, espacamento: b.p.linha && b.p.linha.tipo === 'auto' ? Math.round(b.p.linha.mult * 100) / 100 : null,
    antes: b.p.antes || 0, depois: b.p.depois || 0,
    par: b.p, /* v0.6.108: tudo do parágrafo, para a janela Parágrafo e os números do Layout */
    trecho: r, contorno: todos('contorno'), sombra: todos('sombra'), relevo: todos('relevo'), baixoRelevo: todos('baixoRelevo'), bordaCaractere: todos('borda'), sombreamentoCaractere: ts.length ? ts.every((t) => !!E.trecho(base(E, t.par).r, rPrDe(t.node.marks)).sombreamento) : !!r.sombreamento, /* v0.6.154: a janela Fonte e os efeitos */
  };
}

/* ---------- trechos ---------- */
/** muda o rPr de cada pedaço da seleção: muda(rPr, baseDoParagrafo) → rPr novo. Com o cursor parado, vale para o que for digitado. */
export function mudarTrechos(state, E, muda) {
  const tr = state.tr;
  const marca = (rPr, rp) => (rPr ? esquema.marks.formato.create({ rPr, css: cssDoTrecho(E.trecho(rp, rPr), rp) }) : null);
  if (state.selection.empty) {
    const { $from } = state.selection;
    if ($from.parent.type.name !== 'paragrafo') return null;
    const rp = base(E, $from.parent).r, marks = state.storedMarks || $from.marks();
    const m = marca(muda(rPrDe(marks), rp), rp);
    const outras = marks.filter((x) => x.type.name !== 'formato');
    return tr.setStoredMarks(m ? [...outras, m] : outras);
  }
  for (const t of trechosDa(state)) {
    const rp = base(E, t.par).r;
    const m = marca(muda(rPrDe(t.node.marks), rp), rp);
    if (m) tr.addMark(t.de, t.ate, m); else tr.removeMark(t.de, t.ate, esquema.marks.formato);
  }
  return tr;
}

/* liga ou desliga uma propriedade de ligar (negrito, itálico...): se o estilo já tem, desligar grava val="0" */
const ligaDesliga = (nome, chave, ligar, xmlLiga, xmlDesliga) => (rPr, rp) => porRPr(rPr, nome, ligar === !!rp[chave] ? null : (ligar ? xmlLiga : xmlDesliga));
export const NEGRITO = (ligar) => ligaDesliga('w:b', 'negrito', ligar, '<w:b/>', '<w:b w:val="0"/>');
export const ITALICO = (ligar) => ligaDesliga('w:i', 'italico', ligar, '<w:i/>', '<w:i w:val="0"/>');
export const SUBLINHADO = (ligar) => ligaDesliga('w:u', 'sublinhado', ligar, '<w:u w:val="single"/>', '<w:u w:val="none"/>');
export const TACHADO = (ligar) => ligaDesliga('w:strike', 'tachado', ligar, '<w:strike/>', '<w:strike w:val="0"/>');
export const POSICAO = (qual) => (rPr) => porRPr(rPr, 'w:vertAlign', qual ? `<w:vertAlign w:val="${qual === 'sub' ? 'subscript' : 'superscript'}"/>` : null);
export const FONTE = (f) => (rPr, rp) => porRPr(rPr, 'w:rFonts', f === rp.fonte ? null : `<w:rFonts w:ascii="${f}" w:hAnsi="${f}" w:cs="${f}"/>`);
export const TAMANHO = (pt) => (rPr, rp) => {
  const igual = Math.abs(pt - rp.pt) < 0.01, v = String(Math.round(pt * 2));
  return porRPr(porRPr(rPr, 'w:sz', igual ? null : `<w:sz w:val="${v}"/>`), 'w:szCs', igual ? null : `<w:szCs w:val="${v}"/>`);
};
/** aumentar (+1) ou diminuir (-1) pela lista do Word; passo: 1 ponto (Ctrl+] e Ctrl+[) */
export const CRESCER = (E, sentido, { umPonto = false } = {}) => (rPr, rp) => {
  const atual = E.trecho(rp, rPr).pt;
  const pt = umPonto ? Math.min(1638, Math.max(1, atual + sentido))
    : sentido > 0 ? (TAMANHOS_DOC.find((t) => t > atual + 0.01) ?? Math.ceil((atual + 10) / 10) * 10) : ([...TAMANHOS_DOC].reverse().find((t) => t < atual - 0.01) ?? Math.max(1, atual - 1));
  return TAMANHO(pt)(rPr, rp);
};
export const COR = (hex) => (rPr, rp) => porRPr(rPr, 'w:color', hex ? `<w:color w:val="${hex}"/>` : rp.cor ? '<w:color w:val="auto"/>' : null);
export const REALCE = (nome) => (rPr) => porRPr(rPr, 'w:highlight', nome ? `<w:highlight w:val="${nome}"/>` : null);
/* Limpar formatação do trecho: fica só o que não é aparência (idioma, revisão, estilo de caractere vai embora) */
export const SEM_FORMATO = () => (rPr) => { const p = partesDe(rPr, 'w:rPr'); const fica = p.itens.filter((x) => x.nome === 'w:lang' || x.nome === 'w:rPrChange' || x.nome === 'w:noProof'); return fica.length ? p.abre + fica.map((x) => x.xml).join('') + p.fecha : ''; };

/* ---------- parágrafos ---------- */
/** depois de mudar o formato do parágrafo, o estilo de tela de cada trecho é refeito (ele é calculado por cima do parágrafo) */
function refazerTrechos(tr, pos, par, E) {
  const rp = E.paragrafo(par.attrs.pPr, { semNumero: true }).r;
  par.forEach((f, off) => {
    const m = f.isText && marcaDe(f.marks);
    if (!m) return;
    const css = cssDoTrecho(E.trecho(rp, m.attrs.rPr), rp);
    if (css !== m.attrs.css) tr.addMark(pos + 1 + off, pos + 1 + off + f.nodeSize, esquema.marks.formato.create({ rPr: m.attrs.rPr, css }));
  });
}

/** muda o pPr de cada parágrafo: muda(pPr, { node, pos, i }) → pPr novo. lista: os parágrafos (padrão: os da seleção) */
export function mudarParagrafos(state, E, muda, lista = paragrafosDa(state)) {
  const tr = state.tr;
  lista.forEach(({ node, pos }, i) => {
    const pPr = muda(node.attrs.pPr, { node, pos, i });
    if (pPr === node.attrs.pPr) return;
    tr.setNodeMarkup(pos, null, { ...node.attrs, pPr });
    refazerTrechos(tr, pos, tr.doc.nodeAt(pos), E);
  });
  return tr;
}

export const ALINHAR = (E, jc) => (pPr) => {
  const doEstilo = E.paragrafo(porPPr(pPr, 'w:jc', null), { semNumero: true }).p.alin || 'left';
  return porPPr(pPr, 'w:jc', jc === doEstilo || (jc === 'left' && doEstilo === 'start') ? null : `<w:jc w:val="${jc}"/>`);
};
/** muda atributos de um filho do pPr (w:spacing, w:ind), criando o filho se não tiver */
const comAttr = (pPr, nome, mudar) => {
  const velho = filhoXml(pPr, 'w:pPr', nome) || `<${nome}/>`;
  const fim = velho.endsWith('/>') ? '' : velho.slice(velho.indexOf('>') + 1);
  const tag = comAtributos(velho.endsWith('/>') ? velho : velho.slice(0, velho.indexOf('>') + 1), mudar);
  const novo = fim ? tag + fim : tag.endsWith('/>') ? tag : tag.replace(/>$/, '/>');
  return porPPr(pPr, nome, /^<[\w:]+\s*\/?>$/.test(novo) ? null : novo);
};
export const ESPACAMENTO = (mult) => (pPr) => comAttr(pPr, 'w:spacing', { 'w:line': String(Math.round(240 * mult)), 'w:lineRule': 'auto' });
export const ESPACO = (lado, pt) => (pPr) => comAttr(pPr, 'w:spacing', lado === 'antes' ? { 'w:before': String(pt * 20), 'w:beforeAutospacing': null } : { 'w:after': String(pt * 20), 'w:afterAutospacing': null });
/** Aumentar/Diminuir recuo: a margem esquerda anda até a próxima parada de 1,25 cm */
export const RECUO = (E, sentido) => (pPr) => {
  const atual = Math.round((E.paragrafo(pPr, { semNumero: true }).p.esq || 0) * 20);
  const novo = sentido > 0 ? (Math.floor(atual / TAB) + 1) * TAB : Math.max(0, (Math.ceil(atual / TAB) - 1) * TAB);
  return comAttr(pPr, 'w:ind', { 'w:left': String(novo), 'w:start': null });
};
export const ESTILO = (id, normal) => (pPr) => porPPr(pPr, 'w:pStyle', id === normal ? null : `<w:pStyle w:val="${id}"/>`);
export const LISTA = (numId, nivel = null) => (pPr) => {
  if (!numId) return porPPr(pPr, 'w:numPr', null);
  const lv = nivel ?? Number(atributo(filhoXml(pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:ilvl', 'w:val') || 0);
  return porPPr(pPr, 'w:numPr', `<w:numPr><w:ilvl w:val="${lv}"/><w:numId w:val="${numId}"/></w:numPr>`);
};
export const NIVEL = (sentido) => (pPr) => {
  const np = filhoXml(pPr, 'w:pPr', 'w:numPr');
  if (!np) return pPr;
  const id = atributo(np, 'w:numPr', 'w:numId', 'w:val'), lv = Number(atributo(np, 'w:numPr', 'w:ilvl', 'w:val') || 0);
  return LISTA(id, Math.min(8, Math.max(0, lv + sentido)))(pPr);
};
/* ---------- v0.6.108: os números do Layout › Parágrafo e a janela Parágrafo ---------- */
const twips = (pt) => String(Math.round(pt * 20));
export const CM = 72 / 2.54; /* pontos num centímetro */
/** Recuo à esquerda ou à direita, em cm */
export const RECUO_CM = (lado, cm) => (pPr) => comAttr(pPr, 'w:ind', lado === 'esq' ? { 'w:left': twips(Math.max(-50, cm) * CM), 'w:start': null } : { 'w:right': twips(Math.max(-50, cm) * CM), 'w:end': null });
/* liga ou desliga (keepNext, keepLines, widowControl, pageBreakBefore, contextualSpacing): igual ao estilo não grava nada */
const ligaP = (E, pPr, nome, chave, ligar) => {
  const doEstilo = !!(E.paragrafo(porPPr(pPr, nome, null), { semNumero: true }).p[chave] ?? (chave === 'viuvas'));
  return porPPr(pPr, nome, ligar === doEstilo ? null : ligar ? `<${nome}/>` : `<${nome} w:val="0"/>`);
};
/** a janela Parágrafo: só o que a pessoa mudou (m) é gravado */
export const PARAGRAFO = (E, m) => (pPr0) => {
  let pPr = pPr0;
  if (m.alin) pPr = ALINHAR(E, m.alin)(pPr);
  if (m.esq != null) pPr = RECUO_CM('esq', m.esq)(pPr);
  if (m.dir != null) pPr = RECUO_CM('dir', m.dir)(pPr);
  if (m.especial) pPr = comAttr(pPr, 'w:ind', m.especial === 'primeira' ? { 'w:firstLine': twips(m.por * CM), 'w:hanging': null, 'w:firstLineChars': null, 'w:hangingChars': null }
    : m.especial === 'deslocamento' ? { 'w:hanging': twips(m.por * CM), 'w:firstLine': null, 'w:firstLineChars': null, 'w:hangingChars': null } : { 'w:firstLine': null, 'w:hanging': null, 'w:firstLineChars': null, 'w:hangingChars': null });
  if (m.antes != null) pPr = comAttr(pPr, 'w:spacing', { 'w:before': twips(m.antes), 'w:beforeAutospacing': null, 'w:beforeLines': null });
  if (m.depois != null) pPr = comAttr(pPr, 'w:spacing', { 'w:after': twips(m.depois), 'w:afterAutospacing': null, 'w:afterLines': null });
  if (m.entre) {
    const [line, rule] = m.entre === 'simples' ? [240, 'auto'] : m.entre === '1,5' ? [360, 'auto'] : m.entre === 'duplo' ? [480, 'auto'] : m.entre === 'multiplos' ? [Math.round(240 * m.em), 'auto']
      : [Math.round(m.em * 20), m.entre === 'exatamente' ? 'exact' : 'atLeast'];
    pPr = comAttr(pPr, 'w:spacing', { 'w:line': String(line), 'w:lineRule': rule });
  }
  for (const [k, nome] of [['contextual', 'w:contextualSpacing'], ['viuvas', 'w:widowControl'], ['manterProx', 'w:keepNext'], ['manterLinhas', 'w:keepLines'], ['quebraAntes', 'w:pageBreakBefore'],
    ['espelhar', 'w:mirrorIndents'], ['semNumLinha', 'w:suppressLineNumbers'], ['semHifen', 'w:suppressAutoHyphens'], ['rtl', 'w:bidi']]) { /* v0.6.155: Espelhar recuos, Suprimir números de linha, Não hifenizar e a direção */
    if (m[k] != null) pPr = ligaP(E, pPr, nome, k, m[k]);
  }
  if (m.nivelTopico != null) pPr = porPPr(pPr, 'w:outlineLvl', Number(m.nivelTopico) >= 9 ? null : `<w:outlineLvl w:val="${Number(m.nivelTopico)}"/>`); /* v0.6.155: Nível do tópico (9 = Corpo de Texto) */
  if (m.recolhido != null) pPr = porPPr(pPr, 'w15:collapsed', m.recolhido ? '<w15:collapsed xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml"/>' : null); /* v0.6.211: Recolhido por padrão (o Word abre o título recolhido) */
  if (m.ajusteApertado != null) pPr = porPPr(pPr, 'w:textboxTightWrap', m.ajusteApertado ? `<w:textboxTightWrap w:val="${m.ajusteApertado}"/>` : null); /* v0.6.211: Opções de caixa de texto › Ajuste apertado */
  return pPr;
};

/* Limpar formatação do parágrafo: volta ao Normal (fica só a seção, se o parágrafo fecha uma) */
export const PARAGRAFO_NORMAL = () => (pPr) => { const s = filhoXml(pPr, 'w:pPr', 'w:sectPr'); return s ? `<w:pPr>${s}</w:pPr>` : ''; };

/* ---------- quebra de página (Ctrl+Enter): como o Word 2013 em diante, a quebra fica no fim do parágrafo e o texto segue no seguinte ---------- */
export const QUEBRA_XML = '<w:r><w:br w:type="page"/></w:r>';
export const ehQuebra = (n) => n && n.type.name === 'ilhaInline' && /<w:br\b[^>]*w:type="page"/.test(n.attrs.bruto);
export function quebraDePagina(state, { branca = false } = {}) {
  let tr = state.tr;
  if (!state.selection.empty) tr = tr.deleteSelection();
  const { $from } = tr.selection;
  if ($from.parent.type.name !== 'paragrafo') return null;
  const par = $from.parent;
  const quebra = () => esquema.nodes.ilhaInline.create({ bruto: QUEBRA_XML, nome: 'w:r', texto: '' });
  const novo = (p) => ({ type: esquema.nodes.paragrafo, attrs: { ...p.attrs, bruto: '', assin: '', abre: '<w:p>' } });
  let pos = $from.pos;
  tr.insert(pos, quebra()); pos += 1;
  tr.split(pos, 1, [novo(par)]); pos += 2;
  if (branca) { tr.insert(pos, quebra()); pos += 1; tr.split(pos, 1, [novo(par)]); pos += 2; }
  return tr.setSelection(TextSelection.create(tr.doc, pos)).scrollIntoView();
}

/* ---------- página: o <w:sectPr> do fim do corpo ---------- */
export function sectPos(doc) {
  let achado = null;
  doc.forEach((n, pos) => { if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr') achado = { node: n, pos }; });
  return achado;
}
const tagDe = (s, nome) => filhoXml(s, 'w:sectPr', nome);
export function sectCom(bruto, { papel, orientacao, margens, valores }) {
  let s = bruto || '<w:sectPr/>';
  const pgSz = tagDe(s, 'w:pgSz') || '<w:pgSz w:w="11906" w:h="16838"/>';
  const pgMar = tagDe(s, 'w:pgMar') || '<w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/>';
  const num = (t, a, pad) => Number((new RegExp(`\\s${a}="(-?\\d+)"`).exec(t) || [])[1] ?? pad);
  let w = num(pgSz, 'w:w', 11906), h = num(pgSz, 'w:h', 16838);
  const deitada = w > h;
  let m = { t: num(pgMar, 'w:top', 1417), r: num(pgMar, 'w:right', 1701), b: num(pgMar, 'w:bottom', 1417), l: num(pgMar, 'w:left', 1701) };
  if (papel) { const p = PAPEIS_DOC[papel]; [w, h] = deitada ? [p.h, p.w] : [p.w, p.h]; }
  if (orientacao && (orientacao === 'paisagem') !== deitada) {
    [w, h] = [h, w];
    /* o Word gira as margens junto com a folha */
    m = orientacao === 'paisagem' ? { t: m.l, r: m.t, b: m.r, l: m.b } : { t: m.r, r: m.b, b: m.l, l: m.t };
  }
  if (margens) { const g = MARGENS_DOC[margens]; m = { t: g.t, r: g.r, b: g.b, l: g.l }; }
  /* v0.6.108: a janela Configurar Página manda os números (em twips) */
  const extra = {};
  if (valores) {
    if (valores.margens) m = { ...m, ...valores.margens };
    if (valores.w && valores.h) [w, h] = [valores.w, valores.h];
    if (valores.cab != null) extra['w:header'] = String(valores.cab);
    if (valores.rod != null) extra['w:footer'] = String(valores.rod);
  }
  const novaSz = comAtributos(pgSz, { 'w:w': String(w), 'w:h': String(h), 'w:orient': w > h ? 'landscape' : null });
  const novaMar = comAtributos(pgMar, { 'w:top': String(m.t), 'w:right': String(m.r), 'w:bottom': String(m.b), 'w:left': String(m.l), ...extra });
  s = porSect(porSect(s, 'w:pgSz', novaSz), 'w:pgMar', novaMar);
  if (valores && valores.vAlign) s = porSect(s, 'w:vAlign', valores.vAlign === 'top' ? null : `<w:vAlign w:val="${valores.vAlign}"/>`); /* v0.6.157: Alinhamento vertical */
  if (valores && valores.bidi != null) s = porSect(s, 'w:bidi', valores.bidi ? '<w:bidi/>' : null); /* v0.6.169 (0.8.1a): Direção da seção */
  if (valores && valores.grade) { /* v0.6.169: Grade do documento (linhas por página e caracteres por linha) */
    const g = valores.grade, util = (h || 16838) - (m.t || 0) - (m.b || 0), largUtil = (w || 11906) - (m.l || 0) - (m.r || 0);
    const pitch = g.linhas > 0 ? Math.max(1, Math.floor(util / g.linhas)) : 360, cs = g.chars > 0 ? Math.floor((largUtil / 20 / g.chars - 10.5) * 4096) : 0;
    s = porSect(s, 'w:docGrid', g.tipo === 'nenhuma' ? '<w:docGrid w:linePitch="360"/>' : `<w:docGrid w:type="${g.tipo}" w:linePitch="${pitch}"${g.tipo === 'lines' ? '' : ` w:charSpace="${cs}"`}/>`);
  }
  return s;
}
/** o que a página é hoje: { papel, orientacao, margens } (as chaves das listas, ou '' se for outro) */
export function paginaAtual(bruto) {
  const s = bruto || '';
  const n = (nome, a) => Number(atributo(s, 'w:sectPr', nome, a));
  const w = n('w:pgSz', 'w:w') || 11906, h = n('w:pgSz', 'w:h') || 16838;
  const [cw, ch] = w > h ? [h, w] : [w, h];
  const papel = (Object.entries(PAPEIS_DOC).find(([, p]) => Math.abs(p.w - cw) < 30 && Math.abs(p.h - ch) < 30) || [''])[0];
  const m = { t: n('w:pgMar', 'w:top'), r: n('w:pgMar', 'w:right'), b: n('w:pgMar', 'w:bottom'), l: n('w:pgMar', 'w:left') };
  const margens = (Object.entries(MARGENS_DOC).find(([, g]) => ['t', 'r', 'b', 'l'].every((k) => Math.abs(g[k] - m[k]) < 15)) || [''])[0];
  return { papel, orientacao: w > h ? 'paisagem' : 'retrato', margens, w, h, m, cab: n('w:pgMar', 'w:header') || 708, rod: n('w:pgMar', 'w:footer') || 708, vAlign: (/<w:vAlign\b[^>]*w:val="(\w+)"/.exec(s) || [])[1] || 'top', ...gradeEDirecao(s, w, h, m) };
}
/** v0.6.169 (0.8.1a): a Grade do documento (tipo, linhas por página, caracteres por linha) e a Direção da seção do sectPr */
function gradeEDirecao(s, w, h, m) {
  const g = /<w:docGrid\b([^>]*)\/?>/.exec(s), a = (n) => (g ? (new RegExp(`w:${n}="(-?\\d+)"`).exec(g[1]) || [])[1] : null);
  const tipo = (g && (/w:type="(\w+)"/.exec(g[1]) || [])[1]) || 'nenhuma', pitch = Number(a('linePitch') || 360), cs = Number(a('charSpace') || 0);
  const util = h - (m.t || 0) - (m.b || 0), largUtil = w - (m.l || 0) - (m.r || 0);
  const bi = /<w:bidi\b([^>]*)\/?>/.exec(s);
  return { grade: { tipo: tipo === 'default' ? 'nenhuma' : tipo, linhas: Math.max(1, Math.floor(util / pitch)), chars: Math.max(1, Math.floor(largUtil / 20 / (10.5 + cs / 4096))) }, bidi: !!bi && !/w:val="(0|false|off)"/.test(bi[1]) };
}
