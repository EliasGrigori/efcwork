/* Vértice Docs · Planilha (v0.6.175, 0.8.3a): inserir linhas ou colunas sem recalcular a planilha inteira.
   Inserir linha ou coluna vazia não muda o valor de SOMA, SOMASE, MÉDIA, MÍNIMO, MÁXIMO, CONT.NÚM, SE, contas e textos:
   as referências andam junto e a célula nova está vazia. Então o motor leva o valor que cada fórmula já tinha para o lugar novo
   e recalcula só as que podem mudar (LIN, LINS, ÍNDICE, CORRESP, DESLOC, INDIRETO, CONT.SE, CONTAR.VAZIO, matriz que derrama,
   PROCV com aproximação ou numa coluna inserida, nomes, funções voláteis...) e quem depende delas.
   v0.6.241: excluir também (recalcula quem usava o que saiu) e o desfazer dos dois. */
import { porFotos } from './fotoInternet.js';
import { chave } from './ref.js'; import { E } from './valores.js';
import { indiceDe } from './indice.js';
import { vigiar } from '../nucleo/diario.js';

/* funções que dão o mesmo resultado com uma linha ou coluna vazia a mais no meio das faixas */
const SEGURAS = new Set([
  'SUM', 'SUMIF', 'SUMIFS', 'AVERAGE', 'AVERAGEIF', 'AVERAGEIFS', 'MIN', 'MAX', 'MINIFS', 'MAXIFS', 'COUNT', 'COUNTA',
  'IF', 'IFS', 'IFERROR', 'IFNA', 'AND', 'OR', 'NOT', 'XOR', 'TRUE', 'FALSE', 'SWITCH', 'CHOOSE',
  'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'INT', 'TRUNC', 'ABS', 'MOD', 'SQRT', 'POWER', 'EXP', 'LN', 'LOG', 'LOG10', 'SIGN', 'PI', 'CEILING', 'FLOOR', 'MROUND', 'QUOTIENT',
  'CONCAT', 'CONCATENATE', 'LEFT', 'RIGHT', 'MID', 'LEN', 'UPPER', 'LOWER', 'PROPER', 'TRIM', 'TEXT', 'VALUE', 'SUBSTITUTE', 'REPLACE', 'REPT', 'FIND', 'SEARCH', 'EXACT', 'FIXED', 'DOLLAR',
  'ISBLANK', 'ISNUMBER', 'ISTEXT', 'ISERROR', 'ISERR', 'ISNA', 'ISLOGICAL', 'ISEVEN', 'ISODD', 'N', 'T',
  'DATE', 'YEAR', 'MONTH', 'DAY', 'HOUR', 'MINUTE', 'SECOND', 'TIME', 'WEEKDAY', 'EDATE', 'EOMONTH', 'DATEDIF', 'DAYS', 'NETWORKDAYS', 'WORKDAY', 'DATEVALUE', 'TIMEVALUE',
]);
const falso = (n) => n && ((n.t === 'bool' && n.v === false) || (n.t === 'num' && Number(n.v) === 0));

/** a fórmula dá o mesmo valor depois de inserir linhas (eixo 'l') ou colunas ('c') vazias? */
export function seguraAoInserir(arv, eixo) {
  let ok = true;
  (function vai(n) {
    if (!ok || !n) return;
    switch (n.t) {
      case 'num': case 'str': case 'bool': case 'err': case 'area': case 'vazio': return;
      case 'ref': if (n.spill) ok = false; return;
      case 'paren': case 'un': case 'pct': vai(n.a); return;
      case 'bin': vai(n.a); vai(n.b); return;
      case 'arr': for (const l of n.lin) l.forEach(vai); return;
      case 'fn': {
        const nome = n.n;
        /* PROCV exato com linha inserida (PROCH com coluna) acha o mesmo valor; com aproximação ou no outro eixo, não */
        const procura = (nome === 'VLOOKUP' && eixo === 'l') || (nome === 'HLOOKUP' && eixo === 'c');
        const xproc = nome === 'XLOOKUP' && n.args.length <= 4;
        if (n.desc || !(SEGURAS.has(nome) || (procura && falso(n.args[3])) || xproc)) { ok = false; return; }
        n.args.forEach(vai); return;
      }
      default: ok = false; /* nome definido, chamada de LAMBDA, área derramada (A1#)... */
    }
  })(arv);
  return ok;
}

/** posição antiga (antes de inserir n em i no eixo, ou de excluir -n) de uma posição nova; null se é a linha (ou coluna) inserida */
export function posAntiga(l, c, eixo, i, n) {
  const x = eixo === 'l' ? l : c;
  if (n > 0 && x >= i && x < i + n) return null;
  const y = n > 0 ? (x >= i + n ? x - n : x) : x >= i ? x - n : x;
  return eixo === 'l' ? [y, c] : [l, y];
}
/** posição nova de uma antiga; null se foi excluída */
const posNova = (l, c, eixo, i, n) => { const x = eixo === 'l' ? l : c; if (n < 0 && x >= i && x < i - n) return null; const y = x >= i ? x + n : x; return eixo === 'l' ? [y, c] : [l, y]; };
/** a faixa pega alguma das linhas (ou colunas) de a até b? */
const pega = (d, abaId, eixo, a, b) => { if (d.abaId !== abaId) return false; const p = eixo === 'l' ? Math.min(d.l1, d.l2) : Math.min(d.c1, d.c2), q = eixo === 'l' ? Math.max(d.l1, d.l2) : Math.max(d.c1, d.c2); return p <= b && q >= a; };

/** v0.6.241: as fórmulas do conteúdo novo, tiradas das que o motor já tinha (sem varrer 360 mil células): [l, c, texto, legado].
    d.cheio = as linhas que entram têm conteúdo (é o desfazer de uma exclusão): as fórmulas delas saem do índice da aba. */
export function* formasAndadas(form, id, novo, { abaId, eixo, i, n, cheio }) {
  const cel = novo.abas[id].cel, anda = id === abaId;
  for (const fm of form.values()) { const p = anda ? posNova(fm.l, fm.c, eixo, i, n) : [fm.l, fm.c], x = p && cel[chave(p[0], p[1])]; if (x && x.f != null) yield [p[0], p[1], x.f, !!x.lg]; }
  if (anda && cheio) { const ind = indiceDe(cel), m = eixo === 'l' ? ind.porLin : ind.porCol; for (let q = i; q < i + n; q++) for (const o of m.get(q) || []) { const l = eixo === 'l' ? q : o, c = eixo === 'l' ? o : q, x = cel[chave(l, c)]; if (x && x.f != null) yield [l, c, x.f, !!x.lg]; } }
}

/** O motor acabou de registrar as fórmulas do conteúdo novo (com as linhas ou colunas inseridas ou excluídas). Leva os valores antigos
    (vals de antes, por aba) para o lugar novo e recalcula só o que pode ter mudado. K(l, c) é a chave do motor; formas = as fórmulas de antes. */
export function* semearDeslocado(m, antigos, { abaId, eixo, i, n, cheio }, K, formas, derramam = {}) {
  m.limparCacheMat(); m.circ.clear(); m.spillPendente = [];
  const calcular = new Set(); let q = 0;
  for (const id of m.c.ordem) {
    const vals = m.vals[id], velhos = antigos[id], antes = formas[id], anda = id === abaId;
    if (vals.size) vals.clear();
    for (const [k, fm] of m.form[id]) {
      if (++q % 3000 === 0) yield;
      let ok = !!velhos && !fm.vol && !fm.erro && !fm.desc.length && !m.usaSpill.has(fm.fk) && fm.segura(eixo);
      if (ok) {
        const p = anda ? posAntiga(fm.l, fm.c, eixo, i, n) : [fm.l, fm.c], kv = p && K(p[0], p[1]);
        /* excluir: quem usava alguma das linhas que saíram muda; desfazer uma exclusão: quem usa as que voltaram */
        if (p && n < 0) { const v = antes.get(kv); if (!v || v.deps.some((d) => pega(d, abaId, eixo, i, i - n - 1))) ok = false; } else if (cheio && fm.deps.some((d) => pega(d, abaId, eixo, i, i + n - 1))) ok = false;
        if (ok && p && ((derramam[id] && derramam[id].has(kv)) || velhos.get(kv) === E.DESPEJAR)) ok = false; /* v0.6.249 (D-119): a conta que derrama (=B2:B4*2) derrama de novo; antes só a 1ª célula ficava */
        if (ok && p && velhos.has(kv)) { vals.set(k, velhos.get(kv)); const v = antes.get(kv); if (v && v.fotos) porFotos(m, fm, v.fotos); } else ok = false;
      }
      if (!ok) calcular.add(fm.fk);
    }
  }
  const todos = calcular.size ? m.espalhar(calcular) : new Set();
  const lista = [];
  for (const fk of todos) {
    const j = fk.lastIndexOf('|'), id = fk.slice(0, j), k = +fk.slice(j + 1);
    const fm = m.form[id] && m.form[id].get(k);
    if (fm) { m.vals[id].delete(k); lista.push(fm); }
  }
  for (const fm of lista) { m.valorFormula(fm); yield; }
  m.resolverSpill();
  return lista.length;
}

/** v0.6.241: a última andada (células de antes e de depois), para o desfazer e o refazer logo em seguida andarem de volta, sem recalcular
    tudo. Se alguma das duas foi mexida depois, não vale mais. */
export const andadaDe = (velho, novo, d) => { const a = velho.abas[d.abaId].cel, b = novo.abas[d.abaId].cel; return { a, ra: vigiar(a).rev, b, rb: vigiar(b).rev, d }; };
export function voltaDaAndada(q, velho, novo) {
  const id = q && q.d.abaId; if (!q || !velho.abas[id] || !novo.abas[id]) return null;
  const x = velho.abas[id].cel, y = novo.abas[id].cel, vai = x === q.a && y === q.b;
  if ((!vai && !(x === q.b && y === q.a)) || vigiar(q.a).rev !== q.ra || vigiar(q.b).rev !== q.rb) return null;
  const n = vai ? q.d.n : -q.d.n; return { ...q.d, n, cheio: n > 0 };
}
