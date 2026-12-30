/* Vértice Docs · Documento (v0.6.115, 2ª parte da v0.7.1): o Layout da Tabela do Word.
   Selecionar (célula, coluna, linha, tabela), inserir linhas e colunas (acima, abaixo, à esquerda, à direita),
   excluir (colunas, linhas, tabela), mesclar e dividir células, dividir tabela. Cada um é um passo só no Desfazer.
   As células escolhidas (de uma célula até outra, arrastando ou pelo Selecionar) ficam pintadas; Delete limpa o texto delas. */
import { Plugin, PluginKey, TextSelection } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import * as G from './tabelaGrade.js';
import { lerLook, comLook, comEstilo, OPCOES_LOOK, comFundo, comBordas, ladosDaBorda, noTrPr, temCabecalho, noTcPr, noTblPr, comMargens, direcaoDe, PROXIMA_DIRECAO } from './estilosTabela.js';

/** a tabela da seleção: { pos, t, g, q (retângulo), varias (a seleção vai de uma célula a outra) } ou null */
export function tabelaDaSelecao(state) {
  const cel = ($p) => { for (let d = $p.depth; d > 1; d--) if ($p.node(d).type.name === 'celula') return { pos: $p.before(d), tabPos: $p.before(d - 2), t: $p.node(d - 2) }; return null; };
  const h = cel(state.selection.$head);
  if (!h) return null;
  const a0 = cel(state.selection.$anchor), a = a0 && a0.tabPos === h.tabPos ? a0 : h;
  const g = G.lerGrade(h.t);
  const q = G.retangulo(g, a.pos - h.tabPos, h.pos - h.tabPos);
  return q && { pos: h.tabPos, t: h.t, g, q, varias: a.pos !== h.pos };
}

const textoDe = (doc, abs, lado) => { const n = doc.nodeAt(abs); return TextSelection.findFrom(doc.resolve(lado < 0 ? abs + 1 : abs + n.nodeSize - 1), lado < 0 ? 1 : -1, true); };
/** escolhe de uma célula (posição relativa à tabela) até outra */
function escolher(state, pos, de, ate) {
  const a = textoDe(state.doc, pos + de, -1), b = textoDe(state.doc, pos + ate, 1);
  return a && b ? state.tr.setSelection(TextSelection.create(state.doc, a.anchor, b.head)) : null;
}

/** troca a tabela pela grade nova (null: a tabela sai) e põe o cursor na célula (r, c) */
function trocar(state, i, g, r, c) {
  const tr = state.tr;
  if (!g) {
    tr.delete(i.pos, i.pos + i.t.nodeSize);
    return tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(i.pos, tr.doc.content.size)))).scrollIntoView();
  }
  const nova = G.montarTabela(state.schema, g, i.t.attrs);
  tr.replaceWith(i.pos, i.pos + i.t.nodeSize, nova);
  const rel = G.posNaGrade(nova, Math.max(0, Math.min(r, nova.childCount - 1)), Math.max(0, Math.min(c, g.W.length - 1)));
  if (rel != null) tr.setSelection(TextSelection.near(tr.doc.resolve(i.pos + rel + 1)));
  return tr.scrollIntoView();
}

export const AVISO_TORTA = 'Esta tabela veio do Word com linhas de tamanhos diferentes; as linhas dela não batem com as colunas, e o Vértice não mexe nelas (o texto pode ser mudado).';

/** os comandos; devolvem { tr } ou { aviso } */
export function comandoTabela(state, id, v, { estiloId, alturas, alinharPar, largura, naturais, caneta } = {}) {
  const i = tabelaDaSelecao(state);
  if (!i) return { aviso: 'Ponha o cursor numa tabela.' };
  const { g, q, t } = i, ultR = t.childCount - 1, ultC = g.W.length - 1;
  const cobre = (r, c) => G.posNaGrade(t, r, c);
  if (id === 'tabelaDoc.selecionar') {
    const de = { celula: [i.q.celAtual && G.posNaGrade(t, i.q.linhaAtual, q.celAtual.c0), null], linha: [cobre(q.r0, 0), cobre(q.r1, ultC)], coluna: [cobre(0, q.c0), cobre(ultR, q.c1)], tabela: [cobre(0, 0), cobre(ultR, ultC)] }[v];
    if (!de) return {};
    const tr = escolher(state, i.pos, de[0], de[1] ?? de[0]);
    return tr ? { tr } : {};
  }
  if (id === 'tabelaDoc.excluir' && v === 'tabela') return { tr: trocar(state, i, null) };
  /* v0.6.117: Design da Tabela. Estilo e opções mudam só a cabeça da tabela (tblPr); a seleção fica onde estava */
  const cabeca = (nova) => ({ tr: state.tr.setNodeMarkup(i.pos, null, { ...t.attrs, cabeca: nova }) });
  if (id === 'tabelaDoc.estilo') {
    if (v === 'nenhum') return cabeca(t.attrs.cabeca.replace(/<w:tblStyle\b[^>]*\/>/, ''));
    const est = estiloId ? estiloId(v) : null;
    return est ? cabeca(comLook(comEstilo(t.attrs.cabeca, est), lerLook(t.attrs.cabeca))) : {};
  }
  const opcao = OPCOES_LOOK.find((o) => o[0] === id);
  if (opcao) { const look = lerLook(t.attrs.cabeca); return cabeca(comLook(t.attrs.cabeca, { ...look, [opcao[1]]: !look[opcao[1]] })); }
  /* v0.6.118: Layout › Tamanho da Célula e Dados. As linhas mudam só a cabeça delas (trPr) */
  const linhas = (de, ate, f) => {
    const tr = state.tr;
    t.forEach((l, off, r) => { if (r >= de && r <= ate) tr.setNodeMarkup(i.pos + 1 + off, null, { ...l.attrs, cabeca: f(l.attrs.cabeca, r) }); });
    return { tr };
  };
  const tw = (cm) => Math.round(cm * 567);
  if (id === 'tabelaDoc.repetirCabecalho') {
    if (q.r0 !== 0) return { aviso: 'Repetir Linhas de Cabeçalho vale para a 1ª linha (ou as primeiras): ponha o cursor nela.' };
    let todas = true;
    t.forEach((l, off, r) => { if (r <= q.r1 && !temCabecalho(l.attrs.cabeca)) todas = false; });
    return linhas(0, q.r1, (c) => noTrPr(c, 'tblHeader', todas ? null : '<w:tblHeader/>'));
  }
  if (id === 'tabelaDoc.altura') {
    const cm = Number(String(v).replace(',', '.'));
    if (!Number.isFinite(cm) || cm < 0) return {};
    return linhas(q.r0, q.r1, (c) => noTrPr(c, 'trHeight', cm > 0 ? `<w:trHeight w:val="${tw(cm)}"/>` : null));
  }
  if (id === 'tabelaDoc.distribuirLinhas') {
    const [a, b] = q.r0 === q.r1 ? [0, t.childCount - 1] : [q.r0, q.r1];
    const hs = alturas ? alturas(i.pos, a, b) : null;
    if (!hs || !hs.length) return {};
    /* a altura da mais alta: assim todas ficam iguais sem cortar o texto de nenhuma */
    const alta = Math.max(...hs);
    return linhas(a, b, (c) => noTrPr(c, 'trHeight', `<w:trHeight w:val="${Math.round(alta * 20)}"/>`));
  }
  if (id === 'tabelaDoc.largura' || id === 'tabelaDoc.distribuirColunas') {
    if (!g.ok) return { aviso: AVISO_TORTA };
    if (id === 'tabelaDoc.largura') {
      const cm = Number(String(v).replace(',', '.'));
      if (!Number.isFinite(cm) || cm <= 0) return {};
      for (let c = q.c0; c <= q.c1; c++) g.W[c] = tw(cm);
    } else {
      const [a, b] = q.c0 === q.c1 ? [0, g.W.length - 1] : [q.c0, q.c1];
      const soma = g.W.slice(a, b + 1).reduce((x, y) => x + y, 0), n = b - a + 1, cada = Math.floor(soma / n);
      for (let c = a; c <= b; c++) g.W[c] = c === b ? soma - cada * (n - 1) : cada;
    }
    g.gradeMudou = true;
    for (const c of g.cels) c.mudou = true;
    const tr = state.tr.replaceWith(i.pos, i.pos + t.nodeSize, G.montarTabela(state.schema, g, t.attrs));
    return { tr: tr.setSelection(TextSelection.create(tr.doc, Math.min(state.selection.anchor, tr.doc.content.size), Math.min(state.selection.head, tr.doc.content.size))) };
  }
  /* v0.6.119: Margens da Célula (da tabela toda, como na janela Opções de Tabela do Word) */
  if (id === 'tabelaDoc.margens') {
    const [cima, baixo, esq, dir] = String(v || '').split(';').map((x) => Number(String(x).replace(',', '.')));
    if (![cima, baixo, esq, dir].every((x) => Number.isFinite(x) && x >= 0)) return {};
    return cabeca(comMargens(t.attrs.cabeca, { top: cima * 567, bottom: baixo * 567, left: esq * 567, right: dir * 567 }));
  }
  /* v0.6.119: Alinhamento (vertical no tcPr, horizontal nos parágrafos da célula) e Direção do Texto, nas células escolhidas */
  if (id === 'tabelaDoc.alinhar' || id === 'tabelaDoc.direcao') {
    if (!g.ok) return { aviso: AVISO_TORTA };
    const dentro = g.cels.filter((c) => !c.falta && !(c.r0 > q.r1 || c.r0 + c.rs - 1 < q.r0 || c.c0 > q.c1 || c.c0 + c.cs - 1 < q.c0));
    if (id === 'tabelaDoc.direcao') {
      const nova = PROXIMA_DIRECAO[direcaoDe(q.celAtual.tcPr)] || 'tbRl';
      for (const c of dentro) G.mudarTcPr(c, (x) => noTcPr(x, 'textDirection', nova === 'lrTb' ? null : `<w:textDirection w:val="${nova}"/>`));
    } else {
      const [vt, hz] = [v && v[0], v && v[1]];
      const va = { t: null, c: 'center', b: 'bottom' }[vt], jc = { l: 'left', c: 'center', r: 'right' }[hz];
      if (va === undefined || !jc) return {};
      const par = (n) => (n.type.name === 'paragrafo' && alinharPar ? n.type.create({ ...n.attrs, pPr: alinharPar(n.attrs.pPr, jc), bruto: '', assin: '' }, n.content, n.marks) : n);
      const mapa = (f) => { const o = []; (Array.isArray(f) ? f : f.content || []).forEach((n) => o.push(par(n))); return o; };
      for (const c of dentro) {
        G.mudarTcPr(c, (x) => noTcPr(x, 'vAlign', va ? `<w:vAlign w:val="${va}"/>` : null));
        c.conteudo = mapa(c.conteudo);
        for (const o of c.cont.values()) o.conteudo = mapa(o.conteudo);
      }
    }
    const tr = state.tr.replaceWith(i.pos, i.pos + t.nodeSize, G.montarTabela(state.schema, g, t.attrs));
    return { tr: tr.setSelection(TextSelection.create(tr.doc, Math.min(state.selection.anchor, tr.doc.content.size), Math.min(state.selection.head, tr.doc.content.size))) };
  }
  /* v0.6.119: AutoAjuste do Conteúdo (colunas do tamanho do texto), da Janela (largura do texto da folha) e Largura Fixa da Coluna */
  if (id === 'tabelaDoc.autoajuste') {
    if (!g.ok) return { aviso: AVISO_TORTA };
    const total = g.W.reduce((a, b) => a + b, 0), larg = (largura || total / 20) * 20;
    let cab = t.attrs.cabeca;
    if (v === 'janela') {
      g.W = g.W.map((w) => Math.max(1, Math.floor((w * larg) / total))); g.W[g.W.length - 1] += Math.round(larg) - g.W.reduce((a, b) => a + b, 0);
      cab = noTblPr(noTblPr(cab, 'tblW', '<w:tblW w:w="5000" w:type="pct"/>'), 'tblLayout', null);
    } else if (v === 'conteudo') {
      const nat = naturais ? naturais(i.pos, g) : null;
      if (!nat) return {};
      const soma = nat.reduce((a, b) => a + b, 0), k = soma > larg / 20 ? larg / 20 / soma : 1;
      g.W = nat.map((w) => Math.max(20, Math.round(w * k * 20)));
      cab = noTblPr(noTblPr(cab, 'tblW', '<w:tblW w:w="0" w:type="auto"/>'), 'tblLayout', null);
    } else if (v === 'fixa') {
      cab = noTblPr(noTblPr(cab, 'tblW', `<w:tblW w:w="${total}" w:type="dxa"/>`), 'tblLayout', '<w:tblLayout w:type="fixed"/>');
    } else return {};
    g.gradeMudou = true;
    for (const c of g.cels) c.mudou = true;
    const tr = state.tr.replaceWith(i.pos, i.pos + t.nodeSize, G.montarTabela(state.schema, g, { ...t.attrs, cabeca: cab }));
    return { tr: tr.setSelection(TextSelection.create(tr.doc, Math.min(state.selection.anchor, tr.doc.content.size), Math.min(state.selection.head, tr.doc.content.size))) };
  }
  if (id === 'tabelaDoc.sombrear' || id === 'tabelaDoc.bordas') {
    if (!g.ok) return { aviso: AVISO_TORTA };
    for (const c of g.cels) {
      if (c.falta || c.r0 > q.r1 || c.r0 + c.rs - 1 < q.r0 || c.c0 > q.c1 || c.c0 + c.cs - 1 < q.c0) continue;
      const f = id === 'tabelaDoc.sombrear' ? (x) => comFundo(x, v && v !== 'auto' ? v.replace('#', '') : null) : (x) => comBordas(x, ladosDaBorda(v, c, q), caneta);
      G.mudarTcPr(c, f);
    }
    const tr = state.tr.replaceWith(i.pos, i.pos + t.nodeSize, G.montarTabela(state.schema, g, t.attrs));
    return { tr: tr.setSelection(TextSelection.create(tr.doc, Math.min(state.selection.anchor, tr.doc.content.size), Math.min(state.selection.head, tr.doc.content.size))) };
  }
  if (!g.ok) return { aviso: AVISO_TORTA };
  const s = state.schema;
  switch (id) {
    /* quantas linhas (ou colunas) entram: as escolhidas; com o cursor numa célula só, uma (como no Word) */
    case 'tabelaDoc.inserirAcima': G.inserirLinhas(s, g, q.r0, i.varias ? q.r1 - q.r0 + 1 : 1, q.r0); return { tr: trocar(state, i, g, q.r0, q.c0) };
    case 'tabelaDoc.inserirAbaixo': G.inserirLinhas(s, g, q.r1 + 1, i.varias ? q.r1 - q.r0 + 1 : 1, q.r1); return { tr: trocar(state, i, g, q.r1 + 1, q.c0) };
    case 'tabelaDoc.inserirEsquerda': G.inserirColunas(s, g, q.c0, i.varias ? q.c1 - q.c0 + 1 : 1, q.c0); return { tr: trocar(state, i, g, q.r0, q.c0) };
    case 'tabelaDoc.inserirDireita': G.inserirColunas(s, g, q.c1 + 1, i.varias ? q.c1 - q.c0 + 1 : 1, q.c1); return { tr: trocar(state, i, g, q.r0, q.c1 + 1) };
    case 'tabelaDoc.excluir': {
      if (v === 'linhas') return { tr: trocar(state, i, G.excluirLinhas(g, q.r0, q.r1), q.r0, q.c0) };
      if (v === 'colunas') return { tr: trocar(state, i, G.excluirColunas(g, q.c0, q.c1), q.r0, q.c0) };
      return {};
    }
    case 'tabelaDoc.mesclar':
      if (!i.varias) return { aviso: 'Escolha duas ou mais células para mesclar: arraste de uma até a outra, ou use Selecionar.' };
      return G.mesclar(g, q) ? { tr: trocar(state, i, g, q.r0, q.c0) } : { aviso: 'Essas células não formam um retângulo.' };
    case 'tabelaDoc.dividir': {
      if (i.varias) return { aviso: 'Para dividir, ponha o cursor numa célula só.' };
      const [n, m] = (v || '2x1').split('x').map(Number), cel = q.celAtual;
      if (!(n >= 1 && m >= 1) || n * m < 2) return {};
      return G.dividir(s, g, cel, n, m) ? { tr: trocar(state, i, g, cel.r0, cel.c0) } : { aviso: `Esta célula junta ocupa ${cel.cs} coluna(s) e ${cel.rs} linha(s): divida num número que caiba nelas.` };
    }
    case 'tabelaDoc.dividirEm': { /* v0.6.207: o traço do Lápis divide as células cruzadas no ponto do traço. v = { eixo: 'x'|'y', alvos: [pos da célula], ref, f } */
      if (!g.ok) return { aviso: AVISO_TORTA };
      const alvo = (abs) => { const x = g.porPos.get(abs - i.pos); return x && x.cel; };
      const alvos = [...new Set((v.alvos || []).map(alvo).filter(Boolean))], ref = alvo(v.ref);
      if (!alvos.length || !ref) return {};
      let ok;
      if (v.eixo === 'x') { const B0 = g.W.slice(0, ref.c0).reduce((a, b) => a + b, 0), wr = g.W.slice(ref.c0, ref.c0 + ref.cs).reduce((a, b) => a + b, 0); ok = G.dividirEmX(s, g, alvos, B0 + v.f * wr); }
      else ok = G.dividirEmY(s, g, alvos, ref.r0 + v.f * ref.rs);
      return ok ? { tr: trocar(state, i, g, ref.r0, ref.c0) } : {};
    }
    case 'tabelaDoc.dividirTabela': {
      const r = q.linhaAtual, par = s.nodes.paragrafo.create({ abre: '<w:p>', pPr: '', bruto: '', assin: '' });
      const tr = state.tr;
      if (r === 0) { tr.insert(i.pos, par); return { tr: tr.setSelection(TextSelection.create(tr.doc, i.pos + 1)).scrollIntoView() }; }
      const [a, b] = G.dividirGrade(s, g, r);
      const cima = G.montarTabela(s, a, t.attrs); tr.replaceWith(i.pos, i.pos + t.nodeSize, [cima, par, G.montarTabela(s, b, t.attrs)]);
      const p = i.pos + cima.nodeSize + 1; /* v0.6.293: vale também na tabela dentro de outra */
      return { tr: tr.setSelection(TextSelection.create(tr.doc, p)).scrollIntoView() };
    }
    default: return null;
  }
}

/** as células do retângulo: [{ abs, node }] (as escondidas de célula junta também) */
function celulasDo(state, i) {
  const out = [];
  for (const [rel, { cel, r }] of i.g.porPos) {
    if (r < i.q.r0 || r > i.q.r1 || cel.c0 < i.q.c0 || cel.c0 + cel.cs - 1 > i.q.c1) continue;
    out.push({ abs: i.pos + rel, node: state.doc.nodeAt(i.pos + rel) });
  }
  return out.sort((a, b) => a.abs - b.abs);
}
/** apaga o texto das células escolhidas (fica um parágrafo vazio em cada, com o formato do 1º) */
function limpar(state, i) {
  const tr = state.tr, cs = celulasDo(state, i);
  for (const { abs, node } of [...cs].reverse()) {
    const p0 = node.firstChild;
    tr.replaceWith(abs + 1, abs + node.nodeSize - 1, state.schema.nodes.paragrafo.create({ abre: '<w:p>', pPr: p0 && p0.type.name === 'paragrafo' ? p0.attrs.pPr : '', bruto: '', assin: '' }));
  }
  return tr.setSelection(TextSelection.create(tr.doc, cs[0].abs + 2));
}

/* as células escolhidas ficam pintadas (a seleção comum do navegador some dentro da tabela, senão pintaria linha por linha) */
export const chaveSelTabela = new PluginKey('selTabela');
export const selecaoTabela = new Plugin({
  key: chaveSelTabela,
  props: {
    decorations(state) {
      const i = tabelaDaSelecao(state);
      if (!i || !i.varias) return null;
      const d = [Decoration.node(i.pos, i.pos + i.t.nodeSize, { class: 'dc-tab-esc' })];
      for (const { abs, node } of celulasDo(state, i)) d.push(Decoration.node(abs, abs + node.nodeSize, { class: 'dc-cel-esc' }));
      return DecorationSet.create(state.doc, d);
    },
    /* clique no espaço vazio de uma célula alta: o cursor vai para o fim do texto dela (o navegador mandava para a célula do lado) */
    handleClick(view, pos, ev) {
      const td = ev.target && ev.target.nodeType === 1 && ev.target.matches('.dc-tab-ed td, .dc-tab-ed td > div:not(.dc-p)') ? ev.target.closest('td') : null;
      if (!td) return false;
      let p;
      try { p = view.posAtDOM(td, 0); } catch { return false; }
      const $p = view.state.doc.resolve(p);
      if ($p.parent.type.name !== 'celula') return false;
      const fim = TextSelection.findFrom(view.state.doc.resolve($p.end()), -1, true);
      if (!fim) return false;
      view.dispatch(view.state.tr.setSelection(ev.shiftKey ? TextSelection.create(view.state.doc, view.state.selection.anchor, fim.head) : fim));
      return true;
    },
    handleKeyDown(view, ev) {
      if (ev.key !== 'Backspace' && ev.key !== 'Delete') return false;
      const i = tabelaDaSelecao(view.state);
      if (!i || !i.varias) return false;
      view.dispatch(limpar(view.state, i).scrollIntoView());
      return true;
    },
    handleTextInput(view, from, to, texto) {
      const i = tabelaDaSelecao(view.state);
      if (!i || !i.varias) return false;
      const tr = limpar(view.state, i);
      view.dispatch(tr.insertText(texto).scrollIntoView());
      return true;
    },
  },
});
