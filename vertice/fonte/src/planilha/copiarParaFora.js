/* Vértice Docs · Planilha (v0.6.254): o que vai para a área de transferência (a cópia interna, o texto com tabulação e a tabela em HTML),
   em pedaços (nucleo/tarefa.js), para copiar 50 mil células sem prender a tela. Antes ficava em Planilha.jsx. */
import { passosCopiar } from './operacoes.js';
import { textoCelula } from './grade.js';
import { escreverTSV, escHTML } from './entrada.js'; import { htmlRico, rtDe } from './ricoCelula.js';

export function* passosCopiaCompleta({ c, abaId, lim, motor, marca }) {
  const clip = yield* passosCopiar(c, abaId, lim, motor), tsv = [], html = [];
  for (let i = 0; i < clip.linhas.length; i++) {
    if (i % 40 === 0) yield;
    const textos = [], tr = clip.linhas[i].map((x, j) => {
      const t = textoCelula(motor, c, abaId, lim.l1 + i, lim.c1 + j).t, f = x.cel && x.cel.f != null ? ' x:fmla="=' + escHTML(x.cel.f) + '"' : '', e = x.estilo || {}; textos.push(t);
      const st = [e.b && 'font-weight:700', e.i && 'font-style:italic', e.cor && 'color:' + e.cor, e.fundo && 'background:' + e.fundo].filter(Boolean).join(';');
      const rt = x.cel && x.cel.rt && rtDe(x.cel); return `<td${f}${st ? ` style="${st}"` : ''}>${rt && t === x.cel.v ? htmlRico(rt) : escHTML(t)}</td>`; /* v0.6.310: a letra dos pedaços vai junto */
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
