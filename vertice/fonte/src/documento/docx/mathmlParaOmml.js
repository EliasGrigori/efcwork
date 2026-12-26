/* Vértice Docs v0.6.274 — a equação do LibreOffice (MathML) no formato do Word (OMML), que o editor de equações já mostra e muda. Sem tela. */
import { esc } from './montarDocx.js';
const nome = (n) => n.n.replace(/^.*:/, ''), els = (n) => n.f.filter((x) => typeof x !== 'string'), tx = (n) => n.f.map((x) => (typeof x === 'string' ? x : tx(x))).join('').replace(/\s+/g, ' ').trim();
const r = (t, normal) => (t ? `<m:r>${normal ? '<m:rPr><m:sty m:val="p"/></m:rPr>' : ''}<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr><m:t xml:space="preserve">${esc(t)}</m:t></m:r>` : ''), e = (tag, x) => `<m:${tag}>${x}</m:${tag}>`;
const NARY = /^[∑∏∐∫∬∭∮∯∰⋃⋂⋁⋀⨁⨂]$/, ACENTO = { '^': '\u0302', '~': '\u0303', '˜': '\u0303', '¯': '\u0305', '‾': '\u0305', '→': '\u20d7', '⃗': '\u20d7', '˙': '\u0307', '¨': '\u0308', 'ˇ': '\u030c', '´': '\u0301', '`': '\u0300', '˘': '\u0306' };
function lista(l) {
  let x = ''; for (let i = 0; i < l.length; i++) {
    const n = l[i], k = nome(n), f = els(n), op = /^(msub|msup|msubsup|munder|mover|munderover)$/.test(k) && f[0] && nome(f[0]) === 'mo' && NARY.test(tx(f[0])) ? tx(f[0]) : k === 'mo' && NARY.test(tx(n)) ? tx(n) : '';
    if (op) { const sub = /sub|under/.test(k) ? f[1] : null, sup = k === 'msup' || k === 'mover' ? f[1] : /subsup|underover/.test(k) ? f[2] : null, resto = l[i + 1]; x += e('nary', `<m:naryPr><m:chr m:val="${op}"/><m:limLoc m:val="${/under|over/.test(k) ? 'undOvr' : 'subSup'}"/>${sub ? '' : '<m:subHide m:val="1"/>'}${sup ? '' : '<m:supHide m:val="1"/>'}</m:naryPr>` + e('sub', sub ? um(sub) : '') + e('sup', sup ? um(sup) : '') + e('e', resto ? um(resto) : '')); if (resto) i++; continue; }
    x += um(n);
  } return x;
}
function um(n) {
  const k = nome(n), f = els(n), a = (i) => (f[i] ? um(f[i]) : ''); switch (k) {
    case 'mi': { const t = tx(n); return r(t, [...t].length > 1 || n.a.mathvariant === 'normal'); } case 'mn': case 'mo': return r(tx(n)); case 'mtext': case 'ms': return r(tx(n), true); case 'mspace': return r(' '); case 'annotation': case 'annotation-xml': return '';
    case 'mfrac': return e('f', (/^0/.test(n.a.linethickness || '') ? '<m:fPr><m:type m:val="noBar"/></m:fPr>' : n.a.bevelled === 'true' ? '<m:fPr><m:type m:val="skw"/></m:fPr>' : '') + e('num', a(0)) + e('den', a(1))); case 'msqrt': return e('rad', '<m:radPr><m:degHide m:val="1"/></m:radPr>' + e('deg', '') + e('e', lista(f))); case 'mroot': return e('rad', e('deg', a(1)) + e('e', a(0)));
    case 'msup': return e('sSup', e('e', a(0)) + e('sup', a(1))); case 'msub': return e('sSub', e('e', a(0)) + e('sub', a(1))); case 'msubsup': return e('sSubSup', e('e', a(0)) + e('sub', a(1)) + e('sup', a(2)));
    case 'mover': { const c = ACENTO[f[1] ? tx(f[1]) : '']; if (c) return e('acc', `<m:accPr><m:chr m:val="${c}"/></m:accPr>` + e('e', a(0))); return e('limUpp', e('e', a(0)) + e('lim', a(1))); } case 'munder': return e('limLow', e('e', a(0)) + e('lim', a(1))); case 'munderover': return e('limUpp', e('e', e('limLow', e('e', a(0)) + e('lim', a(1)))) + e('lim', a(2)));
    case 'mfenced': { const s = n.a.separators ?? ','; return e('d', `<m:dPr><m:begChr m:val="${esc(n.a.open ?? '(')}"/><m:sepChr m:val="${esc(s.trim()[0] || ',')}"/><m:endChr m:val="${esc(n.a.close ?? ')')}"/></m:dPr>` + (f.length ? f.map((q) => e('e', um(q))).join('') : e('e', ''))); }
    case 'mtable': { const ls = f.map((l) => els(l)), c = Math.max(1, ...ls.map((l) => l.length)); return e('m', `<m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${c}"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs></m:mPr>` + ls.map((l) => e('mr', Array.from({ length: c }, (_, i) => e('e', l[i] ? lista(els(l[i])) : '')).join(''))).join('')); }
    default: return f.length ? lista(f) : r(tx(n));
  }
}
/** o elemento <math> (arvoreMista) → <m:oMath> do Word, ou '' */
export function ommlDoMathml(math) { let l = els(math); if (l.length === 1 && nome(l[0]) === 'semantics') l = els(l[0]).slice(0, 1); const x = lista(l); return x ? `<m:oMath xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">${x}</m:oMath>` : ''; }
