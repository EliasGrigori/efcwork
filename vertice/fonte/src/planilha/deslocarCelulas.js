/* Vértice Docs v0.6.198 (etapa 0.8.10, R51): Inserir e Excluir células com a janela do Excel:
   Deslocar células para a direita ou para baixo (Inserir), para a esquerda ou para cima (Excluir).
   Só a faixa escolhida anda (não a linha ou a coluna inteira); as fórmulas de todas as abas que apontam para
   as células que andaram acompanham, e o que foi excluído vira #REF!. Comentários, mescladas, validação e cores
   por regra que estão na faixa que anda vão junto. Tabela do Excel no caminho: não deixa (como o Excel). */
import { reescrever, mapearRefs } from './formula.js';
import { chave, lerChave, MAX_LIN, MAX_COL, normalFaixa } from './ref.js';
import { mescladas } from './modelo.js';
import { faixasDe, textoFaixas } from './regras.js'; import { tudo } from '../nucleo/tarefa.js'; import { chavesDe, guardarChaves, GRANDES } from '../nucleo/diario.js'; import { passosIndice } from './indice.js'; import { algumaRef } from './molde.js'; /* v0.6.251 */

const REF_ERR = { t: 'err', v: '#REF!' };
export const COMO_DESLOCAR = { direita: { eixo: 'c', exclui: false }, baixo: { eixo: 'l', exclui: false }, esquerda: { eixo: 'c', exclui: true }, cima: { eixo: 'l', exclui: true } };

/** Plano do deslocamento: eixo que anda ('l' linhas, 'c' colunas), a faixa do outro eixo (a1..a2), onde começa (i) e quanto (n, negativo exclui). */
export function planoDeslocar(f0, como) {
  const f = normalFaixa(f0), d = COMO_DESLOCAR[como];
  if (!d) return null;
  const k = d.eixo === 'l' ? f.l2 - f.l1 + 1 : f.c2 - f.c1 + 1;
  return { eixo: d.eixo, a1: d.eixo === 'l' ? f.c1 : f.l1, a2: d.eixo === 'l' ? f.c2 : f.l2, i: d.eixo === 'l' ? f.l1 : f.c1, n: d.exclui ? -k : k, f };
}
const mover = (x, i, n) => { const k = Math.abs(n); if (n > 0) return x >= i ? x + k : x; if (x >= i && x < i + k) return null; return x >= i + k ? x - k : x; };

/** A árvore da fórmula com as referências da aba que andaram (só as que ficam dentro da faixa do outro eixo). */
export function ajustarDeslocamento(arv, { abaAlvo, abaDaFormula, eixo, a1, a2, i, n }) {
  const daAba = (r) => { const a = r.aba == null ? abaDaFormula : r.aba; return a != null && String(a).toLowerCase() === String(abaAlvo).toLowerCase(); };
  const MAX = eixo === 'l' ? MAX_LIN : MAX_COL;
  return mapearRefs(arv, (r) => {
    if (!daAba(r)) return r;
    if (r.t === 'ref') {
      const outro = eixo === 'l' ? r.c : r.l;
      if (outro < a1 || outro > a2) return r;
      const v = mover(eixo === 'l' ? r.l : r.c, i, n);
      if (v == null || v >= MAX) return REF_ERR;
      return eixo === 'l' ? { ...r, l: v } : { ...r, c: v };
    }
    if (r.tipo && r.tipo !== 'cel') return r;
    const [o1, o2, k1, k2] = eixo === 'l' ? ['c1', 'c2', 'l1', 'l2'] : ['l1', 'l2', 'c1', 'c2'];
    if (r[o1] < a1 || r[o2] > a2) return r; /* a faixa sai da parte que anda: fica como está */
    const k = Math.abs(n);
    let a = r[k1], b = r[k2];
    if (n > 0) { if (a >= i) a += k; if (b >= i) b += k; if (b >= MAX) b = MAX - 1; if (a >= MAX) return REF_ERR; }
    else { const na = a < i ? a : a >= i + k ? a - k : i, nb = b < i ? b : b >= i + k ? b - k : i - 1; if (nb < na) return REF_ERR; a = na; b = nb; }
    return { ...r, [k1]: a, [k2]: b };
  });
}

/** Mudanças para gravar (caminho: valor) ou { erro }. */
export const deslocarCelulas = (c, abaId, faixa, como) => tudo(passosDeslocarCelulas(c, abaId, faixa, como));
/** v0.6.251: a mesma conta em pedaços; trocadas = as células que mudaram, por aba (para o motor, motorEstado.js) */
export function* passosDeslocarCelulas(c, abaId, faixa, como) {
  const p = planoDeslocar(faixa, como);
  if (!p) return { erro: 'Escolha para onde as células vão.' };
  const { eixo, a1, a2, i, n } = p;
  const aba = c.abas[abaId], nomeAba = aba.nome;
  const naParte = (l, cc) => (eixo === 'l' ? cc >= a1 && cc <= a2 && l >= i : l >= a1 && l <= a2 && cc >= i);
  const regiao = eixo === 'l' ? { l1: i, l2: MAX_LIN - 1, c1: a1, c2: a2 } : { l1: a1, l2: MAX_LIN - 1, c1: i, c2: MAX_COL - 1 };
  if (eixo === 'c') { regiao.l2 = a2; }
  const cruza = (x) => !(x.l1 > regiao.l2 || x.l2 < regiao.l1 || x.c1 > regiao.c2 || x.c2 < regiao.c1);
  const dentroDaBanda = (x) => (eixo === 'l' ? x.c1 >= a1 && x.c2 <= a2 : x.l1 >= a1 && x.l2 <= a2);
  for (const t of Object.values(c.tabelas || {})) if (t && t.aba === abaId && cruza(t)) return { erro: 'Tem uma tabela no caminho. Escolha a linha ou a coluna inteira, ou converta a tabela em intervalo antes.' };
  const mesc = mescladas(aba);
  if (mesc.some((m) => cruza(m) && !dentroDaBanda(m))) return { erro: 'Não dá para mover parte de uma célula mesclada. Desfaça a mescla antes.' };
  const mud = {};
  const posNova = (l, cc) => { if (!naParte(l, cc)) return { l, c: cc }; const v = mover(eixo === 'l' ? l : cc, i, n); if (v == null) return null; const q = eixo === 'l' ? { l: v, c: cc } : { l, c: v }; return q.l >= MAX_LIN || q.c >= MAX_COL ? null : q; };
  /* 1) células da aba */
  const cel = {}, de = aba.cel, nks = [], tr = [], trocadas = { [abaId]: tr }; let z = 0; yield;
  for (const k of chavesDe(de)) {
    if (++z % 6000 === 0) yield; const q0 = lerChave(k); if (!q0) continue; if (!naParte(q0.l, q0.c)) { cel[k] = de[k]; nks.push(k); continue; }
    tr.push(k); const q = posNova(q0.l, q0.c); if (q) { const kn = chave(q.l, q.c); cel[kn] = de[k]; nks.push(kn); if (de[kn] === undefined) tr.push(kn); }
  }
  /* 2) fórmulas de todas as abas */
  const alvo = nomeAba.toLowerCase(), noCaminho = (l1, l2, c1, c2) => (eixo === 'l' ? c1 <= a2 && c2 >= a1 && l2 >= i : l1 <= a2 && l2 >= a1 && c2 >= i);
  const ajusta = (f, idDaFormula) => (algumaRef(f, alvo, idDaFormula === abaId, noCaminho) === false ? f : reescrever(f, (a) => ajustarDeslocamento(a, { abaAlvo: nomeAba, abaDaFormula: c.abas[idDaFormula].nome, eixo, a1, a2, i, n })));
  for (const k of nks) { if (++z % 500 === 0) yield; const x = cel[k]; if (x.f != null) { const nf = ajusta(x.f, abaId); if (nf !== x.f) { cel[k] = { ...x, f: nf }; const p = lerChave(k); if (!naParte(p.l, p.c)) tr.push(k); /* as que andaram já estão */ } } }
  if (nks.length > 41000) { GRANDES.add(cel); guardarChaves(cel, nks); } yield* passosIndice(cel, nks);
  mud[`conteudo.abas.${abaId}.cel`] = cel;
  for (const id of c.ordem) {
    if (id === abaId) continue;
    const outra = c.abas[id]; let cel2 = null; const de2 = outra.cel; yield;
    for (const k of chavesDe(de2)) { if (++z % 2000 === 0) yield; const x = de2[k]; if (x.f == null || !x.f.includes('!')) continue; const nf = ajusta(x.f, id); if (nf !== x.f) { if (!cel2) { cel2 = { ...de2 }; trocadas[id] = []; } cel2[k] = { ...x, f: nf }; trocadas[id].push(k); } }
    if (cel2) mud[`conteudo.abas.${id}.cel`] = cel2;
  }
  /* 3) comentários e mescladas */
  if (aba.com) { const com = {}; for (const [k, v] of Object.entries(aba.com)) { const q0 = lerChave(k); const q = q0 && posNova(q0.l, q0.c); if (q) com[chave(q.l, q.c)] = v; } mud[`conteudo.abas.${abaId}.com`] = Object.keys(com).length ? com : undefined; }
  if (mesc.length) {
    const nova = [];
    for (const m of mesc) { const a = posNova(m.l1, m.c1), b = posNova(m.l2, m.c2); if (a && b) nova.push(chave(a.l, a.c) + ':' + chave(b.l, b.c)); }
    mud[`conteudo.abas.${abaId}.mesc`] = nova.length ? nova : undefined;
  }
  const moverFaixaNaBanda = (x) => {
    const [k1, k2] = eixo === 'l' ? ['l1', 'l2'] : ['c1', 'c2'], k = Math.abs(n);
    let A = x[k1], B = x[k2];
    if (n > 0) { if (A >= i) A += k; if (B >= i) B += k; } else { const na = A < i ? A : A >= i + k ? A - k : i, nb = B < i ? B : B >= i + k ? B - k : i - 1; if (nb < na) return null; A = na; B = nb; }
    return { ...x, [k1]: A, [k2]: B };
  };
  /* 4) validação e cores por regra: cada pedaço que está dentro da parte que anda anda junto */
  for (const campo of ['val', 'cf']) {
    if (!aba[campo] || !aba[campo].length) continue;
    const lista = aba[campo].map((r) => {
      const fs = faixasDe(r.fx).map((x) => (cruza(x) && dentroDaBanda(x) ? moverFaixaNaBanda(x) : x)).filter(Boolean);
      return fs.length ? { ...r, fx: textoFaixas(fs) } : null;
    }).filter(Boolean);
    mud[`conteudo.abas.${abaId}.${campo}`] = lista.length ? lista : undefined;
  }
  return { mud, area: p.f, trocadas };
}
