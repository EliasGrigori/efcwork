/* Vértice Docs v0.6.232 — abrir a planilha do LibreOffice e do Google (.ods, OpenDocument). Leitor próprio do content.xml.
   Vem: valores, fórmulas, letra, cores, bordas, alinhamento, formato de número, larguras, alturas, ocultas, mescladas, painéis
   congelados, comentários, nomes e, desde a v0.6.237, gráficos, imagens, formatação condicional e validação (odsExtras.js). Não vem
   (o relatório conta): formas, filtros e macros. Sem tela. */
import { areaDoOds, paginasDoOds } from './paginaAntigos.js';
import { prefixo } from '../formula.js'; import { vistaDeAgora } from '../vistaXl.js'; /* v0.6.302 */
import { lerZip } from './zip.js';
import { desescapar } from './xml.js';
import { letraCol, chave } from '../ref.js'; import { junta } from '../ricoCelula.js';
import { atributosDe, senhaDoOds } from '../protecao.js'; import { montarLivro } from './outrosFormatos.js'; import { filtrosDoOds, formatoDe, nomeDoOds } from './odsVolta.js'; /* v0.6.243 */ import { completarLivro } from './antigosExtras.js'; import { condicionaisOds, objetosOds, quadrosOds, validacoesOds, valsDaAba } from './odsExtras.js'; /* v0.6.237 */

const at = (s, n) => { const m = new RegExp(`(?:^|\\s)${n}="([^"]*)"`).exec(s); return m ? desescapar(m[1]) : null; };
/** "2.26cm", "0.45in", "12pt" → px a 100% */
export const pxDe = (t) => { const m = /^(-?[\d.]+)(cm|mm|in|pt|px|pc)?$/.exec(String(t || '').trim()); return m ? Math.round(+m[1] * { cm: 96 / 2.54, mm: 96 / 25.4, in: 96, pt: 4 / 3, px: 1, pc: 16 }[m[2] || 'px']) : null; };

/** A$1:A$1048576 é a coluna inteira (A:A); $A5:$XFD5, a linha inteira (v0.6.243) */
const inteira = (r) => { let m = /^(\$?[A-Z]+)\$1:(\$?[A-Z]+)\$1048576$/.exec(r); if (m) return m[1] + ':' + m[2]; m = /^\$A(\$?\d+):\$XFD(\$?\d+)$/.exec(r); return m ? m[1] + ':' + m[2] : r; };
/** v0.6.258: cálculo iterativo */
const iterDoOds = (x) => { const m = /<table:iteration\b([^>]*)>/.exec(x); return m && at(m[1], 'table:status') === 'enable' ? { n: +(at(m[1], 'table:steps') || 100), d: +(at(m[1], 'table:maximum-difference') || 0.001) } : null; };
/** [$'Plan 2'.$A1:.B9] e o ponto e vírgula do OpenDocument → a fórmula como o Excel guarda. */
export function formulaDoOds(tx) {
  let t = String(tx || '').replace(/^(?:of|oooc|msoxl):/i, '').replace(/^=/, ''), s = '', chaves = 0;
  if (/^\{=.*\}$/.test(t)) t = t.slice(2, -1);
  for (let i = 0; i < t.length;) {
    const ch = t[i];
    if (ch === '"') { let j = i + 1; while (j < t.length) { if (t[j] === '"') { if (t[j + 1] === '"') { j += 2; continue; } break; } j++; } s += t.slice(i, j + 1); i = j + 1; continue; }
    if (ch === '[') {
      let j = i + 1, asp = false; while (j < t.length && (asp || t[j] !== ']')) { if (t[j] === "'") asp = !asp; j++; }
      const d = t.slice(i + 1, j); i = j + 1;
      if (/#REF!/.test(d)) { s += '#REF!'; continue; }
      const partes = []; { let p = '', a = false; for (const k of d) { if (k === "'") a = !a; if (k === ':' && !a) { partes.push(p); p = ''; } else p += k; } partes.push(p); }
      const um = (p) => { const m = /^(?:\$?(?:'((?:[^']|'')+)'|([^'.]*)))?\.(\$?[A-Z]*\$?\d*)$/i.exec(p); if (!m) throw new Error('ref'); return { a: m[1] != null ? m[1].replace(/''/g, "'") : m[2] || '', r: m[3] }; };
      const q = partes.map(um); const ate = q[1] && q[1].a && q[1].a !== q[0].a ? q[1].a : undefined; /* v0.6.258: [$Jan.C1:$Dez.C1] = Jan:Dez!C1 */
      s += (q[0].a ? prefixo({ aba: q[0].a, ate }) : '') + inteira((ate && q[0].r === q[1].r ? q.slice(0, 1) : q).map((x) => x.r).join(':')); continue;
    }
    if (ch === '#') { const er = /^#(?:REF!|N\/A|DIV\/0!|VALUE!|NAME\?|NUM!|NULL!)/i.exec(t.slice(i)); if (er) { s += er[0]; i += er[0].length; continue; } } /* v0.6.243 */
    if (ch === '{') chaves++; if (ch === '}') chaves--;
    if (ch === ';') s += ','; else if (ch === '|' && chaves) s += ';'; else if (ch === '~') s += ','; else if (ch === '!') s += ' '; else s += ch;
    i++;
  }
  s = s.split('"').map((x, k) => (k % 2 ? x : x.replace(/\b(TRUE|FALSE)\(\)/g, '$1'))).join('"');
  return s.split('"').map((x, k) => (k % 2 ? x : x.replace(/(?<![\w.'!])[A-Z_][\w.]*(?=\()/gi, nomeDoOds))).join('"').trim(); /* v0.6.243: LEGACY.FDIST, SKEWP e as outras com outro nome no OpenDocument */
}

const GROSSO = (t) => { const px = pxDe((/([\d.]+(?:pt|cm|in|mm))/.exec(t) || [])[1]) || 1; return /double/.test(t) ? 3 : px >= 3 ? 3 : px >= 2 ? 2 : 1; };
const PX_PT = (t) => { const m = /^([\d.]+)pt$/.exec(t || ''); return m ? +m[1] : null; };
function lerEstilosOds(xmls) {
  const nf = {}, crus = {}, fontes = {};
  for (const x of xmls) {
    for (const m of x.matchAll(/<style:font-face\b([^>]*?)\/?>/g)) fontes[at(m[1], 'style:name')] = (at(m[1], 'svg:font-family') || '').replace(/^'|'$/g, '');
    for (const m of x.matchAll(/<number:(number|currency|percentage|date|time|text|boolean)-style\b([^>]*?)>([\s\S]*?)<\/number:\1-style>/g)) {
      nf[at(m[2], 'style:name')] = formatoDe(m[1], m[2], m[3], (n) => nf[n]);
    }
    for (const m of x.matchAll(/<style:(style|default-style)\b([^>]*?)(?:\/>|>([\s\S]*?)<\/style:\1>)/g)) { const fam = at(m[2], 'style:family'), nome = m[1] === 'default-style' ? '*' : at(m[2], 'style:name'); (crus[fam] || (crus[fam] = {}))[nome] = { pai: at(m[2], 'style:parent-style-name'), nf: at(m[2], 'style:data-style-name'), d: m[3] || '', ...(fam === 'table' ? { mp: at(m[2], 'style:master-page-name') } : {}) }; }
  }
  return { nf, crus, fontes };
}

function estiloCelula(E, nome, base) {
  const linha = []; let n = nome, q = 0; const mapa = E.crus['table-cell'] || {};
  while (n && mapa[n] && q++ < 20) { linha.unshift(mapa[n]); n = mapa[n].pai; } if (mapa['*']) linha.unshift(mapa['*']);
  const p = {}; let nf = '';
  for (const s of linha) { if (s.nf && E.nf[s.nf] != null) nf = E.nf[s.nf]; for (const m of s.d.matchAll(/<style:(?:table-cell|paragraph|text)-properties\b([^>]*?)\/?>/g)) for (const a of m[1].matchAll(/([\w-]+:[\w-]+)="([^"]*)"/g)) p[a[1]] = desescapar(a[2]); }
  const e = {}, cor = (x) => (/^#[0-9a-f]{6}$/i.test(x || '') ? x.toLowerCase() : null);
  if (/bold|[6-9]00/.test(p['fo:font-weight'] || '')) e.b = true; if (/italic|oblique/.test(p['fo:font-style'] || '')) e.i = true;
  if (p['style:text-underline-style'] && p['style:text-underline-style'] !== 'none') e.u = true; if (riscado(p)) e.st = true;
  const tam = PX_PT(p['fo:font-size']); if (tam && tam !== 11) e.tam = tam; const fo = E.fontes[p['style:font-name']] || p['fo:font-family'] || p['style:font-name']; if (fo && fo !== base) e.fonte = fo;
  const c = cor(p['fo:color']); if (c && c !== '#000000') e.cor = c; const f = cor(p['fo:background-color']); if (f) e.fundo = f;
  const bd = {}; let bdc = null; for (const [lado, k] of [['', '*'], ['-top', 't'], ['-bottom', 'b'], ['-left', 'l'], ['-right', 'r']]) { const t = p['fo:border' + lado]; if (!t) continue; const l = k === '*' ? ['t', 'b', 'l', 'r'] : [k]; if (t === 'none' || /^0(?:\.0+)?(?:pt|cm|mm|in|px)?(?:\s|$)/.test(t)) { for (const x of l) delete bd[x]; continue; } for (const x of l) bd[x] = GROSSO(t); const cb = cor((/#[0-9a-f]{6}/i.exec(t) || [])[0]); if (cb && cb !== '#000000') bdc = cb; }
  if (Object.keys(bd).length) { e.bd = bd; if (bdc) e.bdc = bdc; }
  if (p['style:text-align-source'] !== 'value-type' && p['fo:text-align']) e.al = { start: 'e', left: 'e', center: 'c', end: 'd', right: 'd', justify: 'e' }[p['fo:text-align']]; if (!e.al) delete e.al;
  const av = { top: 't', middle: 'm' }[p['style:vertical-align']]; if (av) e.av = av; if (p['fo:wrap-option'] === 'wrap') e.qb = true; { const n = Math.round((pxDe(p['fo:margin-left']) || 0) / 13.33); if (n > 0 && e.al) e.ind = Math.min(15, n); } if (+p['style:rotation-angle'] > 0) e.rot = +p['style:rotation-angle'] <= 90 ? +p['style:rotation-angle'] : +p['style:rotation-angle'] >= 270 ? 450 - p['style:rotation-angle'] : 90; if (p['style:direction'] === 'ttb') e.rot = 255; if (p['style:shrink-to-fit'] === 'true') e.enc = true; if (nf) e.nf = nf; if (p['style:cell-protect'] === 'none' || p['style:cell-protect'] === 'formula-hidden') e.lib = true; /* v0.6.242 */
  return e;
}
/* o LibreOffice às vezes escreve só o tipo (single), sem o estilo (v0.6.314) */
function riscado(p) { const s = p['style:text-line-through-style'], t = p['style:text-line-through-type']; return s ? s !== 'none' : !!t && t !== 'none'; }
/** O texto dos parágrafos (com espaços, tabulações e quebras) */
const textoDe = (x) => [...x.matchAll(/<text:p\b[^>]*?(?:\/>|>([\s\S]*?)<\/text:p>)/g)].map((m) => desescapar((m[1] || '').replace(/<text:s\b([^>]*)\/>/g, (_, a) => ' '.repeat(+(at(a, 'text:c') || 1))).replace(/<text:tab\b[^>]*\/>/g, '\t').replace(/<text:line-break\b[^>]*\/>/g, '\n').replace(/<[^>]+>/g, ''))).join('\n');
/* v0.6.314: o parágrafo com pedaços de outra letra (<text:span>): cada pedaço muda só o que o estilo dele diz; o resto é da célula */
export function ricoDoOds(dentro, v, estilo, ec) {
  if (!/<text:span\b/.test(dentro)) return undefined; const out = []; let q = 0;
  for (const m of dentro.matchAll(/<text:p\b[^>]*?(?:\/>|>([\s\S]*?)<\/text:p>)/g)) {
    if (q++) out.push({ t: '\n' }); const pil = []; for (const x of (m[1] || '').matchAll(/<(\/?)text:([\w-]+)([^>]*?)(\/?)>|<[^>]+>|([^<]+)/g)) {
      let t = x[5] != null ? desescapar(x[5]) : ''; if (x[2] === 'span' && !x[4]) { if (x[1]) pil.pop(); else pil.push(at(x[3], 'text:style-name')); continue; } if (x[2] === 's') t = ' '.repeat(+(at(x[3], 'text:c') || 1)); else if (x[2] === 'tab') t = '\t'; else if (x[2] === 'line-break') t = '\n'; if (!t) continue;
      const p = {}; for (const n of pil) if (n) Object.assign(p, estilo(n, 'text')); const k = Object.keys(p).length ? letraDoOds(p, ec) : null; out.push(k ? { t, p: 1, ...k } : { t });
    }
  }
  return out.some((r) => r.p) && out.map((r) => r.t).join('') === v && out.length <= 2000 ? junta(out) : undefined;
}
function letraDoOds(p, ec) {
  const r = { tam: ec.tam || 11 }, peso = p['fo:font-weight'], it = p['fo:font-style'], u = p['style:text-underline-style'], st = p['style:text-line-through-style'], c = p['fo:color'], pos = p['style:text-position'] || '', fo = p['style:font-name'] || p['fo:font-family'];
  if (peso ? /bold|[6-9]00/.test(peso) : ec.b) r.b = 1; if (it ? /italic|oblique/.test(it) : ec.i) r.i = 1; if (u ? u !== 'none' : ec.u) r.u = 1; if (st || p['style:text-line-through-type'] ? riscado(p) : ec.st) r.st = 1; const tam = PX_PT(p['fo:font-size']); if (tam) r.tam = tam; if (/^#[0-9a-f]{6}$/i.test(c || '')) { if (c !== '#000000') r.cor = c.toLowerCase(); } else if (ec.cor) r.cor = ec.cor;
  const nome = fo ? String(fo).replace(/'/g, '') : ec.fonte; if (nome) r.fonte = nome; if (/^super|^[1-9]/.test(pos) && !/^0%/.test(pos)) r.va = 'super'; else if (/^sub|^-/.test(pos)) r.va = 'sub'; return r;
}
const serial = (d) => { const m = /^(\d{4,5})-(\d\d)-(\d\d)(?:T(\d\d):(\d\d):(\d\d(?:\.\d+)?))?/.exec(d || ''); return m ? Date.UTC(+m[1], +m[2] - 1, +m[3]) / 86400000 + 25569 + ((+m[4] || 0) * 3600 + (+m[5] || 0) * 60 + (+m[6] || 0)) / 86400 : null; };
const duracao = (d) => { const m = /^(-?)P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:([\d.]+)S)?$/.exec(d || ''); return m ? ((m[1] ? -1 : 1) * ((+m[2] || 0) * 86400 + (+m[3] || 0) * 3600 + (+m[4] || 0) * 60 + (+m[5] || 0))) / 86400 : null; };

export const ODS_PODE = [['select-protected-cells', 'selectLockedCells'], ['select-unprotected-cells', 'selectUnlockedCells'], ['insert-columns', 'insertColumns'], ['insert-rows', 'insertRows'], ['delete-columns', 'deleteColumns'], ['delete-rows', 'deleteRows'], ['use-autofilter', 'autoFilter'], ['use-pivot', 'pivotTables']];
export async function lerOds(bytes, { nomeArquivo = 'planilha.ods', aoProgresso = () => {}, agora } = {}) {
  const zip = lerZip(bytes), man = (await zip.texto('META-INF/manifest.xml')) || '';
  if (/encryption-data/.test(man)) throw new Error('Este arquivo tem senha para abrir. Abra por Arquivo › Abrir do Excel, que pergunta a senha.');
  const x = await zip.texto('content.xml'), sx = (await zip.texto('styles.xml')) || '', set = (await zip.texto('settings.xml')) || '';
  if (!x || !/<office:spreadsheet\b/.test(x)) throw new Error('Este arquivo não é uma planilha do OpenDocument (.ods).');
  const E = lerEstilosOds([sx, x.slice(0, x.indexOf('<office:body'))]), padrao = estiloCelula(E, 'Default', ''), base = padrao.fonte || 'Liberation Sans', tamB = padrao.tam || 11, cache = new Map(), fora = new Map(), conta = (k, n = 1) => n && fora.set(k, (fora.get(k) || 0) + n);
  const est = (n) => { const k = n || 'Default'; if (!cache.has(k)) cache.set(k, estiloCelula(E, E.crus['table-cell'] && E.crus['table-cell'][k] ? k : 'Default', base)); return cache.get(k); };
  const medida = (fam, n, p) => { const s = n && E.crus[fam] && E.crus[fam][n]; return s ? pxDe(at((/<style:table-(?:column|row)-properties\b([^>]*)/.exec(s.d) || [])[1] || '', p)) : null; };
  const guardados = new Map(), estilo = (n, fam) => { const ch = fam + '|' + (n || ''); let o = guardados.get(ch); if (o) return o; o = {}; const mapa = E.crus[fam] || {}, l = []; let k = n, q = 0; while (k && mapa[k] && q++ < 20) { l.unshift(mapa[k].d); k = mapa[k].pai; } if (fam !== 'text' && mapa['*']) l.unshift(mapa['*'].d); for (const d of l) for (const m of d.matchAll(/([\w-]+:[\w-]+)="([^"]*)"/g)) o[m[1]] = desescapar(m[2]); if (o['style:font-name'] && E.fontes[o['style:font-name']]) o['style:font-name'] = E.fontes[o['style:font-name']]; guardados.set(ch, o); return o; };
  const K = { at, px: pxDe, texto: textoDe, formula: formulaDoOds, estilo }, regrasVal = validacoesOds(x.slice(x.indexOf('<office:spreadsheet')), K), comum = estiloCelula(E, 'Default', base), porNome = E.crus['table-cell'] || {}, estCond = (n) => { const k = porNome[n] ? n : Object.keys(porNome).find((x) => x.replace(/_([0-9a-f]{2,4})_/gi, (_, h) => String.fromCharCode(parseInt(h, 16))) === n); if (!k) return {}; const q = { ...estiloCelula(E, k, base) }; /* o nome interno troca os sinais por _5f_ */ for (const k of Object.keys(comum)) if (JSON.stringify(q[k]) === JSON.stringify(comum[k])) delete q[k]; return q; }; /* v0.6.237 */
  const pagDe = paginasDoOds(sx, at);
  const abas = [], corpo = x.slice(x.indexOf('<office:spreadsheet')), tabelas = [...corpo.matchAll(/<table:table\b([^>]*)>([\s\S]*?)<\/table:table>/g)];
  tabelas.forEach((T, it) => {
    const nome = at(T[1], 'table:name') || 'Planilha' + (it + 1), s = { nome, cel: [], larg: {}, alt: {}, ocL: {}, ocC: {}, grpL: {}, grpC: {}, mesc: [], com: {}, largP: 85, altP: 17 }, estT = E.crus.table && E.crus.table[at(T[1], 'table:style-name')];
    aoProgresso({ fase: 'aba', aba: nome, i: it + 1, n: tabelas.length, linha: 0 });
    if (at(T[1], 'table:protected') === 'true') { /* v0.6.242: aba protegida, com o que o LibreOffice deixa continuar fazendo */
      const q = (/<(?:loext|table):table-protection\b([^>]*)/.exec(T[2]) || [])[1], sim = (n) => new RegExp(`(?:loext|table):${n}="true"`).test(q || ''), k = senhaDoOds(at(T[1], 'table:protection-key'), at(T[1], 'table:protection-key-digest-algorithm') || '');
      s.prot = { a: atributosDe(new Set(q == null ? ['selectLockedCells', 'selectUnlockedCells'] : ODS_PODE.filter(([n]) => sim(n)).map((x) => x[1]))), ...(k ? { ods: k } : {}) };
    }
    if (estT && /table:display="false"/.test(estT.d)) s.oculta = true;
    const usosVal = new Map(), quadros = [], pegar = (xml, l, c) => { if (!xml.includes('<draw:')) return; const q = quadrosOds(xml, K); for (const o of q.quadros) quadros.push({ ...o, l, c }); conta('Formas e caixas de texto', q.formas); }; { const cf = condicionaisOds(T[2], K, estCond); s.extra = { cfs: cf.cfs, vals: [], objs: [] }; conta('Regras de formatação condicional que não vieram', cf.fora); } /* v0.6.237 */
    const cols = []; let l = 0, c = 0, linha = null, nivL = 0, nivC = 0; const livresAlt = {};
    /* célula por célula, em ordem: colunas, linhas e o que tem dentro */
    const qb = { qL: [], qC: [], defs: areaDoOds(at(T[1], 'table:print-ranges')) }, quebraEm = (fam, n) => { const q = n && E.crus[fam] && E.crus[fam][n]; return !!q && /fo:break-before="page"/.test(q.d); }; let titIni = 0; /* v0.6.330 (D-328) */
    const rx = /<(\/?)table:(table-header-rows|table-header-columns|table-column-group|table-row-group|table-column|table-row|table-cell|covered-table-cell|shapes)(?![\w-])([^>]*?)(\/?)>/g; let m;
    while ((m = rx.exec(T[2]))) {
      const [, fecha, tag, a, so] = m;
      if (tag === 'shapes') { if (!fecha && !so) { const z = T[2].indexOf('</table:shapes>', rx.lastIndex); if (z > 0) { pegar(T[2].slice(rx.lastIndex, z), null, null); rx.lastIndex = z + 15; } } continue; }
      if (tag === 'table-header-rows') { if (!fecha) titIni = l; else if (l > titIni) qb.defs.titLin = `${titIni + 1}:${l}`; continue; } if (tag === 'table-header-columns') { if (!fecha) titIni = cols.length; else if (cols.length > titIni) qb.defs.titCol = `${letraCol(titIni)}:${letraCol(cols.length - 1)}`; continue; }
      if (tag === 'table-column' && cols.length && quebraEm('table-column', at(a, 'table:style-name'))) qb.qC.push(cols.length); if (tag === 'table-row' && !fecha && l && quebraEm('table-row', at(a, 'table:style-name'))) qb.qL.push(l);
      if (tag === 'table-column-group') { nivC += fecha ? -1 : 1; continue; } if (tag === 'table-row-group') { nivL += fecha ? -1 : 1; continue; } /* v0.6.243 */
      if (tag === 'table-column') { const n = Math.min(+(at(a, 'table:number-columns-repeated') || 1), 16384), w = medida('table-column', at(a, 'table:style-name'), 'style:column-width'), oc = /collapse|filter/.test(at(a, 'table:visibility') || ''), d = at(a, 'table:default-cell-style-name'); for (let k = 0; k < n && cols.length < 1024; k++) { if (w != null) s.larg[cols.length] = w; if (oc) s.ocC[cols.length] = 1; if (nivC) s.grpC[cols.length] = Math.min(7, nivC); cols.push(d); } continue; }
      if (tag === 'table-row') {
        if (fecha || so) { if (so) l += +(at(a, 'table:number-rows-repeated') || 1); else if (linha) { const cheias = s.cel.slice(linha.i0); if (cheias.length && linha.n < 2000) for (let k = 1; k < linha.n; k++) for (const o of cheias) s.cel.push({ ...o, l: l + k }); l += linha.n; linha = null; } continue; }
        const n = +(at(a, 'table:number-rows-repeated') || 1), h = medida('table-row', at(a, 'table:style-name'), 'style:row-height'), oc = at(a, 'table:visibility'); if (h) livresAlt[h] = (livresAlt[h] || 0) + Math.min(n, 5000); if (n < 5000) for (let k = 0; k < n; k++) { if (h) s.alt[l + k] = h; if (/collapse|filter/.test(oc || '')) s.ocL[l + k] = 1; if (nivL) s.grpL[l + k] = Math.min(7, nivL); } linha = { n, i0: s.cel.length }; c = 0; continue;
      }
      if (fecha) continue;
      const n = +(at(a, 'table:number-columns-repeated') || 1); let dentro = '';
      if (!so) { const z = T[2].indexOf('</table:' + tag + '>', rx.lastIndex); dentro = T[2].slice(rx.lastIndex, z < 0 ? undefined : z); if (z > 0) rx.lastIndex = z + tag.length + 9; }
      if (dentro) { pegar(dentro, l, c); if (dentro.includes('<draw:')) dentro = dentro.replace(/<draw:(frame|custom-shape|g|line|rect|ellipse|circle|connector|polygon|polyline|path|control)\b[^>]*?(?:\/>|>[\s\S]*?<\/draw:\1>)/g, ''); } { const vn = at(a, 'table:content-validation-name'); if (vn && linha) { if (!usosVal.has(vn)) usosVal.set(vn, []); usosVal.get(vn).push({ l1: l, l2: l + linha.n - 1, c1: c, c2: c + n - 1 }); } } /* v0.6.237 */
      const tipo = at(a, 'office:value-type') || at(a, 'calcext:value-type'), fx = at(a, 'table:formula'), en = at(a, 'table:style-name') || cols[c]; let v;
      if (dentro.includes('<office:annotation')) { dentro = dentro.replace(/<office:annotation\b[^>]*>([\s\S]*?)<\/office:annotation>/g, (_, d) => { const t = textoDe(d); if (t) s.com[chave(l, c)] = { t }; return ''; }); }
      if (tipo === 'float' || tipo === 'percentage' || tipo === 'currency') v = Number(at(a, 'office:value')); else if (tipo === 'date') v = serial(at(a, 'office:date-value')); else if (tipo === 'time') v = duracao(at(a, 'office:time-value')); else if (tipo === 'boolean') v = at(a, 'office:boolean-value') === 'true';
      else if (tipo === 'string' || dentro) { const ruim = at(a, 'calcext:value-type') === 'error'; v = (ruim ? null : at(a, 'office:string-value')) ?? textoDe(dentro); if (ruim || (fx && /^(#(N\/D|N\/A|REF!|VALOR!|VALUE!|DIV\/0!|NOME\?|NAME\?|NUM!|NULO!|NULL!)|Err:\d+)$/.test(v))) v = { e: { '#N/D': '#N/A', '#VALOR!': '#VALUE!', '#NOME?': '#NAME?', '#NULO!': '#NULL!' }[v] || (/^#/.test(v) ? v : '#VALUE!') }; }
      if (v === null || Number.isNaN(v)) v = undefined;
      const lk = dentro.includes('<text:a ') ? desescapar((/<text:a\b[^>]*xlink:href="([^"]*)"/.exec(dentro) || [])[1] || '') : ''; /* v0.6.243 */
      const e = est(en), util = v !== undefined && v !== '' || fx || (e && (e.fundo || e.bd || (s.prot && e.lib)));
      if (util && tag === 'table-cell' || (util && e && (e.fundo || e.bd))) {
        let f, semF; if (fx) { try { f = formulaDoOds(fx); } catch { semF = true; } }
        for (let k = 0; k < Math.min(n, v !== undefined ? 16384 : 200); k++) s.cel.push({ l, c: c + k, e, ...(tag === 'table-cell' ? { v, ...(typeof v === 'string' && !fx && dentro.includes('<text:span') ? { rt: ricoDoOds(dentro, v, estilo, e || {}) } : {}), ...(lk ? { lk } : {}), ...(f ? { f, ...(at(a, 'table:number-matrix-rows-spanned') ? { da: 1 } : {}) } : semF ? { semF } : {}) } : {}) });
        if (f && at(a, 'table:number-matrix-rows-spanned')) s.matriz = [...(s.matriz || []), { l1: l, c1: c, l2: l + +at(a, 'table:number-matrix-rows-spanned') - 1, c2: c + +(at(a, 'table:number-matrix-columns-spanned') || 1) - 1 }];
      }
      const ml = +(at(a, 'table:number-rows-spanned') || 1), mc = +(at(a, 'table:number-columns-spanned') || 1); if (ml > 1 || mc > 1) s.mesc.push({ l1: l, c1: c, l2: l + ml - 1, c2: c + mc - 1 });
      c += n;
    }
    for (const q of s.matriz || []) for (const o of s.cel) if (o.l >= q.l1 && o.l <= q.l2 && o.c >= q.c1 && o.c <= q.c2 && !(o.l === q.l1 && o.c === q.c1)) o.coberta = 1;
    /* painéis congelados (settings.xml) */
    const cfg = (new RegExp(`<config:config-item-map-entry config:name="${nome.replace(/&/g, '&amp;').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}">([\\s\\S]*?)</config:config-item-map-entry>`).exec(set) || [])[1];
    if (cfg) { const g = (k) => (new RegExp(`config:name="${k}"[^>]*>([^<]*)<`).exec(cfg) || [])[1], cc = g('HorizontalSplitMode') === '2' ? +g('HorizontalSplitPosition') : 0, cl = g('VerticalSplitMode') === '2' ? +g('VerticalSplitPosition') : 0; if (cc || cl) s.cong = { l: cl, c: cc }; if (g('ShowGrid') === 'false') s.semGrade = 1; const N = (k) => Math.max(0, +g(k) || 0), v = vistaDeAgora(null, { z: g('ZoomType') === '0' || !g('ZoomType') ? N('ZoomValue') / 100 || 1 : 1, canto: { l: N('PositionBottom'), c: cc ? N('PositionRight') : N('PositionLeft') }, sel: { ativa: { l: N('CursorPositionY'), c: N('CursorPositionX') }, faixas: [] } }, s.cong); if (v) s.vistaXl = v; } /* v0.6.302: zoom, canto e célula escolhida */
    if ((/config:name="ActiveTable"[^>]*>([^<]*)</.exec(set) || [])[1] === nome.replace(/&/g, '&amp;')) s.ativa = 1;
    { const q = Object.entries(livresAlt).sort((x, y) => y[1] - x[1])[0]; if (q && +q[0] >= 8) s.altP = +q[0]; if (estT) { const k = /table:tab-color="(#[0-9a-fA-F]{6})"/.exec(estT.d); if (k) s.cor = k[1].toLowerCase(); } } /* v0.6.243: a altura da maioria é a padrão; a cor da guia */
    try { const q = estT && estT.mp ? pagDe(estT.mp, qb) : pagDe('Default', qb); if (q) s.imp = q; } catch { /* fica a página padrão */ }
    s.extra.vals = valsDaAba(usosVal, regrasVal);
    { const w = (k) => (s.ocC[k] ? 0 : s.larg[k] ?? s.largP), h = (k) => (s.ocL[k] ? 0 : s.alt[k] ?? s.altP); for (const q of quadros) { let { l, c, x: dx, y: dy } = q; if (l == null) { l = 0; c = 0; } while (dx >= w(c) && c < 16000) { dx -= w(c); c++; } while (dy >= h(l) && l < 1e6) { dy -= h(l); l++; } q.pos = { l, c, dx: Math.max(0, dx), dy: Math.max(0, dy), w: q.w, h: q.h }; } s.quadros = quadros; } /* v0.6.237: o lugar do desenho na grade */
    abas.push(s);
  });
  for (const s of abas) s.extra.objs = await objetosOds(s.quadros, zip, K, conta);
  filtrosDoOds(corpo, abas, conta); conta('Tabelas dinâmicas (vêm os valores)', (corpo.match(/<table:data-pilot-table\b/g) || []).length);
  if (zip.nomes.some((n) => /^Basic\/(?!script-lc|Standard\/script-lb)/.test(n))) conta('Macros');
  const nomes = []; for (const m of corpo.matchAll(/<table:named-expression\b([^>]*?)\/?>/g)) { try { nomes.push({ n: at(m[1], 'table:name'), ref: formulaDoOds(at(m[1], 'table:expression')) }); } catch { conta('Nomes que não deu para ler'); } } for (const m of corpo.matchAll(/<table:named-range\b([^>]*?)\/?>/g)) { const n = at(m[1], 'table:name'), r = at(m[1], 'table:cell-range-address'); try { nomes.push({ n, ref: formulaDoOds('[' + r + ']') }); } catch { conta('Nomes que não deu para ler'); } }
  const pa = (/^<office:spreadsheet\b([^>]*)/.exec(corpo) || [])[1] || '', pk = senhaDoOds(at(pa, 'table:protection-key'), at(pa, 'table:protection-key-digest-algorithm') || '');
  return completarLivro(montarLivro({ iter: iterDoOds(corpo), protPasta: at(pa, 'table:structure-protected') === 'true' ? { ...(pk ? { ods: pk } : {}) } : null, abas, nomes, fonte: base, tam: tamB, fora, nomeArquivo, bytes: bytes.length, agora, tipo: 'ods', aoProgresso }), abas);
}
