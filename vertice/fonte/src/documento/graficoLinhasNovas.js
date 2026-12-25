/* Vértice Docs · Documento (v0.6.255): o gráfico ligado acompanha as linhas novas. A planilha (como o Excel) guarda a área do gráfico; a
   linha escrita logo abaixo dela não entra. Aqui a ligação olha as linhas encostadas no fim dessa área e leva junto as que são da mesma
   lista: com número na coluna de valores e nome na de nomes. A linha de total, a linha em branco e outro quadro logo abaixo param a conta.
   Quando a lista cresce para o lado (cada linha é uma série), vale o mesmo para as colunas. Sem DOM. */
import { faixasDe } from '../planilha/regras.js';
import { letraCol } from '../planilha/ref.js';
import { ehFxResumo } from '../planilha/graficos.js';
const TOTAL = /^\s*(sub\s*-?\s*)?tota(l|is)\b|^\s*(soma|m[ée]dia|geral)\b/i, MAX = 2000, des = (s) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const comCifra = (f) => { const p = (l, k) => `$${letraCol(k)}$${l + 1}`; return p(f.l1, f.c1) + (f.l1 === f.l2 && f.c1 === f.c2 ? '' : ':' + p(f.l2, f.c2)); };

/** as áreas de nomes e de valores no XML do gráfico: [{ aba, f, num }] ou null (união de áreas, nome de livro...) */
function areas(xml, porNome) {
  const out = []; for (const b of xml.matchAll(/<((?:\w+:)?)(cat|val|xVal|yVal|bubbleSize|strDim|numDim)\b[^>]*>([\s\S]*?)<\/\1\2>/g)) {
    const t = /<(?:\w+:)?f\b[^>]*>([^<]*)<\//.exec(b[3]); if (!t) continue; const x = /^(?:'((?:[^']|'')+)'|([^'!(,]+))!([^,]+)$/.exec(des(t[1]).trim()), id = x && porNome.get((x[1] != null ? x[1].replace(/''/g, "'") : x[2]).toLowerCase()), f = id && faixasDe(x[3])[0]; if (!f) return null;
    out.push({ aba: id, f, num: !/^(cat|xVal|strDim)$/.test(b[2]) });
  }
  return out;
}
/** quantas linhas (eixo 'l') ou colunas ('c') novas entram: { n, eixo, aba, fim } ou null */
export function linhasNovas(c, motor, xml) {
  const as = areas(xml, new Map(c.ordem.map((id) => [c.abas[id].nome.toLowerCase(), id]))); if (!as || !as.length || !as.some((a) => a.num) || as.some((a) => a.aba !== as[0].aba)) return null;
  const { l1, l2, c1, c2 } = as[0].f, eixo = l2 > l1 && as.every((a) => a.f.l1 === l1 && a.f.l2 === l2) ? 'l' : c2 > c1 && as.every((a) => a.f.c1 === c1 && a.f.c2 === c2) ? 'c' : null; if (!eixo) return null;
  const aba = as[0].aba, cel = c.abas[aba].cel || {}, ini = eixo === 'l' ? l1 : c1, fim = eixo === 'l' ? l2 : c2, lados = (num) => { const s = new Set(); for (const a of as) if (a.num === num) for (let k = eixo === 'l' ? a.f.c1 : a.f.l1; k <= (eixo === 'l' ? a.f.c2 : a.f.l2); k++) s.add(k); return [...s]; }, vs = lados(true), ns = lados(false);
  const val = (i, k) => { let v; try { v = eixo === 'l' ? motor.valor(aba, i, k) : motor.valor(aba, k, i); } catch { v = null; } return v; }, conta = (i, k) => (cel[eixo === 'l' ? letraCol(k) + (i + 1) : letraCol(i) + (k + 1)] || {}).f || '';
  /* a conta que junta a coluna inteira (SOMA(B2:B9)) é de total, a não ser que a própria lista já seja feita assim (acumulado) */
  const junta = (i, k) => { for (const m of conta(i, k).matchAll(/(?<![A-Z0-9!'$])\$?[A-Z]{1,3}\$?\d+:\$?[A-Z]{1,3}\$?\d+/gi)) { const f = faixasDe(m[0].replace(/\$/g, ''))[0]; if (!f) continue; const [a, b, p, q] = eixo === 'l' ? [f.l1, f.l2, f.c1, f.c2] : [f.c1, f.c2, f.l1, f.l2]; if (b > a && p <= k && q >= k && a <= fim && b >= ini) return true; } return /\bSUBTOTAL\(/i.test(conta(i, k)); };
  let n = 0; for (let i = fim + 1; n < MAX; i++, n++) {
    const nomes = ns.map((k) => val(i, k)).filter((v) => v != null && v !== '' && typeof v !== 'object'), nums = vs.map((k) => val(i, k)); if (ns.length && !nomes.length) break; if (nomes.some((v) => typeof v === 'string' && TOTAL.test(v))) break;
    if (!nums.some((v) => typeof v === 'number') || nums.some((v) => typeof v === 'string' && v.trim() !== '')) break; if (vs.some((k) => junta(i, k) && !junta(fim, k))) break;
  }
  return n ? { n, eixo, aba, ini, fim } : null;
}
/** o objeto do gráfico (cópia) com a área maior; do Excel importado (t = 'excel') a área vai no XML (comAreaMaior) */
export function objetoMaior(o, nv, abaDoGrafico) {
  const mais = (fx) => { const f = faixasDe(fx)[0]; if (!f) return fx; if (nv.eixo === 'l' ? f.l2 !== nv.fim || f.l1 === f.l2 : f.c2 !== nv.fim || f.c1 === f.c2) return fx; const l = f.l2 + (nv.eixo === 'l' ? nv.n : 0), k = f.c2 + (nv.eixo === 'c' ? nv.n : 0); return `${letraCol(f.c1)}${f.l1 + 1}:${letraCol(k)}${l + 1}`; };
  if (o.g.t !== 'cx') return { ...o, g: { ...o.g, dados: { ...o.g.dados, fx: mais(o.g.dados.fx) } } };
  const dim = (d) => (d.r && (d.r.aba || abaDoGrafico) === nv.aba ? { ...d, r: { ...d.r, fx: mais(d.r.fx) } } : d), cx = o.g.cx; return { ...o, g: { ...o.g, cx: { ...cx, dados: (cx.dados || []).map(dim), ...(cx.mais ? { mais: cx.mais.map((m) => ({ ...m, dados: (m.dados || []).map(dim) })) } : {}) } } };
}
export function comAreaMaior(xml, nv) {
  return xml.replace(/(<((?:\w+:)?)(cat|val|xVal|yVal|bubbleSize)\b[^>]*>)([\s\S]*?)(<\/\2\3>)/g, (t, a, p, q, d, z) => a + d.replace(/(<(?:\w+:)?f\b[^>]*>)([^<]*)!([^<!]*)(<\/)/, (u, i, nome, fx, b) => { const f = faixasDe(fx)[0]; if (!f) return u; return `${i}${nome}!${comCifra({ ...f, ...(nv.eixo === 'l' ? { l2: f.l2 + nv.n } : { c2: f.c2 + nv.n }) })}${b}`; }) + z);
}
export const daTabelaDinamica = (g) => !!(g.dados && ehFxResumo(g.dados.fx));
