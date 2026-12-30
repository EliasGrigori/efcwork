/* Vértice Docs · Documento (v0.6.298): Controlar Alterações no que não é letra, como no Word: a marca ¶ (juntar e separar parágrafos), a imagem,
   a linha de tabela e a tabela inteira. Antes, inserir uma linha marcava a tabela TODA como inserida (rejeitar apagava o texto dela), juntar
   parágrafos não fazia nada e a imagem apagada sumia sem marca. Aceitar e Rejeitar (comandosAlteracoes.js) já entendem estas marcas.
   O ProseMirror só entra pelos nós que chegam. */
import { Fragment } from 'prosemirror-model';
import { porPPr, filhoXml } from './docx/propsXml.js';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const autorXml = esc;
const autorDe = (x) => (/\sw:author="([^"]*)"/.exec(x) || ['', ''])[1];
const tag = (r) => `<w:${r.t} w:id="${r.id}" w:author="${esc(r.autor)}" w:date="${r.data}"/>`;
const T = (t) => new RegExp(`<w:${t}\\b[^>]*\\/>`), marcaEm = (x) => { const d = T('del').exec(x), i = T('ins').exec(x); return d ? { t: 'del', autor: autorDe(d[0]), ins: !!i } : i ? { t: 'ins', autor: autorDe(i[0]), ins: false } : null; };
const semRev = (x, so = '') => x.replace(so === 'del' ? /<w:del\b[^>]*\/>/g : /<w:(?:ins|del)\b[^>]*\/>/g, '');
/** a marca da ¶: { t, autor, ins } ou null (ins: foi inserida por outra pessoa antes de ser excluída) */
export function marcaPar(pPr) { return marcaEm(/<w:rPr>/.test(pPr || '') ? filhoXml(pPr, 'w:pPr', 'w:rPr') : ''); }
export function comMarcaPar(pPr, r) { const x = pPr || '<w:pPr></w:pPr>', rp = filhoXml(x, 'w:pPr', 'w:rPr'), d = rp && !/\/>$/.test(rp) ? semRev(rp.slice(7, -8), r.t === 'del' ? 'del' : '') : '', i = r.t === 'del' ? T('ins').exec(d) : null; return porPPr(x, 'w:rPr', `<w:rPr>${i ? i[0] : ''}${tag(r)}${i ? d.replace(i[0], '') : d}</w:rPr>`); }
export function semMarcaPar(pPr, so = '') { return (pPr || '').replace(/<w:rPr>[\s\S]*?<\/w:rPr>/, (x) => (semRev(x, so) === '<w:rPr></w:rPr>' ? '' : semRev(x, so))).replace(/^<w:pPr><\/w:pPr>$/, ''); }
/** pPr com as marcas de ¶ que estão no pPr de outro parágrafo (juntar de verdade: a ¶ que fica é a do segundo) */
export function comMarcasDe(pPr, origem) { const l = (/<w:rPr>/.test(origem || '') ? filhoXml(origem, 'w:pPr', 'w:rPr').match(/<w:(?:ins|del)\b[^>]*\/>/g) : null) || [], x = semMarcaPar(pPr); if (!l.length) return x; const y = x || '<w:pPr></w:pPr>', rp = filhoXml(y, 'w:pPr', 'w:rPr'); return porPPr(y, 'w:rPr', `<w:rPr>${l.join('')}${rp && !/\/>$/.test(rp) ? rp.slice(7, -8) : ''}</w:rPr>`); }
const minha = (m, autor) => !!m && m.t === 'ins' && m.autor === esc(autor);
/** a linha com a marca do Word (no fim do trPr, antes do trPrChange) */
export function comMarcaLinha(cabeca, r) {
  const c = cabeca || '', m = /<w:trPr>([\s\S]*?)<\/w:trPr>|<w:trPr\/>/.exec(c); if (!m) return c + `<w:trPr>${tag(r)}</w:trPr>`;
  const d = semRev(m[1] || '', r.t === 'del' ? 'del' : ''), k = d.search(/<w:trPrChange\b/); return c.replace(m[0], () => `<w:trPr>${k < 0 ? d + tag(r) : d.slice(0, k) + tag(r) + d.slice(k)}</w:trPr>`);
}
export const marcaLinha = (cabeca) => { const m = /<w:trPr>([\s\S]*?)<\/w:trPr>/.exec(cabeca || ''), x = m && marcaEm(m[1]); return x || null; };
/** a figura (imagem, forma, gráfico) que dá para marcar: um trecho só, com desenho */
export const figuraSolta = (n) => n.type.name === 'ilhaInline' && /^<w:r\b/.test(n.attrs.bruto) && /<w:drawing\b|<w:pict\b/.test(n.attrs.bruto) && !/<w:fldChar\b|<w:instrText\b/.test(n.attrs.bruto);
const envolto = (n) => { const m = n.type.name === 'ilhaInline' && /^<w:(ins|del)\b[^>]*>(<w:del\b)?/.exec(n.attrs.bruto); return m ? { t: m[2] ? 'del' : m[1], autor: autorDe(m[0]) } : null; };
export const figuraMarcada = (n, r) => n.type.create({ ...n.attrs, bruto: tag(r).replace(/\/>$/, '>') + n.attrs.bruto + `</w:${r.t}>`, nome: 'w:' + r.t, velho: null }, null, n.marks);

/** o conteúdo com tudo marcado (r: a marca). Devolve um Fragment; o que a própria pessoa inseriu e agora apaga some. */
export function marcarConteudo(frag, r, tipo) {
  const out = [];
  frag.forEach((n) => {
    if (n.isText) { const m = n.marks.find((x) => x.type === tipo); if (r.t === 'del' && m && m.attrs.t === 'ins') { if (m.attrs.autor !== r.autor) out.push(n.mark(tipo.create({ ...r, ins: { id: m.attrs.id, autor: m.attrs.autor, data: m.attrs.data } }).addToSet(n.marks))); return; } out.push(m ? n : n.mark(tipo.create(r).addToSet(n.marks))); return; }
    if (n.type.name === 'ilhaInline') { const e = envolto(n); if (r.t === 'del' && minha(e, r.autor)) return; if (r.t === 'del' && e && e.t === 'ins') { out.push(n.type.create({ ...n.attrs, bruto: n.attrs.bruto.replace(/^<w:ins\b[^>]*>/, (x) => x + tag(r).replace(/\/>$/, '>')).replace(/<\/w:ins>$/, '</w:del></w:ins>') }, null, n.marks)); return; } out.push(!e && figuraSolta(n) ? figuraMarcada(n, r) : n); return; }
    if (n.type.name === 'paragrafo') { const m = marcaPar(n.attrs.pPr); out.push(n.type.create({ ...n.attrs, pPr: m && (r.t === 'ins' || m.t === 'del') ? n.attrs.pPr : comMarcaPar(n.attrs.pPr, r) }, marcarConteudo(n.content, r, tipo))); return; }
    if (n.type.name === 'linha') { const m = marcaLinha(n.attrs.cabeca); if (r.t === 'del' && minha(m, r.autor)) return; out.push(n.type.create({ ...n.attrs, cabeca: m && (r.t === 'ins' || m.t === 'del') ? n.attrs.cabeca : comMarcaLinha(n.attrs.cabeca, r) }, marcarConteudo(n.content, r, tipo))); return; }
    if (n.type.name === 'celula' || n.type.name === 'tabela') { const c = marcarConteudo(n.content, r, tipo); if (c.childCount) out.push(n.copy(c)); return; }
    out.push(n);
  });
  return Fragment.fromArray(out);
}

/** O que foi apagado (slice), marcado, para voltar ao lugar. { itens: Fragment, par: pPr → pPr ou null } — par: o que fazer com a ¶ do
    parágrafo onde o cursor ficou (o começo do pedaço é a continuação dele). null: não dá para controlar (entrou no meio de uma tabela). */
export function apagadoMarcado(slice, r, tipo) {
  if (slice.openStart > 1 || slice.openEnd > 1) return null;
  const l = []; slice.content.forEach((n) => l.push(n)); const n = l.length;
  if (!n) return null; if (l[0].isInline) return { itens: marcarConteudo(slice.content, r, tipo), par: null };
  const saida = []; let par = null, junto = false, cola = null; /* cola: o conteúdo que veio de um parágrafo cuja ¶ era minha (junta de verdade) */
  l.forEach((x, k) => {
    if (x.type.name === 'ilhaBloco') return; /* controle e marcador de bloco: o Word também não marca assim */
    if (x.type.name !== 'paragrafo') { if (cola) { saida.push(cola); cola = null; } const f = marcarConteudo(Fragment.from(x), r, tipo); f.forEach((y) => saida.push(y)); return; }
    const fecha = k < n - 1 || !slice.openEnd, abre1 = k === 0 && slice.openStart === 1, m = marcaPar(x.attrs.pPr), meu = fecha && minha(m, r.autor);
    let c = marcarConteudo(x.content, r, tipo), p = x; if (cola) { c = cola.content.append(c); if (saida.length === 0 && slice.openStart === 1) p = cola; cola = null; }
    const primeiro = saida.length === 0 && slice.openStart === 1;
    if (meu && k < n - 1 && l[k + 1].type.name === 'paragrafo') { if (primeiro) junto = true; cola = p.copy(c); return; }
    if (meu && !abre1 && !slice.openStart && !c.size) return; /* o parágrafo inteiro era meu */
    if (primeiro) { const de = junto ? x.attrs.pPr : null, risca = fecha && !(m && m.t === 'del'); if (junto || risca) par = (pp) => { const y = de == null ? pp : comMarcasDe(pp, de); return risca ? comMarcaPar(y, r) : y; }; }
    if (fecha && !meu && !primeiro) { p = p.type.create({ ...p.attrs, pPr: m && m.t === 'del' ? p.attrs.pPr : comMarcaPar(x.attrs.pPr, r) }); }
    saida.push(p.copy(c));
  });
  if (cola) saida.push(cola);
  return { itens: Fragment.fromArray(saida), par };
}

const igual = (a, b) => a === b || (a.childCount === b.childCount && (() => { for (let i = 0; i < a.childCount; i++) if (!a.child(i).content.eq(b.child(i).content)) return false; return true; })());
/** a mesma tabela antes e depois de um comando (inserir ou excluir linha): devolve a nova com as marcas, ou null (nada a marcar: mudou coluna, largura...) */
export function tabelaMarcada(velha, nova, r, tipo) {
  const A = [], B = []; velha.forEach((x) => A.push(x)); nova.forEach((x) => B.push(x)); const n = A.length, m = B.length; if (n * m > 4e6) return null;
  const L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = igual(A[i], B[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  if (!L[0][0]) return null; const out = []; let mudou = false, i = 0, j = 0;
  const vao = (a, b) => { /* linhas sem par: as que sobram de um lado entraram ou saíram */
    const k = Math.min(a.length, b.length); for (let q = 0; q < k; q++) out.push(b[q]);
    for (const x of b.slice(k)) { mudou = true; marcarConteudo(Fragment.from(x), { ...r, t: 'ins' }, tipo).forEach((y) => out.push(y)); }
    for (const x of a.slice(k)) { mudou = true; marcarConteudo(Fragment.from(x), { ...r, t: 'del' }, tipo).forEach((y) => out.push(y)); }
  };
  let pa = [], pb = []; while (i < n || j < m) { if (i < n && j < m && igual(A[i], B[j])) { vao(pa, pb); pa = []; pb = []; out.push(B[j]); i++; j++; } else if (j >= m || (i < n && L[i + 1][j] >= L[i][j + 1])) pa.push(A[i++]); else pb.push(B[j++]); } vao(pa, pb);
  return mudou && out.length ? nova.copy(Fragment.fromArray(out)) : null;
}
