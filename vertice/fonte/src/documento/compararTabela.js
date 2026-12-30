/* Vértice Docs · Documento (v0.6.296): o Comparar também dentro das tabelas (antes a tabela mudada entrava sem marca nenhuma, e quem conferia
   não via o valor trocado). Linha com linha, célula com célula e, em cada célula, palavra por palavra, como no texto. A linha nova e a que saiu
   vão com a marca de linha do Word (<w:trPr><w:ins/> ou <w:del/>). Parte sem tela (testada no node). */
import { filhos, semCaixa, textoVisivel } from './docx/xmlBruto.js';
import { lerParagrafo } from './docx/lerDocx.js';
import { paragrafoXml } from './docx/gravarDocx.js';

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const linhasDe = (xml) => { const t = filhos(xml)[0]; return t ? filhos(xml, t.dentroIni, t.dentroFim).filter((x) => x.nome === 'w:tr') : []; };
const celulasDe = (xml, l) => filhos(xml, l.dentroIni, l.dentroFim).filter((x) => x.nome === 'w:tc');
/** a tabela tem alguma caixa (controle, XML próprio) entre as linhas ou as células? Aí ela fica como está, sem marca */
export function daParaComparar(xml) {
  const t = filhos(xml)[0]; if (!t || t.nome !== 'w:tbl') return false; const ls = linhasDe(xml);
  return ls.length > 0 && semCaixa(xml, t.dentroIni, t.dentroFim, 'w:tr').length === ls.length && ls.every((l) => celulasDe(xml, l).length > 0 && !filhos(xml, l.dentroIni, l.dentroFim).some((x) => x.nome === 'w:sdt'));
}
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
  const inteira = (xml, l, r) => { const c = comMarcaLinha(xml, l, r); return c.ab + c.antes + celulasDe(xml, l).map((t) => { const { tcPr, bl } = blocosDaCelula(xml, t); return t.abre + tcPr + bl.map((b) => doBloco(b.tipo === 'p' ? op.marcar(b, r) : b)).join('') + '</w:tc>'; }).join('') + '</w:tr>'; };
  const casada = (la, lb) => { const ca = celulasDe(xa, la), cb = celulasDe(xb, lb); let s = xb.slice(lb.ini, cb[0].ini);
    cb.forEach((t, k) => { const A = blocosDaCelula(xa, ca[k]), B = blocosDaCelula(xb, t); s += t.abre + B.tcPr + op.comparar(A.bl, B.bl).map(doBloco).join('') + '</w:tc>' + (cb[k + 1] ? xb.slice(t.fim, cb[k + 1].ini) : ''); }); return s + xb.slice(cb[cb.length - 1].fim, lb.fim); };
  if (xa === null) { const t = filhos(xb)[0], ls = linhasDe(xb); return xb.slice(0, ls[0].ini) + ls.map((l) => inteira(xb, l, ins)).join('') + `</${t.nome}>`; }
  if (xb === null) { const t = filhos(xa)[0], ls = linhasDe(xa); return xa.slice(0, ls[0].ini) + ls.map((l) => inteira(xa, l, del)).join('') + `</${t.nome}>`; }
  const LA = linhasDe(xa), LB = linhasDe(xb), chave = (x, l) => celulasDe(x, l).map((c) => textoVisivel(x.slice(c.ini, c.fim)).trim()).join('\u0001'), KA = LA.map((l) => chave(xa, l)), KB = LB.map((l) => chave(xb, l)), saida = []; let ia = 0, ib = 0;
  const pode = (i, j) => celulasDe(xa, LA[i]).length === celulasDe(xb, LB[j]).length, prim = (k) => k.split('\u0001')[0];
  const vao = (fa, fb) => { /* entre duas linhas iguais: casa pela primeira célula, depois pela ordem; o que sobra entrou ou saiu */
    const a = [], b = []; for (let i = ia; i < fa; i++) a.push(i); for (let j = ib; j < fb; j++) b.push(j);
    const par = new Map(); for (const [x, y] of op.lcs(a.map((i) => prim(KA[i]) || '\u0002' + i), b.map((j) => prim(KB[j]) || '\u0003' + j))) if (pode(a[x], b[y])) par.set(b[y], a[x]);
    /* nos trechos sem par: a mesma quantidade dos dois lados é a mesma linha com outro texto */
    const lim = [...[...par].map(([j, i]) => [i, j]), [fa, fb]]; let pa = ia, pb = ib; for (const [i, j] of lim) { if (i - pa === j - pb) for (let k = 0; k < i - pa; k++) if (pode(pa + k, pb + k)) par.set(pb + k, pa + k); pa = i + 1; pb = j + 1; }
    const usados = new Set(par.values()); let i = ia; for (const j of b) { const alvo = par.get(j); if (alvo === undefined) { saida.push(inteira(xb, LB[j], ins)); continue; } for (; i < alvo; i++) if (!usados.has(i)) saida.push(inteira(xa, LA[i], del)); saida.push(casada(LA[alvo], LB[j])); i = alvo + 1; } for (; i < fa; i++) if (!usados.has(i)) saida.push(inteira(xa, LA[i], del));
  };
  for (const [i, j] of op.lcs(KA, KB)) { vao(i, j); saida.push(pode(i, j) ? casada(LA[i], LB[j]) : xb.slice(LB[j].ini, LB[j].fim)); ia = i + 1; ib = j + 1; } vao(LA.length, LB.length);
  return xb.slice(0, LB[0].ini) + saida.join('') + xb.slice(LB[LB.length - 1].fim);
}
