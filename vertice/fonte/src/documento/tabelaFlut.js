/* Vértice Docs · Documento (v0.6.322): a tabela do Word com o texto em volta (w:tblpPr, "Quebra automática de texto: Ao redor").
   Antes ela entrava na linha, sem texto do lado. Agora vira "float" do navegador: fica no lugar (esquerda, direita, centro ou a medida)
   e os parágrafos seguintes contornam pelo lado maior. Na tela, na medida e no papel. Sem lugar para o texto (menos de 2,5 cm), o texto
   vai por cima e por baixo. A sombra dela (e a da figura com texto em volta) também vale no papel: ver comSombra. */
const PX = 4 / 3;
const tw = (v) => Number(v) / 20, at = (x, n) => { const m = new RegExp('\\bw:' + n + '="([^"]*)"').exec(x); return m ? m[1] : null; };
export const MIN_LADO = 72;

/** o w:tblpPr da própria tabela (não o de uma tabela de dentro), ou null */
export function lerTblp(bruto) {
  const pr = /^\s*<w:tbl\b[^>]*>\s*(?:<w:bookmark(?:Start|End)\b[^>]*\/>\s*)*<w:tblPr\b[^>]*>([\s\S]*?)<\/w:tblPr>/.exec(bruto || ''), t = pr && /<w:tblpPr\b[^>]*>/.exec(pr[1]); if (!t) return null;
  const n = (k) => { const v = at(t[0], k); return v == null || !Number.isFinite(Number(v)) ? 0 : tw(v); };
  return { x: n('tblpX'), y: n('tblpY'), xs: at(t[0], 'tblpXSpec') || '', ys: at(t[0], 'tblpYSpec') || '', hv: at(t[0], 'horzAnchor') || 'text', vv: at(t[0], 'vertAnchor') || 'margin', dist: { l: n('leftFromText'), r: n('rightFromText'), t: n('topFromText'), b: n('bottomFromText') } };
}
/** presa à folha (ou à margem) na vertical: a posição vem da folha, não do parágrafo */
export const presaNaFolha = (t) => !!t && (t.vv !== 'text' || (!!t.ys && t.ys !== 'inline'));
/** a altura na folha (pt, do alto do papel) de uma tabela presa à folha */
export function yNaFolha(t, alto, pag) {
  const folha = t.vv === 'page', a = folha ? 0 : pag.cima, b = folha ? pag.altura : pag.altura - pag.baixo;
  if (t.ys === 'center') return (a + b - alto) / 2; if (t.ys === 'bottom' || t.ys === 'outside') return b - alto; if (t.ys === 'top' || t.ys === 'inside') return a;
  return a + t.y;
}
/** a distância da margem esquerda da coluna ao lado esquerdo da tabela (pt) */
export function xDaTabela(t, larg, col, pag, recuo = 0) {
  const folha = t.hv === 'page', a = folha ? -pag.esq : 0, w = folha ? pag.larguraPag || pag.largura + pag.esq + pag.dir : col;
  if (t.xs === 'right' || t.xs === 'outside') return a + w - larg; if (t.xs === 'center') return a + (w - larg) / 2; if (t.xs === 'left' || t.xs === 'inside') return a - (folha ? 0 : recuo);
  return a + t.x - (folha ? 0 : recuo);
}
/** de que lado o texto fica e quanto lugar tem: { lado: 'left' (a tabela à esquerda), cheia } */
export function ladoDoTexto(x, larg, col, dist) { const dir = col - x - larg - dist.r, esq = x - dist.l, lado = dir >= esq ? 'left' : 'right'; return { lado, cheia: Math.max(dir, esq) < MIN_LADO }; }

/** põe a tabela desenhada no lugar: muda o estilo dela e devolve { x, y, larg, alto } (y = da linha de cima até a tabela) */
export function flutuar(el, t, { y, larg, alto, col, x }) {
  const { lado, cheia } = ladoDoTexto(x, larg, col, t.dist), s = el.style, yy = Math.max(0, y), r = (v) => Math.round(v * 100) / 100;
  const cima = yy - t.dist.t > 0.5 ? r(yy - t.dist.t) : 0; /* o texto corre por cima: um calço sem largura desce a tabela (com margem, outra tabela no caminho era jogada para baixo) */
  s.cssFloat = lado; s.clear = lado; s.marginTop = r(yy - cima) + 'pt'; s.marginBottom = r(t.dist.b) + 'pt';
  if (lado === 'left') { s.marginLeft = r(x) + 'pt'; s.marginRight = r(cheia ? Math.max(0, col - x - larg) : t.dist.r) + 'pt'; } else { s.marginRight = r(col - x - larg) + 'pt'; s.marginLeft = r(cheia ? Math.max(0, x) : t.dist.l) + 'pt'; }
  return { x, y: yy, larg, alto, cima, lado };
}
/** o calço que desce a tabela solta até o lugar dela */
export function calcoDeCima(doc, s) { const c = doc.createElement('div'); c.className = 'dc-calco'; c.setAttribute('contenteditable', 'false'); c.style.cssText = `float:${s.lado};clear:${s.lado};width:0;height:${s.cima}pt`; return c; }

/** o que empurra o texto de um bloco medido na sombra de figuras e tabelas: [{ lado, larg, de, ate }] em pt, a partir do alto do bloco */
const SOMBRA = new WeakMap();
export function guardarSombra(el, caixa, flutuantes) {
  const c = caixa.getBoundingClientRect(), b = el.getBoundingClientRect(), l = [];
  for (const f of flutuantes) {
    if (f === el || el.contains(f) || !f.isConnected) continue; const q = f.getBoundingClientRect(), cs = getComputedStyle(f), px = (k) => parseFloat(cs[k]) || 0;
    const topo = q.top - px('marginTop'), ate = (q.bottom + px('marginBottom') - b.top) / PX; if (ate <= 0.5 || q.width === 0) continue;
    const lado = cs.cssFloat === 'right' ? 'right' : 'left', larg = (lado === 'left' ? q.right + px('marginRight') - c.left : c.right - (q.left - px('marginLeft'))) / PX; if (larg > 0.5) l.push({ de0: f, lado, larg, de: Math.max(0, (topo - b.top) / PX), ate });
  }
  if (l.length) SOMBRA.set(el, l); return l;
}
/** os calços invisíveis que fazem o bloco sozinho (no papel, ou medido de novo) quebrar as linhas como na sombra */
export function comSombra(doc, medido, el, onde) {
  for (const s of SOMBRA.get(medido) || []) { if (s.de > 0.5) onde.appendChild(calcoDeCima(doc, { lado: s.lado, cima: s.de.toFixed(2) })); const c = doc.createElement('div'); c.className = 'dc-calco'; c.style.cssText = `float:${s.lado};${s.de > 0.5 ? `clear:${s.lado};` : ''}width:${s.larg.toFixed(2)}pt;height:${(s.ate - Math.max(0, s.de > 0.5 ? s.de : 0)).toFixed(2)}pt`; onde.appendChild(c); }
  onde.appendChild(el); return onde;
}
/** o 1º bloco medido na sombra de uma figura (ou tabela) que ficou em outra folha, ou null */
export function foraDaSombra(folhas, medidas, ja) {
  const comS = medidas.filter((m) => m.el && SOMBRA.has(m.el) && !ja.has(m.i)); if (!comS.length) return null; const onde = new Map(); folhas.forEach((fl, k) => fl.forEach((p) => { if (!onde.has(p.bloco)) onde.set(p.bloco, k); }));
  for (const m of comS) for (const s of SOMBRA.get(m.el)) { const dono = medidas.find((x) => x.el && (x.el === s.de0 || x.el.contains(s.de0))); if (dono && onde.get(dono.i) !== onde.get(m.i)) return m.i; }
  return null;
}
export const temSombra = (el) => SOMBRA.has(el);
