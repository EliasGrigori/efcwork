/* Vértice Docs · Documento (v0.6.248): Inserir › Tabela › Planilha: uma parte de uma Planilha do Vértice ou de um arquivo do Excel vira
   uma tabela do Word, com os números como aparecem na planilha, as larguras, as células mescladas, as cores e as bordas. Sem DOM. */
import { eixo, largPadrao, altPadrao, mescladas, mesclaEm } from '../planilha/modelo.js';
import { textoCelula } from '../planilha/grade.js';
import { lerChave, lerEndereco, normalFaixa, chave, letraCol, MAX_COL, MAX_LIN } from '../planilha/ref.js';
export const MAX_LINHAS_TAB = 500, MAX_COLUNAS_TAB = 63;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), hex = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c.slice(1).toUpperCase() : '');
export const textoDaArea = (f) => `${letraCol(f.c1)}${f.l1 + 1}:${letraCol(f.c2)}${f.l2 + 1}`;

/** a parte com dados da aba (sem as linhas e colunas vazias em volta); null = aba vazia */
export function areaComDados(c, id, motor) {
  const a = c.abas[id]; let r = null;
  for (const [k, x] of Object.entries(a.cel || {})) {
    if (!x || (x.v === undefined && x.f == null)) continue; const p = lerChave(k); if (!p) continue;
    if (r && p.l >= r.l1 && p.l <= r.l2 && p.c >= r.c1 && p.c <= r.c2) continue;
    if (x.f != null ? textoCelula(motor, c, id, p.l, p.c).t === '' : x.v === '' || x.v == null) continue;
    r = r ? { l1: Math.min(r.l1, p.l), c1: Math.min(r.c1, p.c), l2: Math.max(r.l2, p.l), c2: Math.max(r.c2, p.c) } : { l1: p.l, c1: p.c, l2: p.l, c2: p.c };
  }
  if (r) for (const m of mescladas(a)) if (m.l1 >= r.l1 && m.l1 <= r.l2 && m.c1 >= r.c1 && m.c1 <= r.c2) { r.l2 = Math.max(r.l2, m.l2); r.c2 = Math.max(r.c2, m.c2); }
  return r;
}
/** a grade pronta: { linhas: [[{ t, al, e, cs, rs, some }]], larg: [px], alt: [px ou 0], temBorda } ou { erro } */
export function lerArea(c, id, motor, texto) {
  const a = c.abas[id], q = String(texto || '').trim(), f0 = q ? lerEndereco(q.includes(':') ? q : q + ':' + q) : areaComDados(c, id, motor);
  if (!q && !f0) return { erro: 'Esta aba está vazia.' }; if (!f0) return { erro: `"${q}" não é uma área. Escreva como A1:F20.` };
  const f = normalFaixa(f0), ec = eixo(a.larg, a.ocC, largPadrao(a), MAX_COL), el = eixo(a.alt, a.ocL, altPadrao(a), MAX_LIN), cols = [], lins = [];
  if (f.c2 - f.c1 > 2000 || f.l2 - f.l1 > 100000) return { erro: 'A área é grande demais.' };
  for (let k = f.c1; k <= f.c2; k++) if (ec.tam(k) > 0) cols.push(k); for (let l = f.l1; l <= f.l2; l++) if (el.tam(l) > 0) lins.push(l);
  if (!cols.length || !lins.length) return { erro: 'Essa área está toda escondida na planilha.' };
  if (cols.length > MAX_COLUNAS_TAB) return { erro: `São ${cols.length} colunas: uma tabela do Word tem até ${MAX_COLUNAS_TAB}. Escolha uma área menor.` };
  if (lins.length > MAX_LINHAS_TAB) return { erro: `São ${lins.length.toLocaleString('pt-BR')} linhas: aqui cabem até ${MAX_LINHAS_TAB} de cada vez. Escolha uma área menor.` };
  const ms = mescladas(a); let temBorda = false;
  const linhas = lins.map((l) => cols.map((k) => {
    const m = mesclaEm(ms, l, k); let L = l, C = k, x = {};
    if (m) { const cM = cols.filter((q2) => q2 >= m.c1 && q2 <= m.c2), lM = lins.filter((q2) => q2 >= m.l1 && q2 <= m.l2); if (k !== cM[0]) return { some: true }; L = m.l1; C = m.c1; x = { cs: cM.length, rs: lM.length, cont: l !== lM[0] }; }
    const tc = textoCelula(motor, c, id, L, C), e = tc.e || {}; if (e.bd && (e.bd.t || e.bd.b || e.bd.l || e.bd.r)) temBorda = true;
    let bd = e.bd || {}, bdcs = { ...(e.bdcs || {}) }; if (x.cs > 1 || x.rs > 1) { const u = (c.estilos[(a.cel[chave(m.l2, m.c2)] || {}).s] || {}); if (u.bd) bd = { ...bd, r: bd.r || u.bd.r, b: bd.b || u.bd.b }; }
    const num = typeof tc.v === 'number', t0 = tc.ck != null ? (tc.ck === 1 ? '\u2611' : '\u2610') /* v0.6.333: Caixa de Seleção */ : tc.t == null ? '' : String(tc.t);
    return { num, t: num ? t0.replace(/ /g, '\u00a0') : t0, /* número não quebra a linha */ al: tc.al, cor: tc.cor, e: { ...e, bd, bdcs }, ...x };
  }));
  /* na planilha o número que não cabe vira ####; aqui a coluna dele abre o necessário */
  const larg = cols.map((k) => ec.tam(k)); for (const L of linhas) L.forEach((x, i) => { if (x.num && !(x.cs > 1)) larg[i] = Math.max(larg[i], Math.ceil([...x.t].reduce((s, ch) => s + (/[.,:;\s\u00a0]/.test(ch) ? 0.27 : 0.55), 0) * (x.e.tam || 11) * (x.e.b ? 1.4 : 1.34) + 12)); });
  return { linhas, larg, alt: lins.map((l) => (a.alt && a.alt[l] != null ? el.tam(l) : 0)), temBorda, area: textoDaArea(f), escondidas: (f.l2 - f.l1 + 1 - lins.length) + (f.c2 - f.c1 + 1 - cols.length) };
}
const JC = { c: 'center', d: 'right', j: 'both' }, ESP = { 1: 4, 2: 12, 3: 18 };
/** o w:tbl. op: { cores (as cores, letras e bordas da planilha), grade (linhas finas onde não há borda), repetir (a 1ª linha em cada folha) } */
export function tabelaDaPlanilha(g, larguraPt, estiloId, op = {}, fixas = null) { /* fixas (v0.6.250): as larguras (pt) que a tabela já tinha no documento */
  const cores = op.cores !== false, soma = g.larg.reduce((a, b) => a + b, 0), total = Math.min(Math.round(soma * 15), Math.round(larguraPt * 20)), f = total / (soma * 15);
  const W = fixas ? fixas.map((w) => Math.round(w * 20)) : g.larg.map((w) => Math.max(60, Math.floor((w / soma) * total))), pt = (t) => Math.max(6, Math.round((f < 0.95 ? Math.max(f, 0.6) : 1) * (t || 11) * 2) / 2);
  const lado = (n, b, cor) => (b ? `<w:${n} w:val="single" w:sz="${ESP[b] || 4}" w:space="0" w:color="${cor || '000000'}"/>` : op.grade ? `<w:${n} w:val="single" w:sz="4" w:space="0" w:color="BFBFBF"/>` : '');
  const linhas = g.linhas.map((L, i) => {
    const tr = (g.alt[i] ? `<w:trHeight w:val="${Math.round(g.alt[i] * 15 * Math.min(1, Math.max(f, 0.6)))}"/>` : '') + (op.repetir && i === 0 ? '<w:tblHeader/>' : '');
    return `<w:tr>${tr ? `<w:trPr><w:cantSplit/>${tr}</w:trPr>` : ''}${L.map((x, k) => {
      if (x.some) return ''; const e = x.e, n = x.cs || 1, w = W.slice(k, k + n).reduce((a, b) => a + b, 0), cb = (s) => hex((e.bdcs || {})[s]) || hex(e.bdc);
      const bd = cores ? lado('top', e.bd.t, cb('t')) + lado('left', e.bd.l, cb('l')) + lado('bottom', e.bd.b, cb('b')) + lado('right', e.bd.r, cb('r')) : '';
      const tcPr = `<w:tcW w:w="${w}" w:type="dxa"/>${n > 1 ? `<w:gridSpan w:val="${n}"/>` : ''}${x.rs > 1 ? (x.cont ? '<w:vMerge/>' : '<w:vMerge w:val="restart"/>') : ''}${bd ? `<w:tcBorders>${bd}</w:tcBorders>` : ''}${cores && hex(e.fundo) ? `<w:shd w:val="clear" w:color="auto" w:fill="${hex(e.fundo)}"/>` : ''}<w:vAlign w:val="${{ t: 'top', m: 'center', c: 'center' }[e.av] || 'bottom'}"/>`;
      const cor = hex(x.cor) || hex(e.cor), fn = cores && e.fonte ? esc(e.fonte) : '';
      const rPr = (fn ? `<w:rFonts w:ascii="${fn}" w:hAnsi="${fn}" w:cs="${fn}"/>` : '') + (e.b ? '<w:b/>' : '') + (e.i ? '<w:i/>' : '') + (e.st ? '<w:strike/>' : '') + (cores && cor ? `<w:color w:val="${cor}"/>` : '') + `<w:sz w:val="${pt(cores ? e.tam : 11) * 2}"/><w:szCs w:val="${pt(cores ? e.tam : 11) * 2}"/>` + (e.u ? '<w:u w:val="single"/>' : '');
      const t = x.cont ? '' : x.t, run = t ? `<w:r><w:rPr>${rPr}</w:rPr>${t.split('\n').map((s) => `<w:t xml:space="preserve">${esc(s)}</w:t>`).join('<w:br/>')}</w:r>` : '';
      return `<w:tc><w:tcPr>${tcPr}</w:tcPr><w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>${JC[x.al] ? `<w:jc w:val="${JC[x.al]}"/>` : ''}<w:rPr>${rPr}</w:rPr></w:pPr>${run}</w:p></w:tc>`;
    }).join('')}</w:tr>`;
  });
  return `<w:tbl><w:tblPr>${estiloId && !cores ? `<w:tblStyle w:val="${estiloId}"/>` : ''}<w:tblW w:w="${W.reduce((a, b) => a + b, 0)}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="60" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr><w:tblGrid>${W.map((w) => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${linhas.join('')}</w:tbl>`;
}
