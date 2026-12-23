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
import { chaveNova, dinsDaAba, refDin } from '../dinamicasVarias.js'; import { periodoDaMemoria } from './tempoXlsx.js'; import { lerConta, prepararContas } from '../campoCalculado.js'; /* v0.6.233 */
import { SEP, arrumarDin, camposComBotoes, estiloDoExcel, estiloVindoDoExcel, faixaDoGrafico, mesmoCampo, calcularDinamica, chaveItem, estiloDin, itensDoCampo, mesmoCorpo, nomesDosValores, porCima, rotuloCampo } from '../dinamica.js';

const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/';
const REL_PKG = 'http://schemas.openxmlformats.org/package/2006/relationships';
const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const CT = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
const FN_XL = { conta: 'count', media: 'average', maior: 'max', menor: 'min' }, FN_APP = { sum: 'soma', count: 'conta', average: 'media', max: 'maior', min: 'menor' };
const PCT_XL = { tot: 'percentOfTotal', lin: 'percentOfRow', col: 'percentOfCol' }, PCT_APP = { percentOfTotal: 'tot', percentOfRow: 'lin', percentOfCol: 'col' };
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
  for (const v of val) { const q = r.est.contas.get(v.n); if (q && q.erro) return `o campo calculado ${v.n} tem erro na conta`; }
  const src = r.din.src, tab = src.k != null && c.tabelas && c.tabelas[src.k];
  if (tab ? !tab.cab : false) return 'a tabela de origem está sem a linha de títulos';
  for (const cp of f.campos) { const v = motor.valor(f.id, f.d0 - 1, cp.col); if (vazio(v) || (typeof v === 'string' && !v.trim())) return 'a lista de origem tem coluna sem título'; if (ehErro(v)) return 'a lista de origem tem título com erro'; if (!tab && typeof v === 'number' && cp.n !== String(v)) return 'a lista de origem tem data no título'; }
  for (const cp of f.campos) {
    const usos = [...fil, ...col, ...lin, ...ocu].filter((x) => x.n === cp.n); if (!usos.some((x) => x.g)) continue;
    if (usos.some((x) => !x.g)) return `o campo ${cp.n} está por dia e agrupado ao mesmo tempo`;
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
export function partesDaDinamica(c, motor, r, { cacheId, nome, nomeTabela, nfId }) {
  const f = r.fonte, { fil, col, lin, val, ocu, per, contas, nomesV, cols, ordemL, topo, nCab, largura } = r.est, op = r.din.op, linhas = [], rel = [];
  for (let l = f.d0; l <= f.dN; l++) linhas.push(l);
  /* ---- os campos: os da lista e, no fim, os de data agrupada a mais ---- */
  const eixos = [...fil.map((x, i) => ({ x, z: 'Page', i })), ...col.map((x, i) => ({ x, z: 'Col', i })), ...lin.map((x, i) => ({ x, z: 'Row', i })), ...ocu.map((x, i) => ({ x, z: 'Oc', i }))];
  for (const p of per) if (!eixos.some((q) => q.x.n === p.n)) eixos.push({ x: { n: p.n }, z: 'Oc', i: 0 }); /* v0.6.233: a data da linha do tempo leva os itens */
  /* Oc: só nos botões da segmentação */
  const usados = new Set(), campos = f.campos.map((cp) => {
    const cru = String(motor.valor(f.id, f.d0 - 1, cp.col)); let n = cru; for (let i = 2; usados.has(n.toLowerCase()); i++) n = cru + i; usados.add(n.toLowerCase());
    const vals = linhas.map((l) => { const v = motor.valor(f.id, l, cp.col); return v && typeof v === 'object' && !ehErro(v) ? null : v; });
    const us = eixos.filter((q) => q.x.n === cp.n), its = itensDaColuna(vals, cp, us.length > 0);
    return { cp, n, vals, us, ...its };
  });
  const extras = [];
  const faixaDe = (q) => { let mn = Infinity, mx = -Infinity; for (const v of q.vals) { if (v < mn) mn = v; if (v > mx) mx = v; } return [Math.floor(mn), Math.floor(mx) + 1]; };
  const itensGrupo = (g, a, b) => { const meio = g === 'mes' ? MESES_CURTOS.map((t, i) => ['n' + (i + 1), t]) : g === 'tri' ? [1, 2, 3, 4].map((n) => ['n' + n, 'Trim' + n]) : Array.from({ length: dataDe(b - 1).ano - dataDe(a).ano + 1 }, (_, i) => ['n' + (dataDe(a).ano + i), String(dataDe(a).ano + i)]); return [['<', '<' + br(a)], ...meio, ['>', '>' + br(b)]]; };
  const grupoXml = (g, a, b, base, par) => `<fieldGroup${par != null ? ` par="${par}"` : ''} base="${base}"><rangePr groupBy="${GR_XL[g]}" startDate="${iso(a)}" endDate="${iso(b)}"/><groupItems count="${itensGrupo(g, a, b).length}">${itensGrupo(g, a, b).map(([, t]) => `<s v="${e(t)}"/>`).join('')}</groupItems></fieldGroup>`;
  campos.forEach((q, base) => {
    const gs = q.us.filter((u) => u.x.g).sort((a, b) => ['mes', 'tri', 'ano'].indexOf(a.x.g) - ['mes', 'tri', 'ano'].indexOf(b.x.g)); if (!gs.length) return;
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
    let ks = q.grupo ? q.grupo.map(([k], i) => ({ k, x: i })) : itensDoCampo(c, motor, f, x).map(({ k }) => ({ k, x: q.idx.get(k) }));
    if (ord === 'za') { const v = ks.filter((o) => o.k === 'v'); ks = [...ks.filter((o) => o.k !== 'v').reverse(), ...v]; }
    q.itens = ks; q.posItem = new Map(ks.map((o, i) => [o.k, i])); q.fora = fora;
    const reais = ks.filter((o) => o.k !== '<' && o.k !== '>'), ficam = reais.filter((o) => !fora.has(o.k)); q.unico = q.uso.z === 'Page' && fora.size && ficam.length === 1 ? q.posItem.get(ficam[0].k) : null;
  }
  const sub = op.sub !== false, ultimo = { Row: lin.length - 1, Col: col.length - 1, Page: -1 };
  const fldVal = val.map((v) => { const i = campos.findIndex((q) => q.cp.n === v.n); return i >= 0 ? i : calcs.find((q) => q.app === v.n).pos; });
  const camposXml = todos.map((q) => {
    const dado = fldVal.includes(q.pos) && !q.extra ? ' dataField="1"' : '';
    if (!q.uso) return `<pivotField${dado} showAll="0"/>`;
    const { x, z, i } = q.uso, comSub = z === 'Page' || i === ultimo[z] || sub, ord = x.ord || 'az', rot = rotuloCampo(x);
    const fech = new Set(); if (z === 'Row' && x.fech) for (const p of x.fech) fech.add(p.split(SEP).pop());
    if (z === 'Oc') return `<pivotField${rotuloCampo(x) !== q.n ? ` name="${e(rotuloCampo(x))}"` : ''}${dado} showAll="0"><items count="${q.itens.length + 1}">${q.itens.map((o) => `<item${q.fora.has(o.k) ? ' h="1"' : ''} x="${o.x}"/>`).join('')}<item t="default"/></items></pivotField>`;
    const its = q.itens.map((o) => `<item${q.fora.has(o.k) && q.unico == null ? ' h="1"' : ''}${fech.has(o.k) ? ' sd="0"' : ''} x="${o.x}"/>`);
    if (comSub) its.push('<item t="default"/>');
    const porValor = (ord === 'maior' || ord === 'menor') && val.length ? '<autoSortScope><pivotArea dataOnly="0" outline="0" fieldPosition="0"><references count="1"><reference field="4294967294" count="1" selected="0"><x v="0"/></reference></references></pivotArea></autoSortScope>' : '';
    return `<pivotField${rot !== q.n ? ` name="${e(rot)}"` : ''} axis="axis${z}"${dado}${q.fora.size && q.unico == null && z === 'Page' ? ' multipleItemSelectionAllowed="1"' : ''} showAll="0"${z === 'Page' ? '' : ` sortType="${ord === 'za' || ord === 'maior' ? 'descending' : 'ascending'}"`}${comSub ? '' : ' defaultSubtotal="0"'}><items count="${its.length}">${its.join('')}</items>${porValor}</pivotField>`;
  });

  for (const q of calcs) camposXml.push(`<pivotField${fldVal.includes(q.pos) ? ' dataField="1"' : ''} dragToRow="0" dragToCol="0" dragToPage="0" showAll="0" defaultSubtotal="0"/>`);
  /* a linha do tempo filtra pelas datas do campo (filtro "entre", com o dia inteiro) */
  const filtros = per.map((p, i) => { const pos = campos.findIndex((q) => q.cp.n === p.n); return `<filter fld="${pos}" type="dateBetween" evalOrder="-1" id="${i + 1}" name="${e(campos[pos].n)}"><autoFilter ref="A1"><filterColumn colId="0"><customFilters and="1"><customFilter operator="greaterThanOrEqual" val="${p.de}"/><customFilter operator="lessThanOrEqual" val="${p.ate}"/></customFilters></filterColumn></autoFilter><extLst><ext uri="{0605FD5F-26C8-4aeb-8148-2DB25E43C511}" xmlns:x15="http://schemas.microsoft.com/office/spreadsheetml/2010/11/main"><x15:pivotFilter useWholeDay="1"/></ext></extLst></filter>`; });

  /* ---- a ordem das linhas e das colunas do resumo ---- */
  const v = (n) => (n ? `<x v="${n}"/>` : '<x/>');
  const posNivel = (l, d, k) => { const q = todos.find((t) => t.uso && t.uso.x === l[d]); return q.posItem.get(k); };
  const linXml = ordemL.map((o) => (o.total ? '<i t="grand"><x/></i>' : `<i${o.d ? ` r="${o.d}"` : ''}>${v(posNivel(lin, o.d, o.p.split(SEP)[o.d + 1]))}</i>`));
  const V = val.length, colXml = []; let antes = null;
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
  const dados = val.map((x, j) => { const nf = r.est.nfs[j], id = nf && nf !== 'General' ? nfId(nf) : 0; return `<dataField name="${e(nomeLivre(nomesV[j], usados))}" fld="${fldVal[j]}"${FN_XL[x.fn] ? ` subtotal="${FN_XL[x.fn]}"` : ''}${PCT_XL[x.p] ? ` showDataAs="${PCT_XL[x.p]}"` : ''} baseField="0" baseItem="0"${id ? ` numFmtId="${id}"` : ''}/>`; });
  const lista = (t, xs) => (xs.length ? `<${t} count="${xs.length}">${xs.join('')}</${t}>` : '');
  const tabela = `${XML_CAB}<pivotTableDefinition xmlns="${NS}" name="${e(nome)}" cacheId="${cacheId}" applyNumberFormats="0" applyBorderFormats="0" applyFontFormats="0" applyPatternFormats="0" applyAlignmentFormats="0" applyWidthHeightFormats="1" dataCaption="Valores" grandTotalCaption="Total geral" updatedVersion="6" minRefreshableVersion="3" useAutoFormatting="1"${op.gc === false ? ' rowGrandTotals="0"' : ''}${op.gl === false ? ' colGrandTotals="0"' : ''} itemPrintTitles="1" createdVersion="6" indent="0" outline="1" outlineData="1" multipleFieldFilters="0" rowHeaderCaption="${e(lin.map(rotuloCampo).join(' / '))}"${col.length ? ` colHeaderCaption="${e(col.map(rotuloCampo).join(' / '))}"` : ''}>${local}`
    + lista('pivotFields', camposXml) + lista('rowFields', lin.map((x) => `<field x="${posDe(x)}"/>`)) + lista('rowItems', linXml)
    + lista('colFields', [...col.map((x) => `<field x="${posDe(x)}"/>`), ...(V > 1 ? ['<field x="-2"/>'] : [])]) + lista('colItems', colXml)
    + lista('pageFields', fil.map((x) => { const q = todos.find((t) => t.uso && t.uso.x === x); return `<pageField fld="${q.pos}"${q.unico != null ? ` item="${q.unico}"` : ''} hier="-1"/>`; }))
    + lista('dataFields', dados) + '<pivotTableStyleInfo name="' + estiloDoExcel(r.din.est) + '" showRowHeaders="1" showColHeaders="1" showRowStripes="' + (r.din.est && r.din.est.fx ? 1 : 0) + '" showColStripes="0" showLastColumn="1"/>' + lista('filters', filtros) + '</pivotTableDefinition>';

  /* ---- a memória e os registros ---- */
  for (let i = 0; i < linhas.length; i++) rel.push('<r>' + campos.map((q) => { const x = q.vals[i]; return q.idx ? `<x v="${q.idx.get(chaveItem(typeof x === 'string' && !x.trim() ? null : x))}"/>` : itemXml(x, q.data); }).join('') + '</r>');
  const fonte = nomeTabela ? `<worksheetSource name="${e(nomeTabela)}"/>` : `<worksheetSource ref="${textoFaixa({ l1: f.d0 - 1, c1: f.campos[0].col, l2: f.dN, c2: f.campos[f.campos.length - 1].col })}" sheet="${e(c.abas[f.id].nome)}"/>`;
  const cache = `${XML_CAB}<pivotCacheDefinition xmlns="${NS}" xmlns:r="${NS_R}" r:id="rId1" refreshOnLoad="1" refreshedBy="Vértice Docs" refreshedDate="46000" createdVersion="6" refreshedVersion="6" minRefreshableVersion="3" recordCount="${linhas.length}"><cacheSource type="worksheet">${fonte}</cacheSource><cacheFields count="${todos.length + calcs.length}">`
    + campos.map((q) => `<cacheField name="${e(q.n)}" numFmtId="${q.data ? 14 : 0}">${q.xml}${q.grupoXml || ''}</cacheField>`).join('') + extras.map((q) => `<cacheField name="${e(q.n)}" numFmtId="0" databaseField="0">${q.xml}</cacheField>`).join('') + calcs.map((q) => `<cacheField name="${e(q.n)}" numFmtId="0" formula="${e(q.xl)}" databaseField="0"/>`).join('') + `</cacheFields><extLst><ext uri="{725AE2AE-9491-48be-B2B4-4EB974FC3084}" xmlns:x14="http://schemas.microsoft.com/office/spreadsheetml/2009/9/main"><x14:pivotCacheDefinition pivotCacheId="${cacheId}"/></ext></extLst></pivotCacheDefinition>`;
  /* para os botões (segNovasXlsx.js): os itens de cada campo, na ordem, com a posição na memória */
  const segs = new Map(todos.filter((q) => q.uso).map((q) => [rotuloCampo(q.uso.x), { nome: q.n, itens: q.itens.map((o) => ({ k: o.k, x: o.x, s: !q.fora.has(o.k) })) }]));
  const datas = new Map(campos.filter((q) => q.cp.data).map((q) => { const [a, b] = q.vals.some((v) => typeof v === 'number') ? faixaDe({ vals: q.vals.filter((v) => typeof v === 'number') }) : [1, 2], p = per.find((x) => x.n === q.cp.n); return [q.cp.n, { nome: q.n, min: a, max: b - 1, de: p && p.de, ate: p && p.ate }]; })); /* para a linha do tempo (tempoXlsx.js) */
  return { cache, tabela, segs, datas, registros: `${XML_CAB}<pivotCacheRecords xmlns="${NS}" xmlns:r="${NS_R}" count="${linhas.length}">${rel.join('')}</pivotCacheRecords>` };
}
/* o nome de um valor não pode ser igual ao de um campo (regra do Excel): ganha um espaço no fim, como o Excel ensina a fazer */
function nomeLivre(n, usados) { let x = n; while (usados.has(x.toLowerCase())) x += ' '; usados.add(x.toLowerCase()); return x; }

/** Põe as tabelas dinâmicas nas partes já montadas (arquivos: [{ nome, dados }]). Devolve quantas foram; ligs (Map) recebe, por aba, o que a segmentação precisa. */
export function gravarDinamicas(arquivos, c, motor, lista, ligs = new Map()) {
  if (!lista.length) return 0;
  const por = new Map(arquivos.map((x) => [x.nome, x])), novo = (nome, dados) => { const x = { nome, dados }; arquivos.push(x); por.set(nome, x); };
  const wb = por.get('xl/workbook.xml'), relsWb = por.get('xl/_rels/workbook.xml.rels'), tipos = por.get('[Content_Types].xml'), ests = String(por.get('xl/styles.xml').dados);
  const tabs = new Set(); for (const [n, x] of por) if (/^xl\/tables\/[^/]+\.xml$/.test(n)) { const m = /<table\b([^>]*)>/.exec(String(x.dados)); if (m) tabs.add(atributos(m[1]).displayName); }
  const nfs = new Map([[...Object.entries(PRONTOS)].map(([i, f]) => [f, +i])].flat()); for (const m of ests.matchAll(/<numFmt\b([^>]*?)\/>/g)) { const a = atributos(m[1]); if (a.formatCode != null && !nfs.has(a.formatCode)) nfs.set(a.formatCode, +a.numFmtId); }
  let maior = 0; for (const m of String(wb.dados).matchAll(/<pivotCache\b[^>]*?cacheId="(\d+)"/g)) maior = Math.max(maior, +m[1]);
  let n = 0; const livre = (p) => { let i = 1; while (por.has(p(i))) i++; return i; };
  const caches = [], ov = [], rw = [];
  for (const { ia, ref, k, r } of lista) {
    const nomeT = 'Tabela dinâmica' + (ia + 1) + (k ? '_' + k : '');
    const nt = livre((i) => `xl/pivotTables/pivotTable${i}.xml`), nc = livre((i) => `xl/pivotCache/pivotCacheDefinition${i}.xml`), nr = livre((i) => `xl/pivotCache/pivotCacheRecords${i}.xml`);
    const src = r.din.src, tab = src.k != null && c.tabelas && c.tabelas[src.k];
    const x = partesDaDinamica(c, motor, r, { cacheId: ++maior, nome: nomeT, nomeTabela: tab && tabs.has(tab.nome) ? tab.nome : null, nfId: (f) => nfs.get(f) || 0 });
    ligs.set(ref, { tab: ia + 1, nome: nomeT, cacheId: maior, segs: x.segs, datas: x.datas });
    const pT = `xl/pivotTables/pivotTable${nt}.xml`, pC = `xl/pivotCache/pivotCacheDefinition${nc}.xml`, pR = `xl/pivotCache/pivotCacheRecords${nr}.xml`, rels = (t, alvo) => `${XML_CAB}<Relationships xmlns="${REL_PKG}"><Relationship Id="rId1" Type="${REL}${t}" Target="${alvo}"/></Relationships>`;
    novo(pT, x.tabela); novo(relsDe(pT), rels('pivotCacheDefinition', `../pivotCache/pivotCacheDefinition${nc}.xml`));
    novo(pC, x.cache); novo(relsDe(pC), rels('pivotCacheRecords', `pivotCacheRecords${nr}.xml`)); novo(pR, x.registros);
    ov.push([pT, 'pivotTable'], [pC, 'pivotCacheDefinition'], [pR, 'pivotCacheRecords']);
    const id = `rIdDin${nc}`; rw.push(`<Relationship Id="${id}" Type="${REL}pivotCacheDefinition" Target="pivotCache/pivotCacheDefinition${nc}.xml"/>`); caches.push(`<pivotCache cacheId="${maior}" r:id="${id}"/>`);
    const rs = `xl/worksheets/_rels/sheet${ia + 1}.xml.rels`, um = `<Relationship Id="rIdDin${nt}" Type="${REL}pivotTable" Target="../pivotTables/pivotTable${nt}.xml"/>`;
    if (por.has(rs)) por.get(rs).dados = String(por.get(rs).dados).replace('</Relationships>', um + '</Relationships>'); else novo(rs, `${XML_CAB}<Relationships xmlns="${REL_PKG}">${um}</Relationships>`);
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
        if (tempos.some((x) => x.pts.length > 1)) erroSe('tem linha do tempo ligada a mais de uma tabela dinâmica'); if (tempos.some((x) => x.per === undefined)) erroSe('tem linha do tempo com um filtro que o Vértice não tem');
        if (minhas.some((x) => x.pts.length > 1)) erroSe('tem segmentação ligada a mais de uma tabela dinâmica'); if (minhas.some((x) => !x.tabular)) erroSe('ligada a banco de dados ou a outro arquivo');
        const rc = [...lerRels(await zip.texto(relsParte(p.alvo)), p.alvo).values()].find((r) => /pivotCacheDefinition$/.test(r.tipo));
        const cx = rc && rc.alvo && (await zip.texto(rc.alvo)); if (!cx) erroSe('sem os dados de origem');
        const din = lerUma(conteudo, motor, pt, cx, nfs, minhas.map((x) => x.campo), tempos), botoes = din.botoes, datas = din.datas; delete din.botoes; delete din.datas; din.em = { l: area.l1, c: area.c1 }; din.area = area; din.larg = {}; din.xl = { p: p.alvo };
        aba.din = din;
        const r = comFechados(conteudo, motor, din); delete aba.din.fechK;
        if (r.erro) { delete aba.din; erroSe('a lista de origem não foi achada'); }
        aba.din = { ...r.din, area, larg: {}, em: din.em, xl: { p: p.alvo } };
        if (mesmoCorpo(aba, r) && r.cels.size <= 20000) { pintar(conteudo, aba, r); const q = faixaDoGrafico(r); if (q) aba.din.graf = q; }
        const ref = refDin(aba.id, k); minhas.forEach((x, i) => res.segs.set(x.nome, { din: ref, ...botoes[i] })); tempos.forEach((x, i) => res.tempos.set(x.nome, { din: ref, n: datas[i] }));
        if (primeira) { aba.dins = [...(aba.dins || []), { ...aba.din, k }]; aba.din = primeira; }
        res.editaveis++;
      } catch (er) {
        const m = er.motivo || 'formato que o Vértice ainda não lê'; if (primeira) aba.din = primeira; else delete aba.din;
        res.motivos.set(m, (res.motivos.get(m) || 0) + 1);
        (aba.dinNao || (aba.dinNao = [])).push({ ...(area || {}), m });
      }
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
  if (/<calculatedItems\b/.test(cx)) erroSe('tem item calculado');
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
  for (const q of tags(tag(pt.dentro, 'filters')?.dentro || '', 'filter')) if (!datas.includes(cf[+q.a.fld]) || q.a.type !== 'dateBetween') erroSe('tem filtro de rótulo, de valor ou de data');
  if (cf.some((x) => x.formula != null && x.banco)) erroSe('tem campo calculado fora do padrão do Excel');
  const grupo = (x) => { const rp = x.fg && tag(x.fg.dentro, 'rangePr'); if (x.fg && /<discretePr\b/.test(x.fg.dentro)) erroSe('tem itens agrupados à mão'); return rp ? rp.a.groupBy || 'range' : null; };
  const valores = (x, g) => {
    const xml = g ? tag(x.fg.dentro, 'groupItems')?.dentro : x.si && x.si.dentro, out = [];
    let i = 0; for (const m of String(xml || '').matchAll(/<(?:\w+:)?(s|n|d|b|e|m)\b([^>]*?)\/?>/g)) {
      const v = desescapar(atributos(m[2]).v || '');
      if (g) { out.push(g === 'years' ? (/^\d+$/.test(v) ? 'n' + v : null) : i >= 1 && i <= (g === 'months' ? 12 : 4) ? 'n' + i : null); i++; continue; }
      out.push(chaveItem(m[1] === 'm' ? null : m[1] === 'n' ? +v : m[1] === 'd' ? daIso(v) : m[1] === 'b' ? v === '1' || v === 'true' : m[1] === 'e' ? erroPorCodigo(v) : v));
    }
    return out;
  };
  const pf = tags(tag(pt.dentro, 'pivotFields')?.dentro || '', 'pivotField');
  const umCampo = (i, z) => {
    const x = cf[i], p = pf[i]; if (!x || !p) erroSe('formato que o Vértice ainda não lê');
    const g = grupo(x); let base = x;
    if (g) { if (!GR_APP[g]) erroSe(g === 'days' || g === 'hours' || g === 'minutes' || g === 'seconds' ? 'tem data agrupada por dia ou por hora' : 'tem números agrupados em faixas'); base = cf[+(x.fg.a.base ?? i)] || x; }
    if (!base.campo) erroSe('um campo não existe mais na lista de origem');
    const ks = valores(x, g), its = tags(tag(p.dentro, 'items')?.dentro || '', 'item').filter((t) => !t.a.t || t.a.t === 'data'), f = { n: base.campo, ...(g ? { g: GR_APP[g] } : {}) };
    const fora = its.filter((t) => simNao(t.a.h, false) && t.a.x != null).map((t) => ks[+t.a.x]).filter((k) => k != null);
    if (fora.length) f.fora = [...new Set(fora)];
    if (z !== 'fil') { const v = /<autoSortScope\b/.test(p.dentro), d = p.a.sortType === 'descending'; if (v) f.ord = d ? 'maior' : 'menor'; else if (d) f.ord = 'za'; }
    return { f, fech: its.filter((t) => t.a.sd === '0' || t.a.sd === 'false').map((t) => ks[+t.a.x]).filter((k) => k != null), its, ks, sub: simNao(p.a.defaultSubtotal, true) };
  };
  const eixo = (t) => tags(tag(pt.dentro, t)?.dentro || '', 'field').map((x) => +x.a.x);
  const eL = eixo('rowFields'), eC = eixo('colFields'), dados = tags(tag(pt.dentro, 'dataFields')?.dentro || '', 'dataField');
  if (eL.includes(-2)) erroSe('tem os valores em Linhas'); if (eC.includes(-2) && eC[eC.length - 1] !== -2) erroSe('tem os valores antes de outro campo em Colunas');
  const lin = eL.map((i) => umCampo(i, 'lin')), col = eC.filter((i) => i !== -2).map((i) => umCampo(i, 'col'));
  const fil = tags(tag(pt.dentro, 'pageFields')?.dentro || '', 'pageField').map((x) => {
    const q = umCampo(+x.a.fld, 'fil'); if (x.a.item == null) return q.f;
    const it = q.its[+x.a.item], so = it && q.ks[+it.a.x], todos = [...new Set(q.ks.filter((k) => k != null))];
    return { ...q.f, fora: todos.filter((k) => k !== so) };
  });
  const val = dados.map((x) => {
    const q = cf[+x.a.fld], fn = FN_APP[x.a.subtotal || 'sum']; if (!q || !q.campo) erroSe('um campo não existe mais na lista de origem');
    if (!fn) erroSe('usa uma conta que o Vértice não tem (desvio, produto...)');
    const s = x.a.showDataAs || 'normal'; if (s !== 'normal' && !PCT_APP[s] || /<ext\b/.test(x.dentro) && /pivotShowAs/.test(x.dentro)) erroSe('mostra os valores de um jeito que o Vértice não tem');
    if (q.calc) return { v: { n: q.campo, fn: 'soma', ...(PCT_APP[s] ? { p: PCT_APP[s] } : {}), nf: nfs.get(+x.a.numFmtId) || (PCT_APP[s] ? '0.00%' : 'General') }, nome: (x.a.name || '').trim() };
    return { v: { n: q.campo, fn, ...(PCT_APP[s] ? { p: PCT_APP[s] } : {}), nf: nfs.get(+x.a.numFmtId) || (PCT_APP[s] ? '0.00%' : 'General') }, nome: (x.a.name || '').trim() };
  });
  const nomes = nomesDosValores(val.map((x) => x.v)); val.forEach((x, i) => { if (x.nome && x.nome.toLowerCase() !== nomes[i].toLowerCase()) x.v.r = x.nome; });
  const comNiveis = [...lin.slice(0, -1), ...col.slice(0, -1)], op = {};
  if (comNiveis.length && comNiveis.every((x) => !x.sub)) op.sub = false;
  if (!simNao(pt.a.rowGrandTotals, true)) op.gc = false; if (!simNao(pt.a.colGrandTotals, true)) op.gl = false;
  /* os campos com botões (segmentação): o filtro deles vale mesmo fora das áreas */
  const nasAreas = [...fil, ...col.map((x) => x.f), ...lin.map((x) => x.f)], ocu = [], botoes = comBotoes.map((n) => {
    const i = cf.findIndex((x) => x.n === n); if (i < 0) erroSe('tem segmentação de um campo que não existe mais');
    const { f } = umCampo(i, 'fil'); if (f.fora && !nasAreas.some((x) => mesmoCampo(x, f)) && !ocu.some((x) => mesmoCampo(x, f))) ocu.push(f);
    return { n: f.n, ...(f.g ? { g: f.g } : {}) };
  });
  const si = tag(pt.dentro, 'pivotTableStyleInfo'), est = si && estiloVindoDoExcel(si.a.name, simNao(si.a.showRowStripes, false));
  return { src, botoes, datas: datas.map((x) => x.campo), ...(calc.length ? { calc } : {}), ...(per.length ? { per } : {}), ...(ocu.length ? { ocu } : {}), ...(est ? { est } : {}), fil, col: col.map((x) => x.f), lin: lin.map((x) => x.f), val: val.map((x) => x.v), op, tit: cs2.map((x) => x.n), fechK: lin.map((x) => x.fech) };
}
