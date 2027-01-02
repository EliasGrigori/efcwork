/* Vértice Docs · Planilha (v0.6.340): o grupo feito em Organizar › Agrupar vai para o Excel como grupo de verdade (xdr:grpSp) e volta como os mesmos objetos
   agrupados. Equação, SmartArt e os gráficos novos do Excel (cascata, funil...) não entram em grupo no arquivo: um grupo com um deles vai solto, no lugar certo. */
import { altLin, largCol } from '../modelo.js'; import { ancoraMais, ancoraXml, elementoDaAncora } from './formasXlsx.js';
const EMU = 9525, MARCA = 'Grupo do Vértice Docs', e = (n) => Math.round(n * EMU);
const anda = (aba, a, b, tam) => { let s = 0; for (let i = Math.min(a, b); i < Math.max(a, b); i++) s += Math.max(0, tam(aba, i)); return a <= b ? s : -s; };
/** onde o objeto está na folha, em px (o LibreOffice põe o SmartArt por aqui, e não pela âncora) */
export const lugarNaFolha = (aba, o) => ({ x: anda(aba, 0, o.c, largCol) + o.dx, y: anda(aba, 0, o.l, altLin) + o.dy });
/** ancoras: as do desenho; donos[k] = o objeto da âncora k. Devolve a lista com os grupos montados. */
export function comGrupos(ancoras, donos, aba, novoId) {
  const por = new Map(); donos.forEach((o, k) => { if (o && o.grp) { if (!por.has(o.grp)) por.set(o.grp, []); por.get(o.grp).push(k); } }); const fora = new Set(), troca = new Map();
  for (const ks of por.values()) {
    if (ks.length < 2) continue; const els = ks.map((k) => elementoDaAncora(String(ancoras[k]).replace(/^<xdr:\w+Anchor\b[^>]*>/, '').replace(/<\/xdr:\w+Anchor>\s*$/, ''))); if (els.some((x, i) => !/^<xdr:(?:sp|cxnSp|pic|grpSp|graphicFrame)\b/.test(x) || /AlternateContent|drawingml\/2006\/diagram|\befcsa=/.test(x) || donos[ks[i]].noGrupo)) continue;
    const b = donos[ks[0]], cx = ks.map((k) => { const o = donos[k]; return { x: anda(aba, b.c, o.c, largCol) + o.dx - b.dx, y: anda(aba, b.l, o.l, altLin) + o.dy - b.dy, w: o.w, h: o.h }; }), x0 = Math.min(...cx.map((q) => q.x)), y0 = Math.min(...cx.map((q) => q.y)), W = Math.max(...cx.map((q) => q.x + q.w)) - x0, H = Math.max(...cx.map((q) => q.y + q.h)) - y0;
    const dentro = els.map((x, i) => { const q = cx[i]; return x.replace(/(<(?:a|xdr):xfrm\b[^>]*>\s*)<a:off\b[^>]*\/>\s*<a:ext\b[^>]*\/>/, (_, a) => `${a}<a:off x="${e(q.x - x0)}" y="${e(q.y - y0)}"/><a:ext cx="${e(q.w)}" cy="${e(q.h)}"/>`); }).join(''), id = novoId(), o = { tipo: 'grupo', ...ancoraMais(aba, b.l, b.c, b.dx, b.dy, x0, y0), w: W, h: H };
    troca.set(ks[ks.length - 1], ancoraXml(aba, o, `<xdr:grpSp><xdr:nvGrpSpPr><xdr:cNvPr id="${id}" name="Agrupar ${id}" title="${MARCA}"/><xdr:cNvGrpSpPr/></xdr:nvGrpSpPr><xdr:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${e(W)}" cy="${e(H)}"/><a:chOff x="0" y="0"/><a:chExt cx="${e(W)}" cy="${e(H)}"/></a:xfrm></xdr:grpSpPr>${dentro}</xdr:grpSp>`)); ks.slice(0, -1).forEach((k) => fora.add(k));
  }
  return troca.size ? ancoras.map((a, k) => troca.get(k) || a).filter((_, k) => !fora.has(k)) : ancoras;
}
/* ---------- ler ---------- */
const filhosDe = (s) => { const out = [], rx = /<(\/?)(xdr:(?:sp|cxnSp|pic|grpSp|graphicFrame))\b[^>]*?(\/?)>/g; let m, fundo = 0, ini = 0; while ((m = rx.exec(s))) { if (m[3]) continue; if (!m[1]) { if (fundo++ === 0) ini = m.index; } else if (--fundo === 0) out.push(s.slice(ini, rx.lastIndex)); } return out; };
/** a âncora de um grupo nosso → uma âncora por objeto, com grp; outra âncora volta como está. geo = geoDaAncora(an, aba) */
export function abrirGrupo(an, aba, geoDe, n) {
  const el = elementoDaAncora(an.dentro), topo = /^<xdr:grpSp\b[^>]*>\s*<xdr:nvGrpSpPr>[\s\S]*?<\/xdr:nvGrpSpPr>\s*<xdr:grpSpPr\b[^>]*>([\s\S]*?)<\/xdr:grpSpPr>/.exec(el); if (!topo || !new RegExp(`^<xdr:grpSp\\b[^>]*>\\s*<xdr:nvGrpSpPr>\\s*<xdr:cNvPr\\b[^>]*\\btitle="${MARCA}"`).test(el)) return [an];
  const v = (t, x) => { const q = new RegExp(`<a:${t}\\b[^>]*>`).exec(x), o = q ? Object.fromEntries([...q[0].matchAll(/(\w+)="(-?\d+)"/g)].map((z) => [z[1], +z[2]])) : {}; return o; }, chO = v('chOff', topo[1]), chE = v('chExt', topo[1]), geo = geoDe(an, aba), kx = chE.cx ? geo.w / (chE.cx / EMU) : 1, ky = chE.cy ? geo.h / (chE.cy / EMU) : 1, filhos = filhosDe(el.slice(topo[0].length).replace(/<\/xdr:grpSp>\s*$/, '')); if (filhos.length < 2) return [an];
  return filhos.map((f) => { const x = /<(?:a|xdr):xfrm\b[^>]*>[\s\S]*?<\/(?:a|xdr):xfrm>/.exec(f) || [''], off = v('off', x[0]), ext = v('ext', x[0]), q = ancoraMais(aba, geo.l, geo.c, geo.dx, geo.dy, (((off.x || 0) - (chO.x || 0)) / EMU) * kx, (((off.y || 0) - (chO.y || 0)) / EMU) * ky);
    return { tipo: 'oneCellAnchor', ed: 'oneCell', grp: 'g' + n, dentro: `<xdr:from><xdr:col>${q.c}</xdr:col><xdr:colOff>${e(q.dx)}</xdr:colOff><xdr:row>${q.l}</xdr:row><xdr:rowOff>${e(q.dy)}</xdr:rowOff></xdr:from><xdr:ext cx="${Math.round((ext.cx || 0) * kx)}" cy="${Math.round((ext.cy || 0) * ky)}"/>${f}<xdr:clientData/>` }; });
}
