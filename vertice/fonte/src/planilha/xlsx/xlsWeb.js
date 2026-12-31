/* Vértice Docs v0.6.272 (0.8.68) — o ".xls" que por dentro não é do Excel antigo: página da web (HTML, o que muitos sistemas exportam), página
   salva num arquivo só (MHT) e a "Planilha XML 2003". O arquivo é só lido como texto: nada dele roda (sem script, sem buscar imagem na internet).
   Vem: valores (com o número e a data do jeito do Brasil), contas quando o arquivo traz, letra, cores, bordas, alinhamento, mescladas, larguras,
   links e, no XML, abas, comentários e linhas e colunas ocultas. Imagem não vem (o relatório conta). Sem tela. */
import { lerEntrada } from '../entrada.js';
import { letraCol, MAX_COL, MAX_LIN } from '../ref.js';
import { arvore } from './xmlArvore.js';
import { montarLivro } from './outrosFormatos.js';

/* ---------- texto do arquivo ---------- */
export function textoDoArquivo(b) {
  if (b[0] === 0xff && b[1] === 0xfe) return new TextDecoder('utf-16le').decode(b); if (b[0] === 0xfe && b[1] === 0xff) return new TextDecoder('utf-16be').decode(b);
  if (b[0] === 0xef && b[1] === 0xbb) return new TextDecoder('utf-8').decode(b);
  const ini = new TextDecoder('windows-1252').decode(b.subarray(0, 4000)), m = /(?:charset\s*=\s*["']?|encoding\s*=\s*["'])([\w-]+)/i.exec(ini);
  try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { /* não é utf-8 */ } /* quem diz que é ISO e grava em UTF-8 é comum: o conteúdo manda */
  try { return new TextDecoder(m && !/^utf-?8$/i.test(m[1]) ? m[1] : 'windows-1252').decode(b); } catch { return new TextDecoder('windows-1252').decode(b); }
}
const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ordm: 'º', ordf: 'ª', deg: '°', copy: '©', reg: '®', euro: '€', middot: '·', ndash: '–', mdash: '—', hellip: '…', laquo: '«', raquo: '»', sup2: '²', sup3: '³', frac12: '½', plusmn: '±', times: '×', micro: 'µ', szlig: 'ß', ccedil: 'ç', Ccedil: 'Ç', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', bull: '•', para: '¶', sect: '§', trade: '™' };
const ACENTO = { acute: '\u0301', grave: '\u0300', circ: '\u0302', tilde: '\u0303', uml: '\u0308', ring: '\u030a' };
export const semEntidades = (s) => (s.indexOf('&') < 0 ? s : s.replace(/&(#x?[\da-f]+|[a-z]\w*);?/gi, (t, k) => {
  if (k[0] === '#') { const n = /^#x/i.test(k) ? parseInt(k.slice(2), 16) : parseInt(k.slice(1), 10); return n > 0 && n <= 0x10ffff ? (n >= 128 && n < 160 ? new TextDecoder('windows-1252').decode(Uint8Array.of(n)) : String.fromCodePoint(n)) : ''; }
  if (ENT[k]) return ENT[k]; const m = /^([a-z])(acute|grave|circ|tilde|uml|ring)$/i.exec(k); return m ? (m[1] + ACENTO[m[2].toLowerCase()]).normalize('NFC') : t;
}));

/* ---------- estilo ---------- */
const NOMES = { black: '#000000', white: '#ffffff', red: '#ff0000', green: '#008000', blue: '#0000ff', yellow: '#ffff00', gray: '#808080', grey: '#808080', silver: '#c0c0c0', navy: '#000080', maroon: '#800000', olive: '#808000', teal: '#008080', purple: '#800080', lime: '#00ff00', aqua: '#00ffff', cyan: '#00ffff', orange: '#ffa500', fuchsia: '#ff00ff', magenta: '#ff00ff', lightgrey: '#d3d3d3', lightgray: '#d3d3d3', darkblue: '#00008b', darkgreen: '#006400', darkred: '#8b0000', pink: '#ffc0cb', brown: '#a52a2a', gold: '#ffd700', whitesmoke: '#f5f5f5', beige: '#f5f5dc', lightblue: '#add8e6', lightyellow: '#ffffe0', lightgreen: '#90ee90', gainsboro: '#dcdcdc' };
export function corWeb(t) {
  const s = String(t || '').trim().toLowerCase(); let m; if (NOMES[s]) return NOMES[s]; if ((m = /^#?([\da-f]{6})\b/.exec(s))) return '#' + m[1]; if ((m = /^#([\da-f])([\da-f])([\da-f])\b/.exec(s))) return '#' + m[1] + m[1] + m[2] + m[2] + m[3] + m[3];
  if ((m = /^rgba?\(\s*(\d+)\D+(\d+)\D+(\d+)(?:\D+([\d.]+))?/.exec(s))) return m[4] === '0' ? null : '#' + [1, 2, 3].map((k) => Math.min(255, +m[k]).toString(16).padStart(2, '0')).join(''); return null;
}
export const regras = (t) => { const o = {}; for (const p of String(t || '').match(/(?:[^;"']|"[^"]*"|'[^']*')+/g) || []) { const i = p.indexOf(':'); if (i > 0) o[p.slice(0, i).trim().toLowerCase()] = p.slice(i + 1).replace(/!\s*important/i, '').trim(); } return o; };
const TAM = (s) => { const m = /^([\d.]+)\s*(pt|px|em|%)?/i.exec(s || ''); if (!m) return 0; const n = +m[1]; return Math.round((m[2] === 'px' || !m[2] ? n * 0.75 : m[2] === 'em' ? n * 11 : m[2] === '%' ? (n * 11) / 100 : n) * 10) / 10; };
const FONTE_HTML = [0, 8, 10, 12, 14, 18, 24, 36], MSO = { 'short date': 'dd/mm/yyyy', 'long date': 'd" de "mmmm" de "yyyy', 'general date': 'dd/mm/yyyy hh:mm', 'medium date': 'dd-mmm-yy', 'short time': 'hh:mm', 'long time': 'hh:mm:ss', 'medium time': 'hh:mm', fixed: '0.00', standard: '#,##0.00', percent: '0.00%', currency: '"R$" #,##0.00', 'euro currency': '"€" #,##0.00', scientific: '0.00E+00', 'yes/no': '"Sim";"Sim";"Não"', 'true/false': '"Verdadeiro";"Verdadeiro";"Falso"' };
export const formatoMso = (t) => { let s = String(t || '').trim().replace(/^["']|["']$/g, '').replace(/\\0022/g, '"').replace(/\\([\da-f]{4})/gi, (x, h) => String.fromCharCode(parseInt(h, 16))).replace(/\\([^\d])/g, '$1').trim(); if (!s || /^general$/i.test(s)) return ''; if (s === '@' || s === '\\@') return '@'; s = MSO[s.toLowerCase()] || s; if (/[dy]/i.test(s) && /MM/.test(s)) s = s.replace(/M/g, 'm'); return s.length > 200 ? '' : s; };
/* o Excel escreve a grossura na frente (.5pt fina, 1.0pt média, 1.5pt grossa); o Word e as páginas, no fim ou em px (v0.6.312: ".5pt" virava grossa) */
function grossura(v) { if (/double|thick/i.test(v)) return 3; const m = /(\d*\.?\d+)(pt|px)/i.exec(v); if (!m) return /medium/i.test(v) ? 2 : 1; const n = +m[1] * (m[2].toLowerCase() === 'px' ? 0.75 : 1), xl = /^\s*[\d.]+pt/i.test(v) && !/^\s*[\d.]+pt\s*$/i.test(v); return xl ? (n >= 1.5 ? 3 : n >= 1 ? 2 : 1) : n >= 2.25 ? 3 : n >= 1.5 ? 2 : 1; }
function porEstilo(e, r) {
  let v; if ((v = corWeb(r.color))) e.cor = v === '#000000' ? undefined : v; if ((v = corWeb(r['background-color'] || r.background))) e.fundo = v === '#ffffff' ? undefined : v;
  if ((v = r['font-weight'])) e.b = /bold|[6-9]00/i.test(v) || undefined; if ((v = r['font-style'])) e.i = /italic|oblique/i.test(v) || undefined; if ((v = r['text-decoration'])) { if (/underline/i.test(v)) e.u = true; if (/line-through/i.test(v)) e.st = true; if (/none/i.test(v)) e.u = undefined; }
  if ((v = r['font-family'])) { const f = v.split(',')[0].replace(/["']/g, '').trim(); if (f && !/^(sans-serif|serif|monospace|inherit)$/i.test(f)) e.fonte = f.slice(0, 40); } if ((v = TAM(r['font-size']))) e.tam = v >= 6 && v <= 72 ? v : e.tam;
  if ((v = /^(left|center|right|justify)/i.exec(r['text-align'] || ''))) e.al = { left: 'e', center: 'c', right: 'd', justify: 'e' }[v[1].toLowerCase()]; if ((v = /^(top|middle)/i.exec(r['vertical-align'] || ''))) e.av = { top: 't', middle: 'm' }[v[1].toLowerCase()];
  if ((v = r['mso-number-format'])) e.nf = formatoMso(v) || undefined; if (r['white-space']) e.qb = /normal/i.test(r['white-space']) || undefined;
  for (const [k, l] of [['border', 'lrtb'], ['border-left', 'l'], ['border-right', 'r'], ['border-top', 't'], ['border-bottom', 'b']]) if ((v = r[k])) { const some = /none|hidden|^0/i.test(v), g = grossura(v); e.bd = { ...(e.bd || {}) }; for (const q of l) if (some) delete e.bd[q]; else e.bd[q] = g; const c = corWeb((/(#[\da-f]{3,6}|rgba?\([^)]*\))/i.exec(v) || v.split(/\s+/).slice(-1))[0]); if (!some && c && c !== '#000000') e.bdc = c; if (!Object.keys(e.bd).length) delete e.bd; }
  return e;
}
/** as regras do <style>: td, .classe, td.classe e, antes delas, as de fora (.total td) */
export function folhaDeEstilo(css) {
  const m = new Map(); for (const x of css.replace(/<!--|-->/g, '').replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const r = regras(x[2]); for (const s0 of x[1].split(',')) { const s = s0.trim().toLowerCase(), ps = s.split(/[\s>]+/).filter(Boolean), ult = ps.pop(); if (!ult || /[:@#[*+~]/.test(s) || !/^(?:td|th|tr|table|span)?(?:\.[\w-]+)?$/.test(ult)) continue; if (!m.has(ult)) m.set(ult, []); m.get(ult).push({ r, pais: ps.filter((x) => !/^(html|body|tbody|thead|tfoot|div)$/.test(x)) }); } } return m;
}
export const atributosDe = (t) => { const o = {}; for (const m of t.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) { const k = m[1].toLowerCase(); if (!(k in o)) o[k] = semEntidades(m[2] ?? m[3] ?? m[4] ?? ''); } return o; };
const MARCA = { b: 'b', strong: 'b', i: 'i', em: 'i', u: 'u', s: 'st', strike: 'st', del: 'st' };
const SEM = {}; const limpa = (e) => { const o = {}; for (const k of Object.keys(e)) if (e[k] !== undefined) o[k] = e[k]; return o; };

/* ---------- o valor da célula ---------- */
const BR = /^[-(]?\s*(?:R\$\s*)?-?\d{1,3}(?:\.\d{3})*,\d+\)?%?$|^-?\d+,\d+%?$/, US = /^-?(?:R?\$\s*)?-?\d{1,3}(?:,\d{3})+\.\d+$|^-?(?:R?\$\s*)?\d+\.\d{1,2}$|^-?0\.\d+$/;
export const decimalComPonto = (textos) => { let br = 0, us = 0; for (const t of textos) { if (BR.test(t)) br++; else if (US.test(t)) us++; } return us > 0 && !br; };
export function valorDaCelula(t0, e, ponto) {
  const t = t0.replace(/[ \t\u00a0]+/g, ' ').trim(); if (t === '') return undefined; if (e.nf === '@' || t[0] === "'" || t[0] === '=') return t.replace(/^'/, '');
  if (/^\d{16,}$/.test(t.replace(/[.\-/ ]/g, '')) && !/,/.test(t)) return t; /* chave de nota, código de barras: como número perderia os últimos algarismos */
  let s = t; if (ponto && US.test(t)) s = t.replace(/,/g, '').replace('.', ',').replace(/^(-?)\$/, '$1R$'); const r = lerEntrada(s, 'General'); if (r.erro || r.f || r.vazio) return t; if (r.zeroNaFrente) return r.zeroNaFrente;
  if (typeof r.v === 'string') return t; if (r.nf && !e.nf) e.nf = r.nf; else if (!e.nf && typeof r.v === 'number' && /\d,\d/.test(s)) { const d = /,(\d+)\)?$/.exec(s); if (d && d[1].length <= 6) e.nf = (/\./.test(s) ? '#,##0.' : '0.') + '0'.repeat(d[1].length); } /* 1.234,50 continua com as duas casas */
  if (!e.nf && typeof r.v === 'number' && /^-?\d{1,3}(\.\d{3})+$/.test(s)) e.nf = '#,##0';
  return r.v;
}

/* v0.6.312: os pedaços da célula com outra letra (<font>, <b>, <sup>, <span>). ps = [{ t, o (o que muda da letra) }]; t = o texto já limpo; base = o estilo da célula */
const LETRA = ['b', 'i', 'u', 'st', 'tam', 'fonte', 'cor', 'va'];
function pedacos(ps, t, base) {
  const out = []; for (const p of ps) for (const ch of semEntidades(p.t)) { const u = out[out.length - 1]; if (/[ \t\r\u00a0]/.test(ch)) { if (u && u[0] !== ' ' && u[0] !== '\n') out.push([' ', p.o]); } else { if (ch === '\n' && u && u[0] === ' ') out.pop(); if (ch !== '\n' || out.length) out.push([ch, p.o]); } } while (out.length && /[ \n]/.test(out[out.length - 1][0])) out.pop();
  if (out.map((x) => x[0]).join('') !== t) return null; const l = []; for (const [ch, o] of out) { const u = l[l.length - 1]; if (u && u.o === o) u.t += ch; else l.push({ t: ch, o }); }
  const de = (e) => { const r = {}; for (const k of LETRA) if (e[k] && !(k === 'tam' && e[k] === 11)) r[k] = e[k] === true ? 1 : e[k]; return r; }, b0 = JSON.stringify(de(base)), r = []; for (const x of l) { const q = de({ ...base, ...x.o }), s = JSON.stringify(q), u = r[r.length - 1]; if (u && u.s === s) u.r.t += x.t; else r.push({ s, r: s === b0 ? { t: x.t } : { t: x.t, p: 1, tam: 11, ...q } }); } return r.length > 1 && r.length <= 500 ? r.map((x) => x.r) : null;
}
/* ---------- página da web ---------- */
/** Todas as tabelas da página numa aba, uma embaixo da outra, com o texto de fora no lugar dele. fora: Map do que não veio */
export function abaDoHtml(html0, nome, fora, { cola = false } = {}) { /* cola (v0.6.312): para colar: devolve também o texto e os atributos de cada célula */
  const html = html0.replace(/<!--\[if[^\]]*\]>[\s\S]*?<!\[endif\]-->/gi, '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|head|xml|title|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ''), css = folhaDeEstilo([...html0.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n'));
  const s = { nome, cel: [], larg: {}, alt: {}, ocL: {}, ocC: {}, mesc: [] }, ocup = new Set(), tabelasEm = new Set(), k = (l, c) => l * 20000 + c, brutas = []; let L = 0, solto = '', soltoE = {}, pula = false; const pilha = []; let T = null, dentro = [];
  const chaves = (tag, a) => [tag, ...String(a.class || '').toLowerCase().split(/\s+/).filter(Boolean).flatMap((x) => ['.' + x, tag + '.' + x])]; /* pais: o que está em volta (a tabela e a linha) */
  const daClasse = (e, tag, a, pais = []) => { for (const q of chaves(tag, a)) for (const x of css.get(q) || []) if (x.pais.every((y) => pais.includes(y))) porEstilo(e, x.r); return e; };
  const despeja = () => { const t = semEntidades(solto).replace(/[ \t\r\u00a0]+/g, ' ').replace(/ ?\n ?/g, '\n').trim(); solto = ''; if (t) for (const x of t.split(/\n+/)) if (x.trim()) { brutas.push({ l: L, c: 0, t: x.trim(), e: { ...soltoE } }); ocup.add(k(L, 0)); L++; } soltoE = {}; };
  const fechaCelula = () => {
    const C = T && T.C; if (!C) return; T.C = null; tabelasEm.add(T.l); const t = semEntidades(C.t).split('\n').map((x) => x.replace(/[ \t\r\u00a0]+/g, ' ').trim()).join('\n').replace(/^\n+|\n+$/g, ''), e = C.e, a = C.a; if (C.marcas.size && t) for (const q of C.marcas) if (!C.sem.has(q)) e[q] = true; /* só quando a célula inteira está em negrito (itálico...) */ if (t.includes('\n')) e.qb = true; const rt = C.varios && t ? pedacos(C.ps, t, C.e0) : null; if (rt) { for (const q of [...LETRA, 'fundo']) if (C.e0[q] === undefined) delete e[q]; else e[q] = C.e0[q]; }
    const cs = Math.min(MAX_COL - C.c, Math.max(1, parseInt(a.colspan, 10) || 1)), rs = Math.max(1, Math.min(5000, parseInt(a.rowspan, 10) || 1)); for (let y = 0; y < rs; y++) for (let x = 0; x < Math.min(cs, 400); x++) ocup.add(k(T.l + y, C.c + x)); if (cs > 1 || rs > 1) s.mesc.push({ l1: T.l, l2: T.l + rs - 1, c1: C.c, c2: C.c + cs - 1 });
    brutas.push({ l: T.l, c: C.c, t, e, rt, a, num: a['x:num'], temNum: 'x:num' in a && a['x:num'] !== '', str: 'x:str' in a, f: a['x:fmla'] || a['data-efc-f'] || '', lk: C.lk, bool: a['x:bool'], err: a['x:err'], tw: a['data-type'] || a['t'], vb: a['data-v'] || a['v'] }); T.fim = Math.max(T.fim, T.l + 1); T.maxL = Math.max(T.maxL, T.l + rs); const w = /^([\d.]+)(px|pt)?$/i.exec(String(a.width || regras(a.style).width || '')); if (w && cs === 1 && T.larguras) { const px = Math.round(+w[1] * (w[2] && /pt/i.test(w[2]) ? 4 / 3 : 1)); if (px >= 12 && px <= 600) s.larg[C.c] = Math.max(s.larg[C.c] || 0, px); }
  };
  const fechaLinha = () => { if (!T) return; fechaCelula(); if (T.aberta) { T.aberta = false; T.prox = T.l + 1; } };
  for (const m of html.matchAll(/<(\/?)([a-z][\w:]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+|<)/gi)) {
    if (m[4] !== undefined) { if (!pula) { if (T && T.C) { T.C.t += m[4].replace(/[\r\n]+/g, ' '); T.C.ps.push({ t: m[4].replace(/[\r\n]+/g, ' '), o: T.C.pil.length ? T.C.pil[T.C.pil.length - 1].o : SEM }); if (semEntidades(m[4]).trim()) for (const q of ['b', 'i', 'u', 'st']) if (T.C.prof[q] > 0) T.C.marcas.add(q); else T.C.sem.add(q); } else if (!T || !T.aberta) solto += m[4].replace(/[\r\n]+/g, ' '); } continue; }
    const fecha = !!m[1], tag = m[2].toLowerCase(), bruto = m[3];
    if (tag === 'style' || tag === 'textarea') { pula = !fecha; continue; } if (pula) continue;
    if (tag === 'table') {
      if (!fecha) { const a = atributosDe(bruto), e = daClasse({}, 'table', a); if (a.style) porEstilo(e, regras(a.style)); if (+a.border > 0) e.bd = { l: 1, r: 1, t: 1, b: 1 }; if (corWeb(a.bgcolor) && corWeb(a.bgcolor) !== '#ffffff') e.fundo = corWeb(a.bgcolor);
        if (T) { /* tabela dentro da célula: o texto de antes fica na célula e a de dentro vem logo abaixo */ const tinha = T.C && semEntidades(T.C.t).trim(); if (T.C) { if (tinha) { fechaCelula(); } else T.C = null; } L = Math.max(T.maxL, tinha || T.usou ? T.l + 1 : T.l); T.prox = null; pilha.push(T); } else despeja();
        T = { l: L - 1, prox: L, fim: L, maxL: L, C: null, aberta: false, e, pais: [...(pilha.length ? pilha[pilha.length - 1].pais : []), ...chaves('table', a)], larguras: !pilha.length, usou: false }; dentro.push(tag); }
      else if (T) { fechaLinha(); L = Math.max(T.maxL, T.fim, L); T = pilha.pop() || null; if (T) { T.maxL = Math.max(T.maxL, L); T.l = L - 1; T.prox = L; T.aberta = true; T.col = 0; T.usou = false; } else L += 1; }
      continue;
    }
    if (tag === 'tr' && T) { fechaLinha(); if (!fecha) { const a = atributosDe(bruto); T.l = Math.max(T.prox ?? L, T.l + 1); T.aberta = true; T.usou = false; T.col = 0; T.maxL = Math.max(T.maxL, T.l + 1); T.re = daClasse({ ...T.e, ...(T.e.bd ? { bd: { ...T.e.bd } } : {}) }, 'tr', a, T.pais); T.dl = chaves('tr', a); if (a.bgcolor && corWeb(a.bgcolor)) T.re.fundo = corWeb(a.bgcolor); if (a.align) porEstilo(T.re, { 'text-align': a.align }); if (a.style) porEstilo(T.re, regras(a.style)); if (T.l >= MAX_LIN) throw new Error('A página tem linhas demais para uma planilha.'); if (/display\s*:\s*none/i.test(a.style || '')) s.ocL[T.l] = 1; const h = /([\d.]+)/.exec(a.height || ''); if (h && +h[1] > 14 && +h[1] < 400) s.alt[T.l] = Math.round(+h[1]); } continue; }
    if ((tag === 'td' || tag === 'th') && T) { fechaCelula(); if (!fecha) { if (!T.aberta) { T.l = Math.max(T.prox ?? L, T.l + 1); T.aberta = true; T.col = 0; T.re = { ...T.e }; } const a = atributosDe(bruto), e = { ...(T.re || {}), ...(T.re && T.re.bd ? { bd: { ...T.re.bd } } : {}) }; if (tag === 'th') { e.b = true; e.al = 'c'; } daClasse(e, tag, a, [...T.pais, ...(T.dl || [])]); if (a.align) porEstilo(e, { 'text-align': a.align }); if (a.valign) porEstilo(e, { 'vertical-align': a.valign }); if (corWeb(a.bgcolor)) e.fundo = corWeb(a.bgcolor); if (a.style) porEstilo(e, regras(a.style));
      let c = T.col; while (ocup.has(k(T.l, c))) c++; T.col = c + Math.max(1, parseInt(a.colspan, 10) || 1); T.usou = true; T.C = { c, a, e, e0: { ...e }, ps: [], pil: [], varios: false, t: '', marcas: new Set(), prof: { b: 0, i: 0, u: 0, st: 0 }, sem: new Set(), lk: '' }; } continue; }
    if (tag === 'col' && T && T.larguras && !fecha) { const a = atributosDe(bruto), w = /^([\d.]+)(px|pt)?$/i.exec(String(a.width || regras(a.style).width || '')), n = Math.max(1, Math.min(200, parseInt(a.span, 10) || 1)); T.nc = T.nc || 0; if (w) { const px = Math.round(+w[1] * (w[2] && /pt/i.test(w[2]) ? 4 / 3 : 1)); if (px >= 12 && px <= 600) for (let q = 0; q < n; q++) s.larg[T.nc + q] = px; } T.nc += n; continue; }
    const C = T && T.C; if (tag === 'br' || ((tag === 'p' || tag === 'div' || tag === 'li' || /^h[1-6]$/.test(tag)) && !(C && !C.t.trim()))) { if (C) { C.t += '\n'; C.ps.push({ t: '\n', o: C.pil.length ? C.pil[C.pil.length - 1].o : SEM }); } else if (!T) solto += '\n'; }
    if (C && (MARCA[tag] || /^(font|span|sup|sub)$/.test(tag))) { /* a letra de agora, para os pedaços */
      if (fecha) { for (let q = C.pil.length - 1; q >= 0; q--) if (C.pil[q].tag === tag) { C.pil.length = q; break; } } else { const o = { ...(C.pil.length ? C.pil[C.pil.length - 1].o : SEM) }; if (MARCA[tag]) o[MARCA[tag]] = true; else if (tag === 'sup' || tag === 'sub') o.va = tag === 'sup' ? 'super' : 'sub'; else { const a = atributosDe(bruto); if (corWeb(a.color)) o.cor = corWeb(a.color) === '#000000' ? undefined : corWeb(a.color); if (a.face) porEstilo(o, { 'font-family': a.face }); if (tag === 'font' && /^[1-7]$/.test(a.size || '')) o.tam = FONTE_HTML[+a.size]; daClasse(o, 'span', a, [...T.pais, ...(T.dl || [])]); if (a.style) { const r = regras(a.style); porEstilo(o, r); if (/^(super|sub)/.test(r['vertical-align'] || '')) o.va = r['vertical-align'].startsWith('super') ? 'super' : 'sub'; } } C.pil.push({ tag, o }); C.varios = true; }
    }
    if (!C && !T && /^h[1-6]$/.test(tag)) despeja(); /* o título é uma linha só dele */
    if (!C && !T && !fecha && /^h[1-6]$/.test(tag)) { soltoE.b = true; if (tag === 'h1' || tag === 'h2') soltoE.tam = tag === 'h1' ? 18 : 14; }
    if (!fecha && (tag === 'img' || tag === 'object' || tag === 'svg')) fora.set('Imagens da página', (fora.get('Imagens da página') || 0) + 1); if (C && MARCA[tag]) C.prof[MARCA[tag]] = Math.max(0, C.prof[MARCA[tag]] + (fecha ? -1 : 1)); if (!C || fecha) continue;
    if (C.t.trim() === '') { if (tag === 'font' || tag === 'span') { const a = atributosDe(bruto); if (tag === 'font') { if (corWeb(a.color)) C.e.cor = corWeb(a.color); if (a.face) porEstilo(C.e, { 'font-family': a.face }); if (/^[1-7]$/.test(a.size || '')) C.e.tam = FONTE_HTML[+a.size]; } daClasse(C.e, 'span', a, [...T.pais, ...(T.dl || [])]); if (a.style) porEstilo(C.e, regras(a.style)); } }
    if (tag === 'a') { const h = atributosDe(bruto).href; if (h && !C.lk) C.lk = h; } if (tag === 'input') { const a = atributosDe(bruto); if (a.value && !/hidden|button|submit/i.test(a.type || '')) C.t += a.value; }
  }
  if (T) { while (T) { fechaLinha(); L = Math.max(L, T.maxL); T = pilha.pop() || null; } } despeja(); void dentro;
  if (cola) return { brutas: brutas.map((x) => ({ ...x, e: limpa(x.e) })), mesc: s.mesc, css, larg: s.larg };
  /* sem largura e altura no arquivo: a coluna do tamanho do maior texto (até 400) e a linha com a altura das quebras, como o Excel faz */
  const dasMesc = new Set(s.mesc.filter((q) => q.c2 > q.c1).map((q) => k(q.l1, q.c1))), maior = {}; for (const x of brutas) { const ls = x.t.split('\n'); if (ls.length > 1 && !s.alt[x.l]) s.alt[x.l] = Math.min(400, ls.length * 20); if (x.c > 0 || tabelasEm.has(x.l)) if (!dasMesc.has(k(x.l, x.c)) && x.t) maior[x.c] = Math.max(maior[x.c] || 0, ...ls.map((q) => q.length * (x.e.b ? 7.6 : 7) + 14)); }
  for (const [c, w] of Object.entries(maior)) if (!s.larg[c] && w > 70) s.larg[c] = Math.round(Math.min(400, w));
  const ponto = decimalComPonto(brutas.filter((x) => !x.temNum && x.e.nf !== '@').map((x) => x.t.trim()));
  for (const x of brutas) { const e = limpa(x.e); let v; if (x.f) x.f = x.f.replace(/^=/, ''); if (x.temNum && isFinite(+x.num)) v = +x.num; else if (x.bool !== undefined && x.bool !== '') v = /true|1/i.test(x.bool); else if (x.err) v = { e: x.err }; else v = x.str ? x.t || undefined : valorDaCelula(x.t, e, ponto && !e.nf); if (v === undefined && !Object.keys(e).length) continue; s.cel.push({ l: x.l, c: x.c, ...(v !== undefined ? { v } : {}), ...(x.f && !/^\s*$/.test(x.f) ? { f: x.f } : {}), ...(x.rt && typeof v === 'string' ? { rt: x.rt } : {}), e, ...(x.lk && /^(https?:|mailto:|#)/i.test(x.lk) ? { lk: x.lk } : {}) }); }
  return { s, ponto, tabelas: /<table\b/i.test(html) };
}
/** o arquivo .mht (a página com as abas dentro): as partes em HTML, com o nome da aba */
export function partesDoMht(t) {
  const m = /boundary\s*=\s*"?([^"\s;]+)"?/i.exec(t.slice(0, 5000)); if (!m) return [t]; const out = [];
  for (const p of t.split('--' + m[1]).slice(1)) { const i = p.search(/\r?\n\r?\n/); if (i < 0) continue; const cab = p.slice(0, i), corpo = p.slice(i).replace(/^\s+/, ''); if (!/content-type:\s*text\/html/i.test(cab)) continue; let h = corpo; if (/quoted-printable/i.test(cab)) h = h.replace(/=\r?\n/g, '').replace(/((?:=[\da-f]{2})+)/gi, (x) => { const u = Uint8Array.from(x.slice(1).split('='), (y) => parseInt(y, 16)); try { return new TextDecoder('utf-8', { fatal: true }).decode(u); } catch { return new TextDecoder('windows-1252').decode(u); } }); else if (/base64/i.test(cab)) try { h = textoDoArquivo(Uint8Array.from(atob(h.replace(/\s/g, '')), (x) => x.charCodeAt(0))); } catch { continue; } out.push(h); }
  return out;
}
const AVISO = { html: 'Este .xls é, por dentro, uma página da web (alguns sistemas exportam assim). Aqui ela virou uma planilha do Vértice e, ao salvar, sai como .xlsx.', xml: 'Este .xls é, por dentro, uma Planilha XML 2003. Aqui ela virou uma planilha do Vértice e, ao salvar, sai como .xlsx.' };

export function lerXlsWeb(bytes, { nomeArquivo = 'planilha.xls', aoProgresso = () => {}, agora } = {}) {
  const t = textoDoArquivo(bytes); if (/<(?:\w+:)?Workbook\b[^>]*urn:schemas-microsoft-com:office:spreadsheet/i.test(t.slice(0, 20000))) return lerXml2003(t, { nomeArquivo, aoProgresso, agora, bytes: bytes.length });
  const partes = /^\s*(?:[\w-]+:[^\n]*\r?\n)*\s*mime-version\s*:/i.test(t.slice(0, 3000)) ? partesDoMht(t) : [t], fora = new Map(), nomes = []; for (const p of partes) for (const m of p.matchAll(/<x:Name>([^<]*)<\/x:Name>/gi)) nomes.push(semEntidades(m[1])); const abas = []; let ponto = false;
  const com = partes.filter((p) => /<table\b/i.test(p)); aoProgresso({ fase: 'aba', aba: nomes[0] || 'Planilha1', i: 1, n: com.length || 1, linha: 0 });
  for (const [k, p] of com.entries()) { const r = abaDoHtml(p, nomes[k] || (com.length > 1 ? 'Planilha' + (k + 1) : (nomeArquivo.replace(/\.[^.]+$/, '').slice(0, 31) || 'Planilha1')), fora); ponto = ponto || r.ponto; abas.push(r.s); }
  if (!abas.length || !abas.some((a) => a.cel.length)) throw new Error(/<frameset|<x:ExcelWorksheet>|\.files\/|_arquivos\//i.test(t) ? 'Este .xls é uma página da web que guarda os dados em outra pasta (a "_arquivos", ao lado dele). Só com ele não dá para abrir: no Excel, use Salvar como › Pasta de Trabalho do Excel (.xlsx).' : 'Este .xls é uma página da web, mas não tem nenhuma tabela dentro. Confira se o sistema não gravou uma mensagem de erro no lugar da planilha.');
  const r = montarLivro({ abas, nomes: [], fora, nomeArquivo, bytes: bytes.length, agora, tipo: 'xls', aoProgresso, aviso: AVISO.html }); if (ponto) r.relatorio.avisos.push('Os números da página estavam com ponto no lugar da vírgula (1234.56): entraram como números.'); return r;
}

/* ---------- Planilha XML 2003 ---------- */
/** R1C1 (como no XML 2003) → A1, na célula l, c. Fora das aspas. */
export function deL1C1(f, l, c) {
  return String(f).replace(/^=/, '').split(/("(?:[^"]|"")*"|'(?:[^']|'')*')/).map((p, i) => (i % 2 ? p : p.replace(/(?<![\w.])(?:R(\[-?\d+\]|\d+)?C(\[-?\d+\]|\d+)?|R(\[-?\d+\]|\d+)|C(\[-?\d+\]|\d+))(?![\w.(])/g, (t, r1, c1, r2, c2) => {
    const eixo = (x, base) => (x === undefined ? [base, false] : x[0] === '[' ? [base + +x.slice(1, -1), false] : [+x - 1, true]); if (r2 !== undefined) { const [n, fx] = eixo(r2, l); return `${fx ? '$' : ''}${n + 1}:${fx ? '$' : ''}${n + 1}`; } if (c2 !== undefined) { const [n, fx] = eixo(c2, c); return `${fx ? '$' : ''}${letraCol(n)}:${fx ? '$' : ''}${letraCol(n)}`; }
    const [y, fy] = eixo(r1, l), [x, fx] = eixo(c1, c); return y < 0 || x < 0 ? '#REF!' : (fx ? '$' : '') + letraCol(x) + (fy ? '$' : '') + (y + 1);
  }))).join('').replace(/(\$?\d+:\$?\d+):\$?\d+:(\$?\d+)/g, (t, a, z) => a.split(':')[0] + ':' + z).replace(/(\$?[A-Z]{1,3}:\$?[A-Z]{1,3}):\$?[A-Z]{1,3}:(\$?[A-Z]{1,3})/g, (t, a, z) => a.split(':')[0] + ':' + z);
}
const formatoXml = (t) => { const s = String(t || '').trim(); return !s || /^general$/i.test(s) ? '' : MSO[s.toLowerCase()] || (/[dy]/i.test(s) && /MM/.test(s) ? s.replace(/M/g, 'm') : s).slice(0, 200); }; /* aqui o formato vem como o Excel guarda, sem aspas em volta */
const PESO = { 0: 1, 1: 1, 2: 2, 3: 3 };
function estiloXml(n) {
  const e = {}; for (const x of n.k) { const a = x.a;
    if (x.n === 'Alignment') { const h = { Left: 'e', Center: 'c', Right: 'd', CenterAcrossSelection: 'c' }[a.Horizontal]; e.al = h; e.av = { Top: 't', Center: 'm' }[a.Vertical]; e.qb = a.WrapText === '1' || undefined; e.ind = +a.Indent || undefined; e.rot = +a.Rotate > 0 ? +a.Rotate : +a.Rotate < 0 ? 90 - +a.Rotate : undefined; }
    else if (x.n === 'Font') { e.b = a.Bold === '1' || undefined; e.i = a.Italic === '1' || undefined; e.u = (a.Underline && a.Underline !== 'None') || undefined; e.st = a.StrikeThrough === '1' || undefined; e.tam = +a.Size || undefined; e.fonte = a.FontName || undefined; const c = corWeb(a.Color); e.cor = c && c !== '#000000' ? c : undefined; }
    else if (x.n === 'Interior') e.fundo = a.Pattern && a.Pattern !== 'None' ? corWeb(a.Color) || undefined : undefined; else if (x.n === 'NumberFormat') e.nf = formatoXml(a.Format) || undefined; else if (x.n === 'Protection') e.lib = a.Protected === '0' || undefined;
    else if (x.n === 'Borders') { const bd = {}; let cor = null; for (const b of x.k) { const k = { Left: 'l', Right: 'r', Top: 't', Bottom: 'b' }[b.a.Position]; if (k && b.a.LineStyle && b.a.LineStyle !== 'None') { bd[k] = PESO[+b.a.Weight || 1] || 1; cor = cor || corWeb(b.a.Color); } } e.bd = Object.keys(bd).length ? bd : undefined; if (e.bd && cor && cor !== '#000000') e.bdc = cor; } } return limpa(e);
}
const todoTexto = (n) => n.t + n.k.map(todoTexto).join('');
export function lerXml2003(t, { nomeArquivo, aoProgresso = () => {}, agora, bytes = 0 }) {
  const livro = arvore(t.replace(/<((?:\w+:)?Data)\b([^>]*)\/>/g, '<$1$2></$1>').replace(/(<(?:\w+:)?Data\b[^>]*>)([\s\S]*?)(<\/(?:\w+:)?Data>)/g, (x, a, q, z) => a + (q.indexOf('<') < 0 ? q : q.replace(/<[^>]*>/g, '')) + z)); if (livro.n !== 'Workbook') throw new Error('O arquivo XML está quebrado e não abre.');
  const est = new Map(), pai = new Map(), sts = (livro.k.find((x) => x.n === 'Styles') || { k: [] }).k; for (const s of sts) { est.set(s.a.ID, estiloXml(s)); if (s.a.Parent) pai.set(s.a.ID, s.a.Parent); } const padrao = est.get('Default') || {}, de = (id) => { const e = id && est.get(id); return { ...padrao, ...(e && pai.get(id) ? est.get(pai.get(id)) || {} : {}), ...(e || {}) }; }, cache = new Map(), estilo = (id) => { if (!cache.has(id)) { const e = de(id); if (e.fonte === padrao.fonte) delete e.fonte; if (e.tam === padrao.tam) delete e.tam; cache.set(id, e); } return cache.get(id); };
  const fora = new Map(), abas = [], ws = livro.k.filter((x) => x.n === 'Worksheet'), px = (pt) => Math.round((+pt * 4) / 3), nomes = [];
  for (const n of (livro.k.find((x) => x.n === 'Names') || { k: [] }).k) if (n.a.Name && n.a.RefersTo) nomes.push({ n: n.a.Name, ref: deL1C1(n.a.RefersTo, 0, 0) });
  ws.forEach((W, na) => {
    aoProgresso({ fase: 'aba', aba: W.a.Name || '', i: na + 1, n: ws.length, linha: 0 }); const s = { nome: W.a.Name || 'Planilha' + (na + 1), cel: [], larg: {}, alt: {}, ocL: {}, ocC: {}, mesc: [], com: {} }, T = W.k.find((x) => x.n === 'Table'), op = W.k.find((x) => x.n === 'WorksheetOptions'), diz = (n) => op && op.k.find((x) => x.n === n), eCol = {};
    if (op) { const v = diz('Visible'); if (v) s.oculta = /VeryHidden/i.test(v.t) ? 'muito' : true; if (diz('DoNotDisplayGridlines')) s.semGrade = 1; if (diz('FreezePanes')) { const h = diz('SplitHorizontal'), q = diz('SplitVertical'); s.cong = { l: +(h && h.t) || 0, c: +(q && q.t) || 0 }; } } if (W.a.Protected === '1') s.prot = { a: {} };
    let c0 = 0, l = -1; for (const n of T ? T.k : []) {
      if (n.n === 'Column') { const c = n.a.Index ? +n.a.Index - 1 : c0, q = Math.min(300, +n.a.Span || 0); for (let k = c; k <= c + q; k++) { if (n.a.Width) s.larg[k] = px(n.a.Width); if (n.a.Hidden === '1') s.ocC[k] = 1; if (n.a.StyleID) eCol[k] = n.a.StyleID; } c0 = c + q + 1; continue; }
      if (n.n !== 'Row') continue; l = n.a.Index ? +n.a.Index - 1 : l + 1; const span = +n.a.Span || 0; for (let y = l; y <= l + span && y < l + 5000; y++) { if (n.a.Height && n.a.AutoFitHeight !== '1') s.alt[y] = px(n.a.Height); if (n.a.Hidden === '1') s.ocL[y] = 1; } let c = -1;
      for (const x of n.k) {
        if (x.n !== 'Cell') continue; c = x.a.Index ? +x.a.Index - 1 : c + 1; const o = { l, c, e: { ...estilo(x.a.StyleID || n.a.StyleID || eCol[c]) } }, D = x.k.find((q) => q.n === 'Data'), txt = D ? todoTexto(D) : '', tp = D && D.a.Type;
        if (D) { if (tp === 'Number') o.v = isFinite(+txt) && txt.trim() ? +txt : txt; else if (tp === 'Boolean') o.v = txt.trim() === '1'; else if (tp === 'Error') o.v = { e: txt.trim() }; else if (tp === 'DateTime') { const m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d)(?::(\d\d(?:\.\d+)?))?)?/.exec(txt.trim()); if (m) { const dia = Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000) + 25569, hr = ((+m[4] || 0) * 3600 + (+m[5] || 0) * 60 + (+m[6] || 0)) / 86400; o.v = (dia <= 60 ? dia - 1 : dia) + hr; if (!o.e.nf) o.e.nf = hr ? 'dd/mm/yyyy hh:mm' : 'dd/mm/yyyy'; } else o.v = txt; } else o.v = txt; }
        if (x.a.Formula) o.f = deL1C1(x.a.Formula, l, c); if (x.a.HRef) o.lk = x.a.HRef; const ma = +x.a.MergeAcross || 0, md = +x.a.MergeDown || 0; if (ma || md) s.mesc.push({ l1: l, l2: l + md, c1: c, c2: c + ma });
        const C = x.k.find((q) => q.n === 'Comment'); if (C) { const a = C.a.Author || '', tt = C.k.filter((q) => q.n === 'Data').map(todoTexto).join('').trim(); if (tt) s.com[letraCol(c) + (l + 1)] = { t: a && tt.startsWith(a + ':') ? tt.slice(a.length + 1).trim() : tt, ...(a ? { a } : {}) }; } s.cel.push(o); c += ma;
      } l += span;
    } for (const n of W.k) if (n.n === 'ConditionalFormatting') fora.set('Formatação condicional', (fora.get('Formatação condicional') || 0) + 1); else if (n.n === 'DataValidation') fora.set('Validação de dados', (fora.get('Validação de dados') || 0) + 1); else if (n.n === 'AutoFilter') fora.set('Filtro automático', (fora.get('Filtro automático') || 0) + 1);
    abas.push(s);
  });
  return montarLivro({ abas, nomes, fonte: padrao.fonte, tam: padrao.tam, fora, nomeArquivo, bytes, agora, tipo: 'xls', aoProgresso, aviso: AVISO.xml });
}
