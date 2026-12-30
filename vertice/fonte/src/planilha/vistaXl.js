/* Vértice Docs · Planilha (v0.6.177, 0.8.3c): a vista de cada aba do Excel (fecha o L-06 e a parte do zoom do L-10).
   O Excel guarda em cada aba onde ela estava rolada (célula do canto de cima), a célula escolhida e o zoom. Antes a planilha abria
   no começo, com 100%, e ao salvar isso se perdia. Agora a aba abre onde estava no Excel (a primeira vez que aparece) e o arquivo
   salvo leva a mesma vista de volta. aba.vistaXl = { tl: 'B50', at: 'C55', sq: 'C55:D60', z: 80 } (só o que não é o padrão). */
import { lerChave, letraCol } from './ref.js';

/** <sheetView> da aba (atributos e miolo) → vistaXl ou null */
export function lerVista(sv, cong) {
  if (!sv) return null;
  const a = sv.a || {}, d = sv.dentro || '';
  const pane = /<pane\b([^>]*)\/?>/.exec(d), pa = pane ? Object.fromEntries([...pane[1].matchAll(/(\w+)="([^"]*)"/g)].map((m) => [m[1], m[2]])) : {};
  const sels = [...d.matchAll(/<selection\b([^>]*)\/?>/g)].map((m) => Object.fromEntries([...m[1].matchAll(/(\w+)="([^"]*)"/g)].map((x) => [x[1], x[2]])));
  const sel = sels.find((s) => s.pane === pa.activePane) || sels[sels.length - 1] || {};
  const v = {};
  const tl = (cong && (cong.l > 0 || cong.c > 0) ? pa.topLeftCell : a.topLeftCell) || '';
  const cantoPadrao = cong && (cong.l > 0 || cong.c > 0) ? letraCol(cong.c || 0) + ((cong.l || 0) + 1) : 'A1';
  if (tl && lerChave(tl) && tl.toUpperCase() !== cantoPadrao) v.tl = tl.toUpperCase();
  const naParteCongelada = (k) => { const q = k && lerChave(k); return !!(q && cong && ((cong.l > 0 && q.l < cong.l) || (cong.c > 0 && q.c < cong.c))); };
  /* com painel congelado, a célula escolhida igual ao canto é o padrão; e a que fica na parte congelada não volta (o app grava a do canto) */
  const padraoCongelado = cong && (cong.l > 0 || cong.c > 0) && sel.activeCell && ((sel.activeCell === pa.topLeftCell && (!sel.sqref || sel.sqref === sel.activeCell)) || naParteCongelada(sel.activeCell));
  if (!padraoCongelado && sel.activeCell && lerChave(sel.activeCell) && sel.activeCell.toUpperCase() !== 'A1') v.at = sel.activeCell.toUpperCase();
  if (!padraoCongelado && sel.sqref && /^[A-Z]+\d+(:[A-Z]+\d+)?$/i.test(sel.sqref) && sel.sqref.toUpperCase() !== (v.at || 'A1')) v.sq = sel.sqref.toUpperCase();
  const z = Math.round(+(a.zoomScale || 100));
  if (Number.isFinite(z) && z >= 10 && z <= 400 && z !== 100) v.z = z;
  return Object.keys(v).length ? v : null;
}

/** atributos e elementos para o <sheetView> salvo: { zoom: ' zoomScale="80"', tl (célula do canto), sel: { at, sq } } */
export function vistaParaGravar(vx, cong) {
  const out = { zoom: '', tl: null, at: null, sq: null };
  if (!vx) return out;
  if (vx.z && vx.z !== 100) out.zoom = ` zoomScale="${vx.z}" zoomScaleNormal="${vx.z}"`;
  const p = vx.tl && lerChave(vx.tl);
  /* com painel congelado, o canto de baixo não pode ficar dentro da parte congelada */
  if (p && (!cong || ((!(cong.l > 0) || p.l >= cong.l) && (!(cong.c > 0) || p.c >= cong.c)))) out.tl = vx.tl;
  const at = vx.at && lerChave(vx.at);
  const congelada = (q) => cong && ((cong.l > 0 && q.l < cong.l) || (cong.c > 0 && q.c < cong.c));
  if (at && !congelada(at)) { out.at = vx.at; out.sq = vx.sq || vx.at; } /* na parte congelada, fica a do canto (como antes) */
  return out;
}

/** v0.6.302 (L-118): a vista de agora no lugar da que veio: { z (1 = 100%), canto: { l, c }, sel }. Só entra o que não é o padrão */
export function vistaDeAgora(velha, { z, canto, sel } = {}, cong = null) {
  const v = { ...(velha || {}) };
  if (z) { const q = Math.round(z * 100); if (q === 100) delete v.z; else v.z = q; }
  if (canto) { if (canto.l > ((cong && cong.l) || 0) || canto.c > ((cong && cong.c) || 0)) v.tl = celulaTexto(Math.max(canto.l, (cong && cong.l) || 0), Math.max(canto.c, (cong && cong.c) || 0)); else delete v.tl; }
  if (sel && sel.ativa) {
    const { l, c } = sel.ativa, f = sel.faixas.find((q) => l >= Math.min(q.l1, q.l2) && l <= Math.max(q.l1, q.l2) && c >= Math.min(q.c1, q.c2) && c <= Math.max(q.c1, q.c2)) || { l1: l, l2: l, c1: c, c2: c }, at = celulaTexto(l, c), a = celulaTexto(Math.min(f.l1, f.l2), Math.min(f.c1, f.c2)), b = celulaTexto(Math.max(f.l1, f.l2), Math.max(f.c1, f.c2)), sq = a === b ? a : a + ':' + b;
    if (at === 'A1' && sq === 'A1') { delete v.at; delete v.sq; } else { v.at = at; if (sq === at) delete v.sq; else v.sq = sq; }
  }
  return Object.keys(v).length ? v : null;
}

/** a seleção inicial da aba pela vista (ou null) */
export function selecaoDaVista(vx) {
  const a = vx && vx.at && lerChave(vx.at);
  if (!a) return null;
  const [p1, p2] = String(vx.sq || vx.at).split(':').map(lerChave);
  const f = p1 ? { l1: Math.min(p1.l, (p2 || p1).l), c1: Math.min(p1.c, (p2 || p1).c), l2: Math.max(p1.l, (p2 || p1).l), c2: Math.max(p1.c, (p2 || p1).c) } : { l1: a.l, c1: a.c, l2: a.l, c2: a.c };
  return { ativa: { l: a.l, c: a.c }, faixas: [f] };
}
export const cantoDaVista = (vx) => (vx && vx.tl ? lerChave(vx.tl) : null);
export const celulaTexto = (l, c) => letraCol(c) + (l + 1);
