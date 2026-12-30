/* Vértice Docs v0.6.292 · cabeçalho e rodapé da impressão completos, como no Excel (regras puras, sem tela).
   Cada um (imp.cab, imp.rod e os da 1ª página, cab1/rod1, e das páginas pares, cabP/rodP) é:
     { e, c, d }              textos com &[Página], &[Data], &[Imagem]...
     x: { e, c, d }           (opcional) o mesmo texto com os códigos de letra do Excel (&"-,Bold"&14&KC00000...)
     img: { e: { src, w, h } } (opcional) a figura do campo &[Imagem], em pontos */
import { RX_FIGURA } from '../nucleo/figuras.js';

export const LADOS = ['e', 'c', 'd'];
const CAMPO = { P: '&[Página]', N: '&[Páginas]', D: '&[Data]', T: '&[Hora]', A: '&[Aba]', F: '&[Arquivo]', G: '&[Imagem]', '&': '&' };
export const VARIOS = [['cab', 'rod'], ['cab1', 'rod1'], ['cabP', 'rodP']];

/** "&Lfoo&Cbar" → { e, c, d }, cada um com os códigos de letra (sem o &L, &C, &R). */
export function secoes(s) {
  const out = { e: '', c: '', d: '' }, t = String(s || ''); let atual = 'c';
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '&' || i + 1 >= t.length) { out[atual] += t[i]; continue; }
    const k = t[i + 1], l = { L: 'e', C: 'c', R: 'd' }[k];
    if (l) { atual = l; i++; continue; }
    if (k === '"') { const f = t.indexOf('"', i + 2), ate = f < 0 ? t.length : f + 1; out[atual] += t.slice(i, ate); i = ate - 1; continue; }
    out[atual] += '&' + k; i++;
  }
  return out;
}

/** Um lado com códigos → trechos [{ t, b, i, u, st, tam, cor }]. */
export function trechosDoLado(raw) {
  const out = [], t = String(raw || ''); let e = {}, txt = '';
  const fecha = () => { if (txt) out.push({ ...e, t: txt }); txt = ''; };
  const liga = (k) => { fecha(); e = { ...e, [k]: !e[k] }; };
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== '&' || i + 1 >= t.length) { txt += t[i]; continue; }
    const k = t[i + 1];
    if (CAMPO[k]) { txt += CAMPO[k]; i++; continue; }
    if (k === '"') { const f = t.indexOf('"', i + 2), m = t.slice(i + 2, f < 0 ? t.length : f); fecha(); const est = m.split(',')[1] || ''; e = { ...e, b: /bold|negrito/i.test(est), i: /italic|it[áa]lico|oblique/i.test(est) }; i = f < 0 ? t.length : f; continue; }
    const n = /^\d+/.exec(t.slice(i + 1)); if (n) { fecha(); e = { ...e, tam: Math.max(1, Math.min(200, +n[0])) }; i += n[0].length; continue; }
    if (k === 'K') { fecha(); const m = /^([0-9A-Fa-f]{6}|[0-9A-Fa-f]{2}[+-]\d{3})/.exec(t.slice(i + 2)); if (m) { e = { ...e, cor: m[1].length === 6 && !/[+-]/.test(m[1]) ? '#' + m[1].toLowerCase() : undefined }; i += 1 + m[1].length; } else i++; continue; }
    if (k === 'B') liga('b'); else if (k === 'I') liga('i'); else if (k === 'U' || k === 'E') liga('u'); else if (k === 'S') liga('st');
    i++;
  }
  fecha(); return out;
}
/** O texto que aparece no campo da janela (sem os códigos de letra). */
export const textoDoLado = (raw) => trechosDoLado(raw).map((x) => x.t).join('');

const codigos = (t) => String(t || '').replace(/&(?!\[)/g, '&&').replace(/&\[P[áa]gina\]/gi, '&P').replace(/&\[P[áa]ginas\]/gi, '&N').replace(/&\[Data\]/gi, '&D').replace(/&\[Hora\]/gi, '&T').replace(/&\[Aba\]/gi, '&A').replace(/&\[Arquivo\]/gi, '&F').replace(/&\[Imagem\]/gi, '&G');
/** O lado como vai para o Excel. */
export const ladoParaExcel = (q, l) => (q.x && q.x[l] && textoDoLado(q.x[l]) === (q[l] || '') ? q.x[l] : codigos(q[l]));
const comEstilo = (t, e) => { const f = [e.b && 'Bold', e.i && 'Italic'].filter(Boolean).join(' '), cod = (e.tam ? '&' + e.tam : '') + (f || e.tam ? `&"-,${f || 'Regular'}"` : '') + (e.cor ? '&K' + e.cor.slice(1).toUpperCase() : '') + (e.u ? '&U' : '') + (e.st ? '&S' : ''); return cod ? cod + codigos(t) : ''; };
/** A letra do lado (a do primeiro trecho). */
export function letraDoLado(q, l) { const t = trechosDoLado(ladoParaExcel(q, l))[0] || (q.x && q.x[l] && trechosDoLado(q.x[l] + 'x')[0]) || {}; return { b: !!t.b, i: !!t.i, u: !!t.u, st: !!t.st, tam: t.tam || 0, cor: t.cor || '' }; }
const semVazios = (o) => { const r = Object.fromEntries(Object.entries(o || {}).filter(([, v]) => v)); return Object.keys(r).length ? r : undefined; };
const monta = (q, m) => { const r = { ...q, ...m }; for (const k of ['x', 'img']) { const v = semVazios(r[k]); if (v) r[k] = v; else delete r[k]; } return r; };
/** Muda o texto de um lado (a letra fica). */
export const comTextoDoLado = (q, l, t) => monta(q, { [l]: t, x: { ...q.x, [l]: t ? comEstilo(t, letraDoLado(q, l)) : '' }, img: { ...q.img, [l]: /&\[Imagem\]/i.test(t) ? q.img && q.img[l] : undefined } });
/** Muda a letra de um lado inteiro. */
export const comLetraDoLado = (q, l, m) => monta(q, { x: { ...q.x, [l]: comEstilo(q[l], { ...letraDoLado(q, l), ...m }) } });
/** Põe (ou tira, com null) a figura de um lado. */
export function comImagemDoLado(q, l, im) {
  const t = String(q[l] || ''), sem = t.replace(/\s*&\[Imagem\]\s*/gi, ''), r = im ? (/&\[Imagem\]/i.test(t) ? q : comTextoDoLado(q, l, t ? '&[Imagem] ' + t : '&[Imagem]')) : comTextoDoLado(q, l, sem);
  return monta(r, { img: { ...r.img, [l]: im || undefined } });
}

/** Limpa um cabeçalho vindo de arquivo, de colar ou de versão antiga. */
export function limparCR(q, txt) {
  const o = { e: txt(q && q.e, 255), c: txt(q && q.c, 255), d: txt(q && q.d, 255) };
  if (q && q.x) { const x = {}; for (const l of LADOS) if (typeof q.x[l] === 'string' && q.x[l].length <= 1000 && textoDoLado(q.x[l]) === o[l] && o[l]) x[l] = q.x[l]; if (Object.keys(x).length) o.x = x; }
  if (q && q.img) { const g = {}; for (const l of LADOS) { const m = q.img[l]; if (m && RX_FIGURA.test(String(m.src || '')) && m.w > 0 && m.h > 0) g[l] = { src: m.src, w: Math.min(2000, +m.w), h: Math.min(2000, +m.h) }; } if (Object.keys(g).length) o.img = g; }
  return o;
}

/** Os dois (cabeçalho e rodapé) que valem na página: primeira = é a 1ª da aba; num = o número impresso. */
export function crDaPagina(imp, primeira, num) {
  if (primeira && (imp.cab1 || imp.rod1)) return [imp.cab1 || {}, imp.rod1 || {}];
  if (num % 2 === 0 && (imp.cabP || imp.rodP)) return [imp.cabP || {}, imp.rodP || {}];
  return [imp.cab, imp.rod];
}

/** Desenha um cabeçalho (ou rodapé, embaixo = true). y = a borda de cima (ou de baixo) da faixa; trocar(t) põe os campos. */
export function desenharCR(ops, q, { x0, xm, x1, y, embaixo, trocar, svgDe, largura }) {
  if (!q) return;
  for (const l of LADOS) {
    if (!q[l]) continue;
    const anc = l === 'e' ? 'start' : l === 'c' ? 'middle' : 'end', X = l === 'e' ? x0 : l === 'c' ? xm : x1, im = q.img && q.img[l];
    if (im && svgDe) { const ix = l === 'e' ? X : l === 'c' ? X - im.w / 2 : X - im.w, iy = embaixo ? y - im.h : y; ops.push({ k: 'img', x: ix, y: iy, w: im.w, h: im.h, svg: svgDe(im), clip: { x: ix, y: iy, w: im.w, h: im.h } }); }
    const rica = q.x && q.x[l], linhas = [[]];
    for (const r of rica ? trechosDoLado(ladoParaExcel(q, l)) : [{ t: q[l] }]) trocar(r.t.replace(/&\[Imagem\]/gi, '')).split(/\r\n?|\n/).forEach((t, i) => { if (i) linhas.push([]); linhas[linhas.length - 1].push({ ...r, t, tam: r.tam || (rica ? 10 : 9) }); });
    const alt = linhas.map((ts) => Math.max(...ts.map((r) => r.tam), 0) || 9);
    let yy = embaixo ? y - alt.slice(1).reduce((a, b) => a + b * 1.2, 0) : y + alt[0];
    linhas.forEach((ts, i) => {
      if (i) yy += alt[i] * 1.2;
      const cheios = ts.filter((r) => r.t !== ''); if (!cheios.length || !cheios.some((r) => r.t.trim())) return;
      const op = (r, x, anchor) => ops.push({ k: 'text', x, y: yy, t: r.t, size: r.tam, cor: r.cor || (rica ? '#000000' : '#333333'), anchor, ...(r.b ? { bold: true } : {}), ...(r.i ? { italic: true } : {}), ...(r.u ? { under: true } : {}), ...(r.st ? { strike: true } : {}) });
      if (cheios.length === 1) { op(cheios[0], X, anc); return; }
      const ws = cheios.map((r) => largura(r.t, r.tam, r.b)), tot = ws.reduce((a, b) => a + b, 0); let x = anc === 'start' ? X : anc === 'middle' ? X - tot / 2 : X - tot;
      cheios.forEach((r, j) => { op(r, x, 'start'); x += ws[j]; });
    });
  }
}
