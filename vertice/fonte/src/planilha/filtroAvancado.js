/* Vértice Docs · Planilha (v0.6.331): Dados › Avançado (o Filtro Avançado do Excel). Conta pura, sem tela (a janela está em excel4Ui.jsx).
   Critérios em tabela: a 1ª linha repete os títulos da lista; na mesma linha é E, linhas diferentes é OU. Texto sem sinal vale "começa com",
   como no Excel; para o texto igualzinho, escreva ="=texto". Fórmula debaixo de um título que não é da lista é conta: vale a linha em que der VERDADEIRO.
   Filtrar no lugar: as linhas somem como no filtro comum (aba.ocL e aba.ocF) e aba.filA guarda a área da lista. */
import { chave, letraCol, lerEndereco, normalFaixa, textoFaixa } from './ref.js';
import { criterio } from './criterios.js';
import { aTexto, ehErro, lerValorTexto } from './valores.js';
import { lerGuardada } from './formula.js';
import { moverFormula, Lote } from './operacoes.js';
import { areaUsada } from './modelo.js';

/** "A1:E20", "Dados!A1:E20" ou um nome → { abaId, f } ou { erro } */
export function lerArea(c, abaId, t) {
  const s = String(t || '').trim().replace(/^=/, ''); let e = lerEndereco(s);
  if (!e) { const n = (c.nomes || {})[s.toLowerCase()], tb = Object.values(c.tabelas || {}).find((x) => String(x.nome).toLowerCase() === s.toLowerCase()); if (tb) return { abaId: tb.aba, f: { l1: tb.l1, c1: tb.c1, l2: tb.l2 - (tb.tot ? 1 : 0), c2: tb.c2 } }; e = n && lerEndereco(String(n.ref)); }
  if (!e) return { erro: `"${s || '(vazio)'}" não é uma área. Escreva como A1:E20.` };
  const id = e.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === String(e.aba).toLowerCase()) : abaId; if (!id) return { erro: `Não há uma aba chamada "${e.aba}".` };
  const f = normalFaixa(e); if (f.l2 - f.l1 < 20000 && f.c2 - f.c1 < 500) return { abaId: id, f }; /* colunas inteiras: só até onde há dados */
  const u = areaUsada(c.abas[id]); return { abaId: id, f: { ...f, l2: Math.max(f.l1, Math.min(f.l2, u.lMax)), c2: Math.max(f.c1, Math.min(f.c2, u.cMax)) } };
}
/** a área em texto, com a aba quando é outra */
export const areaEmTexto = (c, abaId, a) => (a.abaId === abaId ? '' : (/^[\p{L}_][\p{L}\d_.]*$/u.test(c.abas[a.abaId].nome) ? c.abas[a.abaId].nome : `'${c.abas[a.abaId].nome.replace(/'/g, "''")}'`) + '!') + textoFaixa(a.f);

const t0 = (v) => (v == null ? '' : ehErro(v) ? v.toString() : aTexto(v)), nome = (v) => t0(v).trim().toLowerCase();
const regraDe = (v) => criterio(typeof v === 'string' && !/^(<|>|=)/.test(v) && lerValorTexto(v) == null ? (v.endsWith('*') ? v : v + '*') : v);

/** As linhas da lista que passam. → { linhas: [l...], total, avisos } ou { erro } */
export function filtrarAvancado({ c, motor }, { lista, crit, unicos }) {
  const { abaId, f } = lista, val = (l, k) => { const v = motor.valor(abaId, l, k); return v && typeof v === 'object' && !ehErro(v) ? null : v; };
  if (f.l2 - f.l1 < 1) return { erro: 'A lista precisa ter uma linha de títulos e pelo menos uma linha de dados.' };
  const tits = []; for (let k = f.c1; k <= f.c2; k++) tits.push(nome(val(f.l1, k)));
  let regras = null; const soltos = [];
  if (crit) {
    const g = crit.f, cv = (l, k) => { const v = motor.valor(crit.abaId, l, k); return v && typeof v === 'object' && !ehErro(v) ? null : v; }, celC = c.abas[crit.abaId].cel; if (g.l2 === g.l1) return { erro: 'Os critérios precisam de uma linha de títulos e, embaixo dela, o que procurar.' };
    const cols = []; for (let k = g.c1; k <= g.c2; k++) { const t = nome(cv(g.l1, k)); cols.push(t ? tits.indexOf(t) : -1); if (t && cols[cols.length - 1] < 0) soltos.push({ k, t: t0(cv(g.l1, k)) }); }
    if (g.l2 - g.l1 > 2000) return { erro: 'Critérios demais: até 2.000 linhas.' };
    regras = [];
    for (let l = g.l1 + 1; l <= g.l2; l++) {
      const r = []; for (let k = g.c1; k <= g.c2; k++) { const j = cols[k - g.c1], x = celC[chave(l, k)], v = cv(l, k);
        if (j >= 0) { if (v != null && v !== '') { const t = regraDe(v); r.push((ll) => t(val(ll, f.c1 + j))); } }
        else if (x && x.f != null) r.push((ll) => { let n; try { n = lerGuardada(moverFormula(x.f, ll - f.l1 - 1, 0)); } catch { return false; } const q = motor.avaliarNo(n, crit.abaId, l, k), y = q && typeof q === 'object' && !ehErro(q) && q.unica ? motor.valor(q.abaId, q.l1, q.c1) : q; return y === true || (typeof y === 'number' && y !== 0); });
        else if (v != null && v !== '' && soltos.some((s) => s.k === k)) return { erro: `O título "${soltos.find((s) => s.k === k).t}" dos critérios não existe na lista. Copie os títulos da lista para os critérios ficarem iguais.` }; }
      regras.push(r); /* linha de critério vazia deixa passar tudo, como no Excel */
    }
  }
  const linhas = [], vistas = new Set();
  for (let l = f.l1 + 1; l <= f.l2; l++) {
    if (regras && !regras.some((r) => r.every((q) => q(l)))) continue;
    if (unicos) { let k = ''; for (let j = f.c1; j <= f.c2; j++) { const v = val(l, j); k += (v == null ? '' : typeof v + ':' + t0(v).toLowerCase()) + '\u0001'; } if (vistas.has(k)) continue; vistas.add(k); }
    linhas.push(l);
  }
  return { linhas, total: f.l2 - f.l1 };
}

/** Esconde, na própria lista, as linhas que não passam. O filtro comum da mesma aba sai (como no Excel). */
export function mudancasNoLugar(c, lista, linhas) {
  const { abaId, f } = lista, aba = c.abas[abaId], F = aba.ocF || {}, ocL = {}, ocF = {}, ficam = new Set(linhas), p = `conteudo.abas.${abaId}.`;
  for (const k of Object.keys(aba.ocL || {})) if (!F[k]) ocL[k] = aba.ocL[k];
  for (let l = f.l1 + 1; l <= f.l2; l++) if (!ficam.has(l)) { ocL[l] = 1; ocF[l] = 1; }
  const tem = Object.keys(ocF).length; return { [p + 'ocL']: Object.keys(ocL).length ? ocL : undefined, [p + 'ocF']: tem ? ocF : undefined, [p + 'fil']: undefined, [p + 'filA']: tem ? textoFaixa(f) : undefined };
}
/** Limpar: mostra de novo o que o Filtro Avançado escondeu. */
export function limparAvancado(aba, abaId) {
  const F = aba.ocF || {}, ocL = {}; for (const k of Object.keys(aba.ocL || {})) if (!F[k]) ocL[k] = aba.ocL[k];
  const p = `conteudo.abas.${abaId}.`; return { [p + 'ocL']: Object.keys(ocL).length ? ocL : undefined, [p + 'ocF']: undefined, [p + 'filA']: undefined };
}

/** Copia para outro lugar: os títulos e as linhas que passam (valores e formatos). Se o destino já tem títulos da lista, vão só essas colunas, nessa ordem.
    → { lote, area, abaId, cheias (células que vão ser trocadas) } ou { erro } */
export function copiarAvancado({ c, motor }, lista, linhas, dest) {
  const { abaId, f } = lista, orig = c.abas[abaId], alvo = c.abas[dest.abaId], o = dest.f, tit = (k) => nome(motor.valor(abaId, f.l1, k)); let cols = [], temTitulo = false;
  const pedidos = []; for (let k = o.c1; k <= o.c2; k++) { const t = nome(motor.valor(dest.abaId, o.l1, k)); pedidos.push(t); if (t) temTitulo = true; }
  if (temTitulo && (o.c2 > o.c1 || [...Array(f.c2 - f.c1 + 1)].some((_, j) => tit(f.c1 + j) === pedidos[0]))) { for (const t of pedidos) { let a = -1; for (let k = f.c1; k <= f.c2 && a < 0; k++) if (tit(k) === t) a = k; if (a < 0) return { erro: t ? `O destino tem o título "${t}", que não existe na lista.` : 'Há um título vazio no destino.' }; cols.push(a); } } else { temTitulo = false; for (let k = f.c1; k <= f.c2; k++) cols.push(k); }
  const n = linhas.length + 1, area = { l1: o.l1, c1: o.c1, l2: o.l1 + n - 1, c2: o.c1 + cols.length - 1 };
  if (dest.abaId === abaId && !(area.l1 > f.l2 || area.l2 < f.l1 || area.c1 > f.c2 || area.c2 < f.c1)) return { erro: 'O destino fica por cima da lista. Escolha um lugar livre.' };
  const lote = new Lote(c); let cheias = 0;
  const por = (ld, kd, lo, ko) => { const ch = chave(ld, kd), x = orig.cel[chave(lo, ko)], y = alvo.cel[ch]; if (y && (y.f != null || (y.v != null && y.v !== ''))) cheias++; if (!x) { if (y) lote.por(dest.abaId, ch, undefined); return; } let v = x.f != null ? motor.valor(abaId, lo, ko) : x.v; if (v && typeof v === 'object' && ehErro(v)) v = { e: v.cod }; else if (v && typeof v === 'object' && x.f != null) v = undefined; lote.por(dest.abaId, ch, { ...(v != null && v !== '' ? { v } : {}), ...(x.s ? { s: x.s } : {}) }); };
  cols.forEach((ko, j) => { if (!temTitulo) por(o.l1, o.c1 + j, f.l1, ko); linhas.forEach((lo, i) => por(o.l1 + 1 + i, o.c1 + j, lo, ko)); });
  /* no Excel, o que sobrou de uma extração anterior embaixo também sai */
  const u = areaUsada(alvo); if (temTitulo) for (let l = area.l2 + 1; l <= u.lMax; l++) { let algo = false; for (let k = area.c1; k <= area.c2; k++) if (alvo.cel[chave(l, k)]) { lote.por(dest.abaId, chave(l, k), undefined); algo = true; } if (!algo) break; }
  return { lote, area, abaId: dest.abaId, cheias, colunas: cols.map(letraCol) };
}
