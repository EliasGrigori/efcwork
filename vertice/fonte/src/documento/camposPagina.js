/* Vértice Docs · Documento (v0.6.173, 0.8.2b): número de página do Word no cabeçalho e no rodapé.
   O Word grava "Página X de Y" como campo composto (fldChar begin, instrText PAGE, separate, o número guardado, end); o Vértice só
   trocava o número no campo simples (fldSimple), então o rodapé de um Word mostrava sempre o número guardado ("Página 1 de 1").
   Aqui cada trecho do parágrafo ganha o seu papel: 'pagina' ou 'total' (o 1.º trecho do resultado vira o número da folha),
   'oculto' (o resto do resultado guardado) e 'paginaFim'/'totalFim' (campo sem resultado guardado: o número entra no fim). */
const RE_PECA = /<w:fldChar\b[^>]*w:fldCharType="(begin|separate|end)"[^>]*\/?>|<w:instrText\b[^>]*>([^<]*)<\/w:instrText>/g;
const tipoDe = (instr) => (/^\s*PAGE\b/i.test(instr) ? 'pagina' : /^\s*(NUMPAGES|SECTIONPAGES)\b/i.test(instr) ? 'total' : null);

/** v0.6.285 (Grok 173.O2): o formato pedido no próprio campo (PAGE \\* ROMAN, \\* alphabetic...); null = o da seção */
export const formatoDoCampo = (instr) => { const m = /\\\*\s*(roman|alphabetic|arabic)\b/i.exec(String(instr || '')); if (!m) return null; const n = m[1].toLowerCase(), alto = m[1][0] !== m[1][0].toLowerCase(); return n === 'arabic' ? 'decimal' : (alto ? 'upper' : 'lower') + (n === 'roman' ? 'Roman' : 'Letter'); };

/** itens = os trechos do parágrafo ({ tipo: 'texto', texto } ou { tipo: 'ilha', bruto }); devolve Map índice → papel */
export function camposDePagina(itens) {
  const papel = new Map(), pilha = []; papel.fmt = new Map(); papel.sec = new Set() /* v0.6.326 (D-295): os que são o total da seção */; const anota = (i, f) => { if (/^\s*SECTIONPAGES\b/i.test(f.instr)) papel.sec.add(i); const x = formatoDoCampo(f.instr); if (x) papel.fmt.set(i, x); };
  (itens || []).forEach((it, i) => {
    const topo = pilha[pilha.length - 1];
    if (it.tipo === 'texto') {
      if (topo && topo.sep && topo.tipo && pilha.length === 1) { papel.set(i, topo.usado ? 'oculto' : topo.tipo); anota(i, topo); topo.usado = true; }
      return;
    }
    const b = it.bruto || '';
    if (!b.includes('w:fldChar') && !b.includes('w:instrText')) return;
    RE_PECA.lastIndex = 0; let m;
    while ((m = RE_PECA.exec(b))) {
      const c = pilha[pilha.length - 1];
      if (m[1] === 'begin') pilha.push({ instr: '', sep: false, tipo: null, usado: false });
      else if (m[1] === 'separate') { if (c) { c.sep = true; c.tipo = tipoDe(c.instr); } }
      else if (m[1] === 'end') { const f = pilha.pop(); if (f && !f.sep) f.tipo = tipoDe(f.instr); if (f && f.tipo && !f.usado && !pilha.length) { papel.set(i, f.tipo + 'Fim'); anota(i, f); } }
      else if (m[2] != null && c) c.instr += m[2];
    }
  });
  return papel;
}
