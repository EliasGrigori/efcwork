/* Vértice Docs v0.6.247 — o desenho do Mapa de Árvore, Explosão Solar, Histograma, Pareto e Caixa Estreita (SVG), com as contas de
   cxDados.js. Recebe do desenhoCx.js as peças comuns (texto, tamanho da letra, cores do tema) e põe o desenho em x.partes. */
import { escala } from './graficos.js';
import { arvoreDe, fundura, quadrados, caixasDe, somaPorCategoria, paretoDe, caixaDe } from './cxDados.js';

const r1 = (v) => Math.round(v * 10) / 10;
export const CORES_CX = ['#4472c4', '#ed7d31', '#a5a5a5', '#ffc000', '#5b9bd5', '#70ad47', '#264478', '#9e480e', '#636363', '#997300', '#255e91', '#43682b'];
const luz = (h) => { const n = parseInt(String(h).slice(1), 16); return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
const tinta = (cor) => (luz(cor) > 0.62 ? '#1f1f1f' : '#ffffff');
const escurece = (h, k) => { const n = parseInt(h.slice(1), 16), f = (s) => Math.round(((n >> s) & 255) * k).toString(16).padStart(2, '0'); return '#' + f(16) + f(8) + f(0); };

function arvore(x) {
  const { cx, partes, texto, fs, pad, topo, w, h, mini, niveis, cats, vals, nf } = x, raiz = arvoreDe(niveis || [cats], vals), A = { x: pad, y: topo, w: Math.max(10, w - 2 * pad), h: Math.max(10, h - topo - pad) };
  if (!raiz.filhos.length) return false; const pai = (cx.op && cx.op.pai) || 'overlapping', fundo = fundura(raiz), larg = (t, f) => t.length * f * 0.56, rot = !!cx.rotulos;
  const folha = (no, q, cor, comPai) => {
    if (q.w < 0.4 || q.h < 0.4) return; partes.push(`<rect x="${r1(q.x)}" y="${r1(q.y)}" width="${r1(q.w)}" height="${r1(q.h)}" fill="${cor}" stroke="${x.T.fundo}" stroke-width="${mini ? 0.5 : 1}" data-parte="barra:${no.i ?? 0}"><title>${x.esc(no.nome)}: ${x.esc(nf(no.v))}</title></rect>`);
    if (mini || !rot || q.h < fs + 4 || q.w < fs * 2.2) return; const em = comPai ? q.y + q.h - 5 : q.y + fs + 3; if (comPai && q.h < fs + 8) return;
    partes.push(texto(q.x + 5, em, no.nome, { tam: fs, cor: tinta(cor), maxW: q.w - 8 }));
  };
  const divide = (no, q, cor, comPai) => { if (!no.filhos.length) { folha(no, q, cor, comPai); return; } quadrados(no.filhos, q).forEach((r, i) => divide(no.filhos[i], r, cor, comPai)); };
  quadrados(raiz.filhos, A).forEach((q, i) => {
    const no = raiz.filhos[i], cor = (fundo === 1 && cx.pontos && cx.pontos[no.i]) || (fundo === 1 && x.cor0 && raiz.filhos.length === 1 ? x.cor0 : CORES_CX[i % CORES_CX.length]); if (!no.filhos.length) { folha(no, q, cor, false); return; }
    const fp = fs + 2, faixa = pai === 'banner' && !mini && q.h > fp * 3 ? fp + 8 : 0;
    if (faixa) partes.push(`<rect x="${r1(q.x)}" y="${r1(q.y)}" width="${r1(q.w)}" height="${faixa}" fill="${escurece(cor, 0.8)}" stroke="${x.T.fundo}"/>`, texto(q.x + 5, q.y + fp + 2, no.nome, { tam: fp, cor: tinta(escurece(cor, 0.8)), negrito: true, maxW: q.w - 8 }));
    divide(no, { x: q.x, y: q.y + faixa, w: q.w, h: q.h - faixa }, cor, pai === 'overlapping');
    if (pai === 'overlapping' && !mini && q.w > fp * 2.4 && q.h > fp + 6) { const lw = Math.min(q.w - 6, larg(no.nome, fp) * 1.08 + 10); partes.push(`<rect x="${r1(q.x + 1)}" y="${r1(q.y + 1)}" width="${r1(lw)}" height="${r1(fp + 6)}" fill="${cor}"/>`, texto(q.x + 5, q.y + fp + 2, no.nome, { tam: fp, cor: tinta(cor), negrito: true, maxW: lw - 4 })); }
  });
  return true;
}

function sol(x) {
  const { cx, partes, fs, pad, topo, w, h, mini, niveis, cats, vals, nf, esc } = x, raiz = arvoreDe(niveis || [cats], vals); if (!raiz.filhos.length) return false;
  const n = fundura(raiz), R = Math.max(10, Math.min(w - 2 * pad, h - topo - pad) / 2), ox = w / 2, oy = topo + (h - topo - pad) / 2, r0 = R * (n > 2 ? 0.16 : 0.24), an = (R - r0) / n, rot = !!cx.rotulos;
  const P = (r, a) => [r1(ox + r * Math.sin(a)), r1(oy - r * Math.cos(a))];
  const fatia = (no, a0, a1, nv, cor) => {
    const ra = r0 + nv * an, rb = ra + an, cheia = a1 - a0 > Math.PI * 2 - 1e-6, b1 = cheia ? a1 - 1e-4 : a1, g = b1 - a0 > Math.PI ? 1 : 0, [x1, y1] = P(rb, a0), [x2, y2] = P(rb, b1), [x3, y3] = P(ra, b1), [x4, y4] = P(ra, a0);
    partes.push(`<path d="M${x1} ${y1}A${r1(rb)} ${r1(rb)} 0 ${g} 1 ${x2} ${y2}L${x3} ${y3}A${r1(ra)} ${r1(ra)} 0 ${g} 0 ${x4} ${y4}Z" fill="${cor}" stroke="${x.T.fundo}" stroke-width="${mini ? 0.5 : 1}" data-parte="barra:${no.i ?? 0}"><title>${esc(no.nome)}: ${esc(nf(no.v))}</title></path>`);
    const m = (a0 + a1) / 2, rm = (ra + rb) / 2, arco = (a1 - a0) * rm, f = fs - 1;
if (!mini && rot && arco > f + 2 && an > f + 2) {
      /* o nome vai em pé (do centro para fora) ou deitado (seguindo a volta), do jeito que couber mais */
      const lt = no.nome.length * f * 0.54, corda = 2 * rm * Math.sin(Math.min(Math.PI, a1 - a0) / 2) - 8, deit = lt > an - 6 && corda > an - 6, cabe = Math.max(1, Math.floor((deit ? corda : an - 6) / (f * 0.54))), t = no.nome.length > cabe ? (cabe > 2 ? no.nome.slice(0, cabe - 1) + '…' : '') : no.nome, gr = (m * 180) / Math.PI; let g2 = deit ? gr : gr - 90; if (g2 > 90) g2 -= 180; if (g2 > 90) g2 -= 180;
      const [tx, ty] = P(rm, m); if (t) partes.push(`<text x="${tx}" y="${ty}" font-size="${f}" fill="${tinta(cor)}" text-anchor="middle" dominant-baseline="central" transform="rotate(${r1(g2)} ${tx} ${ty})">${esc(t)}</text>`);
    }
    let a = a0; for (const q of no.filhos) { const d = ((a1 - a0) * q.v) / no.v; fatia(q, a, a + d, nv + 1, cor); a += d; }
  };
  let a = 0; raiz.filhos.forEach((no, i) => { const d = (Math.PI * 2 * no.v) / raiz.v; fatia(no, a, a + d, 0, (n === 1 && cx.pontos && cx.pontos[no.i]) || CORES_CX[i % CORES_CX.length]); a += d; }); return true;
}

/** Eixo de números com a grade; devolve { A, Y, E }. */
function eixo(x, lo, hi, { dir = 0, zero = true } = {}) {
  const { partes, texto, fs, pad, topo, w, h, mini, T, nf } = x, E = escala(zero ? Math.min(0, lo) : lo, zero ? Math.max(0, hi) : hi, mini ? 3 : 5), rot = E.ticks.map((t) => nf(t)), eW = mini ? 0 : Math.max(...rot.map((t) => t.length)) * fs * 0.56 + 8;
  const A = { x: pad + eW, y: topo + 4, w: Math.max(10, w - 2 * pad - eW - dir), h: Math.max(10, h - topo - pad - (mini ? 2 : fs + 8)) }, Y = (v) => A.y + A.h - ((v - E.min) / (E.max - E.min || 1)) * A.h;
  if (!mini) E.ticks.forEach((t, i) => { const y = Y(t); partes.push(`<line x1="${r1(A.x)}" y1="${r1(y)}" x2="${r1(A.x + A.w)}" y2="${r1(y)}" stroke="${T.grade}" stroke-width="0.8"/>`, texto(A.x - 4, y + fs * 0.35, rot[i], { tam: fs - 1, cor: T.fraco, anc: 'end' })); });
  return { A, Y, E };
}
const deitado = (x, A, n) => A.w / n < x.fs * 2.6; /* rótulo a mais de um por coluna não cabe: mostra um sim, outro não */

function barras(x) {
  const { cx, partes, texto, fs, mini, T, cats, vals, nf, cor0 } = x, op = cx.op || {}, pareto = cx.tipo === 'pareto'; let itens;
  if (op.porCat) itens = somaPorCategoria(cats, vals); else { const f = (v) => nf(v); itens = caixasDe(vals, op).map((q) => ({ v: q.n, c: q.tipo === 'baixo' ? '≤ ' + f(q.b) : q.tipo === 'alto' ? '> ' + f(q.a) : `${q.fa ? '[' : '('}${f(q.a)}; ${f(q.b)}${q.fb ? ']' : ')'}` })); }
  if (!itens.length) return false; if (pareto) itens = paretoDe(itens); const { A, Y, E } = eixo(x, 0, Math.max(...itens.map((q) => q.v)), { dir: pareto && !mini ? fs * 3 : 0 }); void E;
  const n = itens.length, passo = A.w / n, vao = pareto || op.porCat ? Math.min(3, passo * 0.12) : Math.min(1, passo * 0.06), cor = cor0 || CORES_CX[0], um = Math.max(1, Math.ceil((op.porCat ? fs * 2.6 : Math.max(...itens.map((q) => q.c.length)) * (fs - 1) * 0.5 + 6) / passo)), pula = mini ? n + 1 : deitado(x, A, n) || !op.porCat ? um : 1;
  itens.forEach((q, i) => {
    const bx = A.x + i * passo + vao / 2, y = Y(q.v); partes.push(`<rect x="${r1(bx)}" y="${r1(Math.min(y, Y(0)))}" width="${r1(Math.max(1, passo - vao))}" height="${r1(Math.max(q.v ? 1 : 0, Math.abs(Y(0) - y)))}" fill="${cor}" data-parte="barra:${i}"><title>${x.esc(q.c)}: ${x.esc(nf(q.v))}</title></rect>`);
    if (cx.rotulos && !mini && q.v && passo > fs) partes.push(texto(bx + (passo - vao) / 2, y - 4, nf(q.v), { tam: fs - 1, cor: T.texto, anc: 'middle' }));
    if (i % pula === 0 && !mini) partes.push(texto(A.x + i * passo + passo / 2, A.y + A.h + fs + 4, q.c, { tam: fs - 1, cor: T.fraco, anc: 'middle', maxW: op.porCat ? passo * pula - 2 : 0 }));
  });
  partes.push(`<line x1="${r1(A.x)}" y1="${r1(Y(0))}" x2="${r1(A.x + A.w)}" y2="${r1(Y(0))}" stroke="${T.eixo}"/>`);
  if (pareto) {
    const Y2 = (v) => A.y + A.h - v * A.h, pts = itens.map((q, i) => `${r1(A.x + i * passo + passo / 2)},${r1(Y2(q.ac))}`); partes.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${CORES_CX[1]}" stroke-width="${mini ? 1.2 : 2}" data-parte="linha"/>`);
    if (!mini) for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) partes.push(texto(A.x + A.w + 5, Y2(t) + fs * 0.35, Math.round(t * 100) + '%', { tam: fs - 1, cor: T.fraco }));
  }
  return true;
}

function caixas(x) {
  const { cx, partes, texto, fs, mini, T, nf, series, h, pad } = x, op = cx.op || {}, nomes = []; for (const s of series) (s.cats.length ? s.cats : ['']).forEach((c, i) => { if (s.vals[i] != null && !nomes.includes(c)) nomes.push(c); }); if (!nomes.length) nomes.push('');
  const grupos = nomes.map((c) => series.map((s) => caixaDe(s.vals.filter((_, i) => (s.cats.length ? s.cats[i] === c : true)), op.quartil))), todos = grupos.flat().filter(Boolean).flatMap((q) => [q.min, q.max, ...(op.fora === false ? [] : q.fora)]); if (!todos.length) return false;
  if (series.length > 1 && !mini) { const l = series.reduce((s, q) => s + (q.nome || '').length * fs * 0.56 + fs + 16, 0); let lx = Math.max(pad, (x.w - l) / 2); series.forEach((q, i) => { partes.push(`<rect x="${r1(lx)}" y="${r1(x.topo + 2)}" width="${fs - 2}" height="${fs - 2}" fill="${q.cor || CORES_CX[i % 12]}"/>`, texto(lx + fs + 2, x.topo + fs - 1, q.nome || `Série ${i + 1}`, { tam: fs - 1, cor: T.fraco })); lx += (q.nome || '').length * fs * 0.56 + fs + 16; }); x.topo += fs + 8; }
  const mn = Math.min(...todos), mx = Math.max(...todos), { A, Y } = eixo(x, mn >= 0 && mn < (mx - mn) * 0.8 ? 0 : mn - (mx - mn || 1) * 0.05, mx, { zero: false }), passo = A.w / nomes.length, k = series.length, bw = Math.min(70, (passo * 0.72) / k), linhas = series.map(() => []); void h;
  grupos.forEach((g, i) => {
    g.forEach((q, j) => {
      if (!q) return; const cor = series[j].cor || CORES_CX[j % 12], m = A.x + i * passo + passo / 2 + (j - (k - 1) / 2) * bw, b = bw * 0.84, tr = `stroke="${escurece(cor, 0.6)}" stroke-width="${mini ? 0.7 : 1.2}"`; linhas[j].push([m, Y(q.media)]);
      partes.push(`<g data-parte="caixa:${i}:${j}"><line x1="${r1(m)}" y1="${r1(Y(q.max))}" x2="${r1(m)}" y2="${r1(Y(q.q3))}" ${tr}/><line x1="${r1(m)}" y1="${r1(Y(q.q1))}" x2="${r1(m)}" y2="${r1(Y(q.min))}" ${tr}/>${[q.max, q.min].map((v) => `<line x1="${r1(m - b / 4)}" y1="${r1(Y(v))}" x2="${r1(m + b / 4)}" y2="${r1(Y(v))}" ${tr}/>`).join('')}<rect x="${r1(m - b / 2)}" y="${r1(Y(q.q3))}" width="${r1(b)}" height="${r1(Math.max(1, Y(q.q1) - Y(q.q3)))}" fill="${cor}" ${tr}/><line x1="${r1(m - b / 2)}" y1="${r1(Y(q.q2))}" x2="${r1(m + b / 2)}" y2="${r1(Y(q.q2))}" ${tr}/></g>`);
      const z = mini ? 1.5 : 3.2, T2 = tinta(cor); if (op.media !== false) { const y = Y(q.media); partes.push(`<path d="M${r1(m - z)} ${r1(y - z)}L${r1(m + z)} ${r1(y + z)}M${r1(m - z)} ${r1(y + z)}L${r1(m + z)} ${r1(y - z)}" stroke="${T2}" stroke-width="1.3"/>`); }
      for (const v of [...(op.fora === false ? [] : q.fora), ...(op.pontos ? q.dentro : [])]) partes.push(`<circle cx="${r1(m)}" cy="${r1(Y(v))}" r="${mini ? 1 : 2.4}" fill="${cor}" stroke="${escurece(cor, 0.6)}" stroke-width="0.6"/>`);
      if (cx.rotulos && !mini) for (const v of [...new Set([q.max, q.q3, q.q2, q.q1, q.min])]) partes.push(texto(m + b / 2 + 3, Y(v) + fs * 0.32, nf(v), { tam: fs - 2, cor: T.texto }));
    });
    if (!mini && nomes[i]) partes.push(texto(A.x + i * passo + passo / 2, A.y + A.h + fs + 4, nomes[i], { tam: fs - 1, cor: T.fraco, anc: 'middle', maxW: passo - 2 }));
  });
  if (op.linhaMedia) linhas.forEach((l, j) => { if (l.length > 1) partes.push(`<polyline points="${l.map((q) => q.map(r1).join(',')).join(' ')}" fill="none" stroke="${escurece(series[j].cor || CORES_CX[j % 12], 0.75)}" stroke-width="1.5"/>`); });
  return true;
}

/** Desenha o tipo; false se não há dados para ele. */
export const desenharCx2 = (x) => { const f = { treemap: arvore, sunburst: sol, clusteredColumn: barras, pareto: barras, boxWhisker: caixas }[x.cx.tipo]; return f ? f(x) : null; };
