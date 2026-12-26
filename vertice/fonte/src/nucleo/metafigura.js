/* Vértice Docs (v0.6.259): desenho EMF e WMF (os do Office antigo, de equação e de ClipArt) virando SVG, para aparecer na tela (V256-S1).
   O arquivo guarda uma lista de ordens do Windows ("ponha a caneta azul", "risque daqui até ali"); aqui cada ordem vira um pedaço de SVG, já
   nas coordenadas do quadro. O original não muda: continua indo inteiro no arquivo. O que só existe em EMF+ (sem a cópia comum ao lado)
   não é desenhado: devolve null. Sem tela. Referências: [MS-EMF] e [MS-WMF]. */
import { deSimbolo } from './letraSimbolo.js';

const r2 = (v) => Math.round(v * 100) / 100, MAX_SAIDA = 6e6;
const esc = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hex = (c) => '#' + [c & 255, (c >> 8) & 255, (c >> 16) & 255].map((x) => x.toString(16).padStart(2, '0')).join('');
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
const vezes = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3], a[4] * b[0] + a[5] * b[2] + b[4], a[4] * b[1] + a[5] * b[3] + b[5]];
const CP = { 204: 'windows-1251', 161: 'windows-1253', 162: 'windows-1254', 177: 'windows-1255', 178: 'windows-1256', 238: 'windows-1250', 186: 'windows-1257', 128: 'shift_jis', 134: 'gbk', 136: 'big5', 129: 'euc-kr' };

/** o quadro de desenho: guarda a caneta, o pincel, a letra e a escala de agora, e escreve o SVG */
function quadro() {
  let est = { w: [1, 0, 0, 1, 0, 0], wo: [0, 0], we: [1, 1], vo: [0, 0], ve: [1, 1], modo: 1, pos: [0, 0], cor: '#000000', fundo: '#ffffff', opaco: true, al: 0, regra: 'evenodd', pen: { c: '#000000', w: 0, s: 0 }, br: { c: '#ffffff' }, f: { h: 12, n: 'Arial' }, clip: 0, arc: 1 };
  const pilha = [], defs = [], sai = []; let tam = 0, nClip = 0, nPat = 0, cam = null, dentroDoCaminho = false, rop2 = 13; const q = { v: false, baixo: [] };
  const por = (t) => { tam += t.length; if (tam > MAX_SAIDA) throw new Error('grande demais'); q.v = true; sai.push(t); };
  const esc2 = () => (est.modo === 1 ? [1, 1] : est.modo >= 2 && est.modo <= 6 ? q.fixa(est.modo) : [est.ve[0] / (est.we[0] || 1), est.ve[1] / (est.we[1] || 1)]);
  const mat = () => { const [sx, sy] = esc2(); return vezes(est.w, [sx, 0, 0, sy, est.vo[0] - est.wo[0] * sx, est.vo[1] - est.wo[1] * sy]); };
  const P = (x, y, m = mat()) => [x * m[0] + y * m[2] + m[4], x * m[1] + y * m[3] + m[5]];
  const S = (p) => `${r2(p[0])} ${r2(p[1])}`;
  const fator = () => { const m = mat(); return Math.sqrt(Math.abs(m[0] * m[3] - m[1] * m[2])) || 1; };
  const traco = () => { const p = est.pen; if ((p.s & 15) === 5 || rop2 === 11) return 'stroke="none"'; const w = Math.max(p.w * fator(), q.fino || 1), t = [null, [3, 1], [1, 1], [3, 1, 1, 1], [3, 1, 1, 1, 1, 1]][p.s & 15], tp = p.s & 0xf00, jt = p.s & 0xf000;
    return `stroke="${p.c}" stroke-width="${r2(w)}"${t && !(p.w > 1 && !(p.s & 0x10000)) ? ` stroke-dasharray="${t.map((x) => r2(x * Math.max(w, (q.fino || 1) * 3))).join(' ')}"` : ''}${tp === 0x200 ? '' : ` stroke-linecap="${tp === 0x100 ? 'square' : 'round'}"`}${jt === 0x2000 ? '' : ` stroke-linejoin="${jt === 0x1000 ? 'bevel' : 'round'}"`}`; };
  const cheio = (b = est.br) => (!b || b.nada ? 'none' : b.tr != null ? hachura(b) : b.im ? textura(b) : b.c);
  const hachura = (b) => { if (b.id) return b.id; const e = (q.fino || 1) * 8, L = ['M0 4H8', 'M4 0V8', 'M0 0L8 8', 'M0 8L8 0', 'M0 4H8M4 0V8', 'M0 0L8 8M0 8L8 0'][b.tr] || 'M0 4H8'; defs.push(`<pattern id="p${++nPat}" width="${r2(e)}" height="${r2(e)}" patternUnits="userSpaceOnUse" viewBox="0 0 8 8">${est.opaco ? `<rect width="8" height="8" fill="${est.fundo}"/>` : ''}<path d="${L}" stroke="${b.c}" stroke-width="1" fill="none"/></pattern>`); return (b.id = `url(#p${nPat})`); };
  const textura = (b) => { if (b.id) return b.id; const e = q.fino || 1; defs.push(`<pattern id="p${++nPat}" width="${r2(b.im.w * e)}" height="${r2(b.im.h * e)}" patternUnits="userSpaceOnUse"><image width="${r2(b.im.w * e)}" height="${r2(b.im.h * e)}" href="${b.im.u}"/></pattern>`); return (b.id = `url(#p${nPat})`); };
  const cl = () => (est.clip ? ` clip-path="url(#c${est.clip})"` : '');
  const risca = (d, encher, contornar = true) => { if (!d) return; if (dentroDoCaminho) { cam += d; return; } const f = encher ? cheio() : 'none', s = contornar ? traco() : 'stroke="none"'; if (f === 'none' && s === 'stroke="none"') return; por(`<path d="${d}" fill="${f}"${encher && est.regra === 'evenodd' ? ' fill-rule="evenodd"' : ''} ${s}${cl()}/>`); };
  const linha = (ps, fecha) => (ps.length ? 'M' + ps.map((p) => S(P(p[0], p[1]))).join('L') + (fecha ? 'Z' : '') : '');
  /** arco de elipse em curvas de Bézier; a0 e a1 em radianos, no sentido da tela */
  const arco = (l, t, r, b, a0, a1, m = mat()) => { const cx = (l + r) / 2, cy = (t + b) / 2, rx = (r - l) / 2, ry = (b - t) / 2, n = Math.max(1, Math.ceil(Math.abs(a1 - a0) / (Math.PI / 2) - 1e-9)), d = (a1 - a0) / n, k = 4 / 3 * Math.tan(d / 4), pt = (a) => [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; let s = ''; const ini = S(P(...pt(a0), m));
    for (let i = 0; i < n; i++) { const a = a0 + i * d, z = a + d, p = pt(a), u = pt(z); s += `C${S(P(p[0] - k * rx * Math.sin(a), p[1] + k * ry * Math.cos(a), m))} ${S(P(u[0] + k * rx * Math.sin(z), u[1] - k * ry * Math.cos(z), m))} ${S(P(...u, m))}`; } return { ini, s, c: S(P(cx, cy, m)), fim: pt(a1) }; };
  const angs = (l, t, r, b, x1, y1, x2, y2) => { const cx = (l + r) / 2, cy = (t + b) / 2, rx = (r - l) / 2 || 1, ry = (b - t) / 2 || 1; let a = Math.atan2((y1 - cy) / ry, (x1 - cx) / rx), z = Math.atan2((y2 - cy) / ry, (x2 - cx) / rx); if (est.arc === 1) { if (z >= a - 1e-9) z -= 2 * Math.PI; } else if (z <= a + 1e-9) z += 2 * Math.PI; return [a, z]; };
  const clipar = (d, regra = '', junta = true) => { defs.push(`<clipPath id="c${++nClip}"${junta && est.clip ? ` clip-path="url(#c${est.clip})"` : ''}><path d="${d || 'M0 0'}"${regra}/></clipPath>`); est.clip = nClip; };
  Object.assign(q, {
    sai, defs, P, por, mat, cheio, clipar, fator,
    salvar() { pilha.push({ ...est }); }, voltar(n) { let k = n < 0 ? -n : pilha.length - n + 1; while (k-- > 0 && pilha.length) est = pilha.pop(); }, rop(n) { rop2 = n; },
    mover(x, y) { est.pos = [x, y]; if (dentroDoCaminho) cam += 'M' + S(P(x, y)); },
    linhaAte(ps) { if (!ps.length) return; const d = (dentroDoCaminho && cam ? '' : 'M' + S(P(...est.pos))) + ps.map((p) => 'L' + S(P(...p))).join(''); est.pos = ps[ps.length - 1]; risca(d, false); },
    poli(ps, fecha) { risca(linha(ps, fecha), fecha); }, polis(ls, fecha) { risca(ls.map((l) => linha(l, fecha)).join(''), fecha); },
    bezier(ps, segue) { const l = segue ? [est.pos, ...ps] : ps; if (l.length < 4) return; let d = segue && dentroDoCaminho && cam ? '' : 'M' + S(P(...l[0])); for (let i = 1; i + 2 < l.length; i += 3) d += `C${S(P(...l[i]))} ${S(P(...l[i + 1]))} ${S(P(...l[i + 2]))}`; if (segue) est.pos = l[l.length - 1]; risca(d, false); },
    ret(l, t, r, b) { risca(linha([[l, t], [r, t], [r, b], [l, b]], true), true); },
    retR(l, t, r, b, w, h) { const x = Math.min(Math.abs(w), Math.abs(r - l)) / 2, y = Math.min(Math.abs(h), Math.abs(b - t)) / 2, k = 0.5523, s = (a, c) => S(P(a, c)); if (r < l) [l, r] = [r, l]; if (b < t) [t, b] = [b, t]; risca(`M${s(l + x, t)}L${s(r - x, t)}C${s(r - x + x * k, t)} ${s(r, t + y - y * k)} ${s(r, t + y)}L${s(r, b - y)}C${s(r, b - y + y * k)} ${s(r - x + x * k, b)} ${s(r - x, b)}L${s(l + x, b)}C${s(l + x - x * k, b)} ${s(l, b - y + y * k)} ${s(l, b - y)}L${s(l, t + y)}C${s(l, t + y - y * k)} ${s(l + x - x * k, t)} ${s(l + x, t)}Z`, true); },
    elipse(l, t, r, b) { const a = arco(l, t, r, b, 0, 2 * Math.PI); risca('M' + a.ini + a.s + 'Z', true); },
    arco(tipo, l, t, r, b, x1, y1, x2, y2) { const g = angs(l, t, r, b, x1, y1, x2, y2), a = arco(l, t, r, b, ...g); if (tipo === 'ate') { risca((dentroDoCaminho && cam ? '' : 'M' + S(P(...est.pos))) + 'L' + a.ini + a.s, false); est.pos = a.fim; return; } risca('M' + a.ini + a.s + (tipo === 'pizza' ? 'L' + a.c + 'Z' : tipo === 'corda' ? 'Z' : ''), tipo !== 'arco'); },
    arcoAng(x, y, raio, ini, varre) { const a0 = -ini * Math.PI / 180, a = arco(x - raio, y - raio, x + raio, y + raio, a0, a0 - varre * Math.PI / 180); risca((dentroDoCaminho && cam ? '' : 'M' + S(P(...est.pos))) + 'L' + a.ini + a.s, false); est.pos = a.fim; },
    abre() { cam = ''; dentroDoCaminho = true; }, fecha() { dentroDoCaminho = false; }, junta() { if (cam != null) cam += 'Z'; }, larga() { cam = null; dentroDoCaminho = false; },
    pinta(encher, contornar) { const d = cam; cam = null; dentroDoCaminho = false; risca(encher && d ? (/Z$/.test(d) ? d : d + 'Z') : d, encher, contornar); },
    clipCaminho(modo) { const d = cam; cam = null; dentroDoCaminho = false; if (modo === 5) est.clip = 0; if (d) clipar(d, est.regra === 'evenodd' ? ' clip-rule="evenodd"' : ''); },
    clipRet(l, t, r, b) { clipar(linha([[l, t], [r, t], [r, b], [l, b]], true)); },
    /** retângulos já nas coordenadas do aparelho (regiões) */
    clipRegiao(rs, modo) { if (!rs) { est.clip = 0; return; } if (modo !== 5 && modo !== 1) return; clipar(rs.map(([l, t, r, b]) => `M${l} ${t}H${r}V${b}H${l}Z`).join(''), '', modo === 1); },
    encheRegiao(rs, br) { por(`<path d="${rs.map(([l, t, r, b]) => `M${r2(l)} ${r2(t)}H${r2(r)}V${r2(b)}H${r2(l)}Z`).join('')}" fill="${cheio(br)}"${cl()}/>`); },
    pat(l, t, w, h, op) { const c = op === 0x42 ? '#000000' : op === 0xff0062 ? '#ffffff' : op === 0xf00021 ? cheio() : null; if (c && c !== 'none') por(`<path d="${linha([[l, t], [l + w, t], [l + w, t + h], [l, t + h]], true)}" fill="${c}"${cl()}/>`); },
    imagem(im, l, t, w, h, op, corte, alfa) {
      if (!im || !w || !h) return; const m = mat(), [sx, sy] = [w / im.w, h / im.h], k = vezes([sx, 0, 0, sy, l, t], m), mistura = op === 0x8800c6 ? 'multiply' : op === 0xee0086 ? 'screen' : op === 0x660046 ? 'difference' : '';
      const x = corte && (corte[0] || corte[1] || corte[2] !== im.w || corte[3] !== im.h) && corte[2] && corte[3] ? corte : null, g = x ? vezes([w / x[2], 0, 0, h / x[3], l, t], m) : k;
      if (mistura) q.baixo.push(`<path d="${linha([[l, t], [l + w, t], [l + w, t + h], [l, t + h]], true)}" fill="#fff"/>`); /* a mistura precisa do papel branco embaixo */
      const img = `<image width="${im.w}" height="${im.h}" preserveAspectRatio="none" href="${im.u}"${x ? ` x="${-x[0]}" y="${-x[1]}"` : ''}${alfa < 1 ? ` opacity="${r2(alfa)}"` : ''}/>`;
      por(`<g${cl()}${mistura ? ` style="mix-blend-mode:${mistura}"` : ''}><g transform="matrix(${g.map((v) => Math.round(v * 1e5) / 1e5).join(' ')})">${x ? `<svg width="${x[2]}" height="${x[3]}">${img}</svg>` : img}</g></g>`);
    },
    texto(x, y, t, dx, op, r) {
      if (est.al & 1) [x, y] = est.pos; const m = mat(), f = est.f, h = Math.abs(f.h) || 12, tam = f.h > 0 ? h * 0.89 : h, sim = f.cs === 2 || /^(symbol|wingdings|webdings|mt extra)/i.test(f.n), s = sim ? deSimbolo(t, f.n) : t; const lar = dx && dx.length ? dx.reduce((a, b) => a + b, 0) : 0;
      if (r && op & 2) por(`<path d="${linha([[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]], true)}" fill="${est.fundo}"${cl()}/>`); if (!s.trim()) { if (est.al & 1) est.pos = [x + lar, y]; return; }
      const hz = est.al & 6, vt = est.al & 24, sobe = m[3] < 0 ? -1 : 1, y0 = vt === 24 ? 0 : vt === 8 ? -tam * 0.21 : tam * 0.905, an = -(f.a || 0) / 10, bx = hz === 6 ? -lar / 2 : hz === 2 ? -lar : 0;
      /* o texto não fica de cabeça para baixo quando o eixo sobe */
      const g = vezes([1, 0, 0, sobe, x, y], m), E = Math.sqrt(Math.abs(g[0] * g[3] - g[1] * g[2])) || 1, M = [g[0] / E, g[1] / E, g[2] / E, g[3] / E, g[4], g[5]]; let a = bx; const cs = [...s], xs = dx && dx.length === cs.length && cs.length > 1 ? cs.map((_, i) => { const v = a; a += dx[i]; return r2(v * E); }) : null;
      const anc = !lar && hz ? ` text-anchor="${hz === 6 ? 'middle' : 'end'}"` : '', fam = sim ? 'serif' : `${f.n}, ${/times|roman|georgia|garamond|cambria|serif|bookman|palatino/i.test(f.n) && !/sans/i.test(f.n) ? 'serif' : /courier|consol|mono/i.test(f.n) ? 'monospace' : 'sans-serif'}`;
      if (est.opaco && !(op & 2) && lar) por(`<g transform="matrix(${M.map((v) => Math.round(v * 1e5) / 1e5).join(' ')})${an ? ` rotate(${r2(an)})` : ''}"${cl()}><rect x="${r2(bx * E)}" y="${r2((y0 - tam * 0.905) * E)}" width="${r2(lar * E)}" height="${r2(tam * 1.12 * E)}" fill="${est.fundo}"/></g>`);
      por(`<g${cl()}><text transform="matrix(${M.map((v) => Math.round(v * 1e5) / 1e5).join(' ')})${an ? ` rotate(${r2(an)})` : ''}" x="${xs ? xs.join(' ') : r2(bx * E)}" y="${r2(y0 * E)}" font-family="${esc(fam)}" font-size="${r2(tam * E)}"${f.b >= 600 ? ' font-weight="bold"' : ''}${f.i ? ' font-style="italic"' : ''}${f.u || f.st ? ` text-decoration="${f.u ? 'underline' : ''}${f.st ? ' line-through' : ''}"` : ''} fill="${est.cor}"${anc} xml:space="preserve">${esc(s)}</text></g>`);
      if (est.al & 1) est.pos = [x + lar, y];
    },
  });
  Object.defineProperty(q, 'e', { get: () => est }); return q;
}

/** DIB (o cabeçalho + os pontos) → { u: endereço da imagem, w, h }. bits = onde começam os pontos (null: logo depois das cores) */
export function dibParaImagem(u8, bits = null, cores = null, comAlfa = false) {
  if (u8.length < 16) return null; const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), tam = v.getUint32(0, true), velho = tam === 12; if (tam !== 12 && tam < 40) return null;
  const w = velho ? v.getUint16(4, true) : v.getInt32(4, true), h = Math.abs(velho ? v.getUint16(6, true) : v.getInt32(8, true)), bpp = v.getUint16(velho ? 10 : 14, true), comp = velho ? 0 : v.getUint32(16, true); if (!w || !h || w > 20000 || h > 20000) return null;
  const n = bpp > 8 ? 0 : (velho ? 0 : v.getUint32(32, true)) || 1 << bpp, pal = tam + n * (velho ? 3 : 4) + (comp === 3 && tam === 40 ? 12 : 0), dados = bits || u8.subarray(pal);
  if (comp === 4 || comp === 5) return { w, h, u: `data:image/${comp === 4 ? 'jpeg' : 'png'};base64,${b64(dados)}` };
  const cab = u8.slice(0, Math.min(pal, u8.length)); if (cores && bpp === 1 && !velho && cab.length >= tam + 8 && v.getUint32(tam, true) === v.getUint32(tam + 4, true)) cores.forEach((c, i) => { const n = parseInt(c.slice(1), 16), p = tam + i * 4; cab[p] = n & 255; cab[p + 1] = (n >> 8) & 255; cab[p + 2] = n >> 16; });
  if (comAlfa && bpp === 32 && dados.length >= w * h * 4) { /* cada ponto com a sua transparência (já misturada com o preto): BMP versão 4, que o navegador mostra com o fundo aparecendo */
    const o = new Uint8Array(122 + w * h * 4), x = new DataView(o.buffer); x.setUint16(0, 0x4d42, true); x.setUint32(2, o.length, true); x.setUint32(10, 122, true); x.setUint32(14, 108, true); x.setInt32(18, w, true); x.setInt32(22, v.getInt32(8, true), true); x.setUint16(26, 1, true); x.setUint16(28, 32, true); x.setUint32(30, 3, true);
    [0xff0000, 0xff00, 0xff, 0xff000000].forEach((k, i) => x.setUint32(54 + i * 4, k, true)); x.setUint32(70, 0x73524742, true);
    for (let i = 0, k = 122; i < w * h * 4; i += 4, k += 4) { const a = dados[i + 3]; for (let j = 0; j < 3; j++) o[k + j] = a ? Math.min(255, Math.round(dados[i + j] * 255 / a)) : 0; o[k + 3] = a; } return { w, h, u: 'data:image/bmp;base64,' + b64(o) };
  }
  const o = new Uint8Array(14 + cab.length + dados.length), x = new DataView(o.buffer); x.setUint16(0, 0x4d42, true); x.setUint32(2, o.length, true); x.setUint32(10, 14 + cab.length, true); o.set(cab, 14); o.set(dados, 14 + cab.length);
  return { w, h, u: 'data:image/bmp;base64,' + b64(o) };
}

const VAZIO = [{ br: { c: '#ffffff' } }, { br: { c: '#c0c0c0' } }, { br: { c: '#808080' } }, { br: { c: '#404040' } }, { br: { c: '#000000' } }, { br: { nada: 1 } }, { pen: { c: '#ffffff', w: 0, s: 0 } }, { pen: { c: '#000000', w: 0, s: 0 } }, { pen: { c: '#000000', w: 0, s: 5 } }];
const escolher = (q, o) => { if (!o) return; if (o.br) q.e.br = o.br; if (o.pen) q.e.pen = o.pen; if (o.f) q.e.f = o.f; };
const svg = (q, x, y, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${r2(x)} ${r2(y)} ${r2(w)} ${r2(h)}" preserveAspectRatio="none" width="${r2(w)}" height="${r2(h)}">${q.defs.length ? `<defs>${q.defs.join('')}</defs>` : ''}${q.baixo.join('')}${q.sai.join('')}</svg>`;

function emf(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), i32 = (p) => v.getInt32(p, true), u32 = (p) => v.getUint32(p, true), u16 = (p) => v.getUint16(p, true), i16 = (p) => v.getInt16(p, true), f32 = (p) => v.getFloat32(p, true);
  if (u8.length < 88 || u32(0) !== 1 || u32(40) !== 0x464d4520) return null;
  const fr = [24, 28, 32, 36].map(i32), dev = [i32(72), i32(76)], mm = [i32(80) || 320, i32(84) || 240], px = (k, e) => k / 100 * dev[e] / mm[e]; let X = px(fr[0], 0), Y = px(fr[1], 1), W = px(fr[2], 0) - X, H = px(fr[3], 1) - Y; if (!(W > 0 && H > 0)) { [X, Y] = [i32(8), i32(12)]; W = i32(16) - X || 1; H = i32(20) - Y || 1; }
  const q = quadro(), obj = new Map(); q.fino = Math.max(W, H) / 900 > 1 ? Math.max(1, Math.max(W, H) / 1400) : 1; q.fixa = (m) => { const e = { 2: 0.1, 3: 0.01, 4: 0.254, 5: 0.0254, 6: 25.4 / 1440 }[m]; return [e * dev[0] / mm[0], -e * dev[1] / mm[1]]; };
  const L = (p) => [p, p + 4, p + 8, p + 12].map(i32), dib = (p, a, na, d, nd, cores) => (na ? dibParaImagem(u8.subarray(p + a, p + a + na), nd ? u8.subarray(p + d, p + d + nd) : null, cores) : null), xf = (p) => [0, 4, 8, 12, 16, 20].map((k) => f32(p + k));
  const pts = (p, n, c) => { const o = []; for (let k = 0; k < n && k < 400000; k++) o.push(c ? [i16(p + k * 4), i16(p + k * 4 + 2)] : [i32(p + k * 8), i32(p + k * 8 + 4)]); return o; };
  const regiao = (p, n) => { const o = [], k = u32(p + 8); for (let j = 0; j < k && 32 + j * 16 + 16 <= n; j++) o.push(L(p + 32 + j * 16)); return o; }, porObj = (k) => (k >= 0x80000000 ? VAZIO[k - 0x80000000] : obj.get(k));
  let soPlus = false, pal = null; const pals = new Map(), cor = (p) => { const c = u32(p); return hex((c >>> 24) === 1 && pal && pal[c & 0xffff] != null ? pal[c & 0xffff] : c); };
  for (let p = 0, z = 0; p + 8 <= u8.length && z < 300000; z++) {
    const t = u32(p), n = u32(p + 4), e = q.e; if (n < 8 || p + n > u8.length) break; const a = p + 8;
    try {
      switch (t) {
        case 2: case 85: q.bezier(pts(a + 20, u32(a + 16), t > 80)); break;
        case 3: case 86: q.poli(pts(a + 20, u32(a + 16), t > 80), true); break; case 4: case 87: q.poli(pts(a + 20, u32(a + 16), t > 80), false); break;
        case 5: case 88: q.bezier(pts(a + 20, u32(a + 16), t > 80), true); break; case 6: case 89: q.linhaAte(pts(a + 20, u32(a + 16), t > 80)); break;
        case 7: case 8: case 90: case 91: { const c = t > 80, k = u32(a + 16), ls = []; let b = a + 24 + k * 4; for (let j = 0; j < k; j++) { const m = u32(a + 24 + j * 4); ls.push(pts(b, m, c)); b += m * (c ? 4 : 8); } q.polis(ls, t === 8 || t === 91); break; }
        case 9: e.we = [i32(a), i32(a + 4)]; break; case 10: e.wo = [i32(a), i32(a + 4)]; break; case 11: e.ve = [i32(a), i32(a + 4)]; break; case 12: e.vo = [i32(a), i32(a + 4)]; break;
        case 17: e.modo = u32(a); break; case 18: e.opaco = u32(a) === 2; break; case 19: e.regra = u32(a) === 2 ? 'nonzero' : 'evenodd'; break; case 20: q.rop(u32(a)); break; case 22: e.al = u32(a); break; case 24: e.cor = cor(a); break; case 25: e.fundo = cor(a); break;
        case 27: q.mover(i32(a), i32(a + 4)); break; case 30: q.clipRet(...L(a)); break;
        case 31: e.ve = [e.ve[0] * i32(a) / (i32(a + 4) || 1), e.ve[1] * i32(a + 8) / (i32(a + 12) || 1)]; break; case 32: e.we = [e.we[0] * i32(a) / (i32(a + 4) || 1), e.we[1] * i32(a + 8) / (i32(a + 12) || 1)]; break;
        case 33: q.salvar(); break; case 34: q.voltar(i32(a)); break;
        case 35: e.w = xf(a); break; case 36: { const m = u32(a + 24), x = xf(a); e.w = m === 1 ? [1, 0, 0, 1, 0, 0] : m === 2 ? vezes(x, e.w) : m === 3 ? vezes(e.w, x) : x; break; }
        case 37: escolher(q, porObj(u32(a))); break; case 40: obj.delete(u32(a)); break;
        case 38: obj.set(u32(a), { pen: { s: u32(a + 4), w: i32(a + 8), c: cor(a + 16) } }); break;
        case 95: { const s = u32(a + 20); obj.set(u32(a), { pen: { s: s & 0xf0000 ? s : s & 15, w: s & 0xf0000 ? u32(a + 24) : 0, c: cor(a + 32) } }); break; }
        case 39: { const s = u32(a + 4), c = cor(a + 8); obj.set(u32(a), { br: s === 1 ? { nada: 1 } : s === 2 ? { c, tr: u32(a + 12) } : { c } }); break; }
        case 93: case 94: { const im = dib(p, u32(a + 8), u32(a + 12), u32(a + 16), u32(a + 20)); obj.set(u32(a), { br: im ? { im, c: '#808080' } : { c: '#808080' } }); break; }
        case 82: { let s = ''; for (let k = 0; k < 32; k++) { const c = u16(a + 32 + k * 2); if (!c) break; s += String.fromCharCode(c); } obj.set(u32(a), { f: { h: -i32(a + 4) === 0 ? 12 : i32(a + 4), a: i32(a + 12), b: i32(a + 20), i: u8[a + 24], u: u8[a + 25], st: u8[a + 26], cs: u8[a + 27], n: s || 'Arial' } }); break; }
        case 41: q.arcoAng(i32(a), i32(a + 4), u32(a + 8), f32(a + 12), f32(a + 16)); break; case 42: q.elipse(...L(a)); break; case 43: q.ret(...L(a)); break; case 44: q.retR(...L(a), i32(a + 16), i32(a + 20)); break;
        case 45: case 46: case 47: case 55: q.arco({ 45: 'arco', 46: 'corda', 47: 'pizza', 55: 'ate' }[t], ...L(a), ...L(a + 16)); break; case 57: e.arc = u32(a); break;
        case 54: q.linhaAte([[i32(a), i32(a + 4)]]); break;
        case 56: case 92: { const c = t > 80, k = u32(a + 16), l = pts(a + 20, k, c), b = a + 20 + k * (c ? 4 : 8); for (let j = 0; j < k; j++) { const y = u8[b + j]; if ((y & 6) === 6) q.mover(...l[j]); else if ((y & 6) === 4) { q.bezier(l.slice(j, j + 3), true); j += 2; } else q.linhaAte([l[j]]); if (u8[b + j] & 1) q.junta(); } break; }
        case 59: q.abre(); break; case 60: q.fecha(); break; case 61: q.junta(); break; case 62: q.pinta(true, false); break; case 63: q.pinta(true, true); break; case 64: q.pinta(false, true); break; case 67: q.clipCaminho(u32(a)); break; case 68: q.larga(); break;
        case 70: if (n > 16 && u32(a + 4) === 0x2b464d45) { const k = u16(a + 8); if (k === 0x4001) soPlus = !(u16(a + 10) & 1); } break;
        case 49: { const o = []; for (let j = 0; j < u16(a + 6); j++) o.push(u32(a + 8 + j * 4) & 0xffffff); pals.set(u32(a), o); break; } case 48: pal = pals.get(u32(a)) || pal; break;
        case 71: q.encheRegiao(regiao(a + 24, u32(a + 16)), (porObj(u32(a + 20)) || {}).br); break; case 74: q.encheRegiao(regiao(a + 20, u32(a + 16)), e.br); break;
        case 75: q.clipRegiao(u32(a) ? regiao(a + 8, u32(a)) : null, u32(a + 4)); break;
        case 76: case 77: case 78: { const [x, y, w, h] = L(a + 16), op = u32(a + 32), sx = i32(a + 36), sy = i32(a + 40); const na = u32(a + 80), im = dib(p, u32(a + 76), na, u32(a + 84), u32(a + 88), [e.cor, e.fundo]); if (im) { const cw = t === 77 ? i32(a + 92) : w, ch = t === 77 ? i32(a + 96) : h; q.imagem(im, x, y, w, h, op, [sx, sy, cw, ch], 1); } else q.pat(x, y, w, h, op); break; }
        case 80: case 81: { const x = i32(a + 16), y = i32(a + 20), sx = i32(a + 24), sy = i32(a + 28), sw = i32(a + 32), sh = i32(a + 36), im = dib(p, u32(a + 40), u32(a + 44), u32(a + 48), u32(a + 52)); if (im) { const w = t === 81 ? i32(a + 64) : sw, h = t === 81 ? i32(a + 68) : sh; q.imagem(im, x, y, w, h, t === 81 ? u32(a + 60) : 0xcc0020, [sx, im.h - sy - Math.abs(sh), Math.abs(sw), Math.abs(sh)], 1); } break; }
        case 114: { const [x, y, w, h] = L(a + 16), im = u32(a + 80) ? dibParaImagem(u8.subarray(p + u32(a + 76), p + u32(a + 76) + u32(a + 80)), u8.subarray(p + u32(a + 84), p + u32(a + 84) + u32(a + 88)), null, !!(u8[a + 35] & 1)) : null; if (im) q.imagem(im, x, y, w, h, 0xcc0020, [i32(a + 36), i32(a + 40), i32(a + 92), i32(a + 96)], u8[a + 34] / 255); break; }
        case 83: case 84: { const k = u32(a + 36), o = u32(a + 40), op = u32(a + 44), od = u32(a + 64); let s = ''; if (k && !(op & 16)) { if (t === 84) for (let j = 0; j < k; j++) s += String.fromCharCode(u16(p + o + j * 2)); else s = new TextDecoder(CP[e.f.cs] || 'windows-1252').decode(u8.subarray(p + o, p + o + k)); } const dx = []; if (od && k) for (let j = 0; j < k && p + od + j * 4 + 4 <= p + n; j++) dx.push(i32(p + od + j * (op & 0x2000 ? 8 : 4))); q.texto(i32(a + 28), i32(a + 32), s, dx, op, L(a + 48)); break; }
        case 108: { const k = u32(a + 8), op = u32(a + 12), b = a + (op & 0x100 ? 28 : 44); let s = ''; for (let j = 0; j < k; j++) s += String.fromCharCode(op & 0x200 ? u8[b + j] : u16(b + j * 2)); q.texto(i32(a), i32(a + 4), s, null, op & ~2, null); break; }
        case 118: { const nv = u32(a + 16), nt = u32(a + 20), m = u32(a + 24); const V = (j) => { const b = a + 28 + j * 16; return { x: i32(b), y: i32(b + 4), c: '#' + [8, 10, 12].map((k) => (u16(b + k) >> 8).toString(16).padStart(2, '0')).join('') }; }; if (m < 2) for (let j = 0; j < nt; j++) { const b = a + 28 + nv * 16 + j * 8, A = V(u32(b)), Z = V(u32(b + 4)), id = 'g' + q.defs.length; q.defs.push(`<linearGradient id="${id}"${m ? ' x2="0" y2="1"' : ''}><stop stop-color="${A.c}"/><stop offset="1" stop-color="${Z.c}"/></linearGradient>`); const [x, y] = q.P(A.x, A.y), [x2, y2] = q.P(Z.x, Z.y); q.por(`<rect x="${r2(Math.min(x, x2))}" y="${r2(Math.min(y, y2))}" width="${r2(Math.abs(x2 - x))}" height="${r2(Math.abs(y2 - y))}" fill="url(#${id})"/>`); } break; }
        case 14: p = u8.length; break;
        default:
      }
    } catch (er) { if (!(er instanceof RangeError)) throw er; }
    p += n;
  }
  return q.v ? { svg: svg(q, X, Y, W, H), w: (fr[2] - fr[0]) / 2540 * 96 || W, h: (fr[3] - fr[1]) / 2540 * 96 || H, plus: soPlus } : null;
}

function wmf(u8) {
  const v = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), i16 = (p) => v.getInt16(p, true), u16 = (p) => v.getUint16(p, true), u32 = (p) => v.getUint32(p, true); let p = 0, caixa = null, pol = 1440;
  if (u8.length > 40 && u32(0) === 0x9ac6cdd7) { caixa = [6, 8, 10, 12].map(i16); pol = u16(14) || 1440; p = 22; } if (u8.length < p + 18 || (u16(p) !== 1 && u16(p) !== 2) || u16(p + 2) !== 9) return null; p += 18;
  const q = quadro(), obj = []; q.fixa = () => [1, -1]; let W = 0, H = 0, X = 0, Y = 0, org = null; q.e.modo = 8; if (caixa) { X = caixa[0]; Y = caixa[1]; W = caixa[2] - X; H = caixa[3] - Y; q.e.wo = [X, Y]; q.e.we = [W, H]; q.e.ve = [W, H]; q.e.vo = [0, 0]; }
  const guarda = (o) => { let k = obj.indexOf(null); if (k < 0) k = obj.length; obj[k] = o; }, pts = (b, n) => { const o = []; for (let k = 0; k < n; k++) o.push([i16(b + k * 4), i16(b + k * 4 + 2)]); return o; }; const ajusta = () => { q.fino = Math.max(Math.abs(W), Math.abs(H)) / 1000 || 1; }; ajusta();
  const mono = () => [q.e.cor, q.e.fundo]; /* a figura de um ponto só (máscara) sem cores próprias usa a cor da letra e a do fundo */
  const lido = (a, n, fim) => { const cs = q.e.f.cs; return n > 0 ? (cs === 2 ? String.fromCharCode(...u8.subarray(a, Math.min(a + n, fim))) : new TextDecoder(CP[cs] || 'windows-1252').decode(u8.subarray(a, Math.min(a + n, fim)))) : ''; };
  for (let z = 0; p + 6 <= u8.length && z < 300000; z++) {
    const n = u32(p) * 2, t = u16(p + 4), a = p + 6, fim = p + n, e = q.e, P = (k) => i16(a + k * 2); if (n < 6 || fim > u8.length + 2 || t === 0) break;
    try {
      switch (t) {
        case 0x20b: e.wo = [P(1), P(0)]; if (!caixa && !org) org = e.wo; break;
        case 0x20c: e.we = [P(1), P(0)]; if (!W) { W = Math.abs(P(1)); H = Math.abs(P(0)); e.ve = [P(1), P(0)].map(Math.abs); ajusta(); } break; case 0x20f: e.wo = [e.wo[0] + P(1), e.wo[1] + P(0)]; break;
        case 0x410: e.we = [e.we[0] * P(3) / (P(2) || 1), e.we[1] * P(1) / (P(0) || 1)]; break; case 0x412: e.ve = [e.ve[0] * P(3) / (P(2) || 1), e.ve[1] * P(1) / (P(0) || 1)]; break;
        case 0x102: e.opaco = P(0) === 2; break; case 0x106: e.regra = P(0) === 2 ? 'nonzero' : 'evenodd'; break; case 0x104: q.rop(P(0)); break; case 0x12e: e.al = u16(a); break; case 0x209: e.cor = hex(u32(a)); break; case 0x201: e.fundo = hex(u32(a)); break;
        case 0x1e: q.salvar(); break; case 0x127: q.voltar(P(0)); break; case 0x12d: escolher(q, obj[u16(a)]); break; case 0x1f0: obj[u16(a)] = null; break;
        case 0x2fa: guarda({ pen: { s: u16(a), w: Math.abs(i16(a + 2)), c: hex(u32(a + 6)) } }); break;
        case 0x2fc: { const s = u16(a), c = hex(u32(a + 2)); guarda({ br: s === 1 ? { nada: 1 } : s === 2 ? { c, tr: u16(a + 6) } : { c } }); break; }
        case 0x2fb: { let k = a + 18; while (k < fim && u8[k]) k++; guarda({ f: { h: i16(a) || 12, a: i16(a + 4), b: i16(a + 8), i: u8[a + 10], u: u8[a + 11], st: u8[a + 12], cs: u8[a + 13], n: String.fromCharCode(...u8.subarray(a + 18, k)) || 'Arial' } }); break; }
        case 0x142: { const im = dibParaImagem(u8.subarray(a + 4, fim)); guarda({ br: im ? { im, c: '#808080' } : { c: '#808080' } }); break; } case 0x1f9: guarda({ br: { c: '#808080' } }); break; case 0xf7: case 0x6ff: guarda({}); break;
        case 0x214: q.mover(P(1), P(0)); break; case 0x213: q.linhaAte([[P(1), P(0)]]); break; case 0x324: q.poli(pts(a + 2, u16(a)), true); break; case 0x325: q.poli(pts(a + 2, u16(a)), false); break;
        case 0x538: { const k = u16(a), ls = []; let b = a + 2 + k * 2; for (let j = 0; j < k; j++) { const m = u16(a + 2 + j * 2); ls.push(pts(b, m)); b += m * 4; } q.polis(ls, true); break; }
        case 0x41b: q.ret(P(3), P(2), P(1), P(0)); break; case 0x418: q.elipse(P(3), P(2), P(1), P(0)); break; case 0x61c: q.retR(P(5), P(4), P(3), P(2), P(1), P(0)); break;
        case 0x817: case 0x81a: case 0x830: q.arco({ 0x817: 'arco', 0x81a: 'pizza', 0x830: 'corda' }[t], P(7), P(6), P(5), P(4), P(3), P(2), P(1), P(0)); break;
        case 0x416: q.clipRet(P(3), P(2), P(1), P(0)); break; case 0x12c: e.clip = 0; break;
        case 0x521: { const k = i16(a), b = a + 2 + k + (k & 1); q.texto(i16(b + 2), i16(b), lido(a + 2, k, fim), null, 0, null); break; }
        case 0xa32: { const k = i16(a + 4), op = u16(a + 6), r = op & 6 ? [8, 10, 12, 14].map((x) => i16(a + x)) : null, b = a + 8 + (r ? 8 : 0), d = b + k + (k & 1), dx = []; for (let j = 0; j < k && d + j * 2 + 2 <= fim; j++) dx.push(i16(d + j * 2)); q.texto(P(1), P(0), lido(b, k, fim), dx.length === k ? dx : null, op, r); break; }
        case 0x61d: q.pat(P(5), P(4), P(3), P(2), u32(a)); break;
        case 0x940: if (n > 24 + 16) { const im = dibParaImagem(u8.subarray(a + 16, fim), null, mono()); if (im) q.imagem(im, P(7), P(6), P(5), P(4), u32(a), [P(3), P(2), P(5), P(4)], 1); } else q.pat(P(8), P(7), P(6), P(5), u32(a)); break;
        case 0xb41: { const im = dibParaImagem(u8.subarray(a + 20, fim), null, mono()); if (im) q.imagem(im, P(9), P(8), P(7), P(6), u32(a), [P(5), P(4), Math.abs(P(3)), Math.abs(P(2))], 1); break; }
        case 0xf43: { const im = dibParaImagem(u8.subarray(a + 22, fim)); if (im) q.imagem(im, P(10), P(9), P(8), P(7), u32(a), [P(6), im.h - P(5) - Math.abs(P(3)), Math.abs(P(4)), Math.abs(P(3))], 1); break; }
        default:
      }
    } catch (er) { if (!(er instanceof RangeError)) throw er; }
    p += n;
  }
  if (!q.v || !W || !H) return null; W = Math.abs(W); H = Math.abs(H); return { svg: svg(q, 0, 0, W, H), w: W / pol * 96, h: H / pol * 96 };
}

/** bytes de um .emf ou .wmf → { svg, w, h } (tamanho em pixels a 96 por polegada) ou null (não é, está quebrado ou só tem EMF+) */
export function metafiguraParaSvg(u8) { try { return emf(u8) || wmf(u8); } catch { return null; } }
export const ehMetafigura = (nome) => /\.(emf|wmf)$/i.test(String(nome || ''));
export const svgParaUrl = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s.replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '')); /* v0.6.263: meia letra solta na figura derrubava o documento */
