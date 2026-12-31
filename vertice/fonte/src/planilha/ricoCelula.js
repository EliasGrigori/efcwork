/* Vértice Docs · Planilha (v0.6.310): parte do texto da célula com outra letra (negrito no meio da frase, uma palavra em vermelho, x²), como no Excel.
   cel.rt = [{ t, p?, b, i, u, st, tam, fonte, cor, va, x? }]: os pedaços do texto. p = 1: o pedaço tem a letra dele inteira (como o Excel guarda: o que
   não está escrito está desligado); sem p, vale a letra da célula. x = o rPr do Excel, para voltar igual. Só vale enquanto a soma dos pedaços for o
   valor da célula: quem troca o valor por outro caminho não precisa saber disto. */
import { atributos, desescapar, escapar, tags } from './xlsx/xml.js';

const CHAVES = ['b', 'i', 'u', 'st', 'tam', 'fonte', 'cor', 'va'], RX_X = /^(?:<(?:b|i|strike|u|sz|color|rFont|family|charset|scheme|vertAlign|outline|shadow|condense|extend)(?:\s+\w+="[^"<>]*")*\s*\/>)*$/;
const ligado = (d, n) => { const m = tags(d, n)[0]; return !!m && !/^(?:0|false)$/.test(m.a.val == null ? '1' : m.a.val); };

/** <si> ou <is> com pedaços → rt, ou null quando é texto comum. corDe(atributos) → '#rrggbb' | null */
export function lerRico(xml, corDe) {
  if (!/<r[\s>]/.test(xml)) return null; const s = xml.replace(/<rPh\b[\s\S]*?<\/rPh>/g, ''), out = [];
  for (const m of s.matchAll(/<r(?:\s[^>]*)?>([\s\S]*?)<\/r>/g)) {
    const t = [...m[1].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((x) => desescapar(x[1])).join(''); if (!t) continue; const d = (/<rPr>([\s\S]*?)<\/rPr>/.exec(m[1]) || [])[1];
    if (d == null) { out.push({ t }); continue; }
    const p = { t, p: 1 }; if (ligado(d, 'b')) p.b = 1; if (ligado(d, 'i')) p.i = 1; if (ligado(d, 'strike')) p.st = 1; const u = tags(d, 'u')[0]; if (u && u.a.val !== 'none') p.u = 1;
    const sz = tags(d, 'sz')[0]; if (sz && +sz.a.val > 0) p.tam = Math.min(409, +sz.a.val); const f = tags(d, 'rFont')[0]; if (f && f.a.val) p.fonte = String(f.a.val).slice(0, 60); const c = /<color\b([^>]*?)\/?>/.exec(d), hex = c && corDe(atributos(c[1])); if (hex && hex !== '#000000') p.cor = hex; const v = tags(d, 'vertAlign')[0]; if (v && /^(?:super|sub)script$/.test(v.a.val)) p.va = v.a.val === 'superscript' ? 'super' : 'sub';
    const x = d.replace(/>\s+</g, '><').trim(); if (x.length < 400 && RX_X.test(x)) p.x = x; out.push(p);
  }
  return out.length && out.length <= 500 && (out.length > 1 || out[0].p) ? out : null;
}
/** os pedaços da célula, se ainda valem para o texto dela */
export const rtDe = (cel) => (cel && cel.rt && cel.f == null && typeof cel.v === 'string' && Array.isArray(cel.rt) && cel.rt.reduce((s, r) => s + (r && typeof r.t === 'string' ? r.t : '\u0000'), '') === cel.v ? cel.rt : null);
const rPr = (r) => (r.x && RX_X.test(r.x) ? r.x : `${r.b ? '<b/>' : ''}${r.i ? '<i/>' : ''}${r.st ? '<strike/>' : ''}${r.u ? '<u/>' : ''}${r.va ? `<vertAlign val="${r.va}script"/>` : ''}<sz val="${r.tam || 11}"/>${r.cor && /^#[0-9a-f]{6}$/i.test(r.cor) ? `<color rgb="FF${r.cor.slice(1).toUpperCase()}"/>` : ''}<rFont val="${escapar(r.fonte || 'Calibri', true)}"/>`);
/** rt → o miolo do <si> */
export const xmlRico = (rt) => rt.map((r) => `<r>${r.p ? `<rPr>${rPr(r)}</rPr>` : ''}<t xml:space="preserve">${escapar(r.t)}</t></r>`).join('');
/** para colar fora daqui (Word, e-mail, Excel) */
export const htmlRico = (rt) => rt.map((r) => { const t = escapar(r.t).replace(/\n/g, '<br>'); if (!r.p) return t; const s = [`font-weight:${r.b ? 700 : 400}`, `font-style:${r.i ? 'italic' : 'normal'}`, `font-size:${r.tam || 11}pt`, `color:${r.cor && /^#[0-9a-f]{6}$/i.test(r.cor) ? r.cor : '#000000'}`, (r.u || r.st) && `text-decoration:${r.u ? 'underline' : ''}${r.u && r.st ? ' ' : ''}${r.st ? 'line-through' : ''}`, r.va && `vertical-align:${r.va}`].filter(Boolean).join(';'); return `<span style="${s}">${t}</span>`; }).join('');
/** a letra de cada pedaço para desenhar: [{ t, e }] (e = o estilo da célula com a letra do pedaço) */
export const pedacosRico = (rt, e) => rt.map((r) => (r.p ? { t: r.t, va: r.va, e: { ...e, b: !!r.b, i: !!r.i, u: !!r.u, st: !!r.st, tam: r.tam || 11, fonte: r.fonte || e.fonte, cor: r.cor || null } } : { t: r.t, e }));

/** pedaços vizinhos com a mesma letra viram um só */
export const junta = (l) => l.filter((r) => r.t).reduce((o, r) => { const u = o[o.length - 1]; if (u && !!u.p === !!r.p && CHAVES.every((k) => (u[k] || 0) === (r[k] || 0))) o[o.length - 1] = { ...u, t: u.t + r.t }; else o.push({ ...r }); return o; }, []);
/** o texto mudou digitando: o que ficou igual no começo e no fim guarda a letra; o novo pega a do lado */
export function rtDepois(rt, novo) {
  const velho = rt.map((r) => r.t).join(''); if (novo === velho) return rt; let a = 0; while (a < velho.length && a < novo.length && velho[a] === novo[a]) a += 1; let z = 0; while (z < velho.length - a && z < novo.length - a && velho[velho.length - 1 - z] === novo[novo.length - 1 - z]) z += 1;
  if (a + z === 0) return null; const corta = (de, ate) => { const o = []; let k = 0; for (const r of rt) { const i = Math.max(de, k), j = Math.min(ate, k + r.t.length); if (j > i) o.push({ ...r, t: r.t.slice(i - k, j - k) }); k += r.t.length; } return o; };
  const ini = corta(0, a), fim = corta(velho.length - z, velho.length), meio = novo.slice(a, novo.length - z), viz = ini[ini.length - 1] || fim[0], l = junta([...ini, ...(meio ? [{ ...viz, t: meio }] : []), ...fim]); return l.length > 1 || (l[0] && l[0].p) ? l : null;
}
/** a letra só no trecho [a, z) (v0.6.311). fn recebe o estilo do pedaço e devolve o novo, como em operacoes.mudarEstilo. null = fn mexeu em algo que não é letra (vale para a célula) */
export function rtNoTrecho(texto, rt, a, z, est, fn, fonteBase = 'Calibri') {
  const out = []; let k = 0;
  for (const r of rt && rt.length ? rt : [{ t: texto }]) {
    const i = Math.max(a, k), j = Math.min(z, k + r.t.length), corta = (de, ate) => { if (ate > de) out.push({ ...r, t: r.t.slice(de - k, ate - k) }); }; if (j <= i) { out.push(r); k += r.t.length; continue; }
    corta(k, i); const e = { ...estiloDoPedaco(r, est) }, n = fn(e) || e; for (const c of new Set([...Object.keys(e), ...Object.keys(n)])) if (!CHAVES.includes(c) && JSON.stringify(e[c]) !== JSON.stringify(n[c])) return null;
    const q = { t: r.t.slice(i - k, j - k), p: 1, tam: n.tam || 11, fonte: n.fonte || fonteBase }; for (const c of ['b', 'i', 'u', 'st']) if (n[c]) q[c] = 1; if (n.cor) q.cor = n.cor; if (n.va) q.va = n.va; out.push(q); corta(j, k + r.t.length); k += r.t.length;
  }
  return junta(out);
}
/** o estilo da célula com a letra do pedaço */
export const estiloDoPedaco = (r, est) => { const e = { ...est }; if (!r.p) return e; for (const c of CHAVES) { if (r[c] && !(c === 'tam' && r[c] === 11)) e[c] = r[c]; else delete e[c]; } return e; };
/** todos os pedaços ficaram com a letra da célula: não precisa mais deles */
export const rtSobra = (rt, est, fonteBase = 'Calibri') => rt.every((r) => { if (!r.p) return true; const e = estiloDoPedaco(r, est); return CHAVES.every((c) => (c === 'fonte' ? (e.fonte || fonteBase) === (est.fonte || fonteBase) : (e[c] || (c === 'tam' ? 11 : 0)) == (est[c] || (c === 'tam' ? 11 : 0)))); }); // eslint-disable-line eqeqeq
/** os estilos que há no trecho */
export function estilosNoTrecho(texto, rt, a, z, est) { const l = []; let k = 0; for (const r of rt && rt.length ? rt : [{ t: texto }]) { if (Math.min(z, k + r.t.length) > Math.max(a, k)) l.push(estiloDoPedaco(r, est)); k += r.t.length; } return l; }
/** o formato foi mudado na célula inteira: o que mudou vale para todos os pedaços, como no Excel */
export function rtComEstilo(rt, antes, depois) {
  const mud = ['b', 'i', 'u', 'st', 'tam', 'fonte', 'cor'].filter((k) => (antes[k] || '') !== (depois[k] || '')); if (!mud.length) return rt;
  return junta(rt.map((r) => { if (!r.p) return r; const { x, ...n } = r; void x; for (const k of mud) { if (depois[k]) n[k] = k === 'tam' || k === 'fonte' || k === 'cor' ? depois[k] : 1; else delete n[k]; } return n; }));
}

/** as linhas do texto com quebra: [[{ t, k (pedaço), w }]]. medir(k, t) → largura */
export function linhasRico(peds, larg, medir) {
  const out = []; let lin = [], w = 0; const poe = (k, t, l) => { const u = lin[lin.length - 1]; if (u && u.k === k) { u.t += t; u.w = medir(k, u.t); } else lin.push({ k, t, w: l }); }, fecha = () => { const u = lin[lin.length - 1]; if (u && /\s$/.test(u.t) && larg !== Infinity) { u.t = u.t.trimEnd(); u.w = medir(u.k, u.t); } out.push(lin.filter((x) => x.t)); lin = []; w = 0; };
  const fichas = []; { let pal = [], esp = null; const solta = () => { if (pal.length) fichas.push(pal); pal = []; }; peds.forEach((p, k) => { for (const t of p.t.split(/(\n|[^\S\n]+)/)) { if (!t) continue; if (t === '\n') { solta(); fichas.push('\n'); esp = null; continue; } const e = /^\s/.test(t); if (esp !== null && e !== esp) solta(); esp = e; pal.push({ k, t }); } }); solta(); }
  for (const f of fichas) { if (f === '\n') { fecha(); continue; } const l = f.map((x) => medir(x.k, x.t)), tot = l.reduce((a, b) => a + b, 0), espaco = /^\s/.test(f[0].t); if (lin.length && w + tot > larg) { fecha(); if (espaco) continue; } f.forEach((x, i) => poe(x.k, x.t, l[i])); w += tot; } fecha(); return out;
}
export const tamDoPedaco = (p) => (p.e.tam || 11) * (p.va ? 0.66 : 1);
