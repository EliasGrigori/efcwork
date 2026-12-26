/* Vértice Docs · Planilha (v0.6.241): o molde de uma fórmula, para planilha gigante.
   Numa coluna com 30 mil fórmulas (=F2*G2, =F3*G3...) só o número das linhas muda. Trocando cada número por uma marca, as 30 mil viram um
   molde só: a árvore, os nomes de função e as colunas usadas são lidos uma vez, e cada fórmula guarda apenas os seus números de linha.
   O texto é percorrido letra a letra (sem expressão regular). Fórmula com colchetes, #, chaves ou linhas inteiras (5:5) devolve null e
   segue pelo caminho completo, de sempre. */
import { ler, dependencias, mapearRefs } from './formula.js';
import { MAX_COL, MAX_LIN } from './ref.js';
import { seguraAoInserir } from './deslocarValores.js';

const MARCA = '\u0001', BASE = 900001, MAXREFS = 400;
const letra = (x) => (x >= 65 && x <= 90) || (x >= 97 && x <= 122), num = (x) => x >= 48 && x <= 57;
const dePalavra = (x) => letra(x) || num(x) || x === 95 || x === 46 || x === 36 || x > 127; /* _ . $ e acentos */

/** Percorre a fórmula (texto guardado) e chama ref(ini, fim, linha, abaIni, abaFim) para cada referência: os dígitos da linha estão em
    [ini, fim) e o nome da aba (com as aspas), se houver, em [abaIni, abaFim). false = tem algo que só o caminho completo entende. */
function percorrer(f, ref) {
  const n = f.length; let i = 0, a0 = -1, a1 = -1, faixa = false;
  while (i < n) {
    const x = f.charCodeAt(i);
    if (x === 34) { /* "texto" */ i++; for (;;) { if (i >= n) return false; if (f.charCodeAt(i) === 34) { if (f.charCodeAt(i + 1) !== 34) break; i++; } i++; } i++; a0 = -1; continue; }
    if (x === 39) { /* 'aba'! */ const q = i; i++; for (;;) { if (i >= n) return false; if (f.charCodeAt(i) === 39) { if (f.charCodeAt(i + 1) !== 39) break; i++; } i++; } i++; if (f.charCodeAt(i) !== 33) return false; a0 = q; a1 = i; i++; continue; }
    if (x === 91 || x === 93 || x === 35 || x === 123 || x === 125 || x === 59) return false; /* [ ] # { } e ; (que só existe em matriz, ou em fórmula que o app não lê) */
    if (num(x)) { /* número, com ponto e expoente */
      if (faixa) return false; let j = i + 1; while (j < n && (num(f.charCodeAt(j)) || f.charCodeAt(j) === 46)) j++;
      const e = f.charCodeAt(j); if (e === 69 || e === 101) { let k = j + 1; const s = f.charCodeAt(k); if (s === 43 || s === 45) k++; if (num(f.charCodeAt(k))) { j = k; while (j < n && num(f.charCodeAt(j))) j++; } }
      if (f.charCodeAt(j) === 58 || letra(f.charCodeAt(j)) || f.charCodeAt(j) === 33) return false; i = j; a0 = -1; continue;
    }
    if (dePalavra(x)) {
      let j = i + 1; while (j < n && dePalavra(f.charCodeAt(j))) j++;
      const d = f.charCodeAt(j); if (d === 33) { a0 = i; a1 = j; i = j + 1; faixa = false; continue; }
      if (d !== 40) { /* é uma referência? $ letras $ dígitos */
        let k = i, col = 0, q = 0; if (f.charCodeAt(k) === 36) k++; for (let y; k < j && letra((y = f.charCodeAt(k))); k++, q++) col = col * 26 + ((y & 31));
        if (!q && k > i) return false; /* $5 */
        if (q && q < 4) { if (f.charCodeAt(k) === 36) k++; const di = k; let l = 0; for (let y; k < j && num((y = f.charCodeAt(k))); k++) l = l * 10 + y - 48;
          if (k === j && k > di) { if (col > MAX_COL || l < 1 || l > MAX_LIN || k - di > 7) return false; ref(di, k, l - 1, a0, a1); } }
      }
      i = j; if (f.charCodeAt(i) === 58) { faixa = true; i++; } else { faixa = false; a0 = -1; } continue; /* o nome da aba vale para os dois lados de A1:B2 */
    }
    if (x !== 32) { faixa = false; a0 = -1; } i++;
  }
  return true;
}

const MOLDES = new Map(); let LIN = [];
/** O molde e os números de linha (0 = linha 1) da fórmula: { m, li } ou null (usar o caminho completo). */
export function moldeDe(f) {
  let t = '', p = 0; LIN = []; const li = LIN;
  if (!percorrer(f, (a, b, l) => { t += f.slice(p, a) + MARCA; p = b; li.push(l); })) return null;
  if (li.length > MAXREFS) return null; t += p ? f.slice(p) : f; let m = MOLDES.get(t);
  if (m === undefined) { if (MOLDES.size > 4000) MOLDES.clear(); m = criar(t, li.length); MOLDES.set(t, m); }
  return m && { m, li };
}
function criar(t, n) {
  let q = 0; const f = t.replace(/\u0001/g, () => String(BASE + q++)); let arv; try { arv = ler(f, 'en'); } catch { return null; }
  const d = dependencias(arv); if (d.nomes.length || d.desconhecidas.length || d.faixas.some((r) => r.ate != null || (r.aba && r.aba[0] === '['))) return null;
  const idx = (l) => (l >= BASE - 1 && l < BASE - 1 + n ? l - BASE + 1 : -1); let vistas = 0;
  const fx = d.faixas.map((r) => { const a = idx(r.l1), b = idx(r.l2); vistas += a >= 0 ? 1 : 0; if (b !== a && b >= 0) vistas++; return { aba: r.aba, c1: r.c1, c2: r.c2, a, b, l1: r.l1, l2: r.l2, spill: r.spill }; });
  if (vistas !== n) return null; /* alguma referência virou outra coisa: não arrisca */
  return { arv, fx, vol: d.volatil || /\b(INDIRECT|OFFSET)\(/.test(t), sub: /\b(SUBTOTAL|AGGREGATE)\(/.test(t), n, seg: {}, fixos: null, abs: [...t.matchAll(/(.?)\u0001/g)].map((x) => x[1] === '$') };
}
/** A árvore da fórmula, a partir do molde (igual à de ler o texto, menos as posições i e f, que são do molde). */
export function arvoreDoMolde({ m, li }) {
  const de = (l) => (l >= BASE - 1 && l < BASE - 1 + m.n ? li[l - BASE + 1] : l);
  return mapearRefs(m.arv, (r) => (r.t === 'ref' ? { ...r, l: de(r.l) } : { ...r, l1: de(r.l1), l2: de(r.l2) }));
}

/** A fórmula copiada dl linhas para baixo (só as partes sem $ andam), direto no texto; null = usar a árvore */
export function descerNoTexto(f, dl) {
  let t = '', p = 0, fora = false; const ok = percorrer(f, (a, b, l) => { if (f.charCodeAt(a - 1) === 36) return; const y = l + dl; if (y < 0 || y >= MAX_LIN) { fora = true; return; } t += f.slice(p, a) + (y + 1); p = b; });
  return !ok || fora ? null : p ? t + f.slice(p) : f;
}
const semAspas = (f, a, b) => (f.charCodeAt(a) === 39 ? f.slice(a + 1, b - 1).replace(/''/g, "'") : f.slice(a, b)).toLowerCase();
/** A fórmula depois de inserir (n > 0) ou excluir (n < 0) linhas a partir de i na aba alvo (nome em minúsculas), direto no texto.
    mesma = a fórmula está na própria aba alvo. null = usar a árvore (linha apagada, fim da planilha, partes especiais). */
export function andarNoTexto(f, i, n, alvo, mesma) {
  const k = -n; let t = '', p = 0, fora = false, u0 = -2, uv = false;
  const ok = percorrer(f, (a, b, l, a0, a1) => {
    if (a0 < 0) { if (!mesma) return; } else { if (a0 !== u0) { u0 = a0; uv = semAspas(f, a0, a1) === alvo; } if (!uv) return; }
    if (l < i) return; if (n < 0 && l < i + k) { fora = true; return; } const y = l + n; if (y >= MAX_LIN) { fora = true; return; }
    t += f.slice(p, a) + (y + 1); p = b;
  });
  return !ok || fora ? null : p ? t + f.slice(p) : f;
}

/** v0.6.254: troca o número de cada linha citada na aba alvo por nova(linha), direto no texto; nova devolve -1 = só pela árvore (null) */
export function trocarLinhasNoTexto(f, alvo, mesma, nova) {
  let t = '', p = 0, fora = false, u0 = -2, uv = false;
  const ok = percorrer(f, (a, b, l, a0, a1) => { if (a0 < 0) { if (!mesma) return; } else { if (a0 !== u0) { u0 = a0; uv = semAspas(f, a0, a1) === alvo; } if (!uv) return; } const y = nova(l); if (y === l) return; if (y < 0) { fora = true; return; } t += f.slice(p, a) + (y + 1); p = b; });
  return !ok || fora ? null : p ? t + f.slice(p) : f;
}

/** O registro de uma fórmula no motor. A árvore só é montada quando alguém calcula ou olha a fórmula (abrir 90 mil fórmulas do Excel já
    calculadas não precisa de nenhuma). */
export class Conta {
  constructor(abaId, l, c, k, fk, f, lg) { this.abaId = abaId; this.l = l; this.c = c; this.k = k; this.fk = fk; this.f = f; this.lg = lg; this.erro = null; this.deps = []; this.nomes = []; this.desc = []; this.vol = false; this.sub = false; this.mo = null; this.a = null; }
  get arv() { if (!this.a && this.mo) this.a = arvoreDoMolde(this.mo); return this.a; }
  /** dá o mesmo valor depois de inserir linhas (ou excluir as que ela não usa)? A resposta é do molde: serve para a coluna toda. */
  segura(eixo) { if (!this.mo) return !!this.a && seguraAoInserir(this.a, eixo); const s = this.mo.m.seg; if (s[eixo] === undefined) s[eixo] = seguraAoInserir(this.mo.m.arv, eixo); return s[eixo]; }
}
/** v0.6.251: alguma referência da fórmula à aba alvo (minúsculas) passa em testa(l1, l2, c1, c2)? null = só pela árvore. mesma = a fórmula está na aba alvo */
export function algumaRef(f, alvo, mesma, testa) {
  const q = moldeDe(f); if (!q) return null; const { m, li } = q;
  return m.fx.some((r) => { if (r.spill || (r.aba == null ? !mesma : String(r.aba).toLowerCase() !== alvo)) return !!r.spill; const a = r.a < 0 ? r.l1 : li[r.a], b = r.b < 0 ? r.l2 : li[r.b]; return testa(Math.min(a, b), Math.max(a, b), Math.min(r.c1, r.c2), Math.max(r.c1, r.c2)); });
}
const SEM = [];
/** Preenche a conta pelo molde; false = ler o texto. idDe(nome) dá o id da aba (null se não existe). */
export function porMolde(conta, idDe) {
  const q = moldeDe(conta.f); if (!q) return false; const { m, li } = q; conta.mo = q; conta.nomes = SEM; conta.desc = SEM; conta.vol = m.vol; conta.sub = m.sub;
  for (const r of m.fx) { const id = r.aba == null ? conta.abaId : idDe(r.aba); if (!id) continue; const a = r.a < 0 ? r.l1 : li[r.a], b = r.b < 0 ? r.l2 : li[r.b]; conta.deps.push({ abaId: id, l1: Math.min(a, b), c1: Math.min(r.c1, r.c2), l2: Math.max(a, b), c2: Math.max(r.c1, r.c2), spill: r.spill }); } /* v0.6.257 (D-129) */
  return true;
}
