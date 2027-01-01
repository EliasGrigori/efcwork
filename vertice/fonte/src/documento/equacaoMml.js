/* Vértice Docs · Documento (v0.6.165, 0.8.0a): desenha a equação do Word (OMML) em MathML, que o navegador já desenha.
   A letra é a Cambria Math do Word; sem ela, a STIX Two Math (SIL OFL 1.1, em assets/fontes, baixa só quando precisa).
   Cada caractere e cada estrutura levam data-p (a linha) e data-i (a posição), e cada linha data-r: é por eles que o cursor
   da equação acha onde ficar. Lugar vazio = quadradinho pontilhado, como no Word. Serve à tela, à medida das folhas e à impressão. */
import { lerEquacao, ehEquacaoXml, propDe, chave, justificacao } from './equacaoModelo.js';

export { ehEquacaoXml };
export const FAMILIA_MAT = "'Cambria Math','EFC Math','STIX Two Math',math";
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* os acentos do Word vêm como caracteres de combinar; em cima da letra o MathML quer o caractere que fica sozinho */
const ACENTO = { '̀': '`', '́': '´', '̂': 'ˆ', '̃': '˜', '̄': '‾', '̅': '‾', '̆': '˘', '̇': '˙', '̈': '¨', '̌': 'ˇ', '⃖': '←', '⃗': '→', '⃡': '↔', '⃛': '⃛', '̿': '‗' };
const PARENTESES = new Set(['(', ')', '[', ']', '{', '}', '|', '‖', '⟨', '⟩', '⌊', '⌋', '⌈', '⌉', '⟦', '⟧']);

/* o jeito da letra pelo m:sty e pelo m:nor (p = normal, b = negrito, i = itálico, bi = negrito itálico) */
function jeito(r) {
  if (/<m:nor\b(?![^>]*m:val="(?:0|off|false)")/.test(r)) return 'p';
  const m = /<m:sty m:val="(\w+)"/.exec(r);
  return m ? m[1] : '';
}
function token(it, k, i) {
  const at = `data-p="${k}" data-i="${i}"`, c = it.c, j = jeito(it.r);
  const est = j === 'b' ? ' style="font-weight:bold"' : j === 'bi' ? ' style="font-weight:bold;font-style:italic"' : '';
  if (c === ' ') return `<mspace ${at} width="0.25em"/>`;
  if (/\p{Nd}/u.test(c)) return `<mn ${at}${est}>${esc(c)}</mn>`;
  if (/\p{L}/u.test(c)) return `<mi ${at}${j === 'p' || j === 'b' ? ' mathvariant="normal"' : ''}${est}>${esc(c)}</mi>`;
  return `<mo ${at}${PARENTESES.has(c) ? ' stretchy="false"' : ''}${est}>${esc(c)}</mo>`;
}
const textoDoBruto = (raw) => [...raw.matchAll(/<m:t(?:\s[^>]*)?>([^<]*)<\/m:t>/g)].map((m) => m[1]).join('');

/** uma linha (mrow) com os itens; vazia = o quadradinho do lugar */
function linha(row, k, normal = false) {
  if (!row.length) return `<mrow data-r="${k}" class="eq-vazio"><mspace class="eq-ph" data-ph="${k}" width="0.62em" height="0.72em" depth="0.12em"/></mrow>`;
  return `<mrow data-r="${k}">${row.map((it, i) => item(it, k, i, normal)).join('')}</mrow>`;
}
function item(it, k, i, normal) {
  if (it.k === 'c') return token(normal && !jeito(it.r) ? { ...it, r: it.r + '<m:sty m:val="p"/>' } : it, k, i);
  if (it.k === 'x') { const t = textoDoBruto(it.raw); return `<mtext data-p="${k}" data-i="${i}">${esc(t)}</mtext>`; }
  return estrutura(it, k, i);
}
const mo = (c, extra = '') => (c ? `<mo${extra}>${esc(c)}</mo>` : '');
function estrutura(s, k, i) {
  const at = `data-p="${k}" data-i="${i}"`;
  const L = (tag, n = 0) => { let a = -1, vistos = 0; s.a.forEach((l, j) => { if (l.tag === tag && vistos++ === n) a = j; }); return a; };
  const lug = (a, normal = false) => (a >= 0 ? linha(s.a[a].row, `${k}.${i}.${a}`, normal) : '<mrow/>');
  const e = L('m:e');
  switch (s.tag) {
    case 'm:f': {
      const t = propDe(s, 'm:type', 'bar'), n = lug(L('m:num')), d = lug(L('m:den'));
      if (t === 'lin' || t === 'skw') return `<mrow ${at}>${n}<mo>${t === 'skw' ? '⁄' : '/'}</mo>${d}</mrow>`;
      return `<mfrac ${at}${t === 'noBar' ? ' linethickness="0"' : ''}>${n}${d}</mfrac>`;
    }
    case 'm:sSup': return `<msup ${at}>${lug(e)}${lug(L('m:sup'))}</msup>`;
    case 'm:sSub': return `<msub ${at}>${lug(e)}${lug(L('m:sub'))}</msub>`;
    case 'm:sSubSup': return `<msubsup ${at}>${lug(e)}${lug(L('m:sub'))}${lug(L('m:sup'))}</msubsup>`;
    case 'm:sPre': return `<mmultiscripts ${at}>${lug(e)}<mprescripts/>${lug(L('m:sub'))}${lug(L('m:sup'))}</mmultiscripts>`;
    case 'm:rad': return propDe(s, 'm:degHide', '0') === '1' || L('m:deg') < 0 ? `<msqrt ${at}>${lug(e)}</msqrt>` : `<mroot ${at}>${lug(e)}${lug(L('m:deg'))}</mroot>`;
    case 'm:nary': {
      const c = propDe(s, 'm:chr', '∫'), sob = propDe(s, 'm:limLoc', c === '∫' || /[∬∭∮∯∰]/.test(c) ? 'subSup' : 'undOvr') === 'undOvr';
      const semSub = propDe(s, 'm:subHide', '0') === '1', semSup = propDe(s, 'm:supHide', '0') === '1';
      const op = `<mo largeop="true" movablelimits="false">${esc(c)}</mo>`, sb = lug(L('m:sub')), sp = lug(L('m:sup'));
      const lim = semSub && semSup ? op : semSub ? `<${sob ? 'mover' : 'msup'}>${op}${sp}</${sob ? 'mover' : 'msup'}>` : semSup ? `<${sob ? 'munder' : 'msub'}>${op}${sb}</${sob ? 'munder' : 'msub'}>` : `<${sob ? 'munderover' : 'msubsup'}>${op}${sb}${sp}</${sob ? 'munderover' : 'msubsup'}>`;
      return `<mrow ${at}>${lim}${lug(e)}</mrow>`;
    }
    case 'm:d': {
      const b = propDe(s, 'm:begChr', '('), f = propDe(s, 'm:endChr', ')'), sep = propDe(s, 'm:sepChr', '|'), cresce = propDe(s, 'm:grow', '1') !== '0';
      const ex = ` fence="true" stretchy="${cresce}"`;
      return `<mrow ${at}>${mo(b, ex)}${s.a.map((l, a) => (a ? mo(sep, ` separator="true" stretchy="${cresce}"`) : '') + lug(a)).join('')}${mo(f, ex)}</mrow>`;
    }
    case 'm:func': return `<mrow ${at}>${lug(L('m:fName'), true)}<mo>&#x2061;</mo><mspace width="0.17em"/>${lug(e)}</mrow>`;
    case 'm:acc': { const c = propDe(s, 'm:chr', '̂'); return `<mover ${at} accent="true">${lug(e)}<mo stretchy="${/[⃖⃗⃡̅̿]/.test(c)}">${esc(ACENTO[c] || c)}</mo></mover>`; }
    case 'm:bar': return propDe(s, 'm:pos', 'bot') === 'top' ? `<mover ${at} accent="true">${lug(e)}<mo stretchy="true">‾</mo></mover>` : `<munder ${at} accentunder="true">${lug(e)}<mo stretchy="true">_</mo></munder>`;
    case 'm:groupChr': { const c = propDe(s, 'm:chr', '⏟'), cima = propDe(s, 'm:pos', 'bot') === 'top'; return `<${cima ? 'mover' : 'munder'} ${at}>${lug(e)}<mo stretchy="true">${esc(c)}</mo></${cima ? 'mover' : 'munder'}>`; }
    case 'm:limLow': return `<munder ${at}>${lug(e)}${lug(L('m:lim'))}</munder>`;
    case 'm:limUpp': return `<mover ${at}>${lug(e)}${lug(L('m:lim'))}</mover>`;
    case 'm:m': {
      const filas = s.filas || [s.a.length];
      let q = 0;
      return `<mtable ${at}>${filas.map((n) => { const ini = q; q += n; return `<mtr>${s.a.slice(ini, q).map((l, x) => `<mtd>${lug(ini + x)}</mtd>`).join('')}</mtr>`; }).join('')}</mtable>`;
    }
    case 'm:eqArr': return `<mtable ${at}>${s.a.map((l, a) => `<mtr><mtd>${lug(a)}</mtd></mtr>`).join('')}</mtable>`;
    case 'm:borderBox': return `<mrow ${at} style="border:1px solid currentColor;padding:1px 2px">${lug(e)}</mrow>`;
    case 'm:phant': return `<mrow ${at}${propDe(s, 'm:show', '0') === '1' ? '' : ' style="visibility:hidden"'}>${lug(e)}</mrow>`;
    default: return `<mrow ${at}>${s.a.map((l, a) => lug(a)).join('')}</mrow>`;
  }
}

/** o tamanho e a cor da letra da equação (w:sz e w:color do primeiro trecho) */
function letraDe(eq) {
  let r = null;
  const achar = (row) => { for (const it of row) { if (r) return; if (it.k === 'c') r = it.r; else if (it.k === 's') it.a.forEach((l) => achar(l.row)); } };
  eq.maths.forEach((m) => achar(m.row));
  const sz = /<w:sz w:val="(\d+)"/.exec(r || ''), cor = /<w:color w:val="([0-9A-Fa-f]{6})"/.exec(r || '');
  return (sz ? `font-size:${sz[1] / 2}pt;` : '') + (cor ? `color:#${cor[1]};` : '');
}
/** o MathML (texto) da equação; eq já lida ou o XML */
export function mmlDaEquacao(eqOuXml) {
  const eq = typeof eqOuXml === 'string' ? lerEquacao(eqOuXml) : eqOuXml;
  const estilo = `font-family:${FAMILIA_MAT};${letraDe(eq)}`;
  const um = (m, mi) => {
    const k = chave([mi]);
    const corpo = m.row.length || eq.maths.length > 1 ? linha(m.row, k) : `<mrow data-r="${k}"><mtext class="eq-dica" data-ph="${k}">Digite a equação aqui.</mtext></mrow>`;
    return `<math${eq.para ? ' displaystyle="true"' : ''} style="${estilo}">${corpo}</math>`;
  };
  if (!eq.para) return um(eq.maths[0], 0);
  const jc = justificacao(eq), alin = jc === 'left' ? 'left' : jc === 'right' ? 'right' : 'center';
  return eq.maths.map((m, mi) => numerada(m, mi, estilo, alin) || `<span class="dc-eq-linha" style="display:block;text-align:${alin}">${um(m, mi)}</span>`).join('');
}
/* v0.6.166: a equação numerada do Word (m:eqArr de uma linha com # no meio): a equação no centro e o número na margem direita */
function numerada(m, mi, estilo, alin) {
  const s = m.row.length === 1 && m.row[0].k === 's' && m.row[0].tag === 'm:eqArr' && m.row[0].a.length === 1 ? m.row[0] : null;
  const row = s && s.a[0].row, h = row ? row.findIndex((x) => x.k === 'c' && x.c === '#') : -1;
  if (h < 0) return null;
  const k = chave([mi, 0, 0]);
  const esq = row.slice(0, h).map((it, i) => item(it, k, i)).join('') + `<mspace data-p="${k}" data-i="${h}" width="0"/>`;
  const dir = row.slice(h + 1).map((it, j) => item(it, k, h + 1 + j)).join('');
  const col = alin === 'left' ? '0 auto 1fr' : alin === 'right' ? '1fr auto 0' : '1fr auto 1fr';
  return `<span class="dc-eq-linha dc-eq-numerada" style="display:grid;grid-template-columns:${col};align-items:center"><span></span><math displaystyle="true" style="${estilo}"><mrow data-r="${mi}"><mrow data-p="${mi}" data-i="0"><mrow data-r="${k}">${esq}</mrow></mrow></mrow></math><span style="justify-self:end"><math style="${estilo}"><mrow>${dir}</mrow></math></span></span>`;
}
/** o elemento da equação (span com o MathML dentro), para a tela, a medida e a impressão */
export function elementoEquacao(doc, bruto) {
  const eq = lerEquacao(bruto);
  const s = doc.createElement('span');
  s.className = 'dc-eq' + (eq.para ? ' dc-eq-exib' : '');
  s.setAttribute('contenteditable', 'false');
  s.setAttribute('data-eq', eq.para ? 'exibicao' : 'linha');
  if (eq.para) s.style.cssText = 'display:block;padding:0.2em 0' /* v0.6.324 (D-258): com margem, a medida da folha não contava o espaço */;
  s.innerHTML = mmlDaEquacao(eq);
  return s;
}
