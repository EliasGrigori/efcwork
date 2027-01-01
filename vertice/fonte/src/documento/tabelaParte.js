/* Vértice Docs · Documento (v0.6.320, D-249): a linha da tabela que não cabe no resto da folha continua na folha seguinte, como no Word ("Permitir quebra
   de linha entre páginas", ligado por padrão). Antes a linha ia inteira para a outra folha, e a maior que a folha passava por cima do rodapé e sumia.
   Cada célula acaba na linha de texto que cabe e continua na outra folha. Não se dividem: a linha de altura exata, a marcada para não quebrar
   (cantSplit), a de cabeçalho, a que começa uma célula mesclada para baixo e a de texto em pé. */
import { Decoration } from 'prosemirror-view';
const PX = 96 / 72, num = (v) => parseFloat(v) || 0;

/** as linhas de texto de cada célula da linha r (a tabela tem de estar na página): { cels: [{ td, k, linhas, f0, f1, pb }] } ou null */
function lerLinha(doc, t, r, { linhasDe }) {
  const tr = t.rows[r]; if (!tr || tr.hasAttribute('data-cab') || tr.hasAttribute('data-inteira')) return null; const tds = [...tr.children].filter((x) => x.hasAttribute('data-cel')); if (!tds.length) return null;
  const junta = getComputedStyle(t).borderCollapse === 'collapse' ? 0.5 : 1, cels = [];
  for (const td of tds) {
    if (td.rowSpan > 1 || /writing-mode|max-height/.test(td.style.cssText) || (td.firstElementChild && /max-height/.test(td.firstElementChild.style.cssText))) return null; const cs = getComputedStyle(td), base = td.getBoundingClientRect(), fs = [...td.children], linhas = [];
    const f1 = num(cs.paddingTop) / PX + num(cs.borderTopWidth) / PX * junta, pb = num(cs.paddingBottom) / PX + num(cs.borderBottomWidth) / PX * junta, f0 = f1 + (fs[0] ? num(getComputedStyle(fs[0]).marginTop) / PX : 0);
    fs.forEach((c, q) => {
      const j = Number(c.getAttribute('data-f')), y = (c.getBoundingClientRect().top - base.top) / PX, h = c.getBoundingClientRect().height / PX, so = fs.filter((x) => x.getAttribute('data-f') === c.getAttribute('data-f')).length === 1;
      if (so && c.tagName === 'TABLE') { [...c.rows].forEach((l, s) => { const b = l.getBoundingClientRect(); linhas.push({ y0: (b.top - base.top) / PX, y1: (b.bottom - base.top) / PX, j, sub: s, tab: true }); }); return; }
      if (so && c.classList.contains('dc-p')) { const ls = linhasDe(doc, c); ls.forEach((l, s) => linhas.push({ y0: y + l.topo, y1: y + l.topo + l.altura, j, sub: s, n: ls.length, el: c, topo: l.topo })); if (ls.length) return; }
      const u = linhas[linhas.length - 1]; if (!so && u && u.j === j) u.y1 = y + h; else linhas.push({ y0: y, y1: y + h, j, sub: 0 }); void q;
    });
    cels.push({ td, mb: fs.length ? num(getComputedStyle(fs[fs.length - 1]).marginBottom) / PX : 0, k: Number(td.getAttribute('data-cel').split(':')[1]), linhas, f0, f1, pb, x: (base.left - t.getBoundingClientRect().left) / PX, w: base.width / PX, bt: td.style.borderTop, bb: td.style.borderBottom });
  }
  return { cels };
}

/** v0.6.324 (D-271): o pedaço que não se edita começa com a quebra de linha: depois do vão ela abria mais uma linha vazia */
export const comecaNaLinhaNova = (par, pos) => { const n = pos <= par.content.size ? par.nodeAt(pos) : null; return !!n && !n.isText && /^\n[^\n]/.test(String((n.attrs && n.attrs.texto) || '')); };
/* v0.6.324 (D-269): entre dois parágrafos da célula o navegador usa o maior dos espaços; com o vão no meio, passava a somar os dois */
const margemJunta = (el) => { const a = el && el.previousElementSibling; return a ? Math.max(0, Math.min(num(getComputedStyle(a).marginBottom), num(getComputedStyle(el).marginTop)) / PX) : 0; };

/** o corte da linha r: ini = a 1ª linha de texto de cada célula neste pedaço (null = do começo); sala = a altura que sobra na folha.
    → { h1, h2, fim, lugares } (h1 o pedaço que fica, h2 o que passa) ou null, se não dá para dividir aqui */
export function cortarLinha(doc, t, r, ini, sala, F) {
  const c = lerLinha(doc, t, r, F); if (!c) return null;
  const { h1, h2, fim } = escolher(c.cels, ini, sala) || {}; if (!fim) return null;
  const lugares = c.cels.map((x, q) => { const s = ini ? ini[q] : 0, e = fim[q], L = x.linhas; if (e >= L.length) return null; const u = L[e], f = s ? x.f1 : x.f0; return { k: x.k, j: u.j, alt: u.y1 - u.y0, sub: u.sub, tab: !!u.tab, pos: u.sub && !u.tab ? F.posDaLinha(doc, u.el, u.topo) : 0, desce: h1 + x.f1 - f - (u.y0 - L[s].y0) - (u.sub || u.tab ? 0 : margemJunta(u.el)) }; });
  const janelas = c.cels.map((x, q) => ({ resto: fim[q] < x.linhas.length ? x.linhas[fim[q]].y0 - x.linhas[0].y0 + x.f0 - x.f1 : Infinity })); /* quanto do texto da célula já ficou para trás, para o papel */
  return { h1, h2, fim, lugares, janelas, tracos: c.cels.map((x) => ({ x: x.x, w: x.w, bt: x.bt, bb: x.bb })) };
}
/** a conta do corte, só com números (sem tela): cels = [{ linhas: [{ y0, y1, j, sub, n }], f0, f1, pb }] */
export function escolher(cels, ini, sala) {
  const s = ini || cels.map(() => 0), alto = (x, a, e) => (e > a ? (a ? x.f1 : x.f0) + x.linhas[e - 1].y1 - x.linhas[a].y0 + x.pb + (e === x.linhas.length ? x.mb || 0 : 0) : x.f1 + x.pb);
  const fim = cels.map((x, q) => {
    const L = x.linhas; let e = s[q]; while (e < L.length && alto(x, s[q], e + 1) <= sala + 0.01) e++;
    if (e < L.length && e > s[q] && L[e].sub && L[e].n > 1) { if (L[e].n - L[e].sub === 1 && L[e].sub > 1 && e - 1 > s[q]) e--; if (L[e].sub === 1 && e - 1 > s[q]) e--; } /* viúva e órfã, como fora da tabela */
    return e;
  });
  if (cels.some((x, q) => s[q] < x.linhas.length && fim[q] === s[q]) || cels.every((x, q) => fim[q] >= x.linhas.length)) return null;
  return { fim, h1: Math.max(...cels.map((x, q) => alto(x, s[q], fim[q]))), h2: Math.max(...cels.map((x, q) => (fim[q] < x.linhas.length ? x.f1 + x.linhas[x.linhas.length - 1].y1 - x.linhas[fim[q]].y0 + x.pb + (x.mb || 0) : x.f1 + x.pb))) };
}

/** põe na tabela medida (m) os dois pedaços da linha q no lugar da linha inteira */
export function comPedacos(m, q, c) {
  const linhas = m.linhas.map((l, i) => (l.linha == null ? { ...l, linha: i } : l)), u = linhas[q];
  linhas.splice(q, 1, { ...u, altura: c.h1, fim: c.fim, ate: c }, { linha: u.linha, topo: u.topo, texto: '', altura: c.h2, ini: c.fim, corte: c }); return { ...m, linhas };
}
export const linhaReal = (m, q) => (m.linhas[q] && m.linhas[q].linha != null ? m.linhas[q].linha : q);

/** no papel: a cópia da tabela com as linhas divididas só do pedaço ped (cada célula do ini ao fim dela; lugares medidos em pt) */
export function recortarTabela(copia, m, ped) {
  const doc = copia.ownerDocument, feitas = new Set();
  for (const q of [ped.de, ped.ate - 1]) {
    const u = m.linhas[q]; if (!u || (!u.ini && !u.fim) || feitas.has(q)) continue; feitas.add(q); const tr = copia.rows[linhaReal(m, q)]; if (!tr) continue; tr.style.height = '';
    const de = u.corte && u.corte.janelas, ate = u.ate && u.ate.janelas;
    [...tr.children].filter((x) => x.hasAttribute('data-cel')).forEach((td, c) => {
      td.style.verticalAlign = 'top'; td.style.height = ''; const a = de ? de[c].resto : 0, b = ate ? ate[c].resto : null; if (!a && b == null) return; /* a = onde começa; b = onde acaba (a partir do alto do texto da célula) */
      const fora = doc.createElement('div'), dentro = doc.createElement('div'); while (td.firstChild) dentro.appendChild(td.firstChild); fora.style.cssText = `overflow:hidden;${b == null ? '' : `height:${Math.max(0, b - a)}pt`}`; dentro.style.cssText = `margin-top:${-a}pt;display:flow-root`; if (a === Infinity) dentro.style.display = 'none'; fora.appendChild(dentro); td.appendChild(fora);
    });
  }
}

/** no papel: a borda de baixo do pedaço que fica e a de cima do que continua: [{ x, w, y, b }] */
export function tracosNoPapel(m, ped) {
  const u = m.linhas[ped.de], v = m.linhas[ped.ate - 1], alto = m.linhas.slice(ped.de, ped.ate).reduce((s, l) => s + l.altura, 0), ok = (b) => b && !/none|hidden/.test(b);
  return [...(u && u.corte ? u.corte.tracos.map((t) => ({ ...t, y: 0, b: t.bt })) : []), ...(v && v.ate ? v.ate.tracos.map((t) => ({ ...t, y: alto, b: t.bb })) : [])].filter((t) => ok(t.b));
}

/** na tela: os vãos dentro das células (o texto que passa desce até a folha seguinte) e a faixa entre as folhas, sem a tabela */
export function decosDoCorte(doc, node, pos, r, c, D, chave) {
  const out = []; let p = pos + 1; for (let i = 0; i < r && i < node.childCount; i++) p += node.child(i).nodeSize; const linha = node.child(r); if (!linha) return out;
  linha.forEach((cel, off, k) => {
    const pC = p + 1 + off; out.push(Decoration.node(pC, pC + cel.nodeSize, { style: 'vertical-align:top' })); const l = c.lugares.find((x) => x && x.k === k); if (!l || l.j >= cel.childCount) return;
    let q = pC + 1; for (let i = 0; i < l.j; i++) q += cel.child(i).nodeSize; const filho = cel.child(l.j), h = l.desce + D - (l.sub && filho.type.name === 'paragrafo' && comecaNaLinhaNova(filho, l.pos) ? l.alt : 0), id = `${chave}:${k}:${h.toFixed(1)}`;
    const vao = (tag) => { const v = doc.createElement(tag); v.className = 'dc-vao'; v.setAttribute('contenteditable', 'false'); v.style.cssText = `display:${tag === 'tr' ? 'table-row' : 'block'};height:${h}pt;border:0`; return v; };
    if (l.tab && l.sub && filho.type.name === 'tabela') { q += 1; for (let i = 0; i < l.sub && i < filho.childCount; i++) q += filho.child(i).nodeSize; out.push(Decoration.widget(q, vao('tr'), { side: -1, key: id, ignoreSelection: true })); return; }
    if (l.sub && filho.type.name === 'paragrafo') out.push(Decoration.widget(q + 1 + l.pos, vao('span'), { side: -1, key: id, ignoreSelection: true })); else out.push(Decoration.widget(q, vao('div'), { side: -1, key: id, ignoreSelection: true }));
  });
  return out;
}
/** o recorte da tabela (as faixas [de, até] em pt, entre as folhas, não aparecem nem recebem clique) e os traços de cima e de baixo de cada corte, com o cabeçalho repetido */
export const mascara = (faixas) => { let a = -400; const ps = []; for (const [d, e] of [...faixas, [99999, 0]]) { ps.push(`-900pt ${a}pt`, `3000pt ${a}pt`, `3000pt ${d}pt`, `-900pt ${d}pt`); a = e; } return `;clip-path:polygon(${ps.join(',')})`; };
export function tracosDosCortes(doc, el, cortes, { x = 0, mt = 0, m = {} }) {
  const d = doc.createElement('div'); d.className = 'dc-cortes'; d.setAttribute('contenteditable', 'false'); d.setAttribute('aria-hidden', 'true'); d.style.cssText = `position:relative;height:0;left:${x}pt;z-index:1;pointer-events:none`;
  const ml = m.x != null ? m.x : num(el.style.marginLeft);
  for (const { de, ate, c, cab, altCab } of cortes) {
    for (const t of c.tracos) for (const [y, b] of [[de, t.bb], [ate, t.bt]]) if (b && !/none|hidden/.test(b)) { const l = doc.createElement('div'); l.style.cssText = `position:absolute;left:${ml + t.x}pt;top:${mt + y}pt;width:${t.w}pt;height:0;border-top:${b};margin-top:-0.4pt`; d.appendChild(l); }
    if (cab) { const t = el.cloneNode(true); [...t.rows].slice(cab).forEach((tr) => tr.remove()); t.style.position = 'absolute'; t.style.top = mt + ate - altCab + 'pt'; t.style.marginTop = '0'; t.style.left = ml + 'pt'; t.style.marginLeft = '0'; d.appendChild(t); }
  }
  return d;
}
