/* Vértice Docs v0.6.260 — Tabela dinâmica: item calculado, como o do Excel. É mais uma linha (ou coluna) dentro de um campo, feita de uma conta
   com os outros itens dele: em Região, "Sertão e Serra" = Sertão + Serra. A conta é refeita em cada cruzamento do resumo e entra nos totais.
   din.ic = { [campo]: [{ t: nome do item, f: conta em português }] }. Só em campo de texto, sem agrupar, que esteja em Linhas ou Colunas. Sem tela. */
import { prepararContas } from './campoCalculado.js';
import { compararOrdem } from './dados.js';

export const chaveCalc = (t) => 't' + String(t).trim().toLowerCase();
/** Os itens calculados que valem para o campo f ({ n, g }) deste resumo, ou null. */
export function itensCalcDe(din, f) {
  const l = din && din.ic && !f.g && !(din.ag && din.ag[f.n]) && [...(din.lin || []), ...(din.col || [])].some((x) => x.n === f.n && !x.g) ? din.ic[f.n] : null;
  const ok = Array.isArray(l) ? l.filter((x) => x && typeof x.t === 'string' && x.t.trim() && typeof x.f === 'string') : []; return ok.length ? ok : null;
}
/** As contas prontas: Map(chave do item → { k, t, usa: Set(chaves), valor(numero(chave)), erro }). itens = [{ k, t }] do campo na lista. */
export function prepararItens(calc, itens) {
  const nomes = new Map(itens.map((x) => [x.t, x.k])), feitos = prepararContas(calc.map((x) => ({ n: x.t, f: x.f })), [...nomes.keys()]), out = new Map();
  for (const [t, q] of feitos) out.set(chaveCalc(t), { k: chaveCalc(t), t, erro: q.erro, usa: new Set(q.usa.map((n) => nomes.get(n))), valor: (numero) => q.valor((n) => numero(nomes.get(n))) });
  return out;
}
export const calcNoFim = (a, b) => (a.calc ? 1 : 0) - (b.calc ? 1 : 0) || (a.calc ? compararOrdem(a.v, b.v) : 0);
