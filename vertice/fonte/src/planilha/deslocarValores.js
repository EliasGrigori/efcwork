/* Vértice Docs · Planilha (v0.6.175, 0.8.3a): inserir linhas ou colunas sem recalcular a planilha inteira.
   Inserir linha ou coluna vazia não muda o valor de SOMA, SOMASE, MÉDIA, MÍNIMO, MÁXIMO, CONT.NÚM, SE, contas e textos:
   as referências andam junto e a célula nova está vazia. Então o motor leva o valor que cada fórmula já tinha para o lugar novo
   e recalcula só as que podem mudar (LIN, LINS, ÍNDICE, CORRESP, DESLOC, INDIRETO, CONT.SE, CONTAR.VAZIO, matriz que derrama,
   PROCV com aproximação ou numa coluna inserida, nomes, funções voláteis...) e quem depende delas. Excluir continua recalculando tudo
   (o valor apagado sai das contas). */
import { ajustarEstrutura } from './formula.js';
import { chave } from './ref.js';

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

/** posição antiga (antes de inserir n em i no eixo) de uma posição nova; null se é a linha (ou coluna) inserida */
export function posAntiga(l, c, eixo, i, n) {
  const x = eixo === 'l' ? l : c;
  if (x >= i && x < i + n) return null;
  const y = x >= i + n ? x - n : x;
  return eixo === 'l' ? [y, c] : [l, y];
}

/** O motor acabou de registrar as fórmulas do conteúdo novo (com as linhas ou colunas inseridas). Leva os valores antigos
    (vals de antes, por aba) para o lugar novo e recalcula só o que pode ter mudado. K(l, c) é a chave do motor. */
export function semearDeslocado(m, antigos, { abaId, eixo, i, n }, K) {
  m.limparCacheMat(); m.circ.clear(); m.spillPendente = [];
  const calcular = new Set();
  for (const id of m.c.ordem) {
    const vals = m.vals[id], velhos = antigos[id];
    vals.clear();
    for (const [k, fm] of m.form[id]) {
      let ok = !!velhos && !fm.vol && !fm.erro && !fm.desc.length && !!fm.arv && !m.usaSpill.has(fm.fk) && seguraAoInserir(fm.arv, eixo);
      if (ok) {
        const p = id === abaId ? posAntiga(fm.l, fm.c, eixo, i, n) : [fm.l, fm.c];
        const kv = p && K(p[0], p[1]);
        if (p && velhos.has(kv)) vals.set(k, velhos.get(kv)); else ok = false;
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
  for (const fm of lista) m.valorFormula(fm);
  m.resolverSpill();
  return lista.length;
}

/** Antes de o motor registrar o conteúdo novo: a árvore de cada fórmula que andou é a antiga com as referências andando
    (ajustarEstrutura), sem ler o texto de novo (ler 90 mil fórmulas levava uns 550 ms). Devolve Map texto novo → árvore, que o motor
    usa ao registrar e joga fora logo depois (não fica memória a mais). */
export function prepararArvores(m, velho, novo, { abaId, eixo, i, n }) {
  const alvo = velho.abas[abaId] && velho.abas[abaId].nome, prontas = new Map();
  if (!alvo) return prontas;
  for (const id of velho.ordem) {
    const nomeDa = velho.abas[id].nome, celV = velho.abas[id].cel, celN = novo.abas[id] && novo.abas[id].cel;
    if (!celN || !m.form[id]) continue;
    for (const fm of m.form[id].values()) {
      if (!fm.arv) continue;
      const v = celV[chave(fm.l, fm.c)];
      if (!v || v.f !== fm.f) continue;
      const nl = id === abaId && eixo === 'l' && fm.l >= i ? fm.l + n : fm.l, nc = id === abaId && eixo === 'c' && fm.c >= i ? fm.c + n : fm.c;
      const x = celN[chave(nl, nc)];
      if (!x || x.f == null || x.f === fm.f) continue;
      try { prontas.set(x.f, ajustarEstrutura(fm.arv, { abaAlvo: alvo, abaDaFormula: nomeDa, eixo, i, n })); } catch { /* lê do texto */ }
    }
  }
  return prontas;
}
