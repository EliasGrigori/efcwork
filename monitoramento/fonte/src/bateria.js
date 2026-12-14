/* ===== bateria.js ===== */
/* Monitoramento · bateria.js — regra da bateria (v0.6.4, pedido do dono em 22/11/2026). Prefixo: Bat.
   Com 15% ou menos, o app obriga a fazer a cópia do que ainda não foi para a nuvem; com 10% ou menos, obriga de novo;
   com 5% ou menos, o app fica parado (a visita em aberto é guardada para continuar depois e só sobra "Fazer a cópia").
   No carregador a regra não vale (tirou do cabo, volta na hora). Sem nada pendente, não obriga (em 5% para do mesmo jeito).
   A bateria vem da Battery Status API (navigator.getBattery): o Chrome do Android tem; o Safari do iPhone não tem.
   Sem ela, a regra fica desligada e a cópia se faz pela tela Sincronização.
   Uso: Bat.decidir({ nivel, carregando, feita, pendente }) → { acao: 'nada' | 'obriga' | 'bloqueia', faixa };
        Bat.ligar(aoMudar) → Promise<boolean> (true se o navegador informa a bateria). */
const Bat = (function () {
  const FAIXAS = [15, 10], BLOQUEIO = 5;
  /* nivel em % (0 a 100, inteiro); feita = a menor faixa em que a cópia já foi feita neste ciclo (15, 10 ou null) */
  function decidir(o) {
    const n = o.nivel;
    if (n == null || o.carregando) return { acao: 'nada', faixa: null };
    if (n <= BLOQUEIO) return { acao: 'bloqueia', faixa: BLOQUEIO };
    const faixa = n <= FAIXAS[1] ? FAIXAS[1] : n <= FAIXAS[0] ? FAIXAS[0] : null;
    if (!faixa) return { acao: 'nada', faixa: null };
    if (o.feita != null && o.feita <= faixa) return { acao: 'nada', faixa: faixa };
    return { acao: o.pendente ? 'obriga' : 'nada', faixa: faixa };
  }
  /* o ciclo recomeça quando a bateria passa de 15% (carregou): na próxima descida obriga de novo */
  const novoCiclo = nivel => nivel != null && nivel > FAIXAS[0];
  const pct = b => Math.round((b.level || 0) * 100);
  let bat = null;
  function ligar(aoMudar) {
    if (typeof navigator === 'undefined' || typeof navigator.getBattery !== 'function') return Promise.resolve(false);
    return navigator.getBattery().then(b => {
      bat = b; const avisa = () => aoMudar({ nivel: pct(b), carregando: !!b.charging });
      b.addEventListener('levelchange', avisa); b.addEventListener('chargingchange', avisa); avisa(); return true;
    }).catch(() => false);
  }
  const agora = () => (bat ? { nivel: pct(bat), carregando: !!bat.charging } : null);
  return { FAIXAS, BLOQUEIO, decidir, novoCiclo, ligar, agora };
})();
if (typeof module !== 'undefined') module.exports = Bat;

