/* Vértice Docs · Documento (v0.6.296): o Comparar também dentro das tabelas (antes a tabela mudada entrava sem marca nenhuma, e quem conferia
   não via o valor trocado). Linha com linha, célula com célula e, em cada célula, palavra por palavra, como no texto. A linha nova e a que saiu
   vão com a marca de linha do Word (<w:trPr><w:ins/> ou <w:del/>). Parte sem tela (testada no node). */
import { filhos, semCaixa, textoVisivel } from './docx/xmlBruto.js';
import { lerParagrafo } from './docx/lerDocx.js';
import { paragrafoXml } from './docx/gravarDocx.js';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/* v0.6.299: as linhas e as células, também as de dentro de um controle do Word (modelos, formulários). antes e fecho: a caixa que abre e a que fecha */
const COMECO = new Set(['w:tblPr', 'w:tblGrid', 'w:tblPrEx', 'w:trPr']);
function pecasDe(xml, pai, nome) { let u = pai.dentroIni; for (const f of filhos(xml, pai.dentroIni, pai.dentroFim)) if (COMECO.has(f.nome)) u = f.fim; else break; const l = semCaixa(xml, u, pai.dentroFim, nome); return { ini: u, l }; }
const linhasDe = (xml) => { const t = filhos(xml)[0]; return t && t.nome === 'w:tbl' ? pecasDe(xml, t, 'w:tr').l : []; }, celulasDe = (xml, l) => pecasDe(xml, l, 'w:tc').l;
/** dá para comparar linha com linha? */
export function daParaComparar(xml) { const ls = linhasDe(xml); return ls.length > 0 && ls.every((l) => celulasDe(xml, l).length > 0); }
const blocosDaCelula = (xml, c) => { let tcPr = ''; const bl = []; for (const f of filhos(xml, c.dentroIni, c.dentroFim)) { if (f.nome === 'w:tcPr') tcPr = xml.slice(f.ini, f.fim); else if (f.nome === 'w:p') bl.push({ tipo: 'p', ...lerParagrafo(xml, f) }); else bl.push({ tipo: 'ilha', nome: f.nome, bruto: xml.slice(f.ini, f.fim), texto: '' }); } return { tcPr, bl }; };
const doBloco = (b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto);
/** a linha com a marca do Word de linha inserida ou excluída */
function comMarcaLinha(xml, l, r) {
  const m = `<w:${r.t} w:id="${r.id}" w:author="${esc(r.autor)}" w:date="${r.data}"/>`, pr = filhos(xml, l.dentroIni, l.dentroFim).find((x) => x.nome === 'w:trPr'), ab = l.abre;
  if (!pr) { const px = filhos(xml, l.dentroIni, l.dentroFim).find((x) => x.nome === 'w:tblPrEx'), i = px ? px.fim : l.dentroIni; return { ab, antes: xml.slice(l.dentroIni, i) + `<w:trPr>${m}</w:trPr>` }; }
  const dentro = pr.vazio ? '' : xml.slice(pr.dentroIni, pr.dentroFim).replace(/<w:(?:ins|del)\b[^>]*\/>/g, ''), k = dentro.search(/<w:trPrChange\b/); return { ab, antes: xml.slice(l.dentroIni, pr.ini) + `<w:trPr>${k < 0 ? dentro + m : dentro.slice(0, k) + m + dentro.slice(k)}</w:trPr>` };
}
/** op: { lcs, comparar(a, b) → blocos, marcar(p, rev) } (comparar.js); ins e del: as marcas */
export function compararTabelas(xa, xb, ins, del, op) {
  const inteira = (xml, l, r) => { const c = comMarcaLinha(xml, l, r), caixa = r.t === 'ins'; return (caixa ? l.antes : '') + c.ab + c.antes + celulasDe(xml, l).map((t) => { const { tcPr, bl } = blocosDaCelula(xml, t); return (caixa ? t.antes : '') + t.abre + tcPr + bl.map((b) => doBloco(b.tipo === 'p' ? op.marcar(b, r) : b)).join('') + '</w:tc>' + (caixa ? t.fecho : ''); }).join('') + '</w:tr>' + (caixa ? l.fecho : ''); };
  const casada = (la, lb) => { if (xa.slice(la.ini, la.fim) === xb.slice(lb.ini, lb.fim)) return lb.antes + xb.slice(lb.ini, lb.fim) + lb.fecho; const ca = celulasDe(xa, la), cb = celulasDe(xb, lb), ini = pecasDe(xb, lb, 'w:tc').ini;
    return lb.antes + xb.slice(lb.ini, ini) + cb.map((t, k) => { if (xa.slice(ca[k].ini, ca[k].fim) === xb.slice(t.ini, t.fim)) return t.antes + xb.slice(t.ini, t.fim) + t.fecho; const A = blocosDaCelula(xa, ca[k]), B = blocosDaCelula(xb, t); return t.antes + t.abre + B.tcPr + op.comparar(A.bl, B.bl).map(doBloco).join('') + '</w:tc>' + t.fecho; }).join('') + '</w:tr>' + lb.fecho; };
  const cabeca = (xml) => xml.slice(0, pecasDe(xml, filhos(xml)[0], 'w:tr').ini);
  if (xa === null) return cabeca(xb) + linhasDe(xb).map((l) => inteira(xb, l, ins)).join('') + '</w:tbl>';
  if (xb === null) return cabeca(xa) + linhasDe(xa).map((l) => inteira(xa, l, del)).join('') + '</w:tbl>';
  const LA = linhasDe(xa), LB = linhasDe(xb), chave = (x, l) => celulasDe(x, l).map((c) => textoVisivel(x.slice(c.ini, c.fim)).trim()).join('\u0001'), KA = LA.map((l) => chave(xa, l)), KB = LB.map((l) => chave(xb, l)), saida = []; let ia = 0, ib = 0;
  const pode = (i, j) => celulasDe(xa, LA[i]).length === celulasDe(xb, LB[j]).length, prim = (k) => k.split('\u0001')[0];
  const vao = (fa, fb) => { /* entre duas linhas iguais: casa pela primeira célula, depois pela ordem; o que sobra entrou ou saiu */
    const a = [], b = []; for (let i = ia; i < fa; i++) a.push(i); for (let j = ib; j < fb; j++) b.push(j);
    const par = new Map(); for (const [x, y] of op.lcs(a.map((i) => prim(KA[i]) || '\u0002' + i), b.map((j) => prim(KB[j]) || '\u0003' + j))) if (pode(a[x], b[y])) par.set(b[y], a[x]);
    /* nos trechos sem par: a mesma quantidade dos dois lados é a mesma linha com outro texto */
    const lim = [...[...par].map(([j, i]) => [i, j]), [fa, fb]]; let pa = ia, pb = ib; for (const [i, j] of lim) { if (i - pa === j - pb) for (let k = 0; k < i - pa; k++) if (pode(pa + k, pb + k)) par.set(pb + k, pa + k); pa = i + 1; pb = j + 1; }
    const usados = new Set(par.values()); let i = ia; for (const j of b) { const alvo = par.get(j); if (alvo === undefined) { saida.push(inteira(xb, LB[j], ins)); continue; } for (; i < alvo; i++) if (!usados.has(i)) saida.push(inteira(xa, LA[i], del)); saida.push(casada(LA[alvo], LB[j])); i = alvo + 1; } for (; i < fa; i++) if (!usados.has(i)) saida.push(inteira(xa, LA[i], del));
  };
  for (const [i, j] of op.lcs(KA, KB)) { vao(i, j); saida.push(pode(i, j) ? casada(LA[i], LB[j]) : LB[j].antes + xb.slice(LB[j].ini, LB[j].fim) + LB[j].fecho); ia = i + 1; ib = j + 1; } vao(LA.length, LB.length);
  return cabeca(xb) + saida.join('') + '</w:tbl>';
}
/** v0.6.299: o controle do Word (w:sdt) que ocupa parágrafos: compara o que está dentro. Sumário e índice ficam como estão (quem muda é o Word) */
const miolo = (x) => { const s = filhos(x)[0], c = s && filhos(x, s.dentroIni, s.dentroFim).find((f) => f.nome === 'w:sdtContent'); return c && !c.vazio ? c : null; };
export const ehCaixaDeTexto = (b) => b.nome === 'w:sdt' && !/<w:docPartGallery\b[^>]*w:val="(?:Table of|Bibliograph|Index)|<w:instrText\b[^>]*>\s*(?:TOC|INDEX|BIBLIOGRAPHY)/.test(b.bruto) && !!miolo(b.bruto);
export function compararCaixa(xa, xb, op) { const a = miolo(xa), b = miolo(xb), l = (x, c) => blocosDaCelula(x, c).bl; return xb.slice(0, b.dentroIni) + op.comparar(l(xa, a), l(xb, b)).map(doBloco).join('') + xb.slice(b.dentroFim); }

/** o controle inteiro que entrou ou saiu */
export function caixaMarcada(x, op, r) { const c = miolo(x); return x.slice(0, c.dentroIni) + blocosDaCelula(x, c).bl.map((b) => doBloco(b.tipo === 'p' ? op.marcar(b, r) : b)).join('') + x.slice(c.dentroFim); }
