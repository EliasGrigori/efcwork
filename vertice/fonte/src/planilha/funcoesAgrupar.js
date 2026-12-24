/* Vértice Docs · Planilha (v0.6.244): AGRUPARPOR (GROUPBY), PIVOTAR (PIVOTBY) e PORCENTAGEMDE (PERCENTOF), do Excel 365.
   Um resumo feito por fórmula: grupos em árvore (um nível por coluna dos campos), a conta de cada grupo, subtotais e totais. */
import { chamar, ehLambda } from './lambda.js';
import { POR_EN } from './nomesFuncoes.js';

export const agruparExtras = ({ N, numeros, ehErro, E, Mat, aLogico, comparar }) => {
  const tem = (a) => a && a.t !== 'vazio', vazio = (v) => v == null || v === '';
  const chaveDe = (v) => (v == null ? '' : ehErro(v) ? 'e' + v.cod : typeof v === 'string' ? 's' + v.toLowerCase() : typeof v + v);
  const num = (args, ctx, i, p) => { if (!tem(args[i])) return p; const v = N(ctx.deref(ctx.av(args[i]))); return ehErro(v) ? v : Math.trunc(v); };
  const lista = (args, ctx, i) => { if (!tem(args[i])) return []; const xs = ctx.mat(ctx.av(args[i])).d.flat().map((v) => N(v)); return xs.find(ehErro) || xs.map(Math.trunc); };
  /** a conta (ou contas): SOMA, LAMBDA(x;...) ou EMPILHARH(SOMA;MÉDIA) → { fs, nomes, deitado } */
  const contas = (v) => {
    const nome = (f) => (f.eta ? (POR_EN[f.eta] || {}).pt || f.eta : 'PERSONALIZADA'); if (ehErro(v)) return v; if (ehLambda(v)) return { fs: [v], nomes: [nome(v)], deitado: true }; if (!(v instanceof Mat)) return E.VALOR;
    let d = v.d, deitado = true, rot = null; if (d.length === 1 || (d.length === 2 && d[0].every(ehLambda) && !d[1].some(ehLambda))) { rot = d[1] || null; d = d[0]; } else if (d[0].length <= 2 && d.every((l) => ehLambda(l[0]))) { deitado = false; rot = d[0].length === 2 && !ehLambda(d[0][1]) ? d.map((l) => l[1]) : null; d = d.map((l) => l[0]); } else return E.VALOR;
    return d.length && d.every(ehLambda) ? { fs: d, nomes: d.map((f, i) => (rot && !vazio(rot[i]) ? rot[i] : nome(f))), deitado } : d.find(ehErro) || E.VALOR;
  };
  const calc = (f, V, q, ls, todas, ctx) => { if (!ls.length) return ''; const dois = f.eta ? f.eta === 'PERCENTOF' : f.pars.length === 2, m = (l) => new Mat(l.map((i) => [V.d[i][q]])), r = chamar(f, dois ? [m(ls), m(todas)] : [m(ls)], ctx); let v = r; if (r instanceof Mat) v = r.linhas === 1 && r.colunas === 1 ? r.d[0][0] : E.CALC; else if (ehLambda(r)) v = E.CALC; else v = ctx.deref(r); return v == null ? '' : v; };
  /** os grupos de K (matriz dos campos), já em ordem → [{ caminho, linhas, nivel, tipo, pai }] na ordem de sair */
  const arrumar = (K, ls, ordem, fundo, tabela, valorDe) => {
    const p = K.colunas, raiz = { nivel: -1, linhas: ls, filhos: [], caminho: [] }, abrir = (no) => { if (no.nivel === p - 1) return; const m = new Map(); for (const i of no.linhas) { const v = K.d[i][no.nivel + 1], k = chaveDe(v); let q = m.get(k); if (!q) { q = { nivel: no.nivel + 1, v, linhas: [], filhos: [], pai: no, caminho: [...no.caminho, v == null ? '' : v] }; m.set(k, q); } q.linhas.push(i); } no.filhos = [...m.values()]; no.filhos.forEach(abrir); }; abrir(raiz);
    const cmp = (a, b) => (vazio(a) || vazio(b) ? (vazio(a) ? 1 : 0) - (vazio(b) ? 1 : 0) : comparar(a, b)), porCampo = (x, y) => { for (let j = 0; j < p; j++) { const r = cmp(x.caminho[j], y.caminho[j]); if (r) return r; } return 0; }, valores = new Map(), val = (no, k) => { let m = valores.get(no); if (!m) valores.set(no, (m = {})); return k in m ? m[k] : (m[k] = valorDe(no.linhas, k)); };
    const folhas = []; if (tabela) { (function vai(no) { if (no.nivel === p - 1) folhas.push(no); no.filhos.forEach(vai); })(raiz); folhas.sort((x, y) => { for (const s of ordem) { const k = Math.abs(s) - 1, r = k < p ? cmp(x.caminho[k], y.caminho[k]) : cmp(val(x, k - p), val(y, k - p)); if (r) return s < 0 ? -r : r; } return porCampo(x, y); }); }
    else (function vai(no) { no.filhos.sort((x, y) => { for (const s of ordem) { const k = Math.abs(s) - 1; if (k < p && k !== x.nivel) continue; const r = k < p ? cmp(x.v, y.v) : cmp(val(x, k - p), val(y, k - p)); if (r) return s < 0 ? -r : r; } return cmp(x.v, y.v); }); no.filhos.forEach(vai); })(raiz);
    const F = fundo == null ? (tabela ? 1 : p) : Math.abs(fundo), topo = fundo < 0, subs = tabela ? 0 : Math.min(F - 1, p - 1), out = [], enche = (c) => Array.from({ length: p }, (_, j) => (j < c.length ? c[j] : ''));
    if (tabela) for (const no of folhas) out.push({ no, rot: no.caminho, tipo: 'folha' }); else (function vai(no) { for (const f of no.filhos) { const sub = f.nivel < subs && { no: f, rot: enche(f.caminho), tipo: 'sub' }; if (f.nivel === p - 1) { out.push({ no: f, rot: f.caminho, tipo: 'folha' }); continue; } if (sub && topo) out.push(sub); vai(f); if (sub && !topo) out.push(sub); } })(raiz);
    if (F >= 1) { const t = { no: raiz, rot: enche([subs > 0 ? 'Total Geral' : 'Total']), tipo: 'total' }; if (topo) out.unshift(t); else out.push(t); } return out;
  };
  /** lê o que é comum às duas: campos, valores, contas, cabeçalhos e filtro */
  const entrada = (args, ctx, ks, iV, iF, iH, iFil) => {
    const ms = []; for (const i of [...ks, iV]) { const v = ctx.av(args[i]); if (ehErro(v)) return v; ms.push(ctx.mat(v)); } const V = ms.pop(), n = V.linhas; if (ms.some((m) => m.linhas !== n)) return E.VALOR; const c = contas(ctx.av(args[iF])); if (ehErro(c)) return c;
    const h = num(args, ctx, iH, null); if (ehErro(h)) return h; if (h != null && ![0, 1, 2, 3].includes(h)) return E.VALOR; const auto = n > 1 && typeof V.d[0][0] === 'string' && typeof V.d[1][0] === 'number', cab = h == null ? auto : h === 1 || h === 3, mostra = h == null ? auto && ms.some((m) => m.colunas > 1) : h >= 2;
    let ls = []; for (let i = cab ? 1 : 0; i < n; i++) if (!(ms.every((m) => m.d[i].every((x) => x == null)) && V.d[i].every((x) => x == null))) ls.push(i);
    if (tem(args[iFil])) { const f = ctx.av(args[iFil]); if (ehErro(f)) return f; const m = ctx.mat(f).d.flat(), d = m.length === n ? 0 : cab && m.length === n - 1 ? 1 : null; if (d == null) return E.VALOR; let er = null; ls = ls.filter((i) => { const v = m[i - d]; if (typeof v === 'string' && cab) return false; const b = aLogico(v); if (ehErro(b)) er = b; return b === true; }); if (er) return er; }
    if (!ls.length) return E.CALC; const q = V.colunas, titulo = (m, j, t) => (cab ? (m.d[0][j] == null ? '' : m.d[0][j]) : `${t} ${j + 1}`), pares = []; for (let v = 0; v < q; v++) { if (c.deitado) c.fs.forEach((f, k) => pares.push({ v, f, nome: c.nomes[k] })); else pares.push({ v }); }
    return { ms, V, c, cab, mostra, ls, pares, nomeV: (v) => titulo(V, v, 'Valor'), nomeC: (m, j, t) => titulo(m, j, t) };
  };
  const linhasDe = (c) => (c.deitado ? [null] : c.fs.map((f, i) => ({ f, nome: c.nomes[i] })));

  return {
    PERCENTOF: (args, ctx) => { const s = (a) => { const l = numeros([a], ctx); return ehErro(l) ? l : l.reduce((x, y) => x + y, 0); }, a = s(args[0]), b = s(args[1]); return ehErro(a) ? a : ehErro(b) ? b : b === 0 ? E.DIV0 : a / b; },
    GROUPBY: (args, ctx) => {
      const X = entrada(args, ctx, [0], 1, 2, 3, 6); if (ehErro(X)) return X; const [K] = X.ms, p = K.colunas, D = num(args, ctx, 4, null), S = lista(args, ctx, 5), rel = num(args, ctx, 7, 0); for (const e of [D, S, rel]) if (ehErro(e)) return e; const larg = p + X.pares.length; if ((rel !== 0 && rel !== 1) || (D != null && Math.abs(D) > Math.max(1, p)) || (rel === 1 && D != null && Math.abs(D) > 1) || S.some((s) => !s || Math.abs(s) > larg)) return E.VALOR;
      const ls = linhasDe(X.c), um = (g, L, P) => calc(P.f || L.f, X.V, P.v, g, X.ls, ctx), gs = arrumar(K, X.ls, S, D, rel === 1 && p > 1, (g, k) => um(g, ls[0] || X.c, X.pares[k])), extra = X.c.deitado ? 0 : 1, out = [], nomes = Array.from({ length: p }, (_, j) => (X.mostra ? X.nomeC(K, j, 'Campo') : '')), varias = X.c.deitado && X.c.fs.length > 1;
      if (X.mostra) out.push([...(varias ? nomes.map(() => '') : nomes), ...(extra ? [''] : []), ...X.pares.map((P) => X.nomeV(P.v))]); if (varias) out.push([...nomes, ...X.pares.map((P) => P.nome)]);
      for (const g of gs) for (const L of ls) out.push([...g.rot, ...(extra ? [L.nome] : []), ...X.pares.map((P) => um(g.no.linhas, L, P))]); return new Mat(out);
    },
    PIVOTBY: (args, ctx) => {
      const X = entrada(args, ctx, [0, 1], 2, 3, 4, 9); if (ehErro(X)) return X; const [K, C] = X.ms, p = K.colunas, r = C.colunas, DL = num(args, ctx, 5, null), SL = lista(args, ctx, 6), DC = num(args, ctx, 7, null), SC = lista(args, ctx, 8), rel = num(args, ctx, 10, 0); for (const e of [DL, SL, DC, SC, rel]) if (ehErro(e)) return e;
      const np = X.pares.length; if (![0, 1, 2, 3, 4].includes(rel) || (DL != null && Math.abs(DL) > Math.max(1, p)) || (DC != null && Math.abs(DC) > Math.max(1, r)) || SL.some((s) => !s || Math.abs(s) > p + np) || SC.some((s) => !s || Math.abs(s) > r + np)) return E.VALOR;
      const ls = linhasDe(X.c), um = (g, L, P, todas) => calc(P.f || L.f, X.V, P.v, g, todas, ctx), soma = (g, k) => um(g, ls[0] || X.c, X.pares[k], X.ls), GL = arrumar(K, X.ls, SL, DL, false, soma), GC = arrumar(C, X.ls, SC, DC, false, soma), extra = X.c.deitado ? 0 : 1, canto = Array(p + extra).fill(''), out = [];
      if (GL.length * GC.length * np > 1e6) return E.CALC; const nomes = [...Array.from({ length: p }, (_, j) => (X.mostra ? X.nomeC(K, j, 'Campo') : '')), ...(extra ? [''] : [])], varias = X.c.deitado && X.c.fs.length > 1, comV = X.V.colunas > 1 || X.mostra;
      if (X.mostra) out.push([...canto, ...Array.from({ length: GC.length * np }, (_, k) => (k < r ? X.nomeC(C, k, 'Coluna') : ''))]); for (let j = 0; j < r; j++) out.push([...canto, ...GC.flatMap((g) => X.pares.map(() => g.rot[j]))]);
      if (comV) out.push([...canto, ...GC.flatMap(() => X.pares.map((P) => X.nomeV(P.v)))]); if (varias) out.push([...canto, ...GC.flatMap(() => X.pares.map((P) => P.nome))]); if (X.mostra) nomes.forEach((x, k) => { out[out.length - 1][k] = x; });
      const conj = new Map(), dentro = (no) => { let s = conj.get(no); if (!s) conj.set(no, (s = new Set(no.linhas))); return s; }, junto = (a, b) => { const s = dentro(b); return a.linhas.filter((i) => s.has(i)); };
      for (const g of GL) for (const L of ls) out.push([...g.rot, ...(extra ? [L.nome] : []), ...GC.flatMap((k) => { const x = junto(g.no, k.no), todas = rel === 0 ? k.no.linhas : rel === 1 ? g.no.linhas : rel === 2 ? X.ls : rel === 3 ? junto(g.no, k.no.pai || k.no) : junto(g.no.pai || g.no, k.no); return X.pares.map((P) => um(x, L, P, todas)); })]); return new Mat(out);
    },
  };
};
