/* Vértice Docs · Planilha (v0.6.283): comparar duas planilhas. Parte sem tela.
   Antes de comparar célula com célula, alinha as linhas e as colunas das duas (uma linha inserida no meio não faz todas as de baixo
   parecerem mudadas). Saída por aba: { aba, abaId, itens: [{ tipo, ... }] }; tipo:
   'cel' (l, c do Depois; k, kA; at, dt = como aparece; conta = só a fórmula mudou), 'lin+' 'lin-' 'col+' 'col-' (pos, texto).
   v0.6.306: formato, mescladas, escondidas, regras de cor, comentários e objetos vêm de compararVista.js, com { onde, de, pa }. */
import { Motor } from './motor.js';
import { textoCelula } from './grade.js';
import { chave, lerChave, letraCol } from './ref.js';
import { compararVista } from './compararVista.js';

const vazio = (v) => v === undefined || v === null || v === '';
const igual = (a, b) => (vazio(a) && vazio(b)) || a === b || (typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b))) || (typeof a === 'object' && typeof b === 'object' && !!a && !!b && a.e === b.e);
/* v0.6.306: texto muito comprido entra na assinatura da linha pelo começo e por um resumo (12 mil células com textos de 100 mil letras enchiam a memória) */
const longos = new Map(), longo = (v) => { let h = longos.get(v); if (h === undefined) { let x = 5381; for (let i = 0; i < v.length; i++) x = ((x * 33) ^ v.charCodeAt(i)) | 0; h = '\u0002' + v.length + ':' + x; if (longos.size > 2000) longos.clear(); longos.set(v, h); } return h; };
const sinal = (v) => (vazio(v) ? '' : typeof v === 'number' ? 'n' + Number(v.toPrecision(12)) : typeof v === 'object' ? 'e' + v.e : typeof v === 'boolean' ? 'b' + v : v.length > 300 ? 't' + v.slice(0, 200) + longo(v) : 't' + v);

/** a aba em memória: linhas usadas, com os valores já calculados */
function lerAba(c, motor, id) {
  const lin = new Map(); let maxC = -1, maxL = -1;
  const cel = c.abas[id].cel || {};
  for (const k in cel) { const x = cel[k]; if (x.f === undefined && vazio(x.v)) continue; const p = lerChave(k); if (!p) continue; const v = x.f !== undefined ? motor.valor(id, p.l, p.c) : x.v; if (vazio(v) && x.f === undefined) continue; if (!lin.has(p.l)) lin.set(p.l, new Map()); lin.get(p.l).set(p.c, { v, f: x.f }); if (p.c > maxC) maxC = p.c; if (p.l > maxL) maxL = p.l; }
  return { lin, maxC, maxL };
}

/** alinha duas listas de assinaturas: devolve [[i, j]...] em ordem; -1 = só de um lado. parecido(i, j) de 0 a 1 junta os que sobraram */
export function alinhar(A, B, parecido) {
  const pares = [], n = A.length, m = B.length;
  const juntar = (a0, a1, b0, b1) => {
    while (a0 < a1 && b0 < b1 && A[a0] === B[b0]) pares.push([a0++, b0++]);
    const fim = []; while (a0 < a1 && b0 < b1 && A[a1 - 1] === B[b1 - 1]) fim.push([--a1, --b1]);
    if (a0 < a1 && b0 < b1) meio(a0, a1, b0, b1); else { for (let i = a0; i < a1; i++) pares.push([i, -1]); for (let j = b0; j < b1; j++) pares.push([-1, j]); }
    for (let i = fim.length - 1; i >= 0; i--) pares.push(fim[i]);
  };
  const meio = (a0, a1, b0, b1) => {
    /* âncoras: o que aparece uma vez só em cada lado, na maior sequência em ordem */
    const conta = new Map(); for (let i = a0; i < a1; i++) { if (!A[i]) continue; const x = conta.get(A[i]); conta.set(A[i], x ? { a: -1, b: -1 } : { a: i, b: -2 }); } for (let j = b0; j < b1; j++) { const x = conta.get(B[j]); if (x && x.a >= 0) x.b = x.b === -2 ? j : -1; }
    const un = [...conta.values()].filter((x) => x.a >= 0 && x.b >= 0).sort((x, y) => x.a - y.a), ponta = [], ant = [];
    un.forEach((x, i) => { let lo = 0, hi = ponta.length; while (lo < hi) { const mm = (lo + hi) >> 1; if (un[ponta[mm]].b < x.b) lo = mm + 1; else hi = mm; } ant[i] = lo ? ponta[lo - 1] : -1; ponta[lo] = i; });
    const seq = []; for (let i = ponta.length ? ponta[ponta.length - 1] : -1; i >= 0; i = ant[i]) seq.unshift(un[i]);
    if (seq.length) { let pa = a0, pb = b0; for (const s of seq) { if (s.a < pa || s.b < pb) continue; juntar(pa, s.a, pb, s.b); pares.push([s.a, s.b]); pa = s.a + 1; pb = s.b + 1; } juntar(pa, a1, pb, b1); return; }
    const na = a1 - a0, nb = b1 - b0;
    if (na * nb > 250000) { for (let i = 0; i < Math.max(na, nb); i++) pares.push([i < na ? a0 + i : -1, i < nb ? b0 + i : -1]); return; }
    /* o que sobrou: a combinação com mais semelhança */
    const T = Array.from({ length: na + 1 }, () => new Float32Array(nb + 1));
    for (let i = na - 1; i >= 0; i--) for (let j = nb - 1; j >= 0; j--) { const s = A[a0 + i] === B[b0 + j] ? 1 : parecido(a0 + i, b0 + j); T[i][j] = Math.max(T[i + 1][j], T[i][j + 1], s > 0.34 ? s + T[i + 1][j + 1] : 0); }
    let i = 0, j = 0; while (i < na || j < nb) { if (i < na && j < nb) { const s = A[a0 + i] === B[b0 + j] ? 1 : parecido(a0 + i, b0 + j); if (s > 0.34 && Math.abs(T[i][j] - s - T[i + 1][j + 1]) < 1e-4) { pares.push([a0 + i++, b0 + j++]); continue; } } if (i < na && (j >= nb || T[i + 1][j] >= T[i][j + 1])) pares.push([a0 + i++, -1]); else pares.push([-1, b0 + j++]); }
  };
  juntar(0, n, 0, m);
  return pares;
}

/** a fórmula do Antes escrita com os endereços do Depois (linhas e colunas que andaram) */
export function contaNoDepois(f, mapaL, mapaC) {
  return String(f).replace(/("(?:[^"]|"")*")|('[^']+'!|[A-Za-z_\u00c0-\u024f][\w.\u00c0-\u024f]*!)?(\$?)([A-Z]{1,3})(\$?)(\d{1,7})(?![\w(])/g, (t, aspas, aba, s1, col, s2, lin) => {
    if (aspas || aba) return t;
    let c = 0; for (const ch of col) c = c * 26 + ch.charCodeAt(0) - 64; const c2 = mapaC.get(c - 1), l2 = mapaL.get(+lin - 1);
    return `${s1}${letraCol(c2 === undefined ? c - 1 : c2)}${s2}${(l2 === undefined ? +lin - 1 : l2) + 1}`;
  });
}

function compararAba(cA, mA, idA, cB, mB, idB) {
  const A = lerAba(cA, mA, idA), B = lerAba(cB, mB, idB), itens = [];
  /* colunas: o que cada uma tem (até 400 valores diferentes) */
  const col = (X, n) => Array.from({ length: n }, (_, c) => { const s = new Set(); let cab = ''; for (const [l, m] of X.lin) { const x = m.get(c); if (!x || vazio(x.v)) continue; if (!cab || l < cab[0]) cab = [l, sinal(x.v)]; if (s.size < 400) s.add(sinal(x.v)); } return { s, cab: cab ? cab[1] : '' }; });
  const nA = Math.min(A.maxC + 1, 400), nB = Math.min(B.maxC + 1, 400), kA = col(A, nA), kB = col(B, nB);
  const par = (i, j) => { const a = kA[i], b = kB[j]; if (!a.s.size && !b.s.size) return 0.5; let q = 0; for (const x of a.s) if (b.s.has(x)) q++; return Math.min(1, q / Math.max(1, Math.max(a.s.size, b.s.size)) * 0.75 + (a.cab && a.cab === b.cab ? 0.5 : 0)); };
  let pc = alinhar(kA.map((x, i) => (x.s.size ? x.cab + '|' + [...x.s].join('\u0001') : 'v' + i)), kB.map((x, i) => (x.s.size ? x.cab + '|' + [...x.s].join('\u0001') : 'v' + i)), par);
  for (let i = pc.length - 1; i > 0; i--) { const [a, b] = [pc[i - 1], pc[i]]; if (nA === nB && a[1] < 0 && b[0] < 0) pc.splice(i - 1, 2, [a[0], b[1]]); } /* trocou tudo numa coluna: é a mesma coluna */
  const mapaC = new Map(pc.filter(([a, b]) => a >= 0 && b >= 0));
  for (let c = 400; c <= Math.max(A.maxC, B.maxC); c++) { mapaC.set(c, c); pc.push([c, c]); }
  const doB = new Map([...mapaC].map(([a, b]) => [b, a]));
  /* linhas: os valores das colunas que existem nos dois */
  const lin = (X, mp) => { const l = [...X.lin.keys()].sort((a, b) => a - b), as = l.map((n) => { const m = X.lin.get(n), o = []; for (const [c, x] of m) { const d = mp(c); if (d !== undefined && !vazio(x.v)) o.push([d, sinal(x.v)]); } o.sort((p, q) => p[0] - q[0]); return o; }); return { l, as, s: as.map((o) => o.map((x) => x.join(':')).join('\u0001')) }; };
  const LA = lin(A, (c) => mapaC.get(c)), LB = lin(B, (c) => (doB.has(c) ? c : undefined));
  const pl = alinhar(LA.s, LB.s, (i, j) => { const a = LA.as[i], b = LB.as[j]; if (!a.length || !b.length) return 0; const m = new Map(b); let q = 0; for (const [c, s] of a) if (m.get(c) === s) q++; const mesma = LA.l[i] === LB.l[j] ? 0.35 : 0, chaveIgual = a[0][0] === b[0][0] && a[0][1] === b[0][1] ? 0.3 : 0; return Math.min(1, q / Math.max(a.length, b.length) + mesma + chaveIgual); });
  const mapaL = new Map(), textoL = (X, c, mo, id, l) => [...X.lin.get(l).keys()].sort((a, b) => a - b).slice(0, 6).map((k) => textoCelula(mo, c, id, l, k).t).filter((t) => t !== '').join(' · ').slice(0, 160);
  for (const [i, j] of pl) if (i >= 0 && j >= 0) mapaL.set(LA.l[i], LB.l[j]);
  /* a linha vazia entre duas que andaram anda junto (para a conta apontada para ela) */
  for (const [a, b] of pc) { if (a >= 0 && b < 0 && kA[a] && kA[a].s.size) itens.push({ tipo: 'col-', pos: a, texto: kA[a].cab.slice(1, 160) }); if (a < 0 && b >= 0 && kB[b].s.size) itens.push({ tipo: 'col+', pos: b, texto: kB[b].cab.slice(1, 160) }); }
  for (const [i, j] of pl) {
    if (j < 0) { if (LA.as[i].length) itens.push({ tipo: 'lin-', pos: LA.l[i], texto: textoL(A, cA, mA, idA, LA.l[i]) }); continue; }
    if (i < 0) { if (LB.as[j].length) itens.push({ tipo: 'lin+', pos: LB.l[j], texto: textoL(B, cB, mB, idB, LB.l[j]) }); continue; }
    const la = LA.l[i], lb = LB.l[j], ma = A.lin.get(la), mb = B.lin.get(lb), cols = new Set([...ma.keys()].map((c) => mapaC.get(c)).filter((c) => c !== undefined)); for (const c of mb.keys()) if (doB.has(c)) cols.add(c);
    for (const c of [...cols].sort((p, q) => p - q)) {
      const ca = doB.get(c), a = ma.get(ca) || {}, b = mb.get(c) || {}, mesmo = igual(a.v, b.v);
      const conta = (a.f === undefined) !== (b.f === undefined) || (a.f !== undefined && a.f !== b.f && contaNoDepois(a.f, mapaL, mapaC) !== b.f);
      if (mesmo && !conta) continue;
      itens.push({ tipo: 'cel', l: lb, c, k: chave(lb, c), kA: chave(la, ca), at: textoCelula(mA, cA, idA, la, ca).t, dt: textoCelula(mB, cB, idB, lb, c).t, ...(conta ? { fa: a.f, fb: b.f } : {}), ...(mesmo ? { conta: true } : {}) }); if (!mesmo) { const u = itens[itens.length - 1]; if (u.at === u.dt) { const q = (v) => (typeof v === 'number' ? ' (número)' : typeof v === 'string' ? ' (texto)' : ''); if (q(a.v) !== q(b.v)) { u.at += q(a.v); u.dt += q(b.v); } else if (typeof a.v === 'number') { u.at = String(a.v).replace('.', ','); u.dt = String(b.v).replace('.', ','); } } } /* v0.6.306: 2024 número e 2024 texto, ou 0,5 e 0,48 sem casas, apareciam iguais dos dois lados */
    }
  }
  const nl = new Set(), nc = new Set(); for (const [i, j] of pl) if (i < 0) nl.add(LB.l[j]); for (const [a, b] of pc) if (a < 0 && b >= 0 && kB[b] && kB[b].s.size) nc.add(b);
  return itens.concat(compararVista(cA, idA, cB, idB, mapaL, mapaC, nl, nc));
}

const MAX = 400000;
const respira = () => new Promise((r) => setTimeout(r, 0));
/** compara Antes com Depois. { abas: [{ aba, abaId, itens }], novas: [nome], tiradas: [nome], total } */
export async function compararPlanilhas(antes, depois, aoAndar = () => {}) {
  const n = [antes, depois].reduce((s, c) => s + c.ordem.reduce((a, id) => a + Object.keys(c.abas[id].cel || {}).length, 0), 0);
  if (n > MAX) throw new Error(`as duas juntas têm ${n.toLocaleString('pt-BR')} células; a comparação vai até ${MAX.toLocaleString('pt-BR')}.`);
  const mA = new Motor(antes); await respira(); const mB = new Motor(depois), nome = (x) => String(x || '').trim().toLowerCase(), out = [], usadas = new Set(), novas = [];
  const tab = (c) => c.ordem.filter((id) => c.abas[id] && !c.abas[id].painel);
  const lA = tab(antes), lB = tab(depois), semPar = [];
  const acha = new Map(); for (const id of lB) { const a = lA.find((x) => !usadas.has(x) && nome(antes.abas[x].nome) === nome(depois.abas[id].nome)); if (a) { usadas.add(a); acha.set(id, a); } else semPar.push(id); }
  if (semPar.length === 1 && lA.length - usadas.size === 1 && lA.length === lB.length) { const a = lA.find((x) => !usadas.has(x)), id = semPar[0], X = lerAba(antes, mA, a), Y = lerAba(depois, mB, id), v = new Set(); let q = 0, t = 0; for (const m of X.lin.values()) for (const x of m.values()) v.add(sinal(x.v)); for (const m of Y.lin.values()) for (const x of m.values()) { t++; if (v.has(sinal(x.v))) q++; } if (t && q / t > 0.4) { usadas.add(a); acha.set(id, a); } } /* só o nome da aba mudou (o conteúdo é parecido) */
  for (const [i, id] of lB.entries()) {
    const a = acha.get(id); if (!a) { novas.push(depois.abas[id].nome); continue; }
    aoAndar(i + 1, lB.length); await respira();
    const itens = compararAba(antes, mA, a, depois, mB, id), an = antes.abas[a].nome, dn = depois.abas[id].nome;
    if (itens.length || an !== dn) out.push({ aba: dn, abaId: id, ...(an !== dn ? { nomeAntes: an } : {}), itens });
  }
  const tiradas = lA.filter((x) => !usadas.has(x)).map((x) => antes.abas[x].nome);
  return { abas: out, novas, tiradas, total: out.reduce((s, x) => s + x.itens.length + (x.nomeAntes ? 1 : 0), 0) + novas.length + tiradas.length };
}

/** os assuntos do filtro da lista */
export const ASSUNTOS = [['conteudo', 'Conteúdo'], ['formato', 'Formatação'], ['comentario', 'Comentários'], ['objeto', 'Gráficos e imagens']];
export const assuntoDe = (x) => (x.tipo === 'com' ? 'comentario' : x.tipo === 'obj' ? 'objeto' : ['fmt', 'mesc', 'ocu', 'cf'].includes(x.tipo) ? 'formato' : 'conteudo');
const vaiVem = (x, nome, g = 'o') => (x.falta === 'antes' ? `${nome} nov${g}` : x.falta === 'depois' ? `${nome} que saiu` : nome);
const NOVOS = { fmt: () => 'Formato', mesc: () => 'Células mescladas', ocu: () => 'Escondida ou à mostra', cf: (x) => vaiVem(x, 'Regra de cor', 'a'), com: (x) => vaiVem(x, 'Comentário'), obj: (x) => { const t = x.nome.split(' ')[0]; return vaiVem(x, t, /a$/.test(t) || t === 'Imagem' ? 'a' : 'o'); } };
export const oQueMudou = (x) => (NOVOS[x.tipo] ? NOVOS[x.tipo](x) : ({ 'lin+': 'Linha nova', 'lin-': 'Linha que saiu', 'col+': 'Coluna nova', 'col-': 'Coluna que saiu' }[x.tipo] || (x.conta ? 'Fórmula' : 'Valor')));
export const lugarDoItem = (x) => (NOVOS[x.tipo] ? x.onde || x.k || x.kA : x.tipo === 'cel' ? x.k : x.tipo[0] === 'l' ? 'Linha ' + (x.pos + 1) : 'Coluna ' + letraCol(x.pos));
/** as linhas do relatório: Aba, Lugar, O que mudou, Antes, Depois */
export function linhasDoRelatorio(r) {
  const l = [];
  for (const n of r.novas) l.push([n, 'Aba', 'Aba nova', '', n]); for (const n of r.tiradas) l.push([n, 'Aba', 'Aba que saiu', n, '']);
  for (const a of r.abas) {
    if (a.nomeAntes) l.push([a.aba, 'Aba', 'Nome da aba', a.nomeAntes, a.aba]);
    for (const x of a.itens) { if (NOVOS[x.tipo]) { const fala = (q) => q.map((y) => y.t).join('; '); l.push([a.aba, x.ondeTudo || lugarDoItem(x), oQueMudou(x) + (x.tipo === 'obj' && !x.falta && /"/.test(x.nome) ? ' ' + x.nome.slice(x.nome.indexOf('"')) : ''), fala(x.de), fala(x.pa)]); continue; } const cel = x.tipo === 'cel'; l.push([a.aba, lugarDoItem(x), oQueMudou(x), cel ? (x.conta ? (x.fa !== undefined ? '=' + x.fa : x.at) : x.at) : x.tipo[3] === '-' ? x.texto : '', cel ? (x.conta ? (x.fb !== undefined ? '=' + x.fb : x.dt) : x.dt) : x.tipo[3] === '+' ? x.texto : '']); }
  }
  return l;
}
