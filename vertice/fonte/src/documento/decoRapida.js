/* Vértice Docs · Documento (v0.6.262): enfeites da tela (margens, números, vãos entre folhas) sem conta ao quadrado.
   O prosemirror-view guarda um enfeite por parágrafo no nível do documento. A cada tecla ele perguntava, para cada parágrafo, por TODOS
   os enfeites (2 mil parágrafos × 2 mil enfeites), e ao criar o conjunto passava a lista inteira por cada parágrafo. Aqui:
   - forChild: quando nenhum enfeite do nível é de texto (o caso comum), não há o que procurar na lista;
   - criarDecos: o mesmo resultado de DecorationSet.create, com a lista em ordem e uma passada só. */
import { DecorationSet } from 'prosemirror-view';

const TI = new WeakMap(); /* conjunto → tem enfeite de texto no próprio nível? (o conjunto nunca muda depois de criado) */
const temDeTexto = (s) => { let v = TI.get(s); if (v === undefined) { v = s.local.some((d) => d.inline); TI.set(s, v); } return v; };
const original = DecorationSet.prototype.forChild;
if (!original.rapida) {
  const nova = function forChild(offset, node) {
    if (this.local.length < 16 || node.isLeaf || temDeTexto(this)) return original.call(this, offset, node);
    const c = this.children;
    let lo = 0, hi = c.length / 3;
    while (lo < hi) { const m = (lo + hi) >>> 1, x = c[m * 3]; if (x === offset) return c[m * 3 + 2]; if (x < offset) lo = m + 1; else hi = m; }
    return DecorationSet.empty;
  };
  nova.rapida = true;
  DecorationSet.prototype.forChild = nova;
}

const porPos = (a, b) => a.from - b.from || a.to - b.to;
/** O mesmo que DecorationSet.create(doc, decos), numa passada só. */
export function criarDecos(doc, decos) {
  if (decos.length < 32 || doc.childCount < 32) return DecorationSet.create(doc, decos);
  const ord = decos.map((d, i) => [d, i]).sort((a, b) => a[0].from - b[0].from || a[1] - b[1]).map((x) => x[0]);
  const nivel = [], filhos = [], ini = new Map(); /* ini: começo de cada filho → tamanho (para conferir o enfeite de nó) */
  let k = 0;
  doc.forEach((n, off) => {
    const fim = off + n.nodeSize;
    ini.set(off, n);
    let dentro = null;
    while (k < ord.length && ord[k].from < fim) {
      const d = ord[k++];
      if (!n.isLeaf && d.from > off && d.to < fim) (dentro || (dentro = [])).push(d.copy(d.from - off - 1, d.to - off - 1));
      else nivel.push(d);
    }
    if (dentro) { const s = DecorationSet.create(n, dentro); if (s !== DecorationSet.empty) filhos.push(off, fim, s); }
  });
  while (k < ord.length) nivel.push(ord[k++]);
  /* o enfeite de nó só vale quando cobre o nó inteiro; os de texto e as marcas passam */
  const locais = nivel.filter((d) => { if (d.widget) return true; if (d.inline) return d.from < d.to; const n = ini.get(d.from); return !!n && !n.isText && d.from + n.nodeSize === d.to; }).sort(porPos);
  return locais.length || filhos.length ? new DecorationSet(locais, filhos) : DecorationSet.empty;
}
