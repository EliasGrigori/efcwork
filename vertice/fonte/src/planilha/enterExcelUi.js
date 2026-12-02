/* v0.6.88: liga as contas de enterSelecao.js à grade. Fica fora do Planilha.jsx (a auditoria pede que os arquivos grandes não cresçam).
   Devolve andarTecla(dl, dc, tab): Enter (dl ±1) e Tab (dc ±1, tab = true) como no Excel. */
import { useEffect, useRef } from 'react';
import { andaDentro, proximaNaSelecao, marcarTab, colunasDeVolta } from './enterSelecao.js';

export function usarEnterExcel({ sel, setSel, andar, tv, mescla, linhas, colunas, mostrarCelula }) {
  const tabRef = useRef(null);
  /* a marca do Tab só vale enquanto a célula ativa for a que o último Tab deixou (clique, seta ou caixa de nome apagam) */
  useEffect(() => {
    const t = tabRef.current; if (!t) return;
    if (t.mexeu && Date.now() - t.mexeu < 800) { t.mexeu = 0; t.chegou = { l: sel.ativa.l, c: sel.ativa.c }; }
    else if (!t.chegou || t.chegou.l !== sel.ativa.l || t.chegou.c !== sel.ativa.c) tabRef.current = null;
  }, [sel.ativa.l, sel.ativa.c]);
  return (dl, dc, tab = false) => {
    if (andaDentro(sel.faixas, sel.ativa, mescla(sel.ativa.l, sel.ativa.c))) {
      const a = proximaNaSelecao(sel.faixas, sel.ativa, dl, dc, (l, c) => !!linhas.tam(l) && !!colunas.tam(c));
      if (a) { setSel({ ativa: a, faixas: sel.faixas }); mostrarCelula(a.l, a.c); }
      return;
    }
    if (tab) { tabRef.current = { ...marcarTab(tabRef.current, sel.ativa), mexeu: Date.now() }; if (!tv.aoTab(sel.ativa.l, sel.ativa.c, dc < 0)) andar(0, dc); return; }
    const volta = dl ? colunasDeVolta(tabRef.current, sel.ativa) : null;
    tabRef.current = null; andar(dl, volta || 0);
  };
}
