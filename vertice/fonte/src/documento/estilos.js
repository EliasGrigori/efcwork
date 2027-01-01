/* Vértice Docs · Documento (prova 1, 02/12/2026): o formato de cada parágrafo e de cada trecho, como o Word calcula.
   Ordem do Word: padrões do documento (docDefaults), o estilo do parágrafo (com os estilos em que ele se baseia),
   a numeração, e por cima o que está escrito no próprio parágrafo ou trecho. Medidas em pontos (pt). */
import { numeroNo } from './listasDoc.js';
import { arvore, filho, filhos, em } from '../planilha/xlsx/xmlArvore.js';

const tw = (v) => (v == null ? null : Number(v) / 20);
/** v0.6.156: a cor do tema escurecida (themeShade) ou clareada (themeTint), como o Word */
const tonalizar = (hex, sombra, luz) => { const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16)); const s = sombra ? parseInt(sombra, 16) / 255 : 1, l = luz ? parseInt(luz, 16) / 255 : 1; return c.map((v) => Math.round(luz ? v + (255 - v) * (1 - l) : v * s).toString(16).padStart(2, '0')).join('').toUpperCase(); };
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

let ESPACO_AUTO = 14; /* pt (5 pt com doNotUseHTMLParagraphAutoSpacing) */
/** junta as propriedades de um nó pPr ou rPr por cima de um objeto */
function aplicarP(o, pPr) {
  if (!pPr) return o;
  const sp = filho(pPr, 'spacing');
  if (sp) {
    if (sp.a.before != null) { o.antes = tw(sp.a.before); if (o.antesAuto) o.antesNum = o.antes; }
    if (sp.a.after != null) { o.depois = tw(sp.a.after); if (o.depoisAuto) o.depoisNum = o.depois; }
    for (const [k, q] of [['antes', sp.a.beforeAutospacing], ['depois', sp.a.afterAutospacing]]) { const A = k + 'Auto', N = k + 'Num'; if (q != null) { const on = /^(1|true|on)$/.test(q); if (on && !o[A]) o[N] = o[k] || 0; if (!on && o[A]) { o[k] = o[N] || 0; delete o[N]; } if (on) o[A] = true; else delete o[A]; } if (o[A]) o[k] = ESPACO_AUTO; } /* v0.6.325 (D-286): o espaço Automático do Word vale 14 pt, não o número guardado ao lado dele */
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
  /* v0.6.155 (0.7.7b): bordas e sombreamento do parágrafo, tabulações, direção, nível do tópico e letra capitular */
  const bd = filho(pPr, 'pBdr');
  if (bd) { const b = { ...(o.bordas || {}) }; for (const lado of ['top', 'left', 'bottom', 'right', 'between']) { const x = filho(bd, lado); if (x) { if (!x.a.val || /^(nil|none)$/.test(x.a.val)) delete b[lado]; else b[lado] = { val: x.a.val, sz: Number(x.a.sz || 4) / 8, espaco: Number(x.a.space || 0), cor: x.a.color && x.a.color !== 'auto' ? '#' + x.a.color : '', sombra: /^(1|true|on)$/.test(x.a.shadow || '') }; } } o.bordas = Object.keys(b).length ? b : null; }
  const sh = filho(pPr, 'shd'); if (sh) o.sombreamento = sh.a.fill && !/^auto$/i.test(sh.a.fill) ? '#' + sh.a.fill : '';
  const bi = filho(pPr, 'bidi'); if (bi) o.rtl = liga(bi); const sg = filho(pPr, 'snapToGrid'); if (sg) o.grade = liga(sg); /* v0.6.169: Ajustar à grade */
  const ol = filho(pPr, 'outlineLvl'); if (ol) o.nivelTopico = Number(ol.a.val);
  if (filho(pPr, 'collapsed')) o.recolhido = true; const tt = filho(pPr, 'textboxTightWrap'); if (tt) o.ajusteApertado = tt.a.val && tt.a.val !== 'none' ? tt.a.val : ''; /* v0.6.211 (0.8.14b): Recolhido por padrão e Ajuste apertado */
  for (const [k, n] of [['espelhar', 'mirrorIndents'], ['semNumLinha', 'suppressLineNumbers'], ['semHifen', 'suppressAutoHyphens']]) { const x = filho(pPr, n); if (x) o[k] = liga(x); }
  const fr = filho(pPr, 'framePr'); if (fr) o.capitular = fr.a.dropCap && fr.a.dropCap !== 'none' ? { tipo: fr.a.dropCap, linhas: Number(fr.a.lines || 3), espaco: tw(fr.a.hSpace || 0) } : lerMoldura(fr.a); if (o.capitular && o.capitular.tipo === 'bloco') { o.moldura = o.capitular; o.capitular = null; } else o.moldura = null; /* v0.6.259: moldura de texto */
  const tb = filho(pPr, 'tabs');
  if (tb) { let l = (o.tabs || []).slice(); for (const t of filhos(tb, 'tab').sort((a, b) => (b.a.val === 'clear') - (a.a.val === 'clear'))) { /* v0.6.326 (D-298): primeiro o que sai (o do estilo), depois o que entra: a tabulação nova a um fio da velha sumia */ const pos = tw(t.a.pos); l = l.filter((x) => Math.abs(x.pos - pos) > 0.5); if (t.a.val !== 'clear') l.push({ pos, tipo: t.a.val || 'left', lider: t.a.leader || 'none' }); } o.tabs = l.sort((x, y) => x.pos - y.pos); }
  return o;
}

/** v0.6.155 (0.7.7b): o que o parágrafo tem além de recuo e espaço, em CSS (o mesmo na tela e na medida).
    junta = { cima, baixo }: o parágrafo vizinho tem a mesma borda (o Word desenha uma caixa só); vao = o espaço de cima na tela */
const TRACO = { single: 'solid', thick: 'solid', double: 'double', dotted: 'dotted', dashed: 'dashed', dashSmallGap: 'dashed', dotDash: 'dashed', dotDotDash: 'dotted', triple: 'double', thinThickSmallGap: 'double', thickThinSmallGap: 'double', wave: 'solid', threeDEmboss: 'ridge', threeDEngrave: 'groove', outset: 'outset', inset: 'inset' };
export function cssParExtra(f, junta = null, vao = null) {
  if (!f) return '';
  let c = hifenAuto && !f.semHifen ? 'hyphens:auto;-webkit-hyphens:auto;' : '';
  const lado = (b) => `${Math.max(0.5, (b.val === 'double' || b.val === 'triple' ? Math.max(b.sz, 0.75) * 3 : b.sz)).toFixed(2)}pt ${TRACO[b.val] || 'solid'} ${b.cor || '#000'}`;
  const bd = f.bordas;
  if (bd) {
    const cima = junta && junta.cima, baixo = junta && junta.baixo;
    const t = cima ? bd.between : bd.top, b = baixo ? null : bd.bottom;
    if (t) c += `border-top:${lado(t)};padding-top:${t.espaco + (cima && vao ? vao : 0)}pt;`; else if (cima && vao) c += `padding-top:${vao}pt;`;
    if (cima && vao) c += 'margin-top:0;';
    if (b) c += `border-bottom:${lado(b)};padding-bottom:${b.espaco}pt;`;
    const esq = f.esq || 0, dir = f.dir || 0;
    if (bd.left) c += `border-left:${lado(bd.left)};padding-left:${bd.left.espaco}pt;margin-left:${esq - bd.left.espaco - bd.left.sz}pt;`;
    if (bd.right) c += `border-right:${lado(bd.right)};padding-right:${bd.right.espaco}pt;margin-right:${dir - bd.right.espaco - bd.right.sz}pt;`;
    if ((bd.top && bd.top.sombra) || (bd.right && bd.right.sombra)) c += 'box-shadow:2.5pt 2.5pt 0 -0.5pt #000;';
  }
  if (f.sombreamento) c += `background-color:${f.sombreamento};`;
  if (f.alin === 'distribute') c += 'text-align:justify;text-align-last:justify;';
  if (f.rtl) c += 'direction:rtl;';
  if (f.moldura) { const m = f.moldura; c += `${m.w ? `width:${m.w}pt;` : 'width:max-content;max-width:100%;'}${m.al === 'c' ? 'margin-left:auto;margin-right:auto;' : m.al === 'd' ? 'margin-left:auto;' : m.x ? `margin-left:${m.x}pt;` : ''}`; }
  if (f.capitular && f.capitular.tipo === 'moldura') { const m = f.capitular; c += `z-index:1;float:${m.al === 'd' ? 'right;clear:right' : 'left;clear:left'};width:${m.w}pt;margin-left:${m.al === 'd' ? m.espaco : m.x || 0}pt;margin-right:${m.al === 'd' ? m.x || 0 : m.espaco}pt;`; }
  else if (f.capitular) c += 'z-index:1;' + /* v0.6.230 (Grok 155.6): o fundo do parágrafo de baixo não cobre a letra */ (f.capitular.tipo === 'margin' ? `float:left;width:0;direction:rtl;text-align:right;white-space:nowrap;margin-left:-${f.capitular.espaco || 0}pt;padding:0;` : `float:left;margin-right:${f.capitular.espaco || 0}pt;padding-left:0;text-indent:0;`);
  if (f.capitular && f.capitular.tipo !== 'moldura' && f.linha && f.linha.tipo === 'exata') c += `height:${f.linha.pt}pt;max-height:${f.linha.pt}pt;overflow:visible;margin-bottom:0;`; /* a letra ocupa só as linhas pedidas (o resto do parágrafo seguinte não contorna) */ /* na margem: largura zero e o texto escorre para a esquerda */
  return c;
}

function aplicarR(o, rPr, tema) {
  if (!rPr) return o;
  const f = filho(rPr, 'rFonts');
  if (f) { const t = f.a.asciiTheme ? (f.a.asciiTheme.startsWith('major') ? tema.maior : tema.menor) : null; if (t || f.a.ascii) o.fonte = t || f.a.ascii; }
  const sz = filho(rPr, 'sz'); if (sz) o.pt = Number(sz.a.val) / 2;
  for (const [k, n] of [['negrito', 'b'], ['italico', 'i'], ['caps', 'caps'], ['tachado', 'strike']]) { const x = filho(rPr, n); if (x) o[k] = liga(x); }
  const u = filho(rPr, 'u'); if (u) o.sublinhado = u.a.val && u.a.val !== 'none';
  const c = filho(rPr, 'color'); if (c && c.a.val) o.cor = c.a.val === 'auto' ? null : '#' + c.a.val; /* v0.6.105: "Automática" volta ao preto */
  if (c && c.a.themeColor && tema && tema.cores) { const k = { text1: 'dk1', background1: 'lt1', text2: 'dk2', background2: 'lt2', dark1: 'dk1', light1: 'lt1', dark2: 'dk2', light2: 'lt2', hyperlink: 'hlink', followedHyperlink: 'folHlink' }[c.a.themeColor] || c.a.themeColor, base = tema.cores[k]; if (base) o.cor = '#' + tonalizar(base, c.a.themeShade, c.a.themeTint); } /* v0.6.156: a cor do tema (troca junto com Design › Cores) */
  const e = filho(rPr, 'spacing'); if (e) o.espaco = tw(e.a.val);
  const va = filho(rPr, 'vertAlign'); if (va) o.posicao = va.a.val === 'subscript' ? 'sub' : va.a.val === 'superscript' ? 'super' : null;
  const h = filho(rPr, 'highlight'); if (h) o.realce = h.a.val && h.a.val !== 'none' ? (REALCES[h.a.val] || null) : null;
  /* v0.6.154 (0.7.7a): o resto da janela Fonte do Word (efeitos, sublinhado com estilo e cor, espaçamento, escala, posição, sombreamento e borda) */
  for (const [k, n] of [['versalete', 'smallCaps'], ['tachadoDuplo', 'dstrike'], ['contorno', 'outline'], ['sombra', 'shadow'], ['relevo', 'emboss'], ['baixoRelevo', 'imprint'], ['oculto', 'vanish']]) { const x = filho(rPr, n); if (x) o[k] = liga(x); }
  if (u) { o.uEstilo = u.a.val && u.a.val !== 'none' ? u.a.val : ''; o.uCor = u.a.color && u.a.color !== 'auto' ? '#' + u.a.color : ''; }
  const w = filho(rPr, 'w'); if (w) o.escala = Number(w.a.val) || 100;
  const ps = filho(rPr, 'position'); if (ps) o.elevar = Number(ps.a.val) / 2 || 0;
  const k = filho(rPr, 'kern'); if (k) o.kern = Number(k.a.val) / 2 || 0;
  const sh = filho(rPr, 'shd'); if (sh) o.sombreamento = sh.a.fill && !/^(auto|FFFFFF)$/i.test(sh.a.fill) ? '#' + sh.a.fill : (sh.a.val && /^pct/.test(sh.a.val) ? '#D9D9D9' : '');
  const bd = filho(rPr, 'bdr'); if (bd) o.borda = !!bd.a.val && bd.a.val !== 'none' && bd.a.val !== 'nil';
  const em = filho(rPr, 'em'); if (em) o.enfase = em.a.val && em.a.val !== 'none' ? em.a.val : '';
  const ea = filho(rPr, 'eastAsianLayout'); if (ea) o.asia = { juntar: ea.a.combine != null && liga({ a: { val: ea.a.combine } }), vertical: ea.a.vert != null && liga({ a: { val: ea.a.vert } }) }; /* v0.6.169 (0.8.1a): Combinar e Horizontal no Vertical, só mostrados */
  w14(o, rPr, tema); /* v0.6.167 (0.8.0c): os efeitos de texto do WordArt */
  /* v0.6.210 (0.8.14a): Recursos OpenType */
  const lg = filho(rPr, 'ligatures'); if (lg) o.lig = lg.a.val && lg.a.val !== 'none' ? lg.a.val : '';
  const nf = filho(rPr, 'numForm'); if (nf) o.numForma = nf.a.val && nf.a.val !== 'default' ? nf.a.val : '';
  const ns = filho(rPr, 'numSpacing'); if (ns) o.numEsp = ns.a.val && ns.a.val !== 'default' ? ns.a.val : '';
  const ss = filho(rPr, 'stylisticSets'); if (ss) { const st = filho(ss, 'styleSet'); o.conjEst = st ? Number(st.a.id) || 0 : 0; }
  if (filho(rPr, 'cntxtAlts')) o.altCtx = true;
  return o;
}
/* v0.6.167 (0.8.0c): os efeitos do Word 2010 (WordArt): w14:textFill, w14:textOutline, w14:glow e a sombra (w14:shadow tem blurRad) */
const TEMA_W14 = { accent1: '4472C4', accent2: 'ED7D31', accent3: 'A5A5A5', accent4: 'FFC000', accent5: '5B9BD5', accent6: '70AD47', tx1: '000000', bg1: 'FFFFFF', tx2: '44546A', bg2: 'E7E6E6', dk1: '000000', lt1: 'FFFFFF' };
function corW14(no, tema) {
  const c = no && (filho(no, 'srgbClr') || filho(no, 'schemeClr'));
  if (!c) return null;
  const v = c.a.val || '', T = (tema && tema.cores) || {};
  return '#' + (c.n === 'srgbClr' ? v : T[{ tx1: 'dk1', bg1: 'lt1', tx2: 'dk2', bg2: 'lt2' }[v] || v] || TEMA_W14[v] || '000000');
}
function w14(o, rPr, tema) {
  const tf = filho(rPr, 'textFill');
  if (tf) { const sf = filho(tf, 'solidFill'), gf = filho(tf, 'gradFill'); o.w14Fill = filho(tf, 'noFill') ? 'none' : corW14(sf || (gf && (filho(filho(gf, 'gsLst'), 'gs'))), tema) || null; }
  const to = filho(rPr, 'textOutline');
  if (to) o.w14Linha = filho(to, 'noFill') || !filho(to, 'solidFill') ? null : { w: Math.max(0.25, Number(to.a.w || 0) / 12700), cor: corW14(filho(to, 'solidFill'), tema) || '#000000' };
  const gl = filho(rPr, 'glow');
  if (gl) o.w14Brilho = { rad: Number(gl.a.rad || 63500) / 12700, cor: corW14(gl, tema) || '#FFC000' };
  const rf = filho(rPr, 'reflection'); if (rf) o.w14Reflexo = { ini: Number(rf.a.stA || 50000) / 1000, fim: Number(rf.a.endPos || 45000) / 1000, dist: Number(rf.a.dist || 0) / 12700 }; /* v0.6.248 */
  const sh = rPr.k.find((x) => x.n === 'shadow' && x.a.blurRad != null);
  if (sh) { o.w14Sombra = true; o.sombra = false; }
}

/** v0.6.154 (0.7.7a): os efeitos da janela Fonte na tela (o mesmo na medida das folhas e na impressão). Só o que difere da base. */
const ENFASE = { dot: 'filled dot', comma: 'filled sesame', circle: 'open circle', underDot: 'filled dot' };
const ESTILO_U = { double: 'double', dotted: 'dotted', dottedHeavy: 'dotted', dash: 'dashed', dashedHeavy: 'dashed', dashLong: 'dashed', dotDash: 'dashed', dotDotDash: 'dotted', wave: 'wavy', wavyHeavy: 'wavy', wavyDouble: 'wavy' };
/** v0.6.326 (D-291): o Word só junta os pares de letras (AV, To) quando a fonte tem "Kerning para fontes" ligado, do tamanho marcado para cima */
const temKern = (r) => !!(r && r.kern && (r.pt || 0) >= r.kern);
export function cssEfeitos(r, base = {}) {
  let c = '';
  const dif = (k) => (r[k] || '') !== (base[k] || '');
  if (dif('versalete')) c += `font-variant:${r.versalete ? 'small-caps' : 'normal'};`;
  if (['uEstilo', 'uCor', 'tachadoDuplo', 'sublinhado', 'tachado'].some(dif) && (r.uEstilo && r.uEstilo !== 'single' || r.uCor || r.tachadoDuplo)) {
    const linhas = [r.sublinhado && 'underline', (r.tachado || r.tachadoDuplo) && 'line-through'].filter(Boolean).join(' ') || 'none';
    c += `text-decoration-line:${linhas};text-decoration-style:${r.tachadoDuplo && !r.sublinhado ? 'double' : ESTILO_U[r.uEstilo] || 'solid'};text-decoration-color:${r.uCor || 'currentColor'};${/Heavy|thick/.test(r.uEstilo || '') ? 'text-decoration-thickness:2px;' : ''}`;
  }
  const sombras = [];
  if (r.sombra) sombras.push('1px 1px 1.5px rgba(0,0,0,.45)');
  if (r.relevo) sombras.push('-1px -1px 0 #fff', '1px 1px 0 #8a8a8a');
  if (r.baixoRelevo) sombras.push('1px 1px 0 #fff', '-1px -1px 0 #8a8a8a');
  if (r.w14Sombra) sombras.push('1.5px 1.5px 1.5px rgba(0,0,0,.45)'); /* v0.6.167: o WordArt */
  if (r.w14Brilho) sombras.push(`0 0 ${Math.round(r.w14Brilho.rad * 1.33)}px ${r.w14Brilho.cor}`, `0 0 ${Math.round(r.w14Brilho.rad * 0.7)}px ${r.w14Brilho.cor}`);
  if (['sombra', 'relevo', 'baixoRelevo', 'w14Sombra', 'w14Brilho'].some(dif)) c += `text-shadow:${sombras.join(',') || 'none'};`;
  if (dif('w14Reflexo') && r.w14Reflexo) { const f = r.w14Reflexo; c += `display:inline-block;-webkit-box-reflect:below calc(${f.dist}pt - .44em) linear-gradient(transparent ${Math.max(0, 100 - f.fim * 0.78 - 22).toFixed(1)}%,rgba(0,0,0,${(f.ini / 100).toFixed(2)}) 78%);`; } /* v0.6.248: o reflexo começa na linha de base; o Firefox mostra o texto sem ele */
  if (dif('w14Fill')) c += r.w14Fill === 'none' ? 'color:transparent;' : r.w14Fill ? `color:${r.w14Fill};` : '';
  if (dif('w14Linha')) c += r.w14Linha ? `-webkit-text-stroke:${r.w14Linha.w.toFixed(2)}pt ${r.w14Linha.cor};paint-order:stroke fill;` : '';
  if (dif('contorno') || dif('relevo') || dif('baixoRelevo')) c += r.contorno ? `-webkit-text-stroke:.6px ${r.cor || '#000'};color:#fff;` : r.relevo || r.baixoRelevo ? 'color:#e8e8e8;-webkit-text-stroke:0;' : '-webkit-text-stroke:0;';
  if (dif('oculto')) c += r.oculto ? 'display:var(--dc-oculto,none);text-decoration:underline dotted;' : 'display:inline;';
  if (dif('espaco') || dif('escala')) { const e = (r.espaco || 0) + ((r.escala || 100) - 100) / 100 * 0.45 * (r.pt || 11); c += `letter-spacing:${Math.round(e * 100) / 100}pt;`; }
  if (dif('elevar') && !r.posicao) c += `vertical-align:${r.elevar || 0}pt;`;
  if (dif('sombreamento') && !r.realce) c += `background-color:${r.sombreamento || 'transparent'};`;
  if (dif('borda')) c += r.borda ? 'outline:.75px solid currentColor;outline-offset:0;' : 'outline:none;';
  if (r.asia && (r.asia.juntar || r.asia.vertical)) c += r.asia.juntar ? 'display:inline-block;font-size:.5em;line-height:1;max-width:2.4em;white-space:normal;word-break:break-all;vertical-align:middle;text-align:center;' : 'display:inline-block;writing-mode:vertical-rl;text-orientation:upright;line-height:1;'; /* v0.6.169 */
  if (temKern(r) !== temKern(base)) c += `font-kerning:${temKern(r) ? 'normal' : 'none'};`; /* v0.6.326 (D-291) */
  if (['lig', 'numEsp', 'numForma', 'conjEst', 'altCtx'].some(dif)) { /* v0.6.210: Recursos OpenType */
    const L = { standard: 'common-ligatures no-contextual', standardContextual: 'common-ligatures contextual', historicalDiscretional: 'no-common-ligatures historical-ligatures discretionary-ligatures', all: 'common-ligatures discretionary-ligatures historical-ligatures contextual' };
    const num = [{ lining: 'lining-nums', oldStyle: 'oldstyle-nums' }[r.numForma], { proportional: 'proportional-nums', tabular: 'tabular-nums' }[r.numEsp]].filter(Boolean).join(' ');
    const ff = [r.conjEst > 0 && `"ss${String(r.conjEst).padStart(2, '0')}" 1`, r.altCtx && '"calt" 1'].filter(Boolean).join(',');
    c += `font-variant-ligatures:${L[r.lig] || 'none'};font-variant-numeric:${num || 'normal'};font-feature-settings:${ff || 'normal'};`;
  }
  if (dif('enfase')) c += r.enfase ? `-webkit-text-emphasis:${ENFASE[r.enfase] || 'filled dot'};text-emphasis:${ENFASE[r.enfase] || 'filled dot'};${r.enfase === 'underDot' ? 'text-emphasis-position:under right;' : ''}` : 'text-emphasis:none;-webkit-text-emphasis:none;';
  return c;
}

/* v0.6.112: numeroNo mudou para listasDoc.js (as janelas de listas mostram a prévia sem carregar o editor) */
export { numeroNo } from './listasDoc.js';
/* marcador: as letras das fontes de símbolo (Symbol, Wingdings) viram o desenho comum mais parecido */
const marca = (t) => { const c = t ? t.codePointAt(0) : 0; if (!c || (c >= 0xf000 && c <= 0xf0ff)) return '•'; return t === 'o' ? '◦' : t === '§' ? '▪' : t; };

let hifenAuto = false; /* v0.6.157: Layout › Hifenização (do settings.xml; vale para a tela e para a medida) */
export const hifenLigado = () => hifenAuto;
export function lerEstilos({ estilos = '', numeracao = '', tema = '', ajustes = null } = {}) {
  const somaEspaco = /doNotUseHTMLParagraphAutoSpacing(?![^>]*w:val="(?:0|false|off)")/.test(ajustes || ''); ESPACO_AUTO = somaEspaco ? 5 : 14;
  if (ajustes != null) hifenAuto = /<w:autoHyphenation\/>|<w:autoHyphenation w:val="(1|true|on)"/.test(ajustes);
  const fontesTema = { maior: (/<a:majorFont>[\s\S]*?<a:latin typeface="([^"]*)"/.exec(tema) || [])[1] || 'Calibri', menor: (/<a:minorFont>[\s\S]*?<a:latin typeface="([^"]*)"/.exec(tema) || [])[1] || 'Calibri' };
  fontesTema.cores = Object.fromEntries(['dk1', 'lt1', 'dk2', 'lt2', 'accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'hlink', 'folHlink'].map((k) => [k, (new RegExp(`<a:${k}>\\s*<a:(?:srgbClr val|sysClr[^>]*lastClr)="([0-9A-Fa-f]{6})"`).exec(tema || '') || [])[1]]).filter((x) => x[1])); /* v0.6.156 */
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
      cache.set(id, { p: { ...base.p }, r: { ...base.r } }); /* v0.6.263: estilo baseado nele mesmo (ou em roda) não trava */
      const pai = s.a && em(s, 'basedOn') ? doEstilo(em(s, 'basedOn').a.val) : { p: { ...base.p }, r: { ...base.r } };
      r = { p: recuoDaLista(aplicarP({ ...pai.p }, filho(s, 'pPr')), filho(s, 'pPr')), r: aplicarR({ ...pai.r }, filho(s, 'rPr'), fontesTema) };
    }
    cache.set(id, r);
    return r;
  }
  /* v0.6.326 (D-292): o recuo da lista vale a partir de onde a lista foi ligada (no estilo ou no parágrafo). O recuo escrito no mesmo lugar ou depois dele ganha, cada
     lado por si: antes o do estilo era ignorado, e mexer só na margem esquerda tirava também o recuo pendurado. Fica à parte (esqL, primeiraL), porque sem lista ele não vale */
  function recuoDaLista(o, pPr) {
    const np = filho(pPr, 'numPr'), ind = filho(pPr, 'ind');
    if (np) { const n = o.numId && o.numId !== '0' ? nums.get(o.numId) : null, lv = n && filhos(n, 'lvl').find((l) => Number(l.a.ilvl) === (o.nivel || 0)), q = lv ? aplicarP({}, filho(lv, 'pPr')) : {}; delete o.esqL; delete o.primeiraL; if (q.esq != null) o.esqL = q.esq; if (q.primeira != null) o.primeiraL = q.primeira; }
    if (ind) { if ((ind.a.left ?? ind.a.start) != null) delete o.esqL; if (ind.a.hanging != null || ind.a.firstLine != null) delete o.primeiraL; }
    return o;
  }
  /** v0.6.156 (0.7.7c): o estilo de caractere, do estilo-base até ele, por cima do formato do parágrafo */
  function estiloDeCaractere(id, o, visto = new Set()) {
    const st = porId.get(id); if (!st || visto.has(id) || st.a.type !== 'character') return o;
    visto.add(id); const b = em(st, 'basedOn');
    return aplicarR(b ? estiloDeCaractere(b.a.val, o, visto) : o, filho(st, 'rPr'), fontesTema);
  }
  /* numeração: numId → níveis do abstractNum */
  const nraiz = numeracao ? arvore(numeracao) : null;
  const abstratos = new Map(filhos(nraiz, 'abstractNum').map((a) => [a.a.abstractNumId, a]));
  /* v0.6.326 (D-294): o estilo de lista (numStyleLink aponta para quem tem os níveis) e o nível trocado só nesta lista (lvlOverride com o nível inteiro) */
  const comNiveis = (a) => { const l = a && !filho(a, 'lvl') && em(a, 'numStyleLink'); return (l && [...abstratos.values()].find((x) => x !== a && filho(x, 'lvl') && em(x, 'styleLink')?.a.val === l.a.val)) || a; };
  const comTrocas = (a, n) => { const t = new Map(filhos(n, 'lvlOverride').map((o) => filho(o, 'lvl')).filter(Boolean).map((l) => [l.a.ilvl, l])); if (!a || !t.size) return a; const ja = new Set(filhos(a, 'lvl').map((l) => l.a.ilvl)); return { ...a, k: [...a.k.map((x) => (x.n === 'lvl' && t.get(x.a.ilvl)) || x), ...[...t.values()].filter((l) => !ja.has(l.a.ilvl))] }; };
  const absDe = new Map(filhos(nraiz, 'num').map((n) => [n.a.numId, em(n, 'abstractNumId')?.a.val])), lingua = em(pad, 'rPrDefault/rPr/lang')?.a.val || 'pt-BR';
  const nums = new Map(filhos(nraiz, 'num').map((n) => [n.a.numId, comTrocas(comNiveis(abstratos.get(em(n, 'abstractNumId')?.a.val)), n)]));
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
    doEstilo: (id) => doEstilo(id), somaEspaco,
    idPadrao: () => (padrao ? padrao.a.styleId : null),
    temEstilo: (id) => porId.has(id),
    /** formato de um parágrafo a partir do XML do pPr (texto) */
    paragrafo(pPrXml, { semNumero = false } = {}) {
      ESPACO_AUTO = somaEspaco ? 5 : 14;
      const pPr = pPrXml ? arvore(pPrXml) : null;
      const id = em(pPr, 'pStyle')?.a.val || padrao?.a.styleId || 'Normal';
      const e = doEstilo(id);
      const p = recuoDaLista(aplicarP({ ...e.p, estilo: id }, pPr), pPr);
      /* v0.6.109: o rPr de dentro do pPr é só da marca do parágrafo (¶): vale para o parágrafo vazio, não para os trechos de texto */
      const r = { ...e.r }, rMarca = aplicarR({ ...e.r }, em(pPr, 'rPr'), fontesTema);
      if (p.numId && p.numId !== '0' && nums.get(p.numId) && !semNumero) {
        const lv = filhos(nums.get(p.numId), 'lvl').find((l) => Number(l.a.ilvl) === (p.nivel || 0));
        if (lv) {
          const ind = em(lv, 'pPr/ind');
          const esq0 = em(pPr, 'ind');
          if (ind && !esq0) { const q = aplicarP({}, filho(lv, 'pPr')); delete q.esq; delete q.primeira; Object.assign(p, q); }
          if (p.esqL != null) p.esq = p.esqL; if (p.primeiraL != null) p.primeira = p.primeiraL;
          /* v0.6.105: um contador por nível; subir de nível zera os de baixo; "%1.%2." usa o número de cada nível (1.1, 1.2...) */
          const niveis = filhos(nums.get(p.numId), 'lvl'), doNivel = (k) => niveis.find((l) => Number(l.a.ilvl) === k);
          const inicio = (k) => recomeca.get(p.numId)?.get(k) ?? Number(em(doNivel(k), 'start')?.a.val ?? 1);
          /* v0.6.326 (D-296): no Word a conta é da lista de base (abstractNum): duas listas da mesma base continuam a contagem, e o "começar em" vale na primeira vez que a lista aparece */
          p.base = absDe.get(p.numId); const nv = p.nivel || 0, base0 = 'a' + (absDe.get(p.numId) ?? p.numId), cont = contadores.get(base0) || [];
          if (!contadores.has('n' + p.numId)) { contadores.set('n' + p.numId, [1]); for (const k of (recomeca.get(p.numId) || new Map()).keys()) cont[k] = undefined; }
          cont[nv] = (cont[nv] ?? inicio(nv) - 1) + 1;
          for (let k = nv + 1; k < 9; k++) { const r = em(doNivel(k), 'lvlRestart')?.a.val; if (r == null || nv < Number(r)) cont[k] = undefined; } /* "reiniciar a lista após" do nível (0 = nunca) */
          contadores.set(base0, cont);
          const legal = filho(lv, 'isLgl') && liga(filho(lv, 'isLgl')), fmt = em(lv, 'numFmt')?.a.val, txt = em(lv, 'lvlText')?.a.val || '';
          p.marcador = fmt === 'bullet' ? marca(txt) : txt.replace(/%(\d)/g, (_, d) => numeroNo(cont[d - 1] ?? inicio(d - 1), legal && d - 1 < nv ? 'decimal' : em(doNivel(d - 1), 'numFmt')?.a.val, lingua));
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
    trecho: (base, rPrXml) => { const t = rPrXml ? arvore(rPrXml) : null, rs = t && filho(t, 'rStyle'); return aplicarR(rs ? estiloDeCaractere(rs.a.val, { ...base }) : { ...base }, t, fontesTema); }, /* v0.6.156: o estilo de caractere (w:rStyle) vem antes do que está no trecho */
  };
}

/** Página do sectPr (XML): tamanho, margens e distâncias do cabeçalho e do rodapé, em pt. */
/** v0.6.156: o w:pgBorders: { de: 'page'|'text', lados: { top: { val, sz, espaco, cor } ... } } ou null */
function bordasDaPagina(pb) {
  if (!pb) return null;
  const lados = {};
  for (const k of ['top', 'left', 'bottom', 'right']) { const x = filho(pb, k); if (x && x.a.val && !/^(nil|none)$/.test(x.a.val)) lados[k] = { val: x.a.val, sz: Number(x.a.sz || 4) / 8, espaco: Number(x.a.space || 0), cor: x.a.color && x.a.color !== 'auto' ? '#' + x.a.color : '', sombra: /^(1|true|on)$/.test(x.a.shadow || '') }; }
  return Object.keys(lados).length ? { de: pb.a.offsetFrom === 'text' ? 'text' : 'page', lados } : null;
}
/** v0.6.156: a moldura da folha (a borda da página), para a tela e a impressão */
export function molduraDaFolha(doc, pag) {
  const b = pag && pag.bordas; if (!b) return null;
  const TR = { single: 'solid', thick: 'solid', double: 'double', dotted: 'dotted', dashed: 'dashed', dotDash: 'dashed', triple: 'double', threeDEmboss: 'ridge', threeDEngrave: 'groove' };
  const d = doc.createElement('div'); d.className = 'dc-moldura';
  const lado = (x) => `${Math.max(0.5, x.val === 'double' || x.val === 'triple' ? Math.max(x.sz, 0.75) * 3 : x.sz)}pt ${TR[x.val] || 'solid'} ${x.cor || '#000'}`;
  const L = b.lados, off = (k, m) => (b.de === 'text' ? Math.max(0, m - (L[k] ? L[k].espaco + L[k].sz : 0)) : (L[k] ? L[k].espaco : 0));
  d.style.cssText = `position:absolute;pointer-events:none;box-sizing:border-box;top:${off('top', pag.cima)}pt;bottom:${off('bottom', pag.baixo)}pt;left:${off('left', pag.esq)}pt;right:${off('right', pag.dir)}pt;`
    + ['top', 'left', 'bottom', 'right'].map((k) => (L[k] ? `border-${k}:${lado(L[k])};` : '')).join('') + (Object.values(L).some((x) => x.sombra) ? 'box-shadow:3pt 3pt 0 -0.5pt #000;' : '');
  return d;
}
/* v0.6.259 (V256-S1): moldura de texto do Word antigo (o parágrafo com lugar próprio e o texto em volta). Se sobra espaço ao lado, o texto contorna; se não, ela
   fica no fluxo com a largura e o lado certos. O lugar contado a partir da folha vira o lugar a partir da margem. A altura (w:y) fica onde o parágrafo está. */
let folha = { esq: 72, larg: 451.3 };
function lerMoldura(a) {
  const w = a.w ? tw(a.w) : 0, hs = tw(a.hSpace || 0), al = a.xAlign === 'right' || a.xAlign === 'outside' ? 'd' : a.xAlign === 'center' ? 'c' : 'e'; if (!w && a.x == null && !a.xAlign) return null;
  let x = al === 'e' && a.x != null ? Math.max(0, tw(a.x) - (a.hAnchor === 'page' ? folha.esq : 0)) : 0, lado = al; const sobra = folha.larg - w - hs; if (al === 'e' && w && x > sobra / 2 && x + w > folha.larg * 0.75) { lado = 'd'; x = Math.max(0, folha.larg - x - w); } if (w && x > sobra) x = Math.max(0, sobra);
  const livre = lado === 'd' ? sobra - x : Math.max(sobra - x, x - hs); return w && al !== 'c' && livre >= 72 && !/^(none|notBeside|topAndBottom)$/.test(a.wrap || 'around') && !(lado === 'e' && x > sobra - x) ? { tipo: 'moldura', w, al: lado, x, espaco: hs } : { tipo: 'bloco', w: Math.min(w, folha.larg), al: lado, x: lado === 'd' ? 0 : x };
}
export function lerPagina(sectPrXml) {
  const s = arvore(sectPrXml || '<w:sectPr/>');
  const sz = filho(s, 'pgSz'), mg = filho(s, 'pgMar'); folha = { esq: tw(mg?.a.left) ?? 72, larg: (tw(sz?.a.w) ?? 595.3) - (tw(mg?.a.left) ?? 72) - (tw(mg?.a.right) ?? 72) };
  return {
    largura: tw(sz?.a.w) ?? 595.3, altura: tw(sz?.a.h) ?? 841.9,
    cima: tw(mg?.a.top) ?? 72, baixo: tw(mg?.a.bottom) ?? 72, esq: tw(mg?.a.left) ?? 72, dir: tw(mg?.a.right) ?? 72,
    cab: tw(mg?.a.header) ?? 36, rod: tw(mg?.a.footer) ?? 36,
    bordas: bordasDaPagina(filho(s, 'pgBorders')), /* v0.6.156: Design › Bordas da Página */
    vAlign: (filho(s, 'vAlign') || { a: {} }).a.val || 'top', /* v0.6.157: Alinhamento vertical da página */
    grade: Number((filho(s, 'docGrid') || { a: {} }).a.linePitch || 360) / 20 || 18, gradeTipo: (filho(s, 'docGrid') || { a: {} }).a.type || null, /* v0.6.169: só com tipo a grade muda as linhas */ /* v0.6.159: Exibir › Linhas de Grade (a altura da linha da grade do documento) */
    numLinha: (() => { const l = filho(s, 'lnNumType'); return l ? { contar: Number(l.a.countBy || 1), inicio: Number(l.a.start || 0) + 1, distancia: l.a.distance ? Number(l.a.distance) / 20 : 18, modo: l.a.restart === 'continuous' ? 'continuo' : l.a.restart === 'newSection' ? 'secao' : 'pagina' } : null; })(), /* v0.6.157: Números de Linha */
  };
}

/** v0.6.161 (V160-07): Enter no fim de um parágrafo com estilo que tem "estilo do parágrafo seguinte" (Título: Normal), como no Word */
export function pPrDoProximo(pPr, estilosXml) {
  const id = (/<w:pStyle w:val="([^"]+)"\/>/.exec(pPr || '') || [])[1];
  if (!id || !estilosXml) return pPr;
  const m = new RegExp(`<w:style\\b[^>]*w:styleId="${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>([\\s\\S]*?)</w:style>`).exec(estilosXml);
  const prox = m && (/<w:next w:val="([^"]+)"\/>/.exec(m[1]) || [])[1];
  if (!prox || prox === id) return pPr;
  const padrao = (/<w:style\b[^>]*w:type="paragraph"[^>]*w:default="1"[^>]*w:styleId="([^"]+)"|<w:style\b[^>]*w:styleId="([^"]+)"[^>]*w:type="paragraph"[^>]*w:default="1"/.exec(estilosXml) || []).slice(1).find(Boolean);
  const sem = pPr.replace(/<w:pStyle w:val="[^"]+"\/>/, '').replace(/<w:outlineLvl w:val="\d"\/>/, '');
  if (prox === padrao) return sem === '<w:pPr></w:pPr>' ? '' : sem;
  return sem.startsWith('<w:pPr>') ? sem.replace('<w:pPr>', `<w:pPr><w:pStyle w:val="${prox}"/>`) : `<w:pPr><w:pStyle w:val="${prox}"/></w:pPr>`;
}

