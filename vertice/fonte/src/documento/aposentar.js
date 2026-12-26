/* Vértice Docs v0.6.277 — a vista do editor que já saiu da tela: quem ainda a tem na mão (um relógio, um painel fechando) não derruba o app. */
export function aposentar(view) {
  view.destroy();
  for (const k of ['dispatch', 'focus', 'updateState', 'setProps']) view[k] = () => {};
  view.nodeDOM = () => null;
}
