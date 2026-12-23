/* Vértice Docs v0.6.229 — o Voltar do celular (e do navegador) fecha primeiro o que está aberto por cima (janela, menu lateral),
   em vez de sair do arquivo ou do Vértice. Vale fora e dentro do Cwork.
   Como: ao abrir a primeira camada entra um passo no histórico com o MESMO endereço (estado { vtCamada: 1 }). Voltar cai no passo de
   antes, com o mesmo endereço: fecha a camada de cima. Quem fecha pelo X ou pelo Esc deixa o passo lá (tirar na hora brigaria com
   um endereço novo aberto em seguida); quando a pessoa voltar por ele sem nada aberto, ele é pulado sozinho. */
const camadas = [];
let ouvindo = false, atual = null, endereco = '';
const ehCamada = (s) => !!(s && s.vtCamada);
const marcar = () => { atual = history.state; endereco = location.href; };
function por() {
  if (ehCamada(history.state)) { marcar(); return; }
  try { history.pushState({ vtCamada: 1 }, '', location.href); } catch { /* sem histórico: o Voltar segue como antes */ }
  marcar();
}
function aoAndar() {
  const antes = atual, de = endereco; marcar();
  if (location.href !== de || !ehCamada(antes) || ehCamada(atual)) return; /* foi para outro endereço, ou não saiu de um passo nosso */
  if (!camadas.length) { history.back(); return; } /* passo que sobrou de uma janela já fechada: pula */
  camadas[camadas.length - 1].fechar();
  setTimeout(() => { if (camadas.length) por(); }, 0); /* ainda há outra por baixo (ou a janela perguntou antes de fechar) */
}
/** Anota uma camada aberta. Devolve a função que a tira da lista. */
export function abrirCamada(fechar) {
  if (typeof window === 'undefined' || !window.history || !history.pushState) return () => {};
  if (!ouvindo) { ouvindo = true; addEventListener('popstate', aoAndar); }
  const item = { fechar }; camadas.push(item); por();
  return () => { const i = camadas.indexOf(item); if (i >= 0) camadas.splice(i, 1); };
}

/** v0.6.229: chama f antes de a tela do arquivo id sair: outro endereço (lista, Voltar), página fechada ou recarregada e, se esconder,
    app escondido. Usa o popstate porque ele chega antes do hashchange, que é quem troca a tela (medido no Chrome). Devolve o desligar. */
export function antesDeSair(id, f, esconder = () => true) {
  const doArquivo = () => { const h = location.hash; return h === '#/arq/' + id || h.startsWith('#/arq/' + id + '/'); };
  const troca = () => { if (!doArquivo()) f(); }, some = () => { if (document.visibilityState === 'hidden' && esconder()) f(); }, fecha = () => f();
  addEventListener('popstate', troca); addEventListener('pagehide', fecha); document.addEventListener('visibilitychange', some);
  return () => { removeEventListener('popstate', troca); removeEventListener('pagehide', fecha); document.removeEventListener('visibilitychange', some); };
}
