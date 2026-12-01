/* EFCwork · monitora.js — v0.6.66 · o Monitoramento dentro do Cwork, igual ao Vértice (Etapa 0 do PLANO-MONITORAMENTO-NO-CWORK;
   ITEM 483 reprovado em 30/11 13:51: "monitoramento tem que ser igual ao vértice"). Prefixo: mn.
   - O app mora em /efcwork/monitoramento/ (manifesto, ícones e sw.js próprios; o sw do Cwork deixa essa pasta passar).
   - Item do menu principal, logo abaixo do Vértice Docs; tocar abre a tela inteira com abas no alto (janelas.js, app
     'monitoramento', com GPS e câmera liberados no quadro). Ctrl + clique segue para uma aba do navegador.
   - Quem vê: Administrador, Líder e quem tem a atribuição "Monitoramento" em Pessoas (v0.6.67, Etapa 7).
   - O tema: o Monitoramento (v0.6.23 em diante) lê o <html data-tema> do Cwork e troca junto (ITEM 484). */
Object.assign(ICS, {
  monitora: '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.4" fill="none" stroke="currentColor" stroke-width="1.8"/>'
});
/* v0.6.67 (Etapa 7, a Ligação; questionário de 01/12 16:2x): abrem o Administrador, o Líder ★ e quem tem a atribuição
   "Monitoramento" em Pessoas. Cadastro antigo, sem nenhuma atribuição marcada, NÃO ganha o Monitoramento sozinho. */
const mnTemAtrib = u => !!u && !atribLegado(u) && u.atrib.monitoramento === true;
const mnLiga = () => !!S.user && !S.user.precisaCompletar && !S.user.bloqueado && (isSup(S.user) || mnTemAtrib(S.user));
/* ---------- a porta (igual à do Vértice): quem entrou e os talhões do cadastro (sv2_talhoes), só leitura ----------
   O Monitoramento (quadro do mesmo site) pergunta aqui; ele não carrega o Firebase. As regras de hoje já deixam
   todo usuário ativo ler sv2_talhoes: nenhuma regra nova nesta versão. Gravar na nuvem é a v0.7.1 (mon_*). */
let mnOuvindo = [];
const mnDesliga = () => { mnOuvindo.forEach(off => { try { off(); } catch {} }); mnOuvindo = []; };
window.CworkPonteMonitoramento = {
  versao: 1, recursos: ['talhoes'],
  usuario() { const u = S.user; if (!mnLiga() || !u || !u.id) return null; return { uid: String(u.id), nome: String(u.nome || ''), perfil: String(u.perfil || ''), lider: isSup(u) }; },
  talhoes(cb) {
    if (typeof cb !== 'function' || !mnLiga()) return () => {};
    let off = null, vivo = true; const tira = () => { vivo = false; try { off && off(); } catch {} mnOuvindo = mnOuvindo.filter(x => x !== tira); };
    /* revisor 2: erro do lado do Monitoramento não corta a escuta (ele mesmo desliga ao recarregar ou fechar: 'pagehide');
       a janela fechada é limpa pelo relógio abaixo (mnDesliga) */
    const manda = l => { if (!vivo) return; try { cb((l || []).map(t => Object.assign({}, t))); } catch (e) { console.warn('Monitoramento', e); } };
    /* revisor 2: erro do Firestore (rede, permissão) não manda lista vazia: guarda a última e tenta de novo em 15 s */
    const liga = () => { if (!vivo) return; try { off = Data.col('sv2_talhoes').watch(manda, { onError: () => { off = null; setTimeout(() => { if (vivo && mnLiga()) liga(); }, 15000); } }); } catch (e) { console.error('Monitoramento', e); } };
    liga(); mnOuvindo.push(tira); return tira;
  }
};
{ const i = AREAS.findIndex(a => a.id === 'vertice');
  AREAS.splice(i >= 0 ? i + 1 : AREAS.length - 1, 0, { id: 'monitoramento', nome: 'Monitoramento', ic: 'monitora', get negada() { return !!S.user && !mnLiga(); }, abas: [] }); }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href="#/monitoramento"]'); if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1) return;
  e.preventDefault(); e.stopPropagation(); if (!mnLiga()) return;
  jnDepoisDoMenu(() => jnAbrir('monitoramento')); /* o menu do celular sai da pilha do voltar antes */
}, true);
/* chegou no endereço #/monitoramento (link, recarregar, Ctrl + clique): volta para onde estava e abre a tela inteira, sem passo no voltar */
TELAS.monitoramento = () => '';
let mnDe = '#/inicio';
const mnRenderOrig = render;
render = function () {
  const r = S.rota;
  if (r && r.area === 'monitoramento' && (!S.user || mnDe === '#/monitoramento')) mnDe = '#/inicio';
  if (S.user && r && r.area === 'monitoramento') {
    try { history.replaceState(history.state, '', mnDe); } catch {} S.rota = csLeRota();
    if (mnLiga()) setTimeout(() => jnAbrir('monitoramento'), 0);
  } else if (S.user && r && r.area && r.area !== 'monitoramento' && !/^#\/monitoramento(\/|$)/.test(location.hash)) mnDe = location.hash || '#/inicio';
  mnRenderOrig.apply(this, arguments);
};
/* quem perde o acesso (saiu, trocou de conta, deixou de ser Líder) tem a janela fechada */
setInterval(() => { if (!mnLiga() && S.jnAbertas && S.jnAbertas.indexOf('monitoramento') >= 0) { jnTira('monitoramento'); } if (mnOuvindo.length && !(S.jnAbertas && S.jnAbertas.indexOf('monitoramento') >= 0)) mnDesliga(); /* v0.6.67: janela fechada, a porta para de ouvir */ }, 2000);
