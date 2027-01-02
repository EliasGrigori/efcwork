/* Vértice Docs · Planilha (v0.6.339): o gráfico de Superfície do Excel (3D, só as linhas e visto de cima, o Contorno).
   As séries são as fileiras do fundo, as categorias vão ao longo da largura e a cor mostra a faixa do valor (uma cor por intervalo do eixo).
   G = { tipo:'surface', topo?, arame?, rotX?, rotY?, faixas?: [preench], eixoS? }. Contas puras; o desenho recebe as ajudas de desenhoGrafico.js (q). */
import { escalaExcel } from './graficos.js';
import { seriesDe } from './graficoPlano.js';
const ehNum = (v) => typeof v === 'number' && Number.isFinite(v), r1 = (v) => Math.round(v * 10) / 10;

/** Os degraus do eixo dos valores: é deles que saem as cores. */
export function degraus(P, div = 7) {
  const ey = (P.eixos && P.eixos.y) || {}, vs = seriesDe(P).flatMap(({ S }) => (S.vals.num || []).filter(ehNum)); if (!vs.length) return [0, 1];
  let a = Infinity, b = -Infinity; for (const v of vs) { if (v < a) a = v; if (v > b) b = v; } const e = escalaExcel(a, b, div, { fx: ey }), t = e.ticks.slice(0, 41); if (t.length < 2) t.push(t[0] + 1); return t;
}
export const corDaFaixa = (P, G, i) => { const f = G.faixas && G.faixas[i], pal = P.paleta && P.paleta.length ? P.paleta : ['#4472c4']; return f && f.t === 'solido' && f.cor ? f.cor : pal[i % pal.length]; };
/** A legenda do Excel: uma entrada por faixa de valor ("20-40"), a mais alta em cima quando fica de lado. */
export function legendaDaSuperficie(P, fmt) {
  const G = P.grupos[0], t = degraus(P), l = []; for (let i = 0; i + 1 < t.length; i++) l.push({ nome: `${fmt(t[i])}-${fmt(t[i + 1])}`, pr: { t: 'solido', cor: corDaFaixa(P, G, i) }, cor: corDaFaixa(P, G, i), i });
  return /^(b|t)$/.test((P.legenda && P.legenda.pos) || 'b') && !(P.legenda && P.legenda.auto) ? l : l.reverse();
}
/* um polígono cortado entre duas alturas; cada ponto = [x, y de tela, valor] */
function cortar(pol, v0, v1) {
  const lado = (l, v, acima) => { const o = []; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], da = acima ? a[2] - v : v - a[2], db = acima ? b[2] - v : v - b[2]; if (da >= 0) o.push(a); if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const k = da / (da - db); o.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, v]); } } return o; };
  return lado(lado(pol, v0, true), v1, false);
}
const sombra = (cor, k) => { const m = /^#([0-9a-f]{6})$/i.exec(cor); if (!m) return cor; const n = parseInt(m[1], 16), f = (c) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k)))); return '#' + ((1 << 24) | (f(n >> 16) << 16) | (f((n >> 8) & 255) << 8) | f(n & 255)).toString(16).slice(1); };
const MAX = 64; /* fileiras e categorias desenhadas; acima disso pula na mesma medida */
const indices = (n) => { if (n <= MAX) return Array.from({ length: n }, (_, k) => k); const o = []; for (let k = 0; k < MAX; k++) o.push(Math.round((k * (n - 1)) / (MAX - 1))); return o; };

export function desenharSuperficie(P, A, q) {
  const { add, txt, atrLinha, fmt, largura, fs, corFraco, mini, T } = q, G = P.grupos[0], ss = G.series.filter((S) => !S.oculta), E = P.eixos || {}, ex = E.x || {}, ey = E.y || {}, es = G.eixoS || {}, nC = Math.max(0, ...ss.map((S) => (S.vals.num || []).length)); if (!ss.length || !nC) return;
  const t = degraus(P), v0 = t[0], v1 = t[t.length - 1], iC = indices(nC), iS = indices(ss.length), c0 = ss.find((S) => S.cats && (S.cats.txt || S.cats.num)), nomeC = (k) => { const c = c0 && c0.cats; return String(!c ? k + 1 : c.txt && c.txt[k] != null ? c.txt[k] : c.num && ehNum(c.num[k]) ? fmt(c.num[k], c.fmt) : k + 1); }, nomeS = (j) => String((ss[j].nome && ss[j].nome.txt) || `Série ${j + 1}`), curto = (s, n = 14) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  const val = (j, k) => { const v = (ss[j].vals.num || [])[k]; return ehNum(v) ? Math.max(v0, Math.min(v1, v)) : P.vazio === 'zero' || P.vazio === 'gap' ? Math.max(v0, Math.min(v1, 0)) : v0; }, fx = (a) => (iC.length < 2 ? 0.5 : a / (iC.length - 1)), fz = (b) => (iS.length < 2 ? 0.5 : b / (iS.length - 1)), inv = ex.inverter;
  const grade = (ln) => atrLinha(ln && ln.t !== 'nenhum' ? ln : null, T.grade, 1) || ` stroke="${T.grade}" stroke-width="1"`, fsE = (e) => (e.rotulo && ehNum(e.rotulo.tam) ? (e.rotulo.tam * 96) / 72 : fs - 1), corE = (e) => (e.rotulo && e.rotulo.cor) || corFraco, pol = (l) => 'M' + l.map((p) => `${r1(p[0])} ${r1(p[1])}`).join('L') + 'Z';
  const ver = (e) => !mini && !e.apagado && e.rotPos !== 'none';
  if (G.topo) { /* Contorno: visto de cima */
    const fC = fsE(ex), fS = fsE(es), lS = ver(es) ? Math.min(A.w * 0.3, Math.max(...iS.map((j) => largura(curto(nomeS(j)), fS))) + 8) : 2, x0 = A.x + 6, x1 = A.x + A.w - lS, y0 = A.y + 6, y1 = A.y + A.h - (ver(ex) ? fC + 8 : 2), X = (a) => x0 + (inv ? 1 - fx(a) : fx(a)) * (x1 - x0), Y = (b) => y1 - fz(b) * (y1 - y0);
    add('<g data-parte="superficie">'); faixas((a, b) => [X(a), Y(b), val(iS[b], iC[a])], () => 0); add('</g>');
    if (!mini && iC.length <= 40 && iS.length <= 40) { add('<g data-parte="grade">'); for (let a = 0; a < iC.length; a++) add(`<path d="M${r1(X(a))} ${r1(y0)}V${r1(y1)}" stroke="#000" stroke-opacity="0.22" stroke-width="0.8"/>`); for (let b = 0; b < iS.length; b++) add(`<path d="M${r1(x0)} ${r1(Y(b))}H${r1(x1)}" stroke="#000" stroke-opacity="0.22" stroke-width="0.8"/>`); add('</g>'); }
    if (ver(ex)) rotC((a) => [X(a), y1 + fC + 3], fC, (x1 - x0) / Math.max(1, iC.length - 1)); if (ver(es)) { const pulo = Math.max(1, Math.ceil(((fS + 2) * (iS.length - 1)) / Math.max(1, y1 - y0))); add('<g data-parte="eixo:s">'); iS.forEach((j, b) => { if (b % pulo === 0) add(txt(x1 + 5, Y(b) + fS / 3, curto(nomeS(j)), { tam: fS, cor: corE(es) })); }); add('</g>'); }
    return;
  }
  /* 3D: gira em volta do eixo de pé (rotY) e inclina (rotX); sem perspectiva, para a medida não enganar */
  const g = (((G.rotY ?? 20) % 360) + 360) % 360, a0 = (g * Math.PI) / 180, b0 = (Math.max(-90, Math.min(90, G.rotX ?? 15)) * Math.PI) / 180, W = 1, D = Math.max(0.5, Math.min(1.3, (iS.length - 1 || 1) / (iC.length - 1 || 1))), H = 0.62;
  const P3 = (x, y, z) => { const X = (x - 0.5) * W, Z = (z - 0.5) * D, xr = X * Math.cos(a0) + Z * Math.sin(a0), zr = -X * Math.sin(a0) + Z * Math.cos(a0), Yc = (y - 0.5) * H; return [xr, -(Yc * Math.cos(b0) + zr * Math.sin(b0)), zr * Math.cos(b0) - Yc * Math.sin(b0)]; };
  const cantos = [0, 1].flatMap((x) => [0, 1].flatMap((y) => [0, 1].map((z) => P3(x, y, z)))), mnX = Math.min(...cantos.map((c) => c[0])), mxX = Math.max(...cantos.map((c) => c[0])), mnY = Math.min(...cantos.map((c) => c[1])), mxY = Math.max(...cantos.map((c) => c[1]));
  const fV = fsE(ey), fC = fsE(ex), fS = fsE(es), lV = ver(ey) ? Math.max(...t.map((v) => largura(fmt(v, ey.fmt), fV))) + 10 : 4, lS = ver(es) ? Math.min(A.w * 0.25, Math.max(...iS.map((j) => largura(curto(nomeS(j)), fS))) + 10) : 4, bC = ver(ex) ? fC * 1.9 + 4 : 4;
  const k = Math.min((A.w - lV - lS) / (mxX - mnX), (A.h - bC - 6) / (mxY - mnY)), ox = A.x + lV + (A.w - lV - lS - k * (mxX - mnX)) / 2 - mnX * k, oy = A.y + 4 + (A.h - bC - 6 - k * (mxY - mnY)) / 2 - mnY * k, tela = (p) => [ox + p[0] * k, oy + p[1] * k], pt = (x, y, z) => tela(P3(inv ? 1 - x : x, y, z)), alt = (v) => (v - v0) / (v1 - v0);
  const fundoZ = Math.cos(a0) >= 0 ? 1 : 0, fundoX = -Math.sin(a0) >= 0 ? 1 : 0, px = inv ? 1 - fundoX : fundoX; /* as paredes de trás */
  add('<g data-parte="paredes">'); const parede = (l) => add(`<path d="${pol(l)}" fill="${T.grade}" fill-opacity="0.16"${grade(ex.linha)}/>`);
  parede([pt(0, 0, fundoZ), pt(1, 0, fundoZ), pt(1, 1, fundoZ), pt(0, 1, fundoZ)]); parede([pt(px, 0, 0), pt(px, 0, 1), pt(px, 1, 1), pt(px, 1, 0)]); parede([pt(0, 0, 0), pt(1, 0, 0), pt(1, 0, 1), pt(0, 0, 1)]); add('</g>');
  if (!ey.grade || ey.grade.t !== 'nenhum') { add('<g data-parte="eixo:y">'); for (const v of t) { const h = alt(v), a = pt(px, h, 1 - fundoZ), b = pt(px, h, fundoZ), c = pt(1 - px, h, fundoZ); add(`<path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}L${r1(c[0])} ${r1(c[1])}" fill="none"${grade(ey.grade)}/>`); } add('</g>'); }
  add('<g data-parte="superficie">'); faixas((a, b) => { const v = val(iS[b], iC[a]), p = pt(fx(a), alt(v), fz(b)); return [p[0], p[1], v]; }, (a, b) => P3(inv ? 1 - (fx(a) + fx(a + 1)) / 2 : (fx(a) + fx(a + 1)) / 2, 0.5, (fz(b) + fz(b + 1)) / 2)[2]); add('</g>');
  if (ver(ey)) { /* os valores ficam na quina de pé mais à esquerda */
    const q0 = [pt(px, 0, 1 - fundoZ), pt(1 - px, 0, fundoZ)], i = q0[0][0] <= q0[1][0] ? 0 : 1, pulo = Math.max(1, Math.ceil(((fV + 1) * (t.length - 1)) / Math.max(1, Math.abs(pt(px, 1, 0)[1] - pt(px, 0, 0)[1])))); add('<g data-parte="eixo:yr">'); t.forEach((v, j) => { if (j % pulo) return; const p = i ? pt(1 - px, alt(v), fundoZ) : pt(px, alt(v), 1 - fundoZ); add(txt(p[0] - 6, p[1] + fV / 3, fmt(v, ey.fmt), { tam: fV, cor: corE(ey), anc: 'end' })); }); add('</g>');
  }
  const frente = 1 - fundoZ, ladoS = 1 - px; if (ver(ex)) { const p0 = pt(0, 0, frente), p1 = pt(1, 0, frente), meio = pt(0.5, 0, 0.5); rotC((a) => { const p = pt(fx(a), 0, frente); return [p[0] + (p[0] - meio[0]) * 0.02, p[1] + fC + 3]; }, fC, Math.abs(p1[0] - p0[0]) / Math.max(1, iC.length - 1)); }
  if (ver(es)) { const pa = pt(ladoS, 0, 0), pb = pt(ladoS, 0, 1), dir = pa[0] + pb[0] >= pt(px, 0, 0)[0] + pt(px, 0, 1)[0], passo = Math.abs(pb[1] - pa[1]) / Math.max(1, iS.length - 1), pulo = Math.max(1, Math.ceil((fS + 2) / Math.max(1, passo))); add('<g data-parte="eixo:s">'); iS.forEach((j, b) => { if (b % pulo) return; const p = pt(ladoS, 0, fz(b)); add(txt(p[0] + (dir ? 7 : -7), p[1] + fS * 0.7, curto(nomeS(j)), { tam: fS, cor: corE(es), anc: dir ? 'start' : 'end' })); }); add('</g>'); }

  function rotC(onde, tam, passo) { const l = iC.map((c) => curto(nomeC(c))), pulo = Math.max(1, Math.ceil((Math.max(...l.map((s) => largura(s, tam))) + 6) / Math.max(1, passo))); add('<g data-parte="eixo:x">'); l.forEach((s, a) => { if (a % pulo) return; const p = onde(a); add(txt(p[0], p[1], s, { tam, cor: corE(ex), anc: 'middle' })); }); add('</g>'); }
  /* os quadradinhos, do fundo para a frente, cada um partido em dois triângulos e cortado nas faixas de cor */
  function faixas(pto, fundo) {
    const cel = []; for (let b = 0; b + 1 < iS.length; b++) for (let a = 0; a + 1 < iC.length; a++) cel.push([fundo(a, b), a, b]); cel.sort((m, n) => n[0] - m[0]); const fino = cel.length > 1200, linhas = !G.topo && !mini && !fino;
    if (iS.length < 2 || iC.length < 2) { const n = Math.max(iS.length, iC.length); for (let i = 0; i + 1 < n; i++) { const p = iS.length < 2 ? [pto(i, 0), pto(i + 1, 0)] : [pto(0, i), pto(0, i + 1)]; add(`<path d="M${r1(p[0][0])} ${r1(p[0][1])}L${r1(p[1][0])} ${r1(p[1][1])}" fill="none" stroke="${corDaFaixa(P, G, Math.max(0, t.findIndex((v) => v >= p[0][2]) - 1))}" stroke-width="2.5"/>`); } return; }
    for (const [, a, b] of cel) {
      const p = [pto(a, b), pto(a + 1, b), pto(a + 1, b + 1), pto(a, b + 1)], lo = Math.min(...p.map((z) => z[2])), hi = Math.max(...p.map((z) => z[2])), luz = G.topo ? 0 : Math.max(-0.24, Math.min(0.16, ((p[0][2] + p[3][2] - p[1][2] - p[2][2]) / (v1 - v0)) * 0.35));
      for (let i = 0; i + 1 < t.length; i++) { if (t[i + 1] < lo || t[i] > hi || (t[i] === hi && lo < hi) || (t[i + 1] === lo && lo < hi) || (lo === hi && t[i + 1] === lo && i + 2 < t.length)) continue; const cor = corDaFaixa(P, G, i), pr = [[p[0], p[1], p[2]], [p[0], p[2], p[3]]].map((tr) => cortar(tr, t[i], t[i + 1])).filter((l) => l.length > 2); if (!pr.length) continue;
        if (G.arame) { if (G.topo) for (const l of pr) { const c = l.filter((z) => z[2] === t[i + 1] || (i === 0 && z[2] === t[i])); if (c.length === 2) add(`<path d="M${r1(c[0][0])} ${r1(c[0][1])}L${r1(c[1][0])} ${r1(c[1][1])}" stroke="${cor}" stroke-width="1.6"/>`); } else for (const [m, n] of [[p[0], p[1]], [p[0], p[3]], ...(b + 2 === iS.length ? [[p[3], p[2]]] : []), ...(a + 2 === iC.length ? [[p[1], p[2]]] : [])]) { const c = aresta(m, n, t[i], t[i + 1]); if (c) add(`<path d="M${r1(c[0][0])} ${r1(c[0][1])}L${r1(c[1][0])} ${r1(c[1][1])}" stroke="${cor}" stroke-width="${mini ? 1 : 1.5}" stroke-linecap="round"/>`); } }
        else { const c2 = sombra(cor, luz); add(`<path d="${pr.map(pol).join('')}" fill="${c2}" stroke="${c2}" stroke-width="0.6" stroke-linejoin="round" data-faixa="${i}"/>`); } }
      if (linhas && !G.arame) add(`<path d="${pol(p)}" fill="none" stroke="#000" stroke-opacity="0.28" stroke-width="0.7" stroke-linejoin="round"/>`);
    }
  }
  function aresta(m, n, lo, hi) { if (m[2] === n[2]) return m[2] >= lo && (m[2] < hi || hi === v1) ? [m, n] : null; const s = m[2] < n[2] ? [m, n] : [n, m], a = Math.max(lo, s[0][2]), b = Math.min(hi, s[1][2]); if (a >= b) return null; const em = (v) => { const f = (v - s[0][2]) / (s[1][2] - s[0][2]); return [s[0][0] + (s[1][0] - s[0][0]) * f, s[0][1] + (s[1][1] - s[0][1]) * f]; }; return [em(a), em(b)]; }
}
