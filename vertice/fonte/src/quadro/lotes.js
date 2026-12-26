/* Vértice Docs · Quadro (v0.6.264): quadro com muitos itens mais leve.
   Com milhares de post-its, cada passo do rolar fazia o navegador passar por todos, também pelos que estão longe da tela. Agora os itens
   ficam em lotes, por região do quadro, e só os lotes perto da tela são desenhados. A caixa do lote não existe para o desenho
   (display: contents): a posição e a ordem de quem fica na frente são as mesmas de antes. */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

export const MUITOS = 300, LADO_X = 1400, LADO_Y = 1000, FOLGA = 0.6; /* folga: quantas telas em volta também ficam desenhadas */

/** ordenados → [{ k, itens: [[it, i]], x1, y1, x2, y2 }]; base(id): o item sem o arrasto em andamento (o lote não muda no meio do gesto) */
export function emLotes(ordenados, base = null) {
  const m = new Map();
  ordenados.forEach((it, i) => {
    const b = (base && base(it.id)) || it, k = Math.floor((b.x + b.w / 2) / LADO_X) + ':' + Math.floor((b.y + b.h / 2) / LADO_Y);
    let l = m.get(k); if (!l) { l = { k, itens: [], x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity }; m.set(k, l); }
    l.itens.push([it, i]); l.x1 = Math.min(l.x1, it.x); l.y1 = Math.min(l.y1, it.y); l.x2 = Math.max(l.x2, it.x + it.w); l.y2 = Math.max(l.y2, it.y + it.h);
  });
  return [...m.values()];
}
/** o lote encosta na tela (com a folga)? view: { x, y, z }; area: { w, h } em pixels */
export function aVista(l, view, area, folga = FOLGA) {
  const fx = area.w * folga, fy = area.h * folga; return l.x1 * view.z + view.x < area.w + fx && l.x2 * view.z + view.x > -fx && l.y1 * view.z + view.y < area.h + fy && l.y2 * view.z + view.y > -fy;
}

/** desenha(it, i) → JSX do item. Devolve o que vai dentro do mundo do quadro. */
export function usarLotes({ ordenados, base, escolhidos, view, areaRef, ativo = true }) {
  const lotes = useMemo(() => (ordenados.length > MUITOS ? emLotes(ordenados, base) : null), [ordenados]); // eslint-disable-line react-hooks/exhaustive-deps
  /* ao abrir, primeiro os lotes da tela; os outros entram aos poucos, com a tela livre */
  const [montados, setMontados] = useState(() => new Set()), [tudo, setTudo] = useState(false);
  useEffect(() => {
    if (!lotes || tudo || !ativo) return undefined; const faltam = lotes.filter((l) => !montados.has(l.k)); if (!faltam.length) { setTudo(true); return undefined; }
    const t = setTimeout(() => { const n = new Set(montados); let q = 0; for (const l of faltam) { n.add(l.k); q += l.itens.length; if (q > 120) break; } setMontados(n); }, montados.size ? 12 : 60); return () => clearTimeout(t);
  }, [lotes, montados, tudo, ativo]);
  /* v0.6.271: no Kanban o quadro livre sai da página; ao voltar, os da tela vêm primeiro de novo (antes montava todos de uma vez) */
  useEffect(() => { if (!ativo) { setMontados(new Set()); setTudo(false); } }, [ativo]);
  const caixas = useRef(new Map()), refs = useRef(new Map());
  const refDe = (k) => { let f = refs.current.get(k); if (!f) { f = (el) => { if (el) caixas.current.set(k, el); else caixas.current.delete(k); }; refs.current.set(k, f); } return f; };
  useLayoutEffect(() => {
    const el = areaRef.current; if (!lotes || !el) return;
    const area = { w: el.clientWidth, h: el.clientHeight }, sel = escolhidos.length ? new Set(escolhidos) : null; if (!area.w) return;
    let novos = null;
    for (const l of lotes) { const cx = caixas.current.get(l.k); if (!cx) continue; const d = aVista(l, view, area) || (sel && l.itens.some(([it]) => sel.has(it.id))) ? 'contents' : 'none'; if (cx.style.display !== d) cx.style.display = d; if (d !== 'none' && !tudo && !montados.has(l.k)) (novos || (novos = new Set(montados))).add(l.k); }
    if (novos) setMontados(novos);
  }); /* a cada desenho: a conta é de poucas dezenas de lotes */
  return { lotes, refDe, pronto: (k) => tudo || montados.has(k), quais: tudo || montados };
}
