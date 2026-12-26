/* Vértice Docs · Documento (v0.6.135, 0.7.3e): Selecionar Objetos, Painel de Seleção, Alinhar e Agrupar, como no Word.
   Junta formas e imagens flutuantes num grupo do Word (wpg:wgp: cada uma no lugar dela, na escala do grupo) e desfaz; alinha e
   distribui pelos lugares que elas têm na folha; lista as flutuantes com nome, ordem e Mostrar/Ocultar (wp:docPr hidden).
   Carrega só no uso; não importa o ProseMirror. */
import { filhos as filhosXml } from './docx/xmlBruto.js';
import { lerFigura, xNaColuna, yDaFigura, comPosicaoXY } from './figura.js';

const EMU = 12700;
const NS = { wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', a: 'http://schemas.openxmlformats.org/drawingml/2006/main', wps: 'http://schemas.microsoft.com/office/word/2010/wordprocessingShape', wpg: 'http://schemas.microsoft.com/office/word/2010/wordprocessingGroup', mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006', pic: 'http://schemas.openxmlformats.org/drawingml/2006/picture' };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ENT = { '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&amp;': '&' };

/* ---- Painel de Seleção: o nome (wp:docPr name) e Mostrar/Ocultar (hidden) ---- */
export const nomeDe = (bruto) => ((/<wp:docPr\b[^>]*\sname="([^"]*)"/.exec(bruto) || [])[1] || '').replace(/&(quot|apos|lt|gt|amp);/g, (m) => ENT[m]);
export const ocultoDe = (bruto) => /<wp:docPr\b[^>]*\shidden="(1|true)"/.test(bruto);
export const comNome = (bruto, nome) => bruto.replace(/<wp:docPr\b([^>]*?)(\/?)>/, (m, a, f) => `<wp:docPr${/\sname="/.test(a) ? a.replace(/\sname="[^"]*"/, ` name="${esc(nome)}"`) : a + ` name="${esc(nome)}"`}${f}>`);
export const comOculto = (bruto, sim) => bruto.replace(/<wp:docPr\b([^>]*?)(\/?)>/, (m, a, f) => `<wp:docPr${a.replace(/\shidden="[^"]*"/, '')}${sim ? ' hidden="1"' : ''}${f}>`);
/** os objetos flutuantes para o painel (a de cima primeiro, como no Word) */
export function listarObjetos(itens) {
  return itens.map(({ pos, bruto }) => { const f = lerFigura(bruto); return { pos, nome: nomeDe(bruto) || 'Objeto', tipo: f ? f.tipo : 'forma', oculto: ocultoDe(bruto), z: f && f.z ? f.z + (f.atras ? -2e9 : 0) : 0, flut: !!(f && f.flut) }; })
    .sort((a, b) => b.z - a.z);
}

/* ---- Agrupar e Desagrupar ---- */
const parte = (xml, re) => (re.exec(xml) || [''])[0];
const choice = (b) => parte(b, /<mc:Choice\b[\s\S]*?<\/mc:Choice>/) || b;
/** o filho do grupo: a forma (wps:wsp) ou a imagem (pic:pic) com o lugar (pt, dentro do grupo) no a:xfrm dela */
function filho(bruto, x, y, w, h) {
  const f = lerFigura(bruto);
  const xf = (orig) => {
    const at = (/<a:xfrm\b([^>]*)>/.exec(orig) || ['', ''])[1];
    return `<a:xfrm${at}><a:off x="${Math.round(x * EMU)}" y="${Math.round(y * EMU)}"/><a:ext cx="${Math.round(w * EMU)}" cy="${Math.round(h * EMU)}"/></a:xfrm>`;
  };
  if (f.tipo === 'forma') {
    const wsp = parte(choice(bruto), /<wps:wsp\b[\s\S]*<\/wps:wsp>/);
    return wsp.replace(/<wps:spPr\b([^>]*)\/>/, '<wps:spPr$1></wps:spPr>').replace(/(<wps:spPr\b[^>]*>)(?:<a:xfrm\b[^>]*>[\s\S]*?<\/a:xfrm>)?/, (m, ab) => ab + xf(parte(m, /<a:xfrm\b[^>]*>/) + '</a:xfrm>'));
  }
  const pic = parte(bruto, /<pic:pic\b[\s\S]*<\/pic:pic>/).replace(/^<pic:pic\b(?![^>]*xmlns:pic)/, `<pic:pic xmlns:pic="${NS.pic}"`);
  return pic.replace(/(<pic:spPr\b[^>]*>)(?:<a:xfrm\b[^>]*>[\s\S]*?<\/a:xfrm>)?/, (m, ab) => ab + xf(parte(m, /<a:xfrm\b[^>]*>/) + '</a:xfrm>'));
}
/** o trecho (w:r) de uma flutuante com o conteúdo do graphicData (forma, imagem ou grupo) */
function ancora({ conteudo, uri, requer, x, y, w, h, z, id, nome, quebra = '<wp:wrapNone/>', atras = false, dist = 'distT="0" distB="0" distL="114300" distR="114300"', deFolha = false }) {
  const anc = `<wp:anchor xmlns:wp="${NS.wp}" ${dist} simplePos="0" relativeHeight="${Math.round(z)}" behindDoc="${atras ? 1 : 0}" locked="0" layoutInCell="1" allowOverlap="1"><wp:simplePos x="0" y="0"/>`
    + `<wp:positionH relativeFrom="column"><wp:posOffset>${Math.round(x * EMU)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="${deFolha ? 'page' : 'paragraph'}"><wp:posOffset>${Math.round(y * EMU)}</wp:posOffset></wp:positionV>`
    + `<wp:extent cx="${Math.round(w * EMU)}" cy="${Math.round(h * EMU)}"/><wp:effectExtent l="0" t="0" r="0" b="0"/>${quebra}<wp:docPr id="${id}" name="${esc(nome)}"/><wp:cNvGraphicFramePr/>`
    + `<a:graphic xmlns:a="${NS.a}"><a:graphicData uri="${uri}">${conteudo}</a:graphicData></a:graphic></wp:anchor>`;
  return requer ? `<w:r><mc:AlternateContent xmlns:mc="${NS.mc}"><mc:Choice xmlns:wps="${NS.wps}" xmlns:wpg="${NS.wpg}" Requires="${requer}"><w:drawing>${anc}</w:drawing></mc:Choice></mc:AlternateContent></w:r>` : `<w:r><w:drawing>${anc}</w:drawing></w:r>`;
}
const quebraDe = (bruto) => parte(bruto, /<wp:wrap(?:Square|Tight|Through)\b[^>]*?(?:\/>|>[\s\S]*?<\/wp:wrap(?:Square|Tight|Through)>)|<wp:wrapTopAndBottom\b[^>]*\/>|<wp:wrapNone\b[^>]*\/>/) || '<wp:wrapNone/>';

/** Agrupar: objetos [{ bruto, x, y, w, h }] com x e y em pt no mesmo quadro (da margem e do alto do parágrafo do grupo).
    Devolve o trecho do grupo, que vai para o parágrafo do 1º objeto */
export function agrupar(objs, { id, z }) {
  const x0 = Math.min(...objs.map((o) => o.x)), y0 = Math.min(...objs.map((o) => o.y));
  const x1 = Math.max(...objs.map((o) => o.x + o.w)), y1 = Math.max(...objs.map((o) => o.y + o.h));
  const W = x1 - x0, H = y1 - y0, base = objs[0].bruto, f0 = lerFigura(base);
  const filhos = objs.map((o) => filho(o.bruto, o.x - x0, o.y - y0, o.w, o.h)).join('');
  const conteudo = `<wpg:wgp><wpg:cNvGrpSpPr/><wpg:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${Math.round(W * EMU)}" cy="${Math.round(H * EMU)}"/><a:chOff x="0" y="0"/><a:chExt cx="${Math.round(W * EMU)}" cy="${Math.round(H * EMU)}"/></a:xfrm></wpg:grpSpPr>${filhos}</wpg:wgp>`;
  return ancora({ conteudo, uri: NS.wpg, requer: 'wpg', x: x0, y: y0, w: W, h: H, z, id, nome: `Grupo ${id}`, quebra: f0 && f0.flut ? quebraDe(base) : '<wp:wrapNone/>', atras: !!(f0 && f0.atras) });
}

/** Desagrupar: os objetos de dentro, cada um na sua flutuante, no mesmo lugar (x e y do grupo no quadro dele) */
export function desagrupar(bruto, { proximoId, lugar = null }) { /* lugar: v0.6.273, o do grupo alinhado com o texto (pt, da margem e do alto do parágrafo) */
  const g = lerFigura(bruto), na = !g.flut, gx = na ? (lugar || { x: 0 }).x : xNaColuna(g), gy = na ? { de: 'paragrafo', y: (lugar || { y: 0 }).y } : yDaFigura(g), deFolha = gy.de === 'folha';
  const grp = parte(bruto, /<wpg:grpSpPr\b[\s\S]*?<\/wpg:grpSpPr>/), n = (re) => Number((re.exec(grp) || [])[1] || 0);
  const chX = n(/<a:chOff x="(-?\d+)"/), chY = n(/<a:chOff [^>]*y="(-?\d+)"/), chW = n(/<a:chExt cx="(\d+)"/) || 1, chH = n(/<a:chExt [^>]*cy="(\d+)"/) || 1;
  const kx = (g.w * EMU) / chW, ky = (g.h * EMU) / chH;
  const dentro = (/<wpg:wgp\b[^>]*>([\s\S]*)<\/wpg:wgp>/.exec(bruto) || ['', ''])[1];
  const out = [];
  for (const q of filhosXml(dentro)) { /* v0.6.273: um nível por vez, como no Word: o grupo de dentro sai como grupo, no lugar dele */
    if (!/^(?:wps:wsp|pic:pic|wpg:grpSp)$/.test(q.nome)) continue; const xml = dentro.slice(q.ini, q.fim), sub = q.nome === 'wpg:grpSp'; if (/^<wps:wsp><wps:cNvPr id="\d+" name="Fundo [^"]*"\/>/.test(xml) && xml.endsWith('<a:noFill/><a:ln><a:noFill/></a:ln></wps:spPr><wps:bodyPr/></wps:wsp>')) continue; /* o quadro invisível da Tela de Desenho antiga */
    const t = parte(xml, /<a:xfrm\b[^>]*>[\s\S]*?<\/a:xfrm>/), v = (re) => Number((re.exec(t) || [])[1] || 0);
    const x = gx + ((v(/<a:off x="(-?\d+)"/) - chX) * kx) / EMU, y = gy.y + ((v(/<a:off [^>]*y="(-?\d+)"/) - chY) * ky) / EMU;
    const w = (v(/<a:ext cx="(\d+)"/) * kx) / EMU, h = (v(/<a:ext [^>]*cy="(\d+)"/) * ky) / EMU;
    /* v0.6.143 (Grok 5): o grupo girado (ou espelhado) passa o giro para cada um, em volta do centro do grupo, como no Word */
    const at0 = (/<a:xfrm\b([^>]*)>/.exec(t) || ['', ''])[1];
    const giro = girarNoGrupo(g, gx, gy.y, { x, y, w, h }, { rot: v(/\brot="(-?\d+)"/), flipH: /flipH="1"/.test(at0), flipV: /flipV="1"/.test(at0) });
    const novoXf = () => `<a:xfrm${giro.at(at0)}><a:off x="0" y="0"/><a:ext cx="${Math.round(w * EMU)}" cy="${Math.round(h * EMU)}"/>${sub ? parte(t, /<a:chOff\b[^>]*\/>/) + parte(t, /<a:chExt\b[^>]*\/>/) : ''}</a:xfrm>`;
    let conteudo = xml.replace(/<a:xfrm\b[^>]*>[\s\S]*?<\/a:xfrm>/, novoXf(t)); if (sub) conteudo = conteudo.replace(/^<wpg:grpSp>(?:<wpg:cNvPr\b[^>]*?(?:\/>|>[\s\S]*?<\/wpg:cNvPr>))?/, '<wpg:wgp>').replace(/<\/wpg:grpSp>$/, '</wpg:wgp>');
    const id = proximoId(), forma = /^<wps:wsp/.test(xml);
    out.push(ancora({ conteudo, uri: sub ? NS.wpg : forma ? NS.wps : 'http://schemas.openxmlformats.org/drawingml/2006/picture', requer: sub ? 'wpg' : forma ? 'wps' : null, x: giro.x, y: giro.y, w, h, z: (g.z || 251659264) + out.length, id, nome: `${sub ? 'Grupo' : forma ? 'Forma' : 'Imagem'} ${id}`, quebra: quebraDe(bruto), atras: g.atras, deFolha }));
  }
  return out;
}

/** o lugar e o giro de um objeto que sai do grupo girado: { x, y, at(atributos do a:xfrm do filho) } */
export function girarNoGrupo(g, gx, gy, o, c) {
  const rg = g.rot || 0;
  if (!rg && !g.flipH && !g.flipV) return { x: o.x, y: o.y, at: (a) => a };
  const Cx = gx + g.w / 2, Cy = gy + g.h / 2;
  let px = o.x + o.w / 2, py = o.y + o.h / 2;
  if (g.flipH) px = 2 * Cx - px;
  if (g.flipV) py = 2 * Cy - py;
  const t = (rg * Math.PI) / 180, dx = px - Cx, dy = py - Cy;
  px = Cx + dx * Math.cos(t) - dy * Math.sin(t); py = Cy + dx * Math.sin(t) + dy * Math.cos(t);
  const espelho = !!g.flipH !== !!g.flipV;
  const rot = (((espelho ? -c.rot / 60000 : c.rot / 60000) + rg) % 360 + 360) % 360;
  const fH = !!c.flipH !== !!g.flipH, fV = !!c.flipV !== !!g.flipV;
  const at = (a) => a.replace(/\s(rot|flipH|flipV)="[^"]*"/g, '') + (Math.round(rot * 60000) ? ` rot="${Math.round(rot * 60000)}"` : '') + (fH ? ' flipH="1"' : '') + (fV ? ' flipV="1"' : '');
  return { x: px - o.w / 2, y: py - o.h / 2, at };
}

/* ---- Alinhar e Distribuir: pelos lugares na tela (o quadro de cada um continua o dele) ---- */
/** objs: [{ bruto, r: { l, t, r, b } (pt na folha), x, yf, vf }]; ref: { l, t, r, b } (pt) ou null (= os próprios objetos). Devolve os brutos novos */
export function alinhar(objs, acao, ref) {
  const R = ref || { l: Math.min(...objs.map((o) => o.r.l)), t: Math.min(...objs.map((o) => o.r.t)), r: Math.max(...objs.map((o) => o.r.r)), b: Math.max(...objs.map((o) => o.r.b)) };
  const mover = (o, dx, dy) => (Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01 ? o.bruto : comPosicaoXY(o.bruto, o.x + dx, o.yf + dy, o.vf === 'folha'));
  if (acao === 'distH' || acao === 'distV') {
    const h = acao === 'distH', ord = [...objs].sort((a, b) => (h ? a.r.l - b.r.l : a.r.t - b.r.t));
    if (ord.length < 2) return objs.map((o) => o.bruto);
    const tam = ord.reduce((s, o) => s + (h ? o.r.r - o.r.l : o.r.b - o.r.t), 0);
    const ini = ref ? (h ? R.l : R.t) : h ? ord[0].r.l : ord[0].r.t, fim = ref ? (h ? R.r : R.b) : h ? ord[ord.length - 1].r.r : ord[ord.length - 1].r.b;
    const vao = (fim - ini - tam) / (ord.length - 1);
    let cur = ini;
    const novo = new Map();
    for (const o of ord) { const d = cur - (h ? o.r.l : o.r.t); novo.set(o, mover(o, h ? d : 0, h ? 0 : d)); cur += (h ? o.r.r - o.r.l : o.r.b - o.r.t) + vao; }
    return objs.map((o) => novo.get(o));
  }
  return objs.map((o) => {
    const w = o.r.r - o.r.l, h = o.r.b - o.r.t;
    const alvo = { esq: [R.l - o.r.l, 0], centro: [(R.l + R.r) / 2 - (o.r.l + w / 2), 0], dir: [R.r - o.r.r, 0], topo: [0, R.t - o.r.t], meio: [0, (R.t + R.b) / 2 - (o.r.t + h / 2)], base: [0, R.b - o.r.b] }[acao] || [0, 0];
    return mover(o, alvo[0], alvo[1]);
  });
}
