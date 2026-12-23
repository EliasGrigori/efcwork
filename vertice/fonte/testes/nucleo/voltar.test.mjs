/* v0.6.229: o Voltar fecha a camada de cima antes de sair; passo que sobrou é pulado. Histórico de mentira, sem navegador. */
import test from 'node:test';
import assert from 'node:assert/strict';
function mundo() {
  const ouv = {}, pilha = [{ s: null, u: 'x#/lista' }, { s: null, u: 'x#/arq/a1' }]; let i = 1;
  const soa = (t) => (ouv[t] || []).slice().forEach((f) => f({ type: t }));
  globalThis.window = globalThis; globalThis.addEventListener = (t, f) => { (ouv[t] = ouv[t] || []).push(f); }; globalThis.removeEventListener = (t, f) => { ouv[t] = (ouv[t] || []).filter((x) => x !== f); };
  globalThis.document = { visibilityState: 'visible', addEventListener: globalThis.addEventListener, removeEventListener: globalThis.removeEventListener };
  Object.defineProperty(globalThis, 'location', { configurable: true, value: { get href() { return pilha[i].u; }, get hash() { return pilha[i].u.slice(1); } } });
  Object.defineProperty(globalThis, 'history', { configurable: true, value: { get state() { return pilha[i].s; }, pushState(s, _t, u) { pilha.length = i + 1; pilha.push({ s, u }); i++; }, back() { if (i > 0) { i--; soa('popstate'); } } } });
  return { onde: () => pilha[i].u, ir: (u) => { pilha.length = i + 1; pilha.push({ s: null, u }); i++; soa('popstate'); }, soa, passos: () => pilha.length };
}
const m = mundo(), { abrirCamada, antesDeSair } = await import('../../src/nucleo/voltar.js'), espera = () => new Promise((r) => setTimeout(r, 5));
test('voltar fecha a de cima; duas camadas fecham uma por vez; depois sai do arquivo', async () => {
  const f = []; let a, b; a = abrirCamada(() => { f.push('a'); a(); }); b = abrirCamada(() => { f.push('b'); b(); });
  history.back(); await espera(); assert.deepEqual([f, m.onde()], [['b'], 'x#/arq/a1']); history.back(); await espera(); assert.deepEqual([f, m.onde()], [['b', 'a'], 'x#/arq/a1']);
  history.back(); assert.equal(m.onde(), 'x#/lista'); m.ir('x#/arq/a1');
});
test('fechada pelo X: um Voltar só sai; abrir várias vezes não empilha passos; janela que pergunta antes continua aberta', async () => {
  const n = m.passos(); for (let k = 0; k < 5; k++) abrirCamada(() => {})(); assert.equal(m.passos(), n + 1); history.back(); assert.equal(m.onde(), 'x#/lista'); m.ir('x#/arq/a1');
  let vezes = 0; const tira = abrirCamada(() => { vezes++; }); history.back(); await espera(); history.back(); await espera(); assert.deepEqual([vezes, m.onde()], [2, 'x#/arq/a1']); tira();
});
test('antes de sair: chama ao trocar de endereço e ao fechar a página, não ao mudar o cartão nem ao fechar uma camada', () => {
  let n = 0; const solta = antesDeSair('a1', () => { n++; }); m.ir('x#/arq/a1/c/cartao'); assert.equal(n, 0); m.ir('x#/lista'); assert.equal(n, 1); m.soa('pagehide'); assert.equal(n, 2); solta(); m.ir('x#/lixeira'); assert.equal(n, 2);
});
