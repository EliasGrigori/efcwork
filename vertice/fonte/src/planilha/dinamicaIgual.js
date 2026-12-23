/* Vértice Docs v0.6.226 — duas células têm o mesmo conteúdo? (o formato não conta) */
export function mesmoValor(a, b) {
  const va = a ? a.v : undefined, vb = b ? b.v : undefined, fa = a && a.f != null ? a.f : undefined, fb = b && b.f != null ? b.f : undefined;
  if (fa !== fb) return false;
  if (va && vb && typeof va === 'object' && typeof vb === 'object') return va.e === vb.e;
  return va === vb;
}
