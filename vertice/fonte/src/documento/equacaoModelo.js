/* Vértice Docs · Documento (v0.6.165, 0.8.0a): a equação do Word (OMML, m:oMath e m:oMathPara) como árvore que dá para editar.
   Lê o XML do Word sem montar DOM (xmlBruto.filhos), guarda o que não conhece do jeito que veio e grava de volta.
   Árvore: eq = { para, paraAbre, paraPr, maths: [{ abre, row }] }; row = lista de itens:
     { k: 'c', c, r }   um caractere (r = m:rPr e w:rPr do trecho, iguais para os caracteres do mesmo trecho)
     { k: 's', tag, abre, pr, a: [slot], filas }   uma estrutura (fração, índice, radical...); a = os lugares dela, em ordem
     { k: 'x', raw }    outra coisa (marca, alteração controlada), guardada inteira
   slot = { tag, abre, pr, row }. A matriz (m:m) guarda os lugares em fila única e filas = quantos por linha.
   Endereço de uma linha: [n.º da m:oMath, item, lugar, item, lugar, ...]; cursor = { p: endereço, i }. Sem DOM nem ProseMirror. */
import { filhos, desescapar, escapar } from './docx/xmlBruto.js';

export const NS_M = 'http://schemas.openxmlformats.org/officeDocument/2006/math';
/* os lugares (argumentos) das estruturas do Word */
const LUGAR = new Set(['m:e', 'm:num', 'm:den', 'm:sub', 'm:sup', 'm:deg', 'm:lim', 'm:fName']);
export const ESTRUTURAS = new Set(['m:acc', 'm:bar', 'm:box', 'm:borderBox', 'm:d', 'm:eqArr', 'm:f', 'm:func', 'm:groupChr', 'm:limLow', 'm:limUpp', 'm:m', 'm:nary', 'm:phant', 'm:rad', 'm:sPre', 'm:sSub', 'm:sSubSup', 'm:sSup']);
/** a letra do Word para matemática, que vai em cada trecho novo */
export const R_PADRAO = '<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr>';

export const ehEquacaoXml = (b) => /^\s*<m:oMath(?:Para)?[\s>]/.test(b || '');
const ATR = (x, a) => { const m = new RegExp(`\\s${a}="([^"]*)"`).exec(x || ''); return m ? desescapar(m[1]) : null; };

/* ---------- ler ---------- */
function lerTrechoMat(xml, f) {
  let r = '', t = '', estranho = false;
  for (const g of filhos(xml, f.dentroIni, f.dentroFim)) {
    if (g.nome === 'm:rPr' || g.nome === 'w:rPr') { if (t) estranho = true; r += xml.slice(g.ini, g.fim); } else if (g.nome === 'm:t') t += desescapar(xml.slice(g.dentroIni, g.dentroFim)); else estranho = true;
  }
  if (estranho) return [{ k: 'x', raw: xml.slice(f.ini, f.fim) }];
  return [...t].map((c) => ({ k: 'c', c, r }));
}
function lerLinha(xml, ini, fim) {
  const row = [];
  for (const f of filhos(xml, ini, fim)) {
    if (f.nome === 'm:r') row.push(...lerTrechoMat(xml, f));
    else if (ESTRUTURAS.has(f.nome)) row.push(lerEstrutura(xml, f));
    else row.push({ k: 'x', raw: xml.slice(f.ini, f.fim) });
  }
  return row;
}
function lerLugar(xml, f) {
  let pr = '', ini = f.dentroIni;
  const fs = filhos(xml, f.dentroIni, f.dentroFim);
  if (fs[0] && (fs[0].nome === 'm:argPr' || fs[0].nome === 'm:ctrlPr')) { pr = xml.slice(fs[0].ini, fs[0].fim); ini = fs[0].fim; }
  return { tag: f.nome, abre: f.vazio ? `<${f.nome}>` : f.abre, pr, row: f.vazio ? [] : lerLinha(xml, ini, f.dentroFim) };
}
function lerEstrutura(xml, f) {
  const s = { k: 's', tag: f.nome, abre: f.vazio ? `<${f.nome}>` : f.abre, pr: '', a: [], resto: '' };
  for (const g of filhos(xml, f.dentroIni, f.dentroFim)) {
    if (g.nome === f.nome + 'Pr') s.pr = xml.slice(g.ini, g.fim);
    else if (LUGAR.has(g.nome)) s.a.push(lerLugar(xml, g));
    else if (g.nome === 'm:mr') { const l = filhos(xml, g.dentroIni, g.dentroFim).filter((h) => h.nome === 'm:e'); (s.filas = s.filas || []).push(l.length); s.a.push(...l.map((h) => lerLugar(xml, h))); }
    else s.resto += xml.slice(g.ini, g.fim);
  }
  return s;
}
/** XML da equação (m:oMath ou m:oMathPara) → árvore */
export function lerEquacao(bruto) {
  const raiz = filhos(bruto)[0];
  if (!raiz) return { para: false, paraAbre: '', paraPr: '', maths: [{ abre: `<m:oMath xmlns:m="${NS_M}">`, row: [] }] };
  if (raiz.nome === 'm:oMathPara') {
    let paraPr = '';
    const maths = [];
    for (const g of filhos(bruto, raiz.dentroIni, raiz.dentroFim)) {
      if (g.nome === 'm:oMathParaPr') paraPr = bruto.slice(g.ini, g.fim);
      else if (g.nome === 'm:oMath') maths.push({ abre: g.vazio ? '<m:oMath>' : g.abre, row: g.vazio ? [] : lerLinha(bruto, g.dentroIni, g.dentroFim) });
    }
    if (!maths.length) maths.push({ abre: '<m:oMath>', row: [] });
    return { para: true, paraAbre: raiz.vazio ? '<m:oMathPara>' : raiz.abre, paraPr, maths };
  }
  return { para: false, paraAbre: '', paraPr: '', maths: [{ abre: raiz.vazio ? raiz.abre.replace(/\s*\/>$/, '>') : raiz.abre, row: raiz.vazio ? [] : lerLinha(bruto, raiz.dentroIni, raiz.dentroFim) }] };
}

/* ---------- gravar ---------- */
const textoMt = (t) => (/^\s|\s$/.test(t) ? `<m:t xml:space="preserve">${escapar(t)}</m:t>` : `<m:t>${escapar(t)}</m:t>`);
export function gravarLinha(row) {
  let out = '', run = null;
  const fecha = () => { if (run) { out += `<m:r>${run.r}${textoMt(run.t)}</m:r>`; run = null; } };
  for (const it of row) {
    if (it.k === 'c') { if (run && run.r === it.r) run.t += it.c; else { fecha(); run = { r: it.r, t: it.c }; } continue; }
    fecha();
    out += it.k === 's' ? gravarEstrutura(it) : it.raw;
  }
  fecha();
  return out;
}
const fechoDe = (abre) => '</' + /^<([\w:]+)/.exec(abre)[1] + '>';
const gravarLugar = (l) => l.abre + l.pr + gravarLinha(l.row) + fechoDe(l.abre);
function gravarEstrutura(s) {
  let dentro = s.pr;
  if (s.tag === 'm:m') {
    const filas = s.filas && s.filas.reduce((a, b) => a + b, 0) === s.a.length ? s.filas : [s.a.length];
    let k = 0;
    for (const n of filas) { dentro += '<m:mr>' + s.a.slice(k, k + n).map(gravarLugar).join('') + '</m:mr>'; k += n; }
  } else dentro += s.a.map(gravarLugar).join('');
  return s.abre + dentro + (s.resto || '') + fechoDe(s.abre);
}
/** árvore → XML da equação (m:oMath ou m:oMathPara, com o xmlns:m quando é nova) */
export function gravarEquacao(eq) {
  const maths = eq.maths.map((m) => m.abre + gravarLinha(m.row) + '</m:oMath>');
  if (!eq.para) return maths[0];
  return eq.paraAbre + eq.paraPr + maths.join('') + '</m:oMathPara>';
}
/** em exibição (no parágrafo dela) ou em linha: troca o m:oMathPara pelo m:oMath e vice-versa, levando o xmlns:m */
export function comExibicao(eq, exibir) {
  if (!!eq.para === !!exibir) return eq;
  const xmlns = (a) => (/\sxmlns:m=/.test(a) ? ` xmlns:m="${NS_M}"` : '');
  if (exibir) {
    const m = eq.maths[0], ns = xmlns(m.abre);
    return { para: true, paraAbre: `<m:oMathPara${ns}>`, paraPr: '', maths: [{ abre: m.abre.replace(/\s+xmlns:m="[^"]*"/, ''), row: m.row }] };
  }
  const ns = xmlns(eq.paraAbre), row = eq.maths.flatMap((m, i) => (i ? [{ k: 'c', c: ' ', r: R_PADRAO }, ...m.row] : m.row));
  return { para: false, paraAbre: '', paraPr: '', maths: [{ abre: `<m:oMath${ns}>`, row }] };
}
/** a justificação da equação em exibição (left, right, center, centerGroup) */
export const justificacao = (eq) => { const m = /<m:jc\b[^>]*>/.exec(eq.paraPr || ''); return (m && ATR(m[0], 'm:val')) || 'centerGroup'; };
export function comJustificacao(eq, jc) {
  if (!eq.para) return eq;
  const tag = `<m:jc m:val="${jc}"/>`;
  const pr = !eq.paraPr ? `<m:oMathParaPr>${tag}</m:oMathParaPr>` : /<m:jc\b/.test(eq.paraPr) ? eq.paraPr.replace(/<m:jc\b[^>]*\/>/, tag) : eq.paraPr.replace('</m:oMathParaPr>', tag + '</m:oMathParaPr>');
  return { ...eq, paraPr: pr };
}

/* ---------- propriedades das estruturas ---------- */
/** o valor de uma propriedade (m:chr, m:type, m:degHide...) no pr da estrutura; padrao quando falta */
export function propDe(s, nome, padrao = null) {
  const m = new RegExp(`<${nome}\\b[^>]*?(?:\\/>|>)`).exec(s.pr || '');
  if (!m) return padrao;
  const v = ATR(m[0], 'm:val');
  return v === null ? '1' : v; /* sem m:val = ligado (m:degHide, m:subHide...) */
}
/** troca (ou põe, ou tira com v = null) uma propriedade no pr da estrutura */
export function comProp(s, nome, v) {
  const prTag = s.tag + 'Pr', tag = v === null ? '' : `<${nome} m:val="${escapar(String(v)).replace(/"/g, '&quot;')}"/>`;
  let pr = s.pr || `<${prTag}></${prTag}>`;
  const re = new RegExp(`<${nome}\\b[^>]*?(?:\\/>|>[\\s\\S]*?<\\/${nome}>)`);
  if (re.test(pr)) pr = pr.replace(re, tag);
  else if (tag) pr = /<m:ctrlPr\b/.test(pr) ? pr.replace(/<m:ctrlPr\b/, tag + '<m:ctrlPr') : pr.replace(new RegExp(`</${prTag}>$`), tag + `</${prTag}>`);
  if (pr === `<${prTag}></${prTag}>`) pr = '';
  return { ...s, pr };
}

/* ---------- endereços e cursor ---------- */
/** a linha do endereço p (ou null) */
export function linhaEm(eq, p) {
  const m = eq.maths[p[0]];
  if (!m) return null;
  let row = m.row;
  for (let k = 1; k + 1 < p.length; k += 2) {
    const s = row[p[k]];
    if (!s || s.k !== 's' || !s.a[p[k + 1]]) return null;
    row = s.a[p[k + 1]].row;
  }
  return row;
}
/** troca a linha do endereço p (cópia nova da árvore só no caminho) */
export function comLinha(eq, p, nova) {
  const troca = (row, k) => {
    if (k >= p.length) return nova;
    const s = row[p[k]], a = p[k + 1];
    const s2 = { ...s, a: s.a.map((l, j) => (j === a ? { ...l, row: troca(l.row, k + 2) } : l)) };
    return row.map((x, j) => (j === p[k] ? s2 : x));
  };
  return { ...eq, maths: eq.maths.map((m, j) => (j === p[0] ? { ...m, row: troca(m.row, 1) } : m)) };
}
export const chave = (p) => p.join('.');
export const deChave = (k) => String(k).split('.').map(Number);
const pai = (p) => (p.length > 1 ? { p: p.slice(0, -2), j: p[p.length - 2], a: p[p.length - 1] } : null);
export const cursorValido = (eq, c) => { const r = c && linhaEm(eq, c.p); return !!r && c.i >= 0 && c.i <= r.length; };
/** o primeiro cursor do começo da equação */
export const inicio = () => ({ p: [0], i: 0 });
export const fim = (eq) => ({ p: [0], i: eq.maths[0].row.length });

/** anda um passo para a direita (entra na estrutura pelo primeiro lugar; sai pelo fim do último). null = saiu da equação */
export function direita(eq, c) {
  const row = linhaEm(eq, c.p);
  if (c.i < row.length) {
    const it = row[c.i];
    if (it.k === 's' && it.a.length) return { p: [...c.p, c.i, 0], i: 0 };
    return { p: c.p, i: c.i + 1 };
  }
  const q = pai(c.p);
  if (!q) return null;
  const s = linhaEm(eq, q.p)[q.j];
  if (q.a + 1 < s.a.length) return { p: [...q.p, q.j, q.a + 1], i: 0 };
  return { p: q.p, i: q.j + 1 };
}
export function esquerda(eq, c) {
  const row = linhaEm(eq, c.p);
  if (c.i > 0) {
    const it = row[c.i - 1];
    if (it.k === 's' && it.a.length) { const a = it.a.length - 1; return { p: [...c.p, c.i - 1, a], i: it.a[a].row.length }; }
    return { p: c.p, i: c.i - 1 };
  }
  const q = pai(c.p);
  if (!q) return null;
  const s = linhaEm(eq, q.p)[q.j];
  if (q.a > 0) return { p: [...q.p, q.j, q.a - 1], i: s.a[q.a - 1].row.length };
  return { p: q.p, i: q.j };
}
/* de cima para baixo, os lugares de cada estrutura (para as setas para cima e para baixo) */
const PILHA = { 'm:f': ['m:num', 'm:den'], 'm:sSup': ['m:sup', 'm:e'], 'm:sSub': ['m:e', 'm:sub'], 'm:sSubSup': ['m:sup', 'm:e', 'm:sub'], 'm:sPre': ['m:sup', 'm:e', 'm:sub'], 'm:nary': ['m:sup', 'm:e', 'm:sub'], 'm:rad': ['m:deg', 'm:e'], 'm:limLow': ['m:e', 'm:lim'], 'm:limUpp': ['m:lim', 'm:e'] };
/** o lugar de cima (d = -1) ou de baixo (d = 1) mais perto, subindo pelas estruturas; devolve o endereço da linha ou null */
export function vizinhoVertical(eq, p, d) {
  for (let q = pai(p); q; q = pai(q.p)) {
    const s = linhaEm(eq, q.p)[q.j];
    if (s.tag === 'm:m' || s.tag === 'm:eqArr') {
      const cols = s.tag === 'm:m' ? (s.filas && s.filas[0]) || s.a.length : 1, alvo = q.a + d * cols;
      if (alvo >= 0 && alvo < s.a.length) return [...q.p, q.j, alvo];
      continue;
    }
    const ordem = PILHA[s.tag];
    if (!ordem) continue;
    const tags = s.a.map((l) => l.tag);
    let k = ordem.indexOf(tags[q.a]) + d;
    while (k >= 0 && k < ordem.length && !tags.includes(ordem[k])) k += d;
    if (k >= 0 && k < ordem.length) return [...q.p, q.j, tags.indexOf(ordem[k])];
  }
  return null;
}
/** a estrutura mais de dentro em volta do cursor: { p, j } (linha de quem a guarda e a posição) ou null */
export function estruturaEmVolta(c) { const q = pai(c.p); return q ? { p: q.p, j: q.j, a: q.a } : null; }
export const vazia = (s) => s.a.every((l) => !l.row.length);
/** o lugar principal de cada estrutura (onde vai o que estava escolhido ao inserir; o que fica ao remover a estrutura) */
export function lugarPrincipal(s) {
  const tags = s.a.map((l) => l.tag);
  const k = s.tag === 'm:f' ? tags.indexOf('m:num') : s.tag === 'm:limLow' || s.tag === 'm:limUpp' || s.tag === 'm:func' ? tags.lastIndexOf('m:e') : tags.indexOf('m:e');
  return k >= 0 ? k : 0;
}

/* ---------- mudanças (devolvem { eq, c }) ---------- */
export function inserirItens(eq, c, itens, sel = null) {
  const row = linhaEm(eq, c.p);
  let de = c.i, ate = c.i, levar = [];
  if (sel && chave(sel.p) === chave(c.p)) { de = Math.min(sel.a, sel.b); ate = Math.max(sel.a, sel.b); levar = row.slice(de, ate); }
  const novos = itens.map((x) => ({ ...x }));
  /* com algo escolhido, o escolhido vai para o lugar principal da primeira estrutura (como no Word: a+b escolhido e Fração = a+b em cima) */
  const s0 = novos.findIndex((x) => x.k === 's');
  if (levar.length && s0 >= 0) { const s = novos[s0], k = lugarPrincipal(s); novos[s0] = { ...s, a: s.a.map((l, j) => (j === k ? { ...l, row: [...levar, ...l.row] } : l)) }; }
  const eq2 = comLinha(eq, c.p, [...row.slice(0, de), ...novos, ...row.slice(ate)]);
  /* o cursor vai para o primeiro lugar vazio da primeira estrutura nova; sem estrutura, para depois do que entrou */
  for (let k = 0; k < novos.length; k++) {
    const x = novos[k];
    if (x.k !== 's') continue;
    const v = primeiroVazio(x, [...c.p, de + k]);
    if (v) return { eq: eq2, c: v };
  }
  return { eq: eq2, c: { p: c.p, i: de + novos.length } };
}
function primeiroVazio(s, p) {
  for (let a = 0; a < s.a.length; a++) {
    const l = s.a[a];
    if (!l.row.length) return { p: [...p, a], i: 0 };
    for (let j = 0; j < l.row.length; j++) if (l.row[j].k === 's') { const v = primeiroVazio(l.row[j], [...p, a, j]); if (v) return v; }
  }
  return null;
}
/** apaga o trecho [de, ate) da linha do cursor */
export function apagarTrecho(eq, p, de, ate) {
  const row = linhaEm(eq, p);
  return { eq: comLinha(eq, p, [...row.slice(0, de), ...row.slice(ate)]), c: { p, i: de } };
}
/** tira a estrutura e deixa no lugar o que estava no lugar principal dela */
export function desmontar(eq, p, j) {
  const row = linhaEm(eq, p), s = row[j], fica = s.a[lugarPrincipal(s)] ? s.a[lugarPrincipal(s)].row : [];
  return { eq: comLinha(eq, p, [...row.slice(0, j), ...fica, ...row.slice(j + 1)]), c: { p, i: j + fica.length } };
}
/** troca a estrutura da posição j da linha p */
export function comEstrutura(eq, p, j, f) {
  const row = linhaEm(eq, p);
  return comLinha(eq, p, row.map((x, k) => (k === j ? f(x) : x)));
}
/** o r (formato) que um caractere novo leva: o do vizinho, senão o de qualquer caractere da equação, senão o padrão */
export function formatoPara(eq, c) {
  const row = linhaEm(eq, c.p) || [];
  for (const it of [row[c.i - 1], row[c.i]]) if (it && it.k === 'c') return it.r;
  let achado = null;
  const procurar = (r) => { for (const it of r) { if (achado) return; if (it.k === 'c') achado = it.r; else if (it.k === 's') it.a.forEach((l) => procurar(l.row)); } };
  eq.maths.forEach((m) => procurar(m.row));
  return (achado || R_PADRAO).replace(/<m:rPr>[\s\S]*?<\/m:rPr>/, '');
}
/** o texto simples da equação (para contar palavras, buscar e o leitor de tela) */
export function textoDaEquacao(eq) {
  const t = (row) => row.map((it) => (it.k === 'c' ? it.c : it.k === 's' ? it.a.map((l) => t(l.row)).join(' ') : '')).join('');
  return eq.maths.map((m) => t(m.row)).join(' ').trim();
}
