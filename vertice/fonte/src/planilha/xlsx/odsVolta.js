/* Vértice Docs v0.6.243 — ler o .ods: o que a volta de um arquivo salvo aqui precisa (e também vale para os do LibreOffice): formatos de número com
   partes (positivo;negativo;zero;texto), cores e condições, filtros da aba e os nomes das funções. Sem tela. */
import { desescapar } from './xml.js';
import { faixasOds } from './odsExtras.js';
import { lerChave } from '../ref.js';
export { nomeDoOds } from './odsTexto.js';

const at = (s, n) => { const m = new RegExp(`(?:^|\\s)${n}="([^"]*)"`).exec(s); return m ? desescapar(m[1]) : null; };
const COR = { '#000000': '[Black]', '#0000ff': '[Blue]', '#00ffff': '[Cyan]', '#00ff00': '[Green]', '#ff00ff': '[Magenta]', '#ff0000': '[Red]', '#ffffff': '[White]', '#ffff00': '[Yellow]' };
const texto = (t) => (t === '' ? '' : /^[\s/:().,%-]+$/.test(t) ? t : '"' + t.replace(/"/g, '') + '"');

/** Um estilo de número do OpenDocument → o código de formato do Excel. outros(nome) → o código das partes já lidas. */
export function formatoDe(tipo, atr, dentro, outros = () => null) {
  let s = '', geral = false;
  for (const m of dentro.matchAll(/<number:([\w-]+)([^>]*?)(?:\/>|>([\s\S]*?)<\/number:\1>)/g)) {
    const [, n, a, tx] = m, longo = at(a, 'number:style') === 'long';
    if (n === 'number' || n === 'scientific-number') {
      const max = at(a, 'number:decimal-places'), mn = at(a, 'number:min-decimal-places'), casas = +(max || mn || 0), int = +(at(a, 'number:min-integer-digits') ?? 1), g = at(a, 'number:grouping') === 'true', vaz = +(at(a, 'loext:max-blank-integer-digits') || 0);
      if (n === 'number' && max == null && mn == null && !g && int <= 1) { s += 'General'; geral = true; continue; }
      const fixas = at(a, 'number:decimal-replacement') === '' ? (mn != null && +mn < casas ? +mn : 0) : casas, zeros = Math.max(0, int - vaz); let q = '?'.repeat(vaz) + '0'.repeat(zeros) || (g ? '' : '#'); if (g) q = zeros > 3 ? '0'.repeat(zeros) : '#,##' + (zeros ? '0' : '#');
      const emb = [...String(tx || '').matchAll(/<number:embedded-text\b([^>]*)>([^<]*)</g)].map((x) => [+at(x[1], 'number:position'), desescapar(x[2])]).sort((x, y) => y[0] - x[0]);
      if (emb.length && !g) { let r = '', resta = q.length; for (const [pos, t] of emb) { const k = resta - pos; if (k > 0) { r += q.slice(q.length - resta, q.length - pos); resta = pos; } r += '"' + t.replace(/"/g, '') + '"'; } q = r + (resta ? q.slice(-resta) : ''); }
      const fat = +(at(a, 'number:display-factor') || 1), mil = fat >= 1000 ? ','.repeat(Math.round(Math.log10(fat) / 3)) : '';
      s += q + (casas ? '.' + '0'.repeat(fixas) + '#'.repeat(casas - fixas) : '') + mil + (n === 'scientific-number' ? 'E' + (at(a, 'number:forced-exponent-sign') === 'false' ? '-' : '+') + '0'.repeat(+(at(a, 'number:min-exponent-digits') || 2)) : '');
    } else if (n === 'fraction') { const num = +(at(a, 'number:min-numerator-digits') || 1), den = at(a, 'number:denominator-value'); s += (at(a, 'number:min-integer-digits') != null ? '# ' : '') + '?'.repeat(num) + '/' + (den || '?'.repeat(+(at(a, 'number:min-denominator-digits') || 1))); }
    else if (n === 'text') {
      const t = desescapar(tx || ''), vao = at(a, 'loext:blank-width-char'); if (!vao) { s += texto(t); continue; }
      const onde = new Map(); for (const x of vao.matchAll(/([\s\S])(\d*)/g)) onde.set(+(x[2] || 0), x[1]); let p = ''; for (let i = 0; i < t.length; i++) { if (onde.has(i) && t[i] === ' ') { s += texto(p) + '_' + onde.get(i); p = ''; } else p += t[i]; } s += texto(p);
    } else if (n === 'fill-character') s += '*' + (desescapar(tx || '') || ' ');
    else if (n === 'currency-symbol') s += '"' + desescapar(tx || '').replace(/"/g, '') + '"';
    else if (n === 'day') s += longo ? 'dd' : 'd'; else if (n === 'month') s += at(a, 'number:textual') === 'true' ? (longo ? 'mmmm' : 'mmm') : longo ? 'mm' : 'm'; else if (n === 'year') s += longo ? 'yyyy' : 'yy';
    else if (n === 'day-of-week') s += longo ? 'dddd' : 'ddd'; else if (n === 'hours') s += at(atr, 'number:truncate-on-overflow') === 'false' ? '[h]' : longo ? 'hh' : 'h'; else if (n === 'minutes') s += at(atr, 'number:truncate-on-overflow') === 'false' && !/h/.test(s) ? '[mm]' : longo ? 'mm' : 'm';
    else if (n === 'seconds') { const d = +(at(a, 'number:decimal-places') || 0); s += (longo ? 'ss' : 's') + (d ? '.' + '0'.repeat(d) : ''); } else if (n === 'am-pm') s += 'AM/PM'; else if (n === 'text-content') s += '@';
  }
  if (tipo === 'boolean') return '';
  s = (COR[(/fo:color="(#[0-9a-f]{6})"/i.exec(dentro) || [])[1]] || '') + s;
  const partes = [...dentro.matchAll(/<style:map\b([^>]*?)\/>/g)].map((k) => [(at(k[1], 'style:condition') || '').replace(/^value\(\)/, '').replace('!=', '<>'), outros(at(k[1], 'style:apply-style-name'))]).filter((k) => k[1] != null);
  if (!partes.length) return geral && s === 'General' ? '' : s;
  const cs = partes.map((k) => k[0]).join(' '), comum = cs === '>=0' || cs === '>0 <0' || cs === '>0 <0 =0';
  return partes.map(([c, q]) => (comum ? '' : `[${c}]`) + q).join(';') + ';' + s;
}

/** filtros da aba (<table:database-range> com as setas) → s.fil; o que não dá vai para a conta do relatório */
export function filtrosDoOds(corpo, abas, conta) {
  for (const m of corpo.matchAll(/<table:database-range\b([^>]*?)(?:\/>|>([\s\S]*?)<\/table:database-range>)/g)) {
    if (at(m[1], 'table:display-filter-buttons') !== 'true') continue; const r = at(m[1], 'table:target-range-address') || '', q = /^(?:\$?'((?:[^']|'')+)'|\$?([^'.]+))\./.exec(r), nome = q && (q[1] != null ? q[1].replace(/''/g, "'") : q[2]), s = abas.find((x) => x.nome === nome), fx = faixasOds(r).split(' ')[0], [a, b] = fx.split(':').map(lerChave);
    if (!s || s.fil || !a || !b) { conta('Filtro automático (as setas; as linhas escondidas continuam escondidas)'); continue; }
    const cr = {}; let perdeu = false; for (const f of (m[2] || '').matchAll(/<table:filter-condition\b([^>]*?)(?:\/>|>([\s\S]*?)<\/table:filter-condition>)/g)) { const its = [...(f[2] || '').matchAll(/<table:filter-set-item\b([^>]*?)\/?>/g)].map((x) => at(x[1], 'table:value') ?? ''), col = a.c + +(at(f[1], 'table:field-number') || 0); if (at(f[1], 'table:operator') !== '=' || cr[col]) { perdeu = true; continue; } cr[col] = { v: its.length ? its : [at(f[1], 'table:value') ?? ''] }; }
    s.fil = { fx, cr }; if (perdeu) conta('Critérios de filtro (as linhas escondidas continuam escondidas)');
  }
}
