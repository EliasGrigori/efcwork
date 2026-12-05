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
   todo usuário ativo ler sv2_talhoes. Gravar na nuvem (mon_*) entrou na v0.6.70: ver `nuvem` abaixo. */
let mnOuvindo = [];
const MN_COLS = ['pragas', 'pivos', 'visitas', 'notas', 'fixos', 'estruturas', 'config', 'historico', 'fotos']; /* v0.6.72: 'fotos' = mon_fotos, uma foto por registro (Monitoramento v0.7.6); grava quem tem acesso, como as visitas */
const MN_LIDER = ['pragas', 'pivos', 'estruturas', 'config', 'historico'];
const mnLimpo = o => JSON.parse(JSON.stringify(o == null ? null : o)); /* nada do quadro fica preso a objetos do Cwork, e vice-versa */
const mnCarimbo = o => { const x = mnLimpo(o) || {}; delete x.id; delete x.srv; x.porUid = String(S.user.id); if (S.user.contaTeste) x.testeConta = true; else delete x.testeConta; return x; };
const mnPode = (nome, ler, uid) => {
  if (MN_COLS.indexOf(nome) < 0) return Promise.reject(new Error('Coleção fora do Monitoramento: ' + nome));
  if (!mnLiga()) return Promise.reject(Object.assign(new Error('Sem acesso ao Monitoramento'), { code: 'sem-acesso' }));
  /* revisor 9: aparelho dividido; a gravação de quem saiu não vai com o login de quem entrou (fica na caixa dele) */
  if (uid && String(uid) !== String(S.user.id)) return Promise.reject(Object.assign(new Error('Outra pessoa entrou no Cwork'), { code: 'outra-pessoa' }));
  if (!ler && MN_LIDER.indexOf(nome) >= 0 && !isSup(S.user)) return Promise.reject(Object.assign(new Error('Só o Líder ou o Administrador muda isso'), { code: 'so-lider' }));
  return Promise.resolve();
};
/* v0.6.73 (Monitoramento v0.7.7 · o desenho na nuvem; questionário de 03/12 14:4x): o desenho do talhão mora no próprio cadastro
   (sv2_talhoes: só os campos geo… e pivoGeo; código, hectares, cultura e o resto só mudam em Coletas › Cadastros). Desenha quem
   cadastra talhão nas regras ([R8]: o Administrador, ou o Líder ★ com Coletas liberado). Nenhuma regra nova no Firebase. */
const mnCampoDes = k => k === 'pivoGeo' || /^geo[A-Za-z]*$/.test(k);
const mnDesenha = () => mnLiga() && isSupGeral(S.user) && !(typeof soVer === 'function' && soVer(S.user, 'coletas'));
const MN_DES_MAX = 800000; /* o registro do Firestore vai até 1 MB; o cadastro do talhão leva o resto */
const mnErro = (cod, txt) => Object.assign(new Error(txt), { code: cod });
/* v0.6.74 (Monitoramento v0.7.10 · limpeza dos dados de teste; questionários de 03/12 20:3x e 21:0x): só o Administrador apaga,
   e só o registro que tem a marca de conta de teste (testeConta, que o Cwork põe em toda gravação da conta de teste). Cada registro
   é lido de novo aqui antes de apagar (o quadro não decide o que tem marca). Apaga em lotes de 10 (as regras leem o perfil em cada
   exclusão, e o Firebase aceita poucas leituras por lote). Uma linha na Auditoria por chamada. A regra [R12] diz o mesmo no Firebase.
   Devolve { apagados, semMarca, falhou, erro } (erro = o código da primeira recusa, ex.: permission-denied). */
const MN_LOTE = 10;
async function mnApagaTeste(nome, ids, uid) {
  if (MN_COLS.indexOf(nome) < 0) throw mnErro('fora-da-lista', 'Coleção fora do Monitoramento: ' + nome);
  if (!mnLiga()) throw mnErro('sem-acesso', 'Sem acesso ao Monitoramento');
  if (uid && String(uid) !== String(S.user.id)) throw mnErro('outra-pessoa', 'Outra pessoa entrou no Cwork');
  if (!isPrincipal(S.user)) throw mnErro('so-adm', 'Só o Administrador apaga os dados de teste');
  const todos = [...new Set((Array.isArray(ids) ? ids : []).map(String).filter(Boolean))], lista = todos.slice(0, 500), ok = [], semMarca = [], falhou = todos.slice(500); let erro = todos.length > 500 ? 'demais' : ''; /* revisor 7: o que passa de 500 volta como não foi */
  for (const id of lista) { let d = null; try { d = await Data.col('mon_' + nome).get(id); } catch (e) { falhou.push(id); erro = erro || String((e && e.code) || 'erro'); continue; } if (!d) continue; /* já não existe */ if (d.testeConta === true) ok.push(id); else semMarca.push(id); }
  const apagados = [];
  for (let i = 0; i < ok.length; i += MN_LOTE) { const p = ok.slice(i, i + MN_LOTE); try { await Data.apagarLote(p.map(id => ({ col: 'mon_' + nome, id }))); apagados.push(...p); }
    catch (e) { erro = erro || String((e && e.code) || 'erro'); /* revisor 6: o lote é tudo ou nada; um registro que mudou no meio derruba os 10, então tenta um por um */
      if ((e && e.code) === 'permission-denied' && p.length > 1) { for (const id of p) { try { await Data.apagarLote([{ col: 'mon_' + nome, id }]); apagados.push(id); } catch (e2) { falhou.push(id); } } } else falhou.push(...p); } }
  if (apagados.length) try { Audit.log({ acao: 'monitoramento_limpeza', entidade: 'mon_' + nome, entidadeId: apagados.slice(0, 20).join(','), resumo: 'Apagou ' + apagados.length + (apagados.length === 1 ? ' registro' : ' registros') + ' de teste do Monitoramento (mon_' + nome + ')' }); } catch (e) { console.warn('auditoria', e); }
  return { apagados, semMarca, falhou, erro: falhou.length ? erro : '' };
}
const mnDesliga = () => { mnOuvindo.forEach(off => { try { off(); } catch {} }); mnOuvindo = []; };
window.CworkPonteMonitoramento = {
  /* v0.6.82: quantos pontos de coleta um talhão tem para o material (pontos por hectare do tipo × hectares), para o Monitoramento abrir os pontos sem programação */
  pontos(id, mat) { if (!mlPode()) return 0; const t = (S.talhoes || []).find(x => x.id === String(id)), tipo = { SOLO: 'SOLO', FOLHA: 'FOLHA', FRUTA: 'FRUTA VERDE' }[mat]; if (!t || !tipo) return 0; const n = Number(pgPontos(tipo, t.codigo)); return n > 0 ? Math.min(300, Math.round(n)) : 0; },
  versao: 5, recursos: ['talhoes', 'nuvem', 'irPara', 'alvo', 'desenho', 'limpeza'], /* v0.6.74: a 5 apaga os dados de teste (só o Administrador; só o que tem a marca testeConta) */ /* v0.6.70: a versão 2 da porta grava na nuvem; v0.6.71: a 3 traz irPara e alvo (monliga.js); v0.6.73: a 4 grava o desenho */
  /* v0.6.71: o Monitoramento pede para abrir Coletas › Cadastros, com o Novo talhão já com o pivô (e a parte, se veio) */
  irPara(onde, d) { if (onde !== 'cadastros' || !mlPode()) return false; d = mnLimpo(d) || {}; setTimeout(() => mnIrCadastros(d), 0); return true; },
  /* v0.6.71: o Monitoramento ouve aqui o talhão que o Cwork pediu para abrir (o pedido que chegou antes de ele abrir é entregue agora) */
  alvo(cb) {
    if (typeof cb !== 'function') return () => {};
    if (mnAlvoTira) mnAlvoTira(); /* um ouvinte só: o quadro recarregado troca o anterior (as escutas não se acumulam) */
    mnAlvoCb = cb; const tira = () => { if (mnAlvoCb === cb) mnAlvoCb = null; if (mnAlvoTira === tira) mnAlvoTira = null; mnOuvindo = mnOuvindo.filter(x => x !== tira); }; mnAlvoTira = tira; mnOuvindo.push(tira);
    if (mnAlvoPend) setTimeout(mnEntregaAlvo, 0); return tira;
  },
  usuario() { const u = S.user; if (!mnLiga() || !u || !u.id) return null; return { uid: String(u.id), nome: String(u.nome || ''), perfil: String(u.perfil || ''), lider: isSup(u), desenha: mnDesenha(), adm: isPrincipal(u) }; },
  /* v0.6.73: o Monitoramento grava o desenho de um talhão (lista fechada de campos). Recusas com code: sem-acesso, outra-pessoa,
     so-lider, campo-fora, grande, not-found; e as do Firestore (permission-denied...). */
  desenho(id, campos, uid) {
    if (!mnLiga()) return Promise.reject(mnErro('sem-acesso', 'Sem acesso ao Monitoramento'));
    if (uid && String(uid) !== String(S.user.id)) return Promise.reject(mnErro('outra-pessoa', 'Outra pessoa entrou no Cwork'));
    if (!mnDesenha()) return Promise.reject(mnErro('so-lider', 'Só o Líder ★ ou o Administrador muda o desenho do talhão'));
    const c = mnLimpo(campos) || {}, ks = Object.keys(c);
    if (!ks.length || ks.some(k => !mnCampoDes(k))) return Promise.reject(mnErro('campo-fora', 'O desenho só muda os campos do desenho'));
    if (JSON.stringify(c).length > MN_DES_MAX) return Promise.reject(mnErro('grande', 'Desenho grande demais'));
    const tid = String(id), t = (S.talhoes || []).find(x => x.id === tid);
    return (t ? Promise.resolve(t) : Data.col('sv2_talhoes').get(tid)).then(d => { /* o cadastro já aberto no Cwork dispensa a leitura */
      if (!d) throw mnErro('not-found', 'O talhão não existe mais no Cwork');
      return Data.col('sv2_talhoes').update(tid, c);
    }).then(() => {
      try { Audit.log({ acao: 'desenho_talhao', entidade: 'talhao', entidadeId: tid, resumo: 'Desenhou o talhão ' + ((t && t.codigo) || tid) + ' no Monitoramento' }); } catch (e) { console.warn('auditoria', e); }
      return true;
    }, e => { throw (e && e.code ? e : mnErro(/nf|No document/i.test(String(e && e.message)) ? 'not-found' : 'erro', String((e && e.message) || e))); });
  },
  talhoes(cb) {
    if (typeof cb !== 'function' || !mnLiga()) return () => {};
    let off = null, vivo = true; const tira = () => { vivo = false; try { off && off(); } catch {} mnOuvindo = mnOuvindo.filter(x => x !== tira); };
    /* revisor 2: erro do lado do Monitoramento não corta a escuta (ele mesmo desliga ao recarregar ou fechar: 'pagehide');
       a janela fechada é limpa pelo relógio abaixo (mnDesliga) */
    const manda = l => { if (!vivo) return; try { cb((l || []).map(t => Object.assign({}, t))); } catch (e) { console.warn('Monitoramento', e); } };
    /* revisor 2: erro do Firestore (rede, permissão) não manda lista vazia: guarda a última e tenta de novo em 15 s */
    const liga = () => { if (!vivo) return; try { off = Data.col('sv2_talhoes').watch(manda, { onError: () => { off = null; setTimeout(() => { if (vivo && mnLiga()) liga(); }, 15000); } }); } catch (e) { console.error('Monitoramento', e); } };
    liga(); mnOuvindo.push(tira); return tira;
  },
  /* v0.6.82 (Monitoramento v0.7.18): pontos por hectare dos tipos de coleta, para os pontos pedidos sem programação (o do talhão
     já vai no cadastro dele) */
  pontosTipo() {
    if (!mnLiga()) return null; const l = pgCfg().tipos || [], de = n => Number((l.find(x => x.nome === n) || {}).pontosPorHa) || 0;
    return { solo: de('SOLO') || de('SOLO+RAIZ'), folha: de('FOLHA'), fruta: de('FRUTA VERDE') };
  },
  /* v0.6.70 (Monitoramento v0.7.2 · gravar na nuvem; questionário de 01/12 19:5x): o Monitoramento lê e grava as coleções
     mon_* por aqui (lista fechada). Quem tem o Monitoramento vê o de todos; visitas, anotações e pontos fixos qualquer um com
     acesso grava; pragas, configuração, histórico, pivôs e estruturas só o Líder ou o Administrador. As regras mon_* do
     Firestore dizem o mesmo (REGRAS-FIRESTORE-...-v0.6.70-PROPOSTA.txt); sem elas coladas, a nuvem recusa e o Monitoramento
     guarda o que dá no celular. Cada gravação leva porUid (quem gravou) e, na conta de teste, testeConta. */
  nuvem: {
    colecoes: MN_COLS.slice(), soLider: MN_LIDER.slice(),
    watch(nome, cb, aoErro) {
      if (typeof cb !== 'function') return () => {};
      if (nome === 'fotos') { setTimeout(() => { try { if (typeof aoErro === 'function') aoErro('fora-da-lista'); } catch {} }, 0); return () => {}; } /* v0.6.72: as fotos não se escutam (cada uma vem quando alguém toca o ponto) */
      /* revisor 10: sem acesso (ou coleção de fora) responde com o erro, para a tela não ficar esperando */
      if (!mnLiga() || MN_COLS.indexOf(nome) < 0) { setTimeout(() => { try { if (typeof aoErro === 'function') aoErro(mnLiga() ? 'fora-da-lista' : 'sem-acesso'); } catch {} }, 0); return () => {}; }
      let off = null, vivo = true; const tira = () => { vivo = false; try { off && off(); } catch {} mnOuvindo = mnOuvindo.filter(x => x !== tira); };
      const manda = l => { if (!vivo) return; try { cb(mnLimpo(l || [])); } catch (e) { console.warn('Monitoramento', e); } };
      const erro = e => { off = null; if (!vivo) return; try { if (typeof aoErro === 'function') aoErro(String((e && e.code) || 'erro')); } catch {} setTimeout(() => { if (vivo && mnLiga()) liga(); }, 15000); };
      const liga = () => { if (!vivo) return; try { off = Data.col('mon_' + nome).watch(manda, { onError: erro }); } catch (e) { erro(e); } };
      liga(); mnOuvindo.push(tira); return tira;
    },
    set(nome, id, doc, uid) { return mnPode(nome, false, uid).then(() => Data.col('mon_' + nome).set(String(id), mnCarimbo(doc))).then(() => String(id)); },
    update(nome, id, patch, uid) { return mnPode(nome, false, uid).then(() => { const p = mnLimpo(patch); delete p.srv; delete p.porUid; delete p.testeConta; return Data.col('mon_' + nome).update(String(id), p); }).then(() => true); },
    remove(nome, id, uid) { return mnPode(nome, false, uid).then(() => Data.apagarLote([{ col: 'mon_' + nome, id: String(id) }])).then(() => true); },
    apagaTeste(nome, ids, uid) { return mnApagaTeste(nome, ids, uid); },
    get(nome, id) { return mnPode(nome, true).then(() => Data.col('mon_' + nome).get(String(id))).then(d => (d ? mnLimpo(d) : null)); },
    all(nome) { if (nome === 'fotos') return Promise.reject(Object.assign(new Error('As fotos não se leem todas de uma vez'), { code: 'fora-da-lista' })); return mnPode(nome, true).then(() => Data.col('mon_' + nome).all()).then(mnLimpo); },
    novoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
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
/* v0.6.71 · o ícone com a forma (monliga.js): abre o Monitoramento no talhão. Se ele ainda não está aberto, o pedido espera
   até ele ouvir (porta.alvo); um pedido só, o último. */
let mnAlvoCb = null, mnAlvoPend = null, mnAlvoTira = null;
function mnEntregaAlvo() {
  if (mnAlvoPend && Date.now() - mnAlvoPend.em > 120000) mnAlvoPend = null; /* revisor G: pedido de mais de 2 minutos não vale (o Monitoramento foi fechado antes de abrir) */
  if (!mnAlvoPend || !mnAlvoCb) return; const a = mnAlvoPend; mnAlvoPend = null;
  try { mnAlvoCb(mnLimpo(a)); } catch (e) { console.warn('Monitoramento', e); mnAlvoCb = null; mnAlvoPend = a; } /* o quadro antigo sumiu: espera o novo ouvir */
}
function mnIrTalhao(id) {
  if (!mlPode()) return; mnAlvoPend = { talhao: String(id), em: Date.now() };
  jnAbrir('monitoramento'); mnEntregaAlvo();
}
/* v0.6.77: a programação de coleta abre os pontos de coleta do talhão (Monitoramento v0.7.14; o mais antigo só abre o talhão) */
function mnIrPontos(id, o) {
  if (!mlPode()) return; o = o || {}; mnAlvoPend = { talhao: String(id), pontos: { n: Number(o.n) || 0, prog: String(o.prog || ''), rot: String(o.rot || ''), corte: String(o.corte || ''), antes: Array.isArray(o.antes) ? o.antes.map(String) : [], outras: Array.isArray(o.outras) ? o.outras : [] }, em: Date.now() };
  jnAbrir('monitoramento'); mnEntregaAlvo();
}
/* v0.6.71 · o Monitoramento pediu Cadastros: o Cwork vem para a frente, em Coletas › Cadastros › Talhões; quem cadastra (Líder ★ ou
   Administrador) já recebe o Novo talhão com o pivô e, se a parte veio e está livre, a resposta de "Já está desenhado no Monitoramento?" */
function mnIrCadastros(d) {
  if (typeof jnIr === 'function' && S.jnAtiva && S.jnAtiva !== 'efcwork') jnIr('efcwork');
  S.ccVista = 'talhoes'; ir('coletas', 'cadastros');
  if (d.lista) return; /* v0.6.74 (limpeza dos dados de teste): só a lista dos talhões, para desativar os de teste */
  setTimeout(() => {
    if (!ccPode()) { aviso('Só o Líder ★ ou o Administrador cadastra talhão.'); return; }
    if (S.fm) { aviso('Termine ou feche o formulário aberto e cadastre o talhão em Novo talhão.'); return; } /* não passa por cima */
    ccNovo(); const f = S.fm; if (!f || f.v !== 'talhoes') return;
    f.pivo = String(d.pivo || '').slice(0, 30);
    if (d.pivoId && d.k != null) { if (mlLivres().some(x => x.id === d.pivoId + '|' + d.k)) mlEscolhe(f, d.pivoId + '|' + d.k); else aviso('Essa parte do ' + (d.pivo || 'pivô') + ' já ganhou um talhão.'); }
    gvDesenha(true);
  }, 300);
}
