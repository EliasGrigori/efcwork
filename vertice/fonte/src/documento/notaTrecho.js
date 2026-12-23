/* Vértice Docs · Documento (v0.6.230, Grok 148.16): escrever numa nota sem perder a formatação que ela já tem.
   Compara o texto de antes com o novo, acha só o pedaço que mudou e mexe nesse pedaço dentro do XML do parágrafo: o que já
   estava em negrito, itálico ou com cor continua igual, e a letra nova entra no trecho onde foi escrita.
   Parte sem tela (testada no node). */
import { desescapar, escapar } from './docx/xmlBruto.js';

const RE = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:t\/>|<w:tab\/>|<w:br(?:\s[^>]*)?\/>/g;
/** os pedaços de texto do parágrafo: [{ ini, fim, t, tipo }] */
function pedacos(xml) {
  const l = [];
  for (const m of xml.matchAll(RE)) l.push({ ini: m.index, fim: m.index + m[0].length, tipo: m[1] !== undefined ? 't' : 'x', t: m[1] !== undefined ? desescapar(m[1]) : m[0] === '<w:tab/>' ? '\t' : m[0] === '<w:t/>' ? '' : '\n' });
  return l;
}
export const textoDoP = (xml) => pedacos(xml).map((x) => x.t).join('');
const wt = (s) => s.split('\t').map((x) => (x ? `<w:t xml:space="preserve">${escapar(x)}</w:t>` : '')).join('<w:tab/>');

/** o parágrafo com o texto novo, mexendo só no que mudou (null se não deu) */
export function comTrechoNovo(xml, novo) {
  const ps = pedacos(xml), velho = ps.map((x) => x.t).join('');
  if (velho === novo) return xml;
  let a = 0; while (a < velho.length && a < novo.length && velho[a] === novo[a]) a++;
  let b = 0; while (b < velho.length - a && b < novo.length - a && velho[velho.length - 1 - b] === novo[novo.length - 1 - b]) b++;
  const de = a, ate = velho.length - b, entra = novo.slice(a, novo.length - b);
  /* onde a letra nova entra: no trecho que termina ali (como no Word, continua a formatação de antes do cursor) */
  let pos = 0, alvo = -1;
  const faixas = ps.map((x) => { const f = { ...x, a: pos, b: pos + x.t.length }; pos = f.b; return f; });
  faixas.forEach((f, i) => { if (f.tipo === 't' && ((f.a < de && f.b >= de) || (alvo < 0 && f.a <= de && f.b >= de && f.t))) alvo = i; });
  if (alvo < 0) alvo = faixas.findIndex((f) => f.tipo === 't' && f.a >= de);
  if (alvo < 0 && entra) return null;
  let s = '', at = 0;
  faixas.forEach((f, i) => {
    const x0 = Math.max(f.a, de), x1 = Math.min(f.b, ate), corta = x1 > x0;
    if (!corta && i !== alvo) return;
    s += xml.slice(at, f.ini); at = f.fim;
    if (f.tipo !== 't') { return; } /* a tabulação apagada sai */
    const antes = f.t.slice(0, Math.max(0, Math.min(f.t.length, de - f.a))), depois = f.t.slice(Math.max(0, Math.min(f.t.length, (corta ? x1 : Math.max(de, f.a)) - f.a)));
    s += wt(antes + (i === alvo ? entra : '') + depois);
  });
  return s + xml.slice(at);
}
