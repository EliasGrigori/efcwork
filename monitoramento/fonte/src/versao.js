/* ===== versao.js ===== */
/* Monitoramento · versão do módulo (o montar.py lê esta linha e carimba o cache do sw.js). */
const VERSAO = '0.7.38';
/* v0.7.0 · revisor 1: dentro do Cwork, o que o app guarda no aparelho (visita aberta, desenho pela metade, conferência, vista do mapa,
   fotos abertas) leva o nome da pessoa, para não misturar com a demonstração nem com outra pessoa do mesmo celular. Fora do Cwork: vazio. */
const SUF_LOCAL = (() => { try { const pc = window.parent !== window && window.parent.CworkPonteMonitoramento, u = pc && pc.usuario(); return u && u.uid ? ':cwork-' + String(u.uid).replace(/[^\w-]/g, '') : ''; } catch (e) { return ''; } })();

