/* Vértice Docs v0.6.274 — XML com texto no meio das etiquetas (OpenDocument, Word 2003) → árvore: { n: nome com prefixo, a: atributos, f: [filhos ou textos] }. Sem tela. */
const ENT = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" };
export const semEnt = (s) => (s.indexOf('&') < 0 ? s : s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (m, h, d, k) => { if (k) return ENT[k] ?? m; const n = h ? parseInt(h, 16) : +d; return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n < 0xe000) ? String.fromCodePoint(n) : ''; }));
export function arvoreMista(x) {
  const raiz = { n: '', a: {}, f: [] }, pilha = [raiz]; let i = 0, eu = raiz; const N = x.length;
  while (i < N) {
    const lt = x.indexOf('<', i); if (lt < 0) break; if (lt > i) eu.f.push(semEnt(x.slice(i, lt)));
    if (x.startsWith('<!--', lt)) { const f = x.indexOf('-->', lt); i = f < 0 ? N : f + 3; continue; } if (x.startsWith('<![CDATA[', lt)) { const f = x.indexOf(']]>', lt); eu.f.push(x.slice(lt + 9, f < 0 ? N : f)); i = f < 0 ? N : f + 3; continue; } if (x[lt + 1] === '?' || x[lt + 1] === '!') { let f = x.indexOf('>', lt); const c = x.indexOf('[', lt); if (c > 0 && c < f) f = x.indexOf(']>', c) + 1; i = f <= 0 ? N : f + 1; continue; }
    if (x[lt + 1] === '/') { const f = x.indexOf('>', lt), nome = x.slice(lt + 2, f).trim(); let k = pilha.length - 1; while (k > 0 && pilha[k].n !== nome) k--; if (k > 0) { pilha.length = k; eu = pilha[k - 1]; } i = f < 0 ? N : f + 1; continue; }
    let j = lt + 1, asp = ''; for (; j < N; j++) { const c = x[j]; if (asp) { if (c === asp) asp = ''; } else if (c === '"' || c === "'") asp = c; else if (c === '>') break; }
    const vazio = x[j - 1] === '/', t = x.slice(lt + 1, vazio ? j - 1 : j), m = /^[^\s/]+/.exec(t); i = j + 1; if (!m) continue; const no = { n: m[0], a: {}, f: [] }; if (t.length > m[0].length) for (const q of t.slice(m[0].length).matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) no.a[q[1]] = semEnt(q[2] ?? q[3]);
    eu.f.push(no); if (!vazio) { if (pilha.length > 4000) throw new Error('O arquivo está quebrado.'); pilha.push(no); eu = no; }
  }
  return raiz;
}
/** o primeiro de dentro com esse nome (em qualquer fundura) */
export function achar(no, nome) { for (const x of no.f) if (typeof x !== 'string') { if (x.n === nome) return x; const r = achar(x, nome); if (r) return r; } return null; }
export const filhosDe = (no, nome) => (no ? no.f.filter((x) => typeof x !== 'string' && (!nome || x.n === nome)) : []);
export const filhoDe = (no, nome) => (no ? no.f.find((x) => typeof x !== 'string' && x.n === nome) || null : null);
export const textoDe = (no) => no.f.map((x) => (typeof x === 'string' ? x : textoDe(x))).join('');
