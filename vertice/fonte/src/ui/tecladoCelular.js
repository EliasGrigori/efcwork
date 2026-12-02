/* Vértice Docs v0.6.103 (item 10 do pacote de 01/12): tirado do App.jsx sem mudar o código. */
import { useEffect } from 'react';

export function usarTecladoDoCelular() {
  /* Teclado do celular: o app acompanha a parte da tela que sobra (visualViewport) e a página não sobe,
     para a célula que está sendo digitada continuar à vista. */
  useEffect(() => {
    const vv = window.visualViewport;
    if (!vv) return undefined;
    const ajustar = () => {
      const r = document.documentElement;
      const encolheu = vv.scale <= 1.01 && window.innerHeight - vv.height > 80;
      if (encolheu) { r.style.setProperty('--vvh', Math.round(vv.height) + 'px'); if (window.scrollY || vv.offsetTop) window.scrollTo(0, 0); }
      else r.style.removeProperty('--vvh');
    };
    vv.addEventListener('resize', ajustar);
    vv.addEventListener('scroll', ajustar);
    ajustar();
    return () => { vv.removeEventListener('resize', ajustar); vv.removeEventListener('scroll', ajustar); document.documentElement.style.removeProperty('--vvh'); };
  }, []);
}
