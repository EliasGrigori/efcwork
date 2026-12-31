/* Vértice Docs · Documento (v0.6.293): colar do Word, do Excel, da internet e de outro documento do Vértice com o que veio junto:
   negrito, tabelas, listas, links, títulos e figuras. Antes só entrava o texto (a tabela virava linhas soltas e as linhas se colavam).
   - do Word e do Excel: com a formatação de lá, como no Word;
   - da internet: Mesclar Formatação (o padrão do Word de hoje): negrito, itálico, links, listas e tabelas, com a letra daqui;
   - de outro documento do Vértice: o próprio XML, com as figuras, as listas e os estilos levados juntos (juntarDocx.js).
   Carrega logo depois de abrir (e no uso). O ProseMirror vem do editor (ctx.PM). */
import { lerHtml } from './docx/lerHtmlDoc.js';
import { juntar, soOQueUsa } from './juntarDocx.js';
import { idsUsados, renovarNotas, temNotaOuComentario } from './juntarNotas.js'; /* v0.6.301 */
import { notasDoWord, separarNotasDoWord } from './notasDoHtml.js';
import { guardarGrande, lerGrande } from './copiaGrande.js';
import { inserirComSecoes, secoesDaCopia, semSecoes, temSecao } from './colarSecoes.js'; /* v0.6.308 */

const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', CHAVE = 'efcdocs:clip-doc', MAX = 1.5e6;
const b64 = (u) => { let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
export const doOffice = (h) => /urn:schemas-microsoft-com:office|mso-|class="?Mso|docs-internal-guid|<google-sheets/i.test(h.slice(0, 20000));
/** tem o que o texto comum não leva (letra, tabela, lista, quebra...)? */
export const temForma = (h) => /<(?:b|strong|i|em|u|s|del|table|ul|ol|li|h[1-6]|br|img|a|font|sup|sub|code|pre|blockquote|hr)\b|style=|<p[\s>][\s\S]*<p[\s>]|<div[\s>][\s\S]*<div[\s>]/i.test(h);

/** o HTML como um .docx em pedaços: { partes, corpo, fora }. v0.6.301: as notas e os comentários do Word vêm como notas e comentários */
export function pedacosDoHtml(html0, op) {
  const W = notasDoWord(html0), html = W ? W.html : html0, r = lerHtml(html, op), rel = (id, tipo, alvo, fora) => `<Relationship Id="${id}" Type="${R}/${tipo}" Target="${alvo}"${fora ? ' TargetMode="External"' : ''}/>`, e = (t) => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const fotos = r.fotos.l.map((m, k) => ({ nome: 'word/media/' + m.nome, b64: b64(m.b), k, t: m.f.t }));
  const p = { corpo: r.corpo, fora: r.fora, partes: [{ nome: '[Content_Types].xml', texto: `<Types>${[...new Set(fotos.map((f) => f.t))].map((t) => `<Default Extension="${t}" ContentType="image/${{ emf: 'x-emf', wmf: 'x-wmf' }[t] || t}"/>`).join('')}</Types>` },
    { nome: 'word/_rels/document.xml.rels', texto: `<Relationships>${r.links.map((l, k) => rel('rLk' + (k + 1), 'hyperlink', e(l), 1)).join('')}${fotos.map((f) => rel('rImg' + (f.k + 1), 'image', f.nome.replace('word/', ''))).join('')}</Relationships>` },
    { nome: 'word/styles.xml', texto: `<w:styles ${NS}>${r.titulos}</w:styles>` }, { nome: 'word/numbering.xml', texto: `<w:numbering ${NS}>${r.listas}</w:numbering>` }, ...fotos.map(({ nome, b64: x }) => ({ nome, b64: x }))] };
  return W ? separarNotasDoWord(p, W) : p;
}

/** põe os blocos no lugar da seleção, juntando com o parágrafo do cursor como o Word */
function inserir(ctx, view, blocos0, volta = false) {
  let blocos = blocos0; if (blocos.some((b) => temSecao(b.attrs.pPr))) { const t = inserirComSecoes(ctx, view, blocos, volta); if (t) { view.dispatch(t.setMeta('paste', true).setMeta('uiEvent', 'paste').scrollIntoView()); return true; } blocos = semSecoes(blocos); } /* na tabela e no cabeçalho não há seção */
  const { Slice, Fragment, TextSelection } = ctx.PM, st = view.state, { $from, $to } = st.selection, par = $from.parent, ehP = (n) => n.type.name === 'paragrafo';
  while (blocos.length > 1 && ehP(blocos[blocos.length - 1]) && !blocos[blocos.length - 1].childCount && !ehP(blocos[blocos.length - 2])) blocos.pop(); /* o parágrafo vazio de depois da tabela */
  if (!blocos.length) return true;
  let tr = st.tr;
  if (blocos.length === 1 && ehP(blocos[0]) && par.inlineContent && !(par.childCount === 0 && /<w:(?:numPr|pStyle)\b/.test(blocos[0].attrs.pPr))) tr = tr.replaceSelection(new Slice(blocos[0].content, 0, 0));
  else if (st.selection.empty && ehP(par) && par.childCount === 0 && $from.depth > 0) {
    const ini = $from.before(), sect = /<w:sectPr\b[\s\S]*<\/w:sectPr>|<w:sectPr\b[^>]*\/>/.test(par.attrs.pPr), ult = blocos[blocos.length - 1];
    const l = sect || !ehP(ult) ? [...blocos, par] : blocos; tr = tr.replaceWith(ini, ini + par.nodeSize, l);
    const fim = tr.mapping.map(ini + par.nodeSize); tr = tr.setSelection(TextSelection.near(tr.doc.resolve(Math.max(0, fim - 1)), -1));
  } else tr = tr.replaceSelection(new Slice(Fragment.from(blocos), ehP(blocos[0]) ? 1 : 0, ehP(blocos[blocos.length - 1]) && $to.parent.inlineContent ? 1 : 0));
  view.dispatch(tr.setMeta('paste', true).setMeta('uiEvent', 'paste').scrollIntoView());
  return true;
}
const blocosDe = (ctx, corpo) => { const d = ctx.PM.paraPm(ctx.PM.lerCorpo(`<w:document ${NS}><w:body>${corpo}</w:body></w:document>`), ctx.PM.esquema, ctx.E()), l = []; d.forEach((n) => { if (!(n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:sectPr')) l.push(n); }); return l; };
/** corpo e partes de fora → no lugar do cursor */
export function porDeFora(ctx, view, origem, corpo) {
  let j = null; ctx.mudarPartes((ps) => { j = juntar(ps, origem, corpo, { secoes: true }); return j.partes; });
  return inserir(ctx, view, blocosDe(ctx, j.corpo));
}

/** os números de notas e comentários que estão no texto agora */
function idsNoTexto(doc) { let x = ''; doc.descendants((n) => { if (n.type.name !== 'paragrafo' && n.attrs && n.attrs.bruto && temNotaOuComentario(n.attrs.bruto)) x += n.attrs.bruto; }); return idsUsados(x); }
/** cola no mesmo documento: a nota e o comentário copiados viram outros iguais, como no Word */
function colarAqui(ctx, view, corpo0) {
  const g = guardada && guardada.cortou, st = view.state, volta = !!g && st.selection.empty && g.doc === st.doc && g.pos === st.selection.from; /* v0.6.308: recortou e colou no mesmo lugar, sem mexer em mais nada: as seções voltam como eram */
  let corpo = volta ? g.corpo : corpo0; if (temNotaOuComentario(corpo0)) ctx.mudarPartes((ps) => { const r = renovarNotas(ps, corpo, idsNoTexto(view.state.doc)); corpo = r.corpo; return r.partes; });
  return inserir(ctx, view, blocosDe(ctx, corpo), volta);
}
/** v0.6.301: arrastar com Ctrl (copiar arrastando) um trecho com nota ou comentário */
export function soltarCopia(ctx, view, fatia, pos) {
  const q = corpoDaFatia(ctx, fatia); if (!q || !temNotaOuComentario(q.corpo)) return false;
  view.dispatch(view.state.tr.setSelection(ctx.PM.TextSelection.near(view.state.doc.resolve(pos)))); return colarAqui(ctx, view, q.corpo);
}

/** cola o HTML. Devolve false quando o caminho comum já serve. */
export function colarHtml(ctx, view, html, senao = null) {
  if (!view.editable) return false;
  const id = (/data-vtx-doc="([^"]+)"/.exec(html) || [])[1];
  if (id || /data-pm-slice/.test(html)) {
    const c = id && copiaDe(id); if (!c) return false;
    if (c.grande) { /* v0.6.301: a cópia grande de outra aba está no banco do aparelho; se já não estiver, entra como antes */
      lerGrande(id).then((g) => { if (view.isDestroyed) return; if (g) porDeFora(ctx, view, g.partes, g.corpo); else if (senao) senao(); });
      return true;
    }
    if (c.doc === ctx.idDoc && !c.tabela && !c.secao && !temNotaOuComentario(c.corpoAqui)) return false; /* o próprio documento, sem tabela: já entra igual */
    if (c.doc === ctx.idDoc) return colarAqui(ctx, view, c.corpoAqui);
    return porDeFora(ctx, view, c.partes, c.corpo);
  }
  if (!temForma(html)) return false;
  const $f = view.state.selection.$from, p = $f.parent.type.name === 'paragrafo' ? $f.parent.attrs.pPr : '', r = ctx.E().paragrafo(p, { semNumero: true }).r, office = doOffice(html);
  let q; try { q = pedacosDoHtml(html, { base: { f: r.fonte || '', tam: r.pt || 11 }, util: ctx.largura(), mesclar: !office }); } catch { return false; } /* sem texto nenhum */
  const ok = porDeFora(ctx, view, q.partes, q.corpo);
  if (q.fora.some((x) => /[Ii]magem/.test(x)) && ctx.aoAviso) ctx.aoAviso('O texto entrou, mas as imagens não: elas estão só na internet ou no outro programa. Copie cada imagem sozinha e cole.');
  return ok;
}

/* ---------- a cópia feita aqui ---------- */
let guardada = null;
function copiaDe(id) { if (guardada && guardada.id === id) return guardada; try { const g = JSON.parse(localStorage.getItem(CHAVE) || 'null'); return g && g.id === id ? g : null; } catch { return null; } }
/** a fatia (Slice do ProseMirror) como XML: { corpo, tabela } ou null */
function corpoDaFatia(ctx, fatia, doc0 = null, crua = false) {
  const { esquema, dePm, blocoXml } = ctx.PM; let c = fatia.content; const tipo = c.firstChild && c.firstChild.type.name;
  if (tipo === 'celula') c = ctx.PM.Fragment.from(esquema.nodes.linha.create(null, c)); if (tipo === 'celula' || tipo === 'linha') c = ctx.PM.Fragment.from(esquema.nodes.tabela.create({ cabeca: gradeDe(c.firstChild) }, c));
  let doc; try { doc = esquema.nodes.doc.create(null, c); doc.check(); } catch { return null; }
  const secao = temSecao(JSON.stringify(c.content.map((n) => (n.attrs && n.attrs.pPr) || ''))); if (secao) doc = esquema.nodes.doc.create(null, secoesDaCopia(c, doc0 || ctx.view.state.doc, fatia.openEnd > 0, crua));
  const corpo = dePm(doc, { antes: '', depois: '', blocos: [] }).blocos.map(blocoXml).join(''); let tabela = false; doc.forEach((n) => { if (n.type.name === 'tabela') tabela = true; });
  return { corpo, tabela, secao };
}
/** guarda o que foi copiado e devolve o código que vai no HTML, ou '' */
export function guardarCopia(ctx, fatia, doc = null) {
  const q = corpoDaFatia(ctx, fatia, doc); if (!q) return ''; const { corpo, tabela, secao } = q;
  const m = soOQueUsa(ctx.partes(), corpo), id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  guardada = { id, doc: ctx.idDoc, tabela, secao, corpoAqui: corpo, corpo: m.corpo, partes: m.partes, cortou: secao && doc && ctx.view.state.doc !== doc ? { doc: ctx.view.state.doc, pos: ctx.view.state.selection.from, corpo: corpoDaFatia(ctx, fatia, doc, true).corpo } : null };
  try {
    const s = JSON.stringify({ ...guardada, corpoAqui: undefined, cortou: undefined, doc: '' }), g = s.length >= MAX; localStorage.setItem(CHAVE, g ? JSON.stringify({ id, grande: 1 }) : s);
    guardarGrande(g ? id : null, g ? { corpo: m.corpo, partes: m.partes } : null); /* acima de 1,5 MB vai para o banco do aparelho; a cópia pequena apaga a grande de antes */
  } catch { try { localStorage.removeItem(CHAVE); } catch { /* sem guarda */ } }
  return id;
}
const gradeDe = (linha) => { let g = ''; linha.forEach((c) => { const n = +((/<w:gridSpan\b[^>]*w:val="(\d+)"/.exec(c.attrs.cabeca) || [])[1] || 1), w = +((/<w:tcW\b[^>]*w:w="(\d+)"/.exec(c.attrs.cabeca) || [])[1] || 2000); for (let i = 0; i < n; i++) g += `<w:gridCol w:w="${Math.round(w / n)}"/>`; }); return `<w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((k) => `<w:${k} w:val="single" w:sz="4" w:space="0" w:color="auto"/>`).join('')}</w:tblBorders></w:tblPr><w:tblGrid>${g}</w:tblGrid>`; };
