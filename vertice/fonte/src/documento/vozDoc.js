/* Vértice Docs · Documento (v0.6.161, 0.7.8c): o texto que o Ler em Voz Alta lê, sem tela (a barra fica em falaDoc.jsx). */
import { CAIXAS } from './tabelaPm.js';

/** os parágrafos com texto, cada um com o texto e a posição de cada letra no editor */
export function paragrafosParaLer(doc, de = 0, ate = doc.content.size) {
  const out = [];
  doc.descendants((n, pos) => {
    if (n.type.name !== 'paragrafo') return CAIXAS.has(n.type.name);
    if (pos + n.nodeSize <= de || pos >= ate) return false;
    let txt = ''; const mapa = [];
    n.forEach((f, off) => {
      const p0 = pos + 1 + off;
      if (f.isText) { for (let i = 0; i < f.text.length; i++) { const p = p0 + i; if (p >= de && p < ate) { mapa.push(p); txt += f.text[i]; } } }
      else if (f.attrs && f.attrs.texto && p0 >= de && p0 < ate) { for (const ch of f.attrs.texto) { mapa.push(p0); txt += ch; } }
    });
    if (txt.trim()) out.push({ txt, mapa, de: pos + 1, ate: pos + n.nodeSize - 1 });
    return false;
  });
  return out;
}
/** a palavra que começa (ou passa) no índice i do texto */
export function palavraEm(txt, i) {
  let a = Math.max(0, Math.min(i, txt.length - 1));
  while (a > 0 && /\S/.test(txt[a - 1])) a--;
  const m = /\S+/.exec(txt.slice(a));
  return m ? [a + m.index, a + m.index + m[0].length] : [a, a];
}
