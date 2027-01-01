/* Vértice Docs v0.6.237 — .ods: gráficos, imagens, formatação condicional e validação (o que ods.js não lia). Devolve a descrição simples que
   antigosExtras.js transforma no mesmo de um .xlsx. As funções de base (atributos, medidas, fórmula) vêm de ods.js em K, para não dar volta. */
import { formasDoOds } from './formasAntigas.js'; /* v0.6.259 */
import { formulaDoPeriodo } from './extras.js';
import { MIME_FIGURA } from '../../nucleo/figuras.js';
import { moverFormula } from '../operacoes.js';
import { lerChave, letraCol } from '../ref.js';
import { desescapar, escapar } from './xml.js';

/** separa por vírgula ou ponto e vírgula no primeiro nível: 'a;"b;c";f(1;2)' */
function partir(t) { const out = []; let p = '', asp = false, n = 0; for (const ch of t) { if (ch === '"') asp = !asp; if (!asp) { if (/[([{]/.test(ch)) n++; if (/[)\]}]/.test(ch)) n--; if (!n && (ch === ';' || ch === ',')) { out.push(p.trim()); p = ''; continue; } } p += ch; } out.push(p.trim()); return out; }
const dentroDe = (t, nome) => { const m = new RegExp(`${nome}\\(`).exec(t); if (!m) return null; let n = 1, i = m.index + m[0].length, asp = false; const a = i; for (; i < t.length && n; i++) { const ch = t[i]; if (ch === '"') asp = !asp; if (!asp) { if (ch === '(') n++; if (ch === ')') n--; } } return t.slice(a, i - 1); };
const OP = { '=': 'equal', '==': 'equal', '!=': 'notEqual', '<>': 'notEqual', '>': 'greaterThan', '<': 'lessThan', '>=': 'greaterThanOrEqual', '<=': 'lessThanOrEqual' };
/** "Dados.B2:Dados.B7 Dados.D2" → "B2:B7 D2" (uma aba só) */
export function faixasOds(t) { const out = []; for (const p of (String(t || '').match(/(?:'(?:[^']|'')+'|[^\s'])+/g) || [])) { const r = p.replace(/(?:\$?(?:'(?:[^']|'')+'|[^':.]+))?\./g, '').replace(/\$/g, ''); if (/^[A-Z]+\d+(:[A-Z]+\d+)?$/i.test(r)) { const [a, b] = r.split(':'); out.push(b && b !== a ? r : a); } } return out.join(' '); }
const baseDe = (t) => lerChave(faixasOds(t).split(':')[0]) || null;
/** a fórmula relativa à célula base, passada para a primeira célula da faixa */
const levar = (f, base, fx) => { const a = lerChave((fx.split(' ')[0] || '').split(':')[0]); if (!f || !base || !a || (base.l === a.l && base.c === a.c)) return f; try { return moverFormula(f, a.l - base.l, a.c - base.c) || f; } catch { return f; } };

/** as regras de validação do arquivo: Map nome → { a, f1, f2, base } */
export function validacoesOds(corpo, K) {
  const { at, formula, texto } = K, mapa = new Map();
  for (const m of corpo.matchAll(/<table:content-validation\b([^>]*?)(?:\/>|>([\s\S]*?)<\/table:content-validation>)/g)) {
    const cond = String(at(m[1], 'table:condition') || '').replace(/^(?:of|oooc|msoxl):/i, ''), d = m[2] || '', a = { allowBlank: at(m[1], 'table:allow-empty-cell') !== 'false' }, q = { a, base: baseDe(at(m[1], 'table:base-cell-address')) }, f = (x) => { try { return formula(x); } catch { return null; } };
    const lista = dentroDe(cond, 'cell-content-is-in-list'), livre = dentroDe(cond, 'is-true-formula'), entre = dentroDe(cond, '(?:cell-content|cell-content-text-length)-is-between'), fora = dentroDe(cond, '(?:cell-content|cell-content-text-length)-is-not-between'), cmp = /cell-content(?:-text-length)?\(\)\s*(<=|>=|!=|<>|=|<|>)\s*([\s\S]+)$/.exec(cond);
    if (lista != null) { a.type = 'list'; const ps = partir(lista); q.f1 = ps.every((x) => /^".*"$/.test(x)) ? '"' + ps.map((x) => x.slice(1, -1).replace(/""/g, '"')).join(',') + '"' : f(lista); if (at(m[1], 'table:display-list') === 'none') a.showDropDown = true; }
    else if (livre != null) { a.type = 'custom'; q.f1 = f(livre); }
    else if (cond) {
      a.type = /text-length/.test(cond) ? 'textLength' : /whole-number/.test(cond) ? 'whole' : /is-date/.test(cond) ? 'date' : /is-time/.test(cond) ? 'time' : 'decimal';
      if (entre != null || fora != null) { const [x, y] = partir(entre ?? fora); a.operator = entre != null ? 'between' : 'notBetween'; q.f1 = f(x); q.f2 = f(y); } else if (cmp) { a.operator = OP[cmp[1]]; q.f1 = f(cmp[2]); } else a.type = null;
    }
    if (q.f1 === null) continue;
    for (const [tag, on, tit, msg] of [['help-message', 'showInputMessage', 'promptTitle', 'prompt'], ['error-message', 'showErrorMessage', 'errorTitle', 'error']]) { const h = new RegExp(`<table:${tag}\\b([^>]*?)(?:/>|>([\\s\\S]*?)</table:${tag}>)`).exec(d); if (!h) continue; if (at(h[1], 'table:display') === 'true') a[on] = true; a[tit] = at(h[1], 'table:title') || null; a[msg] = texto(h[2] || '') || null; if (tag === 'error-message') { const t = at(h[1], 'table:message-type'); if (t === 'warning' || t === 'information') a.errorStyle = t; } }
    if (a.type || a.prompt || a.promptTitle) mapa.set(at(m[1], 'table:name'), q);
  }
  return mapa;
}
/** células soltas com a mesma regra → faixas: rets = [{ l1, l2, c1, c2 }] na ordem de leitura */
export function juntarFaixas(rets) {
  const ab = new Map(), out = []; for (const r of rets) { const k = r.c1 + ':' + r.c2, u = ab.get(k); if (u && u.l2 + 1 === r.l1) u.l2 = r.l2; else { const n = { ...r }; ab.set(k, n); out.push(n); } }
  return out.map((r) => `${letraCol(r.c1)}${r.l1 + 1}${r.l1 === r.l2 && r.c1 === r.c2 ? '' : `:${letraCol(r.c2)}${r.l2 + 1}`}`).join(' ');
}
export const valsDaAba = (usos, regras) => [...usos].filter(([n]) => regras.has(n)).map(([n, rets]) => { const q = regras.get(n), sqref = juntarFaixas(rets), lista = q.f1 && q.f1[0] === '"' && q.a.type === 'list'; return { a: { ...q.a, sqref }, f1: lista ? q.f1 : levar(q.f1, q.base, sqref), f2: levar(q.f2, q.base, sqref) }; });

const TIPO_CF = { minimum: 'min', maximum: 'max', number: 'num', percent: 'percent', percentile: 'percentile', formula: 'formula', 'auto-minimum': 'min', 'auto-maximum': 'max' };
/** a formatação condicional da aba; estilo(nome) → o estilo sem o que é do padrão */
export function condicionaisOds(xml, K, estilo) {
  const { at, formula } = K, out = []; let fora = 0; const f = (x) => { try { return formula(x); } catch { return null; } };
  const corX = (h) => `rgb="FF${String(h || '#000000').replace('#', '').toUpperCase()}"`, cfvo = (a) => { const t = TIPO_CF[at(a, 'calcext:type')] || 'num', v = at(a, 'calcext:value'); return `<cfvo type="${t}"${t === 'min' || t === 'max' ? '' : ` val="${(t === 'formula' ? f(v) || 0 : v).toString().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')}"`}/>`; };
  for (const m of xml.matchAll(/<calcext:conditional-format\b([^>]*?)>([\s\S]*?)<\/calcext:conditional-format>/g)) {
    const fx = faixasOds(at(m[1], 'calcext:target-range-address')); if (!fx) { fora++; continue; }
    for (const r of m[2].matchAll(/<calcext:(condition|color-scale|data-bar|icon-set|date-is)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/calcext:\1>)/g)) {
      const [, t, a, d = ''] = r;
      if (t === 'color-scale') { const es = [...d.matchAll(/<calcext:color-scale-entry\b([^>]*?)\/?>/g)].map((x) => x[1]); out.push({ fx, a: { type: 'colorScale' }, dentro: `<colorScale>${es.map(cfvo).join('')}${es.map((x) => `<color ${corX(at(x, 'calcext:color'))}/>`).join('')}</colorScale>` }); continue; }
      if (t === 'data-bar') {
        const es = [...d.matchAll(/<calcext:formatting-entry\b([^>]*?)\/?>/g)].map((x) => x[1]), sv = at(a, 'calcext:show-value') === 'false' ? ' showValue="0"' : '', ax = at(a, 'calcext:axis-position'), novo = es.some((x) => /^auto-/.test(at(x, 'calcext:type') || '')) || at(a, 'calcext:gradient') === 'false' || ax === 'middle', id = `ods${out.length}`;
        const c14 = (x) => { const q = at(x, 'calcext:type'), k = { 'auto-minimum': 'autoMin', 'auto-maximum': 'autoMax' }[q] || TIPO_CF[q] || 'num', v = at(x, 'calcext:value'); return /^(auto|min|max)/.test(k) ? `<x14:cfvo type="${k}"/>` : `<x14:cfvo type="${k}"><xm:f>${escapar(String(k === 'formula' ? f(v) || 0 : v))}</xm:f></x14:cfvo>`; }; /* v0.6.243: começo e fim automáticos, cor lisa, negativos e eixo */
        const x14 = !novo ? '' : `<x14:id>${id}</x14:id><x14:cfRule type="dataBar" id="${id}"><x14:dataBar minLength="${at(a, 'calcext:min-length') || 0}" maxLength="${at(a, 'calcext:max-length') || 100}"${sv}${at(a, 'calcext:gradient') === 'false' ? ' gradient="0"' : ''}${ax === 'middle' ? ' axisPosition="middle"' : ax === 'none' ? ' axisPosition="none"' : ''}>${es.map(c14).join('')}<x14:negativeFillColor ${corX(at(a, 'calcext:negative-color'))}/><x14:axisColor ${corX(at(a, 'calcext:axis-color'))}/></x14:dataBar></x14:cfRule>`;
        out.push({ fx, a: { type: 'dataBar' }, dentro: `<dataBar${sv}>${es.map(cfvo).join('')}<color ${corX(at(a, 'calcext:positive-color'))}/></dataBar>${x14}` }); continue;
      }
      if (t === 'icon-set') { const es = [...d.matchAll(/<calcext:formatting-entry\b([^>]*?)\/?>/g)].map((x) => x[1]); out.push({ fx, a: { type: 'iconSet' }, dentro: `<iconSet iconSet="${at(a, 'calcext:icon-set-type') || '3TrafficLights1'}"${at(a, 'calcext:show-value') === 'false' ? ' showValue="0"' : ''}>${es.map(cfvo).join('')}</iconSet>` }); continue; }
      if (t === 'date-is') { const q = String(at(a, 'calcext:date') || '').replace(/-(\w)/g, (_, c) => c.toUpperCase()).replace(/^last7Days?$/, 'last7Days'), p = lerChave(fx.split(' ')[0].split(':')[0]), F = p && formulaDoPeriodo(q, `${letraCol(p.c)}${p.l + 1}`); if (F) out.push({ fx, a: { type: 'expression' }, fs: [F], e: estilo(at(a, 'calcext:style')) }); else fora++; continue; } /* v0.6.259 */
      const v = String(at(a, 'calcext:value') || '').trim(), base = baseDe(at(a, 'calcext:base-cell-address')), e = estilo(at(a, 'calcext:apply-style-name')), g = (nome) => (v.startsWith(nome + '(') ? dentroDe(v, nome) : null), um = (x) => levar(f(x), base, fx), regra = (A, fs = []) => { if (fs.some((x) => x == null)) fora++; else out.push({ fx, a: A, fs, e }); };
      const cmp = /^(<=|>=|!=|<>|=|<|>)([\s\S]+)$/.exec(v), txt = (x) => x.replace(/^"|"$/g, '').replace(/""/g, '"'); let x;
      if (cmp) regra({ type: 'cellIs', operator: OP[cmp[1]] }, [um(cmp[2])]);
      else if ((x = g('between')) != null || (x = g('not-between')) != null) regra({ type: 'cellIs', operator: v[0] === 'b' ? 'between' : 'notBetween' }, partir(x).map(um));
      else if ((x = g('formula-is')) != null) regra({ type: 'expression' }, [um(x)]);
      else if ((x = g('begins-with')) != null) regra({ type: 'beginsWith', text: txt(x) }); else if ((x = g('ends-with')) != null) regra({ type: 'endsWith', text: txt(x) });
      else if ((x = g('not-contains-text')) != null) regra({ type: 'notContainsText', text: txt(x) }); else if ((x = g('contains-text')) != null) regra({ type: 'containsText', text: txt(x) });
      else if ((x = /^(top|bottom)-(elements|percent)\(([\d.]+)\)$/.exec(v))) regra({ type: 'top10', rank: x[3], ...(x[1] === 'bottom' ? { bottom: 1 } : {}), ...(x[2] === 'percent' ? { percent: 1 } : {}) });
      else if ((x = /^(above|below)(-equal)?-average$/.exec(v))) regra({ type: 'aboveAverage', ...(x[1] === 'below' ? { aboveAverage: '0' } : {}), ...(x[2] ? { equalAverage: 1 } : {}) });
      else if (v === 'duplicate' || v === 'unique') regra({ type: v === 'unique' ? 'uniqueValues' : 'duplicateValues' }); else if (v === 'is-error' || v === 'is-no-error') regra({ type: v === 'is-error' ? 'containsErrors' : 'notContainsErrors' });
      else fora++;
    }
  }
  return { cfs: out, fora };
}

/* ---------- gráfico (Object N/content.xml) ---------- */
const CLASSE = { bar: 'bar', line: 'line', area: 'area', circle: 'pie', ring: 'doughnut', scatter: 'scatter', radar: 'radar', 'filled-radar': 'radar', bubble: 'bubble', stock: 'stock' };
export function graficoOds(x, K) {
  const { at, px, texto, formula } = K, est = {}; if (!x || !/<chart:chart\b/.test(x)) return null;
  for (const m of x.matchAll(/<style:style\b([^>]*?)(?:\/>|>([\s\S]*?)<\/style:style>)/g)) { const o = {}; for (const a of (m[2] || '').matchAll(/([\w-]+:[\w-]+)="([^"]*)"/g)) o[a[1]] = desescapar(a[2]); est[at(m[1], 'style:name')] = o; }
  /* v0.6.243: gráfico com os números dentro dele (local-table), sem célula */
  let grade = null; const local = (t) => {
    if (!grade) { grade = []; const T = /<table:table\b[^>]*table:name="local-table"[^>]*>([\s\S]*?)<\/table:table>/.exec(x); for (const l of T ? T[1].matchAll(/<table:table-row\b[^>]*>([\s\S]*?)<\/table:table-row>/g) : []) { const L = []; for (const c of l[1].matchAll(/<table:table-cell\b([^>]*?)(?:\/>|>([\s\S]*?)<\/table:table-cell>)/g)) { const v = at(c[1], 'office:value'), n = Math.min(+(at(c[1], 'table:number-columns-repeated') || 1), 500); for (let i = 0; i < n; i++) L.push(v != null && !/nan/i.test(v) ? v : texto(c[2] || '')); } grade.push(L); } }
    const [a, b = a] = faixasOds(t).split(':').map(lerChave); if (!a || !b) return null; const out = []; for (let l = a.l; l <= Math.min(b.l, a.l + 5000); l++) for (let c = a.c; c <= b.c; c++) out.push((grade[l] || [])[c] ?? ''); return out;
  };
  const S = (a) => est[at(a, 'chart:style-name')] || {}, sim = (v) => v === 'true', ref = (t) => { if (!t) return null; if (/^\$?local-table\./.test(t)) return local(t); try { return formula('[' + (/^(?:'(?:[^']|'')+'|[^\s'])+/.exec(t) || [t])[0] + ']'); /* v0.6.243 (D-111): o nome da aba pode ter espaço */ } catch { return null; } }, pt = (t) => { const v = px(t); return v ? Math.max(0.5, v * 0.75) : 0; };
  const ch = /<chart:chart\b([^>]*)>/.exec(x)[1], corpo = x.slice(x.indexOf('<chart:chart')).replace(/<table:table\b[\s\S]*?<\/table:table>/g, ''), tipo = (c) => CLASSE[String(c || '').replace(/^chart:/, '')] || null, geral = tipo(at(ch, 'chart:class')); if (!geral && !/chart:class/.test(corpo)) return null;
  const tit = (t) => { const m = new RegExp('<chart:title\\b([^>]*?)>([\\s\\S]*?)</chart:title>').exec(t); if (!m) return null; const s = S(m[1]), v = texto(m[2]); return v ? { t: v, tam: parseFloat(s['fo:font-size']) || null, neg: /bold|[6-9]00/.test(s['fo:font-weight'] || ''), cor: s['fo:color'] && s['fo:color'] !== '#000000' ? s['fo:color'] : null } : null; };
  const pa = /<chart:plot-area\b([^>]*)>([\s\S]*?)<\/chart:plot-area>/.exec(corpo); if (!pa) return null;
  const P = S(pa[1]), lg = /<chart:legend\b([^>]*)/.exec(corpo), G = { titulo: tit(corpo.slice(0, corpo.indexOf('<chart:plot-area'))), legenda: lg ? { start: 'l', end: 'r', top: 't', bottom: 'b' }[at(lg[1], 'chart:legend-position')] || 'r' : null, grupos: [] };
  { const c = S(ch); if (c['draw:fill'] === 'solid' && c['draw:fill-color']) G.fundo = c['draw:fill-color']; }
  let cats = null; const eixoY = {};
  for (const m of pa[2].matchAll(/<chart:axis\b([^>]*?)(?:\/>|>([\s\S]*?)<\/chart:axis>)/g)) {
    const s = S(m[1]), d = m[2] || '', dim = at(m[1], 'chart:dimension'), nome = at(m[1], 'chart:name') || '', gr = /<chart:grid\b([^>]*)/.exec(d), n = (k) => (s[k] != null && Number.isFinite(+s[k]) ? +s[k] : null);
    const E = { titulo: tit(d), grade: gr ? S(gr[1])['svg:stroke-color'] || true : false, oculto: s['chart:display-label'] === 'false' && s['chart:visible'] === 'false', min: n('chart:minimum'), max: n('chart:maximum'), passo: n('chart:interval-major'), inverter: sim(s['chart:reverse-direction']) }, seg = /secondary/.test(nome);
    if (dim === 'x') { if (seg) G.x2 = E; else { G.x = E; const c = /<chart:categories\b[^>]*table:cell-range-address="([^"]*)"/.exec(d); if (c) cats = ref(desescapar(c[1])); } } else if (dim === 'y') { if (seg) G.y2 = E; else G.y = E; eixoY[seg ? 2 : 1] = s; }
  }
  const pilha = sim(P['chart:percentage']) ? 'percentStacked' : sim(P['chart:stacked']) ? 'stacked' : null, deitado = sim(P['chart:vertical']);
  for (const m of pa[2].matchAll(/<chart:series\b([^>]*?)(?:\/>|>([\s\S]*?)<\/chart:series>)/g)) {
    const t = geral === 'doughnut' ? geral : tipo(at(m[1], 'chart:class')) || geral, s = S(m[1]), d = m[2] || '', seg = /secondary/.test(at(m[1], 'chart:attached-axis') || ''), rot = at(m[1], 'chart:label-cell-address') || at(m[1], 'loext:label-cell-address'), solto = at(m[1], 'loext:label-string');
    const g0 = G.grupos.find((q) => q.tipo === t && !!q.eixo2 === seg), g = g0 || { tipo: t, eixo2: seg, series: [], ...(t === 'bar' ? { dir: deitado ? 'bar' : 'col', agrup: pilha || 'clustered', espaco: +((eixoY[seg ? 2 : 1] || {})['chart:gap-width'] || 150), sobrepor: pilha ? 100 : +((eixoY[seg ? 2 : 1] || {})['chart:overlap'] || 0) } : t === 'line' || t === 'area' ? { agrup: pilha } : {}), ...((t === 'pie' || t === 'doughnut') && P['chart:angle-offset'] != null ? { giro: (450 - (+P['chart:angle-offset'] || 0)) % 360 } : {}), ...(/filled/.test(at(ch, 'chart:class') || '') ? { cheio: true } : {}) }; if (!g0) G.grupos.push(g);
    const linha = t === 'line' || t === 'scatter' || t === 'radar', semTraco = s['draw:stroke'] === 'none', doms = [...d.matchAll(/<chart:domain\b[^>]*table:cell-range-address="([^"]*)"/g)], dom = t === 'bubble' ? doms[1] || [...pa[2].matchAll(/<chart:domain\b[^>]*table:cell-range-address="([^"]*)"/g)][1] : doms[0], /* bolhas: Y, X e o tamanho nos valores */ cor = linha ? s['svg:stroke-color'] || s['draw:fill-color'] : s['draw:fill'] === 'none' ? null : s['draw:fill-color'];
    const S1 = { nome: rot ? (Array.isArray(ref(rot)) ? { t: ref(rot).join(' ') } : { f: ref(rot) }) : solto ? { t: solto.replace(/^"|"$/g, '') } : null, cats: t === 'scatter' || t === 'bubble' ? (dom ? ref(desescapar(dom[1])) : null) : cats, vals: t === 'bubble' && doms[0] ? ref(desescapar(doms[0][1])) : ref(at(m[1], 'chart:values-cell-range-address')), ...(t === 'bubble' ? { tams: ref(at(m[1], 'chart:values-cell-range-address')) } : {}), cor: cor || null, pontos: [] };
    if (linha) { S1.linha = semTraco ? { nenhum: true } : { cor, larg: pt(s['svg:stroke-width']) || 2.25 }; if (s['chart:symbol-type'] === 'none') S1.semMarca = true; else S1.marca = { tam: Math.max(2, Math.min(20, Math.round(pt(s['chart:symbol-width']) || 7))) }; if (/spline|cubic/.test(P['chart:interpolation'] || '')) S1.suave = true; } else if (!semTraco && s['draw:stroke'] === 'solid' && s['svg:stroke-color']) S1.linha = { cor: s['svg:stroke-color'], larg: pt(s['svg:stroke-width']) || 0.75 };
    const vr = s['chart:data-label-number']; if ((vr && vr !== 'none') || sim(s['chart:data-label-text'])) S1.rot = { val: vr === 'value' || vr === 'value-and-percentage', pct: /percentage/.test(vr || ''), cat: sim(s['chart:data-label-text']) };
    let i = 0; for (const p of d.matchAll(/<chart:data-point\b([^>]*?)\/?>/g)) { const q = S(p[1]), n = +(at(p[1], 'chart:repeated') || 1), c = q[linha ? 'svg:stroke-color' : 'draw:fill-color']; if (c && c !== cor) for (let k = 0; k < Math.min(n, 200); k++) S1.pontos.push({ i: i + k, cor: c }); i += n; }
    if (S1.vals) g.series.push(S1);
  }
  /* ações: o .ods guarda Abertura, Mínimo, Máximo e Fechamento; no Excel o Máximo vem antes */
  if (G.x && G.grupos.length && G.grupos.every((g) => g.tipo === 'radar')) G.x.inverter = !G.x.inverter; /* no .ods o radar no sentido do relógio vem marcado como invertido */
  for (const g of G.grupos) if (g.tipo === 'stock') { const q = g.series; for (const s of q) { s.semMarca = true; s.linha = { nenhum: true }; } if (q.length === 4) g.series = [q[0], q[2], q[1], q[3]]; else if (q.length === 3) g.series = [q[1], q[0], q[2]]; const cor = (n) => { const m = new RegExp(`<chart:stock-${n}-marker\\b([^>]*)`).exec(pa[2]), s = m && S(m[1]); return (s && s['draw:fill'] !== 'none' && s['draw:fill-color']) || null; }; g.alta = cor('gain'); g.baixa = cor('loss'); }
  return G.grupos.some((g) => g.series.length) ? G : null;
}

/** os desenhos de um pedaço do XML: [{ x, y, w, h (px), href, objeto, nome }], e quantas formas ficaram de fora */
export function quadrosOds(xml, K) {
  const { at, px } = K, out = []; let formas = 0;
  if (K.estilo && /<draw:(?!frame\b|image\b|object)|<draw:text-box\b/.test(xml)) { for (const f of formasDoOds(xml, K)) out.push({ ...f, forma: 1 }); formas = (xml.match(/<draw:control\b/g) || []).length; xml = xml.replace(/<draw:g\b[\s\S]*<\/draw:g>/g, '').replace(/<draw:frame\b[^>]*>\s*<draw:text-box[\s\S]*?<\/draw:frame>/g, ''); } /* v0.6.259 */
  const sem = xml.replace(/<draw:frame\b([^>]*)>([\s\S]*?)<\/draw:frame>/g, (_, a, d) => {
    const ob = /<draw:object\b[^>]*xlink:href="([^"]*)"/.exec(d), im = /<draw:image\b[^>]*xlink:href="([^"]*)"/.exec(d); if (!ob && !im) { formas++; return ''; }
    const ds = /<svg:(?:desc|title)>([^<]*)</.exec(d); out.push({ x: px(at(a, 'svg:x')) || 0, y: px(at(a, 'svg:y')) || 0, w: px(at(a, 'svg:width')) || 240, h: px(at(a, 'svg:height')) || 160, objeto: ob ? desescapar(ob[1]).replace(/^\.\//, '') : null, href: im ? desescapar(im[1]).replace(/^\.\//, '') : null, nome: ds ? desescapar(ds[1]) : '' }); return '';
  });
  if (!K.estilo) formas += (sem.match(/<draw:(?:custom-shape|line|rect|ellipse|circle|connector|polygon|polyline|path|g|control)\b/g) || []).length; return { quadros: out, formas };
}
const MIME = MIME_FIGURA;
/** quadros com o lugar (pos) → objetos de antigosExtras; conta(item, n) para o que não vem */
export async function objetosOds(lista, zip, K, conta) {
  const objs = [];
  for (const q of lista) {
    if (q.forma) { objs.push({ t: 'forma', pos: q.pos, partes: q.partes, nome: q.nome }); continue; }
    if (q.objeto) { const G = graficoOds(await zip.texto(q.objeto + '/content.xml'), K); if (G) { objs.push({ t: 'grafico', pos: q.pos, G }); continue; } if (!q.href) { conta('Objetos de outros programas'); continue; } }
    const ext = String(q.href || '').split('.').pop().toLowerCase(), mime = MIME[ext] || (q.objeto ? 'image/png' : null); let bytes = null; try { bytes = mime && zip.tem(q.href) ? await zip.bytes(q.href) : null; } catch { bytes = null; }
    if (!bytes || (q.objeto && !(bytes[0] === 0x89 && bytes[1] === 0x50))) { conta(q.objeto ? 'Objetos de outros programas' : 'Imagens de um tipo que não abre'); continue; } objs.push({ t: 'imagem', pos: q.pos, bytes, mime, nome: q.nome });
  }
  return objs;
}
