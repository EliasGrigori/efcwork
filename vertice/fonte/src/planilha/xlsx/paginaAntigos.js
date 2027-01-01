/* Vértice Docs v0.6.330 (D-328): a configuração de página que vem dentro do .xls (Excel 95 a 2003) e do .ods (LibreOffice): folha em pé ou deitada, papel, margens, escala,
   cabeçalho e rodapé, centralizar, linhas de grade, área de impressão, títulos repetidos e quebras. Antes esses arquivos abriam com a página do app.
   Cada um vira o mesmo XML do .xlsx e passa pelo mesmo leitor (impressaoXlsx.js). */
import { escapar, desescapar } from './xml.js';
import { lerImpressaoAba, lerNomesImpressao } from './impressaoXlsx.js';

const ligado = (v) => (v ? '1' : '0');
/** P = { po: {centH, centV, grade, cab}, marg: {l,r,t,b,c,f} (pol), setup: {papel, pct, w, h, ajusta, deitada, lado, num1}, cab, rod, mais: [[nome, texto]], dif: {p1, par}, qL, qC, defs } */
export function paginaDoXml(P) {
  const m = P.marg || {}, S = P.setup, hf = (P.cab ? `<oddHeader>${escapar(P.cab)}</oddHeader>` : '') + (P.rod ? `<oddFooter>${escapar(P.rod)}</oddFooter>` : '') + (P.mais || []).map(([n, t]) => `<${n}>${escapar(t)}</${n}>`).join(''), o = P.po || {}, q = (nome, l) => (l && l.length ? `<${nome}>${l.map((k) => `<brk id="${k}" man="1"/>`).join('')}</${nome}>` : '');
  const resto = (o.centH || o.centV || o.grade || o.cab ? `<printOptions horizontalCentered="${ligado(o.centH)}" verticalCentered="${ligado(o.centV)}" gridLines="${ligado(o.grade)}" headings="${ligado(o.cab)}"/>` : '') +
    `<pageMargins left="${m.l ?? 0.75}" right="${m.r ?? 0.75}" top="${m.t ?? 1}" bottom="${m.b ?? 1}" header="${m.c ?? 0.5}" footer="${m.f ?? 0.5}"/>` +
    (S ? `<pageSetup paperSize="${S.papel || 9}"${S.ajusta ? ` fitToWidth="${S.w ?? 1}" fitToHeight="${S.h ?? 1}"` : S.pct && S.pct !== 100 ? ` scale="${S.pct}"` : ''}${S.lado ? ' pageOrder="overThenDown"' : ''}${S.num1 != null ? ` useFirstPageNumber="1" firstPageNumber="${S.num1}"` : ''} orientation="${S.deitada ? 'landscape' : 'portrait'}"/>` : '') +
    (hf || P.dif ? `<headerFooter${P.dif && P.dif.p1 ? ' differentFirst="1"' : ''}${P.dif && P.dif.par ? ' differentOddEven="1"' : ''}>${hf}</headerFooter>` : '') + q('rowBreaks', P.qL) + q('colBreaks', P.qC);
  return lerImpressaoAba(S && S.ajusta ? '<pageSetUpPr fitToPage="1"/>' : '', resto, P.defs || {}, false);
}

/** Um registro da página do .xls. K = { b, u16, f64, texto(i) → string, largo (1 = Excel 97 ou mais novo) }. Devolve true quando era dele. */
export function registroDaPagina(P, id, i, n, K) {
  const { u16, f64 } = K, M = P.marg || (P.marg = {}), o = P.po || (P.po = {});
  switch (id) {
    case 0x14: P.cab = n ? K.texto(i) : ''; return true; case 0x15: P.rod = n ? K.texto(i) : ''; return true;
    case 0x26: M.l = f64(i); return true; case 0x27: M.r = f64(i); return true; case 0x28: M.t = f64(i); return true; case 0x29: M.b = f64(i); return true;
    case 0x2a: o.cab = u16(i); return true; case 0x2b: o.grade = u16(i); return true; case 0x83: o.centH = u16(i); return true; case 0x84: o.centV = u16(i); return true;
    case 0x81: P.ajusta = !!(u16(i) & 0x100); return true;
    case 0x1b: case 0x1a: { const l = [], t = K.largo ? 6 : 2; for (let k = 0; k < u16(i) && 2 + (k + 1) * t <= n; k++) l.push(u16(i + 2 + k * t)); P[id === 0x1b ? 'qL' : 'qC'] = l.filter((v) => v > 0); return true; }
    case 0xa1: { if (n < 12) return true; const g = u16(i + 10); P.setup = { papel: g & 4 ? 9 : u16(i), pct: g & 4 ? 100 : u16(i + 2), w: u16(i + 6), h: u16(i + 8), deitada: !(g & 4) && !(g & 0x40) && !(g & 2), lado: !!(g & 1), ...(g & 0x80 ? { num1: u16(i + 4) } : {}) }; if (n >= 32) { M.c = f64(i + 16); M.f = f64(i + 24); } return true; }
    default: return false;
  }
}
/** Área e títulos do .xls: os nomes prontos 6 e 7. refs = [[código, 'Aba!$A$1:$B$9,...']] */
export function paginaDoXls(P, refs = []) {
  const defs = {}; for (const [cod, ref] of refs) {
    if (!ref) continue; if (cod === 6) Object.assign(defs, lerNomesImpressao('Print_Area', escapar(ref)));
    else for (const p of ref.split(',')) { const t = p.replace(/\$/g, '').replace(/^.*!/, ''); let m = /^A(\d+):(?:IV|XFD)(\d+)$/i.exec(t); if (m) { defs.titLin = `${m[1]}:${m[2]}`; continue; } m = /^([A-Z]+)1:([A-Z]+)(?:65536|16384|1048576)$/i.exec(t); if (m) { defs.titCol = `${m[1]}:${m[2]}`.toUpperCase(); continue; } if (/^\d+:\d+$/.test(t)) defs.titLin = t; else if (/^[A-Z]+:[A-Z]+$/i.test(t)) defs.titCol = t.toUpperCase(); }
  }
  if (P.setup) P.setup.ajusta = !!P.ajusta; return paginaDoXml({ ...P, defs });
}

/* ---------- .ods ---------- */
const pol = (v) => { const m = /^(-?[\d.]+)(cm|mm|in|pt|pc)?$/.exec(v || ''); return m ? +m[1] / ({ cm: 2.54, mm: 25.4, in: 1, pt: 72, pc: 6 }[m[2] || 'in']) : null; };
const PAPEL_ODS = [[9, 8.27, 11.69], [1, 8.5, 11], [5, 8.5, 14], [8, 11.69, 16.54], [11, 5.83, 8.27]];
/** o texto de um cabeçalho do LibreOffice → &L &C &R do Excel */
function crDoOds(x) {
  const tx = (d) => desescapar(String(d || '').replace(/<\/text:p>\s*<text:p\b[^>]*>/g, '\n').replace(/<text:page-number\b[^>]*?(?:\/>|>[\s\S]*?<\/text:page-number>)/g, '\uE001').replace(/<text:page-count\b[^>]*?(?:\/>|>[\s\S]*?<\/text:page-count>)/g, '\uE002').replace(/<text:date\b[^>]*?(?:\/>|>[\s\S]*?<\/text:date>)/g, '\uE003').replace(/<text:time\b[^>]*?(?:\/>|>[\s\S]*?<\/text:time>)/g, '\uE004')
    .replace(/<text:sheet-name\b[^>]*?(?:\/>|>[\s\S]*?<\/text:sheet-name>)/g, '\uE005').replace(/<text:(title|file-name)\b[^>]*?(?:\/>|>[\s\S]*?<\/text:\1>)/g, '\uE006').replace(/<text:s\b[^>]*\/>/g, ' ').replace(/<[^>]+>/g, '')).replace(/&/g, '&&').replace(/[\uE001-\uE006]/g, (c) => '&' + 'PNDTAF'[c.charCodeAt(0) - 0xe001]).trim();
  const reg = (k) => { const m = new RegExp(`<style:region-${k}\\b[^>]*>([\\s\\S]*?)</style:region-${k}>`).exec(x); return m ? tx(m[1]) : ''; }, l = reg('left'), c = /<style:region-/.test(x) ? reg('center') : tx(x), r = reg('right'), sep = (t) => (/^\d/.test(t) ? ' ' : '') + t;
  return (l ? '&L' + sep(l) : '') + (c ? '&C' + sep(c) : '') + (r ? '&R' + sep(r) : '');
}
/** styles.xml → (nome do modelo de página da aba) → configuração pronta; mais = { qL, qC, defs } lidos da própria aba */
export function paginasDoOds(sx, at) {
  const plantas = {}, mestres = {};
  for (const m of sx.matchAll(/<style:page-layout\b([^>]*)>([\s\S]*?)<\/style:page-layout>/g)) plantas[at(m[1], 'style:name')] = m[2];
  for (const m of sx.matchAll(/<style:master-page\b([^>]*?)(?:\/>|>([\s\S]*?)<\/style:master-page>)/g)) mestres[at(m[1], 'style:name')] = { planta: at(m[1], 'style:page-layout-name'), d: m[2] || '' };
  return (nome, { qL = [], qC = [], defs = {} } = {}) => {
    const M = mestres[nome] || mestres.Default; if (!M) return undefined; const d = plantas[M.planta] || '', a = (/<style:page-layout-properties\b([^>]*)/.exec(d) || [])[1] || '', g = (k) => at(a, k), faixa = (t) => { const q = (new RegExp(`<style:${t}-style>\\s*<style:header-footer-properties\\b([^>]*)`).exec(d) || [])[1] || ''; return pol(at(q, 'fo:min-height')) ?? pol(at(q, 'svg:height')) ?? 0; }; /* a altura já conta a folga até a planilha */
    const parte = (t) => { const m = new RegExp(`<style:${t}\\b([^>]*?)(?:/>|>([\\s\\S]*?)</style:${t}>)`).exec(M.d); return m && at(m[1], 'style:display') !== 'false' ? crDoOds(m[2] || '') : ''; }, tem = (t) => { const m = new RegExp(`<style:${t}(?=[\\s>/])([^>]*)`).exec(M.d); return !!m && at(m[1], 'style:display') !== 'false'; };
    const cab = parte('header'), rod = parte('footer'), base = pol(g('fo:margin')) ?? 0.79, mt = pol(g('fo:margin-top')) ?? base, mb = pol(g('fo:margin-bottom')) ?? base, temC = tem('header') && !!cab, temR = tem('footer') && !!rod, w = pol(g('fo:page-width')), h = pol(g('fo:page-height')), deitada = g('style:print-orientation') ? g('style:print-orientation') === 'landscape' : w > h;
    const [p1, p2] = w && h ? [Math.min(w, h), Math.max(w, h)] : [8.27, 11.69], papel = (PAPEL_ODS.find(([, x, y]) => Math.abs(x - p1) < 0.12 && Math.abs(y - p2) < 0.12) || [9])[0], X = g('style:scale-to-X'), Y = g('style:scale-to-Y'), pgs = g('style:scale-to-pages'), pct = parseFloat(g('style:scale-to') || ''), cen = g('style:table-centering') || '', imp = g('style:print') || '', n1 = g('style:first-page-number'), mais = [], dif = {};
    for (const [t, n, k] of [['header-first', 'firstHeader', 'p1'], ['footer-first', 'firstFooter', 'p1'], ['header-left', 'evenHeader', 'par'], ['footer-left', 'evenFooter', 'par']]) if (tem(t)) { dif[k] = 1; const v = parte(t); if (v) mais.push([n, v]); }
    return paginaDoXml({ po: { centH: /horizontal|both/.test(cen), centV: /vertical|both/.test(cen), grade: /\bgrid\b/.test(imp), cab: /\bheaders\b/.test(imp) }, marg: { l: pol(g('fo:margin-left')) ?? base, r: pol(g('fo:margin-right')) ?? base, t: mt + (temC ? faixa('header') : 0), b: mb + (temR ? faixa('footer') : 0), c: temC ? mt : Math.min(0.5, mt), f: temR ? mb : Math.min(0.5, mb) },
      setup: { papel, deitada, ajusta: X != null || Y != null || pgs != null, w: X != null ? +X : pgs != null ? 1 : 0, h: Y != null ? +Y : pgs != null ? +pgs : 0, pct: Number.isFinite(pct) ? Math.round(pct) : 100, lado: g('style:print-page-order') === 'ltr', ...(n1 && n1 !== 'continue' && +n1 >= 0 ? { num1: +n1 } : {}) }, cab: cab, rod: rod, mais, ...(Object.keys(dif).length ? { dif } : {}), qL, qC, defs });
  };
}
/** "'Aba 1'.A1:'Aba 1'.C9 ..." → área do app */
export const areaDoOds = (t) => { const l = [...String(t || '').matchAll(/(?:'(?:[^']|'')*'|[^\s'.:]+)?\.\$?([A-Z]+)\$?(\d+)(?::(?:'(?:[^']|'')*'|[^\s'.:]+)?\.?\$?([A-Z]+)\$?(\d+))?/g)].map((m) => m[1] + m[2] + (m[3] ? ':' + m[3] + m[4] : '')), a = l.join(';'); return a && a.length <= 600 ? { area: a } : {}; };
