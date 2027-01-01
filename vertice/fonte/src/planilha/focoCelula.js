/* Vértice Docs · Planilha (v0.6.333): Exibir › Célula em Foco, como no Excel 365: a linha e a coluna da célula escolhida ficam pintadas de leve. */
export const CORES_FOCO = [['amarelo', 'Amarelo', '#f2c811'], ['verde', 'Verde', '#3fa45b'], ['azul', 'Azul', '#3b82c4'], ['rosa', 'Rosa', '#d6609a'], ['roxo', 'Roxo', '#8661c5']];
export const corDoFoco = (k) => (CORES_FOCO.find((q) => q[0] === k) || CORES_FOCO[0])[2];
/** q = o quadrante da grade (painéis congelados); a = a célula ativa { l1, c1, l2, c2 }. */
export function desenharFoco(ctx, G, q, a, cor) {
  const R = q.reg || { L: [0, Infinity], C: [0, Infinity] }, l1 = Math.max(a.l1, R.L[0]), l2 = Math.min(a.l2, R.L[1]), c1 = Math.max(a.c1, R.C[0]), c2 = Math.min(a.c2, R.C[1]), temL = l2 >= l1, temC = c2 >= c1; ctx.save(); ctx.fillStyle = cor; ctx.globalAlpha = 0.16;
  const y = temL ? G.yDe(l1) : 0, h = temL ? G.yFim(l2) - y : 0, x = temC ? G.xDe(c1) : 0, w = temC ? G.xFim(c2) - x : 0;
  if (temL) { if (temC) { ctx.fillRect(q.x, y, x - q.x, h); ctx.fillRect(x + w, y, q.x + q.w - x - w, h); } else ctx.fillRect(q.x, y, q.w, h); }
  if (temC) { if (temL) { ctx.fillRect(x, q.y, w, y - q.y); ctx.fillRect(x, y + h, w, q.y + q.h - y - h); } else ctx.fillRect(x, q.y, w, q.h); }
  ctx.restore();
}
