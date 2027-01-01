/* Vértice Docs · Documento (v0.6.280): os desenhos flutuantes na impressão e no PDF.
   Cada pedaço de parágrafo é recortado nas linhas dele; quando o parágrafo quebra de uma folha para a outra, o desenho preso a ele
   (caixa de texto, foto, forma) saía cortado na altura das linhas. Aqui ele sai inteiro, só na folha em que está preso.
   As contas precisam das folhas medidas: elas ficam na página, invisíveis, só enquanto se mede. */
import { ajustarCadeias } from './formasDoc.js'; import { ajustarPendentes, temPendentes } from './tabsDoc.js';

export function acertarFlutuantes(raiz) {
  const cortados = [...raiz.querySelectorAll('[data-cortado]')], cadeias = raiz.querySelector('[data-cadeia]');
  const tabs = temPendentes(raiz); if (!cortados.length && !cadeias && !tabs) return;
  const css = raiz.style.cssText;
  raiz.style.setProperty('display', 'block', 'important');
  raiz.style.position = 'fixed'; raiz.style.left = '-30000px'; raiz.style.top = '0'; raiz.style.visibility = 'hidden';
  try {
    if (tabs) ajustarPendentes(raiz); /* v0.6.326 (D-299): a tabulação centralizada ou à direita do cabeçalho e do rodapé saía no lugar padrão no papel e no PDF */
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

/** v0.6.324 (D-280): o degradê, a textura e o recorte do desenho são achados pelo nome (url(#nome)). A folha de imprimir é cópia da tela, com os mesmos nomes, e na
    impressão a tela está escondida: o navegador achava o nome na parte escondida e a forma saía sem cor nenhuma. Aqui as cópias ganham nomes só delas. */
let vez = 0;
export function nomesProprios(raiz) {
  const donos = [...raiz.querySelectorAll('svg [id]')]; if (!donos.length) return raiz; const suf = '-p' + ++vez, nomes = new Set(donos.map((d) => d.id)), troca = (v) => v.replace(/(url\(["']?#|^#)([^)"']+)/g, (t, a, n) => (nomes.has(n) ? a + n + suf : t));
  for (const d of donos) d.id += suf;
  for (const e of raiz.querySelectorAll('svg, svg *')) for (const at of [...e.attributes]) if (at.name !== 'id' && at.value.includes('#')) { const v = troca(at.value); if (v !== at.value) e.setAttributeNS(at.namespaceURI, at.name, v); }
  return raiz;
}
