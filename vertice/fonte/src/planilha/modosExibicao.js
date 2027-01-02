/* Vértice Docs · Planilha (v0.6.340): os dois "modos de exibição" do Excel. Contas puras.
   1) Modo de Exibição de Planilha: cada aba pode ter filtros com nome (aba.modosP = [{ id, nome, s }]); aba.modoP é o de agora e aba.modoPad guarda o filtro
      do Padrão enquanto se está num modo. O que se filtra dentro de um modo fica nele e não mexe no Padrão.
   2) Modos de Exibição Personalizados: o livro guarda nomes (c.modos = [{ id, nome, guid, imp?, oc?, aba }]) e cada aba o retrato dela (aba.modos[id]): zoom, painéis,
      linhas de grade, filtros e, se a pessoa pediu, o que está escondido e a configuração de página.
   Linhas e colunas escondidas ficam em trechos ("3:8 12"), para um filtro grande não pesar no arquivo. */
import { nomeLimpo, novoGuid } from './modosLimpos.js';
import { moverColunasDoFiltro, moverFiltro } from './dados.js';
const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
export const trechos = (m) => { const k = Object.keys(m || {}).filter((x) => m[x]).map(Number).sort((a, b) => a - b), o = []; for (let i = 0; i < k.length; i++) { let j = i; while (k[j + 1] === k[j] + 1) j++; o.push(j > i ? `${k[i]}:${k[j]}` : String(k[i])); i = j; } return o.join(' '); };
export function doTrecho(s) { if (!s) return undefined; const m = {}; for (const t of String(s).split(' ')) { const [a, b = a] = t.split(':').map(Number); if (Number.isInteger(a) && Number.isInteger(b) && a >= 0 && b < 1048576) for (let i = a; i <= b; i++) m[i] = 1; } return Object.keys(m).length ? m : undefined; }
const semNada = (o) => { const r = {}; for (const k of Object.keys(o)) if (o[k] !== undefined && o[k] !== '' && o[k] !== null) r[k] = o[k]; return r; };
const novoId = (usados) => { let n = 1; while (usados.has('m' + n)) n++; return 'm' + n; };

/* ---------- o filtro de uma aba ---------- */
export function filtroDa(c, abaId) { const a = c.abas[abaId], t = {}; for (const [k, x] of Object.entries(c.tabelas || {})) if (x && x.aba === abaId && (x.fil || x.fcx)) t[k] = semNada({ fil: x.fil, fcx: x.fcx }); return semNada({ fil: a.fil, filA: a.filA, f: trechos(a.ocF), t: Object.keys(t).length ? t : undefined }); }
/** põe o filtro guardado na aba: as linhas escondidas à mão continuam */
function porFiltro(c, abaId, s, mud, tab, esconde) {
  for (const [k, x] of Object.entries(tab)) if (x && x.aba === abaId) { const q = (s.t || {})[k] || {}; if (!igual(q.fil, x.fil) || !igual(q.fcx, x.fcx)) { const { fil, fcx, ...r } = x; void fil; void fcx; tab[k] = { ...r, ...q }; } }
  /* os números podem ter mudado desde que o modo foi guardado: o critério é aplicado de novo (esconde); sem critério que o app entenda, valem as linhas guardadas */
  const a = c.abas[abaId], F = a.ocF || {}, ocL = {}, ocF = (esconde && esconde({ ...c, tabelas: tab, abas: { ...c.abas, [abaId]: { ...a, fil: s.fil } } }, abaId, s)) || doTrecho(s.f); for (const k of Object.keys(a.ocL || {})) if (!F[k]) ocL[k] = a.ocL[k]; for (const k of Object.keys(ocF || {})) ocL[k] = 1;
  const p = `conteudo.abas.${abaId}.`; mud[p + 'ocL'] = Object.keys(ocL).length ? ocL : undefined; mud[p + 'ocF'] = ocF && Object.keys(ocF).length ? ocF : undefined; mud[p + 'fil'] = s.fil; mud[p + 'filA'] = s.filA;
}
const fecharTab = (c, tab, mud) => { if (Object.keys(tab).some((k) => tab[k] !== c.tabelas[k])) mud['conteudo.tabelas'] = tab; };

/* ---------- 1) Modo de Exibição de Planilha ---------- */
export const modosDa = (aba) => (aba && Array.isArray(aba.modosP) ? aba.modosP : []);
export const modoAtual = (aba) => modosDa(aba).find((m) => m.id === (aba && aba.modoP)) || null;
/** entra no modo id (null = Padrão), guardando antes o filtro de agora em quem ele é */
export function entrarNoModo(c, abaId, id, { lista = null, esconde } = {}) {
  const a = c.abas[abaId], agora = filtroDa(c, abaId), atual = modoAtual(a), p = `conteudo.abas.${abaId}.`, mud = {}, tab = { ...(c.tabelas || {}) }; let modos = lista || modosDa(a); if ((atual ? atual.id : null) === (id || null) && !lista) return {};
  let padrao = atual ? a.modoPad || {} : agora; if (atual) modos = modos.map((m) => (m.id === atual.id ? { ...m, s: agora } : m)); const alvo = id ? modos.find((m) => m.id === id) : null; if (id && !alvo) return {};
  porFiltro(c, abaId, alvo ? alvo.s || {} : padrao, mud, tab, esconde); fecharTab(c, tab, mud); mud[p + 'modosP'] = modos.length ? modos : undefined; mud[p + 'modoP'] = alvo ? alvo.id : undefined; mud[p + 'modoPad'] = alvo ? padrao : undefined; return mud;
}
/** um modo novo começa com o filtro que está na tela */
export function novoModo(c, abaId, nome) {
  const a = c.abas[abaId], l = modosDa(a), n = nomeLimpo(nome) || (() => { let i = 1; while (l.some((m) => m.nome === 'Modo ' + i)) i++; return 'Modo ' + i; })(); if (l.length >= 30) return { erro: 'No máximo 30 modos por aba.' }; if (l.some((m) => m.nome.toLowerCase() === n.toLowerCase())) return { erro: 'Já existe um modo com esse nome.' }; if (/^padrão$/i.test(n)) return { erro: 'Padrão é o nome da vista normal. Escolha outro.' };
  const m = { id: novoId(new Set(l.map((x) => x.id))), nome: n, s: filtroDa(c, abaId) }, at = modoAtual(a), p = `conteudo.abas.${abaId}.`; /* fica com o que está na tela: só muda quem é o atual */
  return { nome: n, mud: { [p + 'modosP']: [...l.map((x) => (at && x.id === at.id ? { ...x, s: filtroDa(c, abaId) } : x)), m], [p + 'modoP']: m.id, [p + 'modoPad']: at ? a.modoPad || {} : filtroDa(c, abaId) } };
}
export function renomearModo(c, abaId, id, nome) { const l = modosDa(c.abas[abaId]), n = nomeLimpo(nome); if (!n) return { erro: 'Escreva o nome.' }; if (/^padrão$/i.test(n) || l.some((m) => m.id !== id && m.nome.toLowerCase() === n.toLowerCase())) return { erro: 'Já existe um modo com esse nome.' }; return { mud: { [`conteudo.abas.${abaId}.modosP`]: l.map((m) => (m.id === id ? { ...m, nome: n } : m)) } }; }
export function excluirModo(c, abaId, id, esconde) { const a = c.abas[abaId], l = modosDa(a).filter((m) => m.id !== id); if (a.modoP !== id) return { [`conteudo.abas.${abaId}.modosP`]: l.length ? l : undefined }; const mud = entrarNoModo(c, abaId, null, { lista: modosDa(a), esconde }); mud[`conteudo.abas.${abaId}.modosP`] = l.length ? l : undefined; return mud; }

/* ---------- 2) Modos de Exibição Personalizados ---------- */
export { novoGuid };
export function retrato(c, abaId, { imp = true, oc = true, z = 1 } = {}) { const a = c.abas[abaId], F = a.ocF || {}, mao = {}; for (const k of Object.keys(a.ocL || {})) if (!F[k]) mao[k] = 1; return semNada({ z: z !== 1 ? Math.round(z * 100) : undefined, cong: a.cong, sg: a.semGrade ? 1 : undefined, sc: a.semCab ? 1 : undefined, ...(oc ? { oc: 1, oL: trechos(mao), oC: trechos(a.ocC), cf: a.ocCFim, ca: a.ocCFimAte, ...filtroDa(c, abaId) } : {}), ...(imp ? { pi: 1, imp: a.imp } : {}) }); }
/** zoomDe(abaId) → o zoom de cada aba neste aparelho */
export function adicionarModo(c, nome, { imp = true, oc = true, aba, zoomDe = () => 1 } = {}) {
  const n = nomeLimpo(nome), l = c.modos || []; if (!n) return { erro: 'Escreva um nome para o modo.' }; const velho = l.find((m) => m.nome.toLowerCase() === n.toLowerCase()); if (!velho && l.length >= 40) return { erro: 'No máximo 40 modos.' };
  const m = { id: velho ? velho.id : novoId(new Set(l.map((x) => x.id))), nome: n, guid: velho ? velho.guid : novoGuid(), aba, ...(imp ? { imp: 1 } : {}), ...(oc ? { oc: 1 } : {}) }, mud = { 'conteudo.modos': velho ? l.map((x) => (x === velho ? m : x)) : [...l, m] }; for (const id of c.ordem) mud[`conteudo.abas.${id}.modos`] = { ...(c.abas[id].modos || {}), [m.id]: retrato(c, id, { imp, oc, z: zoomDe(id) }) }; return { mud, trocou: !!velho, id: m.id };
}
export function excluirPersonalizado(c, id) { const l = (c.modos || []).filter((m) => m.id !== id), mud = { 'conteudo.modos': l.length ? l : undefined }; for (const a of c.ordem) if (c.abas[a].modos && c.abas[a].modos[id]) { const { [id]: fora, ...r } = c.abas[a].modos; void fora; mud[`conteudo.abas.${a}.modos`] = Object.keys(r).length ? r : undefined; } return mud; }
/** Mostrar: devolve as mudanças e o zoom de cada aba. Aba que nasceu depois do modo fica como está. */
export function mostrarModo(c, id, esconde) {
  const mud = {}, zooms = {}, tab = { ...(c.tabelas || {}) }; for (const a of c.ordem) { const s = (c.abas[a].modos || {})[id], p = `conteudo.abas.${a}.`; if (!s) continue; zooms[a] = (s.z || 100) / 100; mud[p + 'cong'] = s.cong; mud[p + 'semGrade'] = s.sg; mud[p + 'semCab'] = s.sc; if (s.pi) mud[p + 'imp'] = s.imp;
    if (s.oc) { const limpa = { ...c, abas: { ...c.abas, [a]: { ...c.abas[a], ocL: doTrecho(s.oL), ocF: undefined } } }; porFiltro(limpa, a, s, mud, tab, esconde); mud[p + 'ocC'] = doTrecho(s.oC); mud[p + 'ocCFim'] = s.cf; mud[p + 'ocCFimAte'] = s.ca; } }
  fecharTab(c, tab, mud); for (const k of Object.keys(mud)) { const q = k.split('.'); if (q[1] === 'abas' && igual(c.abas[q[2]][q[3]], mud[k])) delete mud[k]; } return { mud, zooms, aba: ((c.modos || []).find((m) => m.id === id) || {}).aba };
}

/* ---------- inserir e excluir linhas e colunas: os retratos andam junto ---------- */
export function moverModos(aba, eixo, move) {
  const anda = (s) => { const m = doTrecho(s); if (!m) return undefined; const o = {}; for (const k of Object.keys(m)) { const v = move(+k); if (v != null && v >= 0) o[v] = 1; } return trechos(o) || undefined; }, fxA = (s) => { const f = s && moverFiltro({ fx: s, cr: {} }, eixo, move); return f ? f.fx : undefined; };
  const um = (s) => !s ? s : semNada({ ...s, ...(s.fil ? { fil: moverFiltro(s.fil, eixo, move) || undefined } : {}), ...(s.filA ? { filA: fxA(s.filA) } : {}), ...(eixo === 'l' ? { f: anda(s.f), oL: anda(s.oL) } : { oC: anda(s.oC), ...(s.t ? { t: Object.fromEntries(Object.entries(s.t).map(([k, x]) => [k, x.fil ? { fil: moverColunasDoFiltro(x.fil, move) } : x])) } : {}) }) });
  const out = {}; if (aba.modosP) out.modosP = aba.modosP.map((m) => ({ ...m, s: um(m.s) })); if (aba.modoPad) out.modoPad = um(aba.modoPad); if (aba.modos) out.modos = Object.fromEntries(Object.entries(aba.modos).map(([k, s]) => [k, um(s)])); return out;
}
