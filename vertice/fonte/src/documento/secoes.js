/* Vértice Docs · Documento (v0.6.138, 0.7.2e): seções e colunas, como no Word.
   - uma seção acaba num parágrafo que tem <w:sectPr> no pPr; a última é o <w:sectPr> do fim do corpo;
   - <w:type> diz como a seção COMEÇA: nextPage (padrão), continuous, evenPage, oddPage, nextColumn;
   - <w:cols> diz as colunas: w:num, w:space, w:sep (linha entre) e, com w:equalWidth="0", um <w:col w:w w:space> por coluna.
   Só regras e XML (sem navegador): os testes de regra usam daqui. */
import { TextSelection, Plugin } from 'prosemirror-state';
import { filhoXml, atributo, porSect, porPPr } from './docx/propsXml.js';
import { filhos } from './docx/xmlBruto.js';

const TW = 20; /* twips por pt */
export const TIPOS_SECAO = { proxima: 'nextPage', continua: 'continuous', par: 'evenPage', impar: 'oddPage' };
export const NOME_SECAO = { nextPage: 'Próxima Página', continuous: 'Contínua', evenPage: 'Página Par', oddPage: 'Página Ímpar', nextColumn: 'Próxima Coluna' };

/** o <w:sectPr> de dentro de um pPr ('' se o parágrafo não fecha seção) */
export const sectDoPPr = (pPr) => (pPr && pPr.includes('<w:sectPr') ? filhoXml(pPr, 'w:pPr', 'w:sectPr') : '');
/** como a seção começa */
export const tipoDaSecao = (sect) => atributo(sect || '<w:sectPr/>', 'w:sectPr', 'w:type', 'w:val') || 'nextPage';

/** as seções do corpo do modelo: [{ ini, fim, sect }] (índices dos blocos, fim incluso) */
export function secoesDoCorpo(blocos) {
  const out = [];
  let ini = 0;
  blocos.forEach((b, i) => {
    const s = b.tipo === 'p' ? sectDoPPr(b.pPr) : b.nome === 'w:sectPr' ? b.bruto : '';
    if (s) { out.push({ ini, fim: i, sect: s }); ini = i + 1; }
  });
  if (!out.length || ini < blocos.length) out.push({ ini, fim: blocos.length - 1, sect: out.length ? out[out.length - 1].sect : '' });
  return out;
}

/** as colunas da seção, em pt, para um texto de "larguraTexto" pt: { num, espaco, linha, iguais, w: [], x: [], esp: [] } */
/** v0.6.169: a seção é da direita para a esquerda? (w:bidi no sectPr) */
export const secaoRtl = (sect) => { const c = filhoXml(sect || '<w:sectPr/>', 'w:sectPr', 'w:bidi'); return !!c && !/w:val="(0|false|off)"/.test(c); };
export function lerColunas(sect, larguraTexto) {
  const c = filhoXml(sect || '<w:sectPr/>', 'w:sectPr', 'w:cols');
  const abre = c ? c.slice(0, c.indexOf('>') + 1) : '';
  const at = (a) => (new RegExp(`\\s${a}="([^"]*)"`).exec(abre) || [])[1];
  const num = Math.max(1, Math.min(45, Number(at('w:num')) || 1));
  const espaco = at('w:space') != null ? Number(at('w:space')) / TW : 36;
  const linha = /^(1|true|on)$/.test(at('w:sep') || '');
  const iguais = !/^(0|false|off)$/.test(at('w:equalWidth') || '');
  const lista = c ? filhos(c).flatMap((r) => (r.vazio ? [] : filhos(c, r.dentroIni, r.dentroFim))).filter((f) => f.nome === 'w:col').map((f) => {
    const t = c.slice(f.ini, f.fim), a = (n) => Number((new RegExp(`\\s${n}="(\\d+)"`).exec(t) || [])[1] || 0) / TW;
    return { w: a('w:w'), esp: a('w:space') };
  }) : [];
  let w, esp;
  if (num > 1 && !iguais && lista.length >= num) {
    w = lista.slice(0, num).map((x) => x.w); esp = lista.slice(0, num).map((x, i) => (i < num - 1 ? x.esp : 0));
    const soma = w.reduce((s, v) => s + v, 0) + esp.reduce((s, v) => s + v, 0);
    if (soma > larguraTexto + 0.5 && soma > 0) { const k = larguraTexto / soma; w = w.map((v) => v * k); esp = esp.map((v) => v * k); }
  } else {
    const cada = num > 1 ? Math.max(18, (larguraTexto - espaco * (num - 1)) / num) : larguraTexto;
    w = Array(num).fill(cada); esp = Array(num).fill(num > 1 ? espaco : 0); esp[num - 1] = 0;
  }
  const x = []; let p = 0;
  for (let i = 0; i < num; i++) { x.push(Math.round(p * 100) / 100); p += w[i] + esp[i]; }
  /* v0.6.169 (0.8.1a): Direção da seção da direita para a esquerda (w:bidi): a 1.ª coluna fica à direita, como no Word */
  const rtl = secaoRtl(sect);
  if (rtl) for (let i = 0; i < num; i++) x[i] = Math.round((larguraTexto - x[i] - w[i]) * 100) / 100;
  return { num, espaco, linha, iguais: iguais || num === 1, w: w.map((v) => Math.round(v * 100) / 100), x, esp, rtl };
}

/** as colunas prontas do Word (Layout › Colunas) para um texto de larguraTw twips */
export function colunasProntas(qual, larguraTw, espacoTw = 708) {
  if (qual === 'uma') return { num: 1, espaco: espacoTw };
  if (qual === 'duas') return { num: 2, espaco: espacoTw };
  if (qual === 'tres') return { num: 3, espaco: espacoTw };
  /* Esquerda e Direita: duas colunas, a estreita com cerca de 30% do espaço que sobra (como o Word) */
  const resto = larguraTw - espacoTw, estreita = Math.round(resto * 0.3), larga = resto - estreita;
  if (qual === 'esquerda') return { num: 2, espaco: espacoTw, iguais: false, larguras: [estreita, larga], espacos: [espacoTw, 0] };
  if (qual === 'direita') return { num: 2, espaco: espacoTw, iguais: false, larguras: [larga, estreita], espacos: [espacoTw, 0] };
  return null;
}

/** <w:cols> de { num, espaco (tw), linha, iguais, larguras [tw], espacos [tw] } */
export function xmlColunas(o) {
  const num = Math.max(1, Math.min(13, o.num | 0 || 1)), esp = Math.max(0, Math.round(o.espaco ?? 708));
  const a = `${num > 1 ? ` w:num="${num}"` : ''}${o.linha && num > 1 ? ' w:sep="1"' : ''} w:space="${esp}"`;
  if (num > 1 && o.iguais === false && o.larguras && o.larguras.length >= num) {
    const cols = o.larguras.slice(0, num).map((w, i) => `<w:col w:w="${Math.round(w)}"${i < num - 1 ? ` w:space="${Math.round((o.espacos && o.espacos[i]) ?? esp)}"` : ''}/>`).join('');
    return `<w:cols${a} w:equalWidth="0">${cols}</w:cols>`;
  }
  return `<w:cols${a}/>`;
}
export const comColunas = (sect, o) => porSect(sect || '<w:sectPr/>', 'w:cols', xmlColunas(o));
/** o que está nas colunas da seção em twips (para a janela Mais Colunas): { num, espaco, linha, iguais, larguras, espacos } */
export function colunasEmTw(sect, larguraTw) {
  const c = lerColunas(sect, larguraTw / TW);
  return { num: c.num, espaco: Math.round(c.espaco * TW), linha: c.linha, iguais: c.iguais, larguras: c.w.map((v) => Math.round(v * TW)), espacos: c.esp.map((v) => Math.round(v * TW)) };
}
/** qual pronta é (para marcar no menu): 'uma', 'duas', 'tres', 'esquerda', 'direita' ou '' */
export function qualPronta(sect, larguraTw) {
  const c = colunasEmTw(sect, larguraTw);
  if (c.num === 1) return 'uma';
  if (c.iguais) return c.num === 2 ? 'duas' : c.num === 3 ? 'tres' : '';
  if (c.num === 2) return c.larguras[0] < c.larguras[1] ? 'esquerda' : 'direita';
  return '';
}

/* ---------- no ProseMirror ---------- */

/** o índice (no doc) do bloco de cima onde está a posição */
const blocoDe = (doc, pos) => doc.resolve(Math.min(pos, doc.content.size)).index(0);

/** a seção que vale num bloco do doc: { node, pos, emParagrafo, sect } (o 1º parágrafo com sectPr dali para baixo, ou o do fim) */
export function secaoDoBloco(doc, indice) {
  let pos = 0, achado = null;
  for (let i = 0; i < doc.childCount; i++) {
    const n = doc.child(i);
    if (i >= indice && !achado) {
      if (n.type.name === 'paragrafo' && sectDoPPr(n.attrs.pPr)) achado = { node: n, pos, emParagrafo: true, sect: sectDoPPr(n.attrs.pPr), indice: i };
      else if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr') achado = { node: n, pos, emParagrafo: false, sect: n.attrs.bruto, indice: i };
    }
    pos += n.nodeSize;
  }
  return achado;
}
/** todas as seções do doc, em ordem: [{ node, pos, emParagrafo, sect, indice }] */
export function todasAsSecoes(doc) {
  const out = [];
  doc.forEach((n, pos, i) => {
    if (n.type.name === 'paragrafo' && sectDoPPr(n.attrs.pPr)) out.push({ node: n, pos, emParagrafo: true, sect: sectDoPPr(n.attrs.pPr), indice: i });
    else if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr') out.push({ node: n, pos, emParagrafo: false, sect: n.attrs.bruto, indice: i });
  });
  return out;
}
/** a seção do cursor */
export const secaoDoCursor = (state) => secaoDoBloco(state.doc, blocoDe(state.doc, state.selection.from));

/** troca o sectPr de uma seção achada (no parágrafo ou no fim) */
export function porSecao(tr, s, novoSect) {
  if (s.emParagrafo) tr.setNodeMarkup(s.pos, null, { ...s.node.attrs, pPr: porPPr(s.node.attrs.pPr || '<w:pPr/>', 'w:sectPr', novoSect) });
  else tr.setNodeMarkup(s.pos, null, { ...s.node.attrs, bruto: novoSect });
  return tr;
}

/** quebra que fica no fim do parágrafo (como a de página do Word 2013 em diante): Coluna */
export const QUEBRA_COLUNA_XML = '<w:r><w:br w:type="column"/></w:r>';
/** Quebra Automática de Texto: o texto continua na linha de baixo, abaixo das imagens com texto em volta */
export const QUEBRA_TEXTO_XML = '<w:r><w:br w:type="textWrapping" w:clear="all"/></w:r>';
export const ehQuebraColuna = (n) => n && n.type.name === 'ilhaInline' && /<w:br\b[^>]*w:type="column"/.test(n.attrs.bruto);
export const ehQuebraTexto = (bruto) => /<w:br\b[^>]*w:clear="(all|left|right)"/.test(bruto || '');

function dividirCom(state, esquema, ilha) {
  let tr = state.tr;
  if (!state.selection.empty) tr = tr.deleteSelection();
  const { $from } = tr.selection;
  if ($from.parent.type.name !== 'paragrafo' || $from.depth !== 1) return null;
  const par = $from.parent;
  let pos = $from.pos;
  if (ilha) { tr.insert(pos, ilha); pos += 1; }
  tr.split(pos, 1, [{ type: esquema.nodes.paragrafo, attrs: { ...par.attrs, bruto: '', assin: '', abre: '<w:p>' } }]);
  return { tr, pos: pos + 2, par };
}

/** Layout › Quebras › Coluna (Ctrl+Shift+Enter) */
export function quebraDeColuna(state, esquema) {
  const r = dividirCom(state, esquema, esquema.nodes.ilhaInline.create({ bruto: QUEBRA_COLUNA_XML, nome: 'w:r', texto: '' }));
  return r && r.tr.setSelection(TextSelection.create(r.tr.doc, r.pos)).scrollIntoView();
}
/** Layout › Quebras › Quebra Automática de Texto */
export function quebraDeTexto(state, esquema) {
  if (state.selection.$from.parent.type.name !== 'paragrafo') return null;
  return state.tr.replaceSelectionWith(esquema.nodes.ilhaInline.create({ bruto: QUEBRA_TEXTO_XML, nome: 'w:r', texto: '\n' }), false).scrollIntoView();
}

/** Layout › Quebras de Seção: o parágrafo do cursor se divide; a parte de cima fecha uma seção com uma cópia da seção de agora
    (margens, papel, colunas, cabeçalho), e a de baixo começa do jeito pedido (tipo: 'nextPage', 'continuous', 'evenPage', 'oddPage') */
export function quebraDeSecao(state, esquema, tipo) {
  if (!Object.values(TIPOS_SECAO).includes(tipo)) return null;
  const { $from } = state.selection;
  if ($from.parent.type.name !== 'paragrafo' || $from.depth !== 1) return null; /* na tabela, não (como no Word) */
  const s = secaoDoCursor(state);
  const atual = s ? s.sect : '<w:sectPr/>';
  const novoBaixo = porSect(atual, 'w:type', tipo === 'nextPage' ? null : `<w:type w:val="${tipo}"/>`);
  const proprio = s && s.emParagrafo && s.indice === $from.index(0); /* o cursor está no parágrafo que já fecha a seção */
  let tr = state.tr;
  if (s && !proprio) porSecao(tr, s, novoBaixo);
  if (!state.selection.empty) tr = tr.deleteSelection();
  const $f = tr.selection.$from, par = $f.parent;
  const pPrCima = porPPr(par.attrs.pPr || '<w:pPr/>', 'w:sectPr', atual);
  const pPrBaixo = proprio ? porPPr(par.attrs.pPr, 'w:sectPr', novoBaixo) : par.attrs.pPr;
  const pos = $f.pos;
  tr.split(pos, 1, [{ type: esquema.nodes.paragrafo, attrs: { ...par.attrs, pPr: pPrBaixo, bruto: '', assin: '', abre: '<w:p>' } }]);
  tr.setNodeMarkup(tr.doc.resolve(pos).before(1), null, { ...par.attrs, pPr: pPrCima });
  return tr.setSelection(TextSelection.create(tr.doc, pos + 2)).scrollIntoView();
}

/** as colunas de agora valem para a seção do cursor (Layout › Colunas, como no Word: "Aplicar a: Esta seção") */
export function colunasNaSecao(state, o) {
  const s = secaoDoCursor(state);
  if (!s) { /* v0.6.143 (Grok 3): documento sem o <w:sectPr> do fim (vinha de Selecionar Tudo + Delete): cria o da página padrão, como o Word */
    const tr = state.tr.insert(state.doc.content.size, state.schema.nodes.ilhaBloco.create({ bruto: SECT_PADRAO, nome: 'w:sectPr', texto: '' }));
    const s2 = secaoDoCursor(tr);
    return s2 ? porSecao(tr, s2, comColunas(s2.sect, o)) : null;
  }
  const novo = comColunas(s.sect, o);
  if (novo === s.sect) return state.tr;
  return porSecao(state.tr, s, novo);
}

/** a quebra de seção some (Delete/Backspace na marca): as duas seções viram uma, com o formato da de baixo, como no Word */
export function tirarQuebraSecao(tr, pos, node) {
  return tr.setNodeMarkup(pos, null, { ...node.attrs, pPr: porPPr(node.attrs.pPr, 'w:sectPr', null) });
}

/** todas as seções com a mesma página (até a v0.6.139 margens, papel e orientação mudam o documento inteiro) */
export function emTodasAsSecoes(tr, doc, f) {
  for (const s of todasAsSecoes(doc)) { const novo = f(s.sect); if (novo !== s.sect) porSecao(tr, { ...s, node: tr.doc.nodeAt(s.pos) }, novo); }
  return tr;
}

/** Backspace no começo do parágrafo logo depois de uma quebra de seção: a quebra some (as duas seções viram uma, como no Word) */
export function apagarSecao(s, d, noComeco) {
  if (!noComeco()) return false;
  const $f = s.selection.$from;
  if ($f.depth !== 1) return false;
  const i = $f.index(0);
  if (i === 0) return false;
  const antes = s.doc.child(i - 1);
  if (antes.type.name !== 'paragrafo' || !sectDoPPr(antes.attrs.pPr)) return false;
  if (d) d(tirarQuebraSecao(s.tr, $f.before(1) - antes.nodeSize, antes).scrollIntoView());
  return true;
}

export const qualColuna = (st, larguraTw) => { const s = secaoDoCursor(st); return qualPronta(s ? s.sect : '', larguraTw); };

/* v0.6.143 (Grok 3): a página do documento (o <w:sectPr> do fim do corpo) não se apaga junto com o texto. Selecionar Tudo + Delete
   levava o sectPr e, depois disso, Colunas, Margens e Orientação não tinham onde gravar. O Word também guarda a página. */
export const SECT_PADRAO = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/><w:cols w:space="708"/><w:docGrid w:linePitch="360"/></w:sectPr>';
const sectFinal = (doc) => { const n = doc.lastChild; return n && n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr' ? n : null; };
const temSectSolto = (doc) => { let t = false; doc.forEach((n) => { if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr') t = true; }); return t; };
export const guardaSecaoFinal = new Plugin({
  appendTransaction(trs, velho, novo) {
    if (!trs.some((t) => t.docChanged)) return null;
    const antes = sectFinal(velho.doc);
    if (!antes || temSectSolto(novo.doc)) return null;
    return novo.tr.insert(novo.doc.content.size, antes); /* entra no mesmo passo do Desfazer */
  },
});
