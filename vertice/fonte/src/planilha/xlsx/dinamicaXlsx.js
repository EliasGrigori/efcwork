/* Vértice Docs v0.6.227 (0.8.24, PD-05) — Tabela dinâmica no arquivo do Excel, nos dois sentidos.
   Gravar: a tabela dinâmica do app (aba.din) vai como tabela dinâmica de verdade (pivotTable + pivotCacheDefinition + registros),
   marcada para se refazer ao abrir (refreshOnLoad). Roda no fim da gravação, depois do "guardar e devolver" (devolver.js).
   Ler: a que veio do Excel vira aba.din com xl = { p: parte do original }: aparece no painel e, enquanto ninguém mexe, volta igual pelo
   "guardar e devolver"; ao mexer, xl sai, a parte entra em aba.dinX e quem grava é este arquivo.
   O que não dá para representar continua como antes (guardado e devolvido), com o motivo em aba.dinNao. */
import { XML_CAB, escapar, desescapar, atributos, tags, tag } from './xml.js';
import { chave, lerChave, textoFaixa, lerEndereco, numCol } from '../ref.js';
import { ehErro, erroPorCodigo, dataDe, horaDe, serialDe } from '../valores.js';
import { valorGuardado, estiloDe, indiceEstilo } from '../modelo.js';
import { MESES_CURTOS } from '../formato.js';
import { chaveNova, dinsDaAba, refDin, refsDoSeg, ligadoA } from '../dinamicasVarias.js'; import { periodoDaMemoria } from './tempoXlsx.js'; import { lerConta, prepararContas } from '../campoCalculado.js'; /* v0.6.233 */
import { itensCalcDe } from '../itemCalculado.js'; /* v0.6.260 */ import { FUNCOES_MAIS, comoDe, formatoDoComo } from '../dinamicaComo.js'; /* v0.6.303 */
import { SEP, arrumarDin, camposComBotoes, estiloDoExcel, estiloVindoDoExcel, faixaDoGrafico, mesmoCampo, calcularDinamica, chaveItem, estiloDin, modoDe, itensDoCampo, mesmoCorpo, nomesDosValores, porCima, rotuloCampo } from '../dinamica.js';

import { filtroDoXml, filtroXml, filtrosDoArquivo } from './dinFiltrosXlsx.js'; import { filtroServe, quantasFaixas, textoDaFaixa } from '../dinamicaFiltros.js'; /* v0.6.234 */

const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const REL_PKG = 'http://schemas.openxmlformats.org/package/2006/relationships';
const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
const FN_XL = { conta: 'count', media: 'average', maior: 'max', menor: 'min', ...Object.fromEntries(FUNCOES_MAIS.map((x) => [x[0], x[3]])) }, FN_APP = { sum: 'soma', count: 'conta', average: 'media', max: 'maior', min: 'menor', ...Object.fromEntries(FUNCOES_MAIS.map((x) => [x[3], x[0]])) };
const trocar = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [v, k]));
const PCT_XL = { tot: 'percentOfTotal', lin: 'percentOfRow', col: 'percentOfCol', de: 'percent', dif: 'difference', pdif: 'percentDiff', acum: 'runTotal', ind: 'index' }, PCT_APP = trocar(PCT_XL);
/* v0.6.303: os do Excel 2010 em diante vão numa extensão do campo */
const PCT14_XL = { pai: 'percentOfParent', pail: 'percentOfParentRow', paic: 'percentOfParentCol', pacum: 'percentOfRunningTotal', ordc: 'rankAscending', ordd: 'rankDescending' }, PCT14_APP = trocar(PCT14_XL), ANTES = 1048828, DEPOIS = 1048829;
const GR_XL = { mes: 'months', tri: 'quarters', ano: 'years' }, GR_APP = { months: 'mes', quarters: 'tri', years: 'ano' };
const PRONTOS = { 1: '0', 2: '0.00', 3: '#,##0', 4: '#,##0.00', 9: '0%', 10: '0.00%', 14: 'dd/mm/yyyy' };
const vazio = (v) => v == null || v === '';
const e = (s) => escapar(String(s), true);
const d2 = (n) => String(n).padStart(2, '0');
const iso = (n) => { const d = dataDe(n), h = horaDe(n); return `${d.ano}-${d2(d.mes)}-${d2(d.dia)}T${d2(h.h)}:${d2(h.m)}:${d2(h.s)}`; };
const daIso = (t) => { const m = /^(\d+)-(\d+)-(\d+)(?:T(\d+):(\d+):(\d+))?/.exec(t || ''); return m ? serialDe(+m[1], +m[2], +m[3]) + ((+m[4] || 0) * 3600 + (+m[5] || 0) * 60 + (+m[6] || 0)) / 86400 : null; };
const br = (n) => { const d = dataDe(n); return `${d2(d.dia)}/${d2(d.mes)}/${d.ano}`; };

/* ============================== gravar ============================== */

/**
 * Antes de montar o arquivo: refaz cada resumo com os dados de agora e deixa as células como o Excel deixa (sem as cores do app,
 * que lá vêm do estilo da tabela dinâmica). Devolve { c, lista: [{ ia, id, r }], fora: [{ nome, motivo }] }.
 */
export function prepararDinamicas(c0, motor, temOriginal) {
  let estilos = c0.estilos; const abas = { ...c0.abas }, lista = [], fora = []; let mexeu = false, outros = false;
  const est = (x) => { const r = indiceEstilo(estilos, x); estilos = r.estilos; return r.s; };
  const todas = c0.ordem.flatMap((id, ia) => dinsDaAba(c0.abas[id]).map((d) => ({ id, ia, d, ref: refDin(id, d.k) })));
  /* v0.6.233: uma por vez, sobre a aba já mexida pela anterior; por(aba) guarda a tabela dinâmica no lugar dela */
  todas.forEach(({ id, ia, d, ref }) => {
    const aba = { ...abas[id], din: d }, por = (x) => { const { din, ...r } = x; abas[id] = d.k ? { ...r, ...(abas[id].din ? { din: abas[id].din } : {}), dins: abas[id].dins.map((y) => (y.k === d.k ? { ...din, k: d.k } : y)) } : { ...r, din }; };
    if (!aba.din.area) return;
    if (aba.din.xl && temOriginal && aba.org) { /* volta a do Excel: as células voltam com o estilo que tinham */
      const s = aba.din.xl.s; if (!s) return;
      const cel = { ...aba.cel }; for (const k of Object.keys(s)) if (cel[k]) { cel[k] = { ...cel[k], s: s[k] }; if (!s[k]) delete cel[k].s; }
      por({ ...aba, cel }); mexeu = true; return;
    }
    const din0 = arrumarDin(aba.din), nasAreas = [...din0.fil, ...din0.col, ...din0.lin, ...din0.ocu];
    din0.ocu = [...din0.ocu, ...camposComBotoes(c0, ref).filter((f) => !nasAreas.some((x) => mesmoCampo(x, f)))]; /* o campo com botões precisa dos itens no arquivo, mesmo fora das áreas */
    const r = comGruposDoExcel(c0, motor, din0), motivo = r.erro ? 'a lista de origem não existe mais' : porCima(aba, r.area, aba.din.area).length ? 'o resumo precisa ser atualizado' : porQueNaoVai(c0, motor, r);
    if (motivo) { fora.push({ nome: aba.nome, motivo }); return; }
    if (aba.din.xl && aba.din.xl.s) { /* veio do Excel, ninguém mexeu, mas o original não está neste aparelho: vai a daqui, com o estilo que as células tinham */
      const s = aba.din.xl.s, cel = { ...aba.cel }; for (const k of Object.keys(s)) if (cel[k]) { cel[k] = { ...cel[k], s: s[k] }; if (!s[k]) delete cel[k].s; }
      por({ ...aba, cel }); mexeu = true; lista.push({ ia, id, ref, k: d.k, r }); return;
    }
    const cel = { ...aba.cel }, v = aba.din.area;
    for (let l = v.l1; l <= v.l2; l++) for (let cc = v.c1; cc <= v.c2; cc++) delete cel[chave(l, cc)];
    for (const [k, x] of r.cels) { const y = estiloDin({ ...x, tipo: '', al: x.ind ? 'e' : undefined, ind: x.ind ? Math.floor((x.ind + (x.tipo === 'grupo' ? -2 : -1)) / 2) : 0 }), s = Object.keys(y).length ? est(y) : 0; if (x.v !== undefined || s) cel[k] = { ...(x.v !== undefined ? { v: x.v } : {}), ...(s ? { s } : {}) }; }
    if (!outros) for (const k of new Set([...Object.keys(aba.cel), ...Object.keys(cel)])) if (((aba.cel[k] || {}).v) !== ((cel[k] || {}).v)) { outros = true; break; }
    por({ ...aba, cel, din: { ...aba.din, area: r.area, graf: faixaDoGrafico(r) } }); mexeu = true; lista.push({ ia, id, ref, k: d.k, r });
  });
  return { c: mexeu ? { ...c0, abas, estilos } : c0, lista, fora, outros }; /* outros: algum número do resumo mudou (quem grava refaz as contas) */
}
/** No Excel, fechar um item vale para o item em todos os lugares: só vai fechado o que está fechado em todos. */
function comGruposDoExcel(c, motor, din) {
  const r = calcularDinamica(c, motor, din); if (r.erro || !din.lin.some((f) => f.fech && f.fech.length)) return r;
  const abertos = calcularDinamica(c, motor, { ...din, lin: din.lin.map(({ fech: _f, ...x }) => x) }); if (abertos.erro) return r;
  const lin = r.est.lin.map((f, i) => { if (!f.fech || !f.fech.length) return f; const por = new Map(), ps = abertos.est.ordemL.filter((x) => x.grupo && x.d === i).map((x) => x.p); for (const p of ps) { const k = p.split(SEP).pop(); if (!por.has(k)) por.set(k, []); por.get(k).push(p); } const ok = []; for (const l of por.values()) if (l.every((p) => f.fech.includes(p))) ok.push(...l); return { ...f, fech: ok }; });
  return calcularDinamica(c, motor, { ...r.din, lin });
}

/** O que impede de ir como tabela dinâmica do Excel (vai só com os valores). '' = pode ir. */
export function porQueNaoVai(c, motor, r) {
  if (r.erro) return r.erro;
  const { fil, col, lin, val, ocu } = r.est, f = r.fonte;
  if (!val.length) return 'não tem campo em Valores';
  if (!lin.length) return 'não tem campo em Linhas';
  for (const m of r.est.icDe.values()) for (const q of m.values()) if (q.erro) return `o item calculado ${q.t} tem erro na conta`; if (r.est.icDe.size && val.some((v) => v.fn === 'media')) return 'tem item calculado junto com Média (o Excel não aceita)';
  for (const v of val) { const q = r.est.contas.get(v.n); if (q && q.erro) return `o campo calculado ${v.n} tem erro na conta`; }
  const src = r.din.src, tab = src.k != null && c.tabelas && c.tabelas[src.k];
  if (tab ? !tab.cab : false) return 'a tabela de origem está sem a linha de títulos';
  for (const cp of f.campos) { const v = motor.valor(f.id, f.d0 - 1, cp.col); if (vazio(v) || (typeof v === 'string' && !v.trim())) return 'a lista de origem tem coluna sem título'; if (ehErro(v)) return 'a lista de origem tem título com erro'; if (!tab && typeof v === 'number' && cp.n !== String(v)) return 'a lista de origem tem data no título'; }
  { const ds = [...lin, ...col].filter((x) => filtroServe(x.filt) && x.filt.t === 'dat'); if (ds.some((x, i) => r.est.per.some((p) => p.n === x.n) || ds.findIndex((y) => y.n === x.n) < i)) return 'a mesma data tem mais de um filtro'; }
  for (const cp of f.campos) {
    const usos = [...fil, ...col, ...lin, ...ocu].filter((x) => x.n === cp.n); if (!usos.some((x) => x.g)) continue;
    const gi = usos.some((x) => x.g === 'gi'), fx = usos.some((x) => x.g === 'fx'); /* v0.6.234 */
    if (gi) { if (usos.some((x) => x.g && x.g !== 'gi')) return `o campo ${cp.n} está agrupado de dois jeitos ao mesmo tempo`; continue; }
    if (usos.some((x) => !x.g)) return fx ? `o campo ${cp.n} está em faixas e um por um ao mesmo tempo` : `o campo ${cp.n} está por dia e agrupado ao mesmo tempo`;
    if (fx) { for (let l = f.d0; l <= f.dN; l++) if (typeof motor.valor(f.id, l, cp.col) !== 'number') return `o campo ${cp.n} está em faixas e tem célula vazia ou com texto`; continue; }
    for (let l = f.d0; l <= f.dN; l++) { const v = motor.valor(f.id, l, cp.col); if (typeof v !== 'number' || v < 1) return `o campo ${cp.n} está agrupado e tem data vazia ou com texto`; }
  }
  return '';
}
/** Para o aviso antes de salvar: [{ nome, motivo }] das que vão só com os valores. */
export const dinamicasSoValores = (c, motor, temOriginal) => prepararDinamicas(c, motor, temOriginal).fora;

const dirDe = (p) => p.slice(0, p.lastIndexOf('/') + 1), relsDe = (p) => dirDe(p) + '_rels/' + p.slice(p.lastIndexOf('/') + 1) + '.rels';

/** Os sharedItems de uma coluna: { xml, idx: Map(chave do item → posição) | null (valores vão nos registros) }. */
function itensDaColuna(vals, cp, noEixo) {
  let nNum = 0, nTx = 0, nBl = 0, nEr = 0, nBo = 0, mn = Infinity, mx = -Infinity, inteiro = true, longo = false;
  for (const v of vals) { if (vazio(v)) nBl++; else if (typeof v === 'number') { nNum++; if (v < mn) mn = v; if (v > mx) mx = v; if (!Number.isInteger(v)) inteiro = false; } else if (typeof v === 'boolean') nBo++; else if (ehErro(v)) nEr++; else { nTx++; if (String(v).length > 255) longo = true; } }
  const data = cp.data && nNum > 0, outros = nTx + nBo + nEr;
  let at = '';
  if (nNum && !outros) { if (!nBl) at += ' containsSemiMixedTypes="0"'; if (data) at += ' containsNonDate="0" containsDate="1"'; at += ' containsString="0"'; if (nBl) at += ' containsBlank="1"'; if (!data) at += ` containsNumber="1"${inteiro ? ' containsInteger="1"' : ''} minValue="${mn}" maxValue="${mx}"`; else at += ` minDate="${iso(Math.floor(mn))}" maxDate="${iso(Math.floor(mx) + 1)}"`; }
  else if (nNum) { if (data) at += ' containsDate="1"'; if (nBl) at += ' containsBlank="1"'; at += ' containsMixedTypes="1"'; if (!data) at += ` containsNumber="1"${inteiro ? ' containsInteger="1"' : ''} minValue="${mn}" maxValue="${mx}"`; else at += ` minDate="${iso(Math.floor(mn))}" maxDate="${iso(Math.floor(mx) + 1)}"`; }
  else if (nBl) at += nTx || nBo || nEr ? ' containsBlank="1"' : ' containsNonDate="0" containsString="0" containsBlank="1"';
  if (longo) at += ' longText="1"';
  if (nNum && !outros && !data && !noEixo) return { xml: `<sharedItems${at}/>`, idx: null, data };
  const idx = new Map(), xs = [];
  for (const v of vals) { const k = chaveItem(typeof v === 'string' && !v.trim() ? null : v); if (idx.has(k)) continue; idx.set(k, xs.length); xs.push(itemXml(k === 'v' ? null : typeof v === 'string' ? v.trim() : v, data)); }
  return { xml: `<sharedItems${at} count="${xs.length}">${xs.join('')}</sharedItems>`, idx, data };
}
const itemXml = (v, data) => (vazio(v) ? '<m/>' : typeof v === 'number' ? (data ? `<d v="${iso(v)}"/>` : `<n v="${v}"/>`) : typeof v === 'boolean' ? `<b v="${v ? 1 : 0}"/>` : ehErro(v) ? `<e v="${e(v.cod)}"/>` : `<s v="${e(v)}"/>`);

/** As partes de uma tabela dinâmica: { cache, registros, tabela }. */
export function partesDaDinamica(c, motor, r, { cacheId, nome, nomeTabela, nfId, juntos = null }) {
  if (juntos) r = { ...r, din: { ...r.din, fx: juntos.fx, ag: juntos.ag, ic: juntos.ic } };
  const contas = juntos ? juntos.contas : r.est.contas;
  const f = r.fonte, { fil, col, lin, val, ocu, per, nomesV, cols, ordemL, topo, nCab, largura, vl } = r.est, op = r.din.op, linhas = [], rel = [];
  for (let l = f.d0; l <= f.dN; l++) linhas.push(l);
  /* ---- os campos: os da lista e, no fim, os de data agrupada a mais ---- */
  const eixos = [...fil.map((x, i) => ({ x, z: 'Page', i })), ...col.map((x, i) => ({ x, z: 'Col', i })), ...lin.map((x, i) => ({ x, z: 'Row', i })), ...ocu.map((x, i) => ({ x, z: 'Oc', i }))];
  for (const p of per) if (!eixos.some((q) => q.x.n === p.n)) eixos.push({ x: { n: p.n }, z: 'Oc', i: 0 }); /* v0.6.233: a data da linha do tempo leva os itens */
  if (juntos) for (const x of juntos.campos) if (!eixos.some((q) => mesmoCampo(q.x, x))) eixos.push({ x: { ...x }, z: 'Oc', i: 0 }); /* v0.6.234: memória dividida com outras tabelas dinâmicas: os mesmos campos e itens em todas */
  for (const q of [...eixos]) if (q.x.g === 'gi' && !eixos.some((y) => y.x.n === q.x.n && !y.x.g)) eixos.push({ x: { n: q.x.n }, z: 'Oc', i: 0 }); /* v0.6.234: o campo dos grupos precisa dos itens do campo de base */
  /* Oc: só nos botões da segmentação */
  const usados = new Set(), campos = f.campos.map((cp) => {
    const cru = String(motor.valor(f.id, f.d0 - 1, cp.col)); let n = cru; for (let i = 2; usados.has(n.toLowerCase()); i++) n = cru + i; usados.add(n.toLowerCase());
    const vals = linhas.map((l) => { const v = motor.valor(f.id, l, cp.col); return v && typeof v === 'object' && !ehErro(v) ? null : v; });
    const us = eixos.filter((q) => q.x.n === cp.n), its = itensDaColuna(vals, cp, us.length > 0);
    return { cp, n, vals, us, ...its };
  });
  /* v0.6.260: itens calculados: entram nos itens do campo (f="1") e a conta vai em <calculatedItems> */
  const calcI = []; campos.forEach((q, fld) => {
    const l = q.idx && itensCalcDe(r.din, { n: q.cp.n }); if (!l) return; const nomes = [...itensDoCampo(c, motor, f, { n: q.cp.n }).map((x) => x.t), ...l.map((x) => x.t)]; let xs = '', n = q.idx.size; q.ic = new Set();
    for (const x of l) { const k = chaveItem(x.t); if (q.idx.has(k)) continue; q.idx.set(k, n); q.ic.add(k); xs += `<s v="${e(x.t.trim())}" f="1"/>`; calcI.push(`<calculatedItem formula="${e(lerConta(x.f, nomes).xl)}"><pivotArea cacheIndex="1" outline="0" fieldPosition="0"><references count="1"><reference field="${fld}" count="1"><x v="${n}"/></reference></references></pivotArea></calculatedItem>`); n++; }
    q.xml = q.xml.replace(/ count="\d+">/, ` count="${n}">`).replace('</sharedItems>', xs + '</sharedItems>');
  });
  const extras = [];
  const faixaDe = (q) => { let mn = Infinity, mx = -Infinity; for (const v of q.vals) { if (v < mn) mn = v; if (v > mx) mx = v; } return [Math.floor(mn), Math.floor(mx) + 1]; };
  const itensGrupo = (g, a, b) => { const meio = g === 'mes' ? MESES_CURTOS.map((t, i) => ['n' + (i + 1), t]) : g === 'tri' ? [1, 2, 3, 4].map((n) => ['n' + n, 'Trim' + n]) : Array.from({ length: dataDe(b - 1).ano - dataDe(a).ano + 1 }, (_, i) => ['n' + (dataDe(a).ano + i), String(dataDe(a).ano + i)]); return [['<', '<' + br(a)], ...meio, ['>', '>' + br(b)]]; };
  const grupoXml = (g, a, b, base, par) => `<fieldGroup${par != null ? ` par="${par}"` : ''} base="${base}"><rangePr groupBy="${GR_XL[g]}" startDate="${iso(a)}" endDate="${iso(b)}"/><groupItems count="${itensGrupo(g, a, b).length}">${itensGrupo(g, a, b).map(([, t]) => `<s v="${e(t)}"/>`).join('')}</groupItems></fieldGroup>`;
  campos.forEach((q, base) => { /* v0.6.234: faixas de números (rangePr) e itens agrupados à mão (discretePr, num campo a mais) */
    const fx = q.us.find((u) => u.x.g === 'fx'), gi = q.us.find((u) => u.x.g === 'gi');
    if (fx) {
      const d = r.din.fx[q.cp.n], its = Array.from({ length: quantasFaixas(d) + 2 }, (_, i) => ['n' + (i - 1), textoDaFaixa(i - 1, d, !q.cp.quebrado)]); q.uso = fx; q.grupo = its;
      q.grupoXml = `<fieldGroup base="${base}"><rangePr autoStart="0" autoEnd="0" startNum="${d.de}" endNum="${d.ate}" groupInterval="${d.por}"/><groupItems count="${its.length}">${its.map(([, t]) => `<s v="${e(t)}"/>`).join('')}</groupItems></fieldGroup>`;
    }
    if (gi) {
      const its = itensDoCampo(c, motor, f, gi.x, r.din), pos = new Map(its.map((o, i) => [o.k, i])), ler = modoDe(q.cp, gi.x, r.din), porIdx = [], us0 = q.us.find((u) => !u.x.g);
      for (const v of q.vals) { const z = typeof v === 'string' && !v.trim() ? null : v, i = q.idx.get(chaveItem(z)); if (porIdx[i] === undefined) porIdx[i] = pos.get(chaveItem(ler.ler(z))); }
      let n = rotuloCampo(gi.x); for (let i = 2; usados.has(n.toLowerCase()); i++) n = rotuloCampo(gi.x) + i; usados.add(n.toLowerCase());
      q.uso = us0; q.grupoXml = `<fieldGroup par="${campos.length + extras.length}"/>`;
      extras.push({ n, uso: gi, grupo: its.map((o) => [o.k, o.t]), extra: true, pos: campos.length + extras.length, xml: `<fieldGroup base="${base}"><discretePr count="${porIdx.length}">${porIdx.map((i) => `<x v="${i}"/>`).join('')}</discretePr><groupItems count="${its.length}">${its.map((o) => itemXml(typeof o.v === 'string' ? o.v.trim() : o.v, q.data)).join('')}</groupItems></fieldGroup>` });
    }
  });
  campos.forEach((q, base) => {
    const gs = q.us.filter((u) => ['ano', 'tri', 'mes'].includes(u.x.g)).sort((a, b) => ['mes', 'tri', 'ano'].indexOf(a.x.g) - ['mes', 'tri', 'ano'].indexOf(b.x.g)); if (!gs.length) return;
    const [a, b] = faixaDe(q); q.uso = gs[0]; q.grupo = itensGrupo(gs[0].x.g, a, b);
    gs.slice(1).forEach((u) => { let n = `${rotuloCampo(u.x)}`; for (let i = 2; usados.has(n.toLowerCase()); i++) n = rotuloCampo(u.x) + i; usados.add(n.toLowerCase()); extras.push({ n, uso: u, grupo: itensGrupo(u.x.g, a, b), xml: grupoXml(u.x.g, a, b, base), extra: true, pos: campos.length + extras.length }); });
    q.grupoXml = grupoXml(gs[0].x.g, a, b, base, gs.length > 1 ? campos.length + extras.length - 1 : null);
  });
  campos.forEach((q, i) => { q.pos = i; if (!q.uso && q.us.length) q.uso = q.us[0]; });
  /* v0.6.233: os campos calculados vão depois de todos, com a conta em inglês e os nomes que os campos têm no arquivo */
  const noArq = new Map(campos.map((q) => [q.cp.n, q.n])), calcs = [];
  for (const q of contas.values()) { if (q.erro) continue; let n = q.n; for (let i = 2; usados.has(n.toLowerCase()); i++) n = q.n + i; usados.add(n.toLowerCase()); noArq.set(q.n, n); }
  for (const q of contas.values()) if (!q.erro) calcs.push({ n: noArq.get(q.n), app: q.n, xl: lerConta(q.f, [...f.campos.map((x) => x.n), ...contas.keys()], false, (n) => noArq.get(n) || n).xl, pos: campos.length + extras.length + calcs.length });
  const todos = [...campos, ...extras], posDe = (x) => todos.find((q) => q.uso && q.uso.x === x).pos;

  /* ---- os itens de cada campo que está num eixo: a ordem e a posição de cada um ---- */
  for (const q of todos) {
    if (!q.uso) continue;
    const x = q.uso.x, fora = new Set(x.fora || []), ord = x.ord || 'az';
    let ks = q.grupo ? q.grupo.map(([k], i) => ({ k, x: i })) : itensDoCampo(c, motor, f, x, r.din).map(({ k }) => ({ k, x: q.idx.get(k) }));
    if (ord === 'za') { const fim = (o) => o.k === 'v' || (q.ic && q.ic.has(o.k)), v = ks.filter(fim); ks = [...ks.filter((o) => !fim(o)).reverse(), ...v]; }
    q.itens = ks; q.posItem = new Map(ks.map((o, i) => [o.k, i])); q.fora = fora;
    const reais = ks.filter((o) => o.k !== '<' && o.k !== '>'), ficam = reais.filter((o) => !fora.has(o.k)); q.unico = q.uso.z === 'Page' && fora.size && ficam.length === 1 ? q.posItem.get(ficam[0].k) : null;
  }
  const sub = op.sub !== false, ultimo = { Row: lin.length - 1, Col: col.length - 1, Page: -1 };
  const fldVal = val.map((v) => { const i = campos.findIndex((q) => q.cp.n === v.n); return i >= 0 ? i : calcs.find((q) => q.app === v.n).pos; });
  const medidaDe = (x) => Math.max(0, val.findIndex((v) => `${v.n}|${v.fn || 'soma'}` === x.filt.v)), comFilt = [...lin, ...col].filter((x) => filtroServe(x.filt) && (x.filt.t === 'rot' || x.filt.t === 'dat' || val.length)); /* v0.6.234 */
  const camposXml = todos.map((q) => {
    const dado = (fldVal.includes(q.pos) && !q.extra ? ' dataField="1"' : '') + (q.uso && comFilt.includes(q.uso.x) && !['rot', 'dat'].includes(q.uso.x.filt.t) ? ' measureFilter="1"' : '');
    if (!q.uso) return `<pivotField${dado} showAll="0"/>`;
    const { x, z, i } = q.uso, comSub = z === 'Page' || i === ultimo[z] || sub, ord = x.ord || 'az', rot = rotuloCampo(x);
    const fech = new Set(); if (z === 'Row' && x.fech) for (const p of x.fech) fech.add(p.split(SEP).pop());
    if (z === 'Oc') return `<pivotField${rotuloCampo(x) !== q.n ? ` name="${e(rotuloCampo(x))}"` : ''}${dado} showAll="0"><items count="${q.itens.length + 1}">${q.itens.map((o) => `<item${q.fora.has(o.k) ? ' h="1"' : ''}${q.ic && q.ic.has(o.k) ? ' f="1"' : ''} x="${o.x}"/>`).join('')}<item t="default"/></items></pivotField>`;
    const its = q.itens.map((o) => `<item${q.fora.has(o.k) && q.unico == null ? ' h="1"' : ''}${fech.has(o.k) ? ' sd="0"' : ''}${q.ic && q.ic.has(o.k) ? ' f="1"' : ''} x="${o.x}"/>`);
    if (comSub) its.push('<item t="default"/>');
    const porValor = (ord === 'maior' || ord === 'menor') && val.length ? '<autoSortScope><pivotArea dataOnly="0" outline="0" fieldPosition="0"><references count="1"><reference field="4294967294" count="1" selected="0"><x v="0"/></reference></references></pivotArea></autoSortScope>' : '';
    return `<pivotField${rot !== q.n ? ` name="${e(rot)}"` : ''} axis="axis${z}"${dado}${q.fora.size && q.unico == null && z === 'Page' ? ' multipleItemSelectionAllowed="1"' : ''} showAll="0"${z === 'Page' || (q.ic && ord !== 'maior' && ord !== 'menor') ? '' : ` sortType="${ord === 'za' || ord === 'maior' ? 'descending' : 'ascending'}"`}${comSub ? '' : ' defaultSubtotal="0"'}><items count="${its.length}">${its.join('')}</items>${porValor}</pivotField>`;
  });

  for (const q of calcs) camposXml.push(`<pivotField${fldVal.includes(q.pos) ? ' dataField="1"' : ''} dragToRow="0" dragToCol="0" dragToPage="0" showAll="0" defaultSubtotal="0"/>`);
  /* a linha do tempo filtra pelas datas do campo (filtro "entre", com o dia inteiro) */
  const filtros = per.map((p, i) => { const pos = campos.findIndex((q) => q.cp.n === p.n); return `<filter fld="${pos}" type="dateBetween" evalOrder="-1" id="${i + 1}" name="${e(campos[pos].n)}"><autoFilter ref="A1"><filterColumn colId="0"><customFilters and="1"><customFilter operator="greaterThanOrEqual" val="${p.de}"/><customFilter operator="lessThanOrEqual" val="${p.ate}"/></customFilters></filterColumn></autoFilter><extLst><ext uri="{0605FD5F-26C8-4aeb-8148-2DB25E43C511}" xmlns:x15="http://schemas.microsoft.com/office/spreadsheetml/2010/11/main"><x15:pivotFilter useWholeDay="1"/></ext></extLst></filter>`; });
  comFilt.forEach((x) => { const q = todos.find((t) => t.uso && t.uso.x === x); filtros.push(filtroXml(x.filt, { fld: x.filt.t === 'dat' ? campos.findIndex((t) => t.cp.n === x.n) : q.pos, id: filtros.length + 1, medida: ['rot', 'dat'].includes(x.filt.t) ? 0 : medidaDe(x), numero: !q.extra && !q.grupo && q.cp.num })); });

  /* ---- a ordem das linhas e das colunas do resumo ---- */
  const v = (n) => (n ? `<x v="${n}"/>` : '<x/>');
  const posNivel = (l, d, k) => { const q = todos.find((t) => t.uso && t.uso.x === l[d]); return q.posItem.get(k); };
  const iV = (o) => (o.j ? ` i="${o.j}"` : ''), nV = (o) => (o.d ? ` r="${o.d}"` : ''); /* v0.6.303: com os valores em Linhas, cada valor é uma linha */
  const linXml = ordemL.map((o) => (o.j != null ? (o.total ? `<i t="grand"${iV(o)}><x/></i>` : o.sub ? `<i t="default"${nV(o)}${iV(o)}>${v(posNivel(lin, o.d, o.p.split(SEP)[o.d + 1]))}</i>` : `<i${nV(o)}${iV(o)}>${v(o.j)}</i>`) : o.total ? '<i t="grand"><x/></i>' : `<i${o.d ? ` r="${o.d}"` : ''}>${v(posNivel(lin, o.d, o.p.split(SEP)[o.d + 1]))}</i>`));
  const V = vl ? Math.min(1, val.length) : val.length, colXml = []; let antes = null;
  for (const k of cols) for (let j = 0; j < V; j++) {
    const i = j ? ` i="${j}"` : '';
    if (k.geral) { colXml.push(col.length ? `<i t="grand"${i}><x/></i>` : V > 1 ? `<i${i}>${v(j)}</i>` : '<i/>'); continue; }
    const ks = k.p.split(SEP).slice(1);
    if (k.total) { colXml.push(`<i t="default"${ks.length > 1 ? ` r="${ks.length - 1}"` : ''}${i}>${v(posNivel(col, ks.length - 1, ks[ks.length - 1]))}</i>`); antes = null; continue; }
    if (j) { colXml.push(`<i r="${ks.length}"${i}>${v(j)}</i>`); continue; }
    let igual = 0; if (antes) while (igual < ks.length && antes[igual] === ks[igual]) igual++;
    colXml.push(`<i${igual ? ` r="${igual}"` : ''}>${ks.slice(igual).map((x, n) => v(posNivel(col, igual + n, x))).join('')}${V > 1 ? '<x/>' : ''}</i>`); antes = ks;
  }
  const a = r.area, nF = fil.length;
  const local = `<location ref="${textoFaixa({ l1: topo, c1: a.c1, l2: a.l2, c2: a.c1 + largura - 1 })}" firstHeaderRow="${!col.length && V > 1 ? 0 : 1}" firstDataRow="${col.length ? nCab : 1}" firstDataCol="1"${nF ? ` rowPageCount="${nF}" colPageCount="1"` : ''}/>`;
  const baseDe = (x) => { const q = x.pb && todos.find((y) => y.uso && ['Row', 'Col'].includes(y.uso.z) && mesmoCampo(y.uso.x, x.pb)); if (!q) return ' baseField="0" baseItem="0"'; const i = x.pi === '<' ? ANTES : x.pi === '>' ? DEPOIS : x.pi != null && q.posItem.has(x.pi) ? q.posItem.get(x.pi) : 0; return ` baseField="${q.pos}" baseItem="${i}"`; };
  const dados = val.map((x, j) => { const nf = r.est.nfs[j], id = nf && nf !== 'General' ? nfId(nf) : 0; return `<dataField name="${e(nomeLivre(nomesV[j], usados))}" fld="${fldVal[j]}"${FN_XL[x.fn] ? ` subtotal="${FN_XL[x.fn]}"` : ''}${PCT_XL[x.p] ? ` showDataAs="${PCT_XL[x.p]}"` : ''}${baseDe(x)}${id ? ` numFmtId="${id}"` : ''}${PCT14_XL[x.p] ? `><extLst><ext uri="{E15A36E0-9728-4e99-A89B-3F7291B0FE68}" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main"><x14:dataField pivotShowAs="${PCT14_XL[x.p]}"/></ext></extLst></dataField>` : '/>'}`; });
  const lista = (t, xs) => (xs.length ? `<${t} count="${xs.length}">${xs.join('')}</${t}>` : '');
  const tabela = `${XML_CAB}<pivotTableDefinition xmlns="${NS}" name="${e(nome)}" cacheId="${cacheId}"${vl ? ' dataOnRows="1"' : ''} applyNumberFormats="0" applyBorderFormats="0" applyFontFormats="0" applyPatternFormats="0" applyAlignmentFormats="0" applyWidthHeightFormats="1" dataCaption="Valores" grandTotalCaption="Total geral" updatedVersion="6" minRefreshableVersion="3" useAutoFormatting="1"${op.gc === false ? ' rowGrandTotals="0"' : ''}${op.gl === false ? ' colGrandTotals="0"' : ''} itemPrintTitles="1" createdVersion="6" indent="0" outline="1" outlineData="1" multipleFieldFilters="0" rowHeaderCaption="${e(lin.map(rotuloCampo).join(' / '))}"${col.length ? ` colHeaderCaption="${e(col.map(rotuloCampo).join(' / '))}"` : ''}>${local}`
    + lista('pivotFields', camposXml) + lista('rowFields', [...lin.map((x) => `<field x="${posDe(x)}"/>`), ...(vl ? ['<field x="-2"/>'] : [])]) + lista('rowItems', linXml)
    + lista('colFields', [...col.map((x) => `<field x="${posDe(x)}"/>`), ...(V > 1 ? ['<field x="-2"/>'] : [])]) + lista('colItems', colXml)
    + lista('pageFields', fil.map((x) => { const q = todos.find((t) => t.uso && t.uso.x === x); return `<pageField fld="${q.pos}"${q.unico != null ? ` item="${q.unico}"` : ''} hier="-1"/>`; }))
    + lista('dataFields', dados) + '<pivotTableStyleInfo name="' + estiloDoExcel(r.din.est) + '" showRowHeaders="1" showColHeaders="1" showRowStripes="' + (r.din.est && r.din.est.fx ? 1 : 0) + '" showColStripes="0" showLastColumn="1"/>' + lista('filters', filtros) + '</pivotTableDefinition>';

  /* ---- a memória e os registros ---- */
  for (let i = 0; i < linhas.length; i++) rel.push('<r>' + campos.map((q) => { const x = q.vals[i]; return q.idx ? `<x v="${q.idx.get(chaveItem(typeof x === 'string' && !x.trim() ? null : x))}"/>` : itemXml(x, q.data); }).join('') + '</r>');
  const fonte = nomeTabela ? `<worksheetSource name="${e(nomeTabela)}"/>` : `<worksheetSource ref="${textoFaixa({ l1: f.d0 - 1, c1: f.campos[0].col, l2: f.dN, c2: f.campos[f.campos.length - 1].col })}" sheet="${e(c.abas[f.id].nome)}"/>`;
  const cache = `${XML_CAB}<pivotCacheDefinition xmlns="${NS}" xmlns:r="${NS_R}" r:id="rId1" refreshOnLoad="1" refreshedBy="Vértice Docs" refreshedDate="46000" createdVersion="6" refreshedVersion="6" minRefreshableVersion="3" recordCount="${linhas.length}"><cacheSource type="worksheet">${fonte}</cacheSource><cacheFields count="${todos.length + calcs.length}">`
    + campos.map((q) => `<cacheField name="${e(q.n)}" numFmtId="${q.data ? 14 : 0}">${q.xml}${q.grupoXml || ''}</cacheField>`).join('') + extras.map((q) => `<cacheField name="${e(q.n)}" numFmtId="0" databaseField="0">${q.xml}</cacheField>`).join('') + calcs.map((q) => `<cacheField name="${e(q.n)}" numFmtId="0" formula="${e(q.xl)}" databaseField="0"/>`).join('') + `</cacheFields>${calcI.length ? `<calculatedItems count="${calcI.length}">${calcI.join('')}</calculatedItems>` : ''}<extLst><ext uri="{725AE2AE-9491-48be-B2B4-4EB974FC3084}" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main"><x14:pivotCacheDefinition pivotCacheId="${cacheId}"/></ext></extLst></pivotCacheDefinition>`;
  /* para os botões (segNovasXlsx.js): os itens de cada campo, na ordem, com a posição na memória */
  const segs = new Map(todos.filter((q) => q.uso).map((q) => [rotuloCampo(q.uso.x), { nome: q.n, itens: q.itens.map((o) => ({ k: o.k, x: o.x, s: !q.fora.has(o.k) })) }]));
  const datas = new Map(campos.filter((q) => q.cp.data).map((q) => { const [a, b] = q.vals.some((v) => typeof v === 'number') ? faixaDe({ vals: q.vals.filter((v) => typeof v === 'number') }) : [1, 2], p = per.find((x) => x.n === q.cp.n); return [q.cp.n, { nome: q.n, min: a, max: b - 1, de: p && p.de, ate: p && p.ate }]; })); /* para a linha do tempo (tempoXlsx.js) */
  return { cache, tabela, segs, datas, registros: `${XML_CAB}<pivotCacheRecords xmlns="${NS}" xmlns:r="${NS_R}" count="${linhas.length}">${rel.join('')}</pivotCacheRecords>` };
}
/* o nome de um valor não pode ser igual ao de um campo (regra do Excel): ganha um espaço no fim, como o Excel ensina a fazer */
function nomeLivre(n, usados) { let x = n; while (usados.has(x.toLowerCase())) x += ' '; usados.add(x.toLowerCase()); return x; }

/** v0.6.234: Map(ref → grupo) das tabelas dinâmicas ligadas pelos mesmos botões: { campos, contas, fx, ag } juntos. Grupos ou contas que não combinam: sem grupo. */
function grupoDasLigadas(c, lista) {
  const pai = new Map(lista.map((x) => [x.ref, x.ref])), achar = (x) => { while (pai.get(x) !== x) x = pai.get(x); return x; }, out = new Map();
  for (const id of c.ordem) for (const s of c.abas[id].seg || []) { const rs = refsDoSeg(s).filter((x) => pai.has(x)); for (const x of rs.slice(1)) pai.set(achar(x), achar(rs[0])); }
  const por = new Map(); for (const x of lista) { const g = achar(x.ref); if (!por.has(g)) por.set(g, []); por.get(g).push(x); }
  for (const l of por.values()) {
    if (l.length < 2) continue;
    const campos = [], calc = [], fx = {}, ag = {}, ic = {}; let ok = true;
    for (const { r } of l) {
      const e2 = r.est; for (const x of [...e2.fil, ...e2.col, ...e2.lin, ...e2.ocu, ...e2.per]) { const y = { n: x.n, ...(x.g ? { g: x.g } : {}) }; if (!campos.some((q) => mesmoCampo(q, y))) campos.push(y); }
      for (const x of r.din.calc) { const y = calc.find((q) => q.n === x.n); if (!y) calc.push(x); else if (y.f !== x.f) ok = false; }
      for (const [de, para] of [[r.din.fx, fx], [r.din.ag, ag], [r.din.ic, ic]]) for (const n of Object.keys(de || {})) { if (para[n] && JSON.stringify(para[n]) !== JSON.stringify(de[n])) ok = false; para[n] = de[n]; }
    }
    for (const x of campos) { const gs = campos.filter((y) => y.n === x.n).map((y) => y.g || ''); if (gs.length > 1 && !gs.every((g) => g === '' || g === 'gi') && gs.some((g) => ['', 'fx', 'gi'].includes(g))) ok = false; } /* por dia numa e por mês na outra: não cabe na mesma memória */
    if (!ok) continue;
    const g = { campos, fx, ag, ic, contas: prepararContas(calc, l[0].r.fonte.campos.map((x) => x.n)) }; for (const x of l) out.set(x.ref, g);
  }
  return out;
}

/** Põe as tabelas dinâmicas nas partes já montadas (arquivos: [{ nome, dados }]). Devolve quantas foram; ligs (Map) recebe, por aba, o que a segmentação precisa. */
export function gravarDinamicas(arquivos, c, motor, lista, ligs = new Map()) {
  if (!lista.length) return 0;
  const por = new Map(arquivos.map((x) => [x.nome, x])), novo = (nome, dados) => { const x = { nome, dados }; arquivos.push(x); por.set(nome, x); };
  const wb = por.get('xl/workbook.xml'), relsWb = por.get('xl/_rels/workbook.xml.rels'), tipos = por.get('[Content_Types].xml'), ests = String(por.get('xl/styles.xml').dados);
  const tabs = new Set(); for (const [n, x] of por) if (/^xl\/tables\/[^/]+\.xml$/.test(n)) { const m = /<table\b([^>]*)>/.exec(String(x.dados)); if (m) tabs.add(atributos(m[1]).displayName); }
  const nfs = new Map([[...Object.entries(PRONTOS)].map(([i, f]) => [f, +i])].flat()); for (const m of ests.matchAll(/<numFmt\b([^>]*?)\/>/g)) { const a = atributos(m[1]); if (a.formatCode != null && !nfs.has(a.formatCode)) nfs.set(a.formatCode, +a.numFmtId); }
  let maior = 0; for (const m of String(wb.dados).matchAll(/<pivotCache\b[^>]*?cacheId="(\d+)"/g)) maior = Math.max(maior, +m[1]);
  let n = 0; const livre = (p) => { let i = 1; while (por.has(p(i))) i++; return i; };
  const caches = [], ov = [], rw = [], feitas = new Map(), grupos = grupoDasLigadas(c, lista);
  const ligarNaAba = (ia, nt) => {
    const rs = `xl/worksheets/_rels/sheet${ia + 1}.xml.rels`, um = `<Relationship Id="rIdDin${nt}" Type="${REL}pivotTable" Target="../pivotTables/pivotTable${nt}.xml"/>`;
    if (por.has(rs)) por.get(rs).dados = String(por.get(rs).dados).replace('</Relationships>', um + '</Relationships>'); else novo(rs, `${XML_CAB}<Relationships xmlns="${REL_PKG}">${um}</Relationships>`);
  };
  for (const { ia, ref, k, r } of lista) {
    const nomeT = 'Tabela dinâmica' + (ia + 1) + (k ? '_' + k : '');
    const nt = livre((i) => `xl/pivotTables/pivotTable${i}.xml`), nc = livre((i) => `xl/pivotCache/pivotCacheDefinition${i}.xml`), nr = livre((i) => `xl/pivotCache/pivotCacheRecords${i}.xml`);
    const src = r.din.src, tab = src.k != null && c.tabelas && c.tabelas[src.k];
    const op = { cacheId: maior + 1, nome: nomeT, nomeTabela: tab && tabs.has(tab.nome) ? tab.nome : null, nfId: (f) => nfs.get(f) || 0 }, grupo = grupos.get(ref);
    let x = null;
    if (grupo) { /* v0.6.234: ligadas pelos mesmos botões: uma memória só para todas (regra do Excel). Se alguma sair diferente, cada uma fica com a sua */
      const f1 = feitas.get(grupo); try { x = partesDaDinamica(c, motor, r, { ...op, cacheId: f1 ? f1.cacheId : op.cacheId, juntos: grupo }); } catch { x = null; }
      if (x && f1 && x.cache === f1.cache && x.registros === f1.registros) {
        const pT = `xl/pivotTables/pivotTable${nt}.xml`; novo(pT, x.tabela); novo(relsDe(pT), `${XML_CAB}<Relationships xmlns="${REL_PKG}"><Relationship Id="rId1" Type="${REL}pivotCacheDefinition" Target="../pivotCache/pivotCacheDefinition${f1.nc}.xml"/></Relationships>`); ov.push([pT, 'pivotTable']); ligarNaAba(ia, nt);
        ligs.set(ref, { tab: ia + 1, nome: nomeT, cacheId: f1.cacheId, segs: x.segs, datas: x.datas }); n++; continue;
      }
      if (x && !f1) feitas.set(grupo, { cacheId: op.cacheId, cache: x.cache, registros: x.registros, nc }); else x = null;
    }
    if (!x) x = partesDaDinamica(c, motor, r, op);
    maior++;
    ligs.set(ref, { tab: ia + 1, nome: nomeT, cacheId: maior, segs: x.segs, datas: x.datas });
    const pT = `xl/pivotTables/pivotTable${nt}.xml`, pC = `xl/pivotCache/pivotCacheDefinition${nc}.xml`, pR = `xl/pivotCache/pivotCacheRecords${nr}.xml`, rels = (t, alvo) => `${XML_CAB}<Relationships xmlns="${REL_PKG}"><Relationship Id="rId1" Type="${REL}${t}" Target="${alvo}"/></Relationships>`;
    novo(pT, x.tabela); novo(relsDe(pT), rels('pivotCacheDefinition', `../pivotCache/pivotCacheDefinition${nc}.xml`));
    novo(pC, x.cache); novo(relsDe(pC), rels('pivotCacheRecords', `pivotCacheRecords${nr}.xml`)); novo(pR, x.registros);
    ov.push([pT, 'pivotTable'], [pC, 'pivotCacheDefinition'], [pR, 'pivotCacheRecords']);
    const id = `rIdDin${nc}`; rw.push(`<Relationship Id="${id}" Type="${REL}pivotCacheDefinition" Target="pivotCache/pivotCacheDefinition${nc}.xml"/>`); caches.push(`<pivotCache cacheId="${maior}" r:id="${id}"/>`);
    ligarNaAba(ia, nt);
    n++;
  }
  relsWb.dados = String(relsWb.dados).replace('</Relationships>', rw.join('') + '</Relationships>');
  tipos.dados = String(tipos.dados).replace('</Types>', ov.map(([p, t]) => `<Override PartName="/${p}" ContentType="${CT}${t}+xml"/>`).join('') + '</Types>');
  const w = String(wb.dados);
  wb.dados = /<pivotCaches>/.test(w) ? w.replace('</pivotCaches>', caches.join('') + '</pivotCaches>') : w.replace(/(<(?:smartTagPr|smartTagTypes|webPublishing|fileRecoveryPr|webPublishObjects|extLst)\b|<\/workbook>)/, `<pivotCaches>${caches.join('')}</pivotCaches>$1`);
  return n;
}

/* ============================== ler ============================== */
const simNao = (v, padrao) => (v == null ? padrao : v === '1' || v === 'true');
const erroSe = (m) => { throw Object.assign(new Error(m), { motivo: m }); };

/** Lê as tabelas dinâmicas do arquivo e põe aba.din nas que dá para mudar aqui. Devolve { total, editaveis, motivos: Map(motivo → n) }. */
export async function lerDinamicas(zip, folhas, relsWb, conteudo, lerRels, relsParte, estilosXml) {
  const res = { total: 0, editaveis: 0, motivos: new Map(), segs: new Map(), tempos: new Map() };
  const feitas = [], ligar = (mapa, x, ref, q) => { const a = mapa.get(x.nome); mapa.set(x.nome, a ? { ...a, tb: [...(a.tb || []), ref] } : { din: ref, ...q }); }; /* v0.6.234 */
  const ligadas = []; /* segmentações e linhas do tempo de tabela dinâmica: { nome, campo, tempo, tabular, pts: [{ tabId, name }] } */
  for (const r of relsWb.values()) if (/(slicer|timeline)Cache$/i.test(r.tipo) && r.alvo) { const x = (await zip.texto(r.alvo)) || '', a = (/<(?:\w+:)?(?:slicer|timeline)CacheDefinition\b([^>]*)>/.exec(x) || [])[1], pts = tags(tag(x, 'pivotTables')?.dentro || '', 'pivotTable').map((t) => t.a); if (a && pts.length) { const q = atributos(a); ligadas.push({ nome: q.name, campo: q.sourceName, tempo: /timeline/i.test(r.tipo), tabular: /<(?:\w+:)?tabular\b/.test(x), pts, per: /timeline/i.test(r.tipo) ? periodoDaMemoria(x) : null }); } }
  const nfs = new Map(Object.entries(PRONTOS).map(([i, f]) => [+i, f])); for (const t of tags(estilosXml || '', 'numFmt')) nfs.set(+t.a.numFmtId, t.a.formatCode);
  const motor = { valor: (id, l, cc) => valorGuardado(conteudo.abas[id].cel[chave(l, cc)]) };
  for (let fi = 0; fi < folhas.length; fi++) {
    const aba = conteudo.abas['a' + (fi + 1)], ps = [...(folhas[fi].rels || new Map()).values()].filter((r) => /pivotTable$/.test(r.tipo) && r.alvo); if (!aba || !ps.length) continue;
    for (const p of ps) {
      const x = await zip.texto(p.alvo), pt = tag(x || '', 'pivotTableDefinition'); if (!pt) continue;
      res.total++;
      let area = null; const primeira = aba.din, nk = primeira && (/_(d\d+)$/.exec(pt.a.name || '') || [])[1], k = primeira ? (nk && !(aba.dins || []).some((d) => d.k === nk) ? nk : chaveNova(aba)) : null; /* v0.6.233: da segunda em diante, em aba.dins (a primeira volta para o lugar no fim) */
      try {
        const loc = tag(pt.dentro, 'location'), f = loc && lerEndereco(loc.a.ref); if (!f) erroSe('sem endereço no arquivo');
        area = { l1: f.l1, c1: f.c1, l2: f.l2, c2: f.c2 };
        const nP = tags(tag(pt.dentro, 'pageFields')?.dentro || '', 'pageField').length;
        if (nP && +(loc.a.colPageCount || 1) > 1) erroSe('filtros lado a lado');
        if (nP) area = { ...area, l1: f.l1 - 1 - nP, c2: Math.max(f.c2, f.c1 + 1) };
        if (area.l1 < 0) erroSe('filtros fora do lugar');
        const todasMinhas = ligadas.filter((x) => x.pts.some((t) => t.name === pt.a.name && String(t.tabId) === String(folhas[fi].sid)));
        const minhas = todasMinhas.filter((x) => !x.tempo), tempos = todasMinhas.filter((x) => x.tempo);
        if (tempos.some((x) => x.per === undefined)) erroSe('tem linha do tempo com um filtro que o Vértice não tem');
        if (minhas.some((x) => !x.tabular)) erroSe('ligada a banco de dados ou a outro arquivo');
        const rc = [...lerRels(await zip.texto(relsParte(p.alvo)), p.alvo).values()].find((r) => /pivotCacheDefinition$/.test(r.tipo));
        const cx = rc && rc.alvo && (await zip.texto(rc.alvo)); if (!cx) erroSe('sem os dados de origem');
        const din = lerUma(conteudo, motor, pt, cx, nfs, minhas.map((x) => x.campo), tempos), botoes = din.botoes, datas = din.datas; delete din.botoes; delete din.datas; din.em = { l: area.l1, c: area.c1 }; din.area = area; din.larg = {}; din.xl = { p: p.alvo };
        aba.din = din;
        const r = comFechados(conteudo, motor, din); delete aba.din.fechK;
        if (r.erro) { delete aba.din; erroSe('a lista de origem não foi achada'); }
        aba.din = { ...r.din, area, larg: {}, em: din.em, xl: { p: p.alvo } };
        if (mesmoCorpo(aba, r) && r.cels.size <= 20000) { pintar(conteudo, aba, r); const q = faixaDoGrafico(r); if (q) aba.din.graf = q; }
        const ref = refDin(aba.id, k); minhas.forEach((x, i) => ligar(res.segs, x, ref, botoes[i])); tempos.forEach((x, i) => ligar(res.tempos, x, ref, { n: datas[i] })); feitas.push({ aba, k, area, com: todasMinhas });
        if (primeira) { aba.dins = [...(aba.dins || []), { ...aba.din, k }]; aba.din = primeira; }
        res.editaveis++;
      } catch (er) {
        const m = er.motivo || 'formato que o Vértice ainda não lê'; if (primeira) aba.din = primeira; else delete aba.din;
        res.motivos.set(m, (res.motivos.get(m) || 0) + 1);
        (aba.dinNao || (aba.dinNao = [])).push({ ...(area || {}), m });
      }
    }
  }
  /* v0.6.234: botões ligados a mais de uma: ou todas abrem no painel, ou nenhuma (o filtro vale para todas) */
  for (let mexeu = true; mexeu;) {
    mexeu = false;
    for (const x of ligadas) {
      if (x.pts.length < 2 || x.saiu) continue; const mapa = x.tempo ? res.tempos : res.segs, q = mapa.get(x.nome); if (!q || refsDoSeg(q).length === x.pts.length) continue;
      x.saiu = true; mapa.delete(x.nome); mexeu = true;
      for (const y of feitas.filter((z) => !z.saiu && z.com.includes(x))) { y.saiu = true; res.editaveis--; const m = 'tem botões ligados também a uma tabela dinâmica que o Vértice não abre', ref = refDin(y.aba.id, y.k), d = y.k ? y.aba.dins.find((z) => z.k === y.k) : y.aba.din; despintar(y.aba, d); if (y.k) { y.aba.dins = y.aba.dins.filter((z) => z.k !== y.k); if (!y.aba.dins.length) delete y.aba.dins; } else delete y.aba.din; (y.aba.dinNao || (y.aba.dinNao = [])).push({ ...y.area, m }); res.motivos.set(m, (res.motivos.get(m) || 0) + 1);
        for (const mp of [res.segs, res.tempos]) for (const [n, z] of [...mp]) if (ligadoA(z, ref)) mp.delete(n); }
    }
  }
  return res;
}
/** Itens fechados no Excel (por item) viram grupos fechados aqui (por caminho). */
function comFechados(c, motor, din) {
  const fk = din.fechK || []; const base = { ...din }; delete base.fechK;
  let r = calcularDinamica(c, motor, base); if (r.erro || !fk.some((x) => x && x.length)) return r;
  const lin = r.est.lin.map((f, i) => { const ks = new Set(fk[i] || []); if (!ks.size) return f; const ps = r.est.ordemL.filter((o) => o.grupo && o.d === i && ks.has(o.p.split(SEP).pop())).map((o) => o.p); return ps.length ? { ...f, fech: ps } : f; });
  r = calcularDinamica(c, motor, { ...r.din, lin }); return r;
}
/** Desfaz pintar: as células voltam ao estilo do arquivo. */
function despintar(aba, d) { const s = d && d.xl && d.xl.s; if (s) for (const k of Object.keys(s)) if (aba.cel[k]) { aba.cel[k] = { ...aba.cel[k], s: s[k] }; if (!s[k]) delete aba.cel[k].s; } }
/** O resumo é igual ao daqui: ganha as cores do app (o estilo de antes fica guardado e volta ao salvar). */
function pintar(c, aba, r) {
  const s = {}, cache = new Map();
  for (const [k, x] of r.cels) {
    const at = aba.cel[k] || {}, d = estiloDin(x, aba.din.est), t = JSON.stringify(d) + '|' + (at.s || 0); let n = cache.get(t);
    if (n === undefined) { const ant = estiloDe(c, at), q = indiceEstilo(c.estilos, { ...ant, ...d, ...(ant.nf ? { nf: ant.nf } : {}) }); c.estilos = q.estilos; n = q.s; cache.set(t, n); }
    if (n === (at.s || 0)) continue;
    s[k] = at.s || 0; aba.cel[k] = { ...at, s: n };
  }
  aba.din.xl = { ...aba.din.xl, igual: 1, s };
}

function lerUma(c, motor, pt, cx, nfs, comBotoes = [], tempos = []) {
  const cd = tag(cx, 'pivotCacheDefinition'), cs = tag(cx, 'cacheSource');
  if (!cd || !cs || cs.a.type !== 'worksheet') erroSe('ligada a banco de dados ou a outro arquivo');
  if (/<cacheHierarchies\b/.test(cx)) erroSe('ligada a banco de dados ou a outro arquivo');
  /* a origem */
  const ws = tag(cs.dentro, 'worksheetSource'); if (!ws || ws.a['r:id']) erroSe('ligada a banco de dados ou a outro arquivo');
  let src = null;
  const daFaixa = (nomeAba, ref) => {
    const id = c.ordem.find((x) => c.abas[x].nome.toLowerCase() === String(nomeAba || '').toLowerCase()); if (!id) return null;
    let f = lerEndereco(ref); const m = !f && /^\$?([A-Z]+):\$?([A-Z]+)$/i.exec(ref);
    if (m) { let ult = 0; const c1 = numCol(m[1]), c2 = numCol(m[2]); for (const k of Object.keys(c.abas[id].cel)) { const p = lerChave(k); if (p && p.c >= c1 && p.c <= c2 && p.l > ult && !vazio(valorGuardado(c.abas[id].cel[k]))) ult = p.l; } f = { l1: 0, c1, l2: ult, c2 }; }
    if (!f) return null;
    let livre = true; for (let cc = f.c1; cc <= f.c2 && livre; cc++) if (!vazio(motor.valor(id, f.l2 + 1, cc))) livre = false;
    return { aba: id, l1: f.l1, c1: f.c1, l2: f.l2, c2: f.c2, ...(livre ? { cresce: 1 } : {}) };
  };
  if (ws.a.name) { const k = ws.a.name.toLowerCase(), t = c.tabelas && c.tabelas[k]; if (t) src = { k, ult: { aba: t.aba, l1: t.l1, c1: t.c1, l2: t.l2, c2: t.c2 } }; else { const n = c.nomes && c.nomes[k], q = n && lerEndereco(n.ref); if (q && q.aba) src = daFaixa(q.aba, textoFaixa(q)); } } else src = daFaixa(ws.a.sheet, ws.a.ref || '');
  if (!src) erroSe('a lista de origem não foi achada');
  const r0 = calcularDinamica(c, motor, { src }); if (r0.erro) erroSe('a lista de origem não foi achada');
  /* os campos da memória ↔ os da lista */
  const cf = tags(tag(cx, 'cacheFields')?.dentro || '', 'cacheField').map((x) => ({ n: x.a.name || '', formula: x.a.formula, banco: simNao(x.a.databaseField, true), si: tag(x.dentro, 'sharedItems'), fg: tag(x.dentro, 'fieldGroup') }));
  const banco = cf.filter((x) => x.banco), cs2 = r0.fonte.campos, porPos = banco.length === cs2.length;
  cf.forEach((x) => { if (x.banco) { const i = banco.indexOf(x), q = porPos ? cs2[i] : cs2.find((y) => y.n.toLowerCase() === x.n.replace(/\s+/g, ' ').trim().toLowerCase()); x.campo = q ? q.n : null; } });
  /* v0.6.233: os campos calculados, com a conta em português e os nomes daqui */
  const noApp = new Map(cf.map((x) => [x.n, x.campo])), usadosC = new Set(cs2.map((x) => x.n.toLowerCase())), calc = [];
  for (const x of cf) if (x.formula != null && !x.banco) { const b = x.n.replace(/\s+/g, ' ').trim() || 'Campo'; let n = b; for (let i = 2; usadosC.has(n.toLowerCase()); i++) n = b + ' ' + i; usadosC.add(n.toLowerCase()); x.campo = n; x.calc = 1; noApp.set(x.n, n); }
  for (const x of cf) if (x.calc) { const q = lerConta(x.formula, cf.filter((y) => y !== x).map((y) => y.n), true, (n) => noApp.get(n) || n); if (q.erro) erroSe('tem campo calculado com uma conta que o Vértice não tem'); calc.push({ n: x.campo, f: q.pt }); }
  if ([...prepararContas(calc, cs2.map((x) => x.n)).values()].some((x) => x.erro)) erroSe('tem campo calculado com uma conta que o Vértice não tem');
  /* e as linhas do tempo: o período de cada data (o filtro "entre" da tabela dinâmica é o delas) */
  const datas = tempos.map((t) => { const x = cf.find((y) => y.n === t.campo); if (!x || !x.campo) erroSe('tem linha do tempo de um campo que não existe mais'); return x; }), per = tempos.flatMap((t, i) => (t.per ? [{ n: datas[i].campo, ...t.per }] : []));
  const filtros = filtrosDoArquivo(pt.dentro).filter((q) => !(datas.includes(cf[+q.a.fld]) && q.a.type === 'dateBetween')); /* os de rótulo e de valor: no fim (v0.6.234) */
  if (cf.some((x) => x.formula != null && x.banco)) erroSe('tem campo calculado fora do padrão do Excel');
  const grupo = (x) => { const rp = x.fg && tag(x.fg.dentro, 'rangePr'); if (x.fg && /<discretePr\b/.test(x.fg.dentro)) return 'gi'; return rp ? rp.a.groupBy || 'range' : null; };
  const valores = (x, g) => {
    const xml = g ? tag(x.fg.dentro, 'groupItems')?.dentro : x.si && x.si.dentro, out = [];
    let i = 0; for (const m of String(xml || '').matchAll(/<(?:\w+:)?(s|n|d|b|e|m)\b([^>]*?)\/?>/g)) {
      const v = desescapar(atributos(m[2]).v || '');
      if (g === 'range') { out.push('n' + (i - 1)); i++; continue; }
      if (g && g !== 'gi') { out.push(g === 'years' ? (/^\d+$/.test(v) ? 'n' + v : null) : i >= 1 && i <= (g === 'months' ? 12 : 4) ? 'n' + i : null); i++; continue; }
      out.push(chaveItem(m[1] === 'm' ? null : m[1] === 'n' ? +v : m[1] === 'd' ? daIso(v) : m[1] === 'b' ? v === '1' || v === 'true' : m[1] === 'e' ? erroPorCodigo(v) : v));
    }
    return out;
  };
  const pf = tags(tag(pt.dentro, 'pivotFields')?.dentro || '', 'pivotField'), fx = {}, ag = {};
  /* v0.6.234: faixas de números e itens agrupados à mão */
  const guardarFaixa = (x, base) => { const a = tag(x.fg.dentro, 'rangePr').a, si = valores(x, null).filter((k) => /^n/.test(k)).map((k) => +k.slice(1)), at = (base.si && base.si.a) || {}, d = { de: a.startNum != null ? +a.startNum : at.minValue != null ? +at.minValue : Math.min(...si), ate: a.endNum != null ? +a.endNum : at.maxValue != null ? +at.maxValue : Math.max(...si), por: +(a.groupInterval || 1) }; if (![d.de, d.ate, d.por].every(Number.isFinite) || d.por <= 0 || d.ate <= d.de) erroSe('tem números agrupados em faixas de um jeito que o Vértice não tem'); fx[base.campo] = d; };
  const guardarGrupos = (x, base) => {
    if (!base.banco || !base.campo) erroSe('tem itens agrupados à mão em mais de um nível');
    const de = valores(base, null), para = tags(tag(x.fg.dentro, 'discretePr')?.dentro || '', 'x').map((y) => +(y.a.v || 0)), ks = valores(x, 'gi'), nomes = [...String(tag(x.fg.dentro, 'groupItems')?.dentro || '').matchAll(/<(?:\w+:)?(s|n|d|b|e|m)\b([^>]*?)\/?>/g)].map((m) => desescapar(atributos(m[2]).v || '')), por = new Map();
    if (!de.length || para.length < de.length) erroSe('tem itens agrupados à mão'); de.forEach((k, i) => { if (!por.has(para[i])) por.set(para[i], []); por.get(para[i]).push(k); });
    ag[base.campo] = [...por].filter(([i, l]) => !(l.length === 1 && l[0] === ks[i])).map(([i, l]) => ({ t: nomes[i], ks: l })); if (!ag[base.campo].length) delete ag[base.campo];
  };
  const umCampo = (i, z) => {
    const x = cf[i], p = pf[i]; if (!x || !p) erroSe('formato que o Vértice ainda não lê');
    const g = grupo(x); let base = x;
    if (g) { if (!GR_APP[g] && g !== 'gi' && g !== 'range') erroSe('tem data agrupada por dia ou por hora'); base = cf[+(x.fg.a.base ?? i)] || x; if (g === 'range') guardarFaixa(x, base); if (g === 'gi') guardarGrupos(x, base); }
    if (!base.campo) erroSe('um campo não existe mais na lista de origem');
    const ks = valores(x, g), its = tags(tag(p.dentro, 'items')?.dentro || '', 'item').filter((t) => !t.a.t || t.a.t === 'data'), f = { n: base.campo, ...(g ? { g: g === 'range' ? 'fx' : GR_APP[g] || g } : {}) };
    const fora = its.filter((t) => simNao(t.a.h, false) && t.a.x != null).map((t) => ks[+t.a.x]).filter((k) => k != null);
    if (fora.length) f.fora = [...new Set(fora)];
    if (z !== 'fil') { const v = /<autoSortScope\b/.test(p.dentro), d = p.a.sortType === 'descending'; if (v) f.ord = d ? 'maior' : 'menor'; else if (d) f.ord = 'za'; }
    return { f, fech: its.filter((t) => t.a.sd === '0' || t.a.sd === 'false').map((t) => ks[+t.a.x]).filter((k) => k != null), its, ks, sub: simNao(p.a.defaultSubtotal, true) };
  };
  /* v0.6.260: os itens calculados: cada um é um item de um campo; a conta de uma célula só (que o Excel também guarda ali) não dá */
  const ic = {}; for (const x of tags(tag(cx, 'calculatedItems')?.dentro || '', 'calculatedItem')) {
    const rs = tags(tag(x.dentro, 'references')?.dentro || '', 'reference'), i = rs.length === 1 ? +rs[0].a.field : NaN, y = cf[i], xs = rs.length === 1 ? tags(rs[0].dentro, 'x') : [], nomes = y && y.si ? [...y.si.dentro.matchAll(/<(?:\w+:)?(s|n|d|b|e|m)\b([^>]*?)\/?>/g)].map((m) => desescapar(atributos(m[2]).v || '').trim()) : [], t = xs.length === 1 ? nomes[+(xs[0].a.v || 0)] : null;
    if (!y || !y.campo || y.fg || !t) erroSe('tem item calculado de um jeito que o Vértice não tem');
    const q = lerConta(String(x.a.formula || '').replace(/(?:'(?:[^']|'')*'|[\p{L}_][\p{L}\p{N}_.]*)\[(?:'((?:[^']|'')*)'|([^\]]*))\]/gu, (_, a, b) => "'" + (a ?? b.replace(/'/g, "''")) + "'"), nomes.filter((n) => n && n !== t), true); if (q.erro) erroSe('tem item calculado com uma conta que o Vértice não tem');
    (ic[y.campo] || (ic[y.campo] = [])).push({ t, f: q.pt });
  }
  const eixo = (t) => tags(tag(pt.dentro, t)?.dentro || '', 'field').map((x) => +x.a.x);
  const eL = eixo('rowFields'), eC = eixo('colFields'), dados = tags(tag(pt.dentro, 'dataFields')?.dentro || '', 'dataField');
  const vl = eL.includes(-2); if (vl && eL[eL.length - 1] !== -2) erroSe('tem os valores antes de outro campo em Linhas'); if (eC.includes(-2) && eC[eC.length - 1] !== -2) erroSe('tem os valores antes de outro campo em Colunas');
  const lin = eL.filter((i) => i !== -2).map((i) => umCampo(i, 'lin')), col = eC.filter((i) => i !== -2).map((i) => umCampo(i, 'col'));
  const fil = tags(tag(pt.dentro, 'pageFields')?.dentro || '', 'pageField').map((x) => {
    const q = umCampo(+x.a.fld, 'fil'); if (x.a.item == null) return q.f;
    const it = q.its[+x.a.item], so = it && q.ks[+it.a.x], todos = [...new Set(q.ks.filter((k) => k != null))];
    return { ...q.f, fora: todos.filter((k) => k !== so) };
  });
  const val = dados.map((x) => {
    const q = cf[+x.a.fld], fn = FN_APP[x.a.subtotal || 'sum']; if (!q || !q.campo) erroSe('um campo não existe mais na lista de origem');
    if (!fn) erroSe('usa uma conta que o Vértice não tem (desvio, produto...)');
    const s = x.a.showDataAs || 'normal', s14 = (/\bpivotShowAs="([^"]*)"/.exec(x.dentro || '') || [])[1], jp = s14 ? PCT14_APP[s14] : PCT_APP[s]; if (!jp && (s14 || s !== 'normal')) erroSe('mostra os valores de um jeito que o Vértice não tem');
    let como = jp ? { p: jp } : {}; const pede = jp && comoDe(jp)[3];
    if (pede) { /* v0.6.303: o campo e o item base */
      const i = +(x.a.baseField || 0), b = [...eL.filter((y) => y !== -2).map((y, k) => [y, lin[k]]), ...eC.filter((y) => y !== -2).map((y, k) => [y, col[k]])].find((y) => y[0] === i); if (!b) erroSe('compara com um campo que não está em Linhas nem em Colunas');
      como = { ...como, pb: { n: b[1].f.n, ...(b[1].f.g ? { g: b[1].f.g } : {}) } }; if (pede === 'item') { const bi = +(x.a.baseItem || 0), it = b[1].its[bi]; como.pi = bi === ANTES ? '<' : bi === DEPOIS ? '>' : it && b[1].ks[+it.a.x]; if (como.pi == null) erroSe('compara com um item que não existe mais'); }
    }
    const nfP = jp && (formatoDoComo(jp) || null);
    if (q.calc) return { v: { n: q.campo, fn: 'soma', ...como, nf: nfs.get(+x.a.numFmtId) || nfP || 'General' }, nome: (x.a.name || '').trim() };
    return { v: { n: q.campo, fn, ...como, nf: nfs.get(+x.a.numFmtId) || nfP || 'General' }, nome: (x.a.name || '').trim() };
  });
  /* v0.6.234: os filtros de rótulo e de valor vão para o campo deles, que precisa estar em Linhas ou Colunas */
  const eixosF = new Map([...eL.map((i, j) => [i, lin[j]]), ...eC.filter((i) => i !== -2).map((i, j) => [i, col[j]])]);
  for (const q of filtros) {
    const alvo = eixosF.get(+q.a.fld) || (/^(date|today|yest|tomo|this|last|next|year|[MQ]\d)/.test(q.a.type) ? [...eixosF].filter(([i]) => cf[i].fg && +(cf[i].fg.a.base ?? i) === +q.a.fld).map((z) => z[1])[0] : undefined), filt = filtroDoXml(q, (i) => (val[i] ? `${val[i].v.n}|${val[i].v.fn}` : null)); if (!alvo || !filt || (alvo.f.g && filt.t === 'rot' && !['gi'].includes(alvo.f.g))) erroSe('tem filtro de rótulo, de valor ou de data que o Vértice não tem');
    if (alvo.f.fora || alvo.f.filt) erroSe('tem mais de um filtro no mesmo campo'); alvo.f.filt = filt;
  }
  const nomes = nomesDosValores(val.map((x) => x.v)); val.forEach((x, i) => { if (x.nome && x.nome.toLowerCase() !== nomes[i].toLowerCase()) x.v.r = x.nome; });
  const comNiveis = [...lin.slice(0, -1), ...col.slice(0, -1)], op = vl ? { vl: 1 } : {};
  if (comNiveis.length && comNiveis.every((x) => !x.sub)) op.sub = false;
  if (!simNao(pt.a.rowGrandTotals, true)) op.gc = false; if (!simNao(pt.a.colGrandTotals, true)) op.gl = false;
  /* os campos com botões (segmentação): o filtro deles vale mesmo fora das áreas */
  const nasAreas = [...fil, ...col.map((x) => x.f), ...lin.map((x) => x.f)], ocu = [], botoes = comBotoes.map((n) => {
    const i = cf.findIndex((x) => x.n === n); if (i < 0) erroSe('tem segmentação de um campo que não existe mais');
    const { f } = umCampo(i, 'fil'); if (f.fora && !nasAreas.some((x) => mesmoCampo(x, f)) && !ocu.some((x) => mesmoCampo(x, f))) ocu.push(f);
    return { n: f.n, ...(f.g ? { g: f.g } : {}) };
  });
  const si = tag(pt.dentro, 'pivotTableStyleInfo'), est = si && estiloVindoDoExcel(si.a.name, simNao(si.a.showRowStripes, false));
  return { src, botoes, datas: datas.map((x) => x.campo), ...(calc.length ? { calc } : {}), ...(per.length ? { per } : {}), ...(ocu.length ? { ocu } : {}), ...(Object.keys(fx).length ? { fx } : {}), ...(Object.keys(ag).length ? { ag } : {}), ...(Object.keys(ic).length ? { ic } : {}), ...(est ? { est } : {}), fil, col: col.map((x) => x.f), lin: lin.map((x) => x.f), val: val.map((x) => x.v), op, tit: cs2.map((x) => x.n), fechK: lin.map((x) => x.fech) };
}
