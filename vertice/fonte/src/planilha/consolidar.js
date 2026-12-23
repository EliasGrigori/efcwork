/* Vértice Docs v0.6.231 — Planilha: Consolidar (Dados › Ferramentas de Dados), como o do Excel.
   Junta várias áreas (de abas iguais ou diferentes) numa só, por posição ou pelos rótulos da linha de cima e da coluna da esquerda.
   Com vínculo, o resultado são fórmulas que acompanham os dados (as referências ficam na fórmula). Sem tela. */
import { textoFaixa, chave, nomeAbaNaFormula } from './ref.js';

/* função → [nome, nome na fórmula, 3D ou lista] */
export const FUNCOES_CONS = [['soma', 'Soma', 'SUM'], ['conta', 'Contagem', 'COUNTA'], ['media', 'Média', 'AVERAGE'], ['max', 'Máx.', 'MAX'], ['min', 'Mín.', 'MIN'], ['mult', 'Produto', 'PRODUCT'], ['contaNum', 'Contar Números', 'COUNT'], ['desv', 'Desvpad.a', 'STDEV'], ['desvp', 'Desvpad.p', 'STDEVP'], ['var', 'Var.a', 'VAR'], ['varp', 'Var.p', 'VARP']];
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const chaveR = (t) => String(t ?? '').trim().toLocaleLowerCase('pt-BR');

export function contar(fn, vs) {
  const ns = vs.filter(num), s = ns.reduce((a, b) => a + b, 0), n = ns.length;
  if (fn === 'conta') return vs.filter((v) => v != null && v !== '').length;
  if (fn === 'contaNum') return n;
  if (!n) return null;
  if (fn === 'soma') return s;
  if (fn === 'media') return s / n;
  if (fn === 'max') return Math.max(...ns);
  if (fn === 'min') return Math.min(...ns);
  if (fn === 'mult') return ns.reduce((a, b) => a * b, 1);
  const m = s / n, q = ns.reduce((a, b) => a + (b - m) ** 2, 0), am = fn === 'desv' || fn === 'var';
  if (am && n < 2) return null;
  const v = q / (am ? n - 1 : n);
  return fn.startsWith('desv') ? Math.sqrt(v) : v;
}

/**
 * areas: [{ aba, f }] · op: { fn, cima, esq, vinculo } · valor(aba, l, c) e texto(aba, l, c)
 * → { erro } | { linhas: [[{ v } | { f } | { t } | null]], nl, nc } (a grade do resultado, já com os rótulos)
 */
export function consolidar(c, abaDestino, areas, op, valor, texto) {
  if (!areas.length) return { erro: 'Adicione pelo menos uma área.' };
  const total = areas.reduce((s, a) => s + (a.f.l2 - a.f.l1 + 1) * (a.f.c2 - a.f.c1 + 1), 0);
  if (total > 200000) return { erro: 'As áreas juntas são grandes demais (até 200 mil células).' };
  const dl = op.cima ? 1 : 0, dc = op.esq ? 1 : 0;
  if (areas.some((a) => a.f.l2 - a.f.l1 < dl || a.f.c2 - a.f.c1 < dc)) return { erro: 'Uma das áreas só tem os rótulos: inclua os números também.' };
  const lins = new Map(), cols = new Map(), nomeL = [], nomeC = [], cel = new Map();
  const indice = (mapa, nomes, ch, nome) => { if (!mapa.has(ch)) { mapa.set(ch, nomes.length); nomes.push(nome); } return mapa.get(ch); };
  for (const a of areas) {
    const cs = [], f = a.f;
    for (let j = f.c1 + dc; j <= f.c2; j++) { const t = op.cima ? texto(a.aba, f.l1, j) : ''; cs.push(op.cima ? (chaveR(t) ? indice(cols, nomeC, chaveR(t), t) : -1) : indice(cols, nomeC, 'p' + (j - f.c1 - dc), '')); }
    for (let i = f.l1 + dl; i <= f.l2; i++) {
      const t = op.esq ? texto(a.aba, i, f.c1) : ''; if (op.esq && !chaveR(t)) continue;
      const li = op.esq ? indice(lins, nomeL, chaveR(t), t) : indice(lins, nomeL, 'p' + (i - f.l1 - dl), '');
      for (let j = f.c1 + dc; j <= f.c2; j++) {
        const cj = cs[j - f.c1 - dc]; if (cj < 0) continue;
        const v = valor(a.aba, i, j); if (v == null || v === '') continue;
        const k = li + ',' + cj; if (!cel.has(k)) cel.set(k, []);
        cel.get(k).push({ v, aba: a.aba, l: i, c: j });
      }
    }
  }
  const ncT = nomeC.length + dc, nlT = nomeL.length + dl;
  if (nlT * ncT > 100000) return { erro: 'O resultado seria grande demais.' };
  if (!nomeL.length || !nomeC.length) return { erro: 'Não achei rótulos nessas áreas. Confira se a linha de cima e a coluna da esquerda estão dentro delas.' };
  const fx = (FUNCOES_CONS.find((x) => x[0] === op.fn) || FUNCOES_CONS[0])[2];
  const linhas = [];
  if (op.cima) linhas.push([...(op.esq ? [null] : []), ...nomeC.map((t) => ({ t }))]);
  nomeL.forEach((t, i) => {
    const r = op.esq ? [{ t }] : [];
    nomeC.forEach((_, j) => {
      const l = cel.get(i + ',' + j); if (!l) { r.push(null); return; }
      if (op.vinculo) {
        /* células vizinhas da mesma aba viram uma faixa só */
        const refs = []; for (const x of l) { const u = refs[refs.length - 1]; if (u && u.aba === x.aba && u.c === x.c && u.l2 + 1 === x.l) u.l2 = x.l; else refs.push({ aba: x.aba, c: x.c, l1: x.l, l2: x.l }); }
        r.push({ f: `${fx}(${refs.map((x) => (x.aba === abaDestino ? '' : nomeAbaNaFormula(c.abas[x.aba].nome) + '!') + textoFaixa({ l1: x.l1, l2: x.l2, c1: x.c, c2: x.c })).join(',')})` });
      } else { const v = contar(op.fn, l.map((x) => x.v)); r.push(v == null ? null : { v }); }
    });
    linhas.push(r);
  });
  return { linhas, nl: linhas.length, nc: ncT };
}
/** Quais células preenchidas o resultado cobriria (fora das áreas vazias). */
export const cobertas = (aba, l0, c0, nl, nc) => { let n = 0; for (let i = 0; i < nl; i++) for (let j = 0; j < nc; j++) { const x = aba.cel[chave(l0 + i, c0 + j)]; if (x && (x.f != null || (x.v != null && x.v !== ''))) n++; } return n; };
