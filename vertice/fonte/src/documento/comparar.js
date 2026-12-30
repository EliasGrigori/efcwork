/* Vértice Docs · Documento (v0.6.147, 0.7.5d): Revisão › Comparar e Combinar, como no Word (W309, W310).
   Comparar: o documento revisado contra o original vira um documento novo com as diferenças em alterações controladas (o que
   saiu fica excluído, o que entrou fica inserido), no nome escolhido em "Rotular alterações com". As alterações que já estavam
   nos dois contam como aceitas (como no Word). Combinar: igual, mas guarda as alterações que o revisado já tinha e junta os
   comentários dos dois. Parte sem tela (testada no node); carrega no uso.
   Como compara: 1º os parágrafos (o mais longo trecho em comum), depois, nos parágrafos que mudaram, palavra por palavra. */
import { juntar } from './docx/lerDocx.js';
import { xmlDecidido, rPrAceito, pPrAceito, semMarcaPar } from './comandosAlteracoes.js';
import { porPPr, filhoXml } from './docx/propsXml.js';
import { lerComentarios, comComentario } from './comentariosXml.js';
import { compararTabelas, daParaComparar } from './compararTabela.js'; /* v0.6.296 */

const RE_TOKEN = /\s+|\p{N}+(?:[.,:/]\p{N}+)*%?|[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*|[^\s\p{L}\p{N}]/gu; /* número com vírgula, data e hora contam como uma palavra */
const ehMarcaCom = (b) => /^<w:commentRange(?:Start|End)\b[^>]*\/>$|^<w:r\b[^>]*>(?:<w:rPr>[\s\S]*?<\/w:rPr>)?<w:commentReference\b[^>]*\/><\/w:r>$/.test(b || '');

/** o corpo com todas as alterações controladas aceitas (texto, formatação, parágrafo e o que está nas ilhas) */
export function aceitarCorpo(corpo) {
  const p = (b) => {
    if (b.tipo !== 'p') return { ...b, bruto: xmlDecidido(b.bruto, true) };
    const itens = b.itens.filter((i) => !(i.tipo === 'texto' && i.rev && i.rev.t === 'del')).map((i) => (i.tipo === 'texto' ? { tipo: 'texto', texto: i.texto, rPr: rPrAceito(i.rPr || '') } : { ...i, bruto: xmlDecidido(i.bruto, true) })).filter((i) => i.tipo !== 'ilha' || i.bruto);
    return { ...b, pPr: semMarcaPar(pPrAceito(b.pPr || '')), itens: juntar(itens), bruto: '', assin: '' };
  };
  return { ...corpo, blocos: corpo.blocos.map(p).filter((b) => b.tipo === 'p' || b.bruto) };
}

const textoDe = (b) => (b.tipo === 'p' ? b.itens.map((i) => (i.tipo === 'texto' ? (i.rev && i.rev.t === 'del' ? '' : i.texto) : ehMarcaCom(i.bruto) ? '' : i.bruto)).join('') : b.bruto);
function tokens(itens) {
  const out = [];
  for (const i of itens) {
    if (i.tipo !== 'texto') { out.push({ k: ehMarcaCom(i.bruto) ? '\u0000com' + Math.random() : 'i' + i.bruto, item: i }); continue; }
    for (const m of i.texto.matchAll(RE_TOKEN)) out.push({ k: (i.rev && i.rev.t === 'del' ? '\u0000del' : 'x') + m[0], s: m[0], rPr: i.rPr || '', rev: i.rev || null });
  }
  return out;
}
/** pares iguais (i, j) do mais longo trecho em comum de a e b (pelas chaves) */
function lcs(a, b, chave = (x) => x) {
  const n = a.length, m = b.length;
  if (!n || !m) return [];
  if (n * m > 25e6) { /* grande demais: só o começo e o fim iguais */
    const par = []; let i = 0; while (i < n && i < m && chave(a[i]) === chave(b[i])) { par.push([i, i]); i++; }
    let x = n - 1, y = m - 1; const fim = []; while (x >= i && y >= i && chave(a[x]) === chave(b[y])) { fim.push([x, y]); x--; y--; }
    return [...par, ...fim.reverse()];
  }
  const ka = a.map(chave), kb = b.map(chave), L = new Uint32Array((n + 1) * (m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i * (m + 1) + j] = ka[i] === kb[j] ? L[(i + 1) * (m + 1) + j + 1] + 1 : Math.max(L[(i + 1) * (m + 1) + j], L[i * (m + 1) + j + 1]);
  const out = []; let i = 0, j = 0;
  while (i < n && j < m) { if (ka[i] === kb[j]) { out.push([i, j]); i++; j++; } else if (L[(i + 1) * (m + 1) + j] >= L[i * (m + 1) + j + 1]) i++; else j++; }
  return out;
}
/** a marca ¶ do parágrafo inserida ou excluída (no rPr do pPr, onde o Word guarda) */
function comMarcaPar(pPr, rev) {
  const rPr = filhoXml(pPr || '<w:pPr></w:pPr>', 'w:pPr', 'w:rPr');
  const marca = `<w:${rev.t} w:id="${rev.id}" w:author="${esc(rev.autor)}" w:date="${rev.data}"/>`;
  const novo = rPr ? rPr.replace(/^<w:rPr>/, '<w:rPr>' + marca) : `<w:rPr>${marca}</w:rPr>`;
  return porPPr(pPr || '<w:pPr></w:pPr>', 'w:rPr', novo);
}
const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** compara o original (a) com o revisado (b): o corpo do revisado com as diferenças marcadas. o = { autor, data, combinar, ids } */
export function compararCorpos(a, b, o) {
  const A = o.combinar ? aceitarCorpo(a) : aceitarCorpo(a), B = o.combinar ? b : aceitarCorpo(b);
  let id = o.idInicial || 900000;
  const rev = (t) => ({ t, id: String(id++), autor: o.autor || 'Autor', data: o.data });
  const ins = rev('ins'), del = rev('del');
  const blocos = blocosComparados(A, B, ins, del, o);
  /* o fim do corpo (a seção do documento) fica por último */
  const s = blocos.findIndex((x) => x.tipo !== 'p' && x.nome === 'w:sectPr');
  if (s >= 0 && s !== blocos.length - 1) blocos.push(blocos.splice(s, 1)[0]);
  return { antes: B.antes, depois: B.depois, blocos };
}
const marcarPar = (bl, r) => ({ ...bl, bruto: '', assin: '', pPr: comMarcaPar(bl.pPr, r), itens: bl.itens.filter((i) => i.tipo === 'texto' || ehMarcaCom(i.bruto) || r.t === 'ins').map((i) => (i.tipo === 'texto' ? { ...i, rev: i.rev && r.t === 'ins' ? i.rev : r } : i)) });
/** os blocos (do corpo ou de uma célula) de b com as diferenças de a marcadas */
function blocosComparados(A, B, ins, del, o) {
  const op = { lcs, marcar: marcarPar, comparar: (a, b) => blocosComparados({ blocos: a }, { blocos: b }, ins, del, o) }, ehTab = (x) => !!x && x.nome === 'w:tbl' && daParaComparar(x.bruto), tabela = (y, x) => { try { return { ...(x || y), assin: '', bruto: compararTabelas(y ? y.bruto : null, x ? x.bruto : null, ins, del, op) }; } catch (e) { if (e instanceof RangeError) return x || y; throw e; } /* tabela dentro de tabela centenas de vezes: fica sem marca */ };
  const blocos = [], ka = A.blocos.map(textoDe), kb = B.blocos.map(textoDe);
  const pares = lcs(A.blocos.map((x, i) => [x.tipo + ':' + ka[i], i]), B.blocos.map((x, i) => [x.tipo + ':' + kb[i], i]), (x) => x[0]);
  let ia = 0, ib = 0;
  const trecho = (fa, fb) => { /* os blocos que mudaram entre dois iguais */
    const xa = A.blocos.slice(ia, fa), xb = B.blocos.slice(ib, fb);
    const pa = xa.filter((x) => x.tipo === 'p'), ta = xa.filter((x) => x.nome === 'w:tbl');
    let k = 0, kt = 0;
    for (const x of xb) {
      if (x.nome === 'w:tbl') { const y = ta[kt++]; const da = ehTab(x) && (!y || ehTab(y)); if (!da && o.sem) o.sem.n++; blocos.push(da ? tabela(y || null, x) : x); continue; } /* v0.6.296: a tabela, célula por célula */
      if (x.tipo !== 'p') { blocos.push(x); continue; } /* outras ilhas novas entram sem marca (limite) */
      const y = pa[k++];
      if (!y) { blocos.push(marcarPar(x, ins)); continue; }
      blocos.push(compararParagrafo(y, x, ins, del, o));
    }
    for (const y of pa.slice(k)) blocos.push(marcarPar(y, del));
    for (const y of ta.slice(kt)) if (ehTab(y)) blocos.push(tabela(y, null));
  };
  for (const [i, j] of pares) { trecho(i, j); const x = A.blocos[i], y = B.blocos[j]; blocos.push(o.combinar && x.tipo === 'p' && x.itens.some((t) => t.tipo === 'ilha' && ehMarcaCom(t.bruto)) ? compararParagrafo(x, y, ins, del, o) : y); ia = i + 1; ib = j + 1; } /* Combinar: o parágrafo igual com comentário do original fica com as marcas dele */
  trecho(A.blocos.length, B.blocos.length);
  return blocos;
}

/** um parágrafo que mudou: palavra por palavra */
export function compararParagrafo(pa, pb, ins, del, o = {}) {
  const ta = tokens(pa.itens), tb = tokens(pb.itens);
  const pares = lcs(ta, tb, (x) => x.k);
  const itens = [];
  const daA = (t) => { if (t.item) { if (o.combinar && ehMarcaCom(t.item.bruto)) itens.push(t.item); return; } itens.push({ tipo: 'texto', texto: t.s, rPr: t.rPr, rev: del }); };
  const daB = (t, novo) => { if (t.item) { itens.push(t.item); return; } itens.push({ tipo: 'texto', texto: t.s, rPr: t.rPr, ...(t.rev ? { rev: t.rev } : novo ? { rev: ins } : {}) }); };
  let i = 0, j = 0;
  for (const [x, y] of [...pares, [ta.length, tb.length]]) {
    while (i < x) daA(ta[i++]);
    while (j < y) daB(tb[j++], true);
    if (x < ta.length) { daB(tb[y], false); i = x + 1; j = y + 1; }
  }
  return { ...pb, bruto: '', assin: '', itens: juntar(itens) };
}

/** Comparar: { corpo, partes } do documento novo (as partes são as do revisado) */
export function compararDocumentos({ corpoA, corpoB, partesB, autor, data }) {
  const sem = { n: 0 }; return { corpo: compararCorpos(corpoA, corpoB, { autor, data, sem }), partes: partesB, semMarca: sem.n };
}

/** Combinar: guarda as alterações que o revisado já tinha e junta os comentários dos dois (os do original ganham números novos) */
export function combinarDocumentos({ corpoA, partesA, corpoB, partesB, autor, data }) {
  const ca = lerComentarios(partesA);
  let max = -1;
  for (const m of (JSON.stringify(corpoB.blocos) + ((partesB.find((x) => x.nome === 'word/comments.xml') || {}).texto || '')).matchAll(/w:id=\\?"(\d+)/g)) max = Math.max(max, Number(m[1]));
  const novo = new Map(ca.map((c, k) => [c.id, String(max + 1 + k)]));
  const troca = (b) => (typeof b === 'string' ? b.replace(/(<w:comment(?:RangeStart|RangeEnd|Reference)\b[^>]*\sw:id=")(\d+)(")/g, (m, x, n, y) => (novo.has(n) ? x + novo.get(n) + y : m)) : b);
  const A2 = { ...corpoA, blocos: corpoA.blocos.map((b) => ({ ...b, ...(b.bruto ? { bruto: troca(b.bruto) } : {}), ...(b.itens ? { itens: b.itens.map((i) => (i.bruto ? { ...i, bruto: troca(i.bruto) } : i)) } : {}) })) };
  const sem = { n: 0 }, corpo = compararCorpos(A2, corpoB, { autor, data, combinar: true, sem });
  let partes = partesB;
  for (const c of ca) partes = comComentario(partes, { id: novo.get(c.id), autor: c.autor, data: c.data, texto: c.texto, pai: c.pai ? novo.get(c.pai) : null });
  return { corpo, partes, semMarca: sem.n };
}

/* v0.6.290: para a proposta de mudança (propostaDoc.js) */
export const partirPalavras = (t) => String(t || '').match(RE_TOKEN) || [];
export const lcsPalavras = (a, b) => lcs(a, b);
export const marcaDoParagrafo = (p, r) => ({ ...p, bruto: '', assin: '', pPr: comMarcaPar(p.pPr, r), itens: p.itens.map((i) => (i.tipo === 'texto' ? { ...i, rev: r } : i)) });
