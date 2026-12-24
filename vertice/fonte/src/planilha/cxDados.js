/* Vértice Docs v0.6.247 — as contas dos gráficos novos do Excel: hierarquia (Mapa de Árvore e Explosão Solar), caixas do Histograma,
   Pareto e quartis da Caixa Estreita. Sem tela: só números. */
const ehNum = (v) => typeof v === 'number' && Number.isFinite(v);

/** Níveis de categoria (o primeiro é o de dentro/folha, como no arquivo) + valores → árvore { nome, v, filhos, i }.
    Célula vazia num nível de fora repete a de cima; folha vazia: o nível de fora vira a folha. */
export function arvoreDe(niveis, vals) {
  const raiz = { nome: '', v: 0, filhos: [] }, fora = [...niveis].reverse(), ant = fora.map(() => ''), n = Math.max(vals.length, ...niveis.map((x) => x.length), 0);
  for (let i = 0; i < n; i++) {
    const v = vals[i]; const cam = fora.map((nv, j) => { const t = nv[i] == null ? '' : String(nv[i]).trim(); return t; });
    let mudou = false; for (let j = 0; j < cam.length; j++) { if (cam[j]) { if (cam[j] !== ant[j]) mudou = true; ant[j] = cam[j]; } else if (j < cam.length - 1 && !mudou && cam.slice(j + 1).some(Boolean)) cam[j] = ant[j]; else ant[j] = ''; }
    if (!ehNum(v) || v <= 0) continue; const nomes = cam.filter(Boolean); if (!nomes.length) nomes.push(String(i + 1));
    let no = raiz; no.v += v; nomes.forEach((t, j) => { let f = no.filhos.find((x) => x.nome === t); if (!f || (j === nomes.length - 1 && f.filhos.length === 0 && f.folha)) { if (f && f.folha) { f.v += v; no = f; return; } f = { nome: t, v: 0, filhos: [], i }; no.filhos.push(f); } f.v += v; if (j === nomes.length - 1) f.folha = true; no = f; });
  }
  const ord = (no) => { no.filhos.sort((a, b) => b.v - a.v); no.filhos.forEach(ord); }; ord(raiz); return raiz;
}
export const fundura = (no) => (no.filhos.length ? 1 + Math.max(...no.filhos.map(fundura)) : 0);

/** Retângulos perto do quadrado: itens [{ v }] (do maior para o menor) dentro de { x, y, w, h } → [{ x, y, w, h }]. */
export function quadrados(itens, q) {
  const total = itens.reduce((s, x) => s + x.v, 0), out = []; if (!(total > 0) || q.w <= 0 || q.h <= 0) return itens.map(() => ({ x: q.x, y: q.y, w: 0, h: 0 }));
  const areas = itens.map((x) => (x.v / total) * q.w * q.h); let { x, y, w, h } = q, i = 0;
  const pior = (l, lado) => { const s = l.reduce((a, b) => a + b, 0), mx = Math.max(...l), mn = Math.min(...l); return Math.max((lado * lado * mx) / (s * s), (s * s) / (lado * lado * mn)); };
  while (i < areas.length) {
    const lado = Math.max(1e-6, Math.min(w, h)), l = [areas[i]]; let j = i + 1; while (j < areas.length && pior([...l, areas[j]], lado) <= pior(l, lado)) l.push(areas[j++]);
    const s = l.reduce((a, b) => a + b, 0), gr = s / lado; let p = 0;
    for (const a of l) { const c = a / gr; out.push(w >= h ? { x, y: y + p, w: gr, h: c } : { x: x + p, y, w: c, h: gr }); p += c; }
    if (w >= h) { x += gr; w -= gr; } else { y += gr; h -= gr; } i = j;
  }
  return out;
}

const arred2 = (v) => { if (!(v > 0)) return 1; const p = 10 ** (Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; };
const limpo = (v) => Number(v.toPrecision(12));
/** Caixas do histograma. op = { tam, n, baixo, alto, fecha: 'r' | 'l' } → [{ a, b, n, tipo?, fa, fb }] (fa e fb: a ponta entra na conta). */
export function caixasDe(vals, op = {}) {
  const v = vals.filter(ehNum).sort((a, b) => a - b); if (!v.length) return []; const dir = op.fecha !== 'l';
  const lo = ehNum(op.baixo) ? op.baixo : v[0], hi = ehNum(op.alto) ? op.alto : v[v.length - 1], med = v.reduce((a, b) => a + b, 0) / v.length, dp = v.length > 1 ? Math.sqrt(v.reduce((a, b) => a + (b - med) ** 2, 0) / (v.length - 1)) : 0;
  const larg = op.tam > 0 ? op.tam : op.n >= 1 ? (hi - lo) / Math.round(op.n) : arred2((3.5 * dp) / Math.cbrt(v.length));
  const n = Math.min(500, Math.max(1, op.n >= 1 && !(op.tam > 0) ? Math.round(op.n) : Math.ceil(limpo((hi - lo) / (larg || 1)) - 1e-9))), out = [];
  if (ehNum(op.baixo)) out.push({ b: op.baixo, n: 0, tipo: 'baixo' });
  for (let i = 0; i < n; i++) out.push({ a: limpo(lo + i * (larg || 1)), b: limpo(lo + (i + 1) * (larg || 1)), n: 0, fa: dir ? i === 0 && !ehNum(op.baixo) : true, fb: dir ? true : i === n - 1 && !ehNum(op.alto) });
  if (ehNum(op.alto)) { const u = out[out.length - 1]; u.b = Math.min(u.b, op.alto); out.push({ a: op.alto, n: 0, tipo: 'alto' }); }
  for (const x of v) {
    let k = out.findIndex((q) => (q.tipo === 'baixo' ? x <= q.b : q.tipo === 'alto' ? x > q.a : (q.fa ? x >= q.a : x > q.a) && (q.fb ? x <= q.b : x < q.b)));
    if (k < 0) k = x <= lo ? out.findIndex((q) => !q.tipo) : out.length - 1; out[k].n++;
  }
  return out;
}
/** Categorias iguais somadas, na ordem em que aparecem. */
export function somaPorCategoria(cats, vals) { const m = new Map(); vals.forEach((v, i) => { if (!ehNum(v)) return; const k = String(cats[i] ?? '') || String(i + 1); m.set(k, (m.get(k) || 0) + v); }); return [...m].map(([c, v]) => ({ c, v })); }
/** Pareto: do maior para o menor, com a parte acumulada. */
export function paretoDe(itens) { const l = [...itens].sort((a, b) => b.v - a.v), t = l.reduce((s, x) => s + x.v, 0) || 1; let ac = 0; return l.map((x) => { ac += x.v; return { ...x, ac: ac / t }; }); }

/** Quartil 1, 2 ou 3 de uma lista em ordem: 'exclusive' (QUARTIL.EXC) ou 'inclusive' (QUARTIL.INC). */
export function quartil(v, q, metodo = 'exclusive') {
  const n = v.length; if (n === 1) return v[0]; let p = metodo === 'inclusive' ? ((n - 1) * q) / 4 : ((n + 1) * q) / 4 - 1; p = Math.max(0, Math.min(n - 1, p));
  const i = Math.floor(p); return i + 1 < n ? v[i] + (p - i) * (v[i + 1] - v[i]) : v[i];
}
export function caixaDe(vals, metodo) {
  const v = vals.filter(ehNum).sort((a, b) => a - b); if (!v.length) return null; const q1 = quartil(v, 1, metodo), q2 = quartil(v, 2, metodo), q3 = quartil(v, 3, metodo), d = 1.5 * (q3 - q1), dentro = v.filter((x) => x >= q1 - d && x <= q3 + d);
  return { q1, q2, q3, min: dentro[0] ?? q1, max: dentro[dentro.length - 1] ?? q3, media: v.reduce((a, b) => a + b, 0) / v.length, dentro, fora: v.filter((x) => x < q1 - d || x > q3 + d), n: v.length };
}

/** Separa a faixa escolhida em categorias e números. m = matriz de { v, t }; tipo = o do gráfico → { cab, cats: [colunas], nums: [colunas], erro }. */
export function separarColunas(m, tipo) {
  const nL = m.length, nC = nL ? m[0].length : 0; if (!nL || !nC) return { erro: 'Escolha as células com os dados.' };
  const num = (x) => ehNum(x.v), vazio = (x) => x.v == null || x.v === '';
  const cab = nL > 1 && m[0].some((x) => !num(x) && !vazio(x)) && m[0].every((x, c) => !num(x) || !m.slice(1).some((r) => num(r[c]))) && m[0].some((x, c) => !num(x) && m.slice(1).some((r) => num(r[c])));
  const corpo = cab ? m.slice(1) : m, ehN = (c) => { const v = corpo.map((r) => r[c]).filter((x) => !vazio(x)); return v.length > 0 && v.filter(num).length >= v.length * 0.6 && !v.every((x) => num(x) && /[/:]/.test(x.t || '')); };
  const nums = [], cats = []; for (let c = 0; c < nC; c++) { if (ehN(c)) nums.push(c); else if (corpo.some((r) => !vazio(r[c]))) cats.push(c); }
  if (!nums.length) return { erro: 'Não achei números nessas células. Os dados precisam estar em colunas: os nomes e, ao lado, os números.' };
  const hier = tipo === 'treemap' || tipo === 'sunburst'; if (hier && !cats.length) return { erro: 'Este gráfico precisa de pelo menos uma coluna de nomes antes dos números.' };
  if (['waterfall', 'funnel'].includes(tipo) && !cats.length && nums.length > 1) { cats.push(nums.shift()); }
  if (hier && cats.some((c, i) => i && c !== cats[i - 1] + 1)) return { erro: 'As colunas de nomes precisam estar juntas, uma do lado da outra.' };
  return { cab, cats: hier ? cats : cats.slice(0, 1), nums: tipo === 'boxWhisker' ? nums.slice(0, 12) : nums.slice(0, 1) };
}
