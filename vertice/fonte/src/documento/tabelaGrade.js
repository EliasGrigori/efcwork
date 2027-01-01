/* Vértice Docs · Documento (v0.6.115, 2ª parte da v0.7.1): a tabela vista como grade, para o Layout da Tabela do Word.
   Cada célula é um retângulo da grade: linha e coluna onde começa (r0, c0) e quantas ocupa (rs, cs), lidas do
   gridSpan e do vMerge do Word. As operações (inserir e excluir linhas e colunas, mesclar, dividir células e a tabela)
   mexem nesses retângulos; depois a tabela é montada de novo, com o XML de cada parte. Célula que a operação não tocou
   sai com o tcPr original. v0.6.293: na linha que começa depois ou acaba antes das outras (gridBefore/gridAfter, faltando célula), o pedaço que falta
   entra como uma célula de mentira (falta: true), que não se escolhe e volta como gridBefore e gridAfter. */
import { semGradeVelha } from './tabelaPm.js';
import { noTrPr } from './estilosTabela.js';

/* ---------- tcPr ---------- */
const SPAN = /<w:gridSpan\b[^>]*\/>/g, VM = /<w:vMerge\b[^>]*\/>/g, HM = /<w:hMerge\b[^>]*\/>/g;
export const spanDe = (pr) => Number((/<w:gridSpan w:val="(\d+)"/.exec(pr || '') || [])[1] || 1);
export function vmDe(pr) { const m = /<w:vMerge\b[^>]*\/>/.exec(pr || ''); return !m ? null : /w:val="restart"/.test(m[0]) ? 'restart' : 'cont'; }
/** o tcPr sem o que diz onde a célula fica (span e vMerge) */
export const semPosicao = (pr) => (pr || '').replace(SPAN, '').replace(VM, '').replace(HM, '');
/** tcPr com largura (dxa), span e vMerge novos; o resto (bordas, fundo, alinhamento) fica igual */
export function tcPrCom(base, { span = 1, vm = null, w }) {
  let x = semPosicao(base || '');
  if (!/^<w:tcPr\b/.test(x)) x = '<w:tcPr></w:tcPr>';
  x = x.replace(/^<w:tcPr\s*\/>$/, '<w:tcPr></w:tcPr>');
  const tcW = `<w:tcW w:w="${Math.round(w)}" w:type="dxa"/>`;
  if (/<w:tcW\b[^>]*\/>/.test(x)) x = x.replace(/<w:tcW\b([^>]*)\/>/, (m, a) => (/w:type="(pct|auto)"/.test(a) ? m : tcW));
  else x = x.replace(/^<w:tcPr([^>]*)>/, `<w:tcPr$1>${tcW}`);
  const extra = (span > 1 ? `<w:gridSpan w:val="${span}"/>` : '') + (vm === 'restart' ? '<w:vMerge w:val="restart"/>' : vm === 'cont' ? '<w:vMerge/>' : '');
  return extra ? x.replace(/(<w:tcW\b[^>]*\/>)/, '$1' + extra) : x;
}

/* ---------- ler e montar ---------- */
const larguras = (cab) => [...semGradeVelha(cab).matchAll(/<w:gridCol\b[^>]*w:w="(\d+)"/g)].map((m) => Number(m[1]));

/** nó tabela → grade { W (larguras em twips), linhas [{abre, cabeca}], cels [...], porPos: Map(pos relativa da célula → {cel, r}), ok } */
export function lerGrade(t) {
  const W = larguras(t.attrs.cabeca), linhas = [], cels = [], porPos = new Map();
  let ok = W.length > 0, torta = false, alargou = false;
  const vao = (linha, k) => Number((new RegExp(`<w:grid${k}\\b[^>]*w:val="(\\d+)"`).exec(linha.attrs.cabeca) || [])[1] || 0);
  const falta = (r, c0, cs) => { torta = true; cels.push({ r0: r, c0, rs: 1, cs, falta: true, abre: '<w:tc>', tcPr: '', conteudo: [], cont: new Map(), mudou: false }); };
  { /* linha mais comprida que a grade: a grade cresce, com a largura escrita na célula */
    t.forEach((linha) => { if (vao(linha, 'Before')) return; let c = 0; linha.forEach((cel) => { const cs = spanDe(cel.attrs.cabeca), w = Number((/<w:tcW\b[^>]*w:w="(\d+)"[^>]*w:type="dxa"/.exec(cel.attrs.cabeca) || [])[1] || 0); while (W.length < c + cs && W.length < 200) { W.push(w ? Math.max(60, Math.round(w / cs)) : W.length ? W[W.length - 1] : 1500); alargou = true; } c += cs; }); });
    ok = W.length > 0;
  }
  t.forEach((linha, offL, r) => {
    linhas.push({ abre: linha.attrs.abre, cabeca: linha.attrs.cabeca, antes: linha.attrs.antes, fim: linha.attrs.fim });
    let c = vao(linha, 'Before'); if (c) falta(r, 0, c); /* v0.6.293 */
    linha.forEach((cel, offC) => {
      const pr = cel.attrs.cabeca, cs = spanDe(pr), pos = 1 + offL + 1 + offC;
      const de = vmDe(pr) === 'cont' ? cels.find((x) => x.c0 === c && x.cs === cs && x.r0 + x.rs === r) : null;
      if (de) { de.cont.set(r - de.r0, { abre: cel.attrs.abre, antes: cel.attrs.antes, fim: cel.attrs.fim, cabeca: pr, conteudo: cel.content }); de.rs++; porPos.set(pos, { cel: de, r }); }
      else { const x = { r0: r, c0: c, rs: 1, cs, abre: cel.attrs.abre, antes: cel.attrs.antes, fim: cel.attrs.fim, tcPr: pr, conteudo: cel.content, cont: new Map(), mudou: false }; cels.push(x); porPos.set(pos, { cel: x, r }); }
      c += cs;
    });
    if (c > W.length) ok = false; else if (c < W.length) falta(r, c, W.length - c);
  });
  return { W, linhas, cels, porPos, ok, torta: torta || alargou, gradeMudou: alargou };
}

const vazioDe = (s, conteudo) => {
  const f = Array.isArray(conteudo) ? conteudo[0] : conteudo && conteudo.firstChild;
  const p0 = f && f.type.name === 'paragrafo' ? f : null;
  return [s.nodes.paragrafo.create({ abre: '<w:p>', pPr: p0 ? p0.attrs.pPr : '', bruto: '', assin: '' })];
};
const soma = (W, a, n) => W.slice(a, a + n).reduce((x, y) => x + y, 0);

/** grade → nó tabela (attrs: os da tabela de origem) */
export function montarTabela(s, g, attrs) {
  const filhos = g.linhas.map((L, r) => {
    const todas = g.cels.filter((c) => c.r0 <= r && r < c.r0 + c.rs).sort((a, b) => a.c0 - b.c0), cs = todas.filter((c) => !c.falta);
    if (!cs.length && todas.length) cs.push({ ...novaCel(s, { tcPr: '', conteudo: null }, { r0: r, c0: 0, cs: g.W.length }) });
    return s.nodes.linha.create({ abre: L.abre, cabeca: g.torta ? comVaos(L.cabeca, g, cs) : L.cabeca, antes: L.antes || '', fim: L.fim || '' }, cs.map((c) => {
      const k = r - c.r0, w = soma(g.W, c.c0, c.cs);
      if (k === 0) return s.nodes.celula.create({ abre: c.abre, antes: c.antes || '', fim: c.fim || '', cabeca: c.mudou ? tcPrCom(c.tcPr, { span: c.cs, vm: c.rs > 1 ? 'restart' : null, w }) : c.tcPr }, c.conteudo);
      const o = c.cont.get(k);
      return s.nodes.celula.create({ abre: o ? o.abre : '<w:tc>', antes: (o && o.antes) || '', fim: (o && o.fim) || '', cabeca: o && !c.mudou ? o.cabeca : tcPrCom(o ? o.cabeca : c.tcPr, { span: c.cs, vm: 'cont', w }) }, o ? o.conteudo : vazioDe(s, c.conteudo));
    }));
  });
  let cab = attrs.cabeca;
  if (g.gradeMudou) {
    const grade = '<w:tblGrid>' + g.W.map((w) => `<w:gridCol w:w="${Math.round(w)}"/>`).join('') + '</w:tblGrid>';
    cab = semGradeVelha(cab); /* v0.6.324 (D-283): com a grade velha dentro, a troca deixava o arquivo quebrado */
    cab = /<w:tblGrid\b[\s\S]*?<\/w:tblGrid>|<w:tblGrid\s*\/>/.test(cab) ? cab.replace(/<w:tblGrid\b[\s\S]*?<\/w:tblGrid>|<w:tblGrid\s*\/>/, grade) : cab + grade;
    cab = cab.replace(/<w:tblW w:w="\d+" w:type="dxa"\/>/, `<w:tblW w:w="${Math.round(soma(g.W, 0, g.W.length))}" w:type="dxa"/>`);
  }
  return s.nodes.tabela.create({ abre: attrs.abre, cabeca: cab, bruto: '', assin: '' }, filhos);
}

/** o que falta no começo e no fim da linha → gridBefore e gridAfter (com as larguras) */
function comVaos(cabeca, g, cs) {
  const u = cs[cs.length - 1], a = cs[0].c0, d = g.W.length - (u.c0 + u.cs), cab = cabeca || '';
  const tem = (k) => Number((new RegExp(`<w:grid${k}\\b[^>]*w:val="(\\d+)"`).exec(cab) || [])[1] || 0); if (tem('Before') === a && tem('After') === d && !g.gradeMudou) return cab;
  let c = cab; for (const [k, n, w] of [['Before', a, soma(g.W, 0, a)], ['After', d, soma(g.W, g.W.length - d, d)]]) { c = noTrPr(c, 'grid' + k, n ? `<w:grid${k} w:val="${n}"/>` : null); c = noTrPr(c, 'w' + k, n ? `<w:w${k} w:w="${Math.round(w)}" w:type="dxa"/>` : null); }
  return c.replace(/<w:trPr><\/w:trPr>/, '');
}

/* ---------- operações (mudam a grade; devolvem false se não dá) ---------- */
const novaCel = (s, x, extra) => ({ abre: '<w:tc>', tcPr: semPosicao(x.tcPr), conteudo: vazioDe(s, x.conteudo), cont: new Map(), mudou: true, rs: 1, cs: 1, ...(x.falta ? { falta: true } : {}), ...extra });
const moverCont = (c, deOffset, k) => { const n = new Map(); for (const [o, v] of c.cont) n.set(o >= deOffset ? o + k : o, v); c.cont = n; };

/** k linhas novas na posição i, com as células da linha ref (células juntas que passam por i crescem, como no Word) */
export function inserirLinhas(s, g, i, k, ref) {
  for (const c of g.cels) {
    if (c.r0 < i && i < c.r0 + c.rs) { moverCont(c, i - c.r0, k); c.rs += k; c.mudou = true; } else if (c.r0 >= i) c.r0 += k;
  }
  const refN = ref >= i ? ref + k : ref, L = g.linhas[ref];
  g.linhas.splice(i, 0, ...Array.from({ length: k }, () => ({ abre: '<w:tr>', cabeca: L.cabeca.replace(/<w:tblHeader\b[^>]*\/>/g, '') })));
  const base = g.cels.filter((x) => x.r0 <= refN && refN < x.r0 + x.rs);
  for (let j = i; j < i + k; j++) for (const x of base) if (!(x.r0 <= j && j < x.r0 + x.rs)) g.cels.push(novaCel(s, x, { r0: j, c0: x.c0, cs: x.cs }));
  return true;
}

/** k colunas novas na posição gi, com a largura da coluna ref; a tabela fica com a mesma largura (as colunas se ajustam) */
export function inserirColunas(s, g, gi, k, ref) {
  const total = soma(g.W, 0, g.W.length);
  g.W.splice(gi, 0, ...Array(k).fill(g.W[ref]));
  const novo = soma(g.W, 0, g.W.length);
  g.W = g.W.map((w) => Math.max(1, Math.floor((w * total) / novo)));
  g.W[g.W.length - 1] += total - soma(g.W, 0, g.W.length);
  g.gradeMudou = true;
  for (const c of g.cels) {
    c.mudou = true;
    if (c.c0 < gi && gi < c.c0 + c.cs) c.cs += k; else if (c.c0 >= gi) c.c0 += k;
  }
  const refN = ref >= gi ? ref + k : ref;
  for (const x of g.cels.filter((c) => c.c0 <= refN && refN < c.c0 + c.cs && !(c.c0 <= gi && gi < c.c0 + c.cs))) {
    for (let t = 0; t < k; t++) g.cels.push(novaCel(s, x, { r0: x.r0, rs: x.rs, c0: gi + t }));
  }
  return true;
}

/** tira as linhas a..b (a tabela some se não sobrar nenhuma: devolve null) */
export function excluirLinhas(g, a, b) {
  const n = b - a + 1;
  g.cels = g.cels.filter((c) => !(c.r0 >= a && c.r0 + c.rs - 1 <= b));
  for (const c of g.cels) {
    const fim = c.r0 + c.rs - 1;
    if (fim < a) continue;
    if (c.r0 > b) { c.r0 -= n; continue; }
    const ini = Math.min(c.r0, a), tiradas = Math.min(fim, b) - Math.max(c.r0, a) + 1, cont = new Map();
    for (const [o, v] of c.cont) { const r = c.r0 + o; if (r < a) cont.set(r - ini, v); else if (r > b) cont.set(r - n - ini, v); }
    c.r0 = ini; c.rs -= tiradas; c.cont = cont; c.mudou = true;
  }
  g.linhas.splice(a, n);
  return g.linhas.length ? g : null;
}

/** tira as colunas a..b (a tabela fica mais estreita, como no Word; null se não sobrar coluna) */
export function excluirColunas(g, a, b) {
  const n = b - a + 1;
  g.cels = g.cels.filter((c) => !(c.c0 >= a && c.c0 + c.cs - 1 <= b));
  for (const c of g.cels) {
    c.mudou = true;
    const fim = c.c0 + c.cs - 1;
    if (fim < a) continue;
    if (c.c0 > b) { c.c0 -= n; continue; }
    c.cs -= Math.min(fim, b) - Math.max(c.c0, a) + 1; c.c0 = Math.min(c.c0, a);
  }
  g.W.splice(a, n); g.gradeMudou = true;
  if (!g.W.length) return null;
  /* linha que ficou sem célula sai junto */
  for (let r = g.linhas.length - 1; r >= 0; r--) if (!g.cels.some((c) => !c.falta && c.r0 <= r && r < c.r0 + c.rs)) excluirLinhas(g, r, r);
  return g.linhas.length ? g : null;
}

const textoDo = (f) => (Array.isArray(f) ? f.map((n) => n.textContent).join(' ') : f.textBetween(0, f.size, ' ', ' '));
/** junta as células do retângulo numa só (o texto de todas vai para ela, sem as vazias, como no Word) */
export function mesclar(g, q) {
  const dentro = g.cels.filter((c) => c.r0 <= q.r1 && c.r0 + c.rs - 1 >= q.r0 && c.c0 <= q.c1 && c.c0 + c.cs - 1 >= q.c0);
  if (dentro.length < 2 || dentro.some((c) => c.falta || c.r0 < q.r0 || c.r0 + c.rs - 1 > q.r1 || c.c0 < q.c0 || c.c0 + c.cs - 1 > q.c1)) return false;
  dentro.sort((a, b) => a.r0 - b.r0 || a.c0 - b.c0);
  const alvo = dentro[0];
  const pars = [];
  for (const c of dentro) for (const f of [c.conteudo, ...[...c.cont.values()].map((o) => o.conteudo)]) if (f && textoDo(f).trim()) f.forEach((x) => pars.push(x));
  if (pars.length) alvo.conteudo = pars;
  alvo.rs = q.r1 - q.r0 + 1; alvo.cs = q.c1 - q.c0 + 1; alvo.cont = new Map(); alvo.mudou = true;
  g.cels = g.cels.filter((c) => c === alvo || !dentro.includes(c));
  return true;
}

/** divide a célula em n colunas e m linhas (célula junta se separa nas partes; célula simples ganha colunas ou linhas na grade) */
export function dividir(s, g, cel, n, m) {
  if (cel.cs % n !== 0 && cel.cs !== 1) return false;
  if (cel.rs % m !== 0 && cel.rs !== 1) return false;
  if (cel.cs === 1 && n > 1) {
    const w = g.W[cel.c0], parte = Math.max(1, Math.floor(w / n));
    g.W.splice(cel.c0, 1, ...Array.from({ length: n }, (_, j) => (j === n - 1 ? w - parte * (n - 1) : parte)));
    g.gradeMudou = true;
    for (const c of g.cels) {
      c.mudou = true;
      if (c === cel) continue;
      if (c.c0 <= cel.c0 && cel.c0 < c.c0 + c.cs) c.cs += n - 1; else if (c.c0 > cel.c0) c.c0 += n - 1;
    }
    cel.cs = n;
  }
  if (cel.rs === 1 && m > 1) {
    const r = cel.r0;
    for (const c of g.cels) {
      if (c === cel) continue;
      if (c.r0 <= r && r < c.r0 + c.rs) { moverCont(c, r - c.r0 + 1, m - 1); c.rs += m - 1; c.mudou = true; } else if (c.r0 > r) c.r0 += m - 1;
    }
    g.linhas.splice(r + 1, 0, ...Array.from({ length: m - 1 }, () => ({ abre: '<w:tr>', cabeca: g.linhas[r].cabeca.replace(/<w:tblHeader\b[^>]*\/>/g, '') })));
    cel.rs = m;
  }
  const pw = cel.cs / n, ph = cel.rs / m;
  g.cels = g.cels.filter((c) => c !== cel);
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
    g.cels.push(i === 0 && j === 0 ? { ...cel, rs: ph, cs: pw, cont: new Map(), mudou: true } : novaCel(s, cel, { r0: cel.r0 + i * ph, rs: ph, c0: cel.c0 + j * pw, cs: pw }));
  }
  return true;
}

/** parte a tabela antes da linha r: duas grades (célula junta que passa da linha r é cortada nas duas) */
export function dividirGrade(s, g, r) {
  const copia = () => ({ W: [...g.W], linhas: [], cels: [], ok: true, torta: g.torta, gradeMudou: g.gradeMudou });
  const a = copia(), b = copia();
  a.linhas = g.linhas.slice(0, r); b.linhas = g.linhas.slice(r);
  for (const c of g.cels) {
    const fim = c.r0 + c.rs - 1;
    if (fim < r) { a.cels.push(c); continue; }
    if (c.r0 >= r) { b.cels.push({ ...c, r0: c.r0 - r }); continue; }
    const o = c.cont.get(r - c.r0), contA = new Map(), contB = new Map();
    for (const [k, v] of c.cont) { if (k < r - c.r0) contA.set(k, v); else if (k > r - c.r0) contB.set(k - (r - c.r0), v); }
    a.cels.push({ ...c, rs: r - c.r0, cont: contA, mudou: true });
    b.cels.push({ ...c, r0: 0, rs: fim - r + 1, abre: o ? o.abre : '<w:tc>', tcPr: o ? semPosicao(o.cabeca) : semPosicao(c.tcPr), conteudo: o ? o.conteudo : vazioDe(s, c.conteudo), cont: contB, mudou: true });
  }
  return [a, b];
}

/** v0.6.117: muda o tcPr da célula (e das partes de baixo dela, se for junta na vertical): fundo, bordas */
export function mudarTcPr(cel, f) {
  cel.tcPr = f(cel.tcPr);
  for (const o of cel.cont.values()) o.cabeca = f(o.cabeca);
  cel.mudou = true;
}

/* ---------- o retângulo escolhido ---------- */
/** o retângulo (linhas e colunas da grade) que vai da célula do começo da seleção à do fim, crescendo até não cortar
    nenhuma célula junta (como o Word). { r0, r1, c0, c1, celAtual } */
export function retangulo(g, posA, posB) {
  const a = g.porPos.get(posA), b = g.porPos.get(posB);
  if (!a || !b) return null;
  const q = { r0: Math.min(a.cel.r0, b.cel.r0), r1: Math.max(a.cel.r0 + a.cel.rs, b.cel.r0 + b.cel.rs) - 1, c0: Math.min(a.cel.c0, b.cel.c0), c1: Math.max(a.cel.c0 + a.cel.cs, b.cel.c0 + b.cel.cs) - 1 };
  for (let mudou = true; mudou;) {
    mudou = false;
    for (const c of g.cels) {
      if (c.falta || c.r0 > q.r1 || c.r0 + c.rs - 1 < q.r0 || c.c0 > q.c1 || c.c0 + c.cs - 1 < q.c0) continue;
      const n = { r0: Math.min(q.r0, c.r0), r1: Math.max(q.r1, c.r0 + c.rs - 1), c0: Math.min(q.c0, c.c0), c1: Math.max(q.c1, c.c0 + c.cs - 1) };
      if (n.r0 !== q.r0 || n.r1 !== q.r1 || n.c0 !== q.c0 || n.c1 !== q.c1) { Object.assign(q, n); mudou = true; }
    }
  }
  return { ...q, celAtual: b.cel, linhaAtual: b.r };
}

/** posição (relativa à tabela) da célula da grade que cobre (r, c) na linha r */
export function posNaGrade(t, r, c) {
  let achado = null;
  t.forEach((linha, offL, i) => {
    if (i !== r || achado != null) return;
    let col = Number((/<w:gridBefore\b[^>]*w:val="(\d+)"/.exec(linha.attrs.cabeca) || [])[1] || 0);
    linha.forEach((cel, offC) => { const cs = spanDe(cel.attrs.cabeca); if (achado == null && c < col + cs) achado = 1 + offL + 1 + offC; col += cs; });
  });
  return achado;
}

/* v0.6.207 (0.8.13a): Desenhar Tabela de verdade, como no Word: o traço do Lápis divide as células por onde passa, no ponto do traço
   (não só no meio). alvos: as células cruzadas (da grade). */
/** traço em pé na posição xU (twips desde a borda esquerda da tabela): usa a linha de grade que já estiver perto ou cria uma nova ali */
export function dividirEmX(s, g, alvos, xU) {
  const total = g.W.reduce((a, b) => a + b, 0), B = [0];
  for (const w of g.W) B.push(B[B.length - 1] + w);
  const tol = Math.max(60, total * 0.02);
  let b = B.findIndex((x, k) => k > 0 && k < g.W.length && Math.abs(x - xU) < tol);
  if (b < 0) {
    const k = B.findIndex((x, j) => j < g.W.length && x < xU && xU < B[j + 1]);
    if (k < 0 || xU - B[k] < 60 || B[k + 1] - xU < 60) return false;
    g.W.splice(k, 1, Math.round(xU - B[k]), Math.round(B[k + 1] - xU)); g.gradeMudou = true;
    for (const c of g.cels) { if (c.c0 <= k && k < c.c0 + c.cs) { c.cs += 1; c.mudou = true; } else if (c.c0 > k) { c.c0 += 1; c.mudou = true; } }
    b = k + 1;
  }
  let mudou = false;
  for (const c of alvos) {
    if (!(c.c0 < b && b < c.c0 + c.cs)) continue;
    g.cels.push(novaCel(s, c, { r0: c.r0, rs: c.rs, c0: b, cs: c.c0 + c.cs - b }));
    c.cs = b - c.c0; c.mudou = true; mudou = true;
  }
  if (mudou) for (const c of g.cels) c.mudou = true;
  return mudou || g.gradeMudou;
}
/** traço deitado na altura yR (em linhas da tabela: 2.4 = 40% da 3ª linha): célula de uma linha só ganha uma linha nova embaixo;
    célula junta de várias linhas se divide na borda de linha mais perto */
export function dividirEmY(s, g, alvos, yR) {
  let mudou = false;
  for (const c of alvos) {
    if (c.rs < 2) continue;
    const k = Math.min(c.r0 + c.rs - 1, Math.max(c.r0 + 1, Math.round(yR)));
    const baixo = novaCel(s, c, { r0: k, rs: c.r0 + c.rs - k, c0: c.c0, cs: c.cs });
    const resto = new Map(); for (const [o, v] of c.cont) { if (o < k - c.r0) resto.set(o, v); else if (o > k - c.r0) baixo.cont.set(o - (k - c.r0), v); }
    c.cont = resto; c.rs = k - c.r0; c.mudou = true; c.dividida = true; g.cels.push(baixo); mudou = true;
  }
  const simples = alvos.filter((c) => c.rs === 1 && c.r0 === Math.floor(yR) && !c.dividida);
  if (simples.length) {
    const r = Math.floor(yR);
    for (const c of g.cels) {
      if (simples.includes(c)) continue;
      if (c.r0 <= r && r < c.r0 + c.rs) { moverCont(c, r - c.r0 + 1, 1); c.rs += 1; c.mudou = true; } else if (c.r0 > r) { c.r0 += 1; c.mudou = true; }
    }
    g.linhas.splice(r + 1, 0, { abre: '<w:tr>', cabeca: g.linhas[r].cabeca.replace(/<w:tblHeader\b[^>]*\/>/g, '') });
    const ht = /<w:trHeight\b[^>]*w:val="(\d+)"/.exec(g.linhas[r].cabeca); /* linha de altura fixa (a desenhada): a altura se divide no ponto do traço, como no Word */
    if (ht) { const h = Number(ht[1]), f = Math.min(0.9, Math.max(0.1, yR - r)), alt = (L, v) => ({ ...L, cabeca: L.cabeca.replace(/(<w:trHeight\b[^>]*w:val=")\d+"/, `$1${Math.max(200, Math.round(v))}"`) }); g.linhas[r] = alt(g.linhas[r], h * f); g.linhas[r + 1] = alt(g.linhas[r + 1], h * (1 - f)); }
    for (const c of simples) { g.cels.push(novaCel(s, c, { r0: r + 1, rs: 1, c0: c.c0, cs: c.cs })); c.mudou = true; }
    mudou = true;
  }
  return mudou;
}
