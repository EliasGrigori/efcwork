/* Vértice Docs · Documento (v0.6.168, 0.8.0d): Tinta para Forma, como no Word: o traço que parece uma forma vira a forma de
   verdade (linha, retângulo, losango, triângulo, triângulo retângulo, pentágono, hexágono ou elipse), na caixa do traço.
   reconhecer(pts) recebe os pontos do traço ([x, y], em px da tela) e devolve { prst, x, y, w, h, flipH, flipV } ou null. */
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function distReta(p, a, b) { const l = dist(a, b); if (!l) return dist(p, a); return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / l; }
/** Ramer–Douglas–Peucker (aberto) */
export function simplificar(pts, eps) {
  if (pts.length < 3) return pts.slice();
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) { const d = distReta(pts[i], pts[0], pts[pts.length - 1]); if (d > max) { max = d; idx = i; } }
  if (max <= eps) return [pts[0], pts[pts.length - 1]];
  return simplificar(pts.slice(0, idx + 1), eps).slice(0, -1).concat(simplificar(pts.slice(idx), eps));
}
const angulo = (a, b, c) => { const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]], n = Math.hypot(...v1) * Math.hypot(...v2); return n ? (Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / n))) * 180) / Math.PI : 180; };
/** os cantos do traço fechado (sem os quase retos) */
function cantos(pts, eps) {
  /* começa no ponto mais longe do 1.º (o 1.º costuma cair no meio de um lado) */
  let far = 0; for (let i = 1; i < pts.length; i++) if (dist(pts[i], pts[0]) > dist(pts[far], pts[0])) far = i;
  const a = simplificar(pts.slice(0, far + 1), eps), b = simplificar(pts.slice(far).concat([pts[0]]), eps);
  let v = a.slice(0, -1).concat(b.slice(0, -1));
  for (let volta = 0; volta < 8 && v.length > 3; volta++) {
    let tirou = false;
    for (let i = 0; i < v.length && v.length > 3; i++) {
      const p = v[(i - 1 + v.length) % v.length], q = v[i], r = v[(i + 1) % v.length];
      if (angulo(p, q, r) > 150 || dist(p, q) < eps * 0.8) { v.splice(i, 1); tirou = true; break; }
    }
    if (!tirou) break;
  }
  return v;
}
export function reconhecer(pts) {
  if (!pts || pts.length < 4) return null;
  let L = 0; for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i]);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, h = Math.max(...ys) - y0, diag = Math.hypot(w, h);
  if (diag < 14) return null;
  const a = pts[0], z = pts[pts.length - 1], dEnd = dist(a, z);
  /* linha: quase reta do começo ao fim */
  if (dEnd > 0.88 * L && Math.max(...pts.map((p) => distReta(p, a, z))) < Math.max(5, 0.07 * dEnd)) {
    let lw = w, lh = h;
    if (lh < 0.1 * lw) lh = 0; else if (lw < 0.1 * lh) lw = 0;
    return { prst: 'line', x: x0, y: lh ? y0 : (a[1] + z[1]) / 2, w: lw, h: lh, flipH: !!lw && !!lh && z[0] < a[0], flipV: !!lw && !!lh && z[1] < a[1] };
  }
  if (dEnd > 0.28 * Math.max(w, h) || L < 1.6 * Math.max(w, h)) return null; /* aberto: fica tinta */
  const caixa = { prst: '', x: x0, y: y0, w, h, flipH: false, flipV: false };
  const cx = x0 + w / 2, cy = y0 + h / 2;
  const rs = pts.map((p) => Math.hypot((p[0] - cx) / (w / 2 || 1), (p[1] - cy) / (h / 2 || 1))), med = rs.reduce((s, r) => s + r, 0) / rs.length;
  const desvio = Math.sqrt(rs.reduce((s, r) => s + (r - med) ** 2, 0) / rs.length) / (med || 1);
  const v = cantos(pts, 0.085 * diag);
  /* elipse ou polígono: o que fica mais perto do traço (o hexágono desenhado à mão é quase redondo) */
  const erroElipse = (rs.reduce((s, r) => s + Math.abs(r - 1), 0) / rs.length) * ((w + h) / 4);
  const erroPoli = v.length >= 3 && v.length <= 6 ? pts.reduce((s, p) => s + Math.min(...v.map((q, i) => { const r = v[(i + 1) % v.length], l2 = (r[0] - q[0]) ** 2 + (r[1] - q[1]) ** 2, t = l2 ? Math.max(0, Math.min(1, ((p[0] - q[0]) * (r[0] - q[0]) + (p[1] - q[1]) * (r[1] - q[1])) / l2)) : 0; return Math.hypot(p[0] - q[0] - t * (r[0] - q[0]), p[1] - q[1] - t * (r[1] - q[1])); })), 0) / pts.length : Infinity;
  if (desvio < 0.16 && erroElipse <= erroPoli) return { ...caixa, prst: 'ellipse' };
  if (v.length === 3) {
    const perto = (p, qx, qy) => Math.abs(p[0] - qx) < 0.18 * w && Math.abs(p[1] - qy) < 0.18 * h;
    const quinas = [[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]].filter(([qx, qy]) => v.some((p) => perto(p, qx, qy)));
    if (quinas.length === 3) { /* o canto reto é a quina que tem as outras duas uma de cada lado */
      const reto = quinas.find(([qx, qy]) => quinas.some((o) => o[0] === qx && o[1] !== qy) && quinas.some((o) => o[1] === qy && o[0] !== qx));
      if (reto) return { ...caixa, prst: 'rtTriangle', flipH: reto[0] > cx, flipV: reto[1] < cy };
    }
    const emCima = v.filter((p) => p[1] < cy).length === 1; /* a ponta em cima (como o triângulo do Word) ou embaixo (virado) */
    return { ...caixa, prst: 'triangle', flipV: !emCima };
  }
  if (v.length === 4) {
    const quina = v.reduce((s, p) => s + Math.min(...[[x0, y0], [x0 + w, y0], [x0, y0 + h], [x0 + w, y0 + h]].map((q) => dist(p, q))), 0) / 4;
    const meio = v.reduce((s, p) => s + Math.min(...[[cx, y0], [x0 + w, cy], [cx, y0 + h], [x0, cy]].map((q) => dist(p, q))), 0) / 4;
    return { ...caixa, prst: meio < quina ? 'diamond' : 'rect' };
  }
  if (v.length === 5) return { ...caixa, prst: 'pentagon' };
  if (v.length === 6) return { ...caixa, prst: 'hexagon' };
  return null;
}
