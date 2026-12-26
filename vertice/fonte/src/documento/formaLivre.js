/* Vértice Docs · Documento (v0.6.256): o desenho à mão livre do Word (a:custGeom: os pontos vêm escritos no arquivo, em vez de um formato
   pronto). Antes aparecia como um retângulo. Devolve os caminhos do SVG no tamanho w × h, como caminhosDaForma. Sem DOM. */
const n2 = (x) => Math.round(x * 1000) / 1000;
export function caminhosLivres(spPr, w, h) {
  const g = (/<a:custGeom\b[\s\S]*?<\/a:custGeom>/.exec(spPr || '') || [''])[0], out = [];
  for (const p of g.matchAll(/<a:path\b([^>]*)>([\s\S]*?)<\/a:path>/g)) {
    const at = (k) => (new RegExp(`\\b${k}="([^"]*)"`).exec(p[1]) || [])[1], W = Number(at('w')) || w * 12700, H = Number(at('h')) || h * 12700, sx = W ? w / W : 1, sy = H ? h / H : 1 /* v0.6.263: linha deitada, sem altura */, nomes = { l: 0, t: 0, r: W, b: H, w: W, h: H, hc: W / 2, vc: H / 2 };
    const num = (v) => { const x = Number(v); return Number.isFinite(x) ? x : v in nomes ? nomes[v] : NaN; }, P = (x, y) => `${n2(x * sx)} ${n2(y * sy)}`; let d = '', cx = 0, cy = 0, ruim = false;
    for (const c of p[2].matchAll(/<a:(moveTo|lnTo|cubicBezTo|quadBezTo|arcTo|close)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/a:\1>)/g)) {
      const pts = [...(c[3] || '').matchAll(/<a:pt\b[^>]*\bx="([^"]*)"[^>]*\by="([^"]*)"/g)].map((q) => [num(q[1]), num(q[2])]); if (pts.some((q) => q.some(Number.isNaN))) { ruim = true; break; }
      if (c[1] === 'close') d += 'Z';
      else if (c[1] === 'arcTo') { const a = (k) => num((new RegExp(`\\b${k}="([^"]*)"`).exec(c[2]) || [])[1]), wR = a('wR'), hR = a('hR'), ini = (a('stAng') / 60000) * Math.PI / 180, sw = (a('swAng') / 60000) * Math.PI / 180; if ([wR, hR, ini, sw].some(Number.isNaN)) { ruim = true; break; } const ox = cx - wR * Math.cos(ini), oy = cy - hR * Math.sin(ini), k = Math.max(1, Math.ceil(Math.abs(sw) / (Math.PI / 2))); for (let j = 1; j <= k; j++) { cx = ox + wR * Math.cos(ini + (sw * j) / k); cy = oy + hR * Math.sin(ini + (sw * j) / k); d += `A${n2(wR * sx)} ${n2(hR * sy)} 0 0 ${sw > 0 ? 1 : 0} ${P(cx, cy)}`; } }
      else if (pts.length) { d += { moveTo: 'M', lnTo: 'L', cubicBezTo: 'C', quadBezTo: 'Q' }[c[1]] + pts.map((q) => P(...q)).join(' '); [cx, cy] = pts[pts.length - 1]; }
    }
    if (!ruim && /^M/.test(d)) out.push({ d, fill: at('fill') || 'norm', stroke: !/^(0|false)$/.test(at('stroke') || '1') });
  }
  return out.length ? out : null;
}
