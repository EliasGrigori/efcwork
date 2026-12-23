/* Vértice Docs v0.6.233 — Tabela dinâmica: campo calculado, como o do Excel. A conta usa a SOMA de cada campo em cada célula do resumo
   (também no total), e não linha por linha. din.calc = [{ n: nome, f: conta como a pessoa escreveu, em português }].
   Aceita + - * / ^ %, parênteses, comparações, números com vírgula, os nomes dos campos (com ou sem apóstrofos) e as funções
   SE, E, OU, ABS, ARRED, INT, MÁXIMO, MÍNIMO e SOMA. Sem tela. */
const FNS = { SE: 'IF', E: 'AND', OU: 'OR', ABS: 'ABS', ARRED: 'ROUND', INT: 'INT', 'MÁXIMO': 'MAX', MAXIMO: 'MAX', 'MÍNIMO': 'MIN', MINIMO: 'MIN', SOMA: 'SUM' };
const DE_XL = { IF: 'SE', AND: 'E', OR: 'OU', ABS: 'ABS', ROUND: 'ARRED', INT: 'INT', MAX: 'MÁXIMO', MIN: 'MÍNIMO', SUM: 'SOMA' };
const F = {
  IF: (a) => (a[0]() ? a[1]() : a[2] ? a[2]() : false), AND: (a) => a.every((x) => !!x()), OR: (a) => a.some((x) => !!x()), ABS: (a) => Math.abs(a[0]()), INT: (a) => Math.floor(a[0]()),
  ROUND: (a) => { const n = a[0](), k = 10 ** (a[1] ? a[1]() : 0); return Math.sign(n) * Math.round(Math.abs(n) * k + 1e-9) / k; }, MAX: (a) => Math.max(...a.map((x) => x())), MIN: (a) => Math.min(...a.map((x) => x())), SUM: (a) => a.reduce((s, x) => s + x(), 0),
};
const ARGS = { IF: [2, 3], ABS: [1, 1], INT: [1, 1], ROUND: [1, 2] };
class Falha extends Error {}
const DIV0 = { e: '#DIV/0!' };

/** Lê a conta. campos = nomes que existem; ingles = veio do Excel. → { usa: [nomes], avaliar(soma(nome)), xl, pt } ou { erro } */
export function lerConta(texto, campos, ingles = false, traduz = (n) => n) { /* traduz: o nome que o campo tem do outro lado (no arquivo ou no app) */
  const s = String(texto || '').trim().replace(/^=/, ''), nomes = [...campos].sort((a, b) => b.length - a.length), baixo = new Map(nomes.map((n) => [n.toLowerCase(), n])), usa = new Set();
  if (!s.trim()) return { erro: 'Escreva a conta, por exemplo = Receita - Custo.' };
  if (s.length > 500) return { erro: 'A conta está comprida demais.' };
  let i = 0; const pula = () => { while (/\s/.test(s[i] || '')) i++; }, letra = (c) => !!c && /[\p{L}\p{N}_]/u.test(c), sepArg = ingles ? ',' : ';';
  const erro = (m) => { throw new Falha(m); };
  const nome = (n0) => { usa.add(n0); const n = traduz(n0); return { f: (g) => g(n0), xl: /^[\p{L}_][\p{L}\p{N}_]*$/u.test(n) && !/^[A-Z]{1,3}\d+$/i.test(n) ? n : "'" + n.replace(/'/g, "''") + "'", pt: /^[\p{L}_][\p{L}\p{N}_]*$/u.test(n) ? n : "'" + n.replace(/'/g, "''") + "'" }; };
  const atomo = () => {
    pula(); const ch = s[i]; if (ch === undefined) erro('A conta termina antes da hora: falta um número ou um campo no fim.');
    if (ch === '(') { i++; const x = comparar(); pula(); if (s[i] !== ')') erro('Falta fechar um parêntese.'); i++; return { f: x.f, xl: '(' + x.xl + ')', pt: '(' + x.pt + ')' }; }
    if (ch === '-' || ch === '+') { i++; const x = atomo(); /* como no Excel: -3^2 é 9 */ return ch === '-' ? { f: (g) => -x.f(g), xl: '-' + x.xl, pt: '-' + x.pt } : x; }
    if (ch === "'") { let j = i + 1, t = ''; for (;; j++) { if (s[j] === undefined) erro('Falta fechar o apóstrofo do nome do campo.'); if (s[j] === "'") { if (s[j + 1] === "'") { t += "'"; j++; continue; } break; } t += s[j]; } i = j + 1; const n = baixo.get(t.trim().toLowerCase()); if (!n) erro(`Não existe o campo '${t}'.`); return nome(n); }
    if (/\d/.test(ch) || (ch === (ingles ? '.' : ',') && /\d/.test(s[i + 1] || ''))) { const m = (ingles ? /^\d*\.?\d+(?:[eE][+-]?\d+)?|^\d+\.?/ : /^(?:\d{1,3}(?:\.\d{3})+|\d+)?(?:,\d+)?/).exec(s.slice(i)); const achou = nomes.find((n) => /^\d/.test(n) && s.slice(i, i + n.length).toLowerCase() === n.toLowerCase() && n.length > m[0].length && !letra(s[i + n.length])); if (!achou) { i += m[0].length; const v = Number(ingles ? m[0] : m[0].replace(/\./g, '').replace(',', '.')); return { f: () => v, xl: String(v), pt: String(v).replace('.', ',') }; } i += achou.length; return nome(achou); }
    const n = nomes.find((q) => s.slice(i, i + q.length).toLowerCase() === q.toLowerCase() && (!letra(q[q.length - 1]) || !letra(s[i + q.length])));
    /* função? (nome seguido de parêntese; um campo como "Preço (R$)" vem antes) */
    const mf = /^([\p{L}]+)\s*\(/u.exec(s.slice(i));
    if (mf && !(n && n.length > mf[1].length)) {
      const en = ingles ? (F[mf[1].toUpperCase()] ? mf[1].toUpperCase() : null) : FNS[mf[1].toLocaleUpperCase('pt-BR')]; if (!en) erro(`A função ${mf[1]} não vale no campo calculado. Use SE, ABS, ARRED, INT, MÁXIMO, MÍNIMO ou SOMA.`);
      i += mf[0].length; const a = []; pula(); if (s[i] !== ')') for (;;) { a.push(comparar()); pula(); if (s[i] === sepArg) { i++; continue; } if (s[i] === ')') break; erro(s[i] === undefined ? 'Falta fechar um parêntese.' : `Não entendi "${s.slice(i, i + 12)}".`); } i++;
      const [mn, mx] = ARGS[en] || [1, 30]; if (a.length < mn || a.length > mx) erro(`A função ${DE_XL[en]} precisa de ${mn === mx ? mn : mn + ' a ' + mx} valor${mx > 1 ? 'es' : ''}.`);
      return { f: (g) => F[en](a.map((x) => () => x.f(g))), xl: en + '(' + a.map((x) => x.xl).join(',') + ')', pt: DE_XL[en] + '(' + a.map((x) => x.pt).join(';') + ')' };
    }
    if (n) { i += n.length; return nome(n); }
    if (letra(ch)) erro(`Não existe o campo "${(/^[\p{L}\p{N}_ ]+/u.exec(s.slice(i)) || [''])[0].trim()}".`); return erro(`Não entendi "${s.slice(i, i + 12)}".`);
  };
  const pct = () => { let x = atomo(); for (;;) { pula(); if (s[i] !== '%') return x; i++; const y = x; x = { f: (g) => y.f(g) / 100, xl: y.xl + '%', pt: y.pt + '%' }; } };
  const potencia = () => { let x = pct(); for (;;) { pula(); if (s[i] !== '^') return x; i++; const a = x, b = pct(); x = { f: (g) => a.f(g) ** b.f(g), xl: a.xl + '^' + b.xl, pt: a.pt + '^' + b.pt }; } };
  const bin = (ops, baixoNivel) => () => { let x = baixoNivel(); for (;;) { pula(); const op = ops.find((o) => s.startsWith(o, i)); if (!op) return x; i += op.length; const a = x, b = baixoNivel(); x = { f: OP[op](a, b), xl: a.xl + (op.length > 1 || '<>='.includes(op) ? op : ' ' + op) + b.xl, pt: a.pt + ' ' + op + ' ' + b.pt }; } };
  const OP = { '*': (a, b) => (g) => a.f(g) * b.f(g), '/': (a, b) => (g) => { const d = b.f(g); if (!d) throw DIV0; return a.f(g) / d; }, '+': (a, b) => (g) => a.f(g) + b.f(g), '-': (a, b) => (g) => a.f(g) - b.f(g), '<=': (a, b) => (g) => a.f(g) <= b.f(g), '>=': (a, b) => (g) => a.f(g) >= b.f(g), '<>': (a, b) => (g) => a.f(g) !== b.f(g), '<': (a, b) => (g) => a.f(g) < b.f(g), '>': (a, b) => (g) => a.f(g) > b.f(g), '=': (a, b) => (g) => a.f(g) === b.f(g) };
  const produto = bin(['*', '/'], potencia), soma = bin(['+', '-'], produto), comparar = bin(['<=', '>=', '<>', '<', '>', '='], soma);
  try {
    const x = comparar(); pula(); if (i < s.length) erro(`Não entendi "${s.slice(i, i + 12)}".`);
    return { usa: [...usa], xl: x.xl, pt: x.pt, avaliar: (g) => { try { const v = x.f(g); return typeof v === 'boolean' ? (v ? 1 : 0) : Number.isFinite(v) ? (Number.isInteger(v) ? v : +v.toPrecision(15)) : { e: '#NUM!' }; } catch (e) { if (e === DIV0) return DIV0; throw e; } } };
  } catch (e) { if (e instanceof Falha) return { erro: e.message }; throw e; }
}
/** O nome serve? '' = sim. */
export function erroDoNome(n, campos, atual = '') {
  const t = String(n || '').trim(); if (!t) return 'Dê um nome ao campo.'; if (t.length > 60) return 'O nome está comprido demais.'; if (/['"[\]]/.test(t)) return 'O nome não pode ter aspas, apóstrofo nem colchete.';
  return t.toLowerCase() !== atual.toLowerCase() && campos.some((x) => x.toLowerCase() === t.toLowerCase()) ? `Já existe o campo "${t}".` : '';
}
/** Trocou o título de uma coluna ou o nome de um campo: a conta acompanha. */
export function trocarNome(f, campos, de, para) { const r = lerConta(f, campos); if (r.erro || !r.usa.includes(de)) return f; const s = "'" + para.replace(/'/g, "''") + "'"; return r.pt.split(/('(?:[^']|'')*')/).map((p) => (p === "'" + de.replace(/'/g, "''") + "'" ? s : p.startsWith("'") ? p : p.replace(new RegExp(`(^|[^\\p{L}\\p{N}_])${de.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}\\p{N}_(])`, 'gu'), (_, a) => a + s))).join(''); }
/** As contas de din.calc prontas para usar: Map(nome → { n, f, usa: [campos da lista, já sem os calculados], num, div, valor(soma) , erro }). */
export function prepararContas(calc, campos) {
  const out = new Map(), defs = new Map((calc || []).map((x) => [x.n, x])), nomes = [...campos, ...defs.keys()], lidas = new Map();
  const ler = (n) => { if (!lidas.has(n)) lidas.set(n, lerConta(defs.get(n).f, nomes)); return lidas.get(n); };
  const bases = (n, vindo) => { if (vindo.includes(n)) return null; const r = ler(n); if (r.erro) return null; const s = new Set(); for (const u of r.usa) { if (!defs.has(u)) { s.add(u); continue; } const b = bases(u, [...vindo, n]); if (!b) return null; for (const x of b) s.add(x); } return [...s]; };
  for (const [n, x] of defs) {
    const r = ler(n), usa = bases(n, []);
    if (!usa) { out.set(n, { n, f: x.f, usa: [], erro: r.erro || (r.usa.some((u) => defs.has(u) && ler(u).erro) ? 'Usa um campo calculado com erro.' : 'A conta usa ela mesma.'), valor: () => ({ e: r.erro ? '#NAME?' : '#REF!' }) }); continue; }
    const valor = (soma) => { let falha = null; const v = r.avaliar((u) => { const y = defs.has(u) ? out.get(u).valor(soma) : soma(u); if (y && typeof y === 'object') { falha = falha || y; return 0; } return y || 0; }); return falha || v; };
    out.set(n, { n, f: x.f, pt: r.pt, usa, simples: !/[*/^%]/.test(r.pt.replace(/'(?:[^']|'')*'/g, '')), valor });
  }
  return out;
}
