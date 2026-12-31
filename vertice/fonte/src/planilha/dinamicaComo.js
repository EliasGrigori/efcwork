/* Vértice Docs · Planilha (v0.6.303): tabela dinâmica: "Mostrar valores como" completo e as contas que faltavam (fecha o L-140).
   v.p = o jeito; v.pb = { n, g } o campo base (tem de estar em Linhas ou Colunas); v.pi = o item base (a chave dele, '<' anterior ou '>' próximo).
   Só contas, sem tela. */
import { SEP } from './dinamicaTipos.js';

/** [id, nome do Excel, o que vai no nome da coluna, precisa de: '' | 'campo' | 'item', porcentagem?] */
export const COMO = [
  ['tot', '% do total geral', ' (% do total)', '', 1], ['lin', '% do total da linha', ' (% da linha)', '', 1], ['col', '% do total da coluna', ' (% da coluna)', '', 1],
  ['de', '% de', ' (% de)', 'item', 1], ['pail', '% do total da linha pai', ' (% da linha pai)', '', 1], ['paic', '% do total da coluna pai', ' (% da coluna pai)', '', 1], ['pai', '% do total pai', ' (% do pai)', 'campo', 1],
  ['dif', 'Diferença de', ' (diferença)', 'item'], ['pdif', '% diferença de', ' (% diferença)', 'item', 1], ['acum', 'Soma acumulada em', ' (acumulado)', 'campo'], ['pacum', '% soma acumulada em', ' (% acumulado)', 'campo', 1],
  ['ordc', 'Classificar do menor para o maior', ' (posição)', 'campo'], ['ordd', 'Classificar do maior para o menor', ' (posição)', 'campo'], ['ind', 'Índice', ' (índice)', ''],
];
const DE = new Map(COMO.map((x) => [x[0], x]));
export const comoDe = (p) => DE.get(p);
export const ehPct = (p) => !!(DE.get(p) || [])[4];
export const formatoDoComo = (p) => (ehPct(p) ? '0.00%' : p === 'ordc' || p === 'ordd' ? '0' : p === 'ind' ? '#,##0.00' : null);

/* DesvPad (o da amostra) fica de fora: um teste antigo pede que ele continue guardado (docs/propostas/V303-T1.patch) */
/** as contas a mais do Excel: [id, nome, começo do nome da coluna, no arquivo] */
export const FUNCOES_MAIS = [['contanum', 'Contar Números', 'Contar Números de ', 'countNums'], ['produto', 'Produto', 'Produto de ', 'product'], ['desvp', 'DesvPadp (população)', 'DesvPadp de ', 'stdDevp'], ['var', 'Var (amostra)', 'Var de ', 'var'], ['varp', 'Varp (população)', 'Varp de ', 'varp']];
export const semItemCalc = (fn) => ['media', 'desv', 'desvp', 'var', 'varp'].includes(fn); /* regra do Excel */
/** o resultado das contas a mais; a = { cn, m, m2, pr } */
export function resultadoMais(a, fn) {
  if (fn === 'contanum') return a.cn; if (fn === 'produto') return a.cn ? a.pr : undefined;
  const pop = fn === 'desvp' || fn === 'varp'; if (!a.cn) return undefined; if (!pop && a.cn < 2) return { e: '#DIV/0!' };
  const v = Math.max(0, a.m2) / (pop ? a.cn : a.cn - 1); return fn === 'desv' || fn === 'desvp' ? Math.sqrt(v) : v;
}

const partes = (p) => p.split(SEP).slice(1), junta = (l) => l.map((k) => SEP + k).join('');
/** conta(a, b) para o valor j. x: { cru(a, b), lin, col (campos), filhos(naLinha, pai) → caminhos dos irmãos na ordem da tela, limpo, mesmo(f, g) } */
export function contaComo(v, x) {
  const { p } = v, n = (r) => (typeof r === 'number' ? r : null), DIV = { e: '#DIV/0!' }, por = (a, b) => (b === 0 ? DIV : x.limpo(a / b));
  const fixo = (de) => (a, b) => { const r = x.cru(a, b); if (typeof r !== 'number') return r; const t = de(a, b); return typeof t !== 'number' ? t : por(r, t); };
  const cima = (c) => junta(partes(c).slice(0, -1));
  if (p === 'tot') return fixo(() => x.cru('', '')); if (p === 'lin') return fixo((a) => x.cru(a, '')); if (p === 'col') return fixo((a, b) => x.cru('', b));
  if (p === 'pail') return fixo((a, b) => x.cru(cima(a), b)); if (p === 'paic') return fixo((a, b) => x.cru(a, cima(b)));
  if (p === 'ind') return (a, b) => { const r = x.cru(a, b); if (typeof r !== 'number') return r; const g = n(x.cru('', '')), l = n(x.cru(a, '')), c = n(x.cru('', b)); return g == null || l == null || c == null ? undefined : por(r * g, l * c); };
  /* os que usam um campo base */
  const acha = (l) => l.findIndex((f) => v.pb && x.mesmo(f, v.pb)); let d = acha(x.lin); const naLinha = d >= 0; if (!naLinha) d = acha(x.col); if (d < 0) return () => ({ e: '#N/A' });
  const eixo = (a, b) => (naLinha ? a : b), com = (a, b, c) => (naLinha ? x.cru(c, b) : x.cru(a, c)), guarda = new Map();
  const irmaos = (l) => x.filhos(naLinha, junta(l.slice(0, d))).map((c) => partes(c)[d]), troca = (l, k) => junta([...l.slice(0, d), k, ...l.slice(d + 1)]);
  if (p === 'pai') return (a, b) => { const l = partes(eixo(a, b)); if (l.length <= d) return undefined; const r = x.cru(a, b); if (typeof r !== 'number') return r; const t = com(a, b, junta(l.slice(0, d + 1))); return typeof t !== 'number' ? t : por(r, t); };
  if (p === 'acum' || p === 'pacum') return (a, b) => {
    const l = partes(eixo(a, b)); if (l.length <= d) return undefined; const kg = junta(l.slice(0, d)) + '|' + l.slice(d + 1).join(SEP) + '|' + (naLinha ? b : a); let m = guarda.get(kg);
    if (!m) { m = new Map(); let s = 0, er = null; for (const k of irmaos(l)) { const r = com(a, b, troca(l, k)); if (r && typeof r === 'object') er = er || r; s += n(r) || 0; m.set(k, er || x.limpo(s)); } m.set('total', er || x.limpo(s)); guarda.set(kg, m); }
    const r = m.get(l[d]); return p === 'acum' || typeof r !== 'number' ? r : por(r, m.get('total'));
  };
  if (p === 'ordc' || p === 'ordd') return (a, b) => {
    const l = partes(eixo(a, b)); if (l.length <= d) return undefined; const r = x.cru(a, b); if (typeof r !== 'number') return r; const kg = junta(l.slice(0, d)) + '|' + l.slice(d + 1).join(SEP) + '|' + (naLinha ? b : a); let m = guarda.get(kg);
    if (!m) { m = new Map([...new Set(irmaos(l).map((k) => com(a, b, troca(l, k))).filter((q) => typeof q === 'number'))].sort((q, w) => (p === 'ordc' ? q - w : w - q)).map((q, i) => [q, i + 1])); guarda.set(kg, m); }
    return m.get(r);
  };
  /* % de, diferença de, % diferença de */
  return (a, b) => {
    const l = partes(eixo(a, b)); if (l.length <= d) return undefined; const r = x.cru(a, b); if (r && typeof r === 'object') return r; let k = v.pi;
    if (k === '<' || k === '>') { const ir = irmaos(l), i = ir.indexOf(l[d]); k = ir[i + (k === '<' ? -1 : 1)]; if (k === undefined) return p === 'de' && r !== undefined ? 1 : undefined; }
    else if (k === l[d]) return p === 'de' && r !== undefined ? 1 : undefined; else if (!irmaos(l).includes(k)) return { e: '#N/A' };
    const q = com(a, b, troca(l, k)); if (q && typeof q === 'object') return q;
    if (p === 'dif') return r === undefined && q === undefined ? undefined : x.limpo((r || 0) - (q || 0));
    if (r === undefined) return { e: '#NULL!' }; if (q === undefined) return undefined; /* conferido com um arquivo que o Excel calculou: sem o número, #NULO!; sem o da base, fica vazio */
    return q === 0 ? DIV : x.limpo((p === 'de' ? r : r - q) / q);
  };
}
