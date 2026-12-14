/* ===== cultivo.js ===== */
/* Monitoramento · cultivo.js — v0.6.12 · pedido do ITEM 344 (b): partes sem cultivo dentro do talhão e do pivô.
   - Ruas (carreadores): riscadas como linha sobre o talhão; cada uma tem a largura (padrão 6 m: dois carros médios numa estrada
     de mão dupla, regra do dono de 29/11). A faixa da rua é a linha engordada (metade da largura para cada lado, cantos redondos).
   - Centro do pivô: um círculo sem cultivo, com o raio em metros guardado no pivô (centroM).
   A área cultivada é o desenho menos essas partes (união e diferença pelo polygon-clipping, MIT, embutido). Prefixo: Cultivo. */
const Cultivo = (function () {
  const LARG_PADRAO = 6;
  const PC = () => (typeof polygonClipping !== 'undefined' ? polygonClipping : null);
  const ln = R => { const r = R.map(p => [p[1], p[0]]); if (r.length && (r[0][0] !== r[r.length - 1][0] || r[0][1] !== r[r.length - 1][1])) r.push(r[0]); return r; };
  const ll = R => { const r = R.length > 1 && R[0][0] === R[R.length - 1][0] && R[0][1] === R[R.length - 1][1] ? R.slice(0, -1) : R; return r.map(p => [p[1], p[0]]); };
  const m2pg = pg => pg.reduce((s, R, i) => s + (i ? -1 : 1) * Geo.areaM2(R), 0);
  /* metros por grau perto do ponto */
  const escala = lat => [110540, 111320 * Math.cos(lat * Math.PI / 180)];
  /* círculo como anel [lat, lng] (24 lados: erro de área abaixo de 1,2%) */
  function circulo(c, r, lados) { const n = lados || 24, out = []; for (let k = 0; k < n; k++) out.push(Geo.destino(c, k * 360 / n, r)); return out; }
  /* faixa de uma rua: um retângulo por trecho e um círculo em cada ponto (cantos redondos), juntados */
  function faixaRua(pts, larg) {
    const P = PC(); if (!P || !pts || pts.length < 2 || !(larg > 0)) return [];
    const h = larg / 2, pecas = [];
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], [ky, kx] = escala((a[0] + b[0]) / 2), dx = (b[1] - a[1]) * kx, dy = (b[0] - a[0]) * ky, L = Math.hypot(dx, dy);
      if (!(L > .01)) continue; const nx = -dy / L * h, ny = dx / L * h, o = [ny / ky, nx / kx];
      pecas.push([ln([[a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]], [b[0] - o[0], b[1] - o[1]], [a[0] - o[0], a[1] - o[1]]])]); }
    pts.forEach(p => pecas.push([ln(circulo(p, h, 16))]));
    return pecas.length ? P.union.apply(null, pecas) : [];
  }
  /* as ruas gravadas no talhão: geoRuas = [{ geo (linha codificada), larg }] */
  function ruasDe(t) { return (Array.isArray(t && t.geoRuas) ? t.geoRuas : []).map(r => ({ pts: r && typeof r.geo === 'string' ? (Geo.decodifica(r.geo)[0] || []) : [], larg: +(r && r.larg) > 0 ? Math.min(50, Math.max(2, +r.larg)) : LARG_PADRAO })) /* revisor 8: 2 a 50 m também no que vem de outro aparelho */.filter(r => r.pts.length >= 2); }
  /* o que não é cultivado: as ruas e o centro do pivô, juntados (multipolígono em [lng, lat]) */
  function cortes(ruas, centro) {
    const P = PC(); if (!P) return []; const g = [];
    (ruas || []).forEach(r => { const f = faixaRua(r.pts, r.larg); if (f.length) g.push(f); });
    if (centro && centro.c && centro.r > 0) g.push([[ln(circulo(centro.c, centro.r, 120))]]); /* v0.7.24: 120 lados (com 36, o miolo ficava em bicos ao afastar) */
    return g.length ? P.union.apply(null, g) : [];
  }
  /* área útil: an = anéis do desenho ([lat, lng]; cada anel é um pedaço). Devolve null quando não há o que descontar.
     { aneis: [[borda, furos...], ...], fora: [[borda, furos...], ...], m2: { desenho, util, fora } } (anéis em [lat, lng]) */
  function util(an, ruas, centro) {
    const P = PC(); if (!P || !an || !an.length) return null; const cs = cortes(ruas, centro); if (!cs.length) return null;
    try {
      const base = P.union.apply(null, an.filter(R => R.length > 2).map(R => [ln(R)])), u = P.difference(base, cs), f = P.intersection(base, cs);
      const cv = mp => mp.map(pg => pg.map(ll)).filter(pg => pg[0].length > 2), aneis = cv(u), fora = cv(f), d = base.reduce((s, pg) => s + m2pg(pg.map(ll)), 0);
      return { aneis, fora, m2: { desenho: d, util: aneis.reduce((s, pg) => s + m2pg(pg), 0), fora: fora.reduce((s, pg) => s + m2pg(pg), 0) } };
    } catch (e) { return null; }
  }
  /* v0.6.18 · ITEM 403: estradas do pivô inteiro (pv.ruas, riscadas no "Sem cultivo" de qualquer setor) e estradas nas divisas
     (pv.divisaM: largura; 0 ou vazio = sem). A estrada da divisa é uma linha do centro até um pouco depois da borda, com a largura
     inteira: cortada pelo setor, cada lado fica com a metade. Um setor que dá a volta inteira não tem divisa. */
  const largOk = v => (+v > 0 ? Math.min(50, Math.max(2, +v)) : LARG_PADRAO);
  function ruasDoPivo(pv) { return (Array.isArray(pv && pv.ruas) ? pv.ruas : []).map(r => ({ pts: r && typeof r.geo === 'string' ? (Geo.decodifica(r.geo)[0] || []) : [], larg: largOk(r && r.larg), pv: true })).filter(r => r.pts.length >= 2); }
  function divisas(c, R, r0, r1, larg) {
    if (!c || !(R > 0) || !(larg > 0)) return []; let a1 = r1; while (a1 <= r0) a1 += 360; if (a1 - r0 >= 359.5) return [];
    const L0 = largOk(larg); return [r0, r1].map(r => ({ pts: [c.slice(), Geo.destino(c, r, R + L0)], larg: L0, div: true }));
  }
  /* tudo o que corta um setor além das ruas dele: as estradas do pivô e as das divisas */
  function ruasSetor(pv, r0, r1) { if (!pv || !pv.centro) return []; const R = +(pv.raioM || pv.raio) || 0; return ruasDoPivo(pv).concat(+pv.divisaM > 0 ? divisas(pv.centro, R, r0, r1, +pv.divisaM) : []); }
  return { LARG_PADRAO, faixaRua, ruasDe, cortes, util, circulo, ruasDoPivo, divisas, ruasSetor };
})();

