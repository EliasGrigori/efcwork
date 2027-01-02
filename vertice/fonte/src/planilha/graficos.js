/* EFCdocs v0.6.0 — gráficos: regras puras (sem tela).
   Um gráfico é um objeto da aba (objetos.js), tipo 'grafico':
     { id, tipo:'grafico', l, c, dx, dy, w, h, g: { t, titulo, dados:{ aba, fx }, porLinhas?, op:{...} } }
   t: colunas | barras | linha | area | pizza | rosca | combinado | pareto | controle | histograma | dispersao
   op: legenda ('dir'|'baixo'|'nao'), rotulos (bool), meta (número), lsc/lic (números; vazios = calculados), cores ([hex]),
       eixoX / eixoY (títulos), empilhado (bool, colunas/barras/área)
   Motor próprio em SVG (decisão do Elias, 27/10/2026: o npm está fechado aqui; dá para trocar por ECharts depois). */

export const TIPOS_GRAFICO = [
  ['colunas', 'Colunas'], ['barras', 'Barras'], ['linha', 'Linha'], ['area', 'Área'],
  ['pizza', 'Pizza'], ['rosca', 'Rosca'], ['combinado', 'Colunas + linha'],
  ['pareto', 'Pareto'], ['controle', 'Carta de controle'], ['histograma', 'Histograma'], ['dispersao', 'Dispersão'],
  ['velocimetro', 'Velocímetro'], ['radar', 'Radar'], ['bolhas', 'Bolhas'], ['acoes', 'Ações'], /* v0.6.332 */ ['superficie', 'Superfície'], /* v0.6.339 */
];
export const NOME_TIPO = { ...Object.fromEntries(TIPOS_GRAFICO), excel: 'Gráfico do Excel', cx: 'Gráfico do Excel 2016' };
/* paleta segura para daltonismo (base Okabe-Ito, ajustada ao tom do EFCdocs) */
export const PALETA_GRAFICO = ['#0f6e8c', '#e09b2d', '#2e8b57', '#c0504d', '#7b5ea7', '#5aa9c9', '#a5762a', '#6b7a86'];
export const COR_FORA = '#c0392b';
export const COR_MEDIA = '#2e8b57';

/** v0.6.247: os tipos novos do Excel que se escolhem na faixa e na janela Inserir gráfico (a janela deles é a graficoNovoUi.jsx). */
export const NOVOS_CX = [['waterfall', 'Cascata'], ['funnel', 'Funil'], ['treemap', 'Mapa de Árvore'], ['sunburst', 'Explosão Solar'], ['boxWhisker', 'Caixa Estreita']];
const ehNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** v0.6.228: o gráfico ligado a uma tabela dinâmica guarda "resumo" no lugar das células; a parte do resumo que ele usa fica em aba.din.graf
    (dinamica.js) e muda junto com ela. Devolve { f, ocultos, resumo } ou null se o texto não é "resumo". */
export const FX_RESUMO = 'resumo';
/** v0.6.233: "resumo~d2" é o da segunda tabela dinâmica da aba (aba.dins). */
export const ehFxResumo = (fx) => /^resumo(~d\d+)?$/i.test(String(fx || '').split('!').pop().trim());
export const fxDoResumo = (ref) => { const k = String(ref || '').split('~')[1]; return k ? FX_RESUMO + '~' + k : FX_RESUMO; };
export function faixaDoResumo(aba, fx, ocultos = null) {
  if (!ehFxResumo(fx)) return null;
  const k = String(fx).trim().toLowerCase().split('~')[1], din = aba && (k ? (aba.dins || []).find((d) => d.k === k) : aba.din), q = din && din.graf; if (!q) return { f: null };
  const l = { ...((ocultos && ocultos.l) || {}) }, c = { ...((ocultos && ocultos.c) || {}) }; for (const x of q.pl || []) l[x] = true; for (const x of q.pc || []) c[x] = true;
  return { f: { l1: q.l1, c1: q.c1, l2: q.l2, c2: q.c2 }, ocultos: { l, c }, resumo: q };
}

/**
 * Lê a faixa e separa títulos, categorias e séries.
 * ler(l, c) → valor da célula · texto(l, c) → como aparece (data formatada, etc.)
 */
export function dadosDaFaixa(f, ler, texto, porLinhas = false, fmtDe = null, ocultos = null, resumo = null) {
  const m = [];
  /* v0.6.1: como no Excel, linhas e colunas ocultas ficam fora do gráfico (a não ser que ele peça para mostrar) */
  const ls = [], cs = [];
  for (let l = f.l1; l <= f.l2; l++) if (!(ocultos && ocultos.l[l]) || l === f.l1) ls.push(l);
  for (let c = f.c1; c <= f.c2; c++) if (!(ocultos && ocultos.c[c]) || c === f.c1) cs.push(c);
  for (const l of ls) { const r = []; for (const c of cs) r.push({ v: ler(l, c), t: texto(l, c), l, c }); m.push(r); }
  /* por colunas: cada coluna é uma série; por linhas: cada linha é uma série */
  const g = porLinhas ? m[0].map((_, j) => m.map((r) => r[j])) : m;
  const nL = g.length, nC = nL ? g[0].length : 0;
  if (!nL || !nC) return { cats: [], series: [] };
  const vazioOuTexto = (x) => x.v == null || x.v === '' || typeof x.v === 'string';
  /* primeira linha é título se tem algum texto e as de baixo têm número */
  const temNumAbaixo = (j) => g.slice(1).some((r) => ehNum(r[j].v));
  let cab = resumo ? nL > 1 : nL > 1 && g[0].some((x) => typeof x.v === 'string' && x.v.trim()) && g[0].every((x, j) => vazioOuTexto(x) || !temNumAbaixo(j));
  const corpo = cab ? g.slice(1) : g;
  /* primeira coluna é categoria se não é número (texto) ou se é data/hora formatada, e há mais colunas */
  const col0 = corpo.map((r) => r[0]);
  const pareceData = !resumo && col0.length && col0.every((x) => x.v == null || (ehNum(x.v) && /[/:]/.test(x.t || '')));
  const temCat = nC > 1 && (!!resumo || col0.some((x) => typeof x.v === 'string') || pareceData);
  const j0 = temCat ? 1 : 0;
  const cats = corpo.map((r, i) => (temCat ? String(r[0].t ?? r[0].v ?? '') : String(i + 1)));
  const series = [];
  for (let j = j0; j < nC; j++) {
    const vals = corpo.map((r) => (ehNum(r[j].v) ? r[j].v : typeof r[j].v === 'boolean' ? +r[j].v : null));
    if (!vals.some((v) => v != null)) continue;
    const nome = resumo && resumo.nomes && resumo.nomes[g[0][j].c - f.c1] ? resumo.nomes[g[0][j].c - f.c1] : cab ? String(g[0][j].t || g[0][j].v || '').trim() || `Série ${series.length + 1}` : `Série ${series.length + 1}`;
    /* j: posição na faixa (conta as ocultas, para as referências do Excel) */
    const cel = corpo.find((r) => ehNum(r[j].v));
    const jf = porLinhas ? (cel ? cel[j].l - f.l1 : j) : (cel ? cel[j].c - f.c1 : j);
    const s = { nome, vals, j: jf };
    if (fmtDe && cel) { const nf = fmtDe(cel[j].l, cel[j].c); if (nf && nf !== 'General') s.fmt = nf; }
    series.push(s);
  }
  const out = { cats, series, temCat, cab, data: !!pareceData };
  if (pareceData && temCat) {
    out.catsNum = corpo.map((r) => (ehNum(r[0].v) ? r[0].v : null));
    const x0 = corpo.find((r) => ehNum(r[0].v));
    out.catsFmt = (fmtDe && x0 && fmtDe(x0[0].l, x0[0].c)) || (/:/.test((x0 && x0[0].t) || '') ? (/\//.test(x0[0].t) ? 'dd/mm/yyyy hh:mm' : 'hh:mm') : 'dd/mm/yyyy');
  }
  if (ocultos && (ls.length < f.l2 - f.l1 + 1 || cs.length < f.c2 - f.c1 + 1)) out.ocultas = (f.l2 - f.l1 + 1 - ls.length) + (f.c2 - f.c1 + 1 - cs.length);
  return out;
}

/** Os 3 tipos que mais combinam com os dados (o primeiro é o recomendado). */
export function recomendar(d) {
  const n = d.series.length;
  if (!n) return ['colunas', 'linha', 'barras'];
  if (!d.temCat) {
    if (n === 1) return ['histograma', 'controle', 'linha'];
    if (n === 2) return ['dispersao', 'linha', 'colunas'];
    return ['linha', 'colunas', 'area'];
  }
  if (d.data) return n === 1 ? ['linha', 'controle', 'colunas'] : ['linha', 'combinado', 'area'];
  if (n === 1) {
    const pos = d.series[0].vals.every((v) => v == null || v >= 0);
    return d.cats.length <= 8 && pos ? ['colunas', 'pareto', 'rosca'] : ['colunas', 'pareto', 'barras'];
  }
  return n === 2 ? ['colunas', 'combinado', 'linha'] : ['colunas', 'linha', 'barras'];
}

/* ---------- contas da qualidade ---------- */
export function pareto(d) {
  const s = d.series[0];
  if (!s) return { cats: [], vals: [], acum: [] };
  const pares = d.cats.map((c, i) => [c, s.vals[i] || 0]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const tot = pares.reduce((a, [, v]) => a + v, 0) || 1;
  let acc = 0;
  return { cats: pares.map((p) => p[0]), vals: pares.map((p) => p[1]), acum: pares.map(([, v]) => { acc += v; return (acc / tot) * 100; }), total: tot };
}
/** Carta de controle de valores individuais (I-MR): média, σ pela amplitude móvel (MR/1,128), LSC/LIC = média ± 3σ. */
export function cartaControle(vals, op = {}) {
  const x = vals.filter(ehNum);
  const n = x.length;
  const media = n ? x.reduce((a, b) => a + b, 0) / n : 0;
  let mr = 0;
  for (let i = 1; i < n; i++) mr += Math.abs(x[i] - x[i - 1]);
  const mrMedia = n > 1 ? mr / (n - 1) : 0;
  const sigma = mrMedia / 1.128;
  const lsc = ehNum(op.lsc) ? op.lsc : media + 3 * sigma;
  const lic = ehNum(op.lic) ? op.lic : media - 3 * sigma;
  const fora = vals.map((v) => ehNum(v) && (v > lsc || v < lic));
  return { media, sigma, lsc, lic, fora, nFora: fora.filter(Boolean).length };
}
/** Histograma pela regra de Sturges. */
export function histograma(vals, nClasses) {
  const x = vals.filter(ehNum).sort((a, b) => a - b);
  if (!x.length) return { cats: [], vals: [] };
  const k = Math.max(1, nClasses || Math.ceil(Math.log2(x.length) + 1));
  const mn = x[0], mx = x[x.length - 1];
  const larg = (mx - mn) / k || 1;
  const cont = new Array(k).fill(0);
  for (const v of x) cont[Math.min(k - 1, Math.floor((v - mn) / larg))]++;
  const f = (v) => numeroCurto(v);
  return { cats: cont.map((_, i) => `${f(mn + i * larg)}–${f(mn + (i + 1) * larg)}`), vals: cont, larg, mn };
}

/* ---------- números e escala ---------- */
const NF = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 });
export function numeroCurto(v) {
  if (!ehNum(v)) return '';
  const a = Math.abs(v);
  if (a >= 1e9) return NF.format(v / 1e9) + ' bi';
  if (a >= 1e6) return NF.format(v / 1e6) + ' mi';
  if (a >= 1e4) return NF.format(v / 1e3) + ' mil';
  if (a && a < 0.01) return v.toExponential(1).replace('.', ',');
  return NF.format(v);
}
/** Escala "bonita" (1, 2, 2,5, 5 × 10ⁿ). */
export function escala(min, max, alvo = 5) {
  if (!ehNum(min) || !ehNum(max)) { min = 0; max = 1; }
  if (min === max) { const d = Math.abs(min) || 1; min -= d / 2; max += d / 2; }
  const bruto = (max - min) / alvo;
  const p = 10 ** Math.floor(Math.log10(bruto));
  const passo = [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= bruto) || 10 * p;
  const a = Math.floor(min / passo) * passo, b = Math.ceil(max / passo) * passo;
  const ticks = [];
  for (let v = a; v <= b + passo / 2; v += passo) ticks.push(+v.toFixed(10));
  return { min: a, max: b, passo, ticks };
}

/** v0.6.328 (D-318): a escala automática do Excel, para os gráficos que vieram dele (e do Word). Começa no zero quando a diferença passa de 1/6 do maior
    valor, sobra 5% antes da ponta, e o passo é 1, 2 ou 5 × 10ⁿ. maxDiv = quantos intervalos cabem; fx = { min, max, passo } escritos no eixo. */
export function escalaExcel(mn, mx, maxDiv = 10, { pct = false, zero = false, fx = {} } = {}) {
  if (!ehNum(mn) || !ehNum(mx)) { mn = 0; mx = 1; }
  const dif = mx - mn, temMin = ehNum(fx.min), temMax = ehNum(fx.max); let lo, hi;
  if (mn === mx) { lo = Math.min(0, mn); hi = Math.max(0, mx); if (lo === hi) hi = 1; else if (!pct) { lo *= 1.05; hi *= 1.05; } }
  else if (mn >= 0) { lo = zero || dif / mx > 1 / 6 ? 0 : mn - dif / 2; hi = mx + 0.05 * (mx - (lo === 0 ? 0 : mn)); } else if (mx <= 0) { hi = zero || dif / -mn > 1 / 6 ? 0 : mx + dif / 2; lo = mn - 0.05 * ((hi === 0 ? 0 : mx) - mn); } else { lo = mn - 0.05 * dif; hi = mx + 0.05 * dif; }
  if (pct) { hi = mx > 0 ? Math.min(hi, 1) : 0; lo = mn < 0 ? Math.max(lo, -1) : 0; }
  if (temMin) lo = fx.min; if (temMax) hi = fx.max; if (hi <= lo) { if (temMax && !temMin) lo = hi - 1; else hi = lo + 1; }
  let passo = ehNum(fx.passo) && fx.passo > 0 ? fx.passo : 0, a = lo, b = hi; const baixo = (p) => (temMin ? lo : Math.floor(lo / p + 1e-9) * p), alto = (p) => (temMax ? hi : temMin && !passo ? lo + Math.ceil((hi - lo) / p - 1e-9) * p : Math.ceil(hi / p - 1e-9) * p);
  if (!passo) { const p10 = 10 ** (Math.floor(Math.log10((hi - lo) / Math.max(2, maxDiv))) - 1); for (const m of [1, 2, 5, 10, 20, 50, 100, 200, 500]) { passo = m * p10; if ((alto(passo) - baixo(passo)) / passo <= Math.max(2, maxDiv) + 1e-6) break; } }
  a = baixo(passo); b = alto(passo); if ((b - a) / passo > 200) passo = (b - a) / 10;
  const ticks = []; for (let v = a; v <= b + passo * 1e-6; v += passo) ticks.push(+v.toFixed(10));
  return { min: +a.toFixed(10), max: +b.toFixed(10), passo, ticks };
}

/* cópia segura de um objeto que veio de fora (sem funções, com limite de tamanho) */
function copiaJson(x, max = 400000) {
  if (!x || typeof x !== 'object') return undefined;
  try { const s = JSON.stringify(x); if (s.length > max) return undefined; return JSON.parse(s); } catch { return undefined; }
}

/** Limpa o que veio de arquivo ou de colar. */
/** v0.6.264: a formatação do gráfico (cores, letras, eixos) sem nada que saia escrito no desenho como etiqueta: a cor é cor, o nome curto é nome
    curto. Vale para o que vem de arquivo, da área de transferência e do quadro. */
const TEXTO_LIVRE = new Set(['texto', 'fmt', 'nome', 'txt']), RX_COR = /^(#[0-9a-f]{3,8}|[a-z]{3,20}|rgba?\([\d.,% ]+\))$/i;
export function fxSeguro(fx) {
  const limpa = (v, k, n) => {
    if (v === null || typeof v === 'boolean') return v; if (typeof v === 'number') return Number.isFinite(v) ? v : undefined;
    if (typeof v === 'string') { if (TEXTO_LIVRE.has(k)) return v.slice(0, 200); if (/^cor/i.test(k)) return RX_COR.test(v) ? v : undefined; return /["<>&]/.test(v) ? undefined : v.slice(0, 80); }
    if (n > 12 || typeof v !== 'object') return undefined;
    if (Array.isArray(v)) return v.slice(0, 2000).map((x) => limpa(x, k, n + 1)).filter((x) => x !== undefined);
    const o = {}; for (const [kk, x] of Object.entries(v)) { if (kk === '__proto__' || kk === 'constructor') continue; const y = limpa(x, kk, n + 1); if (y !== undefined) o[kk] = y; } return o;
  };
  const c = copiaJson(fx); return c && typeof c === 'object' && !Array.isArray(c) ? limpa(c, '', 0) : null;
}
export function normalizarG(g) {
  const tipos = new Set([...TIPOS_GRAFICO.map((t) => t[0]), 'excel', 'cx']);
  const o = g && typeof g === 'object' ? g : {};
  const op = o.op && typeof o.op === 'object' ? o.op : {};
  const num = (v) => (ehNum(v) ? v : undefined);
  const out = {
    t: tipos.has(o.t) ? o.t : 'colunas',
    titulo: typeof o.titulo === 'string' ? o.titulo.slice(0, 120) : '',
    dados: { aba: o.dados && typeof o.dados.aba === 'string' ? o.dados.aba : '', fx: o.dados && typeof o.dados.fx === 'string' ? o.dados.fx.slice(0, 40) : '' },
    op: {
      legenda: ['dir', 'baixo', 'nao'].includes(op.legenda) ? op.legenda : 'baixo',
      rotulos: !!op.rotulos, empilhado: op.empilhado === '100' ? '100' : !!op.empilhado,
      meta: num(op.meta), lsc: num(op.lsc), lic: num(op.lic),
      eixoX: typeof op.eixoX === 'string' ? op.eixoX.slice(0, 60) : '', eixoY: typeof op.eixoY === 'string' ? op.eixoY.slice(0, 60) : '',
      cores: Array.isArray(op.cores) ? op.cores.filter((c) => /^#[0-9a-f]{6}$/i.test(c)).slice(0, 8) : [],
    },
  };
  /* v0.6.1: velocímetro (mínimo, máximo, faixas, sentido) e dados ocultos */
  if (num(op.min) !== undefined) out.op.min = op.min;
  if (num(op.max) !== undefined) out.op.max = op.max;
  if (op.sentido === 'menor') out.op.sentido = 'menor';
  if (Array.isArray(op.faixas)) out.op.faixas = op.faixas.filter((f) => f && ehNum(f.ate) && /^#[0-9a-f]{6}$/i.test(f.cor)).slice(0, 12).map((f) => ({ ate: f.ate, cor: f.cor }));
  if (op.cheio) out.op.cheio = true; /* v0.6.332: radar preenchido */
  if (op.topo) out.op.topo = true; if (op.arame) out.op.arame = true; if (ehNum(op.girar)) out.op.girar = Math.round(Math.max(0, Math.min(359, op.girar))); /* v0.6.339: superfície */
  if (op.ocultos) out.op.ocultos = true;
  if (o.porLinhas) out.porLinhas = true;
  if (o.xl) out.xl = String(o.xl).slice(0, 40); // tipo original do Excel (quando não temos igual)
  /* v0.6.1: formatação do editor (fx), estilo rápido e o plano do gráfico que veio do Excel (com o XML original) */
  const fx = fxSeguro(o.fx); if (fx) out.fx = fx;
  if (o.nv && typeof o.nv === 'object') { const { n, d } = o.nv, q = { ...(typeof n === 'string' && n ? { n: n.slice(0, 255) } : {}), ...(typeof d === 'string' && d ? { d: d.slice(0, 1000) } : {}) }; if (q.n || q.d) out.nv = q; } /* v0.6.309 (D-230): o nome e o texto alternativo que o gráfico tinha no Excel */
  if (typeof o.estilo === 'string') out.estilo = o.estilo.slice(0, 20);
  /* v0.6.18 (D-44): gráfico novo do Excel (cascata, funil...): o XML guardado e o que o desenho usa */
  if (out.t === 'cx') {
    const cx = copiaJson(o.cx, 3000000);
    if (!cx || typeof cx.xml !== 'string' || !Array.isArray(cx.dados)) out.t = 'colunas'; else out.cx = cx;
  }
  if (out.t === 'excel') {
    const plano = copiaJson(o.plano, 2000000);
    if (!plano || !Array.isArray(plano.grupos)) { out.t = 'colunas'; }
    else {
      out.plano = plano;
      if (typeof o.xo === 'string' && o.xo.length < 3000000) {
        out.xo = o.xo; if (typeof o.xoSig === 'string') out.xoSig = o.xoSig;
        /* v0.6.6 (Grok A05): os nomes das abas que o XML guardado usa (id → nome), para trocar o nome quando a aba é renomeada */
        if (o.xoAbas && typeof o.xoAbas === 'object') { const xa = {}; for (const [k, v] of Object.entries(o.xoAbas).slice(0, 50)) if (typeof v === 'string') xa[String(k).slice(0, 40)] = v.slice(0, 31); out.xoAbas = xa; }
      }
    }
  }
  return out;
}
