/* Vértice Docs v0.6.260 — monta um gráfico novo do Excel a partir das células lidas ou da tabela dinâmica (antes ficava em graficoNovoUi.jsx). Sem tela. */
import { separarColunas } from './cxDados.js';
import { novoCx } from './xlsx/cxFeito.js';
import { chave, textoFaixa } from './ref.js';

/** Dados lidos + tipo → o gráfico (ou o erro). q = { titulo, cor, rotulos, op, subtotais } */
export function montarNovo(lido, tipo, q, abaId, nomeDe) {
  if (lido.erro) return { erro: lido.erro };
  if (lido.res) { /* v0.6.260: ligado à tabela dinâmica: a referência é a coluna do resumo, e não as células */
    const aba = lido.aba === abaId ? '' : lido.aba, n = lido.m[0].length - 1, r = (p) => ({ aba, fx: `${lido.res}#${p}` }), op = { ...(q.op || {}) }; if (tipo === 'pareto' && op.porCat === undefined && !op.tam && !op.n) op.porCat = true; const hist = tipo === 'clusteredColumn' && !op.porCat;
    return { g: novoCx({ tipo, titulo: q.titulo, cor: q.cor, rotulos: q.rotulos, op, subtotais: q.subtotais || [], cats: hist ? null : { ...r('c'), niveis: 1 }, series: Array.from({ length: tipo === 'boxWhisker' ? Math.min(12, n) : 1 }, (_, i) => ({ ...r(i), rs: r('t' + i), nome: lido.m[0][i + 1].t })) }, (a) => nomeDe(a || abaId)) };
  }
  const s = separarColunas(lido.m, tipo); if (s.erro) return { erro: s.erro };
  const aba = lido.aba === abaId ? '' : lido.aba, { f } = lido, l0 = f.l1 + (s.cab ? 1 : 0), col = (c, l1 = l0, l2 = f.l2, c2 = c) => ({ aba, fx: textoFaixa({ l1, c1: f.c1 + c, l2, c2: f.c1 + c2 }) });
  if (l0 > f.l2) return { erro: 'Faltam as linhas com os números.' };
  const cats = s.cats.length && !(tipo === 'clusteredColumn' && !(q.op && q.op.porCat)) ? { ...col(s.cats[0], l0, f.l2, s.cats[s.cats.length - 1]), niveis: s.cats.length } : null;
  const series = s.nums.map((c) => ({ ...col(c), rs: s.cab ? { aba, fx: chave(f.l1, f.c1 + c) } : null, nome: s.cab ? String((lido.m[0][c] || {}).t || '') : '' }));
  const op = { ...(q.op || {}) }; if (tipo === 'pareto' && !cats) delete op.porCat; else if (tipo === 'pareto' && op.porCat === undefined && !op.tam && !op.n) op.porCat = true;
  return { g: novoCx({ tipo, titulo: q.titulo, cor: q.cor, rotulos: q.rotulos, op, subtotais: q.subtotais || [], cats, series }, (a) => nomeDe(a || abaId)) };
}
