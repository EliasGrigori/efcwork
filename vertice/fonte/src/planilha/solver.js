/* Vértice Docs · Planilha (v0.6.335): Dados › Solver, como no Excel: acha os valores das células variáveis que dão o maior, o menor ou um valor certo
   na célula de objetivo, respeitando as restrições. Aqui: ler o pedido, montar o problema num motor à parte (a planilha na tela não muda enquanto
   procura), os relatórios e o que vai no arquivo. As contas estão em solverContas.js; a janela, em solverUi.jsx.
   aba.solver = { obj: 'E8', t: 'max' | 'min' | 'val', v?, vars: 'B2:B4;D1', rest: [{ e: 'E2:E4', op: '<=' | '>=' | '=' | 'int' | 'bin' | 'dif', d: 'F2:F4' | '10' }], neg: 1 | 0, met: 'grg' | 'lp' | 'evo' } */
import { Motor } from './motor.js';
import { abrirSimulacao } from './simular.js';
import { chave } from './ref.js';
import { K, lerFaixas, MAX_REST, num } from './xlsx/solverXlsx.js';
import { lerCelula, novaAba, rotuloDaCel } from './hipoteses.js';
import { estiloDe, indiceEstilo } from './modelo.js';
import { falta, resolverEvo, resolverGRG, resolverLP, TOL } from './solverContas.js';

export const METODOS = [['grg', 'GRG Não Linear', 'Para contas comuns, com multiplicação entre variáveis, raiz ou potência. É o que serve na maioria dos casos.'], ['lp', 'LP Simplex', 'Para contas só de somas e multiplicação por número fixo. Dá a melhor resposta que existe.'], ['evo', 'Evolucionário', 'Para contas com SE, PROCV ou arredondamento, e para "todos diferentes". Precisa de limites e demora mais.']];
export const OPERADORES = [['<=', 'menor ou igual a'], ['=', 'igual a'], ['>=', 'maior ou igual a'], ['int', 'número inteiro'], ['bin', 'só 0 ou 1'], ['dif', 'todos diferentes']];
export const MAX_VARS = 200;
/** Confere o pedido e monta a lista de alvos. → { erro } ou { vars, alvos, linhas: [{ r, op, e, d | num, ie, id }] } */
export function lerModelo(c, abaId, m) {
  const aba = c.abas[abaId], tem = (q) => { const x = aba.cel[chave(q.l, q.c)]; return !!x && x.f != null; }; const o = lerCelula(c, abaId, String(m.obj || '').replace(/\$/g, '')); if (!String(m.obj || '').trim()) return { erro: 'Diga a célula de objetivo (a que tem a conta do resultado).', campo: 'obj' }; if (o.erro || o.abaId !== abaId) return { erro: 'A célula de objetivo precisa ser uma célula só, desta aba.', campo: 'obj' }; if (!tem(o)) return { erro: 'A célula de objetivo precisa ter uma fórmula.', campo: 'obj' };
  let alvo = null; if (m.t === 'val') { alvo = num(m.v); if (alvo == null) return { erro: 'Diga o número que o objetivo deve ter.', campo: 'v' }; }
  if (!String(m.vars || '').trim()) return { erro: 'Diga as células variáveis (as que o Solver pode mudar).', campo: 'vars' }; const V = lerFaixas(m.vars); if (V.erro) return { erro: V.erro, campo: 'vars' }; if (V.cels.length > MAX_VARS) return { erro: `Cabem até ${MAX_VARS} células variáveis, como no Excel.`, campo: 'vars' }; const comF = V.cels.find(tem); if (comF) return { erro: `A célula variável ${chave(comF.l, comF.c)} tem fórmula: escolha células com números.`, campo: 'vars' };
  const iv = new Map(V.cels.map((q, i) => [K(q.l, q.c), i])), alvos = [{ abaId, l: o.l, c: o.c }], por = (q) => { alvos.push({ abaId, l: q.l, c: q.c }); return alvos.length - 1; }, linhas = [];
  for (let r = 0; r < (m.rest || []).length; r++) {
    const R = m.rest[r], erro = (t) => ({ erro: `Restrição ${r + 1}: ${t}`, rest: r }), E = lerFaixas(R.e); if (!String(R.e || '').trim()) return erro('diga a célula.'); if (E.erro) return erro(E.erro);
    if (['int', 'bin', 'dif'].includes(R.op)) { if (E.cels.some((q) => !iv.has(K(q.l, q.c)))) return erro('"inteiro", "0 ou 1" e "todos diferentes" só valem para células variáveis.'); linhas.push({ r, op: R.op, cels: E.cels.map((q) => iv.get(K(q.l, q.c))) }); continue; }
    const n = num(R.d); if (n != null) { for (const q of E.cels) linhas.push({ r, op: R.op, e: q, num: n, ie: por(q), v: iv.get(K(q.l, q.c)) }); continue; } if (!String(R.d || '').trim()) return erro('diga o número ou a célula do outro lado.');
    const D = lerFaixas(R.d); if (D.erro) return erro(D.erro); if (D.cels.length !== 1 && D.cels.length !== E.cels.length) return erro('os dois lados precisam ter a mesma quantidade de células.'); E.cels.forEach((q, i) => { const d = D.cels[D.cels.length === 1 ? 0 : i]; linhas.push({ r, op: R.op, e: q, d, ie: por(q), id: por(d), v: iv.get(K(q.l, q.c)) }); });
  }
  if (linhas.filter((q) => q.ie != null).length > MAX_REST) return { erro: `Cabem até ${MAX_REST} restrições.` }; return { obj: o, alvo, vars: V.cels, alvos, linhas };
}
const MOTIVOS = {
  otimo: 'O Solver encontrou uma solução. Todas as restrições e condições foram atendidas.', melhorAchado: 'O Solver não consegue mais melhorar: esta é a melhor solução que ele achou. Todas as restrições foram atendidas.', limite: 'O Solver parou no limite de tentativas. Esta é a melhor solução até aqui.', parado: 'O Solver foi interrompido. Esta é a melhor solução até aqui.',
  semSolucao: 'O Solver não encontrou uma solução viável: as restrições não podem ser atendidas todas juntas.', semLimite: 'O objetivo não para de melhorar: falta uma restrição que ponha limite nas variáveis.', naoLinear: 'A conta não é linear, e o método LP Simplex só serve para contas lineares. Use o GRG Não Linear.', semInteiro: 'O Solver não encontrou uma solução viável com números inteiros.', semLimites: 'O método Evolucionário precisa de um limite de baixo e um de cima para cada célula variável. Ponha essas restrições.', erroNaConta: 'Com os valores de agora a célula de objetivo ou uma restrição dá erro. Comece com outros números nas células variáveis.', difSoEvo: '"Todos diferentes" só funciona com o método Evolucionário.', naoChegou: 'O Solver não conseguiu chegar ao valor pedido. Este é o mais perto que ele achou.',
};
/** Procura a solução. Gerador: entrega { it, z } e devolve { ok, motivo, texto, x, antes, depois, linhas, sombra?, reduzido? }. parar() → true interrompe. */
export function* resolver(c, abaId, m, { parar = () => false } = {}) {
  const q = lerModelo(c, abaId, m); if (q.erro) return q; const motor = new Motor(c); yield { it: 0 }; const ents = q.vars.map((v) => ({ abaId, l: v.l, c: v.c })), s = abrirSimulacao(motor, ents), x0 = ents.map((e) => { const v = motor.valor(abaId, e.l, e.c); return typeof v === 'number' ? v : 0; }), sinal = m.t === 'max' ? -1 : 1, n = ents.length;
  try {
    const mexe = new Set(); for (const e of ents) for (const fk of motor.quemUsa(abaId, e.l, e.c)) mexe.add(fk); const muda = motor.espalhar(mexe), varia = (d) => muda.has(abaId + '|' + K(d.l, d.c)) || q.vars.some((v) => v.l === d.l && v.c === d.c);
    const r0 = s.calc(x0, q.alvos), lo = new Array(n).fill(-Infinity), hi = new Array(n).fill(Infinity), int = new Set(), grupos = [], uso = [], temLo = new Array(n).fill(false); let naConta = [];
    for (const L of q.linhas) {
      if (L.op === 'int') { L.cels.forEach((i) => int.add(i)); continue; } if (L.op === 'bin') { L.cels.forEach((i) => { int.add(i); lo[i] = Math.max(lo[i], 0); hi[i] = Math.min(hi[i], 1); temLo[i] = true; }); continue; } if (L.op === 'dif') { grupos.push(L.cels); L.cels.forEach((i) => { int.add(i); lo[i] = 1; hi[i] = L.cels.length; temLo[i] = true; }); continue; }
      const fixo = L.num != null ? L.num : !varia(L.d) && typeof r0[L.id] === 'number' ? r0[L.id] : null; if (L.v != null && fixo != null) { if (L.op !== '<=') { lo[L.v] = Math.max(lo[L.v], fixo); temLo[L.v] = true; } if (L.op !== '>=') hi[L.v] = Math.min(hi[L.v], fixo); } else naConta.push(L);
    }
    if (m.neg) for (let i = 0; i < n; i++) if (!temLo[i]) lo[i] = Math.max(lo[i], 0); if (grupos.length && m.met !== 'evo') return { ok: false, motivo: 'difSoEvo', texto: MOTIVOS.difSoEvo }; for (let i = 0; i < n; i++) if (lo[i] > hi[i]) return { ok: false, motivo: 'semSolucao', texto: MOTIVOS.semSolucao, antes: dados(x0, r0) };
    const igual = m.t === 'val' && m.met === 'lp'; let n1 = 0; const nu = (v) => (typeof v === 'number' ? v : typeof v === 'boolean' ? +v : NaN);
    const p = { n, x0: x0.slice(), lo, hi, int, grupos, f: (x) => { n1++; const r = s.calc(x, q.alvos), z = nu(r[0]), g = naConta.map((L) => [nu(r[L.ie]), L.num != null ? L.num : nu(r[L.id]), L.op]); if (igual) { g.push([z, q.alvo, '=']); return { z: 0, g }; } return { z: m.t === 'val' ? (z - q.alvo) ** 2 : sinal * z, g }; } };
    if (!Number.isFinite(nu(r0[0])) && m.met !== 'evo') return { ok: false, motivo: 'erroNaConta', texto: MOTIVOS.erroNaConta };
    const g = (m.met === 'lp' ? resolverLP : m.met === 'evo' ? resolverEvo : resolverGRG)(p, { varios: !!m.varios }); let k = g.next(), melhor = null; while (!k.done) { if (k.value) melhor = k.value; if (parar()) { g.return(); return { ok: false, motivo: 'parado', texto: 'O Solver foi interrompido antes de achar uma solução.', antes: dados(x0, r0) }; } yield k.value || { it: n1, z: melhor && melhor.z }; k = g.next(); }
    const R = k.value; if (!R.x) return { ok: false, motivo: R.motivo, texto: MOTIVOS[R.motivo] || MOTIVOS.semSolucao, antes: dados(x0, r0), contas: n1 };
    /* 3,9999999998 vira 4 quando a conta continua certa */
    let x = R.x.map((v, i) => (int.has(i) ? Math.round(v) : v)); const nota = (y) => { const r = p.f(y); return { z: r.z, v: falta(r.g) }; }, b = nota(x); for (let i = 0; i < n; i++) for (let d = 1; d <= 10; d++) { const v = Number(x[i].toPrecision(d)); if (v === x[i]) break; if (Math.abs(v - x[i]) > 1e-5 * Math.max(1, Math.abs(x[i])) || v < lo[i] || v > hi[i]) continue; const y = x.slice(); y[i] = v; const t = nota(y); if (t.v <= Math.max(b.v, 1e-9) && t.z <= b.z + 1e-9 * Math.max(1, Math.abs(b.z))) { x = y; break; } }
    const fim = s.calc(x, q.alvos), perto = m.t !== 'val' || Math.abs(nu(fim[0]) - q.alvo) <= 1e-5 * Math.max(1, Math.abs(q.alvo)), ok = R.ok && perto, mot = R.ok && !perto ? 'naoChegou' : R.motivo;
    return { ok, motivo: mot, texto: MOTIVOS[mot] || '', x, antes: dados(x0, r0), depois: dados(x, fim), contas: n1, vars: q.vars, linhas: q.linhas, int: [...int], naConta: naConta.map((L) => q.linhas.indexOf(L)), sombra: R.linear && R.sombra ? R.sombra.map((v) => v * sinal) : null, reduzido: R.linear && R.reduzido ? R.reduzido.map((v) => v * sinal) : null, coef: R.linear && m.t !== 'val' ? R.linear.c.map((v) => v * sinal) : null, obj: q.obj };
  } finally { s.fim(); }
  function dados(x, r) { return { x: x.slice(), obj: r[0], r: r.slice() }; }
}
export const gravarSolucao = (c, abaId, r) => Object.fromEntries(r.vars.map((v, i) => { const k = chave(v.l, v.c), x = c.abas[abaId].cel[k]; return [`conteudo.abas.${abaId}.cel.${k}`, { ...(x && x.s ? { s: x.s } : {}), v: r.x[i] }]; }));

/* ---------- relatórios ---------- */
const abs = (k) => k.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2');
/** Uma aba nova com o Relatório de Resposta (e o de Sensibilidade, na conta linear). */
export function relatorio({ c, abaId, aba, motor }, m, r, tipo, depoisDe = abaId) {
  const cel = {}; let estilos = c.estilos; const est = (o) => { const q = indiceEstilo(estilos, o); estilos = q.estilos; return q.s; }, tit = est({ b: true, tam: 14 }), cab = est({ b: true, fundo: '#DCE9F5', qb: true, av: 'm' }), sub = est({ b: true }), por = (l, k, v, s) => { if (v !== undefined && v !== null) cel[chave(l, k)] = { v, ...(s ? { s } : {}) }; }, nf = (q) => { const f = estiloDe(c, aba.cel[chave(q.l, q.c)] || {}).nf; return f ? est({ nf: f }) : 0; }, nome = (q) => { const k = chave(q.l, q.c), t = rotuloDaCel(c, motor, abaId, k); return t === k ? '' : t; }, N = (v) => (typeof v === 'number' ? v : v == null ? 0 : typeof v === 'boolean' ? v : '#ERRO');
  const met = (METODOS.find((q) => q[0] === m.met) || METODOS[0])[1]; let l = 0; por(l++, 0, tipo === 'sens' ? 'Relatório de Sensibilidade do Solver' : 'Relatório de Resposta do Solver', tit); por(l++, 0, `Planilha: ${aba.nome}`); por(l++, 0, `Resultado: ${r.texto}`); por(l++, 0, `Método: ${met}. Contas feitas: ${r.contas.toLocaleString('pt-BR')}.`); l++;
  const tabela = (t, cols, linhas) => { por(l++, 0, t, sub); cols.forEach((q, i) => por(l, i, q, cab)); l++; for (const q of linhas) { q.forEach((v, i) => (Array.isArray(v) ? por(l, i, v[0], v[1]) : por(l, i, v))); l++; } l++; };
  const noObj = [abs(chave(r.obj.l, r.obj.c)), nome(r.obj)], fo = nf(r.obj), usadas = r.linhas.filter((L) => L.ie != null), conta = (L) => { const v = N(r.depois.r[L.ie]), d = L.num != null ? L.num : N(r.depois.r[L.id]), f = typeof v === 'number' && typeof d === 'number' ? Math.abs(v - d) : 0, j = f <= TOL * Math.max(1, Math.abs(d)); return [abs(chave(L.e.l, L.e.c)), nome(L.e), [v, nf(L.e)], `${abs(chave(L.e.l, L.e.c))}${L.op}${L.num != null ? String(L.num).replace('.', ',') : abs(chave(L.d.l, L.d.c))}`, L.op === '=' || j ? 'No limite' : 'Com folga', [j ? 0 : f, nf(L.e)]]; };
  if (tipo !== 'sens') {
    tabela(`Célula de objetivo (${m.t === 'max' ? 'Máx.' : m.t === 'min' ? 'Mín.' : 'Valor de'})`, ['Célula', 'Nome', 'Valor original', 'Valor final'], [[...noObj, [N(r.antes.obj), fo], [N(r.depois.obj), fo]]]);
    tabela('Células variáveis', ['Célula', 'Nome', 'Valor original', 'Valor final', 'Número inteiro'], r.vars.map((v, i) => [abs(chave(v.l, v.c)), nome(v), [r.antes.x[i], nf(v)], [r.x[i], nf(v)], r.int.includes(i) ? 'Inteiro' : 'Contínuo']));
    if (usadas.length) tabela('Restrições', ['Célula', 'Nome', 'Valor da célula', 'Fórmula', 'Situação', 'Margem de atraso'], usadas.map(conta));
  } else {
    tabela('Células variáveis', ['Célula', 'Nome', 'Valor final', 'Custo reduzido', 'Coeficiente do objetivo'], r.vars.map((v, i) => [abs(chave(v.l, v.c)), nome(v), [r.x[i], nf(v)], r.reduzido[i], r.coef ? r.coef[i] : undefined]));
    if (r.naConta.length) tabela('Restrições', ['Célula', 'Nome', 'Valor final', 'Preço-sombra', 'Lado direito da restrição'], r.naConta.map((i, j) => { const L = r.linhas[i]; return [abs(chave(L.e.l, L.e.c)), nome(L.e), [N(r.depois.r[L.ie]), nf(L.e)], r.sombra[j], [L.num != null ? L.num : N(r.depois.r[L.id]), nf(L.e)]]; }));
    por(l, 0, 'Preço-sombra: quanto o objetivo muda se o limite daquela restrição aumentar em 1. Custo reduzido: quanto ele muda se a variável for obrigada a aumentar em 1.');
  }
  return novaAba(c, depoisDe, tipo === 'sens' ? 'Relatório de Sensibilidade' : 'Relatório de Resposta', cel, { 0: 90, 1: 210, 2: 120, 3: 130, 4: 190, 5: 130 }, estilos, { semGrade: true });
}
