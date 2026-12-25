/* Vértice Docs v0.6.231 — Planilha: Minigráficos (os sparklines do Excel): um gráfico pequeno dentro da célula.
   Guardado na aba, por célula: aba.mini = { 'F2': { g, t, r, a?, cor, neg, dest, eixo?, mesma?, alto?, baixo?, negs?, pri?, ult?, marca? } }
     g = grupo (os que foram feitos juntos mudam juntos) · t = 'linha' | 'coluna' | 'ganho' (Ganhos/Perdas) · r = as células ('A2:E2')
     a = a aba dos dados, quando é outra · mesma = todos do grupo com a mesma escala
   Aqui ficam as regras, o desenho (igual na tela, na impressão e no PDF) e o que o arquivo do Excel precisa. Sem tela. */
import { chave, lerChave, lerEndereco, normalFaixa, textoFaixa, nomeAbaNaFormula } from './ref.js';
import { moverFaixa } from './regras.js';
import { atributos, desescapar, escapar } from './xlsx/xml.js';

export const TIPOS_MINI = [['linha', 'Linha'], ['coluna', 'Coluna'], ['ganho', 'Ganhos/Perdas']];
export const PONTOS_MINI = [['alto', 'Ponto alto'], ['baixo', 'Ponto baixo'], ['negs', 'Pontos negativos'], ['pri', 'Primeiro ponto'], ['ult', 'Último ponto'], ['marca', 'Marcadores']];
export const MINI_NOVO = { t: 'linha', cor: '#376092', neg: '#d00000', dest: '#d00000' };
const MAX = 2000;
let seq = 0;
export const novoGrupo = () => 'm' + Date.now().toString(36) + (seq++);
const num = (v) => typeof v === 'number' && Number.isFinite(v);
export const miniEm = (aba, l, c) => (aba && aba.mini && aba.mini[chave(l, c)]) || null;
export const temMini = (aba) => !!(aba && aba.mini && Object.keys(aba.mini).length);
export const doGrupo = (aba, g) => Object.keys((aba && aba.mini) || {}).filter((k) => aba.mini[k].g === g).sort((x, y) => { const a = lerChave(x), b = lerChave(y); return a.l - b.l || a.c - b.c; });

/** "Plan 2!A2:E9" → { a?, f } ou { erro } */
export function lerDados(c, abaId, texto) {
  let t = String(texto || '').trim().replace(/^=/, '').replace(/\$/g, ''), a;
  const m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.+)$/.exec(t);
  if (m) {
    const nome = (m[1] ? m[1].replace(/''/g, "'") : m[2]).trim().toLocaleLowerCase('pt-BR'), id = c.ordem.find((x) => c.abas[x].nome.toLocaleLowerCase('pt-BR') === nome);
    if (!id) return { erro: `Não achei a aba "${m[1] || m[2]}".` };
    if (id !== abaId) a = id; t = m[3];
  }
  const f = lerEndereco(t.toUpperCase());
  return f ? { a, f: normalFaixa(f) } : { erro: 'Diga as células dos dados, por exemplo B2:F6.' };
}
export const textoDosDados = (c, abaId, m) => (m.a && c.abas[m.a] ? nomeAbaNaFormula(c.abas[m.a].nome) + '!' : '') + m.r;

/** Liga os dados aos lugares, como o Excel: uma linha (ou coluna) de dados para cada célula. → { erro } | { pares: [[chave, 'A2:E2']], a } */
export function parear(c, abaId, dadosTx, ondeTx) {
  const d = lerDados(c, abaId, dadosTx); if (d.erro) return d;
  const of = lerEndereco(String(ondeTx || '').trim().replace(/\$/g, '').toUpperCase()); if (!of) return { erro: 'Diga a célula (ou as células) onde o minigráfico fica, por exemplo G2:G6.' };
  const o = normalFaixa(of), nl = d.f.l2 - d.f.l1 + 1, nc = d.f.c2 - d.f.c1 + 1, ol = o.l2 - o.l1 + 1, oc = o.c2 - o.c1 + 1, n = ol * oc;
  if (ol > 1 && oc > 1) return { erro: 'O lugar precisa ser uma linha só ou uma coluna só de células.' };
  if (n > MAX || nl * nc > 200000) return { erro: 'Área grande demais para minigráficos.' };
  const lugar = (i) => (oc > 1 ? chave(o.l1, o.c1 + i) : chave(o.l1 + i, o.c1));
  let porLinha;
  if (n === 1) { if (nl > 1 && nc > 1) return { erro: 'Para uma célula só, os dados precisam ser uma linha só ou uma coluna só.' }; return { a: d.a, pares: [[lugar(0), textoFaixa(d.f)]] }; }
  if (nl === n && nc === n) porLinha = ol > 1; else if (nl === n) porLinha = true; else if (nc === n) porLinha = false;
  else return { erro: `São ${n} lugares, mas os dados têm ${nl} linha${nl > 1 ? 's' : ''} e ${nc} coluna${nc > 1 ? 's' : ''}: um dos dois precisa ser ${n}.` };
  return { a: d.a, pares: Array.from({ length: n }, (_, i) => [lugar(i), textoFaixa(porLinha ? { l1: d.f.l1 + i, l2: d.f.l1 + i, c1: d.f.c1, c2: d.f.c2 } : { l1: d.f.l1, l2: d.f.l2, c1: d.f.c1 + i, c2: d.f.c1 + i })]) };
}
/** Onde o Excel sugeriria pôr: ao lado dos dados escolhidos (à direita, uma célula por linha). */
export const lugarSugerido = (f) => (f.c1 === f.c2 && f.l2 > f.l1 ? textoFaixa({ l1: f.l2 + 1, l2: f.l2 + 1, c1: f.c1, c2: f.c1 }) : textoFaixa({ l1: f.l1, l2: f.l2, c1: f.c2 + 1, c2: f.c2 + 1 }));

const OPCOES = ['t', 'cor', 'neg', 'dest', 'eixo', 'mesma', ...PONTOS_MINI.map((x) => x[0])];
export const soOpcoes = (m) => Object.fromEntries(OPCOES.filter((k) => m[k]).map((k) => [k, m[k]]));
/** O mapa novo da aba com os minigráficos criados (ou refeitos: gAntes sai primeiro). */
export function comMinis(aba, pares, a, op, gAntes) {
  const mapa = { ...(aba.mini || {}) }, g = gAntes || novoGrupo();
  if (gAntes) for (const k of doGrupo(aba, gAntes)) delete mapa[k];
  for (const [k, r] of pares) mapa[k] = { g, ...soOpcoes(op), r, ...(a ? { a } : {}) };
  return mapa;
}
export function semMinis(aba, teste) {
  const mapa = {}; let n = 0;
  for (const k of Object.keys(aba.mini || {})) if (teste(k, aba.mini[k])) n++; else mapa[k] = aba.mini[k];
  return { n, mapa: Object.keys(mapa).length ? mapa : undefined };
}
export const semMinisNaFaixa = (aba, faixas) => semMinis(aba, (k) => { const p = lerChave(k); return faixas.some((f) => p.l >= f.l1 && p.l <= f.l2 && p.c >= f.c1 && p.c <= f.c2); });

/** Linhas e colunas inseridas ou apagadas: o lugar e os dados acompanham. Devolve as mudanças ({ idDaAba: mapa novo }). */
export function moverMinis(c, abaId, eixo, i, n) {
  const out = {};
  for (const id of c.ordem) {
    const ab = c.abas[id]; if (!temMini(ab)) continue;
    const mapa = {}; let mudou = false;
    for (const k of Object.keys(ab.mini)) {
      let m = ab.mini[k], k2 = k;
      if (id === abaId) { const p = lerChave(k), q = moverFaixa({ l1: p.l, l2: p.l, c1: p.c, c2: p.c }, eixo, i, n); if (!q) { mudou = true; continue; } k2 = chave(q.l1, q.c1); }
      if ((m.a || id) === abaId) { const q = moverFaixa(lerEndereco(m.r), eixo, i, n); if (!q) { mudou = true; continue; } const r = textoFaixa(q); if (r !== m.r) m = { ...m, r }; }
      if (k2 !== k || m !== ab.mini[k]) mudou = true;
      mapa[k2] = m;
    }
    if (mudou) out[id] = Object.keys(mapa).length ? mapa : undefined;
  }
  return out;
}
/** O minigráfico copiado para outro lugar: os dados andam junto (como fórmula sem $). null se sairia da planilha. */
export function andar(m, dl, dc, g) {
  const f = lerEndereco(m.r), q = { l1: f.l1 + dl, l2: f.l2 + dl, c1: f.c1 + dc, c2: f.c2 + dc };
  return q.l1 < 0 || q.c1 < 0 ? null : { ...m, r: textoFaixa(q), ...(g ? { g } : {}) };
}

/* ---------- os números e a escala ---------- */
/** Os valores do minigráfico (null = vazio ou texto). Linhas e colunas ocultas ficam fora, como no Excel. */
export function valoresDoMini(motor, c, abaId, m) {
  const id = m.a || abaId, ab = c.abas[id], f = lerEndereco(m.r), out = [];
  if (!ab || !f) return out;
  for (let l = f.l1; l <= f.l2; l++) { if (ab.ocL && ab.ocL[l]) continue; for (let cc = f.c1; cc <= f.c2 && out.length < MAX; cc++) { if (ab.ocC && ab.ocC[cc]) continue; const v = motor.valor(id, l, cc); out.push(num(v) ? v : null); } }
  return out;
}
/** O que falta para desenhar: os valores e, com "mesma escala", o menor e o maior do grupo. */
export function dadosDoMini(motor, c, abaId, l, col, guarda) {
  const aba = c.abas[abaId], m = miniEm(aba, l, col); if (!m) return null;
  const v = valoresDoMini(motor, c, abaId, m); let lim = null;
  if (m.mesma) {
    lim = guarda && guarda.get(m.g);
    if (!lim) { let a = Infinity, b = -Infinity; for (const k of doGrupo(aba, m.g)) for (const x of valoresDoMini(motor, c, abaId, aba.mini[k])) if (x != null) { a = Math.min(a, x); b = Math.max(b, x); } lim = a <= b ? [a, b] : null; if (guarda) guarda.set(m.g, lim); }
  }
  return { m, v, lim };
}

/* ---------- o desenho ---------- */
/** As peças do desenho numa caixa w × h: { t: 'l', p: [[x, y]...] } linha · { t: 'r', x, y, w, h } retângulo · { t: 'o', x, y, r } bolinha */
export function pecasDoMini(dados, w, h) {
  if (!dados) return []; const { m, v, lim } = dados;
  const vs = v.filter((x) => x != null), out = [], n = v.length;
  if (!vs.length || w < 4 || h < 4) return out;
  const pad = Math.min(4, h * 0.14, w * 0.1), W = w - 2 * pad, H = h - 2 * pad;
  let a = lim ? lim[0] : Math.min(...vs), b = lim ? lim[1] : Math.max(...vs);
  const mx = Math.max(...vs), mn = Math.min(...vs), pri = v.findIndex((x) => x != null), ult = n - 1 - [...v].reverse().findIndex((x) => x != null);
  const cor = (x, i, base) => (m.negs && x < 0 ? m.neg : m.alto && x === mx ? m.dest : m.baixo && x === mn ? m.dest : m.pri && i === pri ? m.dest : m.ult && i === ult ? m.dest : base);
  if (m.t === 'linha') {
    if (a === b) { a -= 1; b += 1; }
    const X = (i) => pad + (n === 1 ? W / 2 : (W * i) / (n - 1)), Y = (x) => pad + H - (H * (x - a)) / (b - a);
    if (m.eixo && a < 0 && b > 0) out.push({ t: 'l', p: [[pad, Y(0)], [pad + W, Y(0)]], cor: '#8a8a8a', e: 0.6 });
    let tr = [];
    v.forEach((x, i) => { if (x == null) { if (tr.length > 1) out.push({ t: 'l', p: tr, cor: m.cor, e: 1.4 }); tr = []; } else tr.push([X(i), Y(x)]); });
    if (tr.length > 1) out.push({ t: 'l', p: tr, cor: m.cor, e: 1.4 });
    v.forEach((x, i) => { if (x == null) return; const k = cor(x, i, null); if (k || m.marca || n === 1) out.push({ t: 'o', x: X(i), y: Y(x), r: Math.min(2.4, Math.max(1.4, h * 0.09)), cor: k || m.cor }); });
    return out;
  }
  const passo = W / n, larg = Math.max(1, passo * 0.72), xs = (i) => pad + passo * i + (passo - larg) / 2;
  if (m.t === 'ganho') {
    const meio = pad + H / 2;
    v.forEach((x, i) => { if (!x) return; out.push({ t: 'r', x: xs(i), y: x > 0 ? pad : meio, w: larg, h: H / 2, cor: x < 0 && !(m.alto || m.baixo || m.pri || m.ult) ? m.neg : cor(x, i, x < 0 ? m.neg : m.cor) }); });
    if (m.eixo) out.push({ t: 'l', p: [[pad, meio], [pad + W, meio]], cor: '#8a8a8a', e: 0.6 });
    return out;
  }
  /* coluna: sem negativo, a menor ainda aparece (como o Excel, que começa um pouco abaixo da menor); com negativo, sai do zero */
  const temNeg = a < 0, base = temNeg ? Math.max(0, b) : b, chao = temNeg ? a : a === b ? 0 : a - (b - a) * 0.12, teto = temNeg ? Math.max(0, b) : base;
  const esc = (x) => (H * (x - chao)) / ((teto - chao) || 1), zero = temNeg ? pad + H - esc(0) : pad + H;
  v.forEach((x, i) => { if (x == null || (temNeg && !x)) return; const y = pad + H - esc(x), y0 = Math.min(y, zero), alt = Math.max(1, Math.abs(zero - y)); out.push({ t: 'r', x: xs(i), y: y0, w: larg, h: alt, cor: cor(x, i, m.cor) }); });
  if (m.eixo && temNeg) out.push({ t: 'l', p: [[pad, zero], [pad + W, zero]], cor: '#8a8a8a', e: 0.6 });
  return out;
}
/** Na grade (canvas): x, y, w e h da célula em px; z = zoom. */
export function desenharMini(ctx, dados, x, y, w, h, z = 1) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.translate(x, y); ctx.scale(z, z); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  for (const p of pecasDoMini(dados, w / z, h / z)) {
    if (p.t === 'r') { ctx.fillStyle = p.cor; ctx.fillRect(p.x, p.y, p.w, p.h); }
    else if (p.t === 'o') { ctx.fillStyle = p.cor; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
    else { ctx.strokeStyle = p.cor; ctx.lineWidth = p.e; ctx.beginPath(); p.p.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.stroke(); }
  }
  ctx.restore();
}
const r2 = (n) => Math.round(n * 100) / 100;
/** Na impressão, no PDF e na janela: o mesmo desenho em SVG. */
export function svgDoMini(dados, w, h) {
  const s = pecasDoMini(dados, w, h).map((p) => (p.t === 'r' ? `<rect x="${r2(p.x)}" y="${r2(p.y)}" width="${r2(p.w)}" height="${r2(p.h)}" fill="${p.cor}"/>` : p.t === 'o' ? `<circle cx="${r2(p.x)}" cy="${r2(p.y)}" r="${r2(p.r)}" fill="${p.cor}"/>` : `<polyline points="${p.p.map(([a, b]) => r2(a) + ',' + r2(b)).join(' ')}" fill="none" stroke="${p.cor}" stroke-width="${p.e}" stroke-linejoin="round" stroke-linecap="round"/>`)).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r2(w)} ${r2(h)}" width="${r2(w)}" height="${r2(h)}">${s}</svg>`;
}
/** Em palavras (leitor de tela e a barra de fórmulas): "Minigráfico de linha de B2:F2: de 1 a 9". */
export function descreverMini(c, abaId, m, v) {
  const vs = v.filter((x) => x != null), f = (x) => x.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
  return `Minigráfico de ${(TIPOS_MINI.find((x) => x[0] === m.t) || [0, m.t])[1].toLowerCase()} de ${textoDosDados(c, abaId, m)}` + (vs.length ? `: menor ${f(Math.min(...vs))}, maior ${f(Math.max(...vs))}` : ': sem números');
}

/* ---------- Excel (extLst da aba, x14:sparklineGroups) ---------- */
const URI = '{05C60535-1F16-4fd2-B633-F4F36F0B64E0}', NS_X14 = 'http://schemas.microsoft.com/office/spreadsheetml/2009/9/main', NS_XM = 'http://schemas.microsoft.com/office/excel/2006/main';
const T_XL = { coluna: 'column', ganho: 'stacked' }, rgb = (h) => 'FF' + String(h || '#000000').replace('#', '').toUpperCase();
/** O bloco <ext> da aba, ou '' se não tem minigráfico. */
export function gravarMinis(c, abaId) {
  const aba = c.abas[abaId]; if (!temMini(aba)) return '';
  const gs = new Map(); for (const k of Object.keys(aba.mini)) { const m = aba.mini[k]; if (m.a && !c.abas[m.a]) continue; const ch = m.g + JSON.stringify(soOpcoes(m)); if (!gs.has(ch)) gs.set(ch, []); gs.get(ch).push([k, m]); }
  if (!gs.size) return '';
  const cor = (tag, v) => `<x14:${tag} rgb="${rgb(v)}"/>`, at = (n, v) => (v ? ` ${n}="1"` : '');
  const xml = [...gs.values()].map((l) => { const m = l[0][1];
    return `<x14:sparklineGroup${T_XL[m.t] ? ` type="${T_XL[m.t]}"` : ''} displayEmptyCellsAs="gap"${at('markers', m.marca)}${at('high', m.alto)}${at('low', m.baixo)}${at('first', m.pri)}${at('last', m.ult)}${at('negative', m.negs || m.t === 'ganho')}${at('displayXAxis', m.eixo)}${m.mesma ? ' minAxisType="group" maxAxisType="group"' : ''}>`
      + cor('colorSeries', m.cor) + cor('colorNegative', m.neg) + cor('colorAxis', '#000000') + cor('colorMarkers', m.cor) + cor('colorFirst', m.dest) + cor('colorLast', m.dest) + cor('colorHigh', m.dest) + cor('colorLow', m.dest)
      + `<x14:sparklines>${l.map(([k, x]) => `<x14:sparkline><xm:f>${escapar(nomeAbaNaFormula(c.abas[x.a || abaId].nome) + '!' + x.r)}</xm:f><xm:sqref>${k}</xm:sqref></x14:sparkline>`).join('')}</x14:sparklines></x14:sparklineGroup>`; }).join('');
  return `<ext uri="${URI}" xmlns:x14="${NS_X14}"><x14:sparklineGroups xmlns:xm="${NS_XM}">${xml}</x14:sparklineGroups></ext>`;
}
/** Lê os grupos do arquivo. nomeAba = a aba do bloco; corDe(xml, tag) → '#rrggbb'. Devolve { mapa, n, outras: [[chave, nome da aba dos dados]] } */
export function lerMinis(resto, nomeAba, corDe) {
  const mapa = {}, outras = []; let n = 0;
  for (const g of resto.matchAll(/<(?:x14:)?sparklineGroup\b([^>]*)>([\s\S]*?)<\/(?:x14:)?sparklineGroup>/g)) {
    const a = atributos(g[1]), liga = (k) => a[k] === '1' || a[k] === 'true'; let id = ''; /* o grupo leva o nome da primeira célula: ler o mesmo arquivo dá sempre o mesmo resultado */
    const cor = (tag, p) => corDe(g[2], tag) || p;
    const t = a.type === 'column' ? 'coluna' : a.type === 'stacked' ? 'ganho' : 'linha';
    const dest = liga('high') ? cor('colorHigh', '') : liga('low') ? cor('colorLow', '') : liga('first') ? cor('colorFirst', '') : liga('last') ? cor('colorLast', '') : cor('colorHigh', '');
    const op = soOpcoes({ t, cor: cor('colorSeries', MINI_NOVO.cor), neg: cor('colorNegative', MINI_NOVO.neg), dest: dest || MINI_NOVO.dest, marca: liga('markers'), alto: liga('high'), baixo: liga('low'), pri: liga('first'), ult: liga('last'), negs: liga('negative'), eixo: liga('displayXAxis'), mesma: a.maxAxisType === 'group' || a.minAxisType === 'group' });
    for (const s of g[2].matchAll(/<(?:x14:)?sparkline>([\s\S]*?)<\/(?:x14:)?sparkline>/g)) {
      const f = desescapar((/<xm:f>([\s\S]*?)<\/xm:f>/.exec(s[1]) || [])[1] || '').replace(/\$/g, ''), k = String((/<xm:sqref>([\s\S]*?)<\/xm:sqref>/.exec(s[1]) || [])[1] || '').replace(/\$/g, '').trim().toUpperCase(); /* v0.6.257 (D-138): o LibreOffice escreve $G$3, e a planilha inteira não abria */
      const m = /^(?:'((?:[^']|'')+)'|([^!]+))!(.+)$/.exec(f), nome = m ? (m[1] ? m[1].replace(/''/g, "'") : m[2]) : nomeAba, r = lerEndereco((m ? m[3] : f).toUpperCase());
      if (!lerChave(k) || !r) continue;
      if (!id) id = 'x' + k; mapa[k] = { g: id, ...op, r: textoFaixa(normalFaixa(r)) }; n++;
      if (nome.toLowerCase() !== String(nomeAba).toLowerCase()) outras.push([k, nome]);
    }
  }
  return { mapa, n, outras };
}
