/* Vértice Docs v0.6.243 — salvar como .ods: a fórmula no jeito do OpenDocument, o código de formato de número e o texto da célula.
   Os nomes das funções são os que o LibreOffice escreve. O leitor (ods.js) usa a mesma lista para voltar. Sem tela. */
import { escapar } from './xml.js';
import { letraCol } from '../ref.js';
import { lerGuardada } from '../formula.js';
import { ehFormatoData } from '../formato.js';

export const e = (t) => escapar(String(t ?? ''), true);

/* ---------- nomes das funções ---------- */
const MS = new Set(('MAXIFS MINIFS AGGREGATE STDEV.S STDEV.P VAR.S VAR.P MODE.SNGL RANK.EQ PERCENTILE.INC QUARTILE.INC IFS SWITCH CONCAT TEXTJOIN CEILING FLOOR CEILING.MATH FLOOR.MATH CEILING.PRECISE ISO.CEILING FLOOR.PRECISE MODE.MULT RANK.AVG PERCENTRANK.INC PERCENTRANK.EXC PERCENTILE.EXC QUARTILE.EXC COVARIANCE.P COVARIANCE.S FORECAST.LINEAR GAMMALN.PRECISE NORM.DIST NORM.INV NORM.S.DIST NORM.S.INV LOGNORM.DIST LOGNORM.INV BINOM.DIST BINOM.INV NEGBINOM.DIST POISSON.DIST EXPON.DIST GAMMA.DIST GAMMA.INV BETA.DIST BETA.INV WEIBULL.DIST CHISQ.DIST CHISQ.DIST.RT CHISQ.INV CHISQ.INV.RT CHISQ.TEST T.DIST T.DIST.2T T.DIST.RT T.INV T.INV.2T T.TEST F.DIST.RT F.INV.RT F.TEST HYPGEOM.DIST Z.TEST CONFIDENCE.NORM CONFIDENCE.T FORECAST.ETS FORECAST.ETS.CONFINT FORECAST.ETS.SEASONALITY FORECAST.ETS.STAT ERF.PRECISE ERFC.PRECISE ENCODEURL NETWORKDAYS.INTL WORKDAY.INTL '
  + 'LET XMATCH XLOOKUP UNIQUE SEQUENCE RANDARRAY FILTER SORT SORTBY TRIMRANGE TEXTBEFORE TEXTAFTER TEXTSPLIT VALUETOTEXT ARRAYTOTEXT VSTACK HSTACK CHOOSECOLS CHOOSEROWS TAKE DROP TOCOL TOROW WRAPCOLS WRAPROWS EXPAND LAMBDA ISOMITTED MAP REDUCE SCAN BYROW BYCOL MAKEARRAY ECMA.CEILING BINOM.DIST.RANGE REGEXTEST REGEXEXTRACT REGEXREPLACE GROUPBY PIVOTBY IMAGE PERCENTOF').split(' '));
const TROCA = { 'SKEW.P': 'SKEWP', NORMSDIST: 'LEGACY.NORMSDIST', NORMSINV: 'LEGACY.NORMSINV', CHIDIST: 'LEGACY.CHIDIST', CHIINV: 'LEGACY.CHIINV', CHITEST: 'LEGACY.CHITEST', TDIST: 'LEGACY.TDIST', FDIST: 'LEGACY.FDIST', FINV: 'LEGACY.FINV', 'F.DIST': 'FDIST', 'F.INV': 'FINV', FORMULATEXT: 'FORMULA' };
const VOLTA = Object.fromEntries(Object.entries(TROCA).map(([a, b]) => [b, a]));
/** o nome como o OpenDocument escreve → como o Excel escreve (LEGACY.FDIST → FDIST, FDIST → F.DIST) */
export const nomeDoOds = (n) => { const s = n.replace(/^(?:COM\.MICROSOFT|COM\.SUN\.STAR\.SHEET\.ADDIN\.ANALYSIS\.GET|_xlfn)\.?/i, ''); return s !== n ? s : VOLTA[n.toUpperCase()] || n; };

/* ---------- fórmula ---------- */
export const abaOds = (nome) => `$${/^[A-Za-z_À-ÿ][\wÀ-ÿ]*$/.test(nome) && !/^[A-Za-z]{1,3}\d+$/.test(nome) ? nome : `'${String(nome).replace(/'/g, "''")}'`}`;
const cel = (l, c, al, ac) => `.${ac ? '$' : ''}${letraCol(c)}${al ? '$' : ''}${l + 1}`;
/** o conteúdo de [ ]: aba + célula ou faixa */
export function refOds(n, area) {
  const a = n.aba == null ? '' : abaOds(n.aba), z = n.ate == null ? '' : abaOds(n.ate); /* v0.6.258: várias abas */
  if (n.t === 'ref' && z) return a + cel(n.l, n.c, n.al, n.ac) + ':' + z + cel(n.l, n.c, n.al, n.ac);
  if (n.t === 'ref') return a + cel(n.l, n.c, n.al, n.ac) + (area ? ':' + cel(n.l + area.nl - 1, n.c + area.nc - 1, n.al, n.ac) : '');
  if (n.tipo === 'col') return `${a}.${n.ac1 ? '$' : ''}${letraCol(n.c1)}$1:${z}.${n.ac2 ? '$' : ''}${letraCol(n.c2)}$1048576`;
  if (n.tipo === 'lin') return `${a}.$A${n.al1 ? '$' : ''}${n.l1 + 1}:${z}.$XFD${n.al2 ? '$' : ''}${n.l2 + 1}`;
  return a + cel(n.l1, n.c1, n.al1, n.ac1) + ':' + z + cel(n.l2, n.c2, n.al2, n.ac2);
}
/* o LibreOffice 24.8 e o 25.8 passaram a calcular estas; as outras do Excel 365 ele não tem: vão com o valor, para não virar #NOME? */
const LO_248 = new Set('LET XMATCH XLOOKUP UNIQUE SEQUENCE RANDARRAY FILTER SORT SORTBY'.split(' ')), LO_258 = new Set('TEXTBEFORE TEXTAFTER TEXTSPLIT VSTACK HSTACK CHOOSECOLS CHOOSEROWS TAKE DROP TOCOL TOROW WRAPCOLS WRAPROWS EXPAND'.split(' '));
const SEM_LO = new Set('LAMBDA ISOMITTED MAP REDUCE SCAN BYROW BYCOL MAKEARRAY TRIMRANGE VALUETOTEXT ARRAYTOTEXT PHONETIC DBCS REGEXTEST REGEXEXTRACT REGEXREPLACE GROUPBY PIVOTBY IMAGE PERCENTOF'.split(' '));
/** as funções da fórmula: { sem: [as que o LibreOffice não tem], v: '24.8' | '25.8' | '' } */
export function versaoLo(n) { const sem = new Set(); let v = ''; const vai = (x) => { if (!x || typeof x !== 'object') return; if (Array.isArray(x)) { x.forEach(vai); return; } if (x.t === 'fn') { const k = String(x.n).toUpperCase(); if (SEM_LO.has(k)) sem.add(k); else if (LO_258.has(k)) v = '25.8'; else if (LO_248.has(k) && !v) v = '24.8'; } else if (x.t === 'chamada') sem.add('LAMBDA'); for (const q of ['a', 'b', 'f', 'args', 'lin']) if (x[q] && typeof x[q] === 'object') vai(x[q]); }; vai(n); return { sem: [...sem], v }; }
/** a fórmula guardada → árvore; a aba apagada (Plan1!#REF!) vira só o erro */
export function arvoreDe(f) { try { return lerGuardada(f); } catch (er) { if (!/#REF!/.test(f)) throw er; return lerGuardada(f.replace(/(?:'(?:[^']|'')+'|[^\s'!(),;:+\-*/^&=<>"{}]+)!#REF!/g, '#REF!').replace(/#REF!:#REF!/g, '#REF!')); } }
/** árvore da fórmula → texto do OpenFormula (sem o "of:="). derrama(ref) → { nl, nc } do que A1# ocupa agora, ou null. */
export function formulaOds(n, derrama = () => null) {
  const w = (x) => formulaOds(x, derrama);
  switch (n.t) {
    case 'num': return String(n.v).replace('e', 'E');
    case 'str': return '"' + n.v.replace(/"/g, '""') + '"';
    case 'bool': return n.v ? 'TRUE()' : 'FALSE()';
    case 'err': return n.v;
    case 'ref': { if (!n.spill) return `[${refOds(n)}]`; const a = derrama(n); if (!a) throw new Error('derramada'); return `[${refOds(n, a)}]`; }
    case 'area': return `[${refOds(n)}]`;
    case 'nome': case 'eta': return n.n;
    case 'fn': { if (n.n === 'SINGLE' && n.args.length === 1) return w(n.args[0]); const k = String(n.n).toUpperCase(); return (TROCA[k] || (MS.has(k) ? 'COM.MICROSOFT.' + k : k)) + '(' + n.args.map(w).join(';') + ')'; }
    case 'paren': return '(' + w(n.a) + ')';
    case 'chamada': return w(n.f) + '(' + n.args.map(w).join(';') + ')';
    case 'bin': return w(n.a) + (n.o === ' ' ? '!' : n.o === ',' ? '~' : n.o) + w(n.b);
    case 'un': return n.o === '@' ? w(n.a) : n.o + w(n.a);
    case 'pct': return w(n.a) + '%';
    case 'arr': return '{' + n.lin.map((l) => l.map(w).map((x) => x.replace(/^(TRUE|FALSE)\(\)$/, '$1')).join(';')).join('|') + '}';
    default: return '';
  }
}

/* ---------- texto ---------- */
const linhaTx = (t) => escapar(t).replace(/\t/g, '<text:tab/>').replace(/^ | {2,}| $/g, (s) => (s.length === 1 ? '<text:s/>' : ` <text:s text:c="${s.length - 1}"/>`));
export const paragrafos = (t, link) => String(t).split(/\r\n|\r|\n/).map((x) => `<text:p>${link ? `<text:a xlink:href="${e(link)}" xlink:type="simple">${linhaTx(x)}</text:a>` : linhaTx(x)}</text:p>`).join('');

/** v0.6.314: o texto com pedaços de outra letra. estilo(r) → o nome do estilo do pedaço */
export function paragrafosRico(rt, estilo, link) {
  const ls = [[]]; for (const r of rt) r.t.split(/\r\n|\r|\n/).forEach((t, i) => { if (i) ls.push([]); if (t) ls[ls.length - 1].push({ r, t }); });
  return ls.map((l) => { const d = l.map(({ r, t }) => (r.p ? `<text:span text:style-name="${estilo(r)}">${linhaTx(t)}</text:span>` : linhaTx(t))).join(''); return `<text:p>${link ? `<text:a xlink:href="${e(link)}" xlink:type="simple">${d}</text:a>` : d}</text:p>`; }).join('');
}

/* ---------- formato de número ---------- */
const CORES = { black: '#000000', preto: '#000000', blue: '#0000ff', azul: '#0000ff', cyan: '#00ffff', ciano: '#00ffff', green: '#00ff00', verde: '#00ff00', magenta: '#ff00ff', red: '#ff0000', vermelho: '#ff0000', white: '#ffffff', branco: '#ffffff', yellow: '#ffff00', amarelo: '#ffff00' };
const partirSecoes = (cod) => { const out = ['']; let asp = false, col = false; for (let i = 0; i < cod.length; i++) { const ch = cod[i]; if (!asp && (ch === '\\' || ch === '_' || ch === '*')) { out[out.length - 1] += ch + (cod[++i] ?? ''); continue; } if (ch === '"') asp = !asp; else if (!asp && ch === '[') col = true; else if (!asp && ch === ']') col = false; else if (ch === ';' && !asp && !col) { out.push(''); continue; } out[out.length - 1] += ch; } return out; };
const tx = (t) => (t === '' ? '' : `<number:text>${escapar(t)}</number:text>`);
const longo = (s) => (s ? ' number:style="long"' : '');

/** Uma seção do código → { tipo, corpo, cor, cond, solto: atributos do estilo } */
function secao(s, data) {
  const pecas = []; let cor = null, cond = null, i = 0, solto = '';
  while (i < s.length) {
    const ch = s[i];
    if (ch === '"') { const j = s.indexOf('"', i + 1), f = j < 0 ? s.length : j; pecas.push({ t: 'tx', v: s.slice(i + 1, f) }); i = f + 1; continue; }
    if (ch === '\\') { pecas.push({ t: 'tx', v: s[i + 1] || '' }); i += 2; continue; }
    if (ch === '_') { pecas.push({ t: 'vao', v: s[i + 1] || ' ' }); i += 2; continue; }
    if (ch === '*') { pecas.push({ t: 'enche', v: s[i + 1] || ' ' }); i += 2; continue; }
    if (ch === '[') {
      const j = s.indexOf(']', i), d = s.slice(i + 1, j < 0 ? s.length : j), k = d.toLowerCase(); i = j < 0 ? s.length : j + 1;
      if (CORES[k]) cor = CORES[k]; else if (/^[<>=]/.test(d)) cond = d; else if (/^\$/.test(d)) { const v = d.slice(1).replace(/-[^-]*$/, ''); if (v) pecas.push({ t: 'moeda', v, br: /-416$/.test(d) }); } else if (/^(h+|m+|s+)$/.test(k)) { solto = ' number:truncate-on-overflow="false"'; pecas.push({ t: 'd', v: k }); }
      continue;
    }
    if (/^general/i.test(s.slice(i))) { pecas.push({ t: 'geral' }); i += 7; continue; }
    if (data) { const m = /^(?:AM\/PM|A\/P|d+|m+|y+|h+|s+(?:[.,]0+)?|e+)/i.exec(s.slice(i)); if (m) { pecas.push({ t: 'd', v: m[0].toLowerCase() }); i += m[0].length; continue; } }
    else if (/[0#?]/.test(ch) || (ch === '.' && /[0#?]/.test(s[i + 1] || ''))) {
      const m = /^[0#?., ]*[0#?.,](?:\s*\/\s*[0#?\d]+|[eE][+-]?[0#?]+)?/.exec(s.slice(i)), v = m[0]; pecas.push({ t: /\//.test(v) ? 'fra' : 'num', v }); i += v.length; continue;
    }
    if (ch === '@') { pecas.push({ t: 'arroba' }); i++; continue; }
    pecas.push({ t: 'tx', v: ch }); i++;
  }
  /* "000"."000"-"00: algarismos separados por texto são um número só, com o texto no meio */
  const ns = pecas.filter((p) => p.t === 'num'); if (!data && ns.length > 1) {
    const a = pecas.indexOf(ns[0]), b = pecas.indexOf(ns[ns.length - 1]), meio = pecas.slice(a, b + 1);
    if (meio.every((p) => p.t === 'num' || p.t === 'tx') && ns.every((p) => /^[0#?]+$/.test(p.v))) { let resta = ns.reduce((q, p) => q + p.v.length, 0); const dentro = [], v = ns.map((p) => p.v).join(''); for (const p of meio) { if (p.t === 'num') resta -= p.v.length; else dentro.push({ pos: resta, v: p.v }); } pecas.splice(a, b - a + 1, { t: 'num', v, dentro }); }
  }
  let tipo = data ? 'time' : 'number', corpo = '', junta = ''; const solta = () => { corpo += tx(junta); junta = ''; }, ds = pecas.filter((p) => p.t === 'd'); let nd = 0;
  for (const p of pecas) {
    if (p.t === 'tx') { junta += p.v; if (!data && p.v.includes('%') && ns.length) tipo = 'percentage'; continue; }
    solta();
    if (p.t === 'vao') corpo += `<number:text loext:blank-width-char="${e(p.v)}"> </number:text>`;
    else if (p.t === 'enche') corpo += `<number:fill-character>${escapar(p.v)}</number:fill-character>`;
    else if (p.t === 'moeda') { if (p.br) { corpo += '<number:currency-symbol number:language="pt" number:country="BR">' + escapar(p.v) + '</number:currency-symbol>'; if (tipo === 'number') tipo = 'currency'; } else corpo += tx(p.v); }
    else if (p.t === 'geral') corpo += '<number:number number:min-integer-digits="1"/>';
    else if (p.t === 'arroba') { corpo += '<number:text-content/>'; tipo = 'text'; }
    else if (p.t === 'fra') { const [ini, den] = p.v.split('/'), m = /^(.*?)\s*([0#?]+)\s*$/.exec(ini) || [null, '', '?'], int = (m[1].match(/0/g) || []).length, d = den.trim(), n = d.length; corpo += `<number:fraction${m[1].trim() ? ` number:min-integer-digits="${int}"` : ''} number:min-numerator-digits="${m[2].length}" ${/^\d*[1-9]\d*$/.test(d) ? `number:denominator-value="${d}"` : `number:min-denominator-digits="${n}" number:max-denominator-value="${10 ** n - 1}"`}/>`; }
    else if (p.t === 'num') {
      const x = /^([0#?., ]*?)([eE][+-]?[0#?]+)?$/.exec(p.v), t = x[1].replace(/ /g, ''), fim = /,+$/.exec(t), q = fim ? t.slice(0, -fim[0].length) : t, [int0, dec = ''] = q.split('.'), g = int0.includes(','), int = int0.replace(/,/g, ''), zeros = (int.match(/0/g) || []).length, max = dec.length, min = (dec.match(/0/g) || []).length, vaz = (int.match(/\?/g) || []).length;
      const a = ` number:decimal-places="${max}" number:min-decimal-places="${min}"${max > min ? ' number:decimal-replacement=""' : ''} number:min-integer-digits="${zeros + vaz}"${vaz ? ` loext:max-blank-integer-digits="${vaz}"` : ''}${g ? ' number:grouping="true"' : ''}`;
      if (x[2]) { const ex = (x[2].match(/[0#?]/g) || []).length; corpo += `<number:scientific-number${a} number:min-exponent-digits="${ex}" number:exponent-interval="${Math.max(1, int.length)}" number:forced-exponent-sign="${x[2][1] === '+'}"/>`; }
      else corpo += `<number:number${a}${fim ? ` number:display-factor="${1000 ** fim[0].length}"` : ''}${p.dentro ? `>${p.dentro.map((d) => `<number:embedded-text number:position="${d.pos}">${escapar(d.v)}</number:embedded-text>`).join('')}</number:number>` : '/>'}`;
    } else if (p.t === 'd') {
      const v = p.v, n = v.length, ant = ds[nd - 1], prox = ds[nd + 1]; nd++; const min = v[0] === 'm' && n <= 2 && ((ant && /^[h[]/.test(ant.v)) || (prox && /^s/.test(prox.v)) || solto);
      if (v[0] === 'a') corpo += '<number:am-pm/>'; else if (v[0] === 'h') corpo += `<number:hours${longo(n > 1)}/>`; else if (min) corpo += `<number:minutes${longo(n > 1)}/>`;
      else if (v[0] === 's') { const c = (v.split(/[.,]/)[1] || '').length; corpo += `<number:seconds${longo(/^ss/.test(v))}${c ? ` number:decimal-places="${c}"` : ''}/>`; }
      else { tipo = 'date'; corpo += v[0] === 'd' ? (n > 2 ? `<number:day-of-week${longo(n > 3)}/>` : `<number:day${longo(n === 2)}/>`) : v[0] === 'm' ? `<number:month${longo(n === 2 || n === 4)}${n > 2 ? ' number:textual="true"' : ''}/>` : `<number:year${longo(n > 2)}/>`; }
    }
  }
  solta(); return { tipo, corpo: corpo || '<number:text/>', cor, cond, solto };
}
/** código do Excel → os estilos de número (o principal se chama nome; as outras partes, nomeP0, nomeP1...) */
export function numeroOds(cod, nome) {
  const data = ehFormatoData(cod), ss = partirSecoes(cod).slice(0, 4).map((s) => secao(s, data && ehFormatoData(s)));
  const um = (s, n, mapas = '', parte) => `<number:${s.tipo}-style style:name="${n}"${parte ? ' style:volatile="true"' : ''}${s.solto}>${s.cor ? `<style:text-properties fo:color="${s.cor}"/>` : ''}${s.corpo}${mapas}</number:${s.tipo}-style>`;
  if (ss.length === 1) return um(ss[0], nome);
  const comCond = ss.some((s) => s.cond), cond = (s, i) => (s.cond ? s.cond.replace('<>', '!=') : comCond ? (i === 0 ? '>0' : '<0') : ss.length === 2 ? '>=0' : ['>0', '<0', '=0'][i]), n = ss.length - 1;
  return ss.slice(0, n).map((s, i) => um(s, `${nome}P${i}`, '', true)).join('') + um(ss[n], nome, ss.slice(0, n).map((s, i) => `<style:map style:condition="value()${e(cond(s, i))}" style:apply-style-name="${nome}P${i}"/>`).join(''));
}
