/* Vértice Docs · Documento (v0.6.120, 5ª parte da v0.7.1): Layout da Tabela › Dados do Word.
   Classificar (até 3 colunas, texto, número ou data, crescente ou decrescente, com ou sem linha de cabeçalho),
   Converter em Texto (tabela vira parágrafos, com o separador escolhido) e Converter Texto em Tabela (Inserir › Tabela).
   Tudo mexe nos nós do editor: as linhas e as células levam o XML delas (bordas, fundo, alturas) para o lugar novo. */
import { TextSelection } from 'prosemirror-state';
import { temCabecalho } from './estilosTabela.js';
import { SEP, cortar, colunasSugeridas } from './separarTexto.js';
export { cortar, colunasSugeridas };

/* ---------- valores para comparar ---------- */
const COLA = new Intl.Collator('pt-BR', { sensitivity: 'base' });
/** número do texto, no jeito brasileiro (1.234,5; 0,5; -3; 10%); sem número: null */
export function numeroDe(s) {
  const m = /[-−]?\d[\d.]*(?:,\d+)?/.exec(String(s || ''));
  if (!m) return null;
  let t = m[0].replace('−', '-');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (!/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\.(?=.*\.)/g, ''); /* 0.5 fica 0,5; 1.234 (milhar) fica 1234 */
  else t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
/** data do texto (03/12/2026, 3/12/26, 03/12 = deste ano, 2026-12-03); sem data: null */
export function dataDe(s, ano = new Date().getFullYear()) {
  const t = String(s || '');
  let m = /(\d{4})-(\d{1,2})-(\d{1,2})/.exec(t);
  if (m) return Date.UTC(+m[1], +m[2] - 1, +m[3]);
  m = /(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?/.exec(t);
  if (!m || +m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) return null;
  let a = m[3] ? +m[3] : ano;
  if (m[3] && m[3].length === 2) a += a < 50 ? 2000 : 1900;
  return Date.UTC(a, +m[2] - 1, +m[1]);
}
/** compara dois textos pelo tipo; o que não tem número (ou data) fica antes no crescente, como o menor */
export function comparar(a, b, tipo) {
  if (tipo === 'numero' || tipo === 'data') {
    const f = tipo === 'numero' ? numeroDe : dataDe, x = f(a), y = f(b);
    if (x == null || y == null) return x == null && y == null ? COLA.compare(a, b) : x == null ? -1 : 1;
    return x - y;
  }
  return COLA.compare(a.trim(), b.trim());
}

/** o texto da célula que cobre a coluna c da linha r (célula mesclada na horizontal: a que começa antes) */
export function textoNa(t, g, r, c) {
  const cel = g.cels.find((x) => x.r0 <= r && r < x.r0 + x.rs && x.c0 <= c && c < x.c0 + x.cs);
  if (!cel) return '';
  const k = r - cel.r0, cont = k === 0 ? cel.conteudo : cel.cont.get(k)?.conteudo;
  let s = '';
  if (cont) cont.forEach((n, _o, i) => { s += (i ? '\n' : '') + n.textContent; });
  return s;
}

/** quantas linhas do alto são cabeçalho repetido (tblHeader) */
export const linhasDeCabecalho = (t) => { let n = 0; while (n < t.childCount && temCabecalho(t.child(n).attrs.cabeca)) n++; return n; };
/** o que a janela Classificar mostra: o nome de cada coluna (o texto da 1ª linha, ou "Coluna 2") e se a lista parece ter cabeçalho */
export function infoClassificar(i) {
  const { t, g } = i, nC = g.W.length;
  const nomes = Array.from({ length: nC }, (_, c) => (textoNa(t, g, 0, c).split('\n')[0].trim().slice(0, 40)));
  /* o Word acha que tem cabeçalho quando a 1ª linha é diferente: cabeçalho repetido, ou números/datas embaixo e texto em cima */
  let cab = linhasDeCabecalho(t) > 0;
  if (!cab && t.childCount > 1) for (let c = 0; c < nC && !cab; c++) {
    const em = textoNa(t, g, 0, c), baixo = textoNa(t, g, 1, c);
    if (em && numeroDe(em) == null && dataDe(em) == null && baixo && (numeroDe(baixo) != null || dataDe(baixo) != null)) cab = true;
  }
  /* o tipo de cada coluna, como o Word adivinha: número ou data quando quase tudo embaixo do cabeçalho é número ou data */
  const tipos = nomes.map((_, c) => {
    const vs = []; for (let r = cab ? 1 : 0; r < t.childCount; r++) { const x = textoNa(t, g, r, c).trim(); if (x) vs.push(x); }
    if (!vs.length) return 'texto';
    if (vs.every((x) => /^\d{1,2}[/.-]\d{1,2}([/.-]\d{2,4})?$|^\d{4}-\d{1,2}-\d{1,2}$/.test(x) && dataDe(x) != null)) return 'data';
    if (vs.every((x) => /^[-−]?[\d.,]+\s*%?$/.test(x) && numeroDe(x) != null)) return 'numero';
    return 'texto';
  });
  return { nomes, cab, tipos, linhas: t.childCount, varias: i.varias && i.q.r1 > i.q.r0 };
}

/** Classificar. v: "cab|col,tipo,ordem|col,tipo,ordem" (cab 1 ou 0; tipo texto, numero, data; ordem c ou d) */
export function classificar(state, i, v) {
  const [c0, ...ks] = String(v || '').split('|');
  const chaves = ks.map((k) => { const [col, tipo, ordem] = k.split(','); return { col: Number(col), tipo, desc: ordem === 'd' }; })
    .filter((k) => Number.isInteger(k.col) && k.col >= 0 && k.col < i.g.W.length && ['texto', 'numero', 'data'].includes(k.tipo));
  if (!chaves.length) return {};
  const { t, g, q } = i;
  if (!g.ok) return { aviso: 'Esta tabela veio do Word com linhas de tamanhos diferentes; classificar chega numa próxima parte.' };
  /* as linhas escolhidas (de uma linha até outra), ou a tabela toda menos o cabeçalho */
  let a, b = t.childCount - 1;
  if (i.varias && q.r1 > q.r0) { a = q.r0; b = q.r1; } else a = Math.max(c0 === '1' ? 1 : 0, linhasDeCabecalho(t));
  if (b - a < 1) return { aviso: 'Não há linhas para classificar.' };
  if (g.cels.some((x) => x.rs > 1 && x.r0 + x.rs - 1 >= a && x.r0 <= b)) return { aviso: 'Não dá para classificar linhas com células mescladas na vertical (o Word também não deixa).' };
  const ord = [];
  for (let r = a; r <= b; r++) ord.push({ r, txt: chaves.map((k) => textoNa(t, g, r, k.col)) });
  ord.sort((x, y) => {
    for (let k = 0; k < chaves.length; k++) { const d = comparar(x.txt[k], y.txt[k], chaves[k].tipo); if (d) return chaves[k].desc ? -d : d; }
    return x.r - y.r;
  });
  if (ord.every((o, k) => o.r === a + k)) return { tr: state.tr }; /* já estava em ordem: nada muda */
  const filhos = [];
  t.forEach((l, _o, r) => filhos.push(r < a || r > b ? l : t.child(ord[r - a].r)));
  const nova = t.type.create({ ...t.attrs, bruto: '', assin: '' }, filhos);
  const tr = state.tr.replaceWith(i.pos, i.pos + t.nodeSize, nova);
  return { tr: tr.setSelection(TextSelection.near(tr.doc.resolve(i.pos + 3))).scrollIntoView() };
}

const parDe = (s, base, conteudo) => s.nodes.paragrafo.create({ abre: '<w:p>', pPr: (base && base.attrs.pPr) || '', bruto: '', assin: '' }, conteudo);

/** Converter em Texto. v: par (marcas de parágrafo), tab, pv (ponto e vírgula), virgula, ou "outro:x" */
export function tabelaParaTexto(state, i, v) {
  const s = state.schema, { t } = i;
  const sep = v === 'par' ? null : SEP[v] ?? (String(v || '').startsWith('outro:') ? String(v).slice(6, 7) : null);
  if (v !== 'par' && !sep) return {};
  const blocos = [];
  t.forEach((linha) => {
    let atual = null, base = null;
    const fechar = () => { if (atual) blocos.push(parDe(s, base, atual)); atual = null; base = null; };
    linha.forEach((cel, _o, c) => {
      if (sep == null) { cel.forEach((n) => blocos.push(n.type.name === 'paragrafo' ? parDe(s, n, n.content) : n)); return; }
      if (c > 0) { if (!atual) atual = []; atual.push(s.text(sep)); } /* uma linha da tabela vira um parágrafo, com o separador entre as células */
      cel.forEach((n, _o2, k) => {
        if (n.type.name !== 'paragrafo') { fechar(); blocos.push(n); return; }
        if (k > 0) fechar(); /* célula com vários parágrafos: as marcas de parágrafo ficam, como no Word */
        if (!atual) atual = [];
        if (!base) base = n;
        n.content.forEach((x) => atual.push(x));
      });
    });
    fechar();
  });
  if (!blocos.length) blocos.push(parDe(s, null));
  const tr = state.tr.replaceWith(i.pos, i.pos + t.nodeSize, blocos);
  return { tr: tr.setSelection(TextSelection.near(tr.doc.resolve(i.pos + 1))).scrollIntoView() };
}

/** os parágrafos escolhidos (fora de tabela) para virar tabela: { de, ate, pars } ou { aviso } */
export function paragrafosEscolhidos(state) {
  const { $from, $to } = state.selection;
  if ($from.depth !== 1 || $to.depth !== 1) return { aviso: 'Escolha os parágrafos (fora de tabela) que vão virar tabela.' };
  const a = $from.index(0), b = $to.index(0), pars = [];
  for (let k = a; k <= b; k++) { const n = state.doc.child(k); if (n.type.name !== 'paragrafo') return { aviso: 'No meio do texto escolhido há uma tabela ou um objeto; escolha só parágrafos.' }; pars.push(n); }
  return { de: $from.before(1), ate: $to.after(1), a, b, pars };
}

/** Converter Texto em Tabela. modelo: o nó tabela vazio (1 linha, N colunas) já com o estilo e a largura; v: separador; n: colunas */
export function textoParaTabela(state, sel, v, n, modelo) {
  const s = state.schema;
  const sep = v === 'par' ? null : SEP[v] ?? (String(v || '').startsWith('outro:') ? String(v).slice(6, 7) : null);
  if (v !== 'par' && !sep) return {};
  /* cada célula: { base (o parágrafo de onde veio, para o estilo), conteudo } */
  const linhas = [];
  if (sep == null) {
    let atual = [];
    sel.pars.forEach((p) => { atual.push({ base: p, conteudo: p.content }); if (atual.length === n) { linhas.push(atual); atual = []; } });
    if (atual.length) linhas.push(atual);
  } else {
    sel.pars.forEach((p) => {
      const ps = cortar(p, sep);
      for (let k = 0; k < ps.length; k += n) linhas.push(ps.slice(k, k + n).map((c) => ({ base: p, conteudo: c })));
    });
  }
  const linhaTpl = modelo.child(0);
  const nos = linhas.map((cs) => s.nodes.linha.create({ ...linhaTpl.attrs, antes: '', fim: '' }, Array.from({ length: n }, (_, c) => {
    const tc = linhaTpl.child(c), x = cs[c];
    const pPr = x ? x.base.attrs.pPr.replace(/<w:numPr>[\s\S]*?<\/w:numPr>/, '').replace(/<w:pPr><\/w:pPr>/, '') : '';
    return s.nodes.celula.create({ ...tc.attrs, antes: '', fim: '' }, s.nodes.paragrafo.create({ abre: '<w:p>', pPr, bruto: '', assin: '' }, x ? x.conteudo : null));
  })));
  const tabela = modelo.type.create({ ...modelo.attrs, bruto: '', assin: '' }, nos);
  const tr = state.tr;
  const antes = sel.a > 0 ? state.doc.child(sel.a - 1) : null, depois = sel.b + 1 < state.doc.childCount ? state.doc.child(sel.b + 1) : null;
  const vazio = () => s.nodes.paragrafo.create({ abre: '<w:p>', pPr: '', bruto: '', assin: '' });
  /* duas tabelas encostadas viram uma só no Word: um parágrafo vazio entre elas; e o documento não termina em tabela */
  const fr = [...(antes && antes.type.name === 'tabela' ? [vazio()] : []), tabela, ...(!depois || depois.type.name === 'tabela' ? [vazio()] : [])];
  tr.replaceWith(sel.de, sel.ate, fr);
  const ini = sel.de + (fr[0] === tabela ? 0 : fr[0].nodeSize);
  return { tr: tr.setSelection(TextSelection.near(tr.doc.resolve(ini + 3))).scrollIntoView() };
}
