/* Vértice Docs · Documento (v0.6.166, 0.8.0b): o formato linear da equação, como no Word: o Unicode do Word (UnicodeMath: a/b, x^2,
   x_i, √(a+b), ∑_(i=1)^n▒x_i, ■(a&b@c&d), \alpha) e o LaTeX (\frac{a}{b}, x^{2}, \sqrt[3]{x}, \sum_{i=1}^{n}, \begin{pmatrix}...).
   linear(row, formato) = árvore para texto; montar(texto, formato, r) = texto para itens da árvore (a "montagem" do Word ao digitar
   o espaço e o Converter › Profissional). Carrega com a edição da equação. */
import { R_PADRAO, propDe } from './equacaoModelo.js';

/* ---------- as trocas da AutoCorreção de Matemática (\alpha vira α), as do Word em português ---------- */
export const PALAVRAS = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ϵ', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', varpi: 'ϖ', rho: 'ρ', varrho: 'ϱ', sigma: 'σ', varsigma: 'ς', tau: 'τ', upsilon: 'υ', phi: 'ϕ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω',
  Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Upsilon: 'Υ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω',
  infty: '∞', pm: '±', mp: '∓', times: '×', div: '÷', cdot: '⋅', ast: '∗', star: '⋆', circ: '∘', bullet: '∙', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', equiv: '≡', sim: '∼', simeq: '≃', cong: '≅', propto: '∝', ll: '≪', gg: '≫',
  partial: '∂', nabla: '∇', in: '∈', notin: '∉', ni: '∋', subset: '⊂', supset: '⊃', subseteq: '⊆', supseteq: '⊇', cup: '∪', cap: '∩', forall: '∀', exists: '∃', nexists: '∄', emptyset: '∅', neg: '¬', land: '∧', lor: '∨', wedge: '∧', vee: '∨', oplus: '⊕', otimes: '⊗', perp: '⊥', parallel: '∥', angle: '∠', degree: '°',
  to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftarrow: '⇐', leftrightarrow: '↔', Leftrightarrow: '⇔', uparrow: '↑', downarrow: '↓', mapsto: '↦', longrightarrow: '⟶', longleftarrow: '⟵', implies: '⇒', iff: '⇔',
  ldots: '…', cdots: '⋯', vdots: '⋮', ddots: '⋱', dots: '…', therefore: '∴', because: '∵', hbar: 'ℏ', ell: 'ℓ', Re: 'ℜ', Im: 'ℑ', aleph: 'ℵ', prime: '′', qed: '∎', box: '□', triangle: '△', setminus: '∖', mid: '∣', colon: '∶',
  sum: '∑', prod: '∏', coprod: '∐', int: '∫', iint: '∬', iiint: '∭', oint: '∮', oiint: '∯', oiiint: '∰', bigcup: '⋃', bigcap: '⋂', bigvee: '⋁', bigwedge: '⋀', sqrt: '√', cbrt: '∛', qdrt: '∜',
  matrix: '■', eqarray: '█', box: '□', rect: '▭', overbar: '¯', underbar: '▁', overbrace: '⏞', underbrace: '⏟', funcapply: '⁡', naryand: '▒', above: '┴', below: '┬', of: '▒', of_: '▒',
  hat: '̂', tilde: '̃', bar: '̅', Bar: '̿', dot: '̇', ddot: '̈', dddot: '⃛', check: '̌', acute: '́', grave: '̀', breve: '̆', vec: '⃗', ',': ' ', ';': ' ', quad: ' ', qquad: '  ',
};
const FUNCOES = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'sinh', 'cosh', 'tanh', 'csch', 'sech', 'coth', 'arcsin', 'arccos', 'arctan', 'log', 'ln', 'lg', 'exp', 'lim', 'max', 'min', 'det', 'sup', 'inf', 'arg', 'deg', 'dim', 'gcd', 'mod', 'sen', 'tg', 'cotg', 'cossec'];
const NARY = '∑∏∐∫∬∭∮∯∰⋃⋂⋁⋀⨀⨁⨂';
const ABRE = { '(': ')', '[': ']', '{': '}', '⟨': '⟩', '⌊': '⌋', '⌈': '⌉', '|': '|', '‖': '‖', '├': '┤', '⟦': '⟧' };
const FECHA = new Set([')', ']', '}', '⟩', '⌋', '⌉', '┤', '⟧']);
const COMBINA = /[̀-ͯ⃐-⃿]/;
const RP = (r) => '<m:rPr><m:sty m:val="p"/></m:rPr>' + r.replace(/<m:rPr>[\s\S]*?<\/m:rPr>/, '');
const ehNormal = (r) => /<m:nor\b/.test(r || '');

/* ---------- pecinhas da árvore ---------- */
const L = (tag, row = []) => ({ tag, abre: `<${tag}>`, pr: '', row });
const S = (tag, pr, ...a) => ({ k: 's', tag, abre: `<${tag}>`, pr, a });
const v = (n, x) => `<${n} m:val="${x}"/>`;
const pr = (tag, ...p) => (p.filter(Boolean).length ? `<${tag}>${p.filter(Boolean).join('')}</${tag}>` : '');

/* ================= árvore para texto ================= */
const simples = (row) => row.length === 1 ? row[0].k !== 's' || ['m:sSup', 'm:sSub', 'm:sSubSup', 'm:acc'].includes(row[0].tag) : row.length > 0 && row.every((x) => x.k === 'c' && /[\p{L}\p{Nd}.]/u.test(x.c)) && (row.every((x) => /\p{Nd}|\./u.test(x.c)) || row.every((x) => /\p{L}/u.test(x.c)));
/** o texto linear da linha (formato: 'unicode' ou 'latex') */
export function linear(row, formato = 'unicode') { return formato === 'latex' ? latexDe(row) : unicodeDe(row); }

function unicodeDe(row) {
  const op = (r) => (simples(r) ? unicodeDe(r) : '(' + unicodeDe(r) + ')');
  let out = '';
  for (const it of row) {
    if (it.k === 'c') { out += ehNormal(it.r) ? '"' + it.c + '"' : it.c; continue; }
    if (it.k === 'x') { out += [...it.raw.matchAll(/<m:t(?:\s[^>]*)?>([^<]*)<\/m:t>/g)].map((m) => m[1]).join(''); continue; }
    const A = (tag, n = 0) => { const l = it.a.filter((x) => x.tag === tag)[n]; return l ? l.row : []; };
    switch (it.tag) {
      case 'm:f': { const t = propDe(it, 'm:type', 'bar'); out += op(A('m:num')) + ({ bar: '/', skw: '⁄', lin: '∕', noBar: '¦' }[t] || '/') + op(A('m:den')); break; }
      case 'm:sSup': out += op(A('m:e')) + '^' + op(A('m:sup')); break;
      case 'm:sSub': out += op(A('m:e')) + '_' + op(A('m:sub')); break;
      case 'm:sSubSup': out += op(A('m:e')) + '_' + op(A('m:sub')) + '^' + op(A('m:sup')); break;
      case 'm:sPre': out += '_' + op(A('m:sub')) + '^' + op(A('m:sup')) + op(A('m:e')); break;
      case 'm:rad': out += propDe(it, 'm:degHide', '0') === '1' ? '√' + op(A('m:e')) : '√(' + unicodeDe(A('m:deg')) + '&' + unicodeDe(A('m:e')) + ')'; break;
      case 'm:nary': { const c = propDe(it, 'm:chr', '∫'); out += c + (propDe(it, 'm:subHide', '0') === '1' ? '' : '_' + op(A('m:sub'))) + (propDe(it, 'm:supHide', '0') === '1' ? '' : '^' + op(A('m:sup'))) + '▒' + op(A('m:e')); break; }
      case 'm:d': { const b = propDe(it, 'm:begChr', '('), f = propDe(it, 'm:endChr', ')'), s = propDe(it, 'm:sepChr', '│'); out += (b || '├') + it.a.map((l) => unicodeDe(l.row)).join(s === '|' ? '│' : s) + (f || '┤'); break; }
      case 'm:func': { const e = A('m:e'); out += unicodeDe(A('m:fName')) + '⁡' + (simples(e) || (e.length === 1 && e[0].tag === 'm:d') ? unicodeDe(e) : '〖' + unicodeDe(e) + '〗'); break; } /* o Word agrupa o que a função pega com 〖 〗, que não aparecem */
      case 'm:acc': out += op(A('m:e')) + propDe(it, 'm:chr', '̂'); break;
      case 'm:bar': out += (propDe(it, 'm:pos', 'bot') === 'top' ? '¯' : '▁') + op(A('m:e')); break;
      case 'm:groupChr': out += propDe(it, 'm:chr', '⏟') + op(A('m:e')); break;
      case 'm:limLow': out += op(A('m:e')) + '┬' + op(A('m:lim')); break;
      case 'm:limUpp': out += op(A('m:e')) + '┴' + op(A('m:lim')); break;
      case 'm:borderBox': out += '▭' + op(A('m:e')); break;
      case 'm:box': out += '□' + op(A('m:e')); break;
      case 'm:m': { const filas = it.filas || [it.a.length]; let q = 0; out += '■(' + filas.map((n) => { const l = it.a.slice(q, q + n).map((x) => unicodeDe(x.row)).join('&'); q += n; return l; }).join('@') + ')'; break; }
      case 'm:eqArr': out += '█(' + it.a.map((l) => unicodeDe(l.row)).join('@') + ')'; break;
      default: out += it.a.map((l) => unicodeDe(l.row)).join('');
    }
  }
  return out;
}
const LATEX_DE = Object.fromEntries(Object.entries(PALAVRAS).filter(([k, c]) => /^[a-zA-Z]+$/.test(k) && !COMBINA.test(c) && !'■█□▭¯▁⏞⏟▒┴┬√∛∜⁡'.includes(c)).map(([k, c]) => [c, k]));
const ACENTO_LATEX = { '̂': 'hat', '̃': 'tilde', '̅': 'bar', '̄': 'bar', '̇': 'dot', '̈': 'ddot', '̌': 'check', '́': 'acute', '̀': 'grave', '̆': 'breve', '⃗': 'vec' };
const AMBIENTE = { '()': 'pmatrix', '[]': 'bmatrix', '||': 'vmatrix', '‖‖': 'Vmatrix', '{}': 'Bmatrix' };
function latexDe(row) {
  const g = (r) => '{' + latexDe(r) + '}';
  const b = (r) => (r.length === 1 && r[0].k === 'c' ? latexDe(r) : g(r)); /* base de um caractere vai sem chaves */
  let out = '';
  const junta = (t) => { out += (/^[a-zA-Z]/.test(t) && /\\[a-zA-Z]+$/.test(out) ? ' ' : '') + t; };
  for (const it of row) {
    if (it.k === 'c' && ehNormal(it.r) && /\\text\{[^}]*\}$/.test(out) && ehNormal((row[row.indexOf(it) - 1] || {}).r)) { out = out.slice(0, -1) + it.c + '}'; continue; }
    if (it.k === 'c') { if (ehNormal(it.r)) junta('\\text{' + it.c + '}'); else junta(LATEX_DE[it.c] ? '\\' + LATEX_DE[it.c] : it.c === '{' || it.c === '}' ? '\\' + it.c : it.c); continue; }
    if (it.k === 'x') continue;
    const A = (tag) => { const l = it.a.find((x) => x.tag === tag); return l ? l.row : []; };
    switch (it.tag) {
      case 'm:f': { const t = propDe(it, 'm:type', 'bar'); junta(t === 'noBar' ? '\\genfrac{}{}{0pt}{}' + g(A('m:num')) + g(A('m:den')) : t === 'bar' ? '\\frac' + g(A('m:num')) + g(A('m:den')) : g(A('m:num')) + '/' + g(A('m:den'))); break; }
      case 'm:sSup': junta(b(A('m:e')) + '^' + g(A('m:sup'))); break;
      case 'm:sSub': junta(b(A('m:e')) + '_' + g(A('m:sub'))); break;
      case 'm:sSubSup': junta(b(A('m:e')) + '_' + g(A('m:sub')) + '^' + g(A('m:sup'))); break;
      case 'm:sPre': junta('{}_' + g(A('m:sub')) + '^' + g(A('m:sup')) + g(A('m:e'))); break;
      case 'm:rad': junta(propDe(it, 'm:degHide', '0') === '1' ? '\\sqrt' + g(A('m:e')) : '\\sqrt[' + latexDe(A('m:deg')) + ']' + g(A('m:e'))); break;
      case 'm:nary': { const c = propDe(it, 'm:chr', '∫'); junta('\\' + (LATEX_DE[c] || 'sum') + (propDe(it, 'm:subHide', '0') === '1' ? '' : '_' + g(A('m:sub'))) + (propDe(it, 'm:supHide', '0') === '1' ? '' : '^' + g(A('m:sup'))) + g(A('m:e'))); break; }
      case 'm:d': {
        const b = propDe(it, 'm:begChr', '('), f = propDe(it, 'm:endChr', ')'), dentro = it.a.length === 1 && it.a[0].row.length === 1 && it.a[0].row[0].tag === 'm:m' ? it.a[0].row[0] : null;
        if (dentro && AMBIENTE[b + f]) { junta(matrizLatex(dentro, AMBIENTE[b + f])); break; }
        if (b === '{' && !f && it.a.length === 1 && it.a[0].row.length === 1 && it.a[0].row[0].tag === 'm:eqArr') { junta('\\begin{cases}' + it.a[0].row[0].a.map((l) => latexDe(l.row)).join('\\\\') + '\\end{cases}'); break; }
        const del = (c, lado) => (!c ? '.' : c === '{' || c === '}' ? '\\' + c : c === '⟨' ? '\\langle' : c === '⟩' ? '\\rangle' : c === '‖' ? '\\|' : c);
        junta('\\left' + del(b) + it.a.map((l) => latexDe(l.row)).join('\\middle|') + '\\right' + del(f));
        break;
      }
      case 'm:func': {
        const n = A('m:fName'), txt = (r) => (r.every((x) => x.k === 'c') ? r.map((x) => x.c).join('') : null);
        let cab = null;
        if (txt(n) && FUNCOES.includes(txt(n))) cab = '\\' + txt(n);
        else if (n.length === 1 && (n[0].tag === 'm:limLow' || n[0].tag === 'm:sSub')) { const e0 = n[0].a[0].row, l0 = n[0].a[1].row; if (txt(e0) && FUNCOES.includes(txt(e0))) cab = '\\' + txt(e0) + '_' + g(l0); }
        junta((cab || '\\operatorname' + g(n)) + ' ' + latexDe(A('m:e')));
        break;
      }
      case 'm:acc': { const c = propDe(it, 'm:chr', '̂'); junta('\\' + (ACENTO_LATEX[c] || 'hat') + g(A('m:e'))); break; }
      case 'm:bar': junta((propDe(it, 'm:pos', 'bot') === 'top' ? '\\overline' : '\\underline') + g(A('m:e'))); break;
      case 'm:groupChr': junta((propDe(it, 'm:pos', 'bot') === 'top' ? '\\overbrace' : '\\underbrace') + g(A('m:e'))); break;
      case 'm:limLow': junta('\\underset' + g(A('m:lim')) + g(A('m:e'))); break;
      case 'm:limUpp': junta('\\overset' + g(A('m:lim')) + g(A('m:e'))); break;
      case 'm:borderBox': case 'm:box': junta('\\boxed' + g(A('m:e'))); break;
      case 'm:m': junta(matrizLatex(it, 'matrix')); break;
      case 'm:eqArr': junta('\\begin{array}{c}' + it.a.map((l) => latexDe(l.row)).join('\\\\') + '\\end{array}'); break;
      default: junta(it.a.map((l) => latexDe(l.row)).join(''));
    }
  }
  return out;
}
function matrizLatex(m, amb) {
  const filas = m.filas || [m.a.length]; let q = 0;
  return `\\begin{${amb}}` + filas.map((n) => { const l = m.a.slice(q, q + n).map((x) => latexDe(x.row)).join('&'); q += n; return l; }).join('\\\\') + `\\end{${amb}}`;
}

/* ================= texto para árvore: Unicode do Word ================= */
function montarUnicode(texto, r) {
  const cs = [...texto];
  let i = 0;
  const C = (c, rr = r) => ({ k: 'c', c, r: rr });
  const fim = () => i >= cs.length;
  /* troca \palavra pela letra, como a AutoCorreção de Matemática */
  function palavra() {
    let j = i + 1, w = '';
    while (j < cs.length && /[a-zA-Z]/.test(cs[j])) w += cs[j++];
    if (!w && j < cs.length && (cs[j] === ',' || cs[j] === ';')) { w = cs[j++]; }
    if (w && PALAVRAS[w] !== undefined) { i = j; return PALAVRAS[w]; }
    return null;
  }
  /* uma linha até um dos fechos */
  function linha(paradas) {
    const units = [];
    while (!fim() && !paradas.includes(cs[i])) {
      const c = cs[i];
      if (c === '/' || c === '⁄' || c === '∕' || c === '¦') {
        i++;
        const num = units.length ? units.pop() : [];
        const den = operando(true);
        units.push([S('m:f', pr('m:fPr', c !== '/' && v('m:type', { '⁄': 'skw', '∕': 'lin', '¦': 'noBar' }[c])), L('m:num', tirar(num)), L('m:den', tirar(den)))]);
        continue;
      }
      if (c === ' ') { i++; continue; }
      units.push(operando(false));
    }
    return units.flat();
  }
  /* tira os parênteses de fora (o que agrupa o operando da fração e do índice não aparece, como no Word) */
  function tirar(u) {
    if (u.length === 1 && u[0].k === 's' && (u[0].tag === 'm:d' || u[0].tag === 'm:box') && u[0].agrupa) return u[0].a[0].row;
    return u;
  }
  function primario(soLetras) {
    let c = cs[i];
    if (c === '\\') { const t = palavra(); if (t !== null) { if (t.length === 1 && (NARY.includes(t) || '√∛∜■█□▭¯▁⏞⏟▒┬┴\u2061'.includes(t))) { cs.splice(i, 0, t); return fim() ? [] : primario(soLetras); } return t.trim() ? [...t].map((x) => C(x)) : []; } i++; return [C('\\')]; }
    if (c === '"') { i++; let t = ''; while (!fim() && cs[i] !== '"') t += cs[i++]; i++; return [...t].map((x) => C(x, r.replace(/^(<m:rPr>)?/, '<m:rPr><m:nor/></m:rPr>'))); }
    if (c === '〖') { i++; const row = linha(['〗']); i++; return [{ ...S('m:box', '', L('m:e', row)), agrupa: true }]; }
    if (ABRE[c] && !(c === '|' && cs.slice(i + 1).indexOf('|') < 0)) {
      i++;
      const fecha = ABRE[c], args = [];
      for (;;) { const row = linha([fecha, '│', '┤', ...FECHA]); args.push(row); if (cs[i] === '│') { i++; continue; } break; }
      const f = fim() ? '' : cs[i++];
      const beg = c === '├' ? '' : c, end = f === '┤' ? '' : f;
      const d = S('m:d', pr('m:dPr', beg !== '(' && v('m:begChr', beg), end !== ')' && v('m:endChr', end)), ...args.map((x) => L('m:e', x)));
      if (c === '(' && f === ')' && args.length === 1) d.agrupa = true;
      return [d];
    }
    if ('√∛∜'.includes(c)) {
      i++;
      const arg = operando(true, true);
      if (arg.length === 1 && arg[0].tag === 'm:d' && arg[0].agrupa) {
        const dentro = arg[0].a[0].row, k = dentro.findIndex((x) => x.k === 'c' && x.c === '&');
        if (k >= 0) return [S('m:rad', '', L('m:deg', dentro.slice(0, k)), L('m:e', dentro.slice(k + 1)))];
      }
      const e = tirar(arg);
      return [c === '√' ? S('m:rad', pr('m:radPr', v('m:degHide', '1')), L('m:deg'), L('m:e', e)) : S('m:rad', '', L('m:deg', [C(c === '∛' ? '3' : '4')]), L('m:e', e))];
    }
    if (NARY.includes(c)) {
      i++;
      let sub = null, sup = null;
      while (cs[i] === '_' || cs[i] === '^') { const t = cs[i++]; const a = tirar(argumento()); if (t === '_') sub = a; else sup = a; }
      if (cs[i] === '▒') i++;
      while (cs[i] === ' ') i++;
      const e = fim() || paradaFim() ? [] : tirar(operando(true));
      return [S('m:nary', pr('m:naryPr', c !== '∫' && v('m:chr', c), v('m:limLoc', /[∫∬∭∮∯∰]/.test(c) ? 'subSup' : 'undOvr'), !sub && v('m:subHide', '1'), !sup && v('m:supHide', '1')), L('m:sub', sub || []), L('m:sup', sup || []), L('m:e', e))];
    }
    if (c === '■' || c === '█') {
      i++;
      if (cs[i] !== '(') return [C(c)];
      i++;
      const filas = [];
      for (;;) { const fila = []; for (;;) { fila.push(linha(['&', '@', ')'])); if (cs[i] === '&') { i++; continue; } break; } filas.push(fila); if (cs[i] === '@') { i++; continue; } break; }
      i++;
      if (c === '█') return [S('m:eqArr', '', ...filas.map((f) => L('m:e', f.flat())))];
      const col = Math.max(...filas.map((f) => f.length));
      const m = S('m:m', `<m:mPr><m:mcs><m:mc><m:mcPr>${v('m:count', col)}${v('m:mcJc', 'center')}</m:mcPr></m:mc></m:mcs></m:mPr>`, ...filas.flatMap((f) => Array.from({ length: col }, (_, k) => L('m:e', f[k] || []))));
      m.filas = filas.map(() => col);
      return [m];
    }
    const PREFIXO = { '□': ['m:box', ''], '▭': ['m:borderBox', ''], '¯': ['m:bar', pr('m:barPr', v('m:pos', 'top'))], '▁': ['m:bar', pr('m:barPr', v('m:pos', 'bot'))], '⏞': ['m:groupChr', pr('m:groupChrPr', v('m:chr', '⏞'), v('m:pos', 'top'), v('m:vertJc', 'bot'))], '⏟': ['m:groupChr', pr('m:groupChrPr', v('m:chr', '⏟'), v('m:pos', 'bot'), v('m:vertJc', 'top'))] };
    if (PREFIXO[c] && i + 1 < cs.length && cs[i + 1] !== ' ') { i++; const [tag, p] = PREFIXO[c]; return [S(tag, p, L('m:e', tirar(operando(true))))]; }
    /* nome de função (sin, cos, log...) seguido do que ela pega */
    if (/[a-z]/.test(c) && !soLetras) {
      let j = i, w = '';
      while (j < cs.length && /[a-z]/.test(cs[j])) w += cs[j++];
      const nome = FUNCOES.filter((f) => w.startsWith(f)).sort((a, b) => b.length - a.length)[0];
      if (nome && (w === nome || cs[i + nome.length] === '⁡') && (cs[i + nome.length] === '⁡' || cs[i + nome.length] === ' ' || cs[i + nome.length] === '(' || i + nome.length >= cs.length || /[_^┬]/.test(cs[i + nome.length]))) {
        i += nome.length;
        let fName = [...nome].map((x) => C(x, RP(r)));
        if (cs[i] === '_' || cs[i] === '┬') { i++; const l = tirar(argumento()); fName = [S('m:limLow', '', L('m:e', fName), L('m:lim', l))]; if (nome === 'log') fName = [S('m:sSub', '', L('m:e', [...nome].map((x) => C(x, RP(r)))), L('m:sub', l))]; }
        if (cs[i] === '⁡') i++;
        while (cs[i] === ' ') i++;
        const u = fim() || paradaFim() ? [] : operando(true), e = u.length === 1 && u[0].tag === 'm:box' && u[0].agrupa ? u[0].a[0].row : u;
        return [S('m:func', '', L('m:fName', fName), L('m:e', e))];
      }
    }
    /* letras e algarismos seguidos são um operando só (ab/c = ab sobre c; no índice: x^2y = x² y) */
    if (/[\p{L}\p{Nd}.]/u.test(c) && c !== '.') {
      const run = [];
      const mesmo = soLetras ? (x) => (/\p{Nd}/u.test(c) ? /[\p{Nd}.]/u.test(x) : /\p{L}/u.test(x)) : (x) => /[\p{L}\p{Nd}.]/u.test(x);
      while (i < cs.length && mesmo(cs[i]) && !(soLetras && /\p{L}/u.test(c) && run.length)) run.push(C(cs[i++]));
      return run;
    }
    i++;
    return [C(c === '-' ? '−' : c)];
  }
  const paradaFim = () => FECHA.has(cs[i]) || cs[i] === '&' || cs[i] === '@' || cs[i] === '│' || cs[i] === '〗';
  /* o argumento de um índice ou de um limite: o primário e os acentos, sem índice (x_i^2 = x com i embaixo e 2 em cima) */
  function argumento() { while (cs[i] === ' ') i++; if (fim()) return []; let u = primario(true); while (!fim() && COMBINA.test(cs[i])) u = [S('m:acc', pr('m:accPr', v('m:chr', cs[i++])), L('m:e', tirar(u)))]; return u; }
  /* um operando: o primário, os acentos que vêm depois, os índices e os limites (┬ ┴) */
  function operando(paraArg, soLetras = false) {
    while (cs[i] === ' ') i++;
    if (fim()) return [];
    /* índice à esquerda: _a^b X */
    if ((cs[i] === '_' || cs[i] === '^') && !paraArg) {
      let sub = [], sup = [];
      while (cs[i] === '_' || cs[i] === '^') { const t = cs[i++]; const a = tirar(argumento()); if (t === '_') sub = a; else sup = a; }
      const base = tirar(operando(true));
      return [S('m:sPre', '', L('m:sub', sub), L('m:sup', sup), L('m:e', base))];
    }
    let u = primario(soLetras && paraArg);
    for (;;) {
      if (!fim() && COMBINA.test(cs[i])) { u = [S('m:acc', pr('m:accPr', v('m:chr', cs[i++])), L('m:e', tirar(u)))]; continue; }
      if (cs[i] === '\\') { const j = i, a = palavra(); if (a && COMBINA.test(a)) { u = [S('m:acc', pr('m:accPr', v('m:chr', a)), L('m:e', tirar(u)))]; continue; } i = j; }
      break;
    }
    let sub = null, sup = null;
    while (!fim() && (cs[i] === '_' || cs[i] === '^')) { const t = cs[i++]; const a = tirar(argumento()); if (t === '_') sub = a; else sup = a; }
    if (sub || sup) {
      /* em letras seguidas o índice fica só na última (mc^2 = m c²); nos algarismos, no número todo (10^3) */
      let antes = [];
      if (u.length > 1 && u.every((x) => x.k === 'c')) { let k = u.length - 1; if (/\p{Nd}/u.test(u[k].c)) while (k > 0 && /[\p{Nd}.]/u.test(u[k - 1].c)) k--; antes = u.slice(0, k); u = u.slice(k); }
      const base = tirar(u);
      u = [...antes, sub && sup ? S('m:sSubSup', '', L('m:e', base), L('m:sub', sub), L('m:sup', sup)) : sub ? S('m:sSub', '', L('m:e', base), L('m:sub', sub)) : S('m:sSup', '', L('m:e', base), L('m:sup', sup))];
    }
    while (!fim() && (cs[i] === '┬' || cs[i] === '┴')) { const t = cs[i++]; const l = tirar(argumento()); u = [S(t === '┬' ? 'm:limLow' : 'm:limUpp', '', L('m:e', tirar(u)), L('m:lim', l))]; }
    return u;
  }
  return linha([]);
}

/* ================= texto para árvore: LaTeX ================= */
function montarLatex(texto, r) {
  const t = texto;
  let i = 0;
  const C = (c, rr = r) => ({ k: 'c', c, r: rr });
  const fim = () => i >= t.length;
  const espacos = () => { while (!fim() && /\s/.test(t[i])) i++; };
  function comando() { let j = i + 1, w = ''; while (j < t.length && /[a-zA-Z]/.test(t[j])) w += t[j++]; if (!w && j < t.length) w = t[j++]; i = j; return w; }
  function grupo() { espacos(); if (t[i] === '{') { i++; const row = linha('}'); i++; return row; } return atomo(); }
  function opcional() { espacos(); if (t[i] !== '[') return null; i++; const row = linha(']'); i++; return row; }
  function delim() { espacos(); if (t[i] === '\\') { const w = comando(); return { langle: '⟨', rangle: '⟩', '{': '{', '}': '}', '|': '‖', lfloor: '⌊', rfloor: '⌋', lceil: '⌈', rceil: '⌉', vert: '|', Vert: '‖' }[w] || ''; } const c = t[i++]; return c === '.' ? '' : c; }
  const AC = { hat: '̂', widehat: '̂', tilde: '̃', widetilde: '̃', bar: '̅', dot: '̇', ddot: '̈', check: '̌', acute: '́', grave: '̀', breve: '̆', vec: '⃗' };
  const NARYS = { sum: '∑', prod: '∏', coprod: '∐', int: '∫', iint: '∬', iiint: '∭', oint: '∮', bigcup: '⋃', bigcap: '⋂', bigvee: '⋁', bigwedge: '⋀' };
  function ambiente(nome) {
    const filas = [[[]]];
    for (;;) {
      espacos();
      if (fim()) break;
      if (t.startsWith('\\end', i)) { i += 4; grupo(); break; }
      if (t[i] === '&') { i++; filas[filas.length - 1].push([]); continue; }
      if (t.startsWith('\\\\', i)) { i += 2; filas.push([[]]); continue; }
      const f = filas[filas.length - 1]; f[f.length - 1].push(...unidade());
    }
    if (nome === 'cases' || nome === 'array' || nome === 'aligned') { const eq = S('m:eqArr', '', ...filas.map((f) => L('m:e', f.flat()))); return nome === 'cases' ? [S('m:d', pr('m:dPr', v('m:begChr', '{'), v('m:endChr', '')), L('m:e', [eq]))] : [eq]; }
    const col = Math.max(...filas.map((f) => f.length));
    const m = S('m:m', `<m:mPr><m:mcs><m:mc><m:mcPr>${v('m:count', col)}${v('m:mcJc', 'center')}</m:mcPr></m:mc></m:mcs></m:mPr>`, ...filas.flatMap((f) => Array.from({ length: col }, (_, k) => L('m:e', f[k] || []))));
    m.filas = filas.map(() => col);
    const par = { pmatrix: ['(', ')'], bmatrix: ['[', ']'], vmatrix: ['|', '|'], Vmatrix: ['‖', '‖'], Bmatrix: ['{', '}'] }[nome];
    return par ? [S('m:d', pr('m:dPr', par[0] !== '(' && v('m:begChr', par[0]), par[1] !== ')' && v('m:endChr', par[1])), L('m:e', [m]))] : [m];
  }
  function atomo() {
    espacos();
    if (fim()) return [];
    const c = t[i];
    if (c === '{') return grupo();
    if (c !== '\\') { i++; return [C(c === '-' ? '−' : c)]; }
    const w = comando();
    if (w === 'frac' || w === 'dfrac' || w === 'tfrac') { const n = grupo(), d = grupo(); return [S('m:f', '', L('m:num', n), L('m:den', d))]; }
    if (w === 'binom') { const n = grupo(), k = grupo(); return [S('m:d', '', L('m:e', [S('m:f', pr('m:fPr', v('m:type', 'noBar')), L('m:num', n), L('m:den', k))]))]; }
    if (w === 'genfrac') { grupo(); grupo(); grupo(); grupo(); const n = grupo(), d = grupo(); return [S('m:f', pr('m:fPr', v('m:type', 'noBar')), L('m:num', n), L('m:den', d))]; }
    if (w === 'sqrt') { const g = opcional(), e = grupo(); return [g ? S('m:rad', '', L('m:deg', g), L('m:e', e)) : S('m:rad', pr('m:radPr', v('m:degHide', '1')), L('m:deg'), L('m:e', e))]; }
    if (NARYS[w]) {
      let sub = null, sup = null;
      for (;;) { espacos(); if (t[i] === '_') { i++; sub = grupo(); } else if (t[i] === '^') { i++; sup = grupo(); } else if (t.startsWith('\\limits', i)) i += 7; else if (t.startsWith('\\nolimits', i)) i += 9; else break; }
      espacos();
      const e = fim() || t[i] === '}' || t[i] === '&' || t.startsWith('\\\\', i) || t.startsWith('\\right', i) || t.startsWith('\\end', i) ? [] : unidade();
      const ch = NARYS[w];
      return [S('m:nary', pr('m:naryPr', ch !== '∫' && v('m:chr', ch), v('m:limLoc', /[∫∬∭∮]/.test(ch) ? 'subSup' : 'undOvr'), !sub && v('m:subHide', '1'), !sup && v('m:supHide', '1')), L('m:sub', sub || []), L('m:sup', sup || []), L('m:e', e))];
    }
    if (w === 'left') { const b = delim(); const args = [linha('\\right', '\\middle')]; while (t.startsWith('\\middle', i)) { i += 7; delim(); args.push(linha('\\right', '\\middle')); } if (t.startsWith('\\right', i)) i += 6; const f = delim(); return [S('m:d', pr('m:dPr', b !== '(' && v('m:begChr', b), f !== ')' && v('m:endChr', f)), ...args.map((a) => L('m:e', a)))]; }
    if (FUNCOES.includes(w) || w === 'operatorname') {
      let nome = w === 'operatorname' ? grupo().map((x) => C(x.c, RP(r))) : [...w].map((x) => C(x, RP(r)));
      espacos();
      if (t[i] === '_' && (w === 'lim' || w === 'max' || w === 'min' || w === 'sup' || w === 'inf')) { i++; nome = [S('m:limLow', '', L('m:e', nome), L('m:lim', grupo()))]; } else if (t[i] === '_') { i++; nome = [S('m:sSub', '', L('m:e', nome), L('m:sub', grupo()))]; }
      espacos();
      const e = fim() || t[i] === '}' || t[i] === '&' || t.startsWith('\\\\', i) || t.startsWith('\\right', i) ? [] : unidade();
      return [S('m:func', '', L('m:fName', nome), L('m:e', e))];
    }
    if (AC[w]) return [S('m:acc', pr('m:accPr', v('m:chr', AC[w])), L('m:e', grupo()))];
    if (w === 'overline' || w === 'underline') return [S('m:bar', pr('m:barPr', v('m:pos', w === 'overline' ? 'top' : 'bot')), L('m:e', grupo()))];
    if (w === 'overbrace' || w === 'underbrace') { const cima = w === 'overbrace'; return [S('m:groupChr', pr('m:groupChrPr', v('m:chr', cima ? '⏞' : '⏟'), v('m:pos', cima ? 'top' : 'bot'), v('m:vertJc', cima ? 'bot' : 'top')), L('m:e', grupo()))]; }
    if (w === 'underset' || w === 'overset') { const l = grupo(), e = grupo(); return [S(w === 'underset' ? 'm:limLow' : 'm:limUpp', '', L('m:e', e), L('m:lim', l))]; }
    if (w === 'boxed') return [S('m:borderBox', '', L('m:e', grupo()))];
    if (w === 'text' || w === 'mathrm' || w === 'textrm' || w === 'mbox') { espacos(); let s = ''; if (t[i] === '{') { i++; let n = 1; while (!fim()) { if (t[i] === '{') n++; if (t[i] === '}' && !--n) break; s += t[i++]; } i++; } return [...s].map((x) => C(x, w === 'text' || w === 'mbox' || w === 'textrm' ? '<m:rPr><m:nor/></m:rPr>' + r : RP(r))); }
    if (w === 'mathbf' || w === 'boldsymbol') return grupo().map((x) => (x.k === 'c' ? C(x.c, '<m:rPr><m:sty m:val="b"/></m:rPr>' + r) : x));
    if (w === 'begin') { const nome = grupo().map((x) => x.c).join(''); if (nome === 'array') grupo(); return ambiente(nome); }
    if (w === '{' || w === '}' || w === '|' || w === '%' || w === '#' || w === '&' || w === '_') return [C(w === '|' ? '‖' : w)];
    if (w === 'limits' || w === 'nolimits' || w === 'displaystyle' || w === 'textstyle') return [];
    const s = PALAVRAS[w];
    if (s !== undefined && !COMBINA.test(s)) return s.trim() ? [...s].map((x) => C(x)) : [];
    return [...('\\' + w)].map((x) => C(x));
  }
  /* uma unidade: o átomo com os índices que vêm depois */
  function unidade() {
    let u = atomo();
    let sub = null, sup = null;
    for (;;) { espacos(); if (t[i] === '_' ) { i++; sub = grupo(); } else if (t[i] === '^') { i++; sup = grupo(); } else if (t[i] === '\'') { i++; sup = [...(sup || []), C('′')]; } else break; }
    if (sub || sup) { const base = u; u = [sub && sup ? S('m:sSubSup', '', L('m:e', base), L('m:sub', sub), L('m:sup', sup)) : sub ? S('m:sSub', '', L('m:e', base), L('m:sub', sub)) : S('m:sSup', '', L('m:e', base), L('m:sup', sup))]; }
    return u;
  }
  function linha(...paradas) {
    const row = [];
    for (;;) {
      espacos();
      if (fim() || paradas.some((p) => t.startsWith(p, i)) || (paradas.includes('}') && t[i] === '}') || t.startsWith('\\end', i) || (t[i] === '&' && !paradas.length) ) break;
      if (t[i] === '&' || t.startsWith('\\\\', i)) break;
      row.push(...unidade());
    }
    return row;
  }
  return linha();
}

/** o texto linear vira itens da árvore (r = o formato dos caracteres novos) */
export function montar(texto, formato = 'unicode', r = R_PADRAO) {
  return formato === 'latex' ? montarLatex(texto, r) : montarUnicode(texto, r);
}
/** o texto que o espaço manda montar tem algo para montar? (estrutura, \palavra, aspas) */
export const temMontagem = (texto, formato) => (formato === 'latex' ? /[\\^_{}]/.test(texto) : /[\\/⁄∕¦^_√∛∜▒■█┬┴"〖]|[̀-ͯ⃐-⃿]|[∑∏∐∫∬∭∮∯∰⋃⋂⋁⋀]/.test(texto) || /(?:^|[^a-z])(?:sin|cos|tan|log|ln|lim|max|min|exp|det)$/.test(texto));
