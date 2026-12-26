/* Vértice Docs · Documento (v0.6.263): o desenho do Word em VML (w:pict e w:object).
   Os .docx que nasceram de um .doc antigo, os do LibreOffice e os objetos incorporados (Excel, equação do Editor antigo) guardam caixas de
   texto, formas, linhas, WordArt, grupos e fotos em VML. Nada disso aparecia na tela: a foto e o texto da caixa sumiam ao abrir.
   Aqui o VML vira, só para desenhar, o mesmo XML que o Word de hoje usa (wp:anchor ou wp:inline com wps, wpg ou pic). O arquivo não muda:
   ao salvar, o VML original sai como veio. */
import { filhos } from './docx/xmlBruto.js';
import { FORMAS } from './docx/formasMso.js';
import { geometriaFig, semTextoDasCaixas } from './figura.js';

const PT = 12700, UNI = { pt: PT, in: 914400, cm: 360000, mm: 36000, px: 9525, pc: 152400, pi: 152400, emu: 1 };
const FIGURAS = new Set(['v:shape', 'v:rect', 'v:roundrect', 'v:oval', 'v:line', 'v:polyline', 'v:arc', 'v:curve', 'v:image', 'v:group']);
const NOMES = { black: '000000', white: 'FFFFFF', red: 'FF0000', green: '008000', blue: '0000FF', yellow: 'FFFF00', lime: '00FF00', aqua: '00FFFF', cyan: '00FFFF', fuchsia: 'FF00FF', magenta: 'FF00FF', gray: '808080', grey: '808080', silver: 'C0C0C0', maroon: '800000', navy: '000080', olive: '808000', purple: '800080', teal: '008080', orange: 'FFA500', window: 'FFFFFF', windowtext: '000000', buttonface: 'F0F0F0', infobackground: 'FFFFE1', menu: 'F0F0F0' };
const TRACO = { dash: 'dash', dot: 'dot', dashdot: 'dashDot', longdash: 'lgDash', longdashdot: 'lgDashDot', longdashdotdot: 'lgDashDotDot', shortdash: 'sysDash', shortdot: 'sysDot', shortdashdot: 'sysDashDot', shortdashdotdot: 'sysDashDotDot', '1 1': 'sysDot', '3 1': 'sysDash', '1 2': 'dot' };
const PONTA = { block: 'triangle', classic: 'stealth', diamond: 'diamond', oval: 'oval', open: 'arrow' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const at = (abre, n) => { const m = new RegExp(`\\s${n}="([^"]*)"`).exec(abre || ''); return m ? m[1].replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(x?)([0-9a-fA-F]+);/g, (q, x, c) => String.fromCodePoint(parseInt(c, x ? 16 : 10))).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') : null; };
const sim = (v, pad) => (v == null ? pad : /^(t|true|1)$/i.test(v));
const estiloDe = (abre) => { const m = {}; for (const x of (at(abre, 'style') || '').split(';')) { const i = x.indexOf(':'); if (i > 0) m[x.slice(0, i).trim().toLowerCase()] = x.slice(i + 1).trim(); } return m; };
/** medida → EMU (sem unidade: pixel; dentro de grupo, a unidade do grupo) */
const med = (v, semUni = 9525) => { const m = /^\s*(-?[\d.]+(?:e-?\d+)?)\s*([a-z]*)/i.exec(v || ''); return m ? Number(m[1]) * (UNI[m[2].toLowerCase()] ?? semUni) : 0; };
/** fração: "0.2", "20%" ou "13107f" (em 65536 avos) */
const fra = (v, pad = 0) => { const m = /^\s*(-?[\d.]+)\s*(f|%)?/.exec(v || ''); return m ? Number(m[1]) / (m[2] === 'f' ? 65536 : m[2] ? 100 : 1) : pad; };
function cor(v, pad) {
  if (!v) return pad; const s = v.trim().split(/\s+/)[0], h = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(s); if (h) return (h[1].length === 3 ? [...h[1]].map((c) => c + c).join('') : h[1]).toUpperCase();
  const r = /^rgb\((\d+),(\d+),(\d+)\)/i.exec(v.replace(/\s/g, '')); if (r) return r.slice(1).map((x) => (+x).toString(16).padStart(2, '0')).join('').toUpperCase(); return NOMES[s.toLowerCase()] || pad;
}
const solida = (c, o = 1) => `<a:solidFill><a:srgbClr val="${c}">${o < 1 ? `<a:alpha val="${Math.round(o * 100000)}"/>` : ''}</a:srgbClr></a:solidFill>`;

/** o caminho livre do VML ("m0,0l100,50xe") → pathLst; null quando usa conta ou arco (fica o retângulo) */
function caminho(path, tam, pontos = null) {
  let x = '', px = 0, py = 0, fecha = false; const w = Math.max(1, tam[0]), h = Math.max(1, tam[1]), P = (a, b) => { px = a; py = b; return `<a:pt x="${Math.round(a)}" y="${Math.round(b)}"/>`; };
  if (pontos) { pontos.forEach(([a, b], i) => { x += i ? `<a:lnTo>${P(a, b)}</a:lnTo>` : `<a:moveTo>${P(a, b)}</a:moveTo>`; }); const [a, z] = [pontos[0], pontos[pontos.length - 1]]; fecha = pontos.length > 2 && Math.hypot(a[0] - z[0], a[1] - z[1]) < 2; } else {
    if (!path || /[@#]/.test(path)) return null;
    for (const m of path.toLowerCase().matchAll(/(wa|wr|at|ar|ae|al|qx|qy|qb|nf|ns|ha|hb|hc|hd|he|hf|hg|hh|hi|m|l|c|x|e|t|r|v)([^a-z]*)/g)) {
      const op = m[1], q = m[2].trim(), n = q ? q.split(/\s*,\s*|\s+(?=-?[\d.])/).map((k) => Number(k) || 0) : [];
      if (op === 'm' || op === 't') { const [a = 0, b = 0] = n; x += `<a:moveTo>${op === 't' ? P(px + a, py + b) : P(a, b)}</a:moveTo>`; } else if (op === 'l' || op === 'r') for (let i = 0; i < n.length; i += 2) x += `<a:lnTo>${op === 'r' ? P(px + n[i], py + (n[i + 1] || 0)) : P(n[i], n[i + 1] || 0)}</a:lnTo>`;
      else if (op === 'c' || op === 'v') for (let i = 0; i + 1 < n.length; i += 6) { const [bx, by] = op === 'v' ? [px, py] : [0, 0]; x += `<a:cubicBezTo>${[0, 2, 4].map((k) => P(bx + (n[i + k] || 0), by + (n[i + k + 1] || 0))).join('')}</a:cubicBezTo>`; } else if (op === 'x') { x += '<a:close/>'; fecha = true; } else if (op === 'e' || op === 'nf' || op === 'ns' || /^h/.test(op)) continue; else return null;
    }
  }
  return /^<a:moveTo>/.test(x) && x.includes('lnTo') | x.includes('cubicBezTo') ? { x: `<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${Math.round(w)}" h="${Math.round(h)}">${x}</a:path></a:pathLst></a:custGeom>`, fecha } : null;
}

function converter(bruto) {
  let id = 5000, perde = false /* v0.6.273: aparece, mas mudar para o formato novo perderia a forma */; const tipos = new Map(), soltas = [];
  for (const m of bruto.matchAll(/<v:shapetype\b[^>]*>/g)) tipos.set(at(m[0], 'id'), { abre: m[0] }); /* também os declarados dentro do grupo */
  const raiz = filhos(bruto).flatMap((f) => (/^w:(pict|object)$/.test(f.nome) ? [f] : f.vazio ? [] : filhos(bruto, f.dentroIni, f.dentroFim).filter((x) => /^w:(pict|object)$/.test(x.nome))));
  for (const r of raiz) if (!r.vazio) for (const f of filhos(bruto, r.dentroIni, r.dentroFim)) if (FIGURAS.has(f.nome)) soltas.push(f);
  const dentroDe = (f) => (f.vazio ? [] : filhos(bruto, f.dentroIni, f.dentroFim)), filho = (l, n) => l.find((x) => x.nome === n);
  const numeroDoTipo = (f) => { const t = at(f.abre, 'type'); const k = t && tipos.get(t.replace(/^#/, '')); return Number((k && at(k.abre, 'o:spt')) || (/_t(\d+)$/.exec(t || '') || [])[1] || at(f.abre, 'o:spt') || 0); };
  const xf = (e, q, giro = 0) => { const g = giro || (/fd$/.test(e.rotation || '') ? parseFloat(e.rotation) / 65536 : parseFloat(e.rotation) || 0), v = (e.flip || '').toLowerCase(); return `<a:xfrm${g ? ` rot="${Math.round((((g % 360) + 360) % 360) * 60000)}"` : ''}${v.includes('x') || q.fh ? ' flipH="1"' : ''}${v.includes('y') || q.fv ? ' flipV="1"' : ''}><a:off x="${Math.round(q.x)}" y="${Math.round(q.y)}"/><a:ext cx="${Math.max(0, Math.round(q.w))}" cy="${Math.max(0, Math.round(q.h))}"/>`; };
  /* o contorno e o preenchimento: o atributo, o elemento de dentro e o que o tipo da forma já diz */
  function linha(f, l, pad = true) {
    const s = filho(l, 'v:stroke'), T = tipos.get((at(f.abre, 'type') || '').replace(/^#/, '')), tem = sim(s && at(s.abre, 'on'), sim(at(f.abre, 'stroked'), T ? sim(at(T.abre, 'stroked'), pad) : pad && numeroDoTipo(f) !== 75)); if (!tem) return '<a:ln><a:noFill/></a:ln>';
    const w = Math.round(med((s && at(s.abre, 'weight')) || at(f.abre, 'strokeweight') || '0.75pt', PT)), t = s && TRACO[(at(s.abre, 'dashstyle') || '').toLowerCase()], a = s && PONTA[at(s.abre, 'startarrow')], z = s && PONTA[at(s.abre, 'endarrow')];
    return `<a:ln w="${w || 9525}"${s && /thin/i.test(at(s.abre, 'linestyle') || '') ? ' cmpd="dbl"' : ''}>${solida(cor((s && at(s.abre, 'color')) || at(f.abre, 'strokecolor'), '000000'), s ? fra(at(s.abre, 'opacity'), 1) : 1)}${t ? `<a:prstDash val="${t}"/>` : ''}${a ? `<a:headEnd type="${a}"/>` : ''}${z ? `<a:tailEnd type="${z}"/>` : ''}</a:ln>`;
  }
  function fundo(f, l) {
    const p = filho(l, 'v:fill'), T = tipos.get((at(f.abre, 'type') || '').replace(/^#/, '')); if (!sim(p && at(p.abre, 'on'), sim(at(f.abre, 'filled'), T ? sim(at(T.abre, 'filled'), true) : numeroDoTipo(f) !== 75))) return '<a:noFill/>';
    const c1 = cor((p && at(p.abre, 'color')) || at(f.abre, 'fillcolor'), 'FFFFFF'), o = fra((p && at(p.abre, 'opacity')) || at(f.abre, 'opacity'), 1);
    if (p && /^gradient/.test(at(p.abre, 'type') || '')) { const c2 = cor(at(p.abre, 'color2'), 'FFFFFF'), ang = ((90 - fra(at(p.abre, 'angle'), 0)) % 360 + 360) % 360, meio = fra(at(p.abre, 'focus'), 0), o2 = fra(at(p.abre, 'o:opacity2'), 1), tr = (v) => (v < 1 ? `<a:alpha val="${Math.round(v * 100000)}"/>` : ''), gs = (k, c, s = c === c2 ? o2 : o) => `<a:gs pos="${k}"><a:srgbClr val="${c}">${tr(s)}</a:srgbClr></a:gs>`; /* v0.6.273: com a transparência */ return `<a:gradFill><a:gsLst>${Math.abs(meio) === 0.5 ? gs(0, meio > 0 ? c1 : c2) + gs(50000, meio > 0 ? c2 : c1) + gs(100000, meio > 0 ? c1 : c2) : meio === 1 ? gs(0, c1) + gs(100000, c2) : gs(0, c2) + gs(100000, c1) /* v0.6.273: saía de ponta-cabeça (conferido com o par que o próprio Word grava) */}</a:gsLst><a:lin ang="${Math.round(ang * 60000)}" scaled="0"/></a:gradFill>`; }
    return solida(c1, o);
  }
  function sombra(l) { /* v0.6.273: a sombra da forma também aparece */
    const s = filho(l, 'v:shadow'); if (!s || !sim(at(s.abre, 'on'), false)) return ''; const [x = 25400, y = 25400] = (at(s.abre, 'offset') || '2pt,2pt').split(',').map((k) => med(k, PT)), d = Math.hypot(x, y), g = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
    return `<a:effectLst><a:outerShdw dist="${Math.round(d)}" dir="${Math.round(g * 60000)}" algn="tl" rotWithShape="0"><a:srgbClr val="${cor(at(s.abre, 'color'), '808080')}"><a:alpha val="${Math.round(fra(at(s.abre, 'opacity'), 1) * 100000)}"/></a:srgbClr></a:outerShdw></a:effectLst>`;
  }
  function pic(f, l, e, q) {
    const im = filho(l, 'v:imagedata') || f, r = at(im.abre, 'r:id') || at(im.abre, 'r:embed') || at(im.abre, 'o:relid'); if (!r) return '';
    const c = [['cropleft', 'l'], ['croptop', 't'], ['cropright', 'r'], ['cropbottom', 'b']].map(([k, n]) => [n, Math.round(fra(at(im.abre, k)) * 100000)]).filter(([, v]) => v), n = ++id, ln = linha(f, l, false);
    return `<pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="Imagem ${n}" descr="${esc(at(f.abre, 'alt') || '')}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${r}">${sim(at(im.abre, 'grayscale'), false) ? '<a:grayscl/>' : ''}</a:blip>${c.length ? `<a:srcRect${c.map(([k, v]) => ` ${k}="${v}"`).join('')}/>` : ''}<a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr>${xf(e, q)}</a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>${ln.includes('noFill') ? '' : ln}</pic:spPr></pic:pic>`;
  }
  function wsp(f, l, e, q) {
    const n = ++id, spt = numeroDoTipo(f), T = tipos.get((at(f.abre, 'type') || '').replace(/^#/, '')), tx = filho(l, 'v:textbox'), arte = filho(l, 'v:textpath'), str = arte && at(arte.abre, 'string');
    const g0 = f.nome === 'v:roundrect' ? { x: `<a:prstGeom prst="roundRect"><a:avLst><a:gd name="adj" fmla="val ${Math.round(Math.min(0.5, fra(at(f.abre, 'arcsize'), 0.2)) * 100000)}"/></a:avLst></a:prstGeom>`, fecha: true } : f.nome === 'v:oval' ? { p: 'ellipse', fecha: true } : f.nome === 'v:line' ? { p: 'line' } : f.nome === 'v:arc' ? { p: 'arc' }
      : f.nome === 'v:polyline' ? q.pontos && caminho('', [q.w, q.h], q.pontos) : f.nome === 'v:shape' && !FORMAS[spt] && spt !== 202 && spt !== 75 ? caminho(at(f.abre, 'path') || (T && at(T.abre, 'path')), (at(f.abre, 'coordsize') || (T && at(T.abre, 'coordsize')) || '1000,1000').split(/[, ]+/).map(Number)) : null;
    const g = str != null ? { p: 'rect', fecha: true } : g0 || { p: FORMAS[spt] || 'rect', fecha: ![20, 32, 33, 34, 35, 36, 37, 38, 39, 40].includes(spt) }, aj = g.x || str != null || g0 ? [] : ajustes(spt, at(f.abre, 'adj'), q.w, q.h), geo = g.x || `<a:prstGeom prst="${g.p}">${aj && aj.length ? `<a:avLst>${aj.map((v, k) => `<a:gd name="adj${aj.length > 1 || spt === 34 || spt === 38 ? k + 1 : ''}" fmla="val ${v}"/>`).join('')}</a:avLst>` : '<a:avLst/>'}</a:prstGeom>`;
    const umaLinha = str != null && !/[\r\n]/.test(str.trim()), jeito = umaLinha ? WARP[spt - 136] || 'Plain' : ''; if (str != null && ((spt > 136 && spt < 176 && (!umaLinha || at(f.abre, 'adj'))))) perde = true; /* curva ajustada à mão, ou de várias linhas */
    if (!aj || f.nome === 'v:curve' || (f.nome === 'v:arc' && /\s(?:start|end)angle=/i.test(f.abre)) || (f.nome === 'v:polyline' && !g0) || (f.nome === 'v:shape' && str == null && !g0 && !FORMAS[spt] && spt !== 202 && spt !== 75)) perde = true;
    let dentro = '', corpo = '', vert = 'horz', anc = { middle: 'ctr', bottom: 'b', 'middle-center': 'ctr', 'bottom-center': 'b' }[e['v-text-anchor']] || 't', ins = [91440, 45720, 91440, 45720];
    if (str != null && str.trim()) { /* WordArt: o texto estica até encher a forma; a letra sai do tamanho dela */
      const ea = estiloDe(arte.abre), ls = str.split(/\r\n?|\n/), h = q.h / PT, w = q.w / PT, pt = Math.max(6, Math.min(400, Math.floor(Math.min((h * 0.78) / ls.length, w / (0.58 * Math.max(1, ...ls.map((x) => x.length))))))), letra = (ea['font-family'] || '').replace(/["']/g, '').split(',')[0], pf = filho(l, 'v:fill'), o = fra(pf && at(pf.abre, 'opacity'), 1), c = cor(at(f.abre, 'fillcolor'), '000000'), cc = o < 1 ? [0, 2, 4].map((k) => Math.round(parseInt(c.slice(k, k + 2), 16) * o + 255 * (1 - o)).toString(16).padStart(2, '0')).join('') : c;
      dentro = `<wps:txbx><w:txbxContent>${ls.map((x) => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr>${letra ? `<w:rFonts w:ascii="${esc(letra)}" w:hAnsi="${esc(letra)}"/>` : ''}${/bold/.test(ea['font-weight'] || '') ? '<w:b/>' : ''}${/italic/.test(ea['font-style'] || '') ? '<w:i/>' : ''}<w:color w:val="${cc}"/><w:sz w:val="${pt * 2}"/></w:rPr><w:t xml:space="preserve">${esc(x)}</w:t></w:r></w:p>`).join('')}</w:txbxContent></wps:txbx>`; anc = 'ctr'; ins = [0, 0, 0, 0];
    } else if (tx) {
      const c = dentroDe(tx).find((x) => x.nome === 'w:txbxContent'), et = estiloDe(tx.abre), i = at(tx.abre, 'inset'); if (i) i.split(',').forEach((v, k) => { if (v.trim()) ins[k] = Math.max(0, Math.round(med(v, PT))); });
      if (c && !c.vazio) dentro = `<wps:txbx><w:txbxContent>${bruto.slice(c.dentroIni, c.dentroFim)}</w:txbxContent></wps:txbx>`; if (/vertical/.test(et['layout-flow'] || '')) vert = /bottom-to-top/.test(et['mso-layout-flow-alt'] || '') ? 'vert270' : 'vert'; if (/^t/.test(et['mso-fit-shape-to-text'] || '')) corpo = '<a:spAutoFit/>';
    }
    return `<wps:wsp><wps:cNvPr id="${n}" name="Forma ${n}"/><wps:cNvSpPr${spt === 202 ? ' txBox="1"' : ''}/><wps:spPr>${xf(e, q)}</a:xfrm>${geo}${str != null || !g.fecha ? '<a:noFill/>' : fundo(f, l)}${str != null ? '<a:ln><a:noFill/></a:ln>' : linha(f, l) + sombra(l)}</wps:spPr>${dentro}<wps:bodyPr rot="0" vert="${vert}" wrap="square" lIns="${ins[0]}" tIns="${ins[1]}" rIns="${ins[2]}" bIns="${ins[3]}" anchor="${anc}">${jeito ? `<a:prstTxWarp prst="text${jeito}"><a:avLst/></a:prstTxWarp>` : ''}${corpo}</wps:bodyPr></wps:wsp>`;
  }
  /* onde a figura está: { x, y, w, h } em EMU; u: a unidade sem nome (dentro do grupo, a escala dele) */
  function lugar(f, e, u = null) {
    const par = (v) => (v || '0,0').split(',').map((k) => (u ? Number.parseFloat(k) || 0 : med(k)));
    if (f.nome === 'v:line') { const [a, b] = par(at(f.abre, 'from')), [c, d] = par(at(f.abre, 'to')); return { x: Math.min(a, c), y: Math.min(b, d), w: Math.abs(c - a), h: Math.abs(d - b), fh: c < a, fv: d < b }; }
    if (f.nome === 'v:polyline') { const n = (at(f.abre, 'points') || '').split(/[\s,]+/).filter(Boolean).map((k) => (u ? parseFloat(k) || 0 : med(k, PT))), ps = []; for (let i = 0; i + 1 < n.length; i += 2) ps.push([n[i], n[i + 1]]); if (ps.length > 1) { const x = Math.min(...ps.map((k) => k[0])), y = Math.min(...ps.map((k) => k[1])); return { x, y, w: Math.max(...ps.map((k) => k[0])) - x, h: Math.max(...ps.map((k) => k[1])) - y, pontos: ps.map(([a, b]) => [a - x, b - y]) }; } }
    const n = (v) => (u && /^-?[\d.]+$/.test((v || '').trim()) ? Number(v) : med(v)); return { x: n(e.left) + n(e['margin-left']), y: n(e.top) + n(e['margin-top']), w: n(e.width), h: n(e.height) };
  }
  const uma = (f, q, solta) => { const l = dentroDe(f), e = estiloDe(f.abre); return f.nome === 'v:group' ? grupo(f, l, e, q, solta) : filho(l, 'v:imagedata') && !filho(l, 'v:textbox') || f.nome === 'v:image' ? pic(f, l, e, q) : wsp(f, l, e, q); };
  function grupo(f, l, e, q, solta) {
    const [ox, oy] = (at(f.abre, 'coordorigin') || '0,0').split(/[, ]+/).map(Number), [cw, ch] = (at(f.abre, 'coordsize') || '1000,1000').split(/[, ]+/).map(Number), sx = q.w / (cw || 1), sy = q.h / (ch || 1), tag = solta ? 'wpg:wgp' : 'wpg:grpSp', n = ++id;
    const uniao = [q.w, q.h, 0, 0], fs = l.filter((x) => FIGURAS.has(x.nome)).map((x) => { const p = lugar(x, estiloDe(x.abre), true), X = (p.x - (ox || 0)) * sx, Y = (p.y - (oy || 0)) * sy; uniao[0] = Math.min(uniao[0], X); uniao[1] = Math.min(uniao[1], Y); uniao[2] = Math.max(uniao[2], X + p.w * sx); uniao[3] = Math.max(uniao[3], Y + p.h * sy); return uma(x, { ...p, x: (p.x - (ox || 0)) * sx, y: (p.y - (oy || 0)) * sy, w: p.w * sx, h: p.h * sy, pontos: p.pontos && p.pontos.map(([a, b]) => [a * sx, b * sy]) }, false); }).join('');
    /* v0.6.273: o que o grupo tem não chega às beiradas dele (Tela de Desenho): vai um quadro invisível do tamanho todo, senão o LibreOffice estica o conteúdo */
    const vazio = solta && (uniao[0] > q.w * 0.1 || uniao[1] > q.h * 0.1 || uniao[2] < q.w * 0.9 || uniao[3] < q.h * 0.9) ? `<wps:wsp><wps:cNvPr id="${++id}" name="Fundo ${id}"/><wps:cNvSpPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round(q.w)}" cy="${Math.round(q.h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></wps:spPr><wps:bodyPr/></wps:wsp>` : '';
    return `<${tag}>${solta ? '' : `<wpg:cNvPr id="${n}" name="Grupo ${n}"/>`}<wpg:cNvGrpSpPr/><wpg:grpSpPr>${xf(e, q)}<a:chOff x="0" y="0"/><a:chExt cx="${Math.round(q.w)}" cy="${Math.round(q.h)}"/></a:xfrm></wpg:grpSpPr>${vazio}${fs}</${tag}>`;
  }
  const saida = soltas.map((f) => {
    const e = estiloDe(f.abre), l = dentroDe(f), G = geometriaFig(), q = lugar(f, e), solta = /absolute|relative/.test(e.position || ''), regra = sim(at(f.abre, 'o:hr'), false);
    if (regra) { const p = Number(at(f.abre, 'o:hrpct')); q.w = G.largura * PT * (p > 0 ? p / 1000 : 1); q.h = Math.max(q.h, PT); } /* a Linha Horizontal do Word */
    for (const [k, d, base] of [['w', 'width', { page: G.larguraPag, margin: G.largura }], ['h', 'height', { page: G.alturaPag, margin: G.alturaPag - G.cima - G.baixo }]]) { const p = parseFloat(e[`mso-${d}-percent`]); if (p > 0) { const b = base[e[`mso-${d}-relative`] || 'page']; if (b > 0) q[k] = (b * PT * p) / 1000; } }
    if (!(q.w > 0 || q.h > 0)) return ''; const w10 = filho(l, 'w10:wrap'), wt = w10 ? at(w10.abre, 'type') : null, lado = { left: 'left', right: 'right', largest: 'largest' }[w10 && at(w10.abre, 'side')] || 'bothSides', z = parseInt(e['z-index'], 10) || 0, atras = z < 0;
    const ehPic = f.nome !== 'v:group' && (filho(l, 'v:imagedata') && !filho(l, 'v:textbox') || f.nome === 'v:image'), tipo = f.nome === 'v:group' ? 'wpg' : ehPic ? 'pic' : 'wps', corpo = uma(f, { ...q, x: 0, y: 0 }, true); if (!corpo) return '';
    const n = ++id, graf = `<a:graphic><a:graphicData uri="${{ wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape', wpg: 'http://schemas.microsoft.com/office/word/2010/wordprocessingGroup', pic: 'http://schemas.openxmlformats.org/drawingml/2006/picture' }[tipo]}">${corpo}</a:graphicData></a:graphic>`, ext = `<wp:extent cx="${Math.round(q.w)}" cy="${Math.round(q.h)}"/>`, doc = `<wp:docPr id="${n}" name="Desenho ${n}" descr="${esc(at(f.abre, 'alt') || '')}"${e.visibility === 'hidden' ? ' hidden="1"' : ''}/>`;
    if (!solta || regra) return `<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">${ext}${doc}${graf}</wp:inline></w:drawing>`;
    const eixo = (tag, dir, rels, anc, pad, off) => { const a = { left: 'left', center: 'center', right: 'right', inside: 'inside', outside: 'outside', top: 'top', bottom: 'bottom' }[e[`mso-position-${dir}`]], r = rels[e[`mso-position-${dir}-relative`] || (w10 && at(w10.abre, anc))] || pad, pc = parseFloat(e[`mso-${dir === 'horizontal' ? 'left' : 'top'}-percent`]); return `<wp:position${tag} relativeFrom="${r}">${a ? `<wp:align>${a}</wp:align>` : `<wp:posOffset>${Math.round(pc > 0 ? ((dir === 'horizontal' ? (r === 'page' ? G.larguraPag : G.largura) : r === 'page' ? G.alturaPag : G.alturaPag - G.cima - G.baixo) * PT * pc) / 1000 : off)}</wp:posOffset>`}</wp:position${tag}>`; };
    const d = (k, pad) => Math.round(e['mso-wrap-distance-' + k] ? med(e['mso-wrap-distance-' + k], PT) : pad), quebra = wt === 'square' ? `<wp:wrapSquare wrapText="${lado}"/>` : wt === 'tight' ? `<wp:wrapTight wrapText="${lado}"/>` : wt === 'through' ? `<wp:wrapThrough wrapText="${lado}"/>` : wt === 'topAndBottom' ? '<wp:wrapTopAndBottom/>' : '<wp:wrapNone/>';
    return `<w:drawing><wp:anchor distT="${d('top', 0)}" distB="${d('bottom', 0)}" distL="${d('left', 114300)}" distR="${d('right', 114300)}" simplePos="0" relativeHeight="${atras ? 1000 : 251658240 + (z % 100000)}" behindDoc="${atras ? 1 : 0}" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/>${eixo('H', 'horizontal', { page: 'page', margin: 'margin', text: 'column', char: 'character', 'left-margin-area': 'leftMargin', 'right-margin-area': 'rightMargin' }, 'anchorx', 'column', q.x)}${eixo('V', 'vertical', { page: 'page', margin: 'margin', text: 'paragraph', line: 'line', 'top-margin-area': 'topMargin', 'bottom-margin-area': 'bottomMargin' }, 'anchory', 'paragraph', q.y)}${ext}${quebra}${doc}${graf}</wp:anchor></w:drawing>`;
  }).filter(Boolean); if (perde) saida.perde = true; return saida;
}

const cache = new Map(); let larg = 0; /* o tamanho em porcentagem depende da folha */
/* ---------- v0.6.273 (0.8.69): editar o desenho antigo ----------
   Ao abrir, o trecho com UM desenho em VML entra no editor já no formato do Word de hoje, e tudo o que serve para as formas e imagens novas (mover, tamanho,
   cor, contorno, texto, giro, ordem, agrupar, excluir) serve para ele. O original vai junto (attrs.velho, esquema.js): se a pessoa não mudar o desenho, o
   arquivo leva o VML como veio, letra por letra. O que não tem equivalente seguro continua só para ver: objeto incorporado, linha horizontal, tamanho em
   porcentagem da folha, fundo com foto, 3D, link na forma, caixas ligadas uma na outra, forma com conta própria e trecho com mais de um desenho. */
const NS = { mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006', wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape', wpg: 'http://schemas.microsoft.com/office/word/2010/wordprocessingGroup', wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', a: 'http://schemas.openxmlformats.org/drawingml/2006/main', pic: 'http://schemas.openxmlformats.org/drawingml/2006/picture', r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships' };
const SO_VER = /<w:(?:object|control)\b|<o:OLEObject\b|<mc:AlternateContent\b|\so:hr="(?:t|true|1)"|mso-(?:width|height|left|top)-percent:\s*[1-9]|mso-next-textbox|<v:(?:shape|rect|roundrect|oval|line|polyline|arc|curve|image|group)\b[^>]*\shref="|<v:fill\b[^>]*\s(?:r:id|o:relid)="|<o:extrusion\b[^>]*\son="(?:t|true|1)"/;
const POLIGONO = '<wp:wrapPolygon edited="0"><wp:start x="0" y="0"/><wp:lineTo x="0" y="21600"/><wp:lineTo x="21600" y="21600"/><wp:lineTo x="21600" y="0"/><wp:lineTo x="0" y="0"/></wp:wrapPolygon>';
/** o número do desenho no documento: sai do próprio trecho, para dar o mesmo em todo aparelho que abrir o arquivo */
const numeroDo = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return 1000000 + ((h >>> 0) % 2000000000); };
/** o que está escrito nas caixas sai da conta (não muda) e volta depois */
function semOsTextos(x, fazer) {
  const guardados = []; let fora = '', i = 0, prof = 0;
  for (const m of x.matchAll(/<(\/?)w:txbxContent\b[^>]*?(\/?)>/g)) { if (m[2]) continue; if (!m[1]) { if (prof++ === 0) { fora += x.slice(i, m.index); i = m.index; } } else if (--prof === 0) { guardados.push(x.slice(i, m.index + m[0].length)); fora += `<caixa n="${guardados.length - 1}"/>`; i = m.index + m[0].length; } }
  return fazer(fora + x.slice(i)).replace(/<caixa n="(\d+)"\/>/g, (m, k) => guardados[+k]);
}
/** o trecho <w:r> no formato do Word de hoje, pronto para editar; null quando o desenho só dá para ver */
export function vmlParaEditar(bruto) {
  if (!/^<w:r[\s>]/.test(bruto) || SO_VER.test(semTextoDasCaixas(bruto))) return null; const i = bruto.indexOf('<w:pict'), f = bruto.lastIndexOf('</w:pict>'); if (i < 0 || f < i) return null;
  const antes = bruto.slice(0, i), depois = bruto.slice(f + 9); if (!/^\s*<\/w:r>$/.test(depois) || /<w:(?:t|tab|br|sym|drawing|fldChar|instrText|delText|noBreakHyphen)\b/.test(antes)) return null;
  const l = desenhosDoVml(bruto); if (l.length !== 1 || l.perde) return null;
  const base = numeroDo(bruto), novos = new Map(), id = (k) => { if (!novos.has(k)) novos.set(k, base + novos.size); return novos.get(k); };
  const x = semOsTextos(l[0], (s) => s.replace(/<(wp:docPr|wps:cNvPr|wpg:cNvPr|pic:cNvPr) id="(\d+)" name="(\S+) \d+"/g, (m, t, k, nome) => `<${t} id="${id(k)}" name="${nome} antigo${novos.size > 1 ? ' ' + novos.size : ''}"`)
    .replace(/<wp:(anchor|inline) /, `<wp:$1 xmlns:wp="${NS.wp}" `).replace('<a:graphic>', `<a:graphic xmlns:a="${NS.a}">`).replace(/<pic:pic>/g, `<pic:pic xmlns:pic="${NS.pic}">`).replace(/<a:blip r:embed=/g, `<a:blip xmlns:r="${NS.r}" r:embed=`)
    .replace(/<wp:(wrapTight|wrapThrough) ([^>]*)\/>/, `<wp:$1 $2>${POLIGONO}</wp:$1>`).replace(/(<wp:extent [^>]*\/>)/, '$1<wp:effectExtent l="0" t="0" r="0" b="0"/>').replace(/(<wp:docPr\b[^>]*\/>)/, '$1<wp:cNvGraphicFramePr/>'));
  const req = /<wpg:wgp\b/.test(x) ? 'wpg' : /<wps:wsp\b/.test(x) ? 'wps' : '';
  return antes + (req ? `<mc:AlternateContent xmlns:mc="${NS.mc}"><mc:Choice xmlns:wps="${NS.wps}" xmlns:wpg="${NS.wpg}" Requires="${req}">${x}</mc:Choice></mc:AlternateContent>` : x) + depois;
}

/** o jeito do WordArt antigo (o número da forma) no Word de hoje */
const WARP = ['Plain', 'Stop', 'Triangle', 'TriangleInverted', 'Chevron', 'ChevronInverted', 'RingInside', 'RingOutside', 'ArchUp', 'ArchDown', 'Circle', 'Button', 'ArchUpPour', 'ArchDownPour', 'CirclePour', 'ButtonPour', 'CurveUp', 'CurveDown', 'CascadeUp', 'CascadeDown', 'Wave1', 'Wave2', 'DoubleWave1', 'Wave4', 'Inflate', 'Deflate', 'InflateBottom', 'DeflateBottom', 'InflateTop', 'DeflateTop', 'DeflateInflate', 'DeflateInflateDeflate', 'FadeRight', 'FadeLeft', 'FadeUp', 'FadeDown', 'SlantUp', 'SlantDown', 'CanUp', 'CanDown'];
/** os ajustes da forma (o ponto amarelo do Word): o VML conta em 21600 avos do lado; o Word de hoje, em 100000 avos, e nem sempre do mesmo lado.
    Devolve os valores na ordem do Word de hoje, [] (os de fábrica) ou null quando a forma tem ajuste sem conta conhecida */
const AJUSTE_FABRICA = { 13: [16200, 5400], 66: [5400, 5400], 67: [16200, 5400], 68: [5400, 5400], 69: [4320, 5400], 70: [5400, 4320], 61: [1350, 25920], 62: [1350, 25920], 63: [1350, 25920], 106: [1350, 25920] };
function ajustes(spt, texto, w, h) {
  const pad = AJUSTE_FABRICA[spt]; if (!pad && !texto) return []; const so1 = { 2: 3600, 5: 10800, 10: 6326, 11: 5400, 21: 3600, 22: 5400, 34: 10800, 38: 10800, 84: 2700 }[spt]; const v = (texto || '').split(',').map((k, i) => (k.trim() === '' || !Number.isFinite(Number(k)) ? (pad || [so1])[i] : Number(k))), a = pad ? pad.map((k, i) => v[i] ?? k) : v, m = Math.max(1, Math.min(w, h)), mil = (k) => Math.round(k * 100000), t = (k) => k / 21600;
  switch (spt) {
    case 2: case 5: case 10: case 11: case 21: case 34: case 38: case 84: return [mil(t(a[0]))];
    case 22: return [mil((t(a[0]) * h) / m)];
    case 13: return [mil(1 - 2 * t(a[1])), mil(((1 - t(a[0])) * w) / m)]; case 66: case 69: return [mil(1 - 2 * t(a[1])), mil((t(a[0]) * w) / m)];
    case 67: return [mil(1 - 2 * t(a[1])), mil(((1 - t(a[0])) * h) / m)]; case 68: return [mil(1 - 2 * t(a[1])), mil((t(a[0]) * h) / m)]; case 70: return [mil(1 - 2 * t(a[0])), mil((t(a[1]) * h) / m)];
    case 61: case 62: case 63: case 106: return [mil(t(a[0]) - 0.5), mil(t(a[1]) - 0.5), ...(spt === 62 ? [16667] : [])];
    default: return null;
  }
}

/** os desenhos (XML do Word de hoje) de uma ilha em VML; [] quando não há o que mostrar */
export function desenhosDoVml(bruto) {
  const G = geometriaFig(), k = G.largura * 10000 + G.alturaPag; if (k !== larg) { cache.clear(); larg = k; }
  let r = cache.get(bruto); if (r) return r;
  try { r = converter(bruto); } catch { r = []; }
  if (cache.size > 400) cache.clear(); cache.set(bruto, r); return r;
}
