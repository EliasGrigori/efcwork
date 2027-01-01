/* Vértice Docs · Documento (v0.6.165, 0.8.0a): a equação dentro do editor (vista do nó-ilha m:oMath ou m:oMathPara).
   Escolhida (um clique), ganha a caixa cinza do Word, o cursor dentro e a aba Equação; a edição (equacaoEditar.js) só carrega
   na primeira vez. Enquanto edita, os cliques e as teclas dentro dela são da equação, não do texto. */
import { elementoEquacao, mmlDaEquacao, ehEquacaoXml } from './equacaoMml.js';
import { lerEquacao } from './equacaoModelo.js';

let modulo = null;
export const carregarEdicao = () => modulo || (modulo = import('./equacaoEditar.js'));
const ativa = { dom: null }; /* a vista que está sendo editada (equacaoEditar.js liga e desliga) */
/** v0.6.166: o que a faixa mostra da equação aberta (Texto Normal ligado, equação numerada) */
export const estadoEq = { normal: false, numerada: false };
/** v0.6.166: o formato linear escolhido em Conversões (Unicode ou LaTeX), guardado neste aparelho como no Word */
export function formatoEq(novo) {
  try { if (novo) localStorage.setItem('efcdocs-eq-formato', novo); return localStorage.getItem('efcdocs-eq-formato') === 'latex' ? 'latex' : 'unicode'; } catch { return novo || 'unicode'; }
}
export const marcarAtiva = (dom) => { ativa.dom = dom; };
/** devolve o foco para a equação aberta (depois de fechar o menu dela) */
export const focarEquacao = () => (ativa.dom && modulo ? modulo.then((m) => m.focarSessao()) : null);

/** a vista do ProseMirror para a equação; ctx = o ctx do editor (aviso, janela, comandos) */
export function vistaEquacao(doc, node, view, getPos, ctx) {
  const dom = doc.createElement('span');
  dom.className = 'dc-eq-vista';
  dom.setAttribute('contenteditable', 'false');
  let el = null, clique = null;
  const desenhar = () => {
    const eq = lerEquacao(node.attrs.bruto);
    dom.style.cssText = 'position:relative;' + (eq.para ? 'display:block' : 'display:inline-block;vertical-align:baseline');
    dom.classList.toggle('dc-eq-bloco', !!eq.para);
    if (!el) { el = elementoEquacao(doc, node.attrs.bruto); dom.prepend(el); return; }
    el.className = 'dc-eq' + (eq.para ? ' dc-eq-exib' : '');
    el.setAttribute('data-eq', eq.para ? 'exibicao' : 'linha');
    el.style.cssText = eq.para ? 'display:block;padding:0.2em 0' : '';
    el.innerHTML = mmlDaEquacao(eq);
  };
  desenhar();
  dom.addEventListener('mousedown', (ev) => { clique = { x: ev.clientX, y: ev.clientY, shift: ev.shiftKey }; if (ativa.dom === dom) carregarEdicao().then((m) => m.clicar(dom, ev)); }, true);
  dom.addEventListener('contextmenu', (ev) => { if (ativa.dom !== dom) return; ev.preventDefault(); carregarEdicao().then((m) => m.menu(dom, { x: ev.clientX, y: ev.clientY })); });
  return {
    dom,
    update(n2) {
      if (n2.type !== node.type || !ehEquacaoXml(n2.attrs.bruto)) return false;
      const mudou = n2.attrs.bruto !== node.attrs.bruto;
      node = n2;
      if (mudou) { desenhar(); if (ativa.dom === dom) carregarEdicao().then((m) => m.mudouDeFora(dom, n2.attrs.bruto)); }
      return true;
    },
    selectNode() {
      dom.classList.add('dc-eq-sel');
      if (!view.editable) return;
      const c = clique; clique = null;
      carregarEdicao().then((m) => m.abrir({ view, getPos, dom, doc, clique: c, ctx }));
    },
    deselectNode() { dom.classList.remove('dc-eq-sel'); if (ativa.dom === dom) carregarEdicao().then((m) => m.talvezFechar(dom)); },
    /* editando, o que acontece dentro da equação é dela (o ProseMirror não mexe) */
    stopEvent: (ev) => ativa.dom === dom && !/^(drag|drop)/.test(ev.type),
    ignoreMutation: () => true,
    destroy() { if (ativa.dom === dom) carregarEdicao().then((m) => m.talvezFechar(dom)); },
  };
}
