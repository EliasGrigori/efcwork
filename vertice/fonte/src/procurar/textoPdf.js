/* Vértice Docs · Procurar dentro dos arquivos (v0.6.285): o texto de um PDF, página por página, sem biblioteca.
   Lê os objetos (também os guardados dentro de outros), as fontes (o "de para" de cada letra) e os comandos de texto de cada página.
   Não lê: PDF com senha, e folha escaneada (é só uma foto). Um PDF estranho devolve o que der, nunca trava. */

const AGORA = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
function latin(b, de = 0, ate = b.length) { let s = ''; for (let i = de; i < ate; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, Math.min(ate, i + 0x8000))); return s; }
const BRANCO = /[\0\t\n\f\r ]/, FIM = /[\0\t\n\f\r ()<>[\]{}/%]/;

/* ---------- valores do PDF: número, { r: objeto }, { n: nome }, { s: texto cru }, [lista], { d: dicionário }, { op: comando } ---------- */
export function leitor(s, i0 = 0) {
  let i = i0;
  const pula = () => { for (;;) { while (i < s.length && BRANCO.test(s[i])) i++; if (s[i] === '%') { while (i < s.length && s[i] !== '\n' && s[i] !== '\r') i++; continue; } return; } };
  const texto = () => { let o = '', n = 1; i++; while (i < s.length) { const c = s[i++]; if (c === '\\') { const e = s[i++]; if (e >= '0' && e <= '7') { let k = e; while (k.length < 3 && s[i] >= '0' && s[i] <= '7') k += s[i++]; o += String.fromCharCode(parseInt(k, 8) & 255); } else if (e === '\r') { if (s[i] === '\n') i++; } else if (e !== '\n') o += { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' }[e] ?? e; } else if (c === '(') { n++; o += c; } else if (c === ')') { if (!--n) break; o += c; } else o += c; } return { s: o }; };
  const hexa = () => { const f = s.indexOf('>', i); let h = s.slice(i + 1, f < 0 ? s.length : f).replace(/[^0-9a-fA-F]/g, ''); i = f < 0 ? s.length : f + 1; if (h.length % 2) h += '0'; let o = ''; for (let k = 0; k < h.length; k += 2) o += String.fromCharCode(parseInt(h.substr(k, 2), 16)); return { s: o }; };
  const nome = () => { let k = ++i; while (k < s.length && !FIM.test(s[k])) k++; const n = s.slice(i, k).replace(/#([0-9a-fA-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))); i = k; return { n }; };
  const um = (fundo = 0) => {
    pula(); if (i >= s.length || fundo > 60) return undefined; const c = s[i];
    if (c === '(') return texto(); if (c === '/') return nome();
    if (c === '<') { if (s[i + 1] !== '<') return hexa(); i += 2; const d = {}; for (;;) { pula(); if (i >= s.length) break; if (s[i] === '>') { i += 2; break; } const k = um(fundo + 1); if (!k || k.n === undefined) { if (k === undefined) break; continue; } const v = um(fundo + 1); if (v === undefined) break; d[k.n] = v; } return { d }; }
    if (c === '[') { i++; const l = []; for (;;) { pula(); if (i >= s.length) break; if (s[i] === ']') { i++; break; } const v = um(fundo + 1); if (v === undefined) break; l.push(v); } return l; }
    if (c === ')' || c === '>' || c === ']' || c === '{' || c === '}') { i++; return { op: c }; }
    let k = i; while (k < s.length && !FIM.test(s[k])) k++; const t = s.slice(i, k); i = k;
    if (/^[+-]?(\d+\.?\d*|\.\d+)/.test(t)) { if (/^\d+$/.test(t)) { const m = /^[\0\t\n\f\r ]+(\d+)[\0\t\n\f\r ]+R(?![A-Za-z0-9])/.exec(s.slice(i, i + 24)); if (m) { i += m[0].length; return { r: +t }; } } return parseFloat(t) || 0; }
    return t === 'true' ? true : t === 'false' ? false : t === 'null' ? null : { op: t };
  };
  return { um, get i() { return i; }, set i(v) { i = v; }, pula };
}

async function inflar(b) {
  const tenta = async (x, tipo) => { const ds = new DecompressionStream(tipo), w = ds.writable.getWriter(); w.write(x).catch(() => {}); w.close().catch(() => {}); const r = ds.readable.getReader(), l = []; let n = 0; try { for (;;) { const { value, done } = await r.read(); if (done) break; l.push(value); n += value.length; if (n > 60e6) break; } } catch { if (!n) return null; } const o = new Uint8Array(n); let k = 0; for (const p of l) { o.set(p, k); k += p.length; } return o; };
  let fim = b.length; while (fim > 2 && (b[fim - 1] === 10 || b[fim - 1] === 13)) fim--; const r = await tenta(b.subarray(0, fim), 'deflate'); if (r && r.length) return r; const c = await tenta(b, 'deflate'); if (c && c.length) return c; return (await tenta(b.subarray(2), 'deflate-raw')) || new Uint8Array(0);
}
function a85(b) { const o = []; let q = [], i = 0; for (; i < b.length; i++) { const c = b[i]; if (c === 126) break; if (c === 122 && !q.length) { o.push(0, 0, 0, 0); continue; } if (c < 33 || c > 117) continue; q.push(c - 33); if (q.length === 5) { const n = q.reduce((a, x) => a * 85 + x, 0); o.push((n / 16777216) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255); q = []; } } if (q.length > 1) { const k = q.length; while (q.length < 5) q.push(84); const n = q.reduce((a, x) => a * 85 + x, 0); o.push(...[(n / 16777216) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].slice(0, k - 1)); } return Uint8Array.from(o); }
function lzw(b) { const o = []; let t = [], larg = 9, acc = 0, bits = 0, ant = null; const zera = () => { t = Array.from({ length: 258 }, (_, i) => (i < 256 ? [i] : [])); larg = 9; ant = null; }; zera(); for (const x of b) { acc = (acc << 8) | x; bits += 8; while (bits >= larg) { bits -= larg; const c = (acc >> bits) & ((1 << larg) - 1); acc &= (1 << bits) - 1; if (c === 256) { zera(); continue; } if (c === 257) return Uint8Array.from(o); const e = t[c] || (ant ? [...ant, ant[0]] : []); if (!e.length) return Uint8Array.from(o); for (const v of e) o.push(v); if (ant) t.push([...ant, e[0]]); ant = e; larg = t.length >= 4095 ? 12 : t.length >= 2047 ? 12 : t.length >= 1023 ? 11 : t.length >= 511 ? 10 : 9; if (o.length > 60e6) return Uint8Array.from(o); } } return Uint8Array.from(o); }

/* ---------- letras das fontes sem o "de para" ---------- */
const WIN = '\u20ac\u0081\u201a\u0192\u201e\u2026\u2020\u2021\u02c6\u2030\u0160\u2039\u0152\u008d\u017d\u008f\u0090\u2018\u2019\u201c\u201d\u2022\u2013\u2014\u02dc\u2122\u0161\u203a\u0153\u009d\u017e\u0178';
const MAC = 'ÄÅÇÉÑÖÜáàâäãåçéèêëíìîïñóòôöõúùûü†°¢£§•¶ß®©™´¨≠ÆØ∞±≤≥¥µ∂∑∏π∫ªºΩæø¿¡¬√ƒ≈∆«»…\u00a0ÀÃÕŒœ–—“”‘’÷◊ÿŸ⁄€‹›ﬁﬂ‡·‚„‰ÂÊÁËÈÍÎÏÌÓÔ\uf8ffÒÚÛÙıˆ˜¯˘˙˚¸˝˛ˇ';
const winCar = (c) => (c >= 0x80 && c < 0xa0 ? WIN[c - 0x80] : String.fromCharCode(c)), macCar = (c) => (c >= 0x80 ? MAC[c - 0x80] : String.fromCharCode(c));
const ACENTO = { acute: '\u0301', grave: '\u0300', circumflex: '\u0302', tilde: '\u0303', dieresis: '\u0308', cedilla: '\u0327', ring: '\u030a', caron: '\u030c', macron: '\u0304', breve: '\u0306', ogonek: '\u0328', dotaccent: '\u0307', hungarumlaut: '\u030b' };
const NOMES = { space: ' ', exclam: '!', quotedbl: '"', numbersign: '#', dollar: '$', percent: '%', ampersand: '&', quotesingle: "'", parenleft: '(', parenright: ')', asterisk: '*', plus: '+', comma: ',', hyphen: '-', minus: '\u2212', period: '.', slash: '/', zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', colon: ':', semicolon: ';', less: '<', equal: '=', greater: '>', question: '?', at: '@', bracketleft: '[', backslash: '\\', bracketright: ']', asciicircum: '^', underscore: '_', quoteleft: '\u2018', quoteright: '\u2019', braceleft: '{', bar: '|', braceright: '}', asciitilde: '~', degree: '°', ordfeminine: 'ª', ordmasculine: 'º', germandbls: 'ß', ae: 'æ', AE: 'Æ', oe: 'œ', OE: 'Œ', oslash: 'ø', Oslash: 'Ø', dotlessi: 'ı', endash: '–', emdash: '—', bullet: '•', ellipsis: '…', quotedblleft: '“', quotedblright: '”', quotesinglbase: '‚', quotedblbase: '„', guillemotleft: '«', guillemotright: '»', section: '§', paragraph: '¶', copyright: '©', registered: '®', trademark: '™', plusminus: '±', multiply: '×', divide: '÷', mu: 'µ', onesuperior: '¹', twosuperior: '²', threesuperior: '³', onehalf: '½', onequarter: '¼', threequarters: '¾', periodcentered: '·', nbspace: ' ', lessequal: '≤', greaterequal: '≥', notequal: '≠', Euro: '€', sterling: '£', yen: '¥', cent: '¢', fi: 'fi', fl: 'fl', ff: 'ff', ffi: 'ffi', ffl: 'ffl', Omega: 'Ω', Delta: 'Δ', pi: 'π', perthousand: '‰', exclamdown: '¡', questiondown: '¿' };
export function carDoNome(n) { const x = NOMES[n]; if (x) return x; if (/^[A-Za-z]$/.test(n)) return n; const m = /^([A-Za-z])(acute|grave|circumflex|tilde|dieresis|cedilla|ring|caron|macron|breve|ogonek|dotaccent|hungarumlaut)$/.exec(n); if (m) return (m[1] + ACENTO[m[2]]).normalize('NFC'); const u = /^(?:uni([0-9A-F]{4})|u([0-9A-F]{4,6}))$/.exec(n); return u ? String.fromCodePoint(parseInt(u[1] || u[2], 16)) : n.includes('.') ? carDoNome(n.split('.')[0]) : ''; }

const u16 = (s) => { let o = ''; for (let i = 0; i + 1 < s.length; i += 2) o += String.fromCharCode((s.charCodeAt(i) << 8) | s.charCodeAt(i + 1)); return o; };
const num = (s) => { let n = 0; for (let i = 0; i < s.length; i++) n = n * 256 + s.charCodeAt(i); return n; };
/** o "de para" (ToUnicode): { m: Map(código → texto), larg: bytes de cada código } */
export function lerDePara(s) {
  const m = new Map(), l = leitor(s); let larg = 0, pilha = [];
  for (let t = 0; t < 400000; t++) {
    const x = l.um(); if (x === undefined) break; if (!x || x.op === undefined) { pilha.push(x); if (pilha.length > 1200) pilha = pilha.slice(-900); continue; }
    if (/^begin(codespacerange|bfchar|bfrange)$/.test(x.op)) { pilha = []; continue; }
    if (x.op === 'endcodespacerange') { for (const p of pilha) if (p && p.s !== undefined) larg = Math.max(larg, p.s.length); pilha = []; } else if (x.op === 'endbfchar') { for (let i = 0; i + 1 < pilha.length; i += 2) if (pilha[i] && pilha[i].s !== undefined && pilha[i + 1] && pilha[i + 1].s !== undefined) m.set(num(pilha[i].s), u16(pilha[i + 1].s)); pilha = []; } else if (x.op === 'endbfrange') {
      for (let i = 0; i + 2 < pilha.length; i += 3) { const [a, b, c] = [pilha[i], pilha[i + 1], pilha[i + 2]]; if (!a || !b || a.s === undefined || b.s === undefined || !c) continue; const de = num(a.s), ate = Math.min(num(b.s), de + 65535); if (Array.isArray(c)) c.forEach((y, k) => { if (y && y.s !== undefined && de + k <= ate) m.set(de + k, u16(y.s)); }); else if (c.s !== undefined) { const t0 = u16(c.s), ult = t0.charCodeAt(t0.length - 1); for (let k = de; k <= ate; k++) m.set(k, t0.slice(0, -1) + String.fromCharCode(ult + k - de)); } } pilha = [];
    } else pilha = [];
  }
  return { m, larg };
}

/** abre o PDF: { paginas: n, pagina(i) → texto } ; null se tem senha ou não é PDF */
export async function abrirPdf(bytes) {
  const s = latin(bytes); if (!/%PDF-/.test(s.slice(0, 2048))) return null;
  const obj = new Map(), rx = /(\d+)[\0\t\n\f\r ]+(\d+)[\0\t\n\f\r ]+obj\b/g; let m, senha = false, raiz = null; const comStm = [];
  while ((m = rx.exec(s))) {
    const l = leitor(s, rx.lastIndex), v = l.um(), o = { v }; l.pula();
    if (v && v.d && s.startsWith('stream', l.i)) { let i = l.i + 6; if (s[i] === '\r') i++; if (s[i] === '\n') i++; o.de = i; const L = v.d.Length; let ate = typeof L === 'number' && L >= 0 && /^[\0\t\n\f\r ]*endstream/.test(s.slice(i + L, i + L + 14)) ? i + L : s.indexOf('endstream', i); if (ate < 0) ate = s.length; o.ate = ate; rx.lastIndex = ate; if (v.d.Type && v.d.Type.n === 'ObjStm') comStm.push(o); if (v.d.Type && v.d.Type.n === 'XRef') { if (v.d.Encrypt) senha = true; if (v.d.Root) raiz = v.d.Root; } } else rx.lastIndex = Math.max(rx.lastIndex, l.i);
    obj.set(+m[1], o);
  }
  for (const t of s.matchAll(/\btrailer\b/g)) { const v = leitor(s, t.index + 7).um(); if (v && v.d) { if (v.d.Encrypt) senha = true; if (v.d.Root) raiz = v.d.Root; } }
  if (senha) return null;
  const pega = (v, n = 0) => { while (v && v.r !== undefined && n++ < 20) { const o = obj.get(v.r); v = o ? o.v : null; } return v; }, objDe = (v) => (v && v.r !== undefined ? obj.get(v.r) : null), dic = (v) => { const x = pega(v); return x && x.d ? x.d : {}; };
  const dados = async (o) => {
    if (!o || o.de === undefined) return new Uint8Array(0); let b = bytes.subarray(o.de, o.ate); let f = pega(o.v.d.Filter); f = f ? (Array.isArray(f) ? f.map((x) => pega(x)) : [f]) : []; let pr = pega(o.v.d.DecodeParms); pr = Array.isArray(pr) ? pr : [pr];
    for (const [i, x] of f.entries()) { const n = x && x.n; if (n === 'FlateDecode' || n === 'Fl') b = await inflar(b); else if (n === 'ASCII85Decode' || n === 'A85') b = a85(b); else if (n === 'ASCIIHexDecode' || n === 'AHx') b = Uint8Array.from((latin(b).split('>')[0].replace(/[^0-9a-fA-F]/g, '').match(/../g) || []).map((h) => parseInt(h, 16))); else if (n === 'LZWDecode' || n === 'LZW') b = lzw(b); else if (n !== 'Crypt') return new Uint8Array(0);
      const P = dic(pr[i]), pd = P.Predictor || 1; if (pd >= 10) { const larg = Math.ceil(((P.Columns || 1) * (P.Colors || 1) * (P.BitsPerComponent || 8)) / 8), n2 = Math.floor(b.length / (larg + 1)), s2 = new Uint8Array(n2 * larg), bpp = Math.max(1, ((P.Colors || 1) * (P.BitsPerComponent || 8)) >> 3); for (let r = 0; r < n2; r++) { const t = b[r * (larg + 1)]; for (let c = 0; c < larg; c++) { const a = c >= bpp ? s2[r * larg + c - bpp] : 0, u = r ? s2[(r - 1) * larg + c] : 0, q = r && c >= bpp ? s2[(r - 1) * larg + c - bpp] : 0, p = a + u - q, pa = Math.abs(p - a), pb = Math.abs(p - u), pc = Math.abs(p - q); s2[r * larg + c] = b[r * (larg + 1) + 1 + c] + (t === 1 ? a : t === 2 ? u : t === 3 ? (a + u) >> 1 : t === 4 ? (pa <= pb && pa <= pc ? a : pb <= pc ? u : q) : 0); } } b = s2; } }
    return b;
  };
  for (const o of comStm) { try { const b = latin(await dados(o)), n = pega(o.v.d.N) || 0, pr = pega(o.v.d.First) || 0, l = leitor(b), ix = []; for (let i = 0; i < n; i++) ix.push([l.um(), l.um()]); for (const [k, off] of ix) if (typeof k === 'number' && typeof off === 'number' && !(obj.has(k) && obj.get(k).de !== undefined && !obj.get(k).solto)) { const ja = obj.get(k); if (ja && !ja.solto) continue; obj.set(k, { v: leitor(b, pr + off).um(), solto: true }); } } catch { /* este pedaço fica de fora */ } }
  /* as páginas, na ordem */
  const pgs = [], vistos = new Set(), desce = (ref, herda, fundo) => { const k = ref && ref.r; if (k !== undefined) { if (vistos.has(k)) return; vistos.add(k); } const d = dic(ref), res = d.Resources !== undefined ? d.Resources : herda; if (fundo > 40) return; const kids = pega(d.Kids); if (Array.isArray(kids)) { for (const x of kids) desce(x, res, fundo + 1); } else if (d.Contents !== undefined || (d.Type && d.Type.n === 'Page')) pgs.push({ d, res }); };
  if (!raiz) for (const [k, o] of obj) if (o.v && o.v.d && o.v.d.Type && o.v.d.Type.n === 'Catalog') raiz = { r: k };
  if (raiz) desce(dic(raiz).Pages, undefined, 0); if (!pgs.length) for (const o of obj.values()) if (o.v && o.v.d && o.v.d.Type && o.v.d.Type.n === 'Page') pgs.push({ d: o.v.d, res: o.v.d.Resources });

  const fontes = new Map();
  const fonte = async (ref) => {
    const ch = ref && ref.r !== undefined ? ref.r : ref; if (fontes.has(ch)) return fontes.get(ch);
    const d = dic(ref), comp = d.Subtype && d.Subtype.n === 'Type0', f = { comp, m: null, larg: comp ? 2 : 1, w: new Map(), dw: comp ? 1000 : 500, car: null };
    const tu = objDe(d.ToUnicode); if (tu) { try { const t = lerDePara(latin(await dados(tu))); if (t.m.size) { f.m = t.m; if (comp && t.larg) f.larg = t.larg; } } catch { /* sem o de para */ } }
    if (comp) { const df = dic((pega(d.DescendantFonts) || [])[0]); if (typeof pega(df.DW) === 'number') f.dw = pega(df.DW); const W = pega(df.W); if (Array.isArray(W)) for (let i = 0; i < W.length;) { const a = pega(W[i]), b = pega(W[i + 1]); if (Array.isArray(b)) { b.forEach((x, k) => f.w.set(a + k, pega(x))); i += 2; } else { const c = pega(W[i + 2]); for (let k = a; k <= b && k < a + 70000; k++) f.w.set(k, c); i += 3; } } } else {
      const W = pega(d.Widths), fc = pega(d.FirstChar) || 0; if (Array.isArray(W)) W.forEach((x, k) => f.w.set(fc + k, pega(x))); f.k = d.Subtype && d.Subtype.n === 'Type3' ? ((pega(d.FontMatrix) || [])[0] || 0.001) * 1000 : 1;
      const e = pega(d.Encoding), base = e && e.n ? e.n : e && e.d && pega(e.d.BaseEncoding) ? pega(e.d.BaseEncoding).n : '', dif = new Map(), D = e && e.d ? pega(e.d.Differences) : null; if (Array.isArray(D)) { let c = 0; for (const x of D) { const y = pega(x); if (typeof y === 'number') c = y; else if (y && y.n !== undefined) dif.set(c++, carDoNome(y.n)); } }
      f.car = (c) => dif.get(c) ?? (base === 'MacRomanEncoding' ? macCar(c) : winCar(c));
    }
    fontes.set(ch, f); return f;
  };

  const paginaDe = async (pg) => {
    const linhas = []; let lin = '', uy = null, ux = 0, pr = 0; const t0 = AGORA();
    const quebra = () => { if (lin.trim()) linhas.push(lin.replace(/\s+/g, ' ').trim()); lin = ''; };
    const roda = async (txt, res, ctm0, fundo) => {
      const R = dic(res), F = dic(R.Font), X = dic(R.XObject), l = leitor(txt), pilha = []; let ctm = ctm0, gs = [], f = null, tam = 1, tc = 0, tw = 0, tz = 1, tl = 0, tm = [1, 0, 0, 1, 0, 0], tlm = tm; const mul = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]], n = (v) => (typeof v === 'number' ? v : 0);
      const mostra = (st) => {
        if (!f || !st) return; const M = mul(tm, ctm), x = M[4], y = M[5], esc = Math.hypot(M[0], M[1]) || 1, alt = Math.abs(tam) * esc || 1, ux1 = M[0] / esc, uy1 = M[1] / esc, px = x * ux1 + y * uy1, py = -x * uy1 + y * ux1;
        if (uy !== null && Math.abs(py - uy) > alt * 0.45) quebra(); else if (uy !== null && lin && (px - ux > alt * 0.16 || px < ux - alt * 1.5) && !/\s$/.test(lin)) lin += ' ';
        let adv = 0; for (let i = 0; i + f.larg <= st.length; i += f.larg) { const c = f.larg === 1 ? st.charCodeAt(i) : num(st.substr(i, f.larg)); let t = f.m ? f.m.get(c) : undefined; if (t === undefined) t = f.car ? f.car(c) : ''; if (t && t !== '\0') lin += t; adv += (n(f.w.get(c) ?? f.dw) * (f.k || 1) / 1000) * tam + tc + (c === 32 && f.larg === 1 ? tw : 0); }
        adv *= tz; tm = mul([1, 0, 0, 1, adv, 0], tm); const E = mul(tm, ctm); ux = E[4] * ux1 + E[5] * uy1; uy = py; pr++;
      };
      for (let t = 0; t < 3e6; t++) {
        const v = l.um(); if (v === undefined) break; if (!v || v.op === undefined) { pilha.push(v); if (pilha.length > 400) pilha.shift(); continue; }
        const a = pilha.splice(0), q = (i) => n(a[a.length - i]);
        switch (v.op) {
          case 'q': gs.push([ctm, f, tam, tc, tw, tz, tl]); break; case 'Q': if (gs.length) [ctm, f, tam, tc, tw, tz, tl] = gs.pop(); break;
          case 'cm': ctm = mul([q(6), q(5), q(4), q(3), q(2), q(1)], ctm); break;
          case 'BT': tm = tlm = [1, 0, 0, 1, 0, 0]; break;
          case 'Tf': { const nm = a[a.length - 2]; tam = q(1); f = nm && nm.n !== undefined && F[nm.n] !== undefined ? await fonte(F[nm.n]) : null; break; }
          case 'Tc': tc = q(1); break; case 'Tw': tw = q(1); break; case 'Tz': tz = q(1) / 100 || 1; break; case 'TL': tl = q(1); break;
          case 'Td': tm = tlm = mul([1, 0, 0, 1, q(2), q(1)], tlm); break; case 'TD': tl = -q(1); tm = tlm = mul([1, 0, 0, 1, q(2), q(1)], tlm); break;
          case 'Tm': tm = tlm = [q(6), q(5), q(4), q(3), q(2), q(1)]; break; case 'T*': tm = tlm = mul([1, 0, 0, 1, 0, -tl], tlm); break;
          case 'Tj': mostra(a[0] && a[0].s); break; case "'": tm = tlm = mul([1, 0, 0, 1, 0, -tl], tlm); mostra(a[0] && a[0].s); break; case '"': tw = q(3); tc = q(2); tm = tlm = mul([1, 0, 0, 1, 0, -tl], tlm); mostra(a[2] && a[2].s); break;
          case 'TJ': for (const x of Array.isArray(a[0]) ? a[0] : []) { if (typeof x === 'number') tm = mul([1, 0, 0, 1, (-x / 1000) * tam * tz, 0], tm); else if (x && x.s !== undefined) mostra(x.s); } break;
          case 'Do': { const nm = a[0], o = nm && nm.n !== undefined ? objDe(X[nm.n]) : null; if (o && fundo < 6 && o.v && o.v.d && o.v.d.Subtype && pega(o.v.d.Subtype).n === 'Form') { const M = pega(o.v.d.Matrix); await roda(latin(await dados(o)), o.v.d.Resources !== undefined ? o.v.d.Resources : res, Array.isArray(M) && M.length === 6 ? mul(M.map((z) => n(pega(z))), ctm) : ctm, fundo + 1); } break; }
          case 'BI': { const j = txt.indexOf('ID', l.i); let e = j < 0 ? -1 : j + 2; for (;;) { e = e < 0 ? -1 : txt.indexOf('EI', e); if (e < 0) break; if (BRANCO.test(txt[e - 1] || ' ') && (e + 2 >= txt.length || BRANCO.test(txt[e + 2]))) break; e += 2; } l.i = e < 0 ? txt.length : e + 2; break; }
          default:
        }
        if (t % 5000 === 0 && AGORA() - t0 > 4000) return;
      }
    };
    const C = pega(pg.d.Contents), lista = Array.isArray(C) ? C : [pg.d.Contents]; let txt = ''; for (const x of lista) { const o = objDe(x); if (o) txt += latin(await dados(o)) + '\n'; }
    try { await roda(txt, pg.res, [1, 0, 0, 1, 0, 0], 0); } catch { /* fica o que já leu */ } quebra();
    return { t: linhas.join(' ').replace(/[\ufb00-\ufb06\uff01-\uff5e]/g, (c) => c.normalize('NFKC')).normalize('NFC'), pedacos: pr };
  };
  return { paginas: pgs.length, pagina: (i) => paginaDe(pgs[i]) };
}

/** [{ t, onde: 'Página 3', ir: { pagina: 3 } }] ; { l, foto: true } quando não há texto nenhum (folha escaneada) */
export async function textosDoPdf(bytes, { max = 2000, respira = null } = {}) {
  const p = await abrirPdf(bytes); if (!p) return { l: [], semTexto: true };
  const l = []; for (let i = 0; i < Math.min(p.paginas, max); i++) { if (respira) await respira(); const { t } = await p.pagina(i); if (t) l.push({ t, onde: 'Página ' + (i + 1), ir: { pagina: i + 1 } }); }
  return { l, semTexto: !l.length };
}
