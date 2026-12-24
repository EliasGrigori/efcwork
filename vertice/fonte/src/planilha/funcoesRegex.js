/* Vértice Docs · Planilha (v0.6.244): REGEXTEST, REGEXEXTRACT e REGEXREPLACE (expressão regular) e IMAGEM.
   O Excel usa o jeito PCRE2 de escrever; aqui o padrão é passado para o jeito do navegador antes de procurar. */
import { anotarFoto } from './fotoInternet.js';
const CLASSE = { alpha: '\\p{L}', digit: '0-9', alnum: '\\p{L}\\p{N}', upper: '\\p{Lu}', lower: '\\p{Ll}', space: '\\s', punct: '!-\\/:-@\\[-`{-~', xdigit: '0-9A-Fa-f', word: '\\p{L}\\p{N}_', blank: ' \\t' };
const SOLTAS = /[-/!"#%&',:;<=>@_`~ ]/;

/** padrão do PCRE2 → { fonte, sinais } do JavaScript, ou null se tiver algo que não dá para passar */
export function passarPadrao(p) {
  let s = '', i = 0, sinais = 'u', cls = false; const ini = /^\(\?([imsx]+)\)/.exec(p); if (ini) { if (ini[1].includes('x')) return null; for (const c of ini[1]) sinais += c; i = ini[0].length; }
  while (i < p.length) {
    const c = p[i], d = p[i + 1];
    if (c === '\\') {
      if (d === undefined) return null; i += 2;
      if (d === 'w') s += cls ? '\\p{L}\\p{N}_' : '[\\p{L}\\p{N}_]'; else if (d === 'W') { if (cls) return null; s += '[^\\p{L}\\p{N}_]'; } else if (d === 'h') s += cls ? ' \\t\\xa0' : '[ \\t\\xa0]'; else if (d === 'R') { if (cls) return null; s += '(?:\\r\\n|\\n|\\r)'; }
      else if (d === 'b' && !cls) s += '(?:(?<=[\\p{L}\\p{N}_])(?![\\p{L}\\p{N}_])|(?<![\\p{L}\\p{N}_])(?=[\\p{L}\\p{N}_]))'; else if (d === 'B' && !cls) s += '(?:(?<=[\\p{L}\\p{N}_])(?=[\\p{L}\\p{N}_])|(?<![\\p{L}\\p{N}_])(?![\\p{L}\\p{N}_]))';
      else if (d === 'A') s += '(?<![\\s\\S])'; else if (d === 'z') s += '(?![\\s\\S])'; else if (d === 'Z') s += '(?=\\n?(?![\\s\\S]))'; else if (d === 'e') s += '\\x1b'; else if (d === 'a') s += '\\x07';
      else if (d === 'Q') { const f = p.indexOf('\\E', i), t = p.slice(i, f < 0 ? p.length : f); s += t.replace(/[\\^$.*+?()[\]{}|/]/g, '\\$&'); i = f < 0 ? p.length : f + 2; } else if (d === 'E') { /* fim do \Q */ }
      else if (d === 'x' && p[i] === '{') { const f = p.indexOf('}', i); if (f < 0) return null; s += `\\u{${p.slice(i + 1, f)}}`; i = f + 1; }
      else if (/[GKXC]/.test(d)) return null; else if (d === 'p' || d === 'P') { const m = /^\{(\^?)(\w+)\}|^(\w)/.exec(p.slice(i)); if (!m) return null; s += `\\${m[1] ? 'P' : d}{${m[2] || m[3]}}`; i += m[0].length; }
      else if (SOLTAS.test(d)) s += d === '-' && cls ? '\\-' : d === '/' ? '\\/' : d; else s += '\\' + d; continue;
    }
    if (cls) { if (c === '[' && d === ':') { const m = /^\[:(\^?)(\w+):\]/.exec(p.slice(i)); if (!m || m[1] || !CLASSE[m[2]]) return null; s += CLASSE[m[2]]; i += m[0].length; continue; } if (c === ']') cls = false; s += c === '[' ? '\\[' : c; i++; continue; }
    if (c === '[') { cls = true; s += c; i++; if (p[i] === '^') { s += '^'; i++; } if (p[i] === ']') { s += '\\]'; i++; } continue; }
    if (c === '(' && d === '?') { const r = p.slice(i); let m; if ((m = /^\(\?P?<([A-Za-z_]\w*)>/.exec(r)) || (m = /^\(\?'([A-Za-z_]\w*)'/.exec(r))) { s += `(?<${m[1]}>`; i += m[0].length; continue; } if ((m = /^\(\?P=(\w+)\)/.exec(r))) { s += `\\k<${m[1]}>`; i += m[0].length; continue; } if ((m = /^\(\?#[^)]*\)/.exec(r))) { i += m[0].length; continue; } if (!/^\(\?(?::|=|!|<=|<!)/.test(r)) return null; }
    if (/[*+?}]/.test(c) && d === '+') return null; /* o possessivo (a++) não existe no navegador */
    if ((c === '{' && !/^\{\d+(,\d*)?\}/.test(p.slice(i))) || (c === '}' && !/\{\d+(,\d*)?$/.test(s)) || c === ']') s += '\\' + c; else s += c; i++;
  }
  return cls ? null : { fonte: s, sinais };
}
const prontos = new Map();
function compilar(p, semCaixa) {
  const k = (semCaixa ? 'i' : 'c') + p; if (prontos.has(k)) return prontos.get(k); let r = null;
  const x = passarPadrao(p); if (x) { try { r = new RegExp(x.fonte, [...new Set('g' + x.sinais + (semCaixa ? 'i' : ''))].join('')); } catch { r = null; } } if (prontos.size > 500) prontos.clear(); prontos.set(k, r); return r;
}
/** $1, ${nome}, $0 e $$ do Excel → as partes do texto novo */
const montar = (t, m) => t.replace(/\$(?:(\$)|(\d{1,2})|\{(\w+)\})/g, (x, c, n, nome) => { if (c) return '$'; const k = n ?? nome; if (/^\d+$/.test(k)) return +k < m.length ? m[+k] ?? '' : x; return m.groups && k in m.groups ? m.groups[k] ?? '' : x; });

const nomeDaUrl = (s) => { const p = s.replace(/[?#].*$/, '').replace(/\/+$/, '').split('/').pop(); try { return decodeURI(p) || s; } catch { return p || s; } };
export const regexExtras = ({ esc, N, T, ehErro, E, Mat, ehMultiplo }) => {
  const caixa = (v) => { const n = v == null ? 0 : N(v); return ehErro(n) ? n : n === 0 || n === 1 ? n : E.VALOR; }, padrao = (p, cx) => compilar(T(p == null ? '' : p), cx === 1) || E.VALOR, tem = (a) => a && a.t !== 'vazio';
  return {
    REGEXTEST: esc((t, p, c) => { const cx = caixa(c); if (ehErro(cx)) return cx; const r = padrao(p, cx); if (ehErro(r)) return r; r.lastIndex = 0; return r.test(T(t == null ? '' : t)); }),
    REGEXEXTRACT: (args, ctx) => {
      const md = tem(args[2]) ? N(ctx.deref(ctx.av(args[2]))) : 0; if (ehErro(md)) return md; if (![0, 1, 2].includes(md)) return E.VALOR; const cx = caixa(tem(args[3]) ? ctx.deref(ctx.av(args[3])) : 0); if (ehErro(cx)) return cx;
      if (md === 0) return esc((t, p) => { const r = padrao(p, cx); if (ehErro(r)) return r; r.lastIndex = 0; const m = r.exec(T(t == null ? '' : t)); return m ? m[0] : E.NA; })(args.slice(0, 2), ctx);
      const t = ctx.av(args[0]), p = ctx.av(args[1]); if (ehMultiplo(t) || ehMultiplo(p)) return E.VALOR; const tx = ctx.deref(t), pd = ctx.deref(p); for (const e of [tx, pd]) if (ehErro(e)) return e; const r = padrao(pd, cx); if (ehErro(r)) return r; const s = T(tx == null ? '' : tx); r.lastIndex = 0;
      if (md === 1) { const l = [...s.matchAll(r)].map((m) => m[0]); return l.length ? new Mat([l]) : E.NA; } const m = r.exec(s); return !m ? E.NA : m.length < 2 ? E.VALOR : new Mat([m.slice(1).map((x) => x ?? '')]);
    },
    REGEXREPLACE: esc((t, p, novo, oc, c) => {
      const cx = caixa(c), k = oc == null ? 0 : N(oc); for (const e of [cx, k]) if (ehErro(e)) return e; const r = padrao(p, cx); if (ehErro(r)) return r; const s = T(t == null ? '' : t), q = T(novo == null ? '' : novo), ms = [...s.matchAll(r)], n = Math.trunc(k), alvo = n === 0 ? null : n > 0 ? n - 1 : ms.length + n;
      let out = '', fim = 0; ms.forEach((m, i) => { out += s.slice(fim, m.index) + (alvo == null || alvo === i ? montar(q, m) : m[0]); fim = m.index + m[0].length; }); out += s.slice(fim); return out.length > 32767 ? E.VALOR : out;
    }),
    /* v0.6.246: a célula vale a descrição e a foto aparece por cima (fotoInternet.js); a fórmula vai inteira para o Excel */
    IMAGE: (args, ctx) => esc((u, alt, tam, alt2, larg) => { const s = T(u == null ? '' : u).trim(), n = tam == null ? 0 : N(tam); if (ehErro(n)) return n; if (!/^https:\/\/\S+$/i.test(s) || s.length > 255 || ![0, 1, 2, 3].includes(n) || (n === 3 ? alt2 == null && larg == null : alt2 != null || larg != null)) return E.VALOR; const al = alt2 == null ? 0 : N(alt2), la = larg == null ? 0 : N(larg); if (ehErro(al) || ehErro(la) || al < 0 || la < 0 || (n === 3 && !al && !la)) return E.VALOR;
      const a = T(alt == null ? '' : alt).trim(); return anotarFoto(ctx.motor, a || 'Imagem: ' + nomeDaUrl(s), { url: s, modo: n, alt: al, larg: la }); })(args, ctx),
  };
};
