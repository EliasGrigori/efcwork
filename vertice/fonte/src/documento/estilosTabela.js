/* Vértice Docs · Documento (v0.6.117, 3ª parte da v0.7.1): Design da Tabela do Word.
   Estilos de tabela prontos (com cabeçalho, tiras, 1ª coluna, como os do Word), as Opções de Estilo de Tabela (tblLook),
   Sombreamento e Bordas das células escolhidas. O estilo entra no styles.xml do arquivo só se faltar (pelo nome do Word,
   para o Word reconhecer); as cores ficam escritas no próprio estilo. */

const borda = (lado, cor, sz = 4, val = 'single') => `<w:${lado} w:val="${val}" w:sz="${sz}" w:space="0" w:color="${cor}"/>`;
const bordas = (cor, lados = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'], sz = 4) => `<w:tblBorders>${lados.map((l) => borda(l, cor, sz)).join('')}</w:tblBorders>`;
const parte = (tipo, { negrito = false, cor = null, fundo = null, tc = '' } = {}) => `<w:tblStylePr w:type="${tipo}">`
  + (negrito || cor ? `<w:rPr>${negrito ? '<w:b/><w:bCs/>' : ''}${cor ? `<w:color w:val="${cor}"/>` : ''}</w:rPr>` : '')
  + (fundo || tc ? `<w:tcPr>${tc}${fundo ? `<w:shd w:val="clear" w:color="auto" w:fill="${fundo}"/>` : ''}</w:tcPr>` : '') + '</w:tblStylePr>';
const tcB = (lados) => `<w:tcBorders>${lados}</w:tcBorders>`;

/** os estilos prontos: chave, nome no Word, nome em português, id e o XML de dentro do estilo (as amostras da galeria estão em amostrasTabela.js) */
export const ESTILOS_TABELA = [
  { k: 'grade', nome: 'Table Grid', pt: 'Tabela com Grade', id: 'Tabelacomgrade',
    xml: `<w:tblPr>${bordas('auto')}</w:tblPr>` },
  { k: 'simples1', nome: 'Plain Table 1', pt: 'Tabela Simples 1', id: 'TabelaSimples1',
    xml: `<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/>${bordas('BFBFBF')}</w:tblPr>`
      + parte('firstRow', { negrito: true }) + parte('lastRow', { negrito: true, tc: tcB(borda('top', 'BFBFBF', 4, 'double')) }) + parte('firstCol', { negrito: true }) + parte('lastCol', { negrito: true })
      + parte('band1Vert', { fundo: 'F2F2F2' }) + parte('band1Horz', { fundo: 'F2F2F2' }) },
  { k: 'grade1', nome: 'Grid Table 1 Light', pt: 'Tabela de Grade 1 Clara', id: 'TabeladeGrade1Clara',
    xml: `<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/>${bordas('999999')}</w:tblPr>`
      + parte('firstRow', { negrito: true, tc: tcB(borda('bottom', '666666', 12)) }) + parte('lastRow', { negrito: true, tc: tcB(borda('top', '666666', 4, 'double')) })
      + parte('firstCol', { negrito: true }) + parte('lastCol', { negrito: true }) },
  { k: 'grade4azul', nome: 'Grid Table 4 Accent 1', pt: 'Tabela de Grade 4 - Ênfase 1', id: 'TabeladeGrade4-nfase1',
    xml: `<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/>${bordas('8EAADB')}</w:tblPr>`
      + parte('firstRow', { negrito: true, cor: 'FFFFFF', fundo: '4472C4', tc: tcB(['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((l) => borda(l, '4472C4')).join('')) })
      + parte('lastRow', { negrito: true, tc: tcB(borda('top', '4472C4', 4, 'double')) }) + parte('firstCol', { negrito: true }) + parte('lastCol', { negrito: true })
      + parte('band1Vert', { fundo: 'D9E2F3' }) + parte('band1Horz', { fundo: 'D9E2F3' }) },
  { k: 'grade4verde', nome: 'Grid Table 4 Accent 6', pt: 'Tabela de Grade 4 - Ênfase 6', id: 'TabeladeGrade4-nfase6',
    xml: `<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/>${bordas('A8D08D')}</w:tblPr>`
      + parte('firstRow', { negrito: true, cor: 'FFFFFF', fundo: '70AD47', tc: tcB(['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((l) => borda(l, '70AD47')).join('')) })
      + parte('lastRow', { negrito: true, tc: tcB(borda('top', '70AD47', 4, 'double')) }) + parte('firstCol', { negrito: true }) + parte('lastCol', { negrito: true })
      + parte('band1Vert', { fundo: 'E2EFD9' }) + parte('band1Horz', { fundo: 'E2EFD9' }) },
  { k: 'lista3azul', nome: 'List Table 3 Accent 1', pt: 'Tabela de Lista 3 - Ênfase 1', id: 'TabeladeLista3-nfase1',
    xml: `<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/>${bordas('4472C4', ['top', 'left', 'bottom', 'right'])}</w:tblPr>`
      + parte('firstRow', { negrito: true, cor: 'FFFFFF', fundo: '4472C4' }) + parte('lastRow', { negrito: true, tc: tcB(borda('top', '4472C4', 4, 'double')) })
      + parte('firstCol', { negrito: true }) + parte('lastCol', { negrito: true })
      + parte('band1Horz', { tc: tcB(borda('top', '4472C4') + borda('bottom', '4472C4')) }) },
  { k: 'grade5azul', nome: 'Grid Table 5 Dark Accent 1', pt: 'Tabela de Grade 5 Escura - Ênfase 1', id: 'TabeladeGrade5Escura-nfase1',
    xml: `<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/>${bordas('FFFFFF')}</w:tblPr><w:tcPr><w:shd w:val="clear" w:color="auto" w:fill="D9E2F3"/></w:tcPr>`
      + parte('firstRow', { negrito: true, cor: 'FFFFFF', fundo: '4472C4' }) + parte('lastRow', { negrito: true, cor: 'FFFFFF', fundo: '4472C4' })
      + parte('firstCol', { negrito: true, cor: 'FFFFFF', fundo: '4472C4' }) + parte('lastCol', { negrito: true, cor: 'FFFFFF', fundo: '4472C4' })
      + parte('band1Vert', { fundo: 'B4C6E7' }) + parte('band1Horz', { fundo: 'B4C6E7' }) },
  { k: 'lista1', nome: 'List Table 1 Light', pt: 'Tabela de Lista 1 Clara', id: 'TabeladeLista1Clara',
    xml: '<w:tblPr><w:tblStyleRowBandSize w:val="1"/><w:tblStyleColBandSize w:val="1"/></w:tblPr>'
      + parte('firstRow', { negrito: true, tc: tcB(borda('bottom', '666666')) }) + parte('lastRow', { negrito: true, tc: tcB(borda('top', '666666')) })
      + parte('firstCol', { negrito: true }) + parte('lastCol', { negrito: true }) + parte('band1Vert', { fundo: 'E7E6E6' }) + parte('band1Horz', { fundo: 'E7E6E6' }) },
];

/** garante o estilo no styles.xml: { id, xml } (se já existe um com o mesmo nome do Word, usa o id dele) */
export function garantirEstiloTabela(stylesXml, est) {
  const nomes = [est.nome, est.pt].map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const achado = new RegExp(`<w:style\\b[^>]*w:type="table"[^>]*w:styleId="([^"]+)"[^>]*>(?:(?!<\\/w:style>)[\\s\\S])*?<w:name w:val="(?:${nomes})"\\/>`, 'i').exec(stylesXml || '');
  if (achado) return { id: achado[1], xml: stylesXml };
  if (!stylesXml || !/<\/w:styles>/.test(stylesXml)) return { id: null, xml: stylesXml };
  const pPr = '<w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>';
  const xml = `<w:style w:type="table" w:styleId="${est.id}"><w:name w:val="${est.nome}"/><w:basedOn w:val="Tabelanormal"/><w:uiPriority w:val="${est.k === 'grade' ? 39 : 40}"/>${pPr}${est.xml}</w:style>`;
  return { id: est.id, xml: stylesXml.replace('</w:styles>', xml + '</w:styles>') };
}

/* ---------- Opções de Estilo de Tabela (tblLook) ---------- */
export const OPCOES_LOOK = [
  ['tabelaDoc.cabecalho', 'firstRow', 0x20, false], ['tabelaDoc.total', 'lastRow', 0x40, false], ['tabelaDoc.tirasLinhas', 'noHBand', 0x200, true],
  ['tabelaDoc.primeiraCol', 'firstColumn', 0x80, false], ['tabelaDoc.ultimaCol', 'lastColumn', 0x100, false], ['tabelaDoc.tirasColunas', 'noVBand', 0x400, true],
];
/** o tblLook da tabela como objeto { firstRow: true, ... } (sem tblLook: o padrão do Word, 04A0) */
export function lerLook(cabeca) {
  const m = /<w:tblLook\b([^>]*)\/>/.exec(cabeca || '');
  const at = (n) => { const x = m && new RegExp(`w:${n}="([^"]*)"`).exec(m[1]); return x ? x[1] : null; };
  const hx = m && at('val') ? parseInt(at('val'), 16) : 0x04a0;
  const o = {};
  for (const [, n, bit] of OPCOES_LOOK) { const v = at(n); o[n] = v != null ? v === '1' || v === 'true' : !!(hx & bit); }
  return o;
}
/** a opção ligada para a tela (Linhas em Tiras = noHBand desligado) */
export const opcaoLigada = (look, id) => { const o = OPCOES_LOOK.find((x) => x[0] === id); return o ? (o[3] ? !look[o[1]] : !!look[o[1]]) : undefined; };
/** cabeça da tabela (tblPr...) com o tblLook novo */
export function comLook(cabeca, look) {
  let val = 0;
  for (const [, n, bit] of OPCOES_LOOK) if (look[n]) val |= bit;
  const el = `<w:tblLook w:val="${val.toString(16).toUpperCase().padStart(4, '0')}" ${OPCOES_LOOK.map(([, n]) => `w:${n}="${look[n] ? 1 : 0}"`).join(' ')}/>`;
  if (/<w:tblLook\b[^>]*\/>/.test(cabeca)) return cabeca.replace(/<w:tblLook\b[^>]*\/>/, el);
  return cabeca.replace(/<\/w:tblPr>/, el + '</w:tblPr>');
}
/** cabeça da tabela com o estilo novo (tblStyle é o 1º filho do tblPr) */
export function comEstilo(cabeca, id) {
  if (/<w:tblStyle\b[^>]*\/>/.test(cabeca)) return cabeca.replace(/<w:tblStyle\b[^>]*\/>/, `<w:tblStyle w:val="${id}"/>`);
  if (/<w:tblPr\s*\/>/.test(cabeca)) return cabeca.replace(/<w:tblPr\s*\/>/, `<w:tblPr><w:tblStyle w:val="${id}"/></w:tblPr>`);
  if (/<w:tblPr>/.test(cabeca)) return cabeca.replace('<w:tblPr>', `<w:tblPr><w:tblStyle w:val="${id}"/>`);
  return `<w:tblPr><w:tblStyle w:val="${id}"/></w:tblPr>` + cabeca;
}
export const estiloDaTabela = (cabeca) => (/<w:tblStyle w:val="([^"]+)"/.exec(cabeca || '') || [])[1] || null;

/* ---------- tcPr: sombreamento e bordas ---------- */
const ORDEM_TC = ['cnfStyle', 'tcW', 'gridSpan', 'hMerge', 'vMerge', 'tcBorders', 'shd', 'noWrap', 'tcMar', 'textDirection', 'tcFitText', 'vAlign', 'hideMark'];
/** troca (ou tira, xml null) um filho do tcPr, na ordem do Word */
export function noTcPr(tcPr, nome, xml) {
  let x = tcPr && /^<w:tcPr\b/.test(tcPr) ? tcPr.replace(/^<w:tcPr\s*\/>$/, '<w:tcPr></w:tcPr>') : '<w:tcPr></w:tcPr>';
  x = x.replace(new RegExp(`<w:${nome}\\b[^>]*\\/>|<w:${nome}\\b[^>]*>[\\s\\S]*?<\\/w:${nome}>`), '');
  if (!xml) return x;
  const depois = ORDEM_TC.slice(ORDEM_TC.indexOf(nome) + 1);
  const m = new RegExp(`<w:(${depois.join('|')})\\b`).exec(x);
  return m ? x.slice(0, m.index) + xml + x.slice(m.index) : x.replace(/<\/w:tcPr>$/, xml + '</w:tcPr>');
}
const LADOS_TC = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV', 'tl2br', 'tr2bl'];
/** muda os lados do tcBorders (lados: { top: xml|null|'nil' }); o resto fica */
export function comBordas(tcPr, lados, caneta = null) { /* v0.6.123: a caneta (estilo, espessura em oitavos de pt, cor) */
  const atual = (/<w:tcBorders>([\s\S]*?)<\/w:tcBorders>/.exec(tcPr || '') || [])[1] || '';
  const tem = {};
  for (const m of atual.matchAll(/<w:(\w+)\b[^>]*\/>/g)) tem[m[1] === 'start' ? 'left' : m[1] === 'end' ? 'right' : m[1]] = m[0].replace(/^<w:(start|end)\b/, (s, n) => (n === 'start' ? '<w:left' : '<w:right'));
  const c = caneta || {};
  for (const [k, v] of Object.entries(lados)) tem[k] = v === 'nil' ? `<w:${k} w:val="nil"/>` : v ? borda(k, c.cor || 'auto', c.sz || 4, c.val || 'single') : undefined;
  const dentro = LADOS_TC.map((k) => tem[k]).filter(Boolean).join('');
  return noTcPr(tcPr, 'tcBorders', dentro ? `<w:tcBorders>${dentro}</w:tcBorders>` : null);
}
export const comFundo = (tcPr, hex) => noTcPr(tcPr, 'shd', hex ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex}"/>` : null);

/** quais lados de cada célula do retângulo cada opção de Bordas pinta: (cel, q) → { top, left, bottom, right } (true pinta, 'nil' tira) */
export function ladosDaBorda(tipo, cel, q) {
  const fora = { top: cel.r0 === q.r0, bottom: cel.r0 + cel.rs - 1 === q.r1, left: cel.c0 === q.c0, right: cel.c0 + cel.cs - 1 === q.c1 };
  const o = {};
  for (const k of ['top', 'bottom', 'left', 'right']) {
    const h = k === 'top' || k === 'bottom';
    const quer = { todas: true, nenhuma: true, externas: fora[k], internas: !fora[k], superior: k === 'top' && fora[k], inferior: k === 'bottom' && fora[k],
      esquerda: k === 'left' && fora[k], direita: k === 'right' && fora[k], horizInterna: h && !fora[k], vertInterna: !h && !fora[k] }[tipo];
    if (quer) o[k] = tipo === 'nenhuma' ? 'nil' : true;
  }
  return o;
}

/* ---------- v0.6.118: trPr (altura da linha, repetir cabeçalho) ---------- */
const ORDEM_TR = ['cnfStyle', 'divId', 'gridBefore', 'gridAfter', 'wBefore', 'wAfter', 'cantSplit', 'trHeight', 'tblHeader', 'tblCellSpacing', 'jc', 'hidden'];
/** a cabeça da linha (o que vem antes da 1ª célula: trPr, tblPrEx) com um filho do trPr trocado (xml null: tira) */
export function noTrPr(cabeca, nome, xml) {
  let c = cabeca || '';
  if (!/<w:trPr\b/.test(c)) { if (!xml) return c; c = c + '<w:trPr></w:trPr>'; }
  c = c.replace(/<w:trPr\s*\/>/, '<w:trPr></w:trPr>');
  return c.replace(/<w:trPr>([\s\S]*?)<\/w:trPr>/, (todo, dentro) => {
    let d = dentro.replace(new RegExp(`<w:${nome}\\b[^>]*\\/>`), '');
    if (xml) {
      const depois = ORDEM_TR.slice(ORDEM_TR.indexOf(nome) + 1), m = depois.length && new RegExp(`<w:(${depois.join('|')})\\b`).exec(d);
      d = m ? d.slice(0, m.index) + xml + d.slice(m.index) : d + xml;
    }
    return d ? `<w:trPr>${d}</w:trPr>` : '';
  });
}
export const temCabecalho = (cabeca) => { const m = /<w:tblHeader\b([^>]*)\/>/.exec(cabeca || ''); return !!m && !/w:val="(0|false)"/.test(m[1]); };
export const alturaDe = (cabeca) => { const m = /<w:trHeight\b[^>]*w:val="(\d+)"/.exec(cabeca || ''); return m ? Number(m[1]) : 0; };

/* ---------- v0.6.119: tblPr (margens da célula, autoajuste) e o que mostrar na faixa ---------- */
const ORDEM_TBL = ['tblStyle', 'tblpPr', 'tblOverlap', 'bidiVisual', 'tblStyleRowBandSize', 'tblStyleColBandSize', 'tblW', 'jc', 'tblCellSpacing', 'tblInd', 'tblBorders', 'shd', 'tblLayout', 'tblCellMar', 'tblLook', 'tblCaption', 'tblDescription'];
/** a cabeça da tabela com um filho do tblPr trocado (xml null: tira), na ordem do Word */
export function noTblPr(cabeca, nome, xml) {
  let c = cabeca || '';
  if (!/<w:tblPr\b/.test(c)) c = '<w:tblPr></w:tblPr>' + c;
  c = c.replace(/<w:tblPr\s*\/>/, '<w:tblPr></w:tblPr>');
  return c.replace(/<w:tblPr>([\s\S]*?)<\/w:tblPr>/, (todo, dentro) => {
    let d = dentro.replace(new RegExp(`<w:${nome}\\b[^>]*\\/>|<w:${nome}\\b[^>]*>[\\s\\S]*?<\\/w:${nome}>`), '');
    if (xml) {
      const depois = ORDEM_TBL.slice(ORDEM_TBL.indexOf(nome) + 1), m = depois.length && new RegExp(`<w:(${depois.join('|')})\\b`).exec(d); /* D-121 (v0.6.250): a descrição, que é a última, entrava no começo */
      d = m ? d.slice(0, m.index) + xml + d.slice(m.index) : d + xml;
    }
    return `<w:tblPr>${d}</w:tblPr>`;
  });
}
/** margens da célula da tabela (tblCellMar) em twips: { top, bottom, left, right } (sem dizer: as do Word, 0 e 108) */
export function margensDe(cabeca) {
  const m = /<w:tblCellMar>([\s\S]*?)<\/w:tblCellMar>/.exec(cabeca || ''), o = { top: 0, bottom: 0, left: 108, right: 108 };
  if (m) for (const x of m[1].matchAll(/<w:(top|bottom|left|right|start|end)\b[^>]*w:w="(\d+)"/g)) o[x[1] === 'start' ? 'left' : x[1] === 'end' ? 'right' : x[1]] = Number(x[2]);
  return o;
}
export const comMargens = (cabeca, o) => noTblPr(cabeca, 'tblCellMar', `<w:tblCellMar>${['top', 'left', 'bottom', 'right'].map((k) => `<w:${k} w:w="${Math.round(o[k])}" w:type="dxa"/>`).join('')}</w:tblCellMar>`);
/** direção do texto da célula: lrTb (normal), tbRl (de cima para baixo), btLr (de baixo para cima) */
export const direcaoDe = (tcPr) => (/<w:textDirection w:val="(\w+)"/.exec(tcPr || '') || [])[1] || 'lrTb';
export const PROXIMA_DIRECAO = { lrTb: 'tbRl', tbRl: 'btLr', btLr: 'lrTb', tbRlV: 'btLr', tbLrV: 'lrTb', lrTbV: 'tbRl' };
