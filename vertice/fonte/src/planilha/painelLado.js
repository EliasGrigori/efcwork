/* Vértice Docs v0.6.220 (0.8.18a, V218-S1): "Formatar gráfico" e "Formatar forma" como painel ao lado da planilha, no PC.
   Inserir fica só com o essencial (sem rolar por dentro); o resto vai para o painel, com as partes recolhíveis (clique no
   título da parte, ou Enter/Espaço com o foco nele), como as seções do painel Formatar do Excel. */
import { useEffect } from 'react';

const SEL = '.rg-cartao > .rg-cab:first-child';
function preparar(cab) {
  if (cab.dataset.recolher) return;
  cab.dataset.recolher = '1';
  cab.setAttribute('role', 'button'); cab.tabIndex = 0;
  cab.setAttribute('aria-expanded', cab.parentElement.classList.contains('rg-recolhido') ? 'false' : 'true');
}
function alternar(cab) {
  const s = cab.parentElement; const fechar = !s.classList.contains('rg-recolhido');
  s.classList.toggle('rg-recolhido', fechar); cab.setAttribute('aria-expanded', fechar ? 'false' : 'true');
}

/** Liga o recolher nas partes (cartões) dentro de raiz.current quando ativo. */
export function usarRecolher(raiz, ativo) {
  useEffect(() => {
    const r = raiz.current; if (!ativo || !r) return undefined;
    const tudo = () => r.querySelectorAll(SEL).forEach(preparar);
    tudo();
    const ob = new MutationObserver(tudo); ob.observe(r, { childList: true, subtree: true });
    const clique = (ev) => {
      const cab = ev.target.closest && ev.target.closest(SEL);
      if (!cab || !r.contains(cab) || ev.target.closest('button, input, select, textarea, a, label') !== null && ev.target.closest('button, input, select, textarea, a, label') !== cab) return;
      alternar(cab);
    };
    const tecla = (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches(SEL)) { ev.preventDefault(); alternar(ev.target); } };
    r.addEventListener('click', clique); r.addEventListener('keydown', tecla);
    return () => { ob.disconnect(); r.removeEventListener('click', clique); r.removeEventListener('keydown', tecla); };
  }, [ativo]); // eslint-disable-line react-hooks/exhaustive-deps
}
