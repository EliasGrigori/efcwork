/* Vértice Docs · Documento (v0.6.308): copiar e colar levando as seções: papel, orientação, margens, colunas, cabeçalho e rodapé.
   No Word a quebra de seção guarda o jeito da parte de CIMA dela. Por isso a cópia só leva a seção quando a quebra foi copiada junto, e colar
   uma quebra no meio do texto deitaria também o que já estava antes. Aqui o que vem antes do cursor é fechado com o jeito que já tinha, e o
   que vem depois continua com o do documento. */
import { porPPr, porSect } from './docx/propsXml.js';
import { comReferencia, criarParte, referencia } from './cabecalhoRodape.js';
import { SECT_PADRAO, porSecao, sectDoPPr, todasAsSecoes } from './secoes.js';

const TIPOS = ['header', 'footer'], KINDS = ['default', 'first', 'even'], cada = (f) => { for (const t of TIPOS) for (const k of KINDS) f(t, k); };
export const temSecao = (xml) => /<w:sectPr\b/.test(xml || '');
const comSect = (n, sect) => n.type.create({ ...n.attrs, pPr: porPPr(n.attrs.pPr || '<w:pPr/>', 'w:sectPr', sect), bruto: '', assin: '' }, n.content, n.marks);
const ehP = (n) => n.type.name === 'paragrafo';
/** os cabeçalhos e rodapés que valem na seção i, escritos nela (sem depender do Vincular ao Anterior) */
export function comRefs(sects, i) {
  let s = sects[i]; cada((t, k) => { if (referencia(s, t, k)) return; for (let j = i - 1; j >= 0; j--) { const id = referencia(sects[j], t, k); if (id) { s = comReferencia(s, t, id, k); return; } } }); return s;
}
/** o que foi copiado (Fragment): cada quebra leva os cabeçalhos dela; a do último parágrafo só vai se ele foi copiado inteiro (com a marca) */
export function secoesDaCopia(conteudo, doc, aberto, crua = false) {
  if (!conteudo.firstChild) return conteudo; let l = [], mudou = false; conteudo.forEach((n) => l.push(n)); if (!l.some((n) => ehP(n) && sectDoPPr(n.attrs.pPr))) return conteudo;
  const todas = todasAsSecoes(doc), sects = todas.map((s) => s.sect);
  l = l.map((n, k) => { if (!ehP(n) || !sectDoPPr(n.attrs.pPr)) return n; mudou = true; if (k === l.length - 1 && aberto) return comSect(n, null); if (crua) return n; const i = todas.findIndex((s) => s.node.attrs === n.attrs); return i < 0 ? n : comSect(n, comRefs(sects, i)); });
  return mudou ? conteudo.constructor.from(l) : conteudo;
}
export const semSecoes = (blocos) => blocos.map((b) => (ehP(b) && sectDoPPr(b.attrs.pPr) ? comSect(b, null) : b));

/** põe os blocos com seções no cursor; null quando ali não cabe seção (tabela, cabeçalho, nota): aí entram sem elas */
export function inserirComSecoes(ctx, view, blocos, volta = false) {
  const { TextSelection } = ctx.PM, st = view.state; let tr = st.tr; if (!st.selection.empty) tr = tr.deleteSelection();
  const $f = tr.selection.$from, par = $f.parent; if ($f.depth !== 1 || !ehP(par)) return null;
  const secs = todasAsSecoes(tr.doc), i = $f.index(0), si = secs.findIndex((s) => s.indice >= i); if (si < 0 || secs[secs.length - 1].emParagrafo) return null;
  const s = secs[si], ini = si ? secs[si - 1].indice + 1 : 0, corte = $f.parentOffset, antes = par.content.cut(0, corte), depois = par.content.cut(corte), haAntes = i > ini || antes.size > 0;
  /* o jeito de cima é o de antes de apagar a seleção (ela pode ter levado uma quebra) */
  const velhas = todasAsSecoes(st.doc), k0 = velhas.findIndex((x) => x.indice >= st.selection.$from.index(0)), sect0 = comRefs(velhas.map((x) => x.sect), k0), sectB = comRefs(secs.map((x) => x.sect), si);
  /* a parte de baixo: começa em página nova, não repete a capa nem recomeça os números, e não herda o cabeçalho do que foi colado */
  let baixo = volta ? s.sect : porSect(sectB, 'w:type', null); if (haAntes && !volta) { baixo = porSect(baixo, 'w:titlePg', null); baixo = baixo.replace(/(<w:pgNumType\b[^>]*?)\sw:start="[^"]*"/, '$1').replace(/<w:pgNumType\s*\/>/, ''); }
  const colados = blocos.map((b) => (ehP(b) ? sectDoPPr(b.attrs.pPr) : '')).filter(Boolean), falta = []; if (!volta) cada((t, k) => { if (!referencia(baixo, t, k) && colados.some((x) => referencia(x, t, k))) falta.push([t, k]); });
  if (falta.length) { const feitas = {}; ctx.mudarPartes((ps0) => { let ps = ps0; for (const [t] of falta) if (!feitas[t]) { const r = criarParte(ps, t); ps = r.partes; feitas[t] = r.rId; } return ps; }); for (const [t, k] of falta) baixo = comReferencia(baixo, t, feitas[t], k); }
  const novos = [], ate = $f.before(1), aPar = { ...par.attrs, bruto: '', assin: '' }, semS = (p) => porPPr(p || '<w:pPr/>', 'w:sectPr', null);
  /* a primeira seção colada é igual à de cima (cortou e colou no lugar): não precisa fechar antes */
  const nu = (x) => x.replace(/\sw:rsid\w*="[^"]*"/g, ''), igual = haAntes && (volta || nu(colados[0]) === nu(sect0)), l = [...blocos]; if (igual && antes.size && ehP(l[0])) l[0] = par.type.create({ ...aPar, pPr: porPPr(par.attrs.pPr || '<w:pPr/>', 'w:sectPr', sectDoPPr(l[0].attrs.pPr) || null) }, antes.append(l[0].content)); else if (igual && antes.size) l.unshift(par.type.create({ ...aPar, pPr: semS(par.attrs.pPr) }, antes));
  let fecha = null; if (haAntes && !igual) { if (antes.size) novos.push(par.type.create({ ...aPar, pPr: porPPr(par.attrs.pPr || '<w:pPr/>', 'w:sectPr', sect0) }, antes)); else { const b = tr.doc.child(i - 1); if (ehP(b)) fecha = { pos: ate - b.nodeSize, b }; else novos.push(par.type.create({ pPr: `<w:pPr>${sect0}</w:pPr>`, abre: '<w:p>' })); } }
  const ult = l[l.length - 1], fim = s.emParagrafo && s.indice === i ? baixo : null; let resto;
  if (ehP(ult) && !sectDoPPr(ult.attrs.pPr)) { l.pop(); const doPar = depois.size > 0 || !ult.childCount; resto = par.type.create({ ...(doPar ? aPar : { ...ult.attrs, bruto: '', assin: '' }), pPr: porPPr((doPar ? par : ult).attrs.pPr || '<w:pPr/>', 'w:sectPr', fim) }, ult.content.append(depois)); } else resto = par.type.create({ ...aPar, pPr: fim ? porPPr(par.attrs.pPr || '<w:pPr/>', 'w:sectPr', fim) : semS(par.attrs.pPr) }, depois);
  novos.push(...l, resto); if (!fim) porSecao(tr, s, baixo); if (fecha) tr.setNodeMarkup(fecha.pos, null, { ...fecha.b.attrs, pPr: porPPr(fecha.b.attrs.pPr || '<w:pPr/>', 'w:sectPr', sect0), bruto: '', assin: '' });
  const tam = novos.slice(0, -1).reduce((n, b) => n + b.nodeSize, 0); tr = tr.replaceWith(ate, ate + par.nodeSize, novos); return tr.setSelection(TextSelection.near(tr.doc.resolve(ate + tam + 1 + resto.content.size - depois.size), -1));
}
export { SECT_PADRAO };
