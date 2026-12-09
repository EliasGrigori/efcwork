/* Vértice Docs · Documento (v0.6.168, 0.8.0d): a tinta do Word em InkML (word/ink/inkN.xml), lida e gravada.
   Lê o jeito do Word (contexto com os canais X, Y, F e T, a resolução de cada canal, os pincéis e os traços com diferenças
   ' e " e números colados como "12-3"); grava o nosso: X e Y em centésimos de milímetro (1000 por cm) e T em milissegundos.
   Pincel: caneta (ponta redonda), lápis (inkEffects = pencil) e marca-texto (ponta retangular com rasterOp = maskPen). */
export const NS_INK = 'http://www.w3.org/2003/InkML';
const at = (tag, nome) => { const m = new RegExp(`\\s${nome}="([^"]*)"`).exec(tag || ''); return m ? m[1] : null; };
const num = (v, pad = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : pad; };

/** os números de um traço do InkML: [[x, y, ...], ...] com as diferenças (' = 1.ª, " = 2.ª, ! = valor) já desfeitas */
export function decodificar(texto, canais = 2) {
  const pts = [], modo = new Array(canais).fill('!'), ult = new Array(canais).fill(0), vel = new Array(canais).fill(0);
  for (const bruto of String(texto || '').split(',')) {
    const toks = [...bruto.matchAll(/([!'"]?)\s*(-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?|[?*])/g)];
    if (!toks.length) continue;
    const p = [];
    for (let c = 0; c < canais; c++) {
      const t = toks[c];
      if (!t) { p.push(ult[c]); continue; }
      if (t[1]) modo[c] = t[1];
      if (t[2] === '?' || t[2] === '*') { p.push(ult[c]); continue; }
      const v = Number(t[2]);
      if (modo[c] === '!') { vel[c] = v - ult[c]; ult[c] = v; }
      else if (modo[c] === "'") { vel[c] = v; ult[c] += v; }
      else { vel[c] += v; ult[c] += vel[c]; }
      p.push(ult[c]);
    }
    pts.push(p);
  }
  return pts;
}

const PADRAO = { cor: '#000000', w: 0.05, h: 0.05, tipo: 'caneta', alfa: 1 };
function lerPincel(xml) {
  const b = { ...PADRAO };
  for (const m of xml.matchAll(/<inkml:brushProperty\b[^>]*>/g)) {
    const nome = at(m[0], 'name'), v = at(m[0], 'value'), u = at(m[0], 'units') || 'cm';
    const cm = (x) => (u === 'mm' ? num(x) / 10 : u === 'in' ? num(x) * 2.54 : u === 'pt' ? num(x) / 28.3465 : u === 'himetric' ? num(x) / 1000 : num(x));
    if (nome === 'width') b.w = cm(v); else if (nome === 'height') b.h = cm(v);
    else if (nome === 'color' && /^#?[0-9a-f]{6}$/i.test(v || '')) b.cor = '#' + v.replace('#', '').toUpperCase();
    else if (nome === 'transparency') b.alfa = 1 - num(v) / 255;
    else if (nome === 'tip') b.ponta = v;
    else if (nome === 'rasterOp') b.op = v;
    else if (nome === 'inkEffects') b.efeito = v;
  }
  b.tipo = b.op === 'maskPen' || (b.ponta === 'rectangle' && b.alfa < 1) ? 'marca' : b.efeito === 'pencil' ? 'lapis' : 'caneta';
  return b;
}

/** lê o InkML: { tracos: [{ pincel, pts: [[x, y, t]] em cm (t em ms ou null)] }] } */
export function lerInk(xml) {
  const s = String(xml || '');
  const pinceis = new Map(), contextos = new Map();
  for (const m of s.matchAll(/<inkml:brush\b([^>]*)(?:\/>|>([\s\S]*?)<\/inkml:brush>)/g)) pinceis.set(at(m[0], 'xml:id'), lerPincel(m[2] || ''));
  for (const m of s.matchAll(/<inkml:context\b([^>]*)>([\s\S]*?)<\/inkml:context>/g)) {
    const corpo = m[2], canais = [...((/<inkml:traceFormat\b[\s\S]*?<\/inkml:traceFormat>/.exec(corpo) || [''])[0]).matchAll(/<inkml:channel\b[^>]*>/g)].map((c) => ({ nome: at(c[0], 'name'), u: at(c[0], 'units') }));
    const res = {};
    for (const p of corpo.matchAll(/<inkml:channelProperty\b[^>]*>/g)) if (at(p[0], 'name') === 'resolution') res[at(p[0], 'channel')] = { v: num(at(p[0], 'value'), 1), u: at(p[0], 'units') || '' };
    const porCm = (c) => { const r = res[c]; if (!r) { const u = (canais.find((x) => x.nome === c) || {}).u; return u === 'cm' ? 1 : u === 'mm' ? 10 : u === 'in' ? 1 / 2.54 : 1000; } return /1\/mm/.test(r.u) ? r.v * 10 : /1\/in/.test(r.u) ? r.v / 2.54 : r.v; };
    contextos.set(at(m[0], 'xml:id'), { canais: canais.length ? canais.map((c) => c.nome) : ['X', 'Y'], kx: porCm('X'), ky: porCm('Y'), kt: res.T && /1\/s/.test(res.T.u) ? 1000 / res.T.v : 1 });
  }
  const ctx0 = contextos.values().next().value || { canais: ['X', 'Y'], kx: 1000, ky: 1000, kt: 1 }, br0 = pinceis.values().next().value || { ...PADRAO };
  const tracos = [];
  for (const m of s.matchAll(/<inkml:trace\b([^>]*)>([\s\S]*?)<\/inkml:trace>/g)) {
    const c = contextos.get((at(m[0], 'contextRef') || '').replace('#', '')) || ctx0, p = pinceis.get((at(m[0], 'brushRef') || '').replace('#', '')) || br0;
    const ix = c.canais.indexOf('X'), iy = c.canais.indexOf('Y'), it = c.canais.indexOf('T');
    const pts = decodificar(m[2], c.canais.length).map((v) => [v[ix < 0 ? 0 : ix] / c.kx, v[iy < 0 ? 1 : iy] / c.ky, it >= 0 ? v[it] * c.kt : null]);
    if (pts.length) tracos.push({ pincel: p, pts });
  }
  return { tracos };
}

/** a caixa dos traços em cm, com meia ponta de folga: { x, y, w, h } */
export function caixaDosTracos(tracos) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const t of tracos) {
    const f = Math.max(t.pincel.w, t.pincel.h) / 2;
    for (const [x, y] of t.pts) { x0 = Math.min(x0, x - f); y0 = Math.min(y0, y - f); x1 = Math.max(x1, x + f); y1 = Math.max(y1, y + f); }
  }
  return Number.isFinite(x0) ? { x: x0, y: y0, w: Math.max(0.01, x1 - x0), h: Math.max(0.01, y1 - y0) } : { x: 0, y: 0, w: 0.01, h: 0.01 };
}

const chave = (p) => [p.tipo, p.cor, p.w.toFixed(4), p.h.toFixed(4)].join('|');
/** grava o InkML (pts em cm; t em ms ou null) */
export function gravarInk(tracos, quando = new Date().toISOString().replace('Z', '')) {
  const pinceis = [], idx = new Map();
  for (const t of tracos) { const k = chave(t.pincel); if (!idx.has(k)) { idx.set(k, pinceis.length); pinceis.push(t.pincel); } }
  const comT = tracos.some((t) => t.pts.some((p) => p[2] != null));
  const canal = (n, u) => `<inkml:channel name="${n}" type="integer" units="${u}"/>`;
  const prop = (n, v, u) => `<inkml:channelProperty channel="${n}" name="resolution" value="${v}" units="${u}"/>`;
  const br = (p, i) => {
    const marca = p.tipo === 'marca';
    return `<inkml:brush xml:id="br${i}"><inkml:brushProperty name="width" value="${p.w.toFixed(5)}" units="cm"/><inkml:brushProperty name="height" value="${p.h.toFixed(5)}" units="cm"/>`
      + `<inkml:brushProperty name="color" value="${p.cor}"/>${marca ? '<inkml:brushProperty name="tip" value="rectangle"/><inkml:brushProperty name="rasterOp" value="maskPen"/>' : ''}`
      + `${p.tipo === 'lapis' ? '<inkml:brushProperty name="inkEffects" value="pencil"/>' : ''}<inkml:brushProperty name="ignorePressure" value="1"/><inkml:brushProperty name="fitToCurve" value="1"/></inkml:brush>`;
  };
  const corpo = tracos.map((t) => {
    const i = idx.get(chave(t.pincel));
    const v = t.pts.map((p) => `${Math.round(p[0] * 1000)} ${Math.round(p[1] * 1000)}${comT ? ' ' + Math.max(0, Math.round(p[2] || 0)) : ''}`).join(', ');
    return `<inkml:trace contextRef="#ctx0" brushRef="#br${i}">${v}</inkml:trace>`;
  }).join('');
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    + `<inkml:ink xmlns:inkml="${NS_INK}"><inkml:definitions><inkml:context xml:id="ctx0"><inkml:inkSource xml:id="inkSrc0"><inkml:traceFormat>${canal('X', 'cm')}${canal('Y', 'cm')}${comT ? canal('T', 'dev') : ''}</inkml:traceFormat>`
    + `<inkml:channelProperties>${prop('X', 1000, '1/cm')}${prop('Y', 1000, '1/cm')}${comT ? prop('T', 1, '1/dev') : ''}</inkml:channelProperties></inkml:inkSource><inkml:timestamp xml:id="ts0" timeString="${quando}"/></inkml:context>`
    + `${pinceis.map(br).join('')}</inkml:definitions>${corpo}</inkml:ink>`;
}
