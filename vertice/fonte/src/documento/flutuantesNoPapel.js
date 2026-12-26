/* Vértice Docs · Documento (v0.6.280): os desenhos flutuantes na impressão e no PDF.
   Cada pedaço de parágrafo é recortado nas linhas dele; quando o parágrafo quebra de uma folha para a outra, o desenho preso a ele
   (caixa de texto, foto, forma) saía cortado na altura das linhas. Aqui ele sai inteiro, só na folha em que está preso.
   As contas precisam das folhas medidas: elas ficam na página, invisíveis, só enquanto se mede. */
import { ajustarCadeias } from './formasDoc.js';

export function acertarFlutuantes(raiz) {
  const cortados = [...raiz.querySelectorAll('[data-cortado]')], cadeias = raiz.querySelector('[data-cadeia]');
  if (!cortados.length && !cadeias) return;
  const css = raiz.style.cssText;
  raiz.style.setProperty('display', 'block', 'important');
  raiz.style.position = 'fixed'; raiz.style.left = '-30000px'; raiz.style.top = '0'; raiz.style.visibility = 'hidden';
  try {
    for (const ped of cortados) {
      const r = ped.getBoundingClientRect(), anc = [...ped.querySelectorAll('.dc-ancora')].filter((a) => a.firstElementChild && !a.parentElement.closest('.dc-ancora'));
      const aqui = anc.map((a) => { const y = a.firstElementChild.getBoundingClientRect().top, q = ped.getAttribute('data-cortado'); return (q === 'ini' || y >= r.top - 1) && (q === 'fim' || y < r.bottom - 1); }); /* a folha em que o desenho começa */
      if (aqui.some(Boolean)) {
        const novo = ped.cloneNode(true); novo.style.overflow = 'visible'; novo.style.visibility = 'hidden'; novo.setAttribute('data-soltos', ''); novo.setAttribute('aria-hidden', 'true');
        [...novo.querySelectorAll('.dc-ancora')].filter((a) => a.firstElementChild && !a.parentElement.closest('.dc-ancora')).forEach((a, i) => { if (aqui[i]) a.style.visibility = 'visible'; else a.remove(); });
        ped.after(novo);
      }
      for (const a of anc) a.style.visibility = 'hidden';
    }
    if (cadeias) ajustarCadeias(raiz.ownerDocument);
  } finally { raiz.style.cssText = css; }
}
