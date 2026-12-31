/* Vértice Docs · Planilha (v0.6.254): o que vai para a área de transferência (a cópia interna, o texto com tabulação e a tabela em HTML),
   em pedaços (nucleo/tarefa.js), para copiar 50 mil células sem prender a tela. Antes ficava em Planilha.jsx. */
import { colunaDoClip, linhaDoClip, passosCopiar } from './operacoes.js';
import { textoCelula } from './grade.js'; import { mescladas } from './modelo.js';
import { escreverTSV, escHTML } from './entrada.js'; import { htmlRico, rtDe } from './ricoCelula.js';

export function* passosCopiaCompleta({ c, abaId, lim, motor, marca, so = null }) {
  const clip = yield* passosCopiar(c, abaId, lim, motor, so), tsv = [], html = [], mesc = (so ? [] : mescladas(c.abas[abaId])).filter((m) => m.l1 >= lim.l1 && m.l1 <= lim.l2 && m.c1 >= lim.c1 && m.c1 <= lim.c2), some = new Set(), vao = new Map(); /* v0.6.312: as mescladas também */
  for (const m of mesc) { const l2 = Math.min(m.l2, lim.l2), c2 = Math.min(m.c2, lim.c2); vao.set(m.l1 + ':' + m.c1, (c2 > m.c1 ? ` colspan="${c2 - m.c1 + 1}"` : '') + (l2 > m.l1 ? ` rowspan="${l2 - m.l1 + 1}"` : '')); if ((l2 - m.l1 + 1) * (c2 - m.c1 + 1) < 200000) for (let l = m.l1; l <= l2; l++) for (let q = m.c1; q <= c2; q++) if (l !== m.l1 || q !== m.c1) some.add(l + ':' + q); }
  for (let i = 0; i < clip.linhas.length; i++) {
    if (i % 40 === 0) yield;
    const textos = [], tr = clip.linhas[i].map((x, j) => {
      const t = textoCelula(motor, c, abaId, linhaDoClip(clip, i), colunaDoClip(clip, j)).t, f = x.cel && x.cel.f != null ? ' x:fmla="=' + escHTML(x.cel.f) + '"' : '', e = x.estilo || {}; textos.push(t); const onde = (lim.l1 + i) + ':' + (lim.c1 + j); if (some.size && some.has(onde)) return '';
      const bd = e.bd || {}, num = x.cel && x.cel.f == null ? typeof x.cel.v === 'number' : typeof x.valor === 'number', hex = (h) => /^#[0-9a-f]{6}$/i.test(h || ''), LADO = { t: 'top', r: 'right', b: 'bottom', l: 'left' };
      const st = [e.b && 'font-weight:700', e.i && 'font-style:italic', hex(e.cor) && 'color:' + e.cor, hex(e.fundo) && 'background:' + e.fundo, /* v0.6.312: o resto do formato também vai */
        (e.u || e.st) && `text-decoration:${[e.u && 'underline', e.st && 'line-through'].filter(Boolean).join(' ')}`, e.tam && `font-size:${+e.tam}pt`, e.fonte && `font-family:'${String(e.fonte).replace(/[^\w À-ÿ-]/g, '')}'`, { e: 'text-align:left', c: 'text-align:center', d: 'text-align:right' }[e.al], { t: 'vertical-align:top', m: 'vertical-align:middle', c: 'vertical-align:middle' }[e.av], e.qb && 'white-space:normal',
        ...Object.keys(LADO).filter((k) => bd[k]).map((k) => `border-${LADO[k]}:${bd[k] === 3 ? '1.5pt' : bd[k] === 2 ? '1.0pt' : '.5pt'} solid ${hex((e.bdcs || {})[k]) ? e.bdcs[k] : hex(e.bdc) ? e.bdc : 'windowtext'}`), e.nf && (num || e.nf === '@') && !/^general$/i.test(e.nf) && `mso-number-format:"${String(e.nf).replace(/[\\"]/g, (q) => '\\' + (q === '"' ? '0022' : q)).replace(/[<>&]/g, '')}"`].filter(Boolean).join(';');
      const rt = x.cel && x.cel.rt && rtDe(x.cel); return `<td${vao.size ? vao.get(onde) || '' : ''}${f}${st ? ` style="${st.replace(/"/g, '&quot;')}"` : ''}>${rt && t === x.cel.v ? htmlRico(rt) : escHTML(t)}</td>`; /* v0.6.310: a letra dos pedaços vai junto */
    });
    tsv.push(escreverTSV([textos])); html.push('<tr>' + tr.join('') + '</tr>');
  }
  yield; clip.marca = marca; return { mud: null, clip, tsv: tsv.join(''), html: `<table data-efc="${marca}">${html.join('')}</table>` };
}
/** Muita coisa: o navegador só espera o texto na hora do Ctrl+C, então vai antes um aviso com a marca (colar aqui dentro já funciona) e o
    texto completo entra quando fica pronto. escrever() roda dentro do Ctrl+C; pronto = Promise de { tsv, html }. Devolve se deu certo. */
export async function escreverDepois(pronto) {
  const N = globalThis.navigator, I = globalThis.ClipboardItem; if (!N || !N.clipboard || !I) return false;
  const de = (k, tipo) => pronto.then((r) => new Blob([r[k]], { type: tipo }));
  try { await N.clipboard.write([new I({ 'text/plain': de('tsv', 'text/plain'), 'text/html': de('html', 'text/html') })]); return true; } catch { /* sem o foco na página, ou navegador que não aceita esperar: tenta com o texto já pronto */ }
  try { const r = await pronto; await N.clipboard.write([new I({ 'text/plain': new Blob([r.tsv], { type: 'text/plain' }), 'text/html': new Blob([r.html], { type: 'text/html' }) })]); return true; } catch { return false; }
}
