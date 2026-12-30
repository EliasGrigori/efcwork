/* Vértice Docs · Documento (v0.6.147, 0.7.5d): Revisão › Comparar e Combinar, como no Word (W309, W310).
   Comparar: o documento revisado contra o original vira um documento novo com as diferenças em alterações controladas (o que
   saiu fica excluído, o que entrou fica inserido), no nome escolhido em "Rotular alterações com". As alterações que já estavam
   nos dois contam como aceitas (como no Word). Combinar: igual, mas guarda as alterações que o revisado já tinha e junta os
   comentários dos dois. Parte sem tela (testada no node); carrega no uso.
   Como compara: 1º os parágrafos (o mais longo trecho em comum), depois, nos parágrafos que mudaram, palavra por palavra. */
import { juntar } from './docx/lerDocx.js';
import { xmlDecidido, rPrAceito, pPrAceito, semMarcaPar } from './comandosAlteracoes.js';
import { porPPr, filhoXml } from './docx/propsXml.js';
import { filhos } from './docx/xmlBruto.js';
import { lerComentarios, comComentario } from './comentariosXml.js';
import { compararTabelas, daParaComparar, compararCaixa, caixaMarcada, ehCaixaDeTexto } from './compararTabela.js'; /* v0.6.296; v0.6.299: controle do Word */
import { letraMudou, paragrafoMudou } from './formatoControlado.js'; import { juntar as levarPartes } from './juntarDocx.js'; /* v0.6.299 */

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

const textoDe = (b, chave = (x) => x) => (b.tipo === 'p' ? b.itens.map((i) => (i.tipo === 'texto' ? (i.rev && i.rev.t === 'del' ? '' : i.texto) : ehMarcaCom(i.bruto) ? '' : chave(i.bruto))).join('') : b.bruto);
function tokens(itens, chave = (x) => x) {
  const out = [];
  for (const i of itens) {
    if (i.tipo !== 'texto') { out.push({ k: ehMarcaCom(i.bruto) ? '\u0000com' + Math.random() : 'i' + chave(i.bruto), item: i }); continue; }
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
  const ins = rev('ins'), del = rev('del'); if (o.formato) o.fmt = rev('fmt');
  const blocos = blocosComparados(A, B, ins, del, o);
  /* o fim do corpo (a seção do documento) fica por último */
  const s = blocos.findIndex((x) => x.tipo !== 'p' && x.nome === 'w:sectPr');
  if (s >= 0 && s !== blocos.length - 1) blocos.push(blocos.splice(s, 1)[0]);
  return { antes: B.antes, depois: B.depois, blocos };
}
const marcarPar = (bl, r, o = {}) => ({ ...bl, bruto: '', assin: '', pPr: comMarcaPar(bl.pPr, r), itens: bl.itens.flatMap((i) => (i.tipo === 'texto' ? [{ ...i, rev: i.rev && r.t === 'ins' ? i.rev : r }] : ehMarcaCom(i.bruto) ? [i] : o.figA ? [figuraCom(i, r, o, camposInteiros(bl.itens))].filter(Boolean) : r.t === 'ins' ? [i] : [])) });
/* v0.6.299: a figura que entrou ou saiu também leva a marca. A do original chega com a imagem dela (o número da ligação é de outro arquivo) */
const ehFigura = (x) => /^<w:r\b/.test(x) && /<w:drawing\b|<w:pict\b/.test(x) && !/<w:fldChar\b|<w:instrText\b/.test(x);
/* a peça da linha (figura, link, controle, campo, quebra) com a marca em cada trecho dela, como o Word faz. campos: só no parágrafo inteiro, com o campo completo */
function trechosMarcados(x, r, campos) {
  const m = `<w:${r.t} w:id="${r.id}" w:author="${esc(r.autor)}" w:date="${r.data}">`; let ok = true; const anda = (l) => l.map((f) => { const b = x.slice(f.ini, f.fim); if (f.nome === 'w:r') { if (/<w:(?:footnoteReference|endnoteReference|commentReference)\b/.test(b)) { ok = false; return ''; } if (!campos && /<w:fldChar\b|<w:instrText\b/.test(b)) { ok = false; return ''; } return m + (r.t === 'del' ? b.replace(/<w:t(?=[\s>/])/g, '<w:delText').replace(/<\/w:t>/g, '</w:delText>').replace(/<(\/?)w:instrText\b/g, '<$1w:delInstrText') : b) + `</w:${r.t}>`; }
    if (f.vazio || !/^w:(?:hyperlink|sdt|sdtContent|smartTag|customXml|fldSimple|dir|bdo)$/.test(f.nome)) return b; return f.abre + anda(filhos(x, f.dentroIni, f.dentroFim)).join('') + `</${f.nome}>`; });
  const y = anda(filhos(x)).join(''); return ok ? y : null;
}
function figuraCom(i, r, o, campos = false) { if (/^<w:(?:ins|del|bookmark|proofErr|perm)/.test(i.bruto)) return r.t === 'ins' ? i : null; const y = trechosMarcados(/^<w:r\b/.test(i.bruto) && ehFigura(i.bruto) ? i.bruto : i.bruto, r, campos); if (y == null) return r.t === 'ins' ? i : null; return { ...i, nome: 'w:' + (/^<w:r\b/.test(i.bruto) ? r.t : i.nome.replace('w:', '')), bruto: r.t === 'del' ? o.trazer(y) : y }; }
/* o parágrafo traz os campos inteiros (começo e fim)? */
const camposInteiros = (itens) => { let p = 0; for (const i of itens) if (i.bruto) for (const m of i.bruto.matchAll(/w:fldCharType="(begin|end)"/g)) { p += m[1] === 'begin' ? 1 : -1; if (p < 0) return false; } return p === 0; };
/** os blocos (do corpo ou de uma célula) de b com as diferenças de a marcadas */
function blocosComparados(A, B, ins, del, o) {
  const op = { lcs, marcar: (x, q) => marcarPar(x, q, o), comparar: (a, b) => { if ((o.fundo || 0) > 30) return b; /* tabela dentro de tabela dentro de tabela... */ o.fundo = (o.fundo || 0) + 1; try { return blocosComparados({ blocos: a }, { blocos: b }, ins, del, o); } finally { o.fundo--; } } }, ehTab = (x) => !!x && x.nome === 'w:tbl' && daParaComparar(x.bruto), tabela = (y, x) => { try { return { ...(x || y), assin: '', bruto: compararTabelas(y ? y.bruto : null, x ? x.bruto : null, ins, del, op) }; } catch (e) { if (e instanceof RangeError) return x || y; throw e; } /* tabela dentro de tabela centenas de vezes: fica sem marca */ };
  const blocos = [], ka = A.blocos.map((x) => textoDe(x, o.figA)), kb = B.blocos.map((x) => textoDe(x, o.figB)), caixa = (x) => !!x && ehCaixaDeTexto(x);
  const pares = lcs(A.blocos.map((x, i) => [x.tipo + ':' + ka[i], i]), B.blocos.map((x, i) => [x.tipo + ':' + kb[i], i]), (x) => x[0]);
  let ia = 0, ib = 0;
  const trecho = (fa, fb) => { /* os blocos que mudaram entre dois iguais, na ordem do texto (v0.6.299: o que saiu fica no lugar em que estava) */
    const xa = A.blocos.slice(ia, fa), xb = B.blocos.slice(ib, fb), par = casar(xa, xb, o), usados = new Set(par.filter((q) => q >= 0)); let k = 0;
    const saiu = (y) => { if (y.tipo === 'p') blocos.push(marcarPar(y, del, o)); else if (ehTab(y)) blocos.push(tabela(y, null)); else if (o.figA && caixa(y)) blocos.push({ ...y, bruto: o.trazer(caixaMarcada(y.bruto, op, del)) }); };
    xb.forEach((x, n) => {
      const q = par[n], y = q >= 0 ? xa[q] : null; if (y) { for (; k < q; k++) if (!usados.has(k)) saiu(xa[k]); if (k === q) k++; }
      if (x.nome === 'w:tbl') { const da = ehTab(x) && (!y || ehTab(y)); if (!da && o.sem) o.sem.n++; blocos.push(da ? tabela(y, x) : x); return; } /* v0.6.296: a tabela, célula por célula */
      if (caixa(x)) { blocos.push(y ? { ...x, bruto: compararCaixa(y.bruto, x.bruto, op) } : o.figA ? { ...x, bruto: caixaMarcada(x.bruto, op, ins) } : x); return; } /* v0.6.299: o controle do Word que ocupa parágrafos */
      if (x.tipo !== 'p') { blocos.push(x); return; } /* outras ilhas novas entram sem marca (limite) */
      blocos.push(y ? compararParagrafo(y, x, ins, del, o) : marcarPar(x, ins, o));
    });
    for (; k < xa.length; k++) if (!usados.has(k)) saiu(xa[k]);
  };
  for (const [i, j] of pares) { trecho(i, j); const x = A.blocos[i], y = B.blocos[j]; blocos.push(x.tipo === 'p' && ((o.combinar && x.itens.some((t) => t.tipo === 'ilha' && ehMarcaCom(t.bruto))) || (o.fmt && formatoDifere(x, y))) ? compararParagrafo(x, y, ins, del, o) : y); ia = i + 1; ib = j + 1; } /* Combinar: o parágrafo igual com comentário do original fica com as marcas dele */
  trecho(A.blocos.length, B.blocos.length);
  return blocos;
}

const formatoDifere = (x, y) => x.pPr !== y.pPr || x.itens.length !== y.itens.length || x.itens.some((i, k) => i.rPr !== y.itens[k].rPr);
/** nos trechos que mudaram: qual bloco do original é cada um do revisado (-1: é novo). Com os mesmos tipos dos dois lados, na ordem; senão, pelo texto parecido */
const feitio = (b) => (b.tipo === 'p' ? 'p' : b.nome === 'w:tbl' ? 't' : ehCaixaDeTexto(b) ? 'c' : '-');
function casar(xa, xb, o) {
  const fa = xa.map(feitio), fb = xb.map(feitio), n = xa.length, m = xb.length, naOrdem = () => { const q = {}; return fb.map((f) => { if (f === '-') return -1; const i = fa.indexOf(f, q[f] || 0); if (i >= 0) q[f] = i + 1; else q[f] = n; return i; }); };
  if (!o.parecidos || n * m > 40000 || !n || !m || fa.filter((f) => f !== '-').join('') === fb.filter((f) => f !== '-').join('')) return naOrdem();
  const P = (b) => new Set((textoSo(b).toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])), A = xa.map(P), B = xb.map(P), S = (i, j) => { if (fa[i] !== fb[j] || fa[i] === '-') return 0; const a = A[i], b = B[j]; if (!a.size || !b.size) return a.size === b.size ? 0.31 : 0; let c = 0; for (const x of a) if (b.has(x)) c++; const v = (2 * c) / (a.size + b.size); return v >= 0.3 ? v : 0; };
  const V = xa.map((_, i) => Float64Array.from(xb, (__, j) => S(i, j))), L = Array.from({ length: n + 1 }, () => new Float64Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) { const v = V[i][j]; L[i][j] = Math.max(L[i + 1][j], L[i][j + 1], v ? v + L[i + 1][j + 1] : 0); }
  const out = xb.map(() => -1); let i = 0, j = 0; while (i < n && j < m) { const v = V[i][j]; if (v && Math.abs(L[i][j] - v - L[i + 1][j + 1]) < 1e-9) { out[j++] = i++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; } return out;
}
const textoSo = (b) => (b.tipo === 'p' ? b.itens.map((i) => (i.tipo === 'texto' ? i.texto : ' ')).join('') : b.bruto.replace(/<w:(?:t|tab|br|p)\b[^>]*>/g, ' ').replace(/<[^>]*>/g, ''));

/** um parágrafo que mudou: palavra por palavra */
export function compararParagrafo(pa, pb, ins, del, o = {}) {
  const ta = tokens(pa.itens, o.figA), tb = tokens(pb.itens, o.figB);
  const pares = lcs(ta, tb, (x) => x.k);
  const itens = [];
  const daA = (t) => { if (t.item) { if (o.combinar && ehMarcaCom(t.item.bruto)) itens.push(t.item); else if (o.figA) { const f = figuraCom(t.item, del, o); if (f) itens.push(f); } return; } itens.push({ tipo: 'texto', texto: t.s, rPr: t.rPr, rev: del }); };
  const daB = (t, novo, era) => { if (t.item) { itens.push(novo && o.figA ? figuraCom(t.item, ins, o) : t.item); return; } itens.push({ tipo: 'texto', texto: t.s, rPr: (era && o.fmt && !t.rev && letraMudou(era.rPr, t.rPr, o.fmt)) || t.rPr, ...(t.rev ? { rev: t.rev } : novo ? { rev: ins } : {}) }); };
  let i = 0, j = 0;
  for (const [x, y] of [...pares, [ta.length, tb.length]]) {
    while (i < x) daA(ta[i++]);
    while (j < y) daB(tb[j++], true);
    if (x < ta.length) { daB(tb[y], false, ta[x]); i = x + 1; j = y + 1; }
  }
  return { ...pb, pPr: (o.fmt && paragrafoMudou(pa.pPr, pb.pPr, o.fmt)) || pb.pPr, bruto: '', assin: '', itens: juntar(itens) };
}

/** Comparar: { corpo, partes } do documento novo (as partes são as do revisado) */
export function compararDocumentos({ corpoA, corpoB, partesA = null, partesB, autor, data, formato = false }) {
  const sem = { n: 0 }, F = partesA ? figuras(partesA, partesB) : {}, corpo = compararCorpos(corpoA, corpoB, { autor, data, sem, formato, parecidos: !!partesA, ...F });
  return { corpo, partes: F.partes ? F.partes() : partesB, semMarca: sem.n };
}
/** v0.6.299: a mesma imagem tem número de ligação diferente em cada arquivo: a comparação é pela imagem em si, sem o tamanho, o nome e os códigos */
function figuras(partesA, partesB) {
  let partes = partesB; const lado = (ps) => { const rel = (ps.find((p) => p.nome === 'word/_rels/document.xml.rels') || {}).texto || '', alvo = new Map([...rel.matchAll(/<Relationship\b[^>]*>/g)].map((m) => [(/\sId="([^"]*)"/.exec(m[0]) || [])[1], (/\sTarget="([^"]*)"/.exec(m[0]) || [])[1] || ''])), nota = new Map(); const de = (id) => { if (nota.has(id)) return nota.get(id); const t = alvo.get(id) || '', p = ps.find((x) => x.nome === (t[0] === '/' ? t.slice(1) : 'word/' + t)), v = p ? (p.b64 ? p.b64.length + ':' + p.b64.slice(0, 64) + p.b64.slice(-200) + p.b64.slice(p.b64.length >> 1, (p.b64.length >> 1) + 200) : p.texto) : t; nota.set(id, v); return v; };
    return (x) => { if (!ehFigura(x)) return x; const v = [...x.matchAll(/\sr:(?:embed|id|link|pict|dm)="([^"]*)"/g)].map((m) => de(m[1])).join('|'); return /<pic:pic\b/.test(x) && !/<wps:|<wpg:/.test(x) ? 'F' + v : 'F' + x.replace(/\sr:\w+="[^"]*"/g, '').replace(/<wp:docPr\b[^>]*\/?>/g, '').replace(/\s(?:wp14:\w+|w14:\w+|w:rsid\w*|id|name)="[^"]*"/g, '') + v; }; };
  return { figA: lado(partesA), figB: lado(partesB), trazer: (x) => { const j = levarPartes(partes, partesA, x, { notas: false }); partes = j.partes; return j.corpo; }, partes: () => partes };
}

/** Combinar: guarda as alterações que o revisado já tinha e junta os comentários dos dois (os do original ganham números novos) */
export function combinarDocumentos({ corpoA, partesA, corpoB, partesB, autor, data, formato = false }) {
  const ca = lerComentarios(partesA);
  let max = -1;
  for (const m of (JSON.stringify(corpoB.blocos) + ((partesB.find((x) => x.nome === 'word/comments.xml') || {}).texto || '')).matchAll(/w:id=\\?"(\d+)/g)) max = Math.max(max, Number(m[1]));
  const novo = new Map(ca.map((c, k) => [c.id, String(max + 1 + k)]));
  const troca = (b) => (typeof b === 'string' ? b.replace(/(<w:comment(?:RangeStart|RangeEnd|Reference)\b[^>]*\sw:id=")(\d+)(")/g, (m, x, n, y) => (novo.has(n) ? x + novo.get(n) + y : m)) : b);
  const A2 = { ...corpoA, blocos: corpoA.blocos.map((b) => ({ ...b, ...(b.bruto ? { bruto: troca(b.bruto) } : {}), ...(b.itens ? { itens: b.itens.map((i) => (i.bruto ? { ...i, bruto: troca(i.bruto) } : i)) } : {}) })) };
  const sem = { n: 0 }, corpo = compararCorpos(A2, corpoB, { autor, data, combinar: true, sem, formato });
  let partes = partesB;
  for (const c of ca) partes = comComentario(partes, { id: novo.get(c.id), autor: c.autor, data: c.data, texto: c.texto, pai: c.pai ? novo.get(c.pai) : null });
  return { corpo, partes, semMarca: sem.n };
}

/* v0.6.290: para a proposta de mudança (propostaDoc.js) */
export const partirPalavras = (t) => String(t || '').match(RE_TOKEN) || [];
export const lcsPalavras = (a, b) => lcs(a, b);
export const marcaDoParagrafo = (p, r) => ({ ...p, bruto: '', assin: '', pPr: comMarcaPar(p.pPr, r), itens: p.itens.map((i) => (i.tipo === 'texto' ? { ...i, rev: r } : i)) });
