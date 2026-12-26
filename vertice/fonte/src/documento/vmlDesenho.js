/* Vértice Docs · Documento (v0.6.263): o desenho do Word em VML (w:pict e w:object).
   Os .docx que nasceram de um .doc antigo, os do LibreOffice e os objetos incorporados (Excel, equação do Editor antigo) guardam caixas de
   texto, formas, linhas, WordArt, grupos e fotos em VML. Nada disso aparecia na tela: a foto e o texto da caixa sumiam ao abrir.
   Aqui o VML vira, só para desenhar, o mesmo XML que o Word de hoje usa (wp:anchor ou wp:inline com wps, wpg ou pic). O arquivo não muda:
   ao salvar, o VML original sai como veio. */
import { filhos } from './docx/xmlBruto.js';
import { FORMAS } from './docx/formasMso.js';
import { geometriaFig } from './figura.js';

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
  let id = 5000; const tipos = new Map(), soltas = [];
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
    if (p && /^gradient/.test(at(p.abre, 'type') || '')) { const c2 = cor(at(p.abre, 'color2'), 'FFFFFF'), ang = ((90 - fra(at(p.abre, 'angle'), 0)) % 360 + 360) % 360, meio = fra(at(p.abre, 'focus'), 0), gs = (k, c) => `<a:gs pos="${k}"><a:srgbClr val="${c}"/></a:gs>`; return `<a:gradFill><a:gsLst>${Math.abs(meio) === 0.5 ? gs(0, meio > 0 ? c1 : c2) + gs(50000, meio > 0 ? c2 : c1) + gs(100000, meio > 0 ? c1 : c2) : meio === 1 || meio === -1 ? gs(0, c2) + gs(100000, c1) : gs(0, c1) + gs(100000, c2)}</a:gsLst><a:lin ang="${Math.round(ang * 60000)}" scaled="0"/></a:gradFill>`; }
    return solida(c1, o);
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
    const g = str != null ? { p: 'rect', fecha: true } : g0 || { p: FORMAS[spt] || 'rect', fecha: ![20, 32, 33, 34, 35, 36, 37, 38, 39, 40].includes(spt) }, geo = g.x || `<a:prstGeom prst="${g.p}"><a:avLst/></a:prstGeom>`;
    let dentro = '', corpo = '', vert = 'horz', anc = { middle: 'ctr', bottom: 'b', 'middle-center': 'ctr', 'bottom-center': 'b' }[e['v-text-anchor']] || 't', ins = [91440, 45720, 91440, 45720];
    if (str != null && str.trim()) { /* WordArt: o texto estica até encher a forma; a letra sai do tamanho dela */
      const ea = estiloDe(arte.abre), ls = str.split(/\r\n?|\n/), h = q.h / PT, w = q.w / PT, pt = Math.max(6, Math.min(400, Math.floor(Math.min((h * 0.78) / ls.length, w / (0.58 * Math.max(1, ...ls.map((x) => x.length))))))), letra = (ea['font-family'] || '').replace(/["']/g, '').split(',')[0], pf = filho(l, 'v:fill'), o = fra(pf && at(pf.abre, 'opacity'), 1), c = cor(at(f.abre, 'fillcolor'), '000000'), cc = o < 1 ? [0, 2, 4].map((k) => Math.round(parseInt(c.slice(k, k + 2), 16) * o + 255 * (1 - o)).toString(16).padStart(2, '0')).join('') : c;
      dentro = `<wps:txbx><w:txbxContent>${ls.map((x) => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr><w:r><w:rPr>${letra ? `<w:rFonts w:ascii="${esc(letra)}" w:hAnsi="${esc(letra)}"/>` : ''}${/bold/.test(ea['font-weight'] || '') ? '<w:b/>' : ''}${/italic/.test(ea['font-style'] || '') ? '<w:i/>' : ''}<w:color w:val="${cc}"/><w:sz w:val="${pt * 2}"/></w:rPr><w:t xml:space="preserve">${esc(x)}</w:t></w:r></w:p>`).join('')}</w:txbxContent></wps:txbx>`; anc = 'ctr'; ins = [0, 0, 0, 0];
    } else if (tx) {
      const c = dentroDe(tx).find((x) => x.nome === 'w:txbxContent'), et = estiloDe(tx.abre), i = at(tx.abre, 'inset'); if (i) i.split(',').forEach((v, k) => { if (v.trim()) ins[k] = Math.max(0, Math.round(med(v, PT))); });
      if (c && !c.vazio) dentro = `<wps:txbx><w:txbxContent>${bruto.slice(c.dentroIni, c.dentroFim)}</w:txbxContent></wps:txbx>`; if (/vertical/.test(et['layout-flow'] || '')) vert = /bottom-to-top/.test(et['mso-layout-flow-alt'] || '') ? 'vert270' : 'vert'; if (/^t/.test(et['mso-fit-shape-to-text'] || '')) corpo = '<a:spAutoFit/>';
    }
    return `<wps:wsp><wps:cNvPr id="${n}" name="Forma ${n}"/><wps:cNvSpPr${spt === 202 ? ' txBox="1"' : ''}/><wps:spPr>${xf(e, q)}</a:xfrm>${geo}${str != null || !g.fecha ? '<a:noFill/>' : fundo(f, l)}${str != null ? '<a:ln><a:noFill/></a:ln>' : linha(f, l)}</wps:spPr>${dentro}<wps:bodyPr rot="0" vert="${vert}" wrap="square" lIns="${ins[0]}" tIns="${ins[1]}" rIns="${ins[2]}" bIns="${ins[3]}" anchor="${anc}">${corpo}</wps:bodyPr></wps:wsp>`;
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
    const fs = l.filter((x) => FIGURAS.has(x.nome)).map((x) => { const p = lugar(x, estiloDe(x.abre), true); return uma(x, { ...p, x: (p.x - (ox || 0)) * sx, y: (p.y - (oy || 0)) * sy, w: p.w * sx, h: p.h * sy, pontos: p.pontos && p.pontos.map(([a, b]) => [a * sx, b * sy]) }, false); }).join('');
    return `<${tag}>${solta ? '' : `<wpg:cNvPr id="${n}" name="Grupo ${n}"/>`}<wpg:cNvGrpSpPr/><wpg:grpSpPr>${xf(e, q)}<a:chOff x="0" y="0"/><a:chExt cx="${Math.round(q.w)}" cy="${Math.round(q.h)}"/></a:xfrm></wpg:grpSpPr>${fs}</${tag}>`;
  }
  return soltas.map((f) => {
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
  }).filter(Boolean);
}

const cache = new Map(); let larg = 0; /* o tamanho em porcentagem depende da folha */
/** os desenhos (XML do Word de hoje) de uma ilha em VML; [] quando não há o que mostrar */
export function desenhosDoVml(bruto) {
  const G = geometriaFig(), k = G.largura * 10000 + G.alturaPag; if (k !== larg) { cache.clear(); larg = k; }
  let r = cache.get(bruto); if (r) return r;
  try { r = converter(bruto); } catch { r = []; }
  if (cache.size > 400) cache.clear(); cache.set(bruto, r); return r;
}
