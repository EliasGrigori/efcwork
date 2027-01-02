/* Vértice Docs v0.6.237 — .xls (BIFF8): gráficos, imagens, formatação condicional e validação (o que xls.js não lia). Devolve a descrição simples
   que antigosExtras.js transforma no mesmo de um .xlsx. K = { b (bytes), u16, u32, i16, texto(i, tam), formula(ini, n, base), cor(índice) }. */
import { letraCol } from '../ref.js';

const faixa = (l1, l2, c1, c2) => `${letraCol(c1)}${l1 + 1}${l1 === l2 && c1 === c2 ? '' : `:${letraCol(c2)}${l2 + 1}`}`;
const faixas = (K, p) => { const n = K.u16(p), l = []; for (let k = 0; k < n; k++) l.push([0, 2, 4, 6].map((d) => K.u16(p + 2 + k * 8 + d))); return l; };

export const faixasXls = (K, p) => faixas(K, p).map((x) => faixa(...x)).join(' ');

/* ---------- validação (DV) ---------- */
const TV = [null, 'whole', 'decimal', 'list', 'date', 'time', 'textLength', 'custom'], OV = ['between', 'notBetween', 'equal', 'notEqual', 'greaterThan', 'lessThan', 'greaterThanOrEqual', 'lessThanOrEqual'];
export function validacaoXls(r, K) {
  const { u16, u32, texto } = K, g = u32(r.i), t = g & 15; let p = r.i + 4; const tx = []; for (let k = 0; k < 4; k++) { const q = texto(p, 2); tx.push(q.t === '\0' ? '' : q.t); p = q.fim; }
  const n1 = u16(p), p1 = p + 4, n2 = u16(p1 + n1), p2 = p1 + n1 + 4, fs = faixas(K, p2 + n2); if (!fs.length) return null;
  const base = { l: Math.min(...fs.map((x) => x[0])), c: Math.min(...fs.map((x) => x[2])) }, f1 = n1 ? K.formula(p1, n1, base) : undefined, f2 = n2 ? K.formula(p2, n2, base) : undefined; const op = OV[(g >>> 20) & 15], comDois = t && t !== 3 && t !== 7 && /etween/.test(op || ''); if (f1 === null || (comDois && f2 === null)) return null;
  return { a: { type: TV[t] || null, operator: t && t !== 3 && t !== 7 ? op : null, allowBlank: !!(g & 0x100), showDropDown: !!(g & 0x200), showInputMessage: !!(g & 0x40000), showErrorMessage: !!(g & 0x80000), errorStyle: [null, 'warning', 'information'][(g >>> 4) & 7] || null, promptTitle: tx[0] || null, errorTitle: tx[1] || null, prompt: tx[2] || null, error: tx[3] || null, sqref: fs.map((x) => faixa(...x)).join(' ') }, f1: f1 && t === 3 && f1[0] === '"' ? f1.replace(/\0/g, ',') : f1, f2: comDois ? f2 : undefined };
}

/* ---------- formatação condicional (CONDFMT + CF) ---------- */
const OC = [null, 'between', 'notBetween', 'equal', 'notEqual', 'greaterThan', 'lessThan', 'greaterThanOrEqual', 'lessThanOrEqual'];
const BORDA = [0, 1, 2, 1, 1, 3, 3, 1, 2, 1, 2, 1, 2, 2];
export const condFmt = (r, K) => { const fs = faixas(K, r.i + 12); return fs.length ? { fx: fs.map((x) => faixa(...x)).join(' '), base: { l: K.u16(r.i + 4), c: K.u16(r.i + 8) } } : null; };
/** o estilo da regra (DXFN), a partir do começo dele */
export function estiloDaRegra(K, i) {
  const { b, u16, u32, cor } = K, g = u32(i); let p = i + 6; const e = {};
  if (g & 0x2000000) p += u16(i + 4) & 1 ? u16(p) : 2; /* formato de número da regra: fica o da célula */
  if (g & 0x4000000) {
    const op = u32(p + 68), peso = u16(p + 72), sub = b[p + 76], c = u32(p + 80), mud = u32(p + 88); if (!(mud & 2)) { if (op & 2) e.i = true; if (peso >= 600 && peso <= 1000) e.b = true; } if (!(mud & 0x80) && op & 0x80) e.st = true; if (!u32(p + 96) && sub) e.u = true; if (c !== 0xffffffff && c < 64) { const h = cor(c); if (h) e.cor = h; } p += 118;
  }
  if (g & 0x8000000) p += 8;
  if (g & 0x10000000) { const x = u32(p), y = u32(p + 4), L = [['l', x & 15, (x >>> 16) & 127], ['r', (x >>> 4) & 15, (x >>> 23) & 127], ['t', (x >>> 8) & 15, y & 127], ['b', (x >>> 12) & 15, (y >>> 7) & 127]].filter((q) => q[1]); if (L.length) { e.bd = {}; for (const [k, t, c] of L) { e.bd[k] = BORDA[t] || 1; const h = cor(c); if (h && h !== '#000000' && !e.bdc) e.bdc = h; } } p += 8; }
  if (g & 0x20000000) { const pad = u16(p) >>> 10, q = u16(p + 2), h = cor(pad > 1 ? q & 127 : (q >>> 7) & 127) || cor(q & 127); if (h) e.fundo = h; } /* liso: nas regras, a cor vem na de trás */
  return e;
}
export function cfXls(r, K, faixaCf) {
  const { b, u16 } = K, ct = b[r.i], n1 = u16(r.i + 2), n2 = u16(r.i + 4), ini = r.i + r.n - n1 - n2; if (!faixaCf || (ct !== 1 && ct !== 2) || ini < r.i + 12) return null; const e = estiloDaRegra(K, r.i + 6);
  const f1 = n1 ? K.formula(ini, n1, faixaCf.base) : null, f2 = n2 ? K.formula(ini + n1, n2, faixaCf.base) : null; if (f1 == null || (n2 && f2 == null)) return null;
  return { fx: faixaCf.fx, a: { ...(ct === 1 ? { type: 'cellIs', operator: OC[b[r.i + 1]] || 'equal' } : { type: 'expression' }), stopIfTrue: 1 /* no Excel antigo vale só a primeira regra que der certo */ }, fs: n2 ? [f1, f2] : [f1], e };
}

/* ---------- desenho (Office Art) ---------- */
export const colar = (l) => { const o = new Uint8Array(l.reduce((s, x) => s + x.length, 0)); let p = 0; for (const x of l) { o.set(x, p); p += x.length; } return o; };
/** anda pelos registros do desenho: f({ tipo, inst, i, fim, dv }) → true para entrar */
function andar(o, i, fim, f) { const v = new DataView(o.buffer, o.byteOffset, o.byteLength); while (i + 8 <= fim) { const vi = v.getUint16(i, true), tipo = v.getUint16(i + 2, true), n = v.getUint32(i + 4, true), z = Math.min(fim, i + 8 + n); if (f({ tipo, inst: vi >> 4, i: i + 8, fim: z, v }) && (vi & 15) === 15) andar(o, i + 8, z, f); i += 8 + n; } }
/** as figuras do livro, na ordem do número delas: [{ bytes, mime } | { fora }] */
export function figurasXls(o) {
  const out = [], blip = (r, tipo) => { const dois = { 0xf01a: 0x3d5, 0xf01b: 0x217, 0xf01d: 0x46b, 0xf01e: 0x6e1, 0xf01f: 0x7a9, 0xf02a: 0x6e3 }[tipo] === r.inst; const p = r.i + 16 + (dois ? 16 : 0) + 1; if (tipo === 0xf01e) return { bytes: o.slice(p, r.fim), mime: 'image/png' }; if (tipo === 0xf01d || tipo === 0xf02a) return { bytes: o.slice(p, r.fim), mime: 'image/jpeg' }; if (tipo === 0xf01f) { const d = o.slice(p, r.fim); return { bytes: dibParaPng(d), mime: 'image/png' }; } return tipo === 0xf01a || tipo === 0xf01b ? { meta: r.i - 8 } : { fora: 'tipo que não abre' }; };
  andar(o, 0, o.length, (r) => { if (r.tipo === 0xf000 || r.tipo === 0xf001) return true; if (r.tipo === 0xf007) { let q = null; const cb = o[r.i + 33] || 0; if (r.fim > r.i + 44 + cb) andar(o, r.i + 36 + cb, r.fim, (x) => { q = q || blip(x, x.tipo); return false; }); out.push(q && (q.fora || q.meta != null || (q.bytes && q.bytes.length)) ? q : { fora: 'figura sem arquivo' }); } return false; }); return out;
}
/** figura DIB (o miolo de um .bmp) de 24 ou 32 bits, sem compressão → PNG sem compactar (stored) */
function dibParaPng(d) {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength), hd = v.getUint32(0, true), w = v.getInt32(4, true), h0 = v.getInt32(8, true), bpp = v.getUint16(14, true), h = Math.abs(h0), comp = v.getUint32(16, true); if (hd < 40 || (bpp !== 24 && bpp !== 32) || (comp && comp !== 3) || w <= 0 || h <= 0 || w * h > 4e6) return null;
  const passo = Math.ceil((w * bpp) / 32) * 4, ini = hd + (comp === 3 && hd === 40 ? 12 : 0), cru = new Uint8Array(h * (1 + w * 3)); if (ini + passo * h > d.length + 3) return null;
  for (let y = 0, p = 0; y < h; y++) { const q = ini + passo * (h0 > 0 ? h - 1 - y : y); cru[p++] = 0; for (let x = 0; x < w; x++) { const s = q + (x * bpp) / 8; cru[p++] = d[s + 2]; cru[p++] = d[s + 1]; cru[p++] = d[s]; } }
  const T = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (u) => { let c = 0xffffffff; for (const x of u) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const u32 = (n) => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], parte = (nome, dados) => { const m = colar([Uint8Array.from([...nome].map((x) => x.charCodeAt(0))), dados]); return colar([Uint8Array.from(u32(dados.length)), m, Uint8Array.from(u32(crc(m)))]); };
  const bl = [Uint8Array.from([0x78, 1])]; for (let p = 0; p < cru.length; p += 65535) { const q = cru.subarray(p, p + 65535); bl.push(Uint8Array.from([p + 65535 >= cru.length ? 1 : 0, q.length & 255, q.length >> 8, ~q.length & 255, (~q.length >> 8) & 255]), q); } let a = 1, b = 0; for (const x of cru) { a = (a + x) % 65521; b = (b + a) % 65521; } bl.push(Uint8Array.from(u32(((b << 16) | a) >>> 0)));
  return colar([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', Uint8Array.from([...u32(w), ...u32(h), 8, 2, 0, 0, 0])), parte('IDAT', colar(bl)), parte('IEND', new Uint8Array(0))]);
}
/** os desenhos da aba: [{ fim (onde acaba o registro do objeto), ancora, pib, nome }] */
export function formasXls(o) {
  const out = []; const txt = (a, n) => { let t = ''; for (let k = 0; k + 1 < n; k += 2) { const c = o[a + k] | (o[a + k + 1] << 8); if (!c) break; t += String.fromCharCode(c); } return t; };
  andar(o, 0, o.length, (r) => {
    if (r.tipo === 0xf002 || r.tipo === 0xf003) return true; if (r.tipo !== 0xf004) return false; const s = { fim: r.fim };
    andar(o, r.i, r.fim, (x) => {
      const v = x.v; if (x.tipo === 0xf010 && x.fim - x.i >= 18) s.ancora = [2, 4, 6, 8, 10, 12, 14, 16].map((d) => v.getUint16(x.i + d, true)); /* col, dx/1024, lin, dy/256, col, dx, lin, dy */
      if (x.tipo === 0xf00b) { let c = x.i + x.inst * 6; for (let k = 0; k < x.inst; k++) { const id = v.getUint16(x.i + k * 6, true), val = v.getUint32(x.i + k * 6 + 2, true); if ((id & 0x3fff) === 0x104) s.pib = val; if (id & 0x8000) { if ((id & 0x3fff) === 0x381) s.nome = txt(c, val); c += val; } } }
      return false;
    }); out.push(s); return false;
  }); return out;
}
/** o lugar em px, com as larguras e alturas da aba lida (s) */
export function lugarXls(a, s) {
  const w = (k) => (s.ocC[k] ? 0 : s.larg[k] ?? s.largP), h = (k) => (s.ocL[k] ? 0 : s.alt[k] ?? s.altP), [c1, x1, l1, y1, c2, x2, l2, y2] = a, dx = (w(c1) * Math.min(1024, x1)) / 1024, dy = (h(l1) * Math.min(256, y1)) / 256; let W = (w(c2) * Math.min(1024, x2)) / 1024 - dx, H = (h(l2) * Math.min(256, y2)) / 256 - dy;
  for (let k = c1; k < c2; k++) W += w(k); for (let k = l1; k < l2; k++) H += h(k); return { l: l1, c: c1, dx, dy, w: W, h: H };
}

/* ---------- gráfico (registros da parte BOF ... EOF) ---------- */
const FILL = '9999ff,993366,ffffcc,ccffff,660066,ff8080,0066cc,ccccff,000080,ff00ff,ffff00,00ffff,800080,800000,008080,0000ff'.split(',').map((x) => '#' + x), TRACO = '000080,ff00ff,ffff00,00ffff,800080,800000,008080,0000ff'.split(',').map((x) => '#' + x); /* as cores automáticas do Excel 97 a 2003 */
export function graficoXls(recs, K) {
  const { b, u16, i16 } = K, rgb = (p) => '#' + [b[p], b[p + 1], b[p + 2]].map((x) => x.toString(16).padStart(2, '0')).join(''), num = (p) => new DataView(b.buffer, b.byteOffset + p, 8).getFloat64(0, true), LARG = { '-1': 0.25, 0: 1, 1: 2, 2: 3 };
  /* árvore pelos Begin e End */
  const raiz = { id: 0, k: [] }, pilha = [raiz]; let ult = raiz; for (const r of recs) { if (r.id === 0x1033) { pilha.push(ult); continue; } if (r.id === 0x1034) { if (pilha.length > 1) pilha.pop(); continue; } const n = { ...r, k: [] }; pilha[pilha.length - 1].k.push(n); ult = n; }
  const filho = (n, id) => (n ? n.k.find((x) => x.id === id) : null), filhos = (n, id) => (n ? n.k.filter((x) => x.id === id) : []), chart = filho(raiz, 0x1002); if (!chart) return null;
  const ligacao = (n) => { const f = u16(n.i + 6); const x = b[n.i + 1] === 2 && f ? K.formula(n.i + 8, f, null) : null; return x && x.includes('!') ? x : null; }, solto = (n) => { const t = filho(n, 0x100d); return t ? K.texto(t.i + 2, 1).t : ''; };
  const formato = (d) => { const o = {}; const l = filho(d, 0x1007), a = filho(d, 0x100a), m = filho(d, 0x1009), z = filho(d, 0x100b); if (l) { const auto = u16(l.i + 8) & 1; o.linha = u16(l.i + 4) === 5 ? { nenhum: true } : auto ? null : { cor: rgb(l.i), larg: LARG[i16(l.i + 6)] || 0.75 }; } if (a) { const auto = u16(a.i + 10) & 1; o.cor = auto ? null : u16(a.i + 8) === 0 ? 'nenhum' : rgb(a.i); } if (m) { const auto = u16(m.i + 10) & 1, t = u16(m.i + 8); o.semMarca = !auto && t === 0; if (!auto && t) o.marca = { f: ['none', 'square', 'diamond', 'triangle', 'x', 'star', 'dash', 'dash', 'circle', 'plus'][t] || 'circle', cor: rgb(m.i + 4), tam: Math.max(2, Math.min(20, Math.round(K.u32(m.i + 16) / 20))) || 5 }; } if (z && u16(z.i)) o.explodir = Math.min(100, u16(z.i)); return o; };
  const titulos = {}; for (const t of [...filhos(chart, 0x1025), ...filhos(chart, 0x1041).filter((q) => !u16(q.i)).flatMap((q) => filhos(q, 0x1025))]) { const ol = filho(t, 0x1027); if (!ol) continue; const q = u16(ol.i), br = filho(t, 0x1051), f = br ? ligacao(br) : null, tx = solto(t); if (tx || f) titulos[q] = { t: tx || '', f }; else if (q === 1 && !(u16(t.i + 24) & 0x40)) titulos.auto = true; }
  const G = { titulo: titulos[1] ? { ...titulos[1], tam: 14, neg: true } : null, legenda: null, grupos: [] }, grupos = [];
  for (const ap of filhos(chart, 0x1041)) {
    const seg = u16(ap.i) === 1; for (const ax of filhos(ap, 0x101d)) { const t = u16(ax.i), vr = filho(ax, 0x101f), E = { titulo: null, grade: filhos(ax, 0x1021).some((x) => u16(x.i) === 1) }; if (vr) { const g = u16(vr.i + 40); if (!(g & 1)) E.min = num(vr.i); if (!(g & 2)) E.max = num(vr.i + 8); if (!(g & 4) && num(vr.i + 16) > 0) E.passo = num(vr.i + 16); if (g & 0x40) E.inverter = true; } else { const cs = filho(ax, 0x1020); if (cs && u16(cs.i + 6) & 4) E.inverter = true; } if (t === 0) G[seg ? 'x2' : 'x'] = E; else if (t === 1) { if (!seg && filhos(ap, 0x101d).filter((x) => u16(x.i) === 1).length > 1 && !G.x) G.x = E; else G[seg ? 'y2' : 'y'] = E; } }
    for (const cf of filhos(ap, 0x1014)) {
      const n = u16(cf.i + 18), lg = filho(cf, 0x1015); if (lg && !G.legenda) G.legenda = ['b', 'r', 't', 'r', 'l'][b[lg.i + 16]] || 'r'; if (u16(cf.i + 16) & 1 && !filho(cf, 0x1019)) cf.variar = true; let g = null, x;
      if ((x = filho(cf, 0x1017))) { const q = u16(x.i + 4), ov = i16(x.i); g = { tipo: 'bar', dir: q & 1 ? 'bar' : 'col', agrup: q & 4 ? 'percentStacked' : q & 2 ? 'stacked' : 'clustered', espaco: u16(x.i + 2), sobrepor: q & 6 ? 100 : -ov }; }
      else if ((x = filho(cf, 0x1018))) { const q = u16(x.i); g = { tipo: 'line', agrup: q & 2 ? 'percentStacked' : q & 1 ? 'stacked' : null }; } else if ((x = filho(cf, 0x101a))) { const q = u16(x.i); g = { tipo: 'area', agrup: q & 2 ? 'percentStacked' : q & 1 ? 'stacked' : null }; }
      else if ((x = filho(cf, 0x1019))) { const furo = u16(x.i + 2); g = { tipo: furo ? 'doughnut' : 'pie', giro: u16(x.i), ...(furo ? { furo } : {}) }; } else if ((x = filho(cf, 0x101b))) g = { tipo: u16(x.i + 4) & 1 ? 'bubble' : 'scatter' }; else if (filho(cf, 0x103e)) g = { tipo: 'radar' }; else if (filho(cf, 0x1040)) g = { tipo: 'radar', cheio: true }; else if ((x = filho(cf, 0x103f))) { const t3 = filho(cf, 0x103a), el = t3 ? i16(t3.i + 2) : 15; g = { tipo: 'surface', arame: !(u16(x.i) & 1), rotY: t3 ? u16(t3.i) : 20, rotX: el, topo: el >= 90 }; } /* v0.6.339 */
      if (!g) return null; if (cf.variar) g.variar = true; const df = filho(cf, 0x1006); g.padrao = df ? formato(df) : {}; grupos.push([n, { ...g, eixo2: seg, series: [] }]);
    }
  }
  if (G.x && titulos[3]) G.x.titulo = titulos[3].t ? { t: titulos[3].t } : null; if (G.y && titulos[2]) G.y.titulo = titulos[2].t ? { t: titulos[2].t } : null;
  filhos(chart, 0x1003).forEach((s, i) => {
    if (filho(s, 0x104a) || filho(s, 0x104b)) return; /* linha de tendência */ const gi = filho(s, 0x1045), par = grupos.find(([n]) => n === (gi ? u16(gi.i) : 0)) || grupos[0]; if (!par) return; const g = par[1], br = (q) => filhos(s, 0x1051).find((x) => b[x.i] === q), nm = br(0), v = br(1), c = br(2);
    const fs = filhos(s, 0x1006), todo = fs.find((x) => u16(x.i) === 0xffff), F = { ...g.padrao, ...(todo ? Object.fromEntries(Object.entries(formato(todo)).filter(([, x]) => x !== undefined)) : {}) }, soLinha = ['line', 'scatter', 'radar'].includes(g.tipo) && !g.cheio, circ = g.tipo === 'pie' || g.tipo === 'doughnut', k = g.series.length;
    const S = { nome: nm && ligacao(nm) ? { f: ligacao(nm) } : solto(s) ? { t: solto(s) } : null, cats: c ? ligacao(c) : null, vals: v ? ligacao(v) : null, ...(g.tipo === 'bubble' && br(3) ? { tams: ligacao(br(3)) } : {}), pontos: [] };
    if (soLinha) { S.linha = F.linha || { cor: TRACO[i % TRACO.length], larg: 1 }; S.cor = S.linha.cor || (F.marca && F.marca.cor) || null; if (F.semMarca) S.semMarca = true; else if (F.marca) S.marca = F.marca; if (todo && filho(todo, 0x105d) && u16(filho(todo, 0x105d).i) & 1) S.suave = true; } else { S.cor = F.cor || (circ ? null : FILL[i % FILL.length]); if (F.linha) S.linha = F.linha; }
    for (const q of fs) { const n = u16(q.i); if (n === 0xffff || n > 500) continue; const o = formato(q), cor = soLinha ? o.linha && o.linha.cor : o.cor; if (cor) S.pontos.push({ i: n, cor }); } if (circ && !S.pontos.length) FILL.forEach((cor, n) => S.pontos.push({ i: n, cor }));
    if (F.explodir) S.explodir = F.explodir; const at = todo && filho(todo, 0x100c); if (at) { const q = u16(at.i); if (q & 0x13) S.rot = { val: !!(q & 1), pct: !!(q & 2), cat: !!(q & 0x10) }; } if (S.vals) g.series.push(S); void k;
  });
  G.grupos = grupos.map(([, g]) => g).filter((g) => g.series.length); { const l = G.grupos.flatMap((g) => g.series); if (!G.titulo && titulos.auto && l.length === 1 && l[0].nome) G.titulo = { ...l[0].nome, tam: 14, neg: true }; } /* título automático: o nome da única série */ return G.grupos.length ? G : null;
}
