/* Vértice Docs · Planilha (v0.6.239): Dados › Teste de Hipóteses (Gerenciador de Cenários, Atingir Meta e Tabela de Dados) e Planilha de Previsão.
   Aqui ficam as contas e os comandos; as janelas estão em hipotesesUi.jsx (carregadas só quando abrem).
   Cenários: aba.cen = [{ n, cel: { B2: 10 }, t?: comentário }]. Tabela de Dados: cada célula é uma TABELA(conta; entrada; valor...) (simular.js). */
import { createElement, lazy, Suspense } from 'react';
import { chave, lerChave, letraCol, lerEndereco, nomeAbaNaFormula, normalFaixa, textoFaixa, MAX_LIN, MAX_COL } from './ref.js';
import { abaVazia, indiceEstilo, estiloDe, paraGuardarValor } from './modelo.js';
import { novoGrafico } from './objetos.js';
import { proximas, prepararSerie } from './previsaoEts.js';
import { simular } from './simular.js';
import { formatar, ehFormatoData } from './formato.js';
import { ehErro } from './valores.js';

const preguica = (n) => { const L = lazy(() => import('./hipotesesUi.jsx').then((m) => ({ default: m[n] }))); return (p) => createElement(Suspense, { fallback: null }, createElement(L, p)); };
const JanelaMeta = preguica('JanelaMeta'), JanelaCenarios = preguica('JanelaCenarios'), JanelaTabela = preguica('JanelaTabelaDados'), JanelaPrevisao = preguica('JanelaPrevisao');

/** "B3" ou "Dados!B3" (uma célula só) → { abaId, l, c } ou { erro } */
export function lerCelula(c, abaId, t) {
  const e = lerEndereco(String(t || '').trim().replace(/^=/, '')); if (!e || e.l1 !== e.l2 || e.c1 !== e.c2) { const n = (c.nomes || {})[String(t || '').trim().toLowerCase()], q = n && lerEndereco(String(n.ref)); if (q && q.l1 === q.l2 && q.c1 === q.c2) return lerCelula(c, abaId, n.ref); return { erro: 'Diga uma célula só, por exemplo B3.' }; }
  const id = e.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === String(e.aba).toLowerCase()) : abaId; return id ? { abaId: id, l: e.l1, c: e.c1 } : { erro: `Não há uma aba chamada "${e.aba}".` };
}
const celDe = (c, r) => c.abas[r.abaId].cel[chave(r.l, r.c)];
export const temFormula = (c, r) => { const x = celDe(c, r); return !!x && x.f != null; };

/* ---------- Tabela de Dados ---------- */
/** f: a área inteira (com a conta no canto ou na borda); lin / col: as células de entrada da linha e da coluna. → { cels: { D5: f } } ou { erro } */
export function montarTabela(c, abaId, f0, lin, col) {
  const f = normalFaixa(f0), a = (l, k, tl, tc) => (tc ? '$' : '') + letraCol(k) + (tl ? '$' : '') + (l + 1), ent = (r) => '$' + letraCol(r.c) + '$' + (r.l + 1); if (f.l2 - f.l1 < 1 || f.c2 - f.c1 < 1) return { erro: 'Escolha a área toda da tabela: a conta, os valores de teste e o espaço dos resultados.' };
  if (!lin && !col) return { erro: 'Diga ao menos uma célula de entrada.' }; if ((f.l2 - f.l1) * (f.c2 - f.c1) > 5000) return { erro: 'Tabela grande demais: até 5.000 resultados.' };
  for (const r of [lin, col]) if (r) { if (r.abaId !== abaId) return { erro: 'A célula de entrada precisa estar nesta aba (é assim também no Excel).' }; if (r.l >= f.l1 && r.l <= f.l2 && r.c >= f.c1 && r.c <= f.c2) return { erro: 'A célula de entrada não pode ficar dentro da tabela.' }; }
  if (lin && col && lin.l === col.l && lin.c === col.c) return { erro: 'As duas células de entrada são a mesma.' };
  const cf = (l, k) => temFormula(c, { abaId, l, c: k }), cels = {};
  if (lin && col) { if (!cf(f.l1, f.c1)) return { erro: `A conta precisa estar no canto, em ${chave(f.l1, f.c1)}.` }; for (let l = f.l1 + 1; l <= f.l2; l++) for (let k = f.c1 + 1; k <= f.c2; k++) cels[chave(l, k)] = `TABLE(${a(f.l1, f.c1, 1, 1)},${ent(lin)},${a(f.l1, k, 1, 0)},${ent(col)},${a(l, f.c1, 0, 1)})`; return { cels }; }
  if (col) { for (let k = f.c1 + 1; k <= f.c2; k++) if (!cf(f.l1, k)) return { erro: `Com a entrada da coluna, a conta fica em cima dos resultados: falta em ${chave(f.l1, k)}.` }; for (let l = f.l1 + 1; l <= f.l2; l++) for (let k = f.c1 + 1; k <= f.c2; k++) cels[chave(l, k)] = `TABLE(${a(f.l1, k, 1, 0)},${ent(col)},${a(l, f.c1, 0, 1)})`; return { cels }; }
  for (let l = f.l1 + 1; l <= f.l2; l++) if (!cf(l, f.c1)) return { erro: `Com a entrada da linha, a conta fica à esquerda dos resultados: falta em ${chave(l, f.c1)}.` }; for (let l = f.l1 + 1; l <= f.l2; l++) for (let k = f.c1 + 1; k <= f.c2; k++) cels[chave(l, k)] = `TABLE(${a(l, f.c1, 0, 1)},${ent(lin)},${a(f.l1, k, 1, 0)})`; return { cels };
}
export function gravarTabela({ c, abaId, aba, mudar }, cels) {
  const mud = {}; for (const [k, f] of Object.entries(cels)) { const x = aba.cel[k]; mud[`conteudo.abas.${abaId}.cel.${k}`] = { ...(x && x.s ? { s: x.s } : {}), f }; }
  /* os resultados ganham o formato da conta (dinheiro, %...) quando a célula não tem um */
  const nfDa = {}; let estilos = c.estilos; for (const [k, f] of Object.entries(cels)) { const x = aba.cel[k]; if (estiloDe(c, x || {}).nf) continue; const o = f.slice(6).split(',')[0].replace(/\$/g, ''); if (!(o in nfDa)) nfDa[o] = estiloDe(c, aba.cel[o] || {}).nf || ''; if (!nfDa[o]) continue; const q = indiceEstilo(estilos, { ...estiloDe(c, x || {}), nf: nfDa[o] }); estilos = q.estilos; mud[`conteudo.abas.${abaId}.cel.${k}`].s = q.s; }
  if (estilos !== c.estilos) mud['conteudo.estilos'] = estilos; return mudar(mud, 'Tabela de Dados');
}

/* ---------- Cenários ---------- */
export const cenariosDe = (aba) => (Array.isArray(aba.cen) ? aba.cen : []);
/** "B2;B4:B5" → ['B2','B4','B5'] ou { erro } (até 32, como no Excel) */
export function lerVariaveis(t) {
  const out = []; for (const p of String(t || '').split(/[;,]/).map((x) => x.trim()).filter(Boolean)) { const e = lerEndereco(p); if (!e || e.aba) return { erro: `"${p}" não é uma célula desta aba.` }; if ((e.l2 - e.l1 + 1) * (e.c2 - e.c1 + 1) > 32) return { erro: 'Até 32 células por cenário.' }; for (let l = e.l1; l <= e.l2; l++) for (let k = e.c1; k <= e.c2; k++) { const q = chave(l, k); if (!out.includes(q)) out.push(q); } }
  return !out.length ? { erro: 'Diga as células que mudam, por exemplo B2;B4.' } : out.length > 32 ? { erro: 'Até 32 células por cenário.' } : { cels: out };
}
/** quantas das células que mudam têm fórmula (mostrar o cenário troca a fórmula pelo número) */
export const comFormula = (aba, cels) => cels.filter((k) => aba.cel[k] && aba.cel[k].f != null);
export function mudancasDoCenario({ abaId, aba }, s) { const mud = {}; for (const [k, v] of Object.entries(s.cel)) { const x = aba.cel[k]; mud[`conteudo.abas.${abaId}.cel.${k}`] = v === '' ? (x && x.s ? { s: x.s } : undefined) : { ...(x && x.s ? { s: x.s } : {}), v }; } return mud; }
const nomeDaCel = (c, abaId, k) => { const alvo = c.abas[abaId].nome.toLowerCase() + '!' + k; const n = Object.values(c.nomes || {}).find((x) => { const e = lerEndereco(String(x.ref).replace(/\$/g, '')); return e && e.aba && e.l1 === e.l2 && e.c1 === e.c2 && (String(e.aba).toLowerCase() + '!' + chave(e.l1, e.c1)) === alvo; }); return n ? n.n : null; };
/** o rótulo da célula: o nome definido, o texto à esquerda ou em cima, ou só o endereço */
export function rotuloDaCel(c, motor, abaId, k) { const nm = nomeDaCel(c, abaId, k); if (nm) return nm; const p = lerChave(k); for (let q = p.c - 1; q >= Math.max(0, p.c - 3); q--) { const v = motor.valor(abaId, p.l, q); if (typeof v === 'string' && v.trim()) return v.trim().replace(/:$/, ''); if (v != null) break; } for (let q = p.l - 1; q >= Math.max(0, p.l - 3); q--) { const v = motor.valor(abaId, q, p.c); if (typeof v === 'string' && v.trim()) return v.trim().replace(/:$/, ''); } return k; }
const FUNDO = '#DCE9F5', FUNDO2 = '#F3F6FA';
export const nomeLivre = (c, base) => { const u = new Set(c.ordem.map((id) => c.abas[id].nome.toLowerCase())); if (!u.has(base.toLowerCase())) return base; let n = 2; while (u.has((base + ' ' + n).toLowerCase())) n++; return base + ' ' + n; };
export function novaAba(c, depoisDe, base, cel, larg, estilos, mais = {}) { const id = 'a' + c.seq, ordem = [...c.ordem]; ordem.splice(ordem.indexOf(depoisDe) + 1, 0, id); const aba = { ...abaVazia(id, nomeLivre(c, base)), cel, larg, ...mais }; return { id, nome: aba.nome, mud: { [`conteudo.abas.${id}`]: aba, 'conteudo.ordem': ordem, 'conteudo.seq': c.seq + 1, ...(estilos !== c.estilos ? { 'conteudo.estilos': estilos } : {}) } }; }
/** Resumo do cenário: uma aba nova com os valores de cada cenário e o que as células de resultado dariam */
export function resumoDosCenarios({ c, abaId, aba, motor }, lista, resultados) {
  const vars = [...new Set(lista.flatMap((s) => Object.keys(s.cel)))], cel = {}; let estilos = c.estilos; const est = (o) => { const q = indiceEstilo(estilos, o); estilos = q.estilos; return q.s; };
  const tit = est({ b: true, tam: 14 }), cab = est({ b: true, fundo: FUNDO }), sub = est({ b: true, fundo: FUNDO2 }), por = (l, k, v, s) => { cel[chave(l, k)] = { v, ...(s ? { s } : {}) }; }, nf = (k, v) => { const f = estiloDe(c, aba.cel[k] || {}).nf; return f && typeof v === 'number' ? est({ nf: f }) : 0; }, val = (v) => (v == null ? '' : paraGuardarValor(v));
  por(0, 1, 'Resumo do cenário', tit); ['', 'Valores atuais', ...lista.map((s) => s.n)].forEach((t, j) => por(2, 1 + j, t, cab)); for (let j = 0; j <= lista.length + 1; j++) por(3, 1 + j, j ? '' : 'Células que mudam', sub);
  const e = (k) => { const p = lerChave(k); return { abaId, l: p.l, c: p.c }; }, at = (k) => motor.valor(abaId, e(k).l, e(k).c); let l = 4;
  for (const k of vars) { por(l, 1, rotuloDaCel(c, motor, abaId, k) + (rotuloDaCel(c, motor, abaId, k) === k ? '' : ` (${k})`)); por(l, 2, val(at(k)), nf(k, at(k))); lista.forEach((s, j) => { const v = k in s.cel ? s.cel[k] : at(k); por(l, 3 + j, val(v), nf(k, v)); }); l++; }
  for (let j = 0; j <= lista.length + 1; j++) por(l, 1 + j, j ? '' : 'Resultados', sub); l++;
  const alvos = resultados.map(e), saidas = lista.map((s) => { const ks = Object.keys(s.cel); return simular(motor, ks.map(e), ks.map((k) => s.cel[k]), alvos); });
  resultados.forEach((k, i) => { const r = rotuloDaCel(c, motor, abaId, k); por(l, 1, r === k ? k : `${r} (${k})`); por(l, 2, val(at(k)), nf(k, at(k))); saidas.forEach((o, j) => por(l, 3 + j, val(o[i]), nf(k, o[i]))); l++; });
  por(l + 1, 1, `Feito a partir da aba ${aba.nome}. Os números não mudam sozinhos: para atualizar, peça o resumo de novo.`); const larg = { 0: 24, 1: 240, 2: 130 }; lista.forEach((s, j) => { larg[3 + j] = Math.max(120, Math.min(260, s.n.length * 8 + 24)); });
  return novaAba(c, abaId, 'Resumo do cenário', cel, larg, estilos, { cong: { l: 3, c: 0 } });
}
/** candidatos a resultado: fórmulas da aba que mudam quando as células dos cenários mudam e que ninguém mais usa */
export function resultadosSugeridos(motor, abaId, vars) { const s = new Map(); for (const k of vars) { const p = lerChave(k); for (const d of motor.dependentes(abaId, p.l, p.c, true)) if (d.abaId === abaId) s.set(chave(d.l, d.c), d); } /* a Tabela de Dados e a célula que só repete outra (=B6) não são resultado */ const cel = motor.c.abas[abaId].cel, eco = (d) => { const f = d.abaId === abaId && cel[chave(d.l, d.c)]?.f; return typeof f === 'string' && (f.startsWith('TABLE(') || /^\$?[A-Z]{1,3}\$?\d+$/.test(f)); }, l = [...s.values()].filter((d) => !eco(d)); const fim = l.filter((d) => !motor.dependentes(abaId, d.l, d.c).filter((q) => !eco(q)).length); return (fim.length ? fim : l).slice(0, 8).map((d) => chave(d.l, d.c)); }

/* ---------- Planilha de Previsão ---------- */
/** as duas colunas (datas e valores) a partir da seleção ou da lista em volta. → { tempo, valores, tituloT, tituloV } ou { erro } */
export function acharSerie({ c, abaId, aba, motor, faixa, ativa, regiao }) {
  let f = normalFaixa(faixa); if (f.l1 === f.l2 || f.c1 === f.c2) f = regiao(ativa.l, ativa.c); const val = (l, k) => motor.valor(abaId, l, k), num = (l, k) => typeof val(l, k) === 'number'; let l1 = f.l1; const temTit = !num(f.l1, f.c1) || [...Array(f.c2 - f.c1 + 1)].some((_, i) => typeof val(f.l1, f.c1 + i) === 'string'); if (temTit) l1++;
  let l2 = Math.min(f.l2, l1 + 20000); const cols = []; for (let k = f.c1; k <= f.c2; k++) { let n = 0, d = 0; for (let l = l1; l <= Math.min(l2, l1 + 60); l++) if (num(l, k)) { n++; if (ehFormatoData(estiloDe(c, aba.cel[chave(l, k)]).nf || '')) d++; } cols.push({ k, n, d }); }
  const cheias = cols.filter((x) => x.n >= Math.min(3, l2 - l1 + 1)), t = cheias.find((x) => x.d > 0) || cheias[0], v = cheias.filter((x) => x !== t), q = v.find((x) => x.k === ativa.c) || v[0]; if (!t || !q) return { erro: 'Clique numa lista com uma coluna de datas (ou números em sequência) e outra de valores.' };
  while (l2 > l1 && !num(l2, t.k)) l2--; const titulo = (k, p) => { const x = temTit ? val(f.l1, k) : null; return typeof x === 'string' && x.trim() ? x.trim() : p; };
  return { tempo: { l1, l2, c1: t.k, c2: t.k }, valores: { l1, l2, c1: q.k, c2: q.k }, tituloT: titulo(t.k, 'Data'), tituloV: titulo(q.k, 'Valores') };
}
export function lerSerie(motor, abaId, tempo, valores) {
  const n = tempo.l2 - tempo.l1 + 1; if (tempo.c1 !== tempo.c2 || valores.c1 !== valores.c2 || valores.l2 - valores.l1 + 1 !== n) return { erro: 'As duas faixas precisam ser colunas do mesmo tamanho.' }; if (n < 3) return { erro: 'São precisos pelo menos 3 pontos.' };
  const ps = []; for (let i = 0; i < n; i++) { const t = motor.valor(abaId, tempo.l1 + i, tempo.c1), v = motor.valor(abaId, valores.l1 + i, valores.c1); if (typeof t !== 'number') { if (t == null && v == null) continue; return { erro: `${chave(tempo.l1 + i, tempo.c1)} não é data nem número.` }; } if (ehErro(v)) return { erro: `${chave(valores.l1 + i, valores.c1)} tem erro.` }; ps.push([t, typeof v === 'number' ? v : null]); }
  ps.sort((a, b) => a[0] - b[0]); return { ps };
}
/** monta a aba. op: { fim (número da data), conf (0,95), saz (1 = sozinho, 0 = sem, n), comp (1|0), agr (1 a 7), graf } */
export function planilhaDePrevisao({ c, abaId, aba, motor }, S, op) {
  const r = lerSerie(motor, abaId, S.tempo, S.valores); if (r.erro) return r; const pr = prepararSerie(r.ps.map((p) => p[0]), r.ps.map((p) => p[1]), op.comp, op.agr); if (pr === 'num') return { erro: 'As datas precisam andar sempre no mesmo passo (todo dia, toda semana, todo mês...).' }; if (pr === 'valor') return { erro: 'Faltam pontos demais: mais de 30% da linha do tempo está vazia.' };
  const ult = pr.ultimo, fut = []; for (const d of proximas(pr.ts, 1000)) { if (d > op.fim + 1e-9) break; fut.push(d); } if (!fut.length) return { erro: 'O fim da previsão precisa ser depois do último dado.' };
  let estilos = c.estilos; const est = (o) => { const q = indiceEstilo(estilos, o); estilos = q.estilos; return q.s; }, cab = est({ b: true, fundo: FUNDO }), nfT = estiloDe(c, aba.cel[chave(S.tempo.l1, S.tempo.c1)]).nf, nfV = estiloDe(c, aba.cel[chave(S.valores.l1, S.valores.c1)]).nf, sT = nfT ? est({ nf: nfT }) : 0, sV = nfV && nfV !== 'General' ? est({ nf: nfV }) : est({ nf: '#,##0.00' }), sO = nfV && nfV !== 'General' ? sV : 0;
  const cel = {}, n = r.ps.length, D = `$B$2:$B$${n + 1},$A$2:$A$${n + 1}`, resto = `,${op.saz},${op.comp}${op.agr !== 1 ? ',' + op.agr : ''}`; [S.tituloT, S.tituloV, 'Previsão', 'Limite de Confiança Inferior', 'Limite de Confiança Superior'].forEach((t, j) => { cel[chave(0, j)] = { v: t, s: cab }; });
  r.ps.forEach(([t, v], i) => { cel[chave(i + 1, 0)] = { v: t, ...(sT ? { s: sT } : {}) }; if (v != null) cel[chave(i + 1, 1)] = { v, ...(sO ? { s: sO } : {}) }; }); const lu = r.ps[n - 1]; if (lu[1] != null) for (let j = 2; j < 5; j++) cel[chave(n, j)] = { v: lu[1], s: sV }; /* o desenho sai do último ponto conhecido */
  fut.forEach((t, i) => { const l = n + 1 + i, A = `A${l + 1}`; cel[chave(l, 0)] = { v: t, ...(sT ? { s: sT } : {}) }; cel[chave(l, 2)] = { f: `FORECAST.ETS(${A},${D}${resto})`, s: sV }; const m = `FORECAST.ETS.CONFINT(${A},${D},${op.conf}${resto})`; cel[chave(l, 3)] = { f: `C${l + 1}-${m}`, s: sV }; cel[chave(l, 4)] = { f: `C${l + 1}+${m}`, s: sV }; });
  const nome = nomeLivre(c, 'Previsão'), g = { t: op.graf === 'colunas' ? 'colunas' : 'linha', titulo: 'Previsão de ' + S.tituloV, dados: { aba: nome, fx: textoFaixa({ l1: 0, c1: 0, l2: n + fut.length, c2: 4 }) }, op: { legenda: 'baixo', cores: ['#0f6e8c', '#e09b2d', '#b9a27a', '#b9a27a'] } };
  void ult; void nomeAbaNaFormula; void formatar; void MAX_LIN; void MAX_COL; return { ...novaAba(c, abaId, 'Previsão', cel, { 0: 110, 1: 120, 2: 120, 3: 190, 4: 190 }, estilos, { cong: { l: 1, c: 0 }, objs: [novoGrafico(g, { l: 1, c: 6, w: 620, h: 340 })] }), n, futuros: fut.length };
}

/* ---------- comandos ---------- */
export function tratarHipoteses(id, x) {
  const abrir = (Componente, props) => x.ed(() => x.cx.perguntar({ Componente, props: { x, ...props } })); const f = normalFaixa(x.faixa), k = chave(x.ativa.l, x.ativa.c);
  switch (id) {
    case 'dados.atingirMeta': return abrir(JanelaMeta, { celula: k });
    case 'dados.cenarios': return abrir(JanelaCenarios, { vars: x.faixas.map((q) => textoFaixa(normalFaixa(q))).join(';') });
    case 'dados.tabelaDados': return abrir(JanelaTabela, { area: f.l1 === f.l2 && f.c1 === f.c2 ? textoFaixa(x.regiao(f.l1, f.c1)) : textoFaixa(f) });
    case 'dados.previsao': return x.ed(() => { const s = acharSerie(x); if (s.erro) { x.cx.avisar(s.erro, { ic: 'info' }); return; } x.cx.perguntar({ Componente: JanelaPrevisao, props: { x, serie: s } }); });
    default: return undefined;
  }
}
