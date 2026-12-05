/* Vértice Docs · Documento (prova 1, 02/12/2026): o formato de cada parágrafo e de cada trecho, como o Word calcula.
   Ordem do Word: padrões do documento (docDefaults), o estilo do parágrafo (com os estilos em que ele se baseia),
   a numeração, e por cima o que está escrito no próprio parágrafo ou trecho. Medidas em pontos (pt). */
import { numeroNo } from './listasDoc.js';
import { arvore, filho, filhos, em } from '../planilha/xlsx/xmlArvore.js';

const tw = (v) => (v == null ? null : Number(v) / 20);
const liga = (no) => !!no && !(no.a.val === '0' || no.a.val === 'false' || no.a.val === 'none');

/* fontes que o Word cita e as gêmeas de mesma medida que existem no Linux e no Android */
const GEMEAS = { Calibri: 'Carlito', Cambria: 'Caladea', Arial: 'Liberation Sans', 'Times New Roman': 'Liberation Serif', 'Courier New': 'Liberation Mono' };
/* v0.6.143 (Grok 7): a gêmea livre que vem com o app (fontesDoc.js), só usada quando o aparelho não tem a letra nem a gêmea */
const LIVRE = { Arial: 'EFC Arimo', Helvetica: 'EFC Arimo', 'Liberation Sans': 'EFC Arimo', 'Times New Roman': 'EFC Tinos', Times: 'EFC Tinos', 'Liberation Serif': 'EFC Tinos', Calibri: 'EFC Carlito', Carlito: 'EFC Carlito' };
export const familiaCss = (f) => [f, GEMEAS[f], LIVRE[f], 'Liberation Sans', 'Arial', 'EFC Arimo', 'sans-serif'].filter(Boolean).map((x) => (/\s/.test(x) && x !== 'sans-serif' ? `"${x}"` : x)).join(', ');

/* v0.6.109: a altura de linha de cada trecho segue a regra do parágrafo (múltiplos da linha simples da fonte do trecho, ou exata).
   O parágrafo guarda a regra em duas variáveis de CSS; o trecho de letra diferente calcula a dele com a razão da fonte. */
export function varsLinha(f) {
  const rec = { '--dc-esq': (f.esq || 0) + 'pt', '--dc-dir': (f.dir || 0) + 'pt' }; /* v0.6.133: a imagem flutuante conta a partir da margem, não do recuo */
  if (f.linha && f.linha.tipo === 'exata') return { '--dc-lhm': '0', '--dc-lhx': f.linha.pt + 'pt', ...rec };
  if (f.linha && f.linha.tipo === 'auto') return { '--dc-lhm': String(f.linha.mult), '--dc-lhx': '0pt', ...rec };
  return { '--dc-lhm': '1', '--dc-lhx': '0pt', ...rec };
}
export const lhTrechoCss = (razao) => `calc(var(--dc-lhm, 1) * ${razao.toFixed(4)} * 1em + var(--dc-lhx, 0pt))`;

/* v0.6.105: subscrito e sobrescrito ficam com 65% do tamanho (perto do Word) */
export const POSICAO_K = 0.65;
export { REALCES } from './listasDoc.js';
import { REALCES } from './listasDoc.js';

/** junta as propriedades de um nó pPr ou rPr por cima de um objeto */
function aplicarP(o, pPr) {
  if (!pPr) return o;
  const sp = filho(pPr, 'spacing');
  if (sp) {
    if (sp.a.before != null) o.antes = tw(sp.a.before);
    if (sp.a.after != null) o.depois = tw(sp.a.after);
    if (sp.a.line != null) o.linha = sp.a.lineRule === 'exact' ? { tipo: 'exata', pt: tw(sp.a.line) } : sp.a.lineRule === 'atLeast' ? { tipo: 'minima', pt: tw(sp.a.line) } : { tipo: 'auto', mult: Number(sp.a.line) / 240 };
  }
  const ind = filho(pPr, 'ind');
  if (ind) {
    const esq = ind.a.left ?? ind.a.start;
    if (esq != null) o.esq = tw(esq);
    const dir = ind.a.right ?? ind.a.end;
    if (dir != null) o.dir = tw(dir);
    if (ind.a.hanging != null) o.primeira = -tw(ind.a.hanging);
    else if (ind.a.firstLine != null) o.primeira = tw(ind.a.firstLine);
  }
  for (const [k, n] of [['manterProx', 'keepNext'], ['manterLinhas', 'keepLines'], ['contextual', 'contextualSpacing'], ['viuvas', 'widowControl'], ['quebraAntes', 'pageBreakBefore']]) { const x = filho(pPr, n); if (x) o[k] = liga(x); }
  const jc = filho(pPr, 'jc'); if (jc) o.alin = jc.a.val;
  const np = filho(pPr, 'numPr');
  if (np) { const id = em(np, 'numId'), lv = em(np, 'ilvl'); if (id) o.numId = id.a.val; if (lv) o.nivel = Number(lv.a.val); }
  return o;
}

function aplicarR(o, rPr, tema) {
  if (!rPr) return o;
  const f = filho(rPr, 'rFonts');
  if (f) { const t = f.a.asciiTheme ? (f.a.asciiTheme.startsWith('major') ? tema.maior : tema.menor) : null; if (t || f.a.ascii) o.fonte = t || f.a.ascii; }
  const sz = filho(rPr, 'sz'); if (sz) o.pt = Number(sz.a.val) / 2;
  for (const [k, n] of [['negrito', 'b'], ['italico', 'i'], ['caps', 'caps'], ['tachado', 'strike']]) { const x = filho(rPr, n); if (x) o[k] = liga(x); }
  const u = filho(rPr, 'u'); if (u) o.sublinhado = u.a.val && u.a.val !== 'none';
  const c = filho(rPr, 'color'); if (c && c.a.val) o.cor = c.a.val === 'auto' ? null : '#' + c.a.val; /* v0.6.105: "Automática" volta ao preto */
  const e = filho(rPr, 'spacing'); if (e) o.espaco = tw(e.a.val);
  const va = filho(rPr, 'vertAlign'); if (va) o.posicao = va.a.val === 'subscript' ? 'sub' : va.a.val === 'superscript' ? 'super' : null;
  const h = filho(rPr, 'highlight'); if (h) o.realce = h.a.val && h.a.val !== 'none' ? (REALCES[h.a.val] || null) : null;
  return o;
}

/* v0.6.112: numeroNo mudou para listasDoc.js (as janelas de listas mostram a prévia sem carregar o editor) */
export { numeroNo } from './listasDoc.js';
/* marcador: as letras das fontes de símbolo (Symbol, Wingdings) viram o desenho comum mais parecido */
const marca = (t) => { const c = t ? t.codePointAt(0) : 0; if (!c || (c >= 0xf000 && c <= 0xf0ff)) return '•'; return t === 'o' ? '◦' : t === '§' ? '▪' : t; };

export function lerEstilos({ estilos = '', numeracao = '', tema = '' } = {}) {
  const fontesTema = { maior: (/<a:majorFont>[\s\S]*?<a:latin typeface="([^"]*)"/.exec(tema) || [])[1] || 'Calibri', menor: (/<a:minorFont>[\s\S]*?<a:latin typeface="([^"]*)"/.exec(tema) || [])[1] || 'Calibri' };
  const raiz = estilos ? arvore(estilos) : null;
  const pad = em(raiz, 'docDefaults');
  const base = { p: aplicarP({ antes: 0, depois: 0, linha: { tipo: 'auto', mult: 1 }, esq: 0, dir: 0, primeira: 0 }, em(pad, 'pPrDefault/pPr')), r: aplicarR({ fonte: fontesTema.menor, pt: 10, negrito: false, italico: false }, em(pad, 'rPrDefault/rPr'), fontesTema) };
  const porId = new Map(filhos(raiz, 'style').map((s) => [s.a.styleId, s]));
  const padrao = filhos(raiz, 'style').find((s) => s.a.type === 'paragraph' && (s.a.default === '1' || s.a.default === 'true'));
  const cache = new Map();
  function doEstilo(id) {
    if (cache.has(id)) return cache.get(id);
    const s = porId.get(id);
    let r;
    if (!s) r = { p: { ...base.p }, r: { ...base.r } };
    else {
      const pai = s.a && em(s, 'basedOn') ? doEstilo(em(s, 'basedOn').a.val) : { p: { ...base.p }, r: { ...base.r } };
      r = { p: aplicarP({ ...pai.p }, filho(s, 'pPr')), r: aplicarR({ ...pai.r }, filho(s, 'rPr'), fontesTema) };
    }
    cache.set(id, r);
    return r;
  }
  /* numeração: numId → níveis do abstractNum */
  const nraiz = numeracao ? arvore(numeracao) : null;
  const abstratos = new Map(filhos(nraiz, 'abstractNum').map((a) => [a.a.abstractNumId, a]));
  const nums = new Map(filhos(nraiz, 'num').map((n) => [n.a.numId, abstratos.get(em(n, 'abstractNumId')?.a.val)]));
  /* v0.6.108: "Definir valor da numeração" e "Reiniciar em 1" gravam <w:lvlOverride><w:startOverride> na num */
  const recomeca = new Map(filhos(nraiz, 'num').map((n) => [n.a.numId, new Map(filhos(n, 'lvlOverride').filter((o) => em(o, 'startOverride')).map((o) => [Number(o.a.ilvl), Number(em(o, 'startOverride').a.val)]))]));
  const contadores = new Map();
  const fotos = new Map(); /* v0.6.120 (D-93): os contadores das listas na hora em que a medida desenhou cada tabela (para a tela desenhar com os mesmos números) */
  const copia = (m) => new Map([...m].map(([k, v]) => [k, [...v]]));
  /* v0.6.109: o tblPr de um estilo de tabela, do estilo-base até ele (para bordas e margens das células) */
  const tabelas = (id, visto = new Set()) => { const st = porId.get(id); if (!st || visto.has(id)) return []; visto.add(id); const b = em(st, 'basedOn'); return [...(b ? tabelas(b.a.val, visto) : []), filho(st, 'tblPr')].filter(Boolean); };
  /* v0.6.117: a formatação condicional do estilo de tabela (tblStylePr: linha de cabeçalho, tiras, 1ª coluna...), do estilo-base até ele */
  const condicionais = (id) => {
    const cadeia = [];
    for (let x = porId.get(id), visto = new Set(); x && !visto.has(x.a.styleId); x = porId.get(em(x, 'basedOn')?.a.val)) { visto.add(x.a.styleId); cadeia.unshift(x); }
    const tipos = new Map();
    let bandaLin = 1, bandaCol = 1;
    for (const st of cadeia) {
      const tp = filho(st, 'tblPr');
      if (em(tp, 'tblStyleRowBandSize')) bandaLin = Number(em(tp, 'tblStyleRowBandSize').a.val) || 1;
      if (em(tp, 'tblStyleColBandSize')) bandaCol = Number(em(tp, 'tblStyleColBandSize').a.val) || 1;
      /* v0.6.124: o tcPr direto do estilo (o fundo da tabela inteira, como o azul-claro da Grade 5 Escura) vale como wholeTable, antes das partes */
      if (filho(st, 'tcPr')) { const o = tipos.get('wholeTable') || { tcPr: [], p: {}, r: {} }; o.tcPr.push(filho(st, 'tcPr')); tipos.set('wholeTable', o); }
      for (const c of filhos(st, 'tblStylePr')) {
        const o = tipos.get(c.a.type) || { tcPr: [], p: {}, r: {} };
        o.p = aplicarP(o.p, filho(c, 'pPr')); o.r = aplicarR(o.r, filho(c, 'rPr'), fontesTema);
        if (filho(c, 'tcPr')) o.tcPr.push(filho(c, 'tcPr'));
        tipos.set(c.a.type, o);
      }
    }
    return { tipos, bandaLin, bandaCol };
  };
  return {
    tema: fontesTema,
    estiloTabela: (id) => tabelas(id),
    condicional: (id) => condicionais(id),
    /* v0.6.109: para o estilo de tabela valer por baixo do estilo do parágrafo (ordem do Word: padrões, estilo da tabela, estilo do parágrafo) */
    base: () => base,
    doEstilo: (id) => doEstilo(id),
    idPadrao: () => (padrao ? padrao.a.styleId : null),
    temEstilo: (id) => porId.has(id),
    /** formato de um parágrafo a partir do XML do pPr (texto) */
    paragrafo(pPrXml, { semNumero = false } = {}) {
      const pPr = pPrXml ? arvore(pPrXml) : null;
      const id = em(pPr, 'pStyle')?.a.val || padrao?.a.styleId || 'Normal';
      const e = doEstilo(id);
      const p = aplicarP({ ...e.p, estilo: id }, pPr);
      /* v0.6.109: o rPr de dentro do pPr é só da marca do parágrafo (¶): vale para o parágrafo vazio, não para os trechos de texto */
      const r = { ...e.r }, rMarca = aplicarR({ ...e.r }, em(pPr, 'rPr'), fontesTema);
      if (p.numId && p.numId !== '0' && nums.get(p.numId) && !semNumero) {
        const lv = filhos(nums.get(p.numId), 'lvl').find((l) => Number(l.a.ilvl) === (p.nivel || 0));
        if (lv) {
          const ind = em(lv, 'pPr/ind');
          const esq0 = em(pPr, 'ind');
          if (ind && !esq0) { const q = aplicarP({}, filho(lv, 'pPr')); Object.assign(p, q); }
          /* v0.6.105: um contador por nível; subir de nível zera os de baixo; "%1.%2." usa o número de cada nível (1.1, 1.2...) */
          const niveis = filhos(nums.get(p.numId), 'lvl'), doNivel = (k) => niveis.find((l) => Number(l.a.ilvl) === k);
          const inicio = (k) => recomeca.get(p.numId)?.get(k) ?? Number(em(doNivel(k), 'start')?.a.val ?? 1);
          const nv = p.nivel || 0, cont = contadores.get(p.numId) || [];
          cont[nv] = (cont[nv] ?? inicio(nv) - 1) + 1;
          for (let k = nv + 1; k < 9; k++) cont[k] = undefined;
          contadores.set(p.numId, cont);
          const fmt = em(lv, 'numFmt')?.a.val, txt = em(lv, 'lvlText')?.a.val || '';
          p.marcador = fmt === 'bullet' ? marca(txt) : txt.replace(/%(\d)/g, (_, d) => numeroNo(cont[d - 1] ?? inicio(d - 1), em(doNivel(d - 1), 'numFmt')?.a.val));
          p.lista = fmt === 'bullet' ? 'marcadores' : 'numero';
          /* v0.6.112: a letra, a cor e o negrito do número ou do marcador (rPr do nível) e o alinhamento dele (lvlJc) */
          const lrPr = filho(lv, 'rPr');
          /* v0.6.120 (D-93): o número da lista tem a letra da marca ¶ (e por cima a do nível), como no Word */
          p.marcadorR = lrPr ? aplicarR({ ...rMarca }, lrPr, fontesTema) : em(pPr, 'rPr') ? { ...rMarca } : null;
          p.marcadorJc = em(lv, 'lvlJc')?.a.val || 'left';
        }
      }
      return { p, r, rMarca };
    },
    zerar: () => contadores.clear(),
    fotografar: (k) => { if (fotos.size > 300) fotos.clear(); fotos.set(k, copia(contadores)); },
    /** desenha com os contadores que a medida tinha ao desenhar k (sem andar a numeração do resto) */
    comFoto: (k, f) => {
      const foto = fotos.get(k), salvo = copia(contadores);
      if (foto) { contadores.clear(); for (const [a, b] of foto) contadores.set(a, [...b]); }
      try { return f(); } finally { contadores.clear(); for (const [a, b] of salvo) contadores.set(a, b); }
    },
    trecho: (base, rPrXml) => aplicarR({ ...base }, rPrXml ? arvore(rPrXml) : null, fontesTema),
  };
}

/** Página do sectPr (XML): tamanho, margens e distâncias do cabeçalho e do rodapé, em pt. */
export function lerPagina(sectPrXml) {
  const s = arvore(sectPrXml || '<w:sectPr/>');
  const sz = filho(s, 'pgSz'), mg = filho(s, 'pgMar');
  return {
    largura: tw(sz?.a.w) ?? 595.3, altura: tw(sz?.a.h) ?? 841.9,
    cima: tw(mg?.a.top) ?? 72, baixo: tw(mg?.a.bottom) ?? 72, esq: tw(mg?.a.left) ?? 72, dir: tw(mg?.a.right) ?? 72,
    cab: tw(mg?.a.header) ?? 36, rod: tw(mg?.a.footer) ?? 36,
  };
}
