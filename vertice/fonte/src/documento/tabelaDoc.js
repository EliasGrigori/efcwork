/* Vértice Docs · Documento (v0.6.109): tabela do Word desenhada como o Word desenha.
   Antes (v0.6.104) a tabela ocupava sempre a largura da folha, com borda fina em tudo e sem juntar células; os formulários
   do Elias (cadeia de custódia, etiqueta de endereço) saíam com colunas erradas e linhas por cima umas das outras.
   Agora: colunas da grade (w:tblGrid), células juntas (gridSpan e vMerge), recuo da tabela (tblInd), alinhamento (jc),
   bordas da tabela, do estilo de tabela e de cada célula, sombreamento, margens das células, altura das linhas
   (trHeight) e alinhamento vertical. A mesma função serve à medida, à tela e à impressão. */
import { arvore, filho, filhos, em } from '../planilha/xlsx/xmlArvore.js';
import { filhos as filhosBrutos } from './docx/xmlBruto.js';
import { lerParagrafo } from './docx/lerDocx.js';

const tw = (v) => (v == null ? 0 : Number(v) / 20);
const LADOS = ['top', 'left', 'bottom', 'right'];
const ESTILO_BORDA = { single: 'solid', thick: 'solid', double: 'double', dotted: 'dotted', dashed: 'dashed', dotDash: 'dashed', dotDotDash: 'dotted', triple: 'double', thinThickSmallGap: 'double', thickThinSmallGap: 'double' };

/** uma borda do Word (<w:top w:val w:sz w:color>) em CSS; null = não diz nada; 'none' = sem borda */
function borda(no) {
  if (!no) return null;
  const v = no.a.val;
  if (!v || v === 'nil' || v === 'none') return 'none';
  const pt = Math.max(0.25, (Number(no.a.sz) || 4) / 8);
  const cor = no.a.color && no.a.color !== 'auto' ? '#' + no.a.color : '#000';
  const est = ESTILO_BORDA[v] || 'solid';
  return `${est === 'double' ? Math.max(pt * 3, 1.5) : pt}pt ${est} ${cor}`;
}
/** bordas de um nó tblBorders/tcBorders: { top, left, bottom, right, insideH, insideV } (start/end valem como left/right) */
function bordas(no) {
  const out = {};
  if (!no) return out;
  for (const [k, nomes] of Object.entries({ top: ['top'], left: ['left', 'start'], bottom: ['bottom'], right: ['right', 'end'], insideH: ['insideH'], insideV: ['insideV'] })) {
    for (const n of nomes) { const b = borda(filho(no, n)); if (b) { out[k] = b; break; } }
  }
  return out;
}
function margens(no, pad) {
  const out = { ...pad };
  if (!no) return out;
  for (const [k, nomes] of Object.entries({ top: ['top'], left: ['left', 'start'], bottom: ['bottom'], right: ['right', 'end'] })) {
    for (const n of nomes) { const m = filho(no, n); if (m && m.a.w != null && (!m.a.type || m.a.type === 'dxa')) { out[k] = tw(m.a.w); break; } }
  }
  return out;
}
const pr = (bruto, f, nome) => { const k = filhosBrutos(bruto, f.dentroIni, f.dentroFim).find((x) => x.nome === nome); return k ? arvore(bruto.slice(k.ini, k.fim)) : null; };

const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/** o formato do parágrafo da célula: o estilo da tabela vale onde o estilo do parágrafo não disse nada (o Word faz assim;
    é por isso que a "Tabela com grade" tira o espaço depois do parágrafo dentro da tabela) */
export function comEstiloDaTabela(E, pPr, estilo) {
  const final = E.paragrafo(pPr);
  if (!estilo || !E.temEstilo || !E.temEstilo(estilo) || !E.doEstilo) return final;
  const base = E.base(), tab = E.doEstilo(estilo);
  const idP = (/<w:pStyle w:val="([^"]+)"/.exec(pPr || '') || [])[1] || E.idPadrao();
  const doP = E.doEstilo(idP);
  const p = { ...final.p }, r = { ...final.r }, rMarca = { ...(final.rMarca || final.r) };
  for (const [alvo, de, b, t] of [[p, doP.p, base.p, tab.p], [r, doP.r, base.r, tab.r], [rMarca, doP.r, base.r, tab.r]]) {
    for (const k of Object.keys(t)) {
      if (igual(de[k], b[k]) && igual(alvo[k], de[k]) && !igual(t[k], b[k])) alvo[k] = t[k];
    }
  }
  return { p, r, rMarca };
}

/** desenha a tabela; larguraPt: a largura do corpo (só para tabela sem grade); modo: compatibilityMode do arquivo */
export function desenharTabela(doc, bruto, E, larguraPt, desenharParagrafo, { modo = 15, imagem = null } = {}) {
  const tbl = filhosBrutos(bruto)[0];
  const tblPr = pr(bruto, tbl, 'w:tblPr');
  const grade = filhosBrutos(bruto, tbl.dentroIni, tbl.dentroFim).find((x) => x.nome === 'w:tblGrid');
  const cols = grade ? filhosBrutos(bruto, grade.dentroIni, grade.dentroFim).filter((x) => x.nome === 'w:gridCol').map((g) => tw((/w:w="(\d+)"/.exec(bruto.slice(g.ini, g.fim)) || [])[1])) : [];
  const estilo = em(tblPr, 'tblStyle')?.a.val || null;
  /* bordas e margens: as do estilo da tabela (e dos estilos em que ele se baseia), e por cima as da própria tabela */
  let bTab = {}, mTab = { top: 0, left: 5.4, bottom: 0, right: 5.4 };
  for (const s of [...(estilo && E.estiloTabela ? E.estiloTabela(estilo) : []), tblPr].filter(Boolean)) {
    bTab = { ...bTab, ...bordas(filho(s, 'tblBorders')) };
    mTab = margens(filho(s, 'tblCellMar'), mTab);
  }
  const t = doc.createElement('table');
  t.className = 'dc-tab';
  const larg = cols.reduce((a, b) => a + b, 0) || larguraPt;
  /* tblInd: no Word 2013 em diante, a borda esquerda fica no recuo; antes (modo 14 ou menos), o texto da 1ª célula fica no recuo */
  const ind = tw(em(tblPr, 'tblInd')?.a.w) - (modo < 15 ? mTab.left : 0);
  const jc = em(tblPr, 'jc')?.a.val;
  t.style.cssText = `border-collapse:collapse;table-layout:fixed;width:${larg}pt;${jc === 'center' ? 'margin-left:auto;margin-right:auto' : jc === 'right' || jc === 'end' ? 'margin-left:auto;margin-right:0' : `margin-left:${ind}pt`}`;
  if (cols.length) { const cg = doc.createElement('colgroup'); for (const c of cols) { const col = doc.createElement('col'); col.style.width = c + 'pt'; cg.appendChild(col); } t.appendChild(cg); }

  const linhas = filhosBrutos(bruto, tbl.dentroIni, tbl.dentroFim).filter((x) => x.nome === 'w:tr');
  /* 1ª volta: onde cada célula começa na grade, quantas colunas ocupa e se continua a de cima (vMerge) */
  const mapa = linhas.map((tr) => {
    let c = 0;
    const trPr = pr(bruto, tr, 'w:trPr');
    c += Number(em(trPr, 'gridBefore')?.a.val || 0);
    const cel = filhosBrutos(bruto, tr.dentroIni, tr.dentroFim).filter((x) => x.nome === 'w:tc').map((tc) => {
      const tcPr = pr(bruto, tc, 'w:tcPr');
      const span = Number(em(tcPr, 'gridSpan')?.a.val || 1);
      const vm = em(tcPr, 'vMerge');
      const o = { tc, tcPr, col: c, span, junta: !!vm && vm.a.val !== 'restart' };
      c += span;
      return o;
    });
    return { tr, trPr, cel };
  });
  mapa.forEach((l, i) => l.cel.forEach((o) => {
    if (o.junta) return;
    let n = 1;
    for (let k = i + 1; k < mapa.length; k++) { const de = mapa[k].cel.find((x) => x.col === o.col); if (de && de.junta) n++; else break; }
    o.linhas = n;
  }));

  const nLin = mapa.length, nCol = cols.length || Math.max(1, ...mapa.map((l) => l.cel.reduce((a, o) => a + o.span, 0)));
  mapa.forEach((l, i) => {
    const linha = doc.createElement('tr');
    const h = em(l.trPr, 'trHeight');
    if (h && Number(h.a.val)) linha.style.height = tw(h.a.val) + 'pt'; /* "pelo menos" (o padrão do Word); "exata" corta abaixo */
    const exata = h && h.a.hRule === 'exact';
    l.cel.forEach((o, k) => {
      if (o.junta) return;
      const td = doc.createElement('td');
      td.setAttribute('data-cel', i + ':' + k); /* v0.6.113: a tabela editável copia o desenho de cada célula (tabelaVista.js) */
      if (o.span > 1) td.colSpan = o.span;
      if (o.linhas > 1) td.rowSpan = o.linhas;
      const ult = i + (o.linhas || 1) - 1;
      const bC = bordas(filho(o.tcPr, 'tcBorders'));
      const lado = {
        top: bC.top ?? (i === 0 ? bTab.top : bTab.insideH),
        bottom: bC.bottom ?? (ult === nLin - 1 ? bTab.bottom : bTab.insideH),
        left: bC.left ?? (o.col === 0 ? bTab.left : bTab.insideV),
        right: bC.right ?? (o.col + o.span >= nCol ? bTab.right : bTab.insideV),
      };
      const m = margens(filho(o.tcPr, 'tcMar'), mTab);
      const shd = em(o.tcPr, 'shd');
      const fundo = shd && shd.a.fill && shd.a.fill !== 'auto' ? '#' + shd.a.fill : '';
      const va = em(o.tcPr, 'vAlign')?.a.val;
      td.style.cssText = LADOS.map((k) => `border-${k}:${lado[k] || 'none'}`).join(';')
        + `;padding:${m.top}pt ${m.right}pt ${m.bottom}pt ${m.left}pt;vertical-align:${va === 'center' ? 'middle' : va === 'bottom' ? 'bottom' : 'top'}`
        + (fundo ? `;background:${fundo}` : '') + (exata ? `;height:${tw(h.a.val)}pt;overflow:hidden` : '');
      const caixa = exata ? doc.createElement('div') : td;
      if (exata) { caixa.style.cssText = `max-height:${tw(h.a.val)}pt;overflow:hidden`; td.appendChild(caixa); }
      const largCel = (cols.slice(o.col, o.col + o.span).reduce((a, b) => a + b, 0) || larg / nCol) - m.left - m.right;
      filhosBrutos(bruto, o.tc.dentroIni, o.tc.dentroFim).filter((f) => f.nome !== 'w:tcPr').forEach((f, j) => {
        if (f.nome === 'w:p') {
          const pp = lerParagrafo(bruto, f);
          const el = desenharParagrafo(doc, pp, E, undefined, imagem, comEstiloDaTabela(E, pp.pPr, estilo)).el;
          el.setAttribute('data-f', j);
          caixa.appendChild(el);
        } else if (f.nome === 'w:tbl') {
          caixa.appendChild(desenharTabela(doc, bruto.slice(f.ini, f.fim), E, largCel, desenharParagrafo, { modo, imagem }));
        }
      });
      linha.appendChild(td);
    });
    t.appendChild(linha);
  });
  return t;
}

/** o texto da tabela, para contar palavras */
export const textoDaTabela = (bruto) => (bruto.match(/<w:t(?:\s[^>]*)?>[^<]*<\/w:t>/g) || []).map((x) => x.replace(/<[^>]+>/g, '')).join(' ');
