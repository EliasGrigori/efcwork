/* Vértice Docs · Documento (v0.6.113, 1ª parte da v0.7.1): a tabela editável na tela fica igual à tabela medida.
   A medida (paginar.js › tabelaDoc.js) desenha a tabela fora da tela a partir do XML; aqui os estilos dessa tabela medida
   (largura, bordas, margens, fundo, altura das linhas, células juntas e o formato de cada parágrafo) vão para os nós
   do ProseMirror como enfeites (decorações). Assim as linhas da tela têm a mesma altura que a paginação usou. */
import { Decoration } from 'prosemirror-view';

/** os enfeites de um parágrafo a partir do parágrafo medido (formato, recuo, linha e o número da lista) */
function doParagrafo(pe) {
  const a = { style: pe.style.cssText };
  const mk = pe.querySelector(':scope > [data-marcador]');
  const t = mk && mk.firstChild;
  if (t) {
    a['data-marcador'] = t.textContent;
    const s = t.style || {};
    a.style += `;--dc-mw:${mk.style.minWidth || '18pt'}` + (s.fontFamily ? `;--dc-mf:${s.fontFamily.replace(/;/g, '')}` : '') + (s.fontSize ? `;--dc-ms:${s.fontSize}` : '')
      + (s.fontWeight ? `;--dc-mb:${s.fontWeight}` : '') + (s.fontStyle ? `;--dc-mi:${s.fontStyle}` : '') + (s.color ? `;--dc-mc:${s.color}` : '');
  }
  return a;
}

/** enfeites das linhas, células e parágrafos da tabela que começa em pos (el: a tabela medida).
    v0.6.172 (0.8.2a): a mesma tabela (o mesmo nó e a mesma medida) reaproveita a conta; só as posições andam */
const GUARDADO = new WeakMap();
export function decosDaTabela(node, pos, el) {
  const g = GUARDADO.get(node);
  const dec = ([a, b, at, naLinha]) => (naLinha ? Decoration.inline(pos + a, pos + b, at) : b === 'vao' ? Decoration.widget(pos + a, (v) => { const td = v.dom.ownerDocument.createElement('td'); td.className = 'dc-vao-ini'; td.colSpan = at; td.setAttribute('contenteditable', 'false'); return td; }, { side: -1, ignoreSelection: true, key: 'vao' + at }) : Decoration.node(pos + a, pos + b, at));
  if (g && g.el === el) return g.specs.map(dec);
  const specs = calcularDecos(node, el);
  GUARDADO.set(node, { el, specs });
  return specs.map(dec);
}
function calcularDecos(node, el) {
  const out = [], pos = 0;
  const linhas = el && el.rows ? el.rows : [];
  node.forEach((linha, offL, i) => {
    const pL = pos + 1 + offL, tr = linhas[i];
    if (tr && tr.style.cssText) out.push([pL, pL + linha.nodeSize, { style: tr.style.cssText }]);
    const vao = tr && tr.querySelector(':scope > td.dc-vao-ini'); if (vao) out.push([pL + 1, 'vao', vao.colSpan]); /* v0.6.293 */
    linha.forEach((cel, offC, k) => {
      const pC = pL + 1 + offC;
      const td = tr && tr.querySelector(`:scope > td[data-cel="${i}:${k}"]`);
      /* célula que continua a de cima (vMerge): a de cima ocupa o lugar dela (rowspan) */
      if (!td) { out.push([pC, pC + cel.nodeSize, { style: 'display:none' }]); return; }
      const a = { style: td.style.cssText };
      /* v0.6.123: os lados sem borda, para Exibir Linhas de Grade desenhar só neles (como no Word) */
      const sem = [['t', 'Top'], ['b', 'Bottom'], ['l', 'Left'], ['r', 'Right']].filter(([, l]) => { const s = td.style['border' + l + 'Style']; return !s || s === 'none' || s === 'hidden' || parseFloat(td.style['border' + l + 'Width']) === 0; }).map(([k]) => k).join(' ');
      if (sem) a['data-sem'] = sem;
      if (td.colSpan > 1) a.colspan = String(td.colSpan);
      if (td.rowSpan > 1) a.rowspan = String(td.rowSpan);
      out.push([pC, pC + cel.nodeSize, a]);
      cel.forEach((par, offP, j) => {
        if (par.type.name === 'tabela') { /* v0.6.236: a tabela de dentro, do mesmo jeito */
          const te = td.querySelector(`:scope > table[data-f="${j}"], :scope > div > table[data-f="${j}"]`), p0 = pC + 1 + offP; if (!te) return;
          out.push([p0, p0 + par.nodeSize, { style: te.style.cssText }]); for (const [a, b, at, nl] of calcularDecos(par, te)) out.push([p0 + a, b === 'vao' ? b : p0 + b, at, nl]); return;
        }
        if (par.type.name !== 'paragrafo') return;
        const pe = td.querySelector(`:scope > [data-f="${j}"], :scope > div > [data-f="${j}"]`);
        const risco = pe && pe.getAttribute('data-risco'), pP = pC + 1 + offP; /* v0.6.326 (D-300): o sublinhado e o riscado do estilo, na célula: no texto que não tem formato próprio */
        if (risco) par.forEach((t, o) => { if (t.isText && !t.marks.some((x) => x.type.name === 'formato')) out.push([pP + 1 + o, pP + 1 + o + t.nodeSize, { style: risco }, true]); });
        if (pe) out.push([pC + 1 + offP, pC + 1 + offP + par.nodeSize, pe.hasAttribute('data-some') ? { ...doParagrafo(pe), class: 'dc-p-some' } /* v0.6.324 (D-282): o texto excluído (ou oculto) da célula não deixa uma linha vazia na tela: a linha excluída da tabela some, como no papel */ : doParagrafo(pe)]);
      });
    });
  });
  return out;
}

/** o vão de fim de folha antes da linha "linha" da tabela (a linha seguinte começa no alto da próxima folha) */
export function vaoNaTabela(doc, node, pos, linha, altura, chave) {
  let p = pos + 1;
  for (let i = 0; i < linha && i < node.childCount; i++) p += node.child(i).nodeSize;
  const tr = doc.createElement('tr');
  tr.className = 'dc-vao'; tr.setAttribute('contenteditable', 'false'); tr.style.cssText = `height:${altura}pt;border:0`;
  return Decoration.widget(p, tr, { side: -1, key: chave, ignoreSelection: true });
}

/** v0.6.118: as linhas de cabeçalho (Repetir Linhas de Cabeçalho) desenhadas de novo depois do vão, só para ver (cópia da tabela medida) */
export function cabecalhoNaTabela(node, pos, linha, el, n, chave) {
  let p = pos + 1;
  for (let i = 0; i < linha && i < node.childCount; i++) p += node.child(i).nodeSize;
  return [...el.rows].slice(0, n).map((tr, k) => {
    const c = tr.cloneNode(true);
    c.classList.add('dc-cab-rep'); c.setAttribute('contenteditable', 'false'); c.setAttribute('aria-hidden', 'true');
    return Decoration.widget(p, c, { side: -1 + (k + 1) * 0.001, key: chave + ':' + k + ':' + c.textContent.length, ignoreSelection: true });
  });
}
