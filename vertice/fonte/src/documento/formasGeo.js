/* Vértice Docs · Documento (v0.6.134, 0.7.3d): a geometria das formas do Word (a:prstGeom), pela definição do ECMA-376
   (presetShapeDefinitions.xml, Ecma International, dados em formasPresets.js). Conta as guias (gd) e monta o caminho SVG de cada
   forma no tamanho pedido. Só cálculo: sem tela. */
const GRAU = 60000;
const rad = (a) => (a / GRAU) * Math.PI / 180;

/** as variáveis que toda forma conhece (w, h, ss, hc, vc, cd4...) */
function basicas(w, h) {
  const ss = Math.min(w, h), ls = Math.max(w, h), v = { w, h, l: 0, t: 0, r: w, b: h, hc: w / 2, vc: h / 2, ss, ls, wd2: w / 2, hd2: h / 2,
    cd2: 10800000, cd4: 5400000, cd8: 2700000, '3cd4': 16200000, '3cd8': 8100000, '5cd8': 13500000, '7cd8': 18900000 };
  for (const k of [3, 4, 5, 6, 8, 10, 12, 16, 32]) { v['wd' + k] = w / k; v['hd' + k] = h / k; v['ssd' + k] = ss / k; }
  v.ssd2 = ss / 2; v.wd2 = w / 2; v.hd2 = h / 2;
  return v;
}

/** uma fórmula do ECMA ("*\/ h adj1 100000") com as variáveis de agora */
function conta(fmla, v) {
  const [op, ...a] = fmla.trim().split(/\s+/);
  const n = (x) => (x == null ? 0 : x in v ? v[x] : Number(x));
  const [x, y, z] = [n(a[0]), n(a[1]), n(a[2])];
  switch (op) {
    case 'val': return x;
    case '*/': return z ? (x * y) / z : 0;
    case '+-': return x + y - z;
    case '+/': return z ? (x + y) / z : 0;
    case '?:': return x > 0 ? y : z;
    case 'abs': return Math.abs(x);
    case 'at2': return (Math.atan2(y, x) * 180 / Math.PI) * GRAU;
    case 'cat2': return x * Math.cos(Math.atan2(z, y));
    case 'sat2': return x * Math.sin(Math.atan2(z, y));
    case 'cos': return x * Math.cos(rad(y));
    case 'sin': return x * Math.sin(rad(y));
    case 'tan': return x * Math.tan(rad(y));
    case 'max': return Math.max(x, y);
    case 'min': return Math.min(x, y);
    case 'mod': return Math.sqrt(x * x + y * y + z * z);
    case 'pin': return y < x ? x : y > z ? z : y;
    case 'sqrt': return Math.sqrt(Math.max(0, x));
    default: return 0;
  }
}

/** o caminho SVG da forma: def (de formasPresets.js), w e h (pt), adj: { adj1: 25000 } (os ajustes do arquivo).
    Devolve [{ d, fill: 'norm' | 'none' | 'darken' | 'darkenLess' | 'lighten' | 'lightenLess', stroke: bool }] e o retângulo do texto */
export function caminhosDaForma(def, w, h, adj = {}) {
  const v = basicas(w, h);
  for (const [k, f] of def.a || []) v[k] = adj[k] != null ? adj[k] : conta(f, v);
  for (const [k, f] of def.g || []) v[k] = conta(f, v);
  const n = (x) => (typeof x === 'number' ? x : x in v ? v[x] : Number(x) || 0);
  const out = (def.p || []).map((p) => {
    const kx = p.w ? w / p.w : 1, ky = p.h ? h / p.h : 1;
    let d = '', cx = 0, cy = 0;
    const pt = (x, y) => [n(x) * kx, n(y) * ky];
    for (const c of p.c) {
      if (c[0] === 'M') { [cx, cy] = pt(c[1], c[2]); d += `M${cx.toFixed(2)} ${cy.toFixed(2)}`; }
      else if (c[0] === 'L') { [cx, cy] = pt(c[1], c[2]); d += `L${cx.toFixed(2)} ${cy.toFixed(2)}`; }
      else if (c[0] === 'Q') { const [x1, y1] = pt(c[1], c[2]), [x2, y2] = pt(c[3], c[4]); d += `Q${x1.toFixed(2)} ${y1.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)}`; cx = x2; cy = y2; }
      else if (c[0] === 'C') { const [x1, y1] = pt(c[1], c[2]), [x2, y2] = pt(c[3], c[4]), [x3, y3] = pt(c[5], c[6]); d += `C${x1.toFixed(2)} ${y1.toFixed(2)} ${x2.toFixed(2)} ${y2.toFixed(2)} ${x3.toFixed(2)} ${y3.toFixed(2)}`; cx = x3; cy = y3; }
      else if (c[0] === 'Z') d += 'Z';
      else if (c[0] === 'A') {
        /* arcTo do ECMA: a elipse de raios wR e hR, do ângulo stAng (visto na elipse) andando swAng, a partir do ponto de agora */
        const wR = n(c[1]) * kx, hR = n(c[2]) * ky, st = n(c[3]), sw = n(c[4]);
        const ang = (a) => { const t = rad(a); return Math.atan2(wR * Math.sin(t), hR * Math.cos(t)); };
        const t1 = ang(st), t2 = ang(st + sw);
        const ox = cx - wR * Math.cos(t1), oy = cy - hR * Math.sin(t1);
        const ex = ox + wR * Math.cos(t2), ey = oy + hR * Math.sin(t2);
        if (!wR || !hR) { d += `L${ex.toFixed(2)} ${ey.toFixed(2)}`; cx = ex; cy = ey; continue; }
        const grande = Math.abs(sw) > 10800000 ? 1 : 0, sentido = sw > 0 ? 1 : 0;
        if (Math.abs(sw) >= 21600000 - 1) { /* volta inteira: duas metades (o SVG não fecha um arco de 360°) */
          const mx = ox + wR * Math.cos(t1 + Math.PI), my = oy + hR * Math.sin(t1 + Math.PI);
          d += `A${wR.toFixed(2)} ${hR.toFixed(2)} 0 1 ${sentido} ${mx.toFixed(2)} ${my.toFixed(2)}A${wR.toFixed(2)} ${hR.toFixed(2)} 0 1 ${sentido} ${cx.toFixed(2)} ${cy.toFixed(2)}`;
          continue;
        }
        d += `A${wR.toFixed(2)} ${hR.toFixed(2)} 0 ${grande} ${sentido} ${ex.toFixed(2)} ${ey.toFixed(2)}`;
        cx = ex; cy = ey;
      }
    }
    return { d, fill: p.f || 'norm', stroke: p.s !== 0 };
  });
  const r = def.r ? def.r.map((x) => n(x)) : [0, 0, w, h];
  return { caminhos: out, texto: { l: r[0], t: r[1], r: r[2], b: r[3] } };
}

/** clareia ou escurece a cor do preenchimento, como o Word faz nos caminhos "darken" e "lighten" */
export function corDoCaminho(hex, modo) {
  if (!hex || modo === 'norm' || modo === 'none') return hex;
  const k = { darken: 0.6, darkenLess: 0.8, lighten: 1.4, lightenLess: 1.2 }[modo] || 1;
  const c = hex.replace('#', ''), v = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16));
  const f = (x) => Math.max(0, Math.min(255, Math.round(k > 1 ? x + (255 - x) * (k - 1) : x * k)));
  return '#' + v.map((x) => f(x).toString(16).padStart(2, '0')).join('');
}
