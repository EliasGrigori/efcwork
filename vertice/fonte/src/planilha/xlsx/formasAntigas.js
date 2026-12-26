/* Vértice Docs v0.6.259 — .xls e .ods: formas, linhas, caixas de texto e grupos. Do .xls sai o mesmo XML que o Excel de hoje grava (e o leitor das
   formas do .xlsx faz o resto); do .ods saem as partes da forma, prontas. Botões e caixas de controle continuam só na lista do que ficou de fora. */
import { criarDesenhista, lerGrupoDeDesenhos } from '../../documento/docx/docAntigoDesenho.js';
import { escapar } from './xml.js';
import { arvore } from './xmlArvore.js';
import { DESENHO } from './odsSaidaExtras.js';

const esc = (t) => escapar(String(t ?? ''), true);
/* ---------- .xls ---------- */
const AL = [null, 'l', 'ctr', 'r', 'just'], CONTROLES = new Set([7, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
/** draw = os desenhos da aba; objetos = [{ t, fim, tx: { t, runs: [[início, letra]], al, av } }] na ordem do arquivo; K = { cor(índice), letra(índice), foto(número) → rId ou '' }.
    Devolve [{ ancora, xml, nome }] das formas de cima (as de dentro de grupo vão com ele), sem as que já viraram gráfico ou imagem. */
export function formasDoXls(draw, objetos, K) {
  const raiz = lerGrupoDeDesenhos(draw), out = []; if (!raiz) return out;
  const textos = [null], ligar = (f) => { const o = objetos.find((x) => x.fim > f.ini && x.fim <= f.fim); f.obj = o; f.texto = 0; if (o && o.tx && o.tx.t) f.texto = textos.push(o.tx) - 1; for (const x of f.filhos || []) ligar(x); }; for (const f of raiz.filhos) ligar(f);
  const pars = (id) => {
    const T = textos[id]; if (!T) return ''; const ls = T.t.split(/\r\n?|\n/); let p = 0;
    const rPr = (k) => { const f = K.letra(k) || {}; return `<a:rPr lang="pt-BR"${f.tam ? ` sz="${Math.round(f.tam * 100)}"` : ''}${f.b ? ' b="1"' : ''}${f.i ? ' i="1"' : ''}${f.u ? ' u="sng"' : ''}${f.st ? ' strike="sngStrike"' : ''}><a:solidFill><a:srgbClr val="${(f.cor || '#000000').slice(1).toUpperCase()}"/></a:solidFill>${f.nome ? `<a:latin typeface="${esc(f.nome)}"/>` : ''}</a:rPr>`; };
    return `<TX a="${T.av === 2 ? 'ctr' : T.av === 3 ? 'b' : 't'}">${ls.map((l) => { const ini = p, fim = p + l.length; p = fim + 1; const rs = []; T.runs.forEach(([a, k], i) => { const z = i + 1 < T.runs.length ? T.runs[i + 1][0] : Infinity, s = Math.max(a, ini), e = Math.min(z, fim); if (e > s) rs.push(`<a:r>${rPr(k)}<a:t>${esc(T.t.slice(s, e))}</a:t></a:r>`); }); return `<a:p><a:pPr algn="${AL[T.al] || 'l'}"/>${rs.join('') || (l ? `<a:r><a:t>${esc(l)}</a:t></a:r>` : '')}</a:p>`; }).join('')}</TX>`;
  };
  const D = criarDesenhista({ formas: new Map(), padrao: new Map() }, { esc, imagem: K.foto, texto: pars, conta: () => {}, cor: (n) => ((n >>> 24) === 8 ? K.cor(n & 0xffff) || { 64: '#000000', 65: '#ffffff', 67: '#f0f0f0', 80: '#ffffe1' }[n & 0xffff] || '#000000' : null), excel: true }); let id = 1000;
  const doExcel = (x) => x.replace(/<wps:wsp>(?:<wps:cNvPr\b[^>]*name="([^"]*)"\/>)?<wps:cNvSpPr([^>]*)\/>/g, (_, n, a) => `<xdr:sp><xdr:nvSpPr><xdr:cNvPr id="${++id}" name="${n || 'Forma ' + id}"/><xdr:cNvSpPr${a}/></xdr:nvSpPr>`)
    .replace(/(?:<TX a="(\w+)">([\s\S]*?)<\/TX>)?<wps:bodyPr([^>]*)>([\s\S]*?)<\/wps:bodyPr>/g, (_, an, t, a, d) => (t ? `<xdr:txBody><a:bodyPr${a.replace(/ anchor="[^"]*"/, ` anchor="${an}"`)}>${d}</a:bodyPr><a:lstStyle/>${t}</xdr:txBody>` : '')).replace(/<(\/?)wps:wsp>/g, '<$1xdr:sp>').replace(/<(\/?)wps:/g, '<$1xdr:')
    .replace(/<wpg:wgp>|<wpg:grpSp>/g, '<xdr:grpSp>').replace(/<\/wpg:wgp>|<\/wpg:grpSp>/g, '</xdr:grpSp>').replace(/(?:<wpg:cNvPr\b[^>]*name="([^"]*)"\/>)?<wpg:cNvGrpSpPr\/>/g, (_, n) => `<xdr:nvGrpSpPr><xdr:cNvPr id="${++id}" name="${n || 'Grupo ' + id}"/><xdr:cNvGrpSpPr/></xdr:nvGrpSpPr>`).replace(/<(\/?)wpg:/g, '<$1xdr:').replace(/<(\/?)pic:/g, '<$1xdr:');
  for (const f of raiz.filhos) {
    if (!f.ancora || (f.sinais & 8) || (f.obj && (f.obj.t === 5 || f.obj.t === 8 || f.obj.t === 0x19 || CONTROLES.has(f.obj.t))) || f.tipo === 201) continue; /* 201: controle do Excel */
    const w = 6350000, h = 3175000, xml = D.corpo(f, { x: 0, y: 0, w: f.px ? f.px[0] * 9525 : w, h: f.px ? f.px[1] * 9525 : h }); if (xml) out.push({ ancora: f.ancora, xml: doExcel(xml), nome: f.nome || '', obj: f.obj });
  }
  return out;
}

/* ---------- .ods ---------- */
const DE_ODS = Object.fromEntries(Object.entries(DESENHO).map(([a, b]) => [b, a])); Object.assign(DE_ODS, { 'non-primitive': null, 'ooxml-rect': 'rect', 'fontwork-plain-text': 'rect', 'paper': 'foldedCorner', 'mso-spt202': 'rect' });
/** estilo(nome, família) → atributos juntados com os do pai (nome do atributo completo → valor). Devolve a lista de { x, y, w, h (px), partes } */
export function formasDoOds(xml, { px, estilo }) {
  const raiz = arvore(`<r>${xml.replace(/<(\/?)draw:frame\b/g, '<$1draw:quadro')}</r>`), out = [], n = (v) => px(v) || 0, hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c.toLowerCase() : null);
  const lugar = (a) => { /* rotate (radianos) translate (x y): o canto de cima à esquerda já girado */
    const w = n(a.width), h = n(a.height), t = a.transform; if (!t) return { x: n(a.x), y: n(a.y), w, h }; const g = /rotate\s*\(\s*(-?[\d.e-]+)\s*\)/.exec(t), m = /translate\s*\(\s*(\S+?)[\s,]+(\S+?)\s*\)/.exec(t), r = g ? -Number(g[1]) : 0, tx = m ? n(m[1]) : n(a.x), ty = m ? n(m[2]) : n(a.y);
    const cx = tx + (w / 2) * Math.cos(r) - (h / 2) * Math.sin(r), cy = ty + (w / 2) * Math.sin(r) + (h / 2) * Math.cos(r); return { x: cx - w / 2, y: cy - h / 2, w, h, rot: Math.round((r * 180) / Math.PI * 100) / 100 };
  };
  const pt = (v) => (px(v) || 0) * 0.75;
  const texto = (no, E) => {
    const ps = no.k.filter((q) => q.n === 'p' || q.n === 'list'), base = estilo(no.a['text-style-name'], 'paragraph'); if (!ps.length) return undefined; const cor = (s) => hex(s['fo:color']);
    const run = (t, s) => ({ t, tam: parseFloat(s['fo:font-size']) || 12, ...(cor(s) ? { cor: cor(s) } : {}), ...(/bold|[6-9]00/.test(s['fo:font-weight'] || '') ? { neg: true } : {}), ...(s['fo:font-style'] === 'italic' ? { it: true } : {}), ...(s['style:text-underline-style'] && s['style:text-underline-style'] !== 'none' ? { sub: true } : {}), ...(s['style:text-line-through-style'] && s['style:text-line-through-style'] !== 'none' ? { tach: true } : {}), ...(s['style:font-name'] ? { fonte: s['style:font-name'] } : {}) });
    const dentro = (q, s) => { const rs = q.t ? [run(q.t, s)] : []; for (const z of q.k) { const e = { ...s, ...estilo(z.a['style-name'], 'text') }; if (z.n === 'span' || z.n === 'a') rs.push(...dentro(z, e)); else if (z.n === 's') rs.push(run(' '.repeat(+(z.a.c || 1)), s)); else if (z.n === 'line-break') rs.push(run('\n', s)); } return rs; }, achatar = (q) => (q.n === 'list' || q.n === 'list-item' ? q.k.flatMap(achatar) : q.n === 'p' ? [q] : []);
    const pars = ps.flatMap(achatar).map((q) => { const s = { ...E, ...base, ...estilo(q.a['style-name'], 'paragraph') }, al = s['fo:text-align']; return { al: al === 'center' ? 'ctr' : al === 'end' || al === 'right' ? 'r' : al === 'justify' ? 'just' : 'l', runs: dentro(q, s) }; });
    return pars.some((q) => q.runs.some((r) => r.t.trim())) ? { pars, anc: { middle: 'ctr', bottom: 'b' }[E['draw:textarea-vertical-align']] || 't', ins: ['left', 'top', 'right', 'bottom'].map((k, i) => (E[`fo:padding-${k}`] || E['fo:padding'] ? px(E[`fo:padding-${k}`] || E['fo:padding']) || 0 : i % 2 ? 4.8 : 9.4)), wrap: E['fo:wrap-option'] !== 'no-wrap' } : undefined;
  };
  const parte = (no, dentroDe) => {
    if (no.n === 'g') { return no.k.flatMap((q) => parte(q, true)); } const E = { ...estilo(null, 'graphic'), ...estilo(no.a['style-name'], 'graphic') };
    const linha = E['draw:stroke'] === 'none' ? { t: 'nenhum' } : { t: 'solido', cor: hex(E['svg:stroke-color']) || '#3465a4', larg: Math.max(0.5, pt(E['svg:stroke-width']) || 0.75), ...(E['draw:stroke'] === 'dash' ? { tr: 'dash' } : {}), ...(E['draw:marker-end'] ? { fim: 'triangle' } : {}), ...(E['draw:marker-start'] ? { ini: 'triangle' } : {}) };
    if (no.n === 'line' || no.n === 'connector') { const [x1, y1, x2, y2] = ['x1', 'y1', 'x2', 'y2'].map((k) => n(no.a[k])); return [{ g: 'line', x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1), ...(x2 < x1 ? { fh: true } : {}), ...(y2 < y1 ? { fv: true } : {}), preench: { t: 'nenhum' }, linha }]; }
    const caixa = no.n === 'quadro' ? no.k.find((q) => q.n === 'text-box') : null, geo = no.k.find((q) => q.n === 'enhanced-geometry'); let g = no.n === 'rect' ? (n(no.a['corner-radius']) ? 'roundRect' : 'rect') : no.n === 'ellipse' || no.n === 'circle' ? 'ellipse' : caixa ? 'rect' : null, cust = null; const L = lugar(no.a), op = parseFloat(E['draw:opacity']);
    if (geo) { const tp = geo.a.type || ''; g = DE_ODS[tp] || (/^ooxml-/.test(tp) ? tp.slice(6) : null); if (!g) { cust = livre(geo.a['enhanced-path'], geo.a.viewBox); g = cust ? 'cust' : 'rect'; } }
    if ((no.n === 'polygon' || no.n === 'polyline') && no.a.points) { const vb = (no.a.viewBox || '').split(/\s+/).map(Number), ps = no.a.points.trim().split(/\s+/).map((q) => q.split(',').map(Number)); cust = [{ w: vb[2] || 1, h: vb[3] || 1, cmds: [...ps.map((q, i) => ({ t: i ? 'L' : 'M', p: [q[0] - (vb[0] || 0), q[1] - (vb[1] || 0)] })), ...(no.n === 'polygon' ? [{ t: 'Z' }] : [])] }]; g = 'cust'; }
    if (!g) return []; const cheia = E['draw:fill'] === 'none' || no.n === 'polyline' || (caixa && E['draw:fill'] !== 'solid') ? { t: 'nenhum' } : { t: 'solido', cor: hex(E['draw:fill-color']) || (E['draw:fill'] === 'gradient' ? '#dbe5f1' : '#729fcf'), ...(op < 100 ? { alfa: op / 100 } : {}) }, m = geo && g === 'roundRect' ? parseFloat(geo.a.modifiers) : NaN, tx = texto(caixa || no, { ...E, ...(caixa ? {} : {}) });
    return [{ g, x: L.x, y: L.y, w: L.w, h: L.h, ...(L.rot ? { rot: L.rot } : {}), ...(cust ? { cust, ...(no.n === 'polyline' ? { aberto: true } : {}) } : {}), ...(m >= 0 ? { adj: { adj: Math.min(50000, Math.round(/^ooxml-/.test(geo.a.type) ? m : m / 0.216)) } } : {}), ...(geo && geo.a['mirror-horizontal'] === 'true' ? { fh: true } : {}), ...(geo && geo.a['mirror-vertical'] === 'true' ? { fv: true } : {}), preench: cheia, linha: caixa && E['draw:stroke'] !== 'solid' ? { t: 'nenhum' } : linha, ...(tx ? { texto: tx } : {}) }];
  };
  for (const no of raiz.k) {
    if (no.n === 'quadro' && !no.k.some((q) => q.n === 'text-box')) continue; const ps = parte(no); if (!ps.length) continue; const x = Math.min(...ps.map((q) => q.x)), y = Math.min(...ps.map((q) => q.y)), w = Math.max(...ps.map((q) => q.x + q.w)) - x, h = Math.max(...ps.map((q) => q.y + q.h)) - y;
    out.push({ x, y, w: Math.max(1, w), h: Math.max(1, h), nome: no.a.name || '', partes: ps.map((q) => ({ ...q, x: q.x - x, y: q.y - y })) });
  }
  return out;
}
/** caminho do OpenDocument (M L C Z N, só números) → comandos da forma livre; null se usar contas */
function livre(d, vb) {
  if (!d || /[?$]/.test(d)) return null; const [l, t, w, h] = (vb || '0 0 21600 21600').split(/\s+/).map(Number), cmds = []; let q = null, n = [];
  const solta = () => { const k = { M: 2, L: 2, C: 6 }[q]; if (!k) return; for (let i = 0; i + k <= n.length; i += k) cmds.push({ t: q === 'M' && i ? 'L' : q, p: n.slice(i, i + k).map((v, j) => v - (j % 2 ? t : l)) }); };
  for (const x of d.match(/[A-Za-z]|-?[\d.]+/g) || []) { if (/[A-Za-z]/.test(x)) { solta(); n = []; q = x; if (x === 'Z') cmds.push({ t: 'Z' }); else if (!/[MLCNFS]/.test(x)) return null; } else n.push(Number(x)); } solta(); return cmds.length > 1 ? [{ w, h, cmds }] : null;
}
