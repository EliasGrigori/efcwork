/* Vértice Docs v0.6.276 (0.8.72): a lista dos arquivos do aparelho (as fichas), fora do App.jsx.
   A gravação de cada mudança troca só a ficha dela. Antes o app lia TODOS os arquivos do aparelho a cada mudança (com 300 arquivos, 120 MB). */
import { useCallback, useEffect, useRef, useState } from 'react';

export function usarLista(banco, avisar) {
  const [fichas, setFichas] = useState([]), [lendo, setLendo] = useState(true), mexeu = useRef(0), eu = useRef(null);
  const recarregar = useCallback(async () => {
    const vez = mexeu.current;
    try { const l = await banco.fichas(); if (mexeu.current !== vez) return eu.current(); /* gravou enquanto lia: lê de novo */ setFichas(l); } catch { avisar('Não foi possível ler os arquivos deste aparelho.', { ic: 'aviso' }); }
    setLendo(false); return undefined;
  }, [banco, avisar]);
  eu.current = recarregar;
  useEffect(() => { recarregar(); }, [recarregar]);
  useEffect(() => { const b = banco.backend; if (!b || !b.aoCorrigir) return undefined; b.aoCorrigir(() => eu.current()); return () => b.aoCorrigir(null); }, [banco]); /* v0.6.304: a conferência das fichas achou uma velha */
  const trocarFicha = useCallback((f) => { mexeu.current++; setFichas((l) => { const i = l.findIndex((x) => x.id === f.id); return i < 0 ? [...l, f] : l.map((x, k) => (k === i ? f : x)); }); }, []);
  /* o que outra aba fez aparece ao voltar para esta */
  useEffect(() => {
    let t = 0; const f = () => { if (document.visibilityState === 'visible' && Date.now() - t > 3000) { t = Date.now(); eu.current(); } };
    document.addEventListener('visibilitychange', f); addEventListener('focus', f); return () => { document.removeEventListener('visibilitychange', f); removeEventListener('focus', f); };
  }, []);
  return { fichas, lendo, recarregar, trocarFicha };
}
