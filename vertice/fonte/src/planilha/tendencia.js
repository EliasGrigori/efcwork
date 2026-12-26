/* Vértice Docs · Gráfico (v0.6.264): a linha de tendência nas colunas, barras e áreas lado a lado. A janela deixava escolher e o arquivo do
   Excel levava, mas o desenho só a mostrava nas linhas e na dispersão. Sem tela. */
const r1 = (n) => Math.round(n * 10) / 10;
/** pts: [[posição da categoria (0, 1, 2...), valor, centro dela no desenho]]; py(valor) → posição na escala; deitado: barras. Devolve o "d" ou '' */
export function caminhoDaTendencia(tr, pts, py, deitado = false) {
  if (!tr || pts.length < 2) return ''; const P = (c, v) => (deitado ? `${r1(py(v))} ${r1(c)}` : `${r1(c)} ${r1(py(v))}`);
  if (tr.tipo === 'media') { const per = Math.max(2, tr.periodo || 2), l = []; for (let k = per - 1; k < pts.length; k++) { let s = 0; for (let j = 0; j < per; j++) s += pts[k - j][1]; l.push(P(pts[k][2], s / per)); } return l.length > 1 ? 'M' + l.join('L') : ''; }
  const n = pts.length, sx = pts.reduce((a, q) => a + q[0], 0), sy = pts.reduce((a, q) => a + q[1], 0), sxy = pts.reduce((a, q) => a + q[0] * q[1], 0), sxx = pts.reduce((a, q) => a + q[0] * q[0], 0), b = (n * sxy - sx * sy) / ((n * sxx - sx * sx) || 1), a = (sy - b * sx) / n, i = pts[0], f = pts[n - 1];
  return `M${P(i[2], a + b * i[0])}L${P(f[2], a + b * f[0])}`;
}
