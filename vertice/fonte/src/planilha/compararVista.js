/* Vértice Docs · Planilha (v0.6.306): comparar o que não é conteúdo: formato das células, mescladas, linhas e colunas escondidas, regras de cor,
   comentários, gráficos, imagens e formas. Parte sem tela; compararPlanilhas.js entrega as linhas e colunas já alinhadas (mL, mC: Antes → Depois).
   Itens: { tipo:'fmt', k, kA, onde, de:[{t,cor}], pa:[{t,cor}] } · 'com' · 'obj' · 'mesc' · 'ocu' · 'cf'. "falta" = 'depois' (só existe no Antes) ou 'antes'. */
import { chave, lerChave, letraCol } from './ref.js';
import { estiloDe, celOuHerdada, mescladas } from './modelo.js'; import { rtDe } from './ricoCelula.js';
import { descreverRegra, faixasDe, textoDoComentario } from './regras.js';
import { FORMATOS } from './formato.js';
import { NOME_TIPO } from './graficos.js';
import { nomeDaCor, nomeDaCorF } from '../nucleo/nomeCor.js';

/* ---------- cor em palavras ---------- */
export { nomeDaCor };
const cor = (rot, hex, sem) => (hex ? { t: `${rot} ${rot === 'letra' ? nomeDaCorF(hex) : nomeDaCor(hex)}`, cor: String(hex).replace(/^#?/, '#') } : { t: sem });

/* ---------- o formato, campo por campo ---------- */
const nomeNf = (nf) => { const x = FORMATOS.find((f) => f.cod === (nf || 'General')); return x ? x.nome : String(nf).split('"').map((q, i) => (i % 2 ? '"' + q + '"' : q.replace(/[.,]/g, (y) => (y === '.' ? ',' : '.')))).join(''); }; /* o código como aparece em português */
const LADO = { t: 'em cima', b: 'embaixo', l: 'à esquerda', r: 'à direita' }, PESO = { 1: 'fina', 2: 'média', 3: 'grossa' };
const bordas = (e) => { const b = e.bd || {}, l = ['t', 'b', 'l', 'r'].filter((k) => b[k]); if (!l.length) return 'sem borda'; const cs = [...new Set(l.map((k) => PESO[b[k]] || 'fina'))]; return `borda ${cs.length === 1 ? cs[0] + ' ' : ''}${l.length === 4 ? 'em volta' : l.map((k) => LADO[k]).join(', ')}`; };
const CAMPOS = [
  { v: (e) => (!e.nf || /^general$/i.test(e.nf) ? 'General' : e.nf), t: (e) => ({ t: 'formato ' + nomeNf(e.nf) }) },
  { v: (e) => !!e.b, t: (e) => ({ t: e.b ? 'negrito' : 'sem negrito' }) }, { v: (e) => !!e.i, t: (e) => ({ t: e.i ? 'itálico' : 'sem itálico' }) },
  { v: (e) => !!e.u, t: (e) => ({ t: e.u ? 'sublinhado' : 'sem sublinhado' }) }, { v: (e) => !!e.st, t: (e) => ({ t: e.st ? 'riscado' : 'sem riscado' }) },
  { v: (e) => String(e.fundo || '').toLowerCase(), t: (e) => cor('fundo', e.fundo, 'sem cor de fundo') }, { v: (e) => String(e.cor || '#000000').toLowerCase(), t: (e) => cor('letra', e.cor || '#000000') },
  { v: (e, c) => e.fonte || c.fonteBase || 'Calibri', t: (e, c) => ({ t: 'fonte ' + (e.fonte || c.fonteBase || 'Calibri') }) }, { v: (e) => e.tam || 11, t: (e) => ({ t: 'tamanho ' + String(e.tam || 11).replace('.', ',') }) },
  { v: (e) => (e.alx || e.al || '') + (e.ind ? '+' + e.ind : ''), t: (e) => ({ t: ({ justify: 'justificado', distributed: 'distribuído', fill: 'preenchido', centerContinuous: 'centro da seleção' }[e.alx] || { e: 'à esquerda', c: 'no centro', d: 'à direita' }[e.al] || 'alinhamento automático') + (e.ind ? `, recuo ${e.ind}` : '') }) },
  { v: (e) => e.avx || e.av || '', t: (e) => ({ t: { t: 'no alto', m: 'no meio' }[e.av] || 'embaixo na célula' }) },
  { v: (e) => !!e.qb, t: (e) => ({ t: e.qb ? 'quebra o texto' : 'sem quebra do texto' }) }, { v: (e) => +e.rot || 0, t: (e) => ({ t: e.rot ? (e.rot === 255 ? 'texto em pé' : `girado ${e.rot > 90 ? 90 - e.rot : e.rot}°`) : 'sem giro' }) },
  { v: (e) => !!e.enc, t: (e) => ({ t: e.enc ? 'reduz para caber' : 'não reduz para caber' }) }, { v: (e) => !!e.lib, t: (e) => ({ t: e.lib ? 'célula liberada' : 'célula travada' }) },
  { v: (e) => { const b = e.bd || {}; return ['t', 'b', 'l', 'r'].map((k) => (b[k] ? b[k] + ((e.bdt || {})[k] || '') + String((e.bdcs || {})[k] || e.bdc || '#000000').toLowerCase() : '')).join('|'); }, t: (e) => { const q = Object.keys(e.bd || {}).length && (e.bdc || (e.bdcs && Object.values(e.bdcs)[0])); return { t: bordas(e) + (q ? ' ' + nomeDaCor(q) : ''), ...(q ? { cor: q } : {}) }; } },
];
export function mudancaDoFormato(a, cA, b, cB) {
  const de = [], pa = []; for (const x of CAMPOS) if (x.v(a, cA) !== x.v(b, cB)) { const p = x.t(a, cA), q = x.t(b, cB); if (p.t === q.t && p.cor === q.cor) q.t += ' (outro tipo de linha)'; de.push(p); pa.push(q); }
  return de.length ? { de, pa } : null;
}

/** junta células soltas em faixas: linha a linha e depois as linhas iguais uma embaixo da outra */
export function juntarFaixas(ps) {
  const lin = new Map(); for (const [l, c] of ps) { if (!lin.has(l)) lin.set(l, []); lin.get(l).push(c); }
  const out = [], abertas = new Map();
  for (const l of [...lin.keys()].sort((a, b) => a - b)) {
    const cs = lin.get(l).sort((a, b) => a - b); let i = 0;
    while (i < cs.length) { let j = i; while (j + 1 < cs.length && cs[j + 1] === cs[j] + 1) j++; const k = cs[i] + ':' + cs[j], f = abertas.get(k); if (f && f.l2 === l - 1) f.l2 = l; else { const n = { l1: l, c1: cs[i], l2: l, c2: cs[j] }; out.push(n); abertas.set(k, n); } i = j + 1; }
  }
  return out;
}
export const txtFaixa = (f) => chave(f.l1, f.c1) + (f.l1 === f.l2 && f.c1 === f.c2 ? '' : ':' + chave(f.l2, f.c2));
const listaCurta = (l, n = 3) => l.slice(0, n).join(', ') + (l.length > n ? ` e mais ${l.length - n}` : '');

/* ---------- objetos ---------- */
const TIPO_OBJ = { grafico: 'Gráfico', imagem: 'Imagem', botao: 'Botão', forma: 'Forma', assinatura: 'Assinatura' };
const textoForma = (o) => ((o.partes || []).map((p) => ((p.texto && p.texto.pars) || []).map((q) => (q.runs || []).map((r) => r.t || '').join('')).join(' ')).join(' ').replace(/\s+/g, ' ').trim());
const tituloObj = (o) => String(o.tipo === 'grafico' ? o.g.titulo || (o.g.plano && o.g.plano.titulo && o.g.plano.titulo.texto) || '' : o.tipo === 'forma' ? textoForma(o) || o.nome || '' : /^(picture|image|imagem|figura)?\s*\d*$/i.test(o.nome || '') ? '' : o.nome).trim();
const nomeObj = (o) => TIPO_OBJ[o.tipo] + (tituloObj(o) ? ` "${tituloObj(o).slice(0, 60)}"` : '');
const TIPO_CX = { waterfall: 'Cascata', funnel: 'Funil', treemap: 'Mapa de Árvore', sunburst: 'Explosão Solar', boxWhisker: 'Caixa Estreita', clusteredColumn: 'Histograma', paretoLine: 'Pareto', regionMap: 'Mapa' };
const TIPO_PLANO = { bar: 'colunas ou barras', line: 'linhas', pie: 'pizza', doughnut: 'rosca', area: 'área', scatter: 'dispersão', bubble: 'bolhas', radar: 'radar', stock: 'ações', surface: 'superfície' };
const tipoGraf = (g) => (g.t === 'excel' && g.plano ? [...new Set(g.plano.grupos.map((x) => (x.tipo === 'bar' && x.dir ? (x.dir === 'bar' ? 'barras' : 'colunas') : TIPO_PLANO[x.tipo] || x.tipo)))].join(' e ') : g.t === 'cx' && g.cx ? TIPO_CX[g.cx.tipo] || 'gráfico do Excel 2016' : NOME_TIPO[g.t] || g.t);
const semAba = (f) => String(f || '').replace(/\$/g, '');
/** de onde o gráfico tira os números: as faixas dos valores (com o nome da aba quando é de outra) */
function fontesGraf(g, c, id) {
  const nome = (a) => (a && a !== id && c.abas[a] ? c.abas[a].nome + '!' : ''), r = (x) => (x && x.fx ? { a: x.aba || id, t: nome(x.aba), fx: semAba(x.fx) } : null);
  if (g.t === 'excel' && g.plano) return g.plano.grupos.flatMap((q) => (q.series || []).map((s) => r(s.vals && s.vals.ref))).filter(Boolean);
  if (g.t === 'cx' && g.cx) return (g.cx.dados || []).filter((d) => d.num).map((d) => r(d.r)).filter(Boolean);
  return [r(g.dados)].filter(Boolean);
}
/* a aparência: tudo menos os números, os endereços, o título e o que é só do arquivo */
const CALADO = new Set(['ref', 'num', 'txt', 'cache', 'xo', 'xoSig', 'xoRels', 'xoAbas', 'xml', 'dataId', 'dados', 'abas', 'f', 'id', 'titulo', 'rs', 'r', 'niveis', 'nv']);
const aparencia = (g) => JSON.stringify(g, (k, v) => (CALADO.has(k) ? undefined : v));

function objetos(cA, idA, cB, idB, leva) {
  const L = (c, id) => (c.abas[id].objs || []), A = L(cA, idA), B = L(cB, idB), it = [], par = new Map(), usados = new Set();
  const lug = (o) => { const p = leva(o.l, o.c); return p ? p.join(':') : ''; };
  const junta = (ok) => { for (const b of B) { if (par.has(b)) continue; const a = A.find((x) => !usados.has(x) && x.tipo === b.tipo && ok(x, b)); if (a) { par.set(b, a); usados.add(a); } } };
  junta((a, b) => tituloObj(a) === tituloObj(b) && lug(a) === b.l + ':' + b.c && (a.tipo !== 'imagem' || a.src === b.src)); junta((a, b) => !!tituloObj(a) && tituloObj(a) === tituloObj(b)); junta((a, b) => a.tipo === 'imagem' && a.src === b.src); junta((a, b) => lug(a) === b.l + ':' + b.c);
  if (A.length === B.length) junta(() => true); /* só mudou de lugar e de título */
  for (const b of B) {
    const a = par.get(b), k = chave(b.l, b.c); if (!a) { it.push({ tipo: 'obj', k, nome: nomeObj(b), falta: 'antes', de: [], pa: [{ t: nomeObj(b) }] }); continue; }
    const de = [], pa = [], poe = (x, y) => { de.push({ t: x }); pa.push({ t: y }); };
    if (tituloObj(a) !== tituloObj(b)) poe(tituloObj(a) ? `"${tituloObj(a).slice(0, 80)}"` : 'sem texto', tituloObj(b) ? `"${tituloObj(b).slice(0, 80)}"` : 'sem texto');
    if (b.tipo === 'grafico') {
      if (tipoGraf(a.g) !== tipoGraf(b.g)) poe('tipo ' + tipoGraf(a.g), 'tipo ' + tipoGraf(b.g));
      const fa = fontesGraf(a.g, cA, idA), fb = fontesGraf(b.g, cB, idB), fam = fa.map((x) => x.t + (x.a === idA ? levaFaixa(x.fx, leva) : x.fx)).join('; '), fbt = fb.map((x) => x.t + x.fx).join('; ');
      if (fam !== fbt) poe('dados ' + (fa.map((x) => x.t + x.fx).join('; ') || 'nenhum'), 'dados ' + (fbt || 'nenhum'));
      if (aparencia(a.g) !== aparencia(b.g) && tipoGraf(a.g) === tipoGraf(b.g) && fa.length === fb.length) poe('aparência de antes', 'cores, eixos ou legenda mudaram');
    } else if (b.tipo === 'imagem') { if (a.src !== b.src) poe('a figura de antes', 'outra figura'); } else if (b.tipo === 'botao') { if (a.alvo !== b.alvo || a.ref !== b.ref) poe('leva a outro lugar', 'mudou para onde o botão leva'); if (a.cor !== b.cor) poe('cor de antes', 'outra cor'); } else if (b.tipo === 'forma') { const s = (o) => JSON.stringify((o.partes || []).map((p) => [p.g, p.preench, p.linha])); if (s(a) !== s(b)) poe('desenho de antes', 'outra forma ou outra cor'); }
    if (lug(a) && lug(a) !== b.l + ':' + b.c) poe('em ' + chave(a.l, a.c), 'em ' + k);
    if (Math.abs(a.w - b.w) > 2 || Math.abs(a.h - b.h) > 2) poe(`${Math.round(a.w)} por ${Math.round(a.h)}`, `${Math.round(b.w)} por ${Math.round(b.h)}`);
    if (de.length) it.push({ tipo: 'obj', k, kA: chave(a.l, a.c), nome: nomeObj(b), de, pa });
  }
  for (const a of A) if (!usados.has(a)) it.push({ tipo: 'obj', kA: chave(a.l, a.c), nome: nomeObj(a), falta: 'depois', de: [{ t: nomeObj(a) }], pa: [] });
  return it;
}
/** os pedaços com outra letra, em palavras */
function falaRico(rt) {
  const l = (rt || []).filter((r) => r.p && r.t.trim()).map((r) => { const f = [r.b && 'negrito', r.i && 'itálico', r.u && 'sublinhado', r.st && 'riscado', r.va && (r.va === 'super' ? 'sobrescrito' : 'subscrito'), r.cor && 'letra ' + nomeDaCorF(r.cor), r.tam && r.tam !== 11 && `tamanho ${String(r.tam).replace('.', ',')}`].filter(Boolean); return f.length ? `"${r.t.trim().slice(0, 40)}" ${f.join(', ')}` : null; }).filter(Boolean);
  return l.length ? l.slice(0, 6).join('; ') + (l.length > 6 ? '; e mais ' + (l.length - 6) : '') : 'texto todo com a letra da célula';
}
export function levaFaixa(fx, leva) {
  return String(fx).split(':').map((k) => { const p = lerChave(k.replace(/\$/g, '')); if (!p) return k; const q = leva(p.l, p.c); return q ? chave(q[0], q[1]) : k; }).join(':');
}

/** mL e mC: mapas Antes → Depois das linhas e colunas usadas; fimL e fimC: a última usada no Depois */
export function compararVista(cA, idA, cB, idB, mL, mC, novasL = new Set(), novasC = new Set()) {
  const A = cA.abas[idA], B = cB.abas[idB], it = [];
  /* a linha vazia anda com a de cima; a que saiu não tem par */
  const completa = (m, saiu) => { const l = [...m.keys()].sort((a, b) => a - b), memo = new Map(); return (x) => { if (m.has(x)) return m.get(x); if (saiu.has(x)) return undefined; if (memo.has(x)) return memo.get(x); let lo = 0, hi = l.length; while (lo < hi) { const mm = (lo + hi) >> 1; if (l[mm] < x) lo = mm + 1; else hi = mm; } const r = lo ? m.get(l[lo - 1]) + (x - l[lo - 1]) : x; const v = lo < l.length && r >= m.get(l[lo]) ? undefined : r; memo.set(x, v); return v; }; };
  const inv = (m) => new Map([...m].map(([a, b]) => [b, a])), saiuL = new Set(), saiuC = new Set();
  for (const k in A.cel || {}) { const x = A.cel[k]; if ((x.v === undefined || x.v === null || x.v === '') && x.f === undefined) continue; const p = lerChave(k); if (!p) continue; if (!mL.has(p.l)) saiuL.add(p.l); if (!mC.has(p.c)) saiuC.add(p.c); }
  const ia = completa(mL, saiuL), ca = completa(mC, saiuC), vl = completa(inv(mL), novasL), vc = completa(inv(mC), novasC);
  const leva = (l, c) => { const a = ia(l), b = ca(c); return a === undefined || b === undefined ? null : [a, b]; }, volta = (l, c) => { const a = vl(l), b = vc(c); return a === undefined || b === undefined ? null : [a, b]; };
  /* formato */
  const grupos = new Map(), memo = new Map(), vistos = new Set();
  const ve = (l, c, lA, cc) => {
    const xA = (A.cel || {})[chave(lA, cc)], xB = (B.cel || {})[chave(l, c)], a = estiloDe(cA, celOuHerdada(A, lA, cc, xA)), b = estiloDe(cB, celOuHerdada(B, l, c, xB));
    if (((xA && xA.rt) || (xB && xB.rt)) && xA && xB && xA.v === xB.v) { const q = falaRico(rtDe(xA)), w = falaRico(rtDe(xB)); if (q !== w) grupos.set('rt' + l + ':' + c, { d: { de: [{ t: q }], pa: [{ t: w }] }, ps: [[l, c]], a: [lA, cc] }); } /* v0.6.310: parte do texto com outra letra */
    if (a === b) return; let m = memo.get(a); if (!m) memo.set(a, (m = new Map())); let d = m.get(b); if (d === undefined) { d = mudancaDoFormato(a, cA, b, cB); m.set(b, d); } if (!d) return;
    const s = JSON.stringify(d); if (!grupos.has(s)) grupos.set(s, { d, ps: [], a: [lA, cc] }); grupos.get(s).ps.push([l, c]);
  };
  for (const k in B.cel || {}) { const p = lerChave(k); if (!p) continue; vistos.add(k); const q = volta(p.l, p.c); if (q) ve(p.l, p.c, q[0], q[1]); }
  for (const k in A.cel || {}) { const p = lerChave(k); if (!p) continue; const q = leva(p.l, p.c); if (q && !vistos.has(chave(q[0], q[1]))) ve(q[0], q[1], p.l, p.c); }
  for (const { d, ps } of grupos.values()) { const fs = juntarFaixas(ps), t = fs.map(txtFaixa), f = fs[0], q = volta(f.l1, f.c1); it.push({ tipo: 'fmt', k: chave(f.l1, f.c1), kA: q ? chave(q[0], q[1]) : undefined, l: f.l1, c: f.c1, onde: listaCurta(t), ondeTudo: listaCurta(t, 40), n: ps.length, de: d.de, pa: d.pa }); }
  it.sort((x, y) => x.l - y.l || x.c - y.c);
  /* mescladas */
  const ma = new Map(mescladas(A).map((f) => { const p = leva(f.l1, f.c1), q = leva(f.l2, f.c2), t = txtFaixa(f); return [p && q ? txtFaixa({ l1: p[0], c1: p[1], l2: q[0], c2: q[1] }) : '-' + t, t]; })), mb = new Set(mescladas(B).map(txtFaixa));
  for (const t of mb) if (!ma.has(t)) { const p = lerChave(t.split(':')[0]), q = volta(p.l, p.c), v = [...ma.keys()].find((x) => x.split(':')[0] === t.split(':')[0] && !mb.has(x)); if (v) { it.push({ tipo: 'mesc', k: t.split(':')[0], kA: ma.get(v).split(':')[0], onde: t, de: [{ t: v }], pa: [{ t }] }); ma.delete(v); continue; } if (q) it.push({ tipo: 'mesc', k: t.split(':')[0], kA: chave(q[0], q[1]), onde: t, de: [{ t: 'separadas' }], pa: [{ t: 'mescladas' }] }); }
  for (const [t, a] of ma) if (!mb.has(t) && t[0] !== '-') it.push({ tipo: 'mesc', k: t.split(':')[0], kA: a.split(':')[0], onde: t, de: [{ t: 'mescladas' }], pa: [{ t: 'separadas' }] });
  /* escondidas (até 20 mil de cada lado) */
  const esc = (oa, ob, vai, vem, nome, eixo) => {
    const a = Object.keys(oa || {}), b = Object.keys(ob || {}); if (a.length > 20000 || b.length > 20000) return;
    const pega = (l) => juntarFaixas(l.map((x) => (eixo === 'l' ? [x, 0] : [0, x]))), rot = (f) => (eixo === 'l' ? `Linha${f.l1 === f.l2 ? ' ' + (f.l1 + 1) : `s ${f.l1 + 1} a ${f.l2 + 1}`}` : `Coluna${f.c1 === f.c2 ? ' ' + letraCol(f.c1) : `s ${letraCol(f.c1)} a ${letraCol(f.c2)}`}`);
    const B2 = new Set(b.map(Number)), A2 = new Set(a.map((x) => vai(+x)).filter((x) => x !== undefined));
    const poe = (l, de, pa) => { for (const f of pega(l)) { const q = eixo === 'l' ? vem(f.l1) : vem(f.c1); it.push({ tipo: 'ocu', k: chave(f.l1, f.c1), kA: q === undefined ? undefined : eixo === 'l' ? chave(q, 0) : chave(0, q), onde: rot(f), de: [{ t: de }], pa: [{ t: pa }] }); } };
    poe([...B2].filter((x) => !A2.has(x) && vem(x) !== undefined), 'à mostra', 'escondida' + nome); poe([...A2].filter((x) => !B2.has(x)), 'escondida' + nome, 'à mostra');
  };
  esc(A.ocL, B.ocL, ia, vl, '', 'l'); esc(A.ocC, B.ocC, ca, vc, '', 'c');
  /* regras de cor (formatação condicional) */
  const reg = (aba, lv) => (aba.cf || []).map((r) => { const fx = faixasDe(r.fx).map((f) => { if (!lv) return f; const p = lv(f.l1, f.c1), q = lv(f.l2, f.c2); return p && q ? { l1: p[0], c1: p[1], l2: q[0], c2: q[1] } : f; }).map(txtFaixa).join(', '), t = descreverRegra(r); return { s: t + '|' + JSON.stringify([r.e, r.es, r.b, r.ic]), t, fx }; }), ra = reg(A, leva), rb = reg(B), us = new Set();
  const naoAchou = []; for (const r of rb) { const i = ra.findIndex((x, j) => !us.has(j) && x.s === r.s && x.fx === r.fx); if (i >= 0) us.add(i); else naoAchou.push(r); }
  for (const r of naoAchou) { let i = ra.findIndex((x, j) => !us.has(j) && x.s === r.s); if (i < 0) i = ra.findIndex((x, j) => !us.has(j) && x.fx === r.fx); if (i < 0) i = ra.findIndex((x, j) => !us.has(j) && x.t.split(' ')[0] === r.t.split(' ')[0]); const a = ra[i]; if (a) us.add(i); const k = (r.fx.split(/[:,]/)[0] || 'A1').trim(), mesmo = a && a.fx === r.fx && a.t === r.t; it.push({ tipo: 'cf', k, kA: k, onde: r.fx, ...(a ? {} : { falta: 'antes' }), de: a ? [{ t: a.t + (a.fx !== r.fx ? ` (em ${a.fx})` : '') }] : [], pa: [{ t: r.t + (mesmo ? ', com outra aparência' : '') }] }); }
  ra.forEach((a, i) => { if (!us.has(i)) it.push({ tipo: 'cf', kA: a.fx.split(/[:,]/)[0].trim(), onde: a.fx, falta: 'depois', de: [{ t: a.t }], pa: [] }); });
  /* comentários */
  const ta = A.com || {}, tb = B.com || {}, feito = new Set(), fala = (x) => (x.a ? x.a + ': ' : '') + textoDoComentario(x) + (x.res || x.ok ? ' (resolvido)' : ''), cs = [];
  const texto = (x) => textoDoComentario(x).replace(/ respondeu:/g, ':').replace(/\s*\n\s*/g, '\n').trim(), autor = (x) => (/^(V[ée]rtice Docs|EFCdocs|Autor|Author)?$/i.test(x.a || '') ? '' : x.a), igualCom = (a, b) => texto(a) === texto(b) && (!autor(a) || !autor(b) || autor(a) === autor(b)) && !(a.res || a.ok) === !(b.res || b.ok); /* sem autor, o arquivo salvo leva o nome do programa */
  for (const k of Object.keys(tb)) { const p = lerChave(k); if (!p) continue; const q = volta(p.l, p.c), kA = q ? chave(q[0], q[1]) : undefined, a = kA && ta[kA]; if (a) feito.add(kA); if (a && igualCom(a, tb[k])) continue; cs.push({ tipo: 'com', k, kA, l: p.l, c: p.c, onde: k, ...(a ? {} : { falta: 'antes' }), de: a ? [{ t: fala(a) }] : [], pa: [{ t: fala(tb[k]) }] }); }
  for (const kA of Object.keys(ta)) { if (feito.has(kA)) continue; const p = lerChave(kA), q = p && leva(p.l, p.c); cs.push({ tipo: 'com', kA, k: q ? chave(q[0], q[1]) : undefined, l: q ? q[0] : p ? p.l : 0, c: q ? q[1] : 0, onde: q ? chave(q[0], q[1]) : kA, falta: 'depois', de: [{ t: fala(ta[kA]) }], pa: [] }); }
  it.push(...cs.sort((x, y) => x.l - y.l || x.c - y.c), ...objetos(cA, idA, cB, idB, leva));
  return it;
}
