/* Vértice Docs · Documento (v0.6.109): tabela do Word desenhada como o Word desenha.
   Antes (v0.6.104) a tabela ocupava sempre a largura da folha, com borda fina em tudo e sem juntar células; os formulários
   do Elias (cadeia de custódia, etiqueta de endereço) saíam com colunas erradas e linhas por cima umas das outras.
   Agora: colunas da grade (w:tblGrid), células juntas (gridSpan e vMerge), recuo da tabela (tblInd), alinhamento (jc),
   bordas da tabela, do estilo de tabela e de cada célula, sombreamento, margens das células, altura das linhas
   (trHeight) e alinhamento vertical. A mesma função serve à medida, à tela e à impressão. */
import { arvore, filho, filhos, em } from '../planilha/xlsx/xmlArvore.js';
import { filhos as filhosBrutos, semCaixa, blocosDe } from './docx/xmlBruto.js';
import { porEspacos } from './espacos.js'; import { lerParagrafo } from './docx/lerDocx.js';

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
export function comEstiloDaTabela(E, pPr, estilo, conds = []) {
  const final = E.paragrafo(pPr);
  if (!estilo || !E.temEstilo || !E.temEstilo(estilo) || !E.doEstilo) return final;
  const orig = { p: final.p, r: final.r };
  const base = E.base(), tab = E.doEstilo(estilo);
  const idP = (/<w:pStyle w:val="([^"]+)"/.exec(pPr || '') || [])[1] || E.idPadrao();
  const doP = E.doEstilo(idP);
  const p = { ...final.p }, r = { ...final.r }, rMarca = { ...(final.rMarca || final.r) };
  for (const [alvo, de, b, t] of [[p, doP.p, base.p, tab.p], [r, doP.r, base.r, tab.r], [rMarca, doP.r, base.r, tab.r]]) {
    for (const k of Object.keys(t)) {
      if (igual(de[k], b[k]) && igual(alvo[k], de[k]) && !igual(t[k], b[k])) alvo[k] = t[k];
    }
  }
  /* v0.6.117: por cima, a formatação condicional da célula (cabeçalho em negrito e branco, tiras...), onde o parágrafo não disse nada */
  for (const c of conds) {
    for (const [alvo, de, b, t, o] of [[p, doP.p, base.p, c.p, orig.p], [r, doP.r, base.r, c.r, orig.r], [rMarca, doP.r, base.r, c.r, orig.r]]) {
      for (const k of Object.keys(t)) if (igual(de[k], b[k]) && igual(o[k], de[k])) alvo[k] = t[k];
    }
  }
  return { p, r, rMarca };
}

/** desenha a tabela; larguraPt: a largura do corpo (só para tabela sem grade); modo: compatibilityMode do arquivo */
let fundo = 0; /* v0.6.257 (D-136): tabela dentro de tabela sem fim (arquivo estragado) estourava a pilha */
export function desenharTabela(...a) {
  if (fundo > 25) { const d = a[0].createElement('div'); d.textContent = '…'; return d; } fundo++; try { return desenharTabela1(...a); } finally { fundo--; }
}
function desenharTabela1(doc, bruto, E, larguraPt, desenharParagrafo, { modo = 15, imagem = null } = {}) {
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
  const rtl = !!em(tblPr, 'bidiVisual') && em(tblPr, 'bidiVisual').a.val !== '0'; /* v0.6.169 (0.8.1a): Direção da tabela da direita para a esquerda (a 1.ª coluna fica à direita, como no Word) */
  t.style.cssText = `border-collapse:collapse;table-layout:fixed;width:${larg}pt;${jc === 'center' ? 'margin-left:auto;margin-right:auto' : (jc === 'right' || jc === 'end') !== rtl ? 'margin-left:auto;margin-right:' + (rtl ? ind : 0) + 'pt' : `margin-left:${ind}pt`}${rtl ? ';direction:rtl' : ''}`;
  if (cols.length) { const cg = doc.createElement('colgroup'); for (const c of cols) { const col = doc.createElement('col'); col.style.width = c + 'pt'; cg.appendChild(col); } t.appendChild(cg); }

  const linhas = semCaixa(bruto, tbl.dentroIni, tbl.dentroFim, 'w:tr') /* v0.6.263: também as de dentro de controle */;
  /* 1ª volta: onde cada célula começa na grade, quantas colunas ocupa e se continua a de cima (vMerge) */
  const mapa = linhas.map((tr) => {
    let c = 0;
    const trPr = pr(bruto, tr, 'w:trPr');
    const vao = Number(em(trPr, 'gridBefore')?.a.val || 0); c += vao;
    const cel = semCaixa(bruto, tr.dentroIni, tr.dentroFim, 'w:tc').map((tc) => {
      const tcPr = pr(bruto, tc, 'w:tcPr');
      const span = Number(em(tcPr, 'gridSpan')?.a.val || 1);
      const vm = em(tcPr, 'vMerge');
      const o = { tc, tcPr, col: c, span, junta: !!vm && vm.a.val !== 'restart' };
      c += span;
      return o;
    });
    return { tr, trPr, cel, vao };
  });
  mapa.forEach((l, i) => l.cel.forEach((o) => {
    if (o.junta) return;
    let n = 1;
    for (let k = i + 1; k < mapa.length; k++) { const de = mapa[k].cel.find((x) => x.col === o.col); if (de && de.junta) n++; else break; }
    o.linhas = n;
  }));

  const nLin = mapa.length, nCol = cols.length || Math.max(1, ...mapa.map((l) => l.cel.reduce((a, o) => a + o.span, 0)));
  /* v0.6.117: o que a tabela liga do estilo (tblLook: cabeçalho, total, tiras, 1ª e última coluna) e as partes do estilo de cada célula */
  const cond = estilo && E.condicional ? E.condicional(estilo) : null;
  const lk = em(tblPr, 'tblLook'), hx = lk && lk.a.val ? parseInt(lk.a.val, 16) : 0x04a0;
  const liga = (at, bit) => (lk && lk.a[at] != null ? lk.a[at] === '1' || lk.a[at] === 'true' : !!(hx & bit));
  const look = { cab: liga('firstRow', 0x20), tot: liga('lastRow', 0x40), c1: liga('firstColumn', 0x80), cN: liga('lastColumn', 0x100), semH: liga('noHBand', 0x200), semV: liga('noVBand', 0x400) };
  const tiposDe = (i, ult, col, span) => {
    if (!cond || !cond.tipos.size) return [];
    const fim = col + span >= nCol, cab = look.cab && i === 0, tot = look.tot && ult === nLin - 1, t = ['wholeTable'];
    if (!look.semV && !(look.c1 && col === 0) && !(look.cN && fim)) t.push(Math.floor((col - (look.c1 ? 1 : 0)) / cond.bandaCol) % 2 ? 'band2Vert' : 'band1Vert');
    if (!look.semH && !cab && !tot) t.push(Math.floor((i - (look.cab ? 1 : 0)) / cond.bandaLin) % 2 ? 'band2Horz' : 'band1Horz');
    if (cab) t.push('firstRow');
    if (tot) t.push('lastRow');
    if (look.c1 && col === 0) t.push('firstCol');
    if (look.cN && fim) t.push('lastCol');
    if (cab && look.c1 && col === 0) t.push('nwCell');
    if (cab && look.cN && fim) t.push('neCell');
    if (tot && look.c1 && col === 0) t.push('swCell');
    if (tot && look.cN && fim) t.push('seCell');
    return t.filter((x) => cond.tipos.has(x));
  };
  /* as bordas e o fundo das partes do estilo: dentro da parte (a linha toda, a coluna toda) valem as bordas internas dela */
  const LINHA_TODA = new Set(['wholeTable', 'band1Vert', 'band2Vert', 'firstCol', 'lastCol']), COLUNA_TODA = new Set(['wholeTable', 'band1Horz', 'band2Horz', 'firstRow', 'lastRow']);
  const doEstiloNa = (tipos, i, ult, col, span) => {
    const b = {};
    let fundo;
    for (const tp of tipos) for (const tc of cond.tipos.get(tp).tcPr) {
      const s = em(tc, 'shd');
      if (s && s.a.fill) fundo = s.a.fill === 'auto' ? '' : '#' + s.a.fill;
      const x = bordas(filho(tc, 'tcBorders')), lt = LINHA_TODA.has(tp), ct = COLUNA_TODA.has(tp);
      const top = lt && i > 0 ? x.insideH : x.top, bottom = lt && ult < nLin - 1 ? x.insideH : x.bottom;
      const left = ct && col > 0 ? x.insideV : x.left, right = ct && col + span < nCol ? x.insideV : x.right;
      for (const [k, v] of [['top', top], ['bottom', bottom], ['left', left], ['right', right]]) if (v) b[k] = v;
    }
    return { b, fundo };
  };
  mapa.forEach((l, i) => {
    const linha = doc.createElement('tr');
    const h = em(l.trPr, 'trHeight');
    if (h && Number(h.a.val)) linha.style.height = tw(h.a.val) + 'pt'; /* "pelo menos" (o padrão do Word); "exata" corta abaixo */
    const exataLin = h && h.a.hRule === 'exact';
    const tc = em(l.trPr, 'tblHeader'); if (tc && tc.a.val !== '0' && tc.a.val !== 'false') linha.setAttribute('data-cab', ''); /* v0.6.118: repete no alto de cada folha */
    { const cs = em(l.trPr, 'cantSplit'); if (exataLin || (cs && !/^(0|false|off)$/.test(cs.a.val || ''))) linha.setAttribute('data-inteira', ''); } /* v0.6.320: não se divide entre folhas */
    if (l.vao > 0) { const v = doc.createElement('td'); v.className = 'dc-vao-ini'; v.colSpan = l.vao; linha.appendChild(v); } /* v0.6.293: a linha que começa depois das outras */
    l.cel.forEach((o, k) => {
      if (o.junta) return;
      const td = doc.createElement('td');
      td.setAttribute('data-cel', i + ':' + k); /* v0.6.113: a tabela editável copia o desenho de cada célula (tabelaVista.js) */
      if (o.span > 1) td.colSpan = o.span;
      if (o.linhas > 1) td.rowSpan = o.linhas;
      const ult = i + (o.linhas || 1) - 1;
      /* v0.6.324 (D-275): a célula mesclada para baixo que começa numa linha de altura exata vai até o fim das linhas dela (no papel o texto era cortado na altura da 1ª) */
      const hs = mapa.slice(i, ult + 1).map((x) => em(x.trPr, 'trHeight')), exata = exataLin && hs.every((x) => x && x.a.hRule === 'exact'), altEx = exata ? hs.reduce((a, x) => a + tw(x.a.val), 0) : 0;
      const bC = bordas(filho(o.tcPr, 'tcBorders'));
      const tipos = tiposDe(i, ult, o.col, o.span), dE = tipos.length ? doEstiloNa(tipos, i, ult, o.col, o.span) : { b: {} };
      const lado = {
        top: bC.top ?? dE.b.top ?? (i === 0 ? bTab.top : bTab.insideH),
        bottom: bC.bottom ?? dE.b.bottom ?? (ult === nLin - 1 ? bTab.bottom : bTab.insideH),
        left: bC.left ?? dE.b.left ?? (o.col === 0 ? bTab.left : bTab.insideV),
        right: bC.right ?? dE.b.right ?? (o.col + o.span >= nCol ? bTab.right : bTab.insideV),
      };
      const m = margens(filho(o.tcPr, 'tcMar'), mTab);
      const shd = em(o.tcPr, 'shd');
      const fundo = shd && shd.a.fill ? (shd.a.fill !== 'auto' ? '#' + shd.a.fill : '') : dE.fundo || '';
      const va = em(o.tcPr, 'vAlign')?.a.val;
      const dir = em(o.tcPr, 'textDirection')?.a.val; /* v0.6.119: Direção do Texto (de cima para baixo, de baixo para cima) */
      const escrita = dir === 'tbRl' || dir === 'tbRlV' ? ';writing-mode:vertical-rl' : dir === 'btLr' ? ';writing-mode:sideways-lr' : '';
      td.style.cssText = LADOS.map((k) => `border-${k}:${lado[k] || 'none'}`).join(';')
        + `;padding:${m.top}pt ${m.right}pt ${m.bottom}pt ${m.left}pt;vertical-align:${va === 'center' ? 'middle' : va === 'bottom' ? 'bottom' : 'top'}`
        + (fundo ? `;background:${fundo}` : '') + (exata ? `;height:${altEx}pt;overflow:hidden` : '') + escrita + (rtl ? ';direction:ltr' : '');
      const caixa = exata ? doc.createElement('div') : td;
      if (exata) { caixa.style.cssText = `max-height:${altEx}pt;overflow:hidden`; td.appendChild(caixa); }
      const largCel = (cols.slice(o.col, o.col + o.span).reduce((a, b) => a + b, 0) || larg / nCol) - m.left - m.right;
      const fila = []; /* v0.6.325 (D-285): o espaço antes e depois dos parágrafos da célula */
      filhosBrutos(bruto, o.tc.dentroIni, o.tc.dentroFim).filter((f) => f.nome !== 'w:tcPr').forEach((f0, j) => (f0.nome === 'w:sdt' || f0.nome === 'w:customXml' ? blocosDe(bruto, f0.ini, f0.fim) : [f0]).forEach((f) => { /* v0.6.263: controle dentro da célula */
        if (f.nome === 'w:p') {
          const pp = lerParagrafo(bruto, f);
          const vazioP = !pp.itens.length, dp = desenharParagrafo(doc, pp, E, undefined, imagem, comEstiloDaTabela(E, pp.pPr, estilo, tipos.map((tp) => cond.tipos.get(tp)))), el = dp.el; fila.push({ el, f: dp.f, vazio: vazioP });
          el.setAttribute('data-f', j);
          /* v0.6.120 (D-93): no texto em pé, o recuo do parágrafo vai ao longo da linha (em cima e embaixo), não dos lados */
          if (escrita) { const s = el.style; s.paddingInlineStart = s.paddingLeft; s.paddingInlineEnd = s.paddingRight; s.paddingLeft = '0pt'; s.paddingRight = '0pt'; }
          else el.style.marginRight = '-1pt'; /* v0.6.120 (D-93): o Word deixa caber o texto que passa por um fio (0,01 pt); o navegador quebrava a linha */
          caixa.appendChild(el);
        } else if (f.nome === 'w:tbl') {
          const sub = bruto.slice(f.ini, f.fim);
          if (E.fotografar) E.fotografar(sub); /* v0.6.120 (D-93): a tabela de dentro fica ilha no editor e é desenhada de novo na tela */
          const td2 = desenharTabela(doc, sub, E, largCel, desenharParagrafo, { modo, imagem }); td2.setAttribute('data-f', j); caixa.appendChild(td2); fila.push({ el: td2, tab: true }); /* v0.6.236: a de dentro também se edita */
        }
      }));
      { const u = fila[fila.length - 1], a = fila[fila.length - 2]; if (u && u.vazio && a && a.tab) { u.el.style.height = '0pt'; u.f = null; } } /* v0.6.326 (D-301): o parágrafo vazio que o Word exige depois da tabela de dentro não ocupa lugar na célula */
      porEspacos(fila, E.somaEspaco); if (escrita) for (const { el: { style: s } } of fila) { s.marginBlockStart = s.marginTop; s.marginBlockEnd = s.marginBottom; s.marginInline = '0'; }
      if (exata && caixa.querySelector('.dc-ancora > *')) { caixa.style.overflow = 'visible'; td.style.overflow = 'visible'; } /* v0.6.280: a altura exata corta o texto, não o desenho flutuante (o cartão de visita saía pela metade no papel) */
      linha.appendChild(td);
    });
    t.appendChild(linha);
  });
  return t;
}

/** v0.6.120 (D-93): o texto em pé (Direção do Texto) quebra na altura da linha, como no Word: a linha fica da altura que as outras
    células pedem, e o texto em pé se ajeita nela em mais de uma coluna de letras. Só cresce a linha quando nem assim cabe na largura.
    Precisa da tabela já no documento (fora da tela serve); a altura fica no estilo da célula e vai junto para a tabela da tela. */
export function ajustarVerticais(t) {
  const vs = [...t.querySelectorAll('td')].filter((td) => /writing-mode:\s*(vertical|sideways)/.test(td.style.cssText) && !/;\s*height:/.test(';' + td.style.cssText)).reverse();
  if (!vs.length) return;
  /* 1) sem o texto em pé (todas de uma vez: uma linha com várias células em pé não pode crescer por causa das outras), a altura que sobra */
  const guardado = vs.map((td) => [...td.children].map((f) => [f, f.style.display]));
  guardado.flat().forEach(([f]) => { f.style.display = 'none'; });
  const livre = vs.map((td) => { const cs = getComputedStyle(td); return Math.max(0, td.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)); });
  guardado.flat().forEach(([f, d]) => { f.style.display = d; });
  vs.forEach((td, k) => { td.style.height = livre[k] + 'px'; });
  /* 2) o texto quebra nessa altura; se nem em várias colunas de letras cabe na largura, a linha cresce só o necessário */
  vs.forEach((td, k) => {
    const cabe = (h) => { td.style.height = h + 'px'; return td.scrollWidth <= td.clientWidth + 1; };
    let h = livre[k];
    if (!cabe(h)) {
      td.style.height = ''; let lo = h, hi = Math.max(h, td.getBoundingClientRect().height);
      for (let n = 0; n < 8 && hi - lo > 1; n++) { const m = (lo + hi) / 2; if (cabe(m)) hi = m; else lo = m; }
      h = hi;
    }
    td.style.height = (h * 0.75).toFixed(2) + 'pt';
  });
}

/** o texto da tabela, para contar palavras */
/** v0.6.265: o texto corrido de um bloco: os trechos do mesmo parágrafo juntos (a palavra partida em dois trechos é uma só), tabulação e quebra separam */
export const textoDaTabela = (bruto) => bruto.replace(/<mc:Fallback>.*?<\/mc:Fallback>/gs, '').split('</w:p>').map((p) => (p.match(/<w:t(?:\s[^>]*)?>[^<]*<\/w:t>|<w:(?:tab|br|cr)\b[^>]*\/>/g) || []).map((x) => (x.startsWith('<w:t>') || x.startsWith('<w:t ') ? x.replace(/<[^>]+>/g, '') : ' ')).join('')).join(' ').trim();
