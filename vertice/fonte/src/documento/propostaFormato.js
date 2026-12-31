/* Vértice Docs v0.6.307: a formatação na proposta de mudança do Documento. Parte sem tela.
   É um item à parte ('F12' = o 12º parágrafo; 'FA12' = o parágrafo novo NA12): quem decide pode aceitar o texto e recusar a formatação.
   dv = JSON [{ a, z, m: { b, i, u, s, cor, re, tam } }, ..., { al }], com a e z contados no texto proposto (com os sinais do que não é texto). */
import { porRPr, porPPr, filhoXml } from './docx/propsXml.js';
import { lcsPalavras, partirPalavras } from './comparar.js';
import { nomeDaCor, nomeDaCorF } from '../nucleo/nomeCor.js';
import { REALCES } from './listasDoc.js';

const ehSinal = (c) => c >= '\ue000' && c <= '\uf8ff', RE_SINAL = /[\ue000-\uf8ff]/g;
export const CAMPOS_F = ['b', 'i', 'u', 's', 'cor', 're', 'tam'];
export const NOMES_RE = { yellow: 'amarelo', green: 'verde', cyan: 'turquesa', magenta: 'rosa', blue: 'azul', red: 'vermelho', lightGray: 'cinza' };
export const ALINHAR = { left: 'à esquerda', center: 'no centro', right: 'à direita', both: 'justificado' };
const daCor = (hex) => (/^#?[0-9a-f]{6}$/i.test(hex || '') && !/^#?000000$/.test(hex) ? hex.replace('#', '').toUpperCase() : '');
const reDe = (hex) => (hex ? Object.keys(REALCES).find((k) => REALCES[k].toLowerCase() === String(hex).toLowerCase()) || '' : '');
const jeito = (r) => ({ b: +!!r.negrito, i: +!!r.italico, u: +!!r.sublinhado, s: +!!r.tachado, cor: daCor(r.cor), re: reDe(r.realce), tam: r.pt || 11 });
export const igualF = (a, b) => a === b || (!!a && !!b && CAMPOS_F.every((k) => a[k] === b[k]));

/** as peças do parágrafo que contam no texto: [{ i, n }] (n = quantas letras; 0 = fica no lugar, sem contar) */
const pecas = (p, fantasma) => p.itens.map((i) => ({ i, n: i.tipo === 'texto' ? (i.rev && i.rev.t === 'del' ? 0 : i.texto.replace(RE_SINAL, '').length) : fantasma(i) ? 0 : 1 }));
/** a letra de cada posição do texto, com os estilos do documento por baixo (E = lerEstilos) */
export function letrasDe(p, E, fantasma) {
  const base = E.paragrafo(p.pPr, { semNumero: true }).r, o = []; let u = jeito(base);
  for (const { i, n } of pecas(p, fantasma)) { if (!n) continue; if (i.tipo === 'texto') u = jeito(E.trecho(base, i.rPr)); for (let k = 0; k < n; k++) o.push(i.tipo === 'texto' ? u : null); }
  return { base: jeito(base), letras: o };
}
export const alinhamentoDe = (p, E) => { const a = E.paragrafo(p.pPr, { semNumero: true }).p.alin || 'left'; return ALINHAR[a] ? a : a === 'end' ? 'right' : 'left'; };

/** o que a pessoa quer contra o que já é: só o que muda, em trechos */
export function opsDe(tem, quer, alTem, alQuer) {
  const ops = []; let atual = null;
  quer.forEach((q, k) => {
    const t = tem[k]; let m = null; if (q && t) for (const c of CAMPOS_F) if (q[c] !== t[c]) (m = m || {})[c] = q[c];
    const s = m && JSON.stringify(m); if (atual && s && atual.s === s && atual.z === k) atual.z = k + 1; else if (s) { atual = { s, a: k, z: k + 1, m }; ops.push(atual); } else if (q) atual = null; else if (atual) atual.z = k + 1; /* uma imagem no meio não parte o trecho */
  });
  const o = ops.map(({ a, z, m }) => ({ a, z, m })); if (alQuer && alQuer !== alTem) o.push({ al: alQuer }); return o;
}
export function lerOps(dv) {
  let l; try { l = JSON.parse(dv); } catch { return null; } if (!Array.isArray(l) || l.length > 400) return null; const o = [];
  for (const x of l) {
    if (x && ALINHAR[x.al]) { o.push({ al: x.al }); continue; } if (!x || !Number.isInteger(x.a) || !Number.isInteger(x.z) || x.a < 0 || x.z <= x.a || !x.m || typeof x.m !== 'object') return null;
    const m = {}; for (const k of ['b', 'i', 'u', 's']) if (x.m[k] === 0 || x.m[k] === 1) m[k] = x.m[k]; if (typeof x.m.cor === 'string' && /^([0-9A-F]{6})?$/.test(x.m.cor)) m.cor = x.m.cor; if (x.m.re === '' || NOMES_RE[x.m.re] || REALCES[x.m.re]) m.re = x.m.re; if (typeof x.m.tam === 'number' && x.m.tam >= 1 && x.m.tam <= 400) m.tam = Math.round(x.m.tam * 2) / 2;
    if (Object.keys(m).length) o.push({ a: x.a, z: x.z, m });
  }
  return o.length ? o : null;
}

const pedacos = (t) => String(t).split(/([\ue000-\uf8ff])/).flatMap((x) => (!x ? [] : ehSinal(x) ? [x] : partirPalavras(x)));
/** os trechos contados no texto "de" passam a valer no texto "para", palavra por palavra; a palavra que não existe mais sai */
export function mudarBase(ops, de, para) {
  if (de === para) return ops; const A = pedacos(de), B = pedacos(para), onde = new Array(de.length).fill(-1); let pa = 0, pb = 0, ia = 0, ib = 0;
  for (const [i, j] of lcsPalavras(A, B)) { while (ia < i) pa += A[ia++].length; while (ib < j) pb += B[ib++].length; for (let k = 0; k < A[i].length; k++) onde[pa + k] = pb + k; }
  const out = []; for (const x of ops) { if (x.al) { out.push(x); continue; } let u = null; for (let k = x.a; k < x.z; k++) { const q = onde[k]; if (q === undefined || q < 0) { u = null; continue; } if (u && u.z === q) u.z = q + 1; else out.push((u = { a: q, z: q + 1, m: x.m })); } }
  return out;
}

const liga = (r, n, v) => porRPr(porRPr(r, `w:${n}`, v ? `<w:${n}/>` : `<w:${n} w:val="0"/>`), `w:${n}Cs`, v ? `<w:${n}Cs/>` : `<w:${n}Cs w:val="0"/>`);
export function comLetra(rPr, m) {
  let r = rPr || '';
  if (m.b !== undefined) r = liga(r, 'b', m.b); if (m.i !== undefined) r = liga(r, 'i', m.i);
  if (m.s !== undefined) { r = porRPr(r, 'w:strike', m.s ? '<w:strike/>' : '<w:strike w:val="0"/>'); if (!m.s && filhoXml(r, 'w:rPr', 'w:dstrike')) r = porRPr(r, 'w:dstrike', null); }
  if (m.u !== undefined) r = porRPr(r, 'w:u', `<w:u w:val="${m.u ? 'single' : 'none'}"/>`);
  if (m.cor !== undefined) r = porRPr(r, 'w:color', `<w:color w:val="${m.cor || 'auto'}"/>`); if (m.re !== undefined) r = porRPr(r, 'w:highlight', `<w:highlight w:val="${m.re || 'none'}"/>`);
  if (m.tam !== undefined) r = porRPr(porRPr(r, 'w:sz', `<w:sz w:val="${Math.round(m.tam * 2)}"/>`), 'w:szCs', `<w:szCs w:val="${Math.round(m.tam * 2)}"/>`);
  return r;
}
/** o parágrafo com a formatação proposta (os trechos contados no texto dele) */
export function comFormato(p, ops, fantasma) {
  const itens = []; let k = 0;
  for (const { i, n } of pecas(p, fantasma)) {
    if (i.tipo !== 'texto' || !n || n !== i.texto.length) { itens.push(i); k += n; continue; }
    const cortes = new Set([0, n]); for (const x of ops) if (x.m) for (const q of [x.a - k, x.z - k]) if (q > 0 && q < n) cortes.add(q);
    const c = [...cortes].sort((a, b) => a - b); for (let q = 0; q + 1 < c.length; q++) { const a = k + c[q], m = Object.assign({}, ...ops.filter((x) => x.m && x.a <= a && x.z > a).map((x) => x.m)); itens.push({ ...i, texto: i.texto.slice(c[q], c[q + 1]), rPr: Object.keys(m).length ? comLetra(i.rPr, m) : i.rPr }); }
    k += n;
  }
  const al = (ops.find((x) => x.al) || {}).al; return { ...p, bruto: '', assin: '', itens, ...(al ? { pPr: porPPr(p.pPr, 'w:jc', `<w:jc w:val="${al}"/>`) } : {}) };
}

const diz = (m) => CAMPOS_F.filter((k) => m[k] !== undefined).map((k) => ({ b: ['sem negrito', 'negrito'], i: ['sem itálico', 'itálico'], u: ['sem sublinhado', 'sublinhado'], s: ['sem riscado', 'riscado'] }[k] || [])[m[k]] || (k === 'cor' ? 'letra ' + (m.cor ? nomeDaCorF(m.cor) : 'preta') : k === 're' ? (m.re ? 'realce ' + (NOMES_RE[m.re] || nomeDaCor(REALCES[m.re])) : 'sem realce') : 'tamanho ' + String(m.tam).replace('.', ','))).join(', ');
/** { at, dt }: como é hoje e como fica, em palavras */
export function falaDosOps(ops, texto, tem, alTem, mostra) {
  const curto = (a, z) => { const s = mostra(texto.slice(a, z)).replace(/\s+/g, ' ').trim(); return a === 0 && z >= texto.length ? 'tudo' : `"${s.length > 44 ? s.slice(0, 40).trim() + '…' : s}"`; }, at = [], dt = [];
  for (const x of ops) { if (x.al) { at.push('alinhado ' + ALINHAR[alTem]); dt.push('alinhado ' + ALINHAR[x.al]); continue; } const l = []; for (let k = x.a; k < x.z; k++) if (tem[k]) { const s = diz(Object.fromEntries(Object.keys(x.m).map((c) => [c, tem[k][c]]))); if (!l.includes(s)) l.push(s); } at.push(curto(x.a, x.z) + ': ' + (l.length > 1 ? 'de vários jeitos' : l[0] || '')); dt.push(curto(x.a, x.z) + ': ' + diz(x.m)); }
  return { at: at.join('; ').replace(/alinhado justificado/g, 'justificado').slice(0, 1500), dt: dt.join('; ').replace(/alinhado justificado/g, 'justificado').slice(0, 1500) };
}
