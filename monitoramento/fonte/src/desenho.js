/* ===== desenho.js ===== */
/* Monitoramento · desenho.js — v0.6.27 · ITEM 438: guardar o desenho em andamento e oferecer "Retomar" (como a visita, regra 7).
   O que fica guardado (localStorage, chave DESENHO): o editor do talhão (TF, só talhão, não fazenda nem estrutura) ou o editor do pivô (PF),
   quando o que está na tela é diferente do que abriu. A cada 1,5 s e quando o app vai para o fundo. Saindo do editor (salvou, descartou ou
   cancelou), o guardado some. Ao abrir o app, depois da visita em aberto (que tem a preferência), pergunta "Continuar o desenho do X?".
   No celular e no PC (escolha do dono, 01/12). Pequeno: só números e textos, sem fotos. */
const DESENHO = 'monitoramento-desenho' + SUF_LOCAL;
const DES_FORA = { gps: 1, andando: 1, imp: 1, pilha: 1, voou: 1, voouBom: 1, voando: 1, avisou80: 1, tentou: 1, sair: 1, dv: 1, cenVivo: 1, mapaGiro: 1, mexeuMapa: 1, ladoSel: 1, arcoLarg: 1, salvando: 1 }; /* v0.7.9 · revisor A: um salvamento pela metade não volta no rascunho */ /* revisor 7: girar ou mexer no mapa não é mudança do desenho */ /* o que não se guarda (vivo só nesta tela) */
/* só números, textos e listas e objetos simples: peças do mapa (camadas, marcadores) ficam de fora */
const desCopia = o => JSON.parse(JSON.stringify(o, (k, v) => (k && DES_FORA[k]) || (v && typeof v === 'object' && !Array.isArray(v) && Object.getPrototypeOf(v) !== Object.prototype) ? undefined : v)); /* a mesma lista em dois campos continua nos dois */
const DES = { base: null, ativo: false, ret: null, ultimo: null, pendente: !!(() => { try { return localStorage.getItem(DESENHO); } catch (e) { return null; } })(), tocou: false }; /* revisor 2: um guardado de antes espera a resposta da pergunta */
const desLe = () => { try { const o = JSON.parse(localStorage.getItem(DESENHO) || 'null'); return o && o.v === 1 && (o.alvo === 'tal' || o.alvo === 'piv') && o.dados ? o : null; } catch (e) { return null; } };
const desApaga = () => { try { localStorage.removeItem(DESENHO); } catch (e) { /* sem armazenamento: nada a apagar */ } DES.ativo = false; DES.ultimo = null; DES.pendente = false; };
/* o editor que está na tela agora (ou null) */
function desAgora() {
  const it = S.stack.slice().reverse().find(x => x.t === 'tal' || x.t === 'piv'); /* o editor pode estar por baixo de outra tela: o desenho continua aberto */
  if (it && it.t === 'tal' && TF.alvo === 'talhao' && document.querySelector('.tela[data-s=tal]')) return { alvo: 'tal', id: TF.id || null, nome: TF.nome || '', dados: desCopia(TF) };
  if (it && it.t === 'piv' && document.querySelector('.tela[data-s=piv]')) return { alvo: 'piv', id: PF.id || null, nome: PF.nome || '', dados: desCopia(PF) };
  return null;
}
/* revisor 3: a marca da última gravação do talhão ou do pivô, para saber se mudou depois de guardado */
function desRef(alvo, id) { if (!id) return ''; if (alvo === 'tal') { const t = D.talhoes.find(x => x.id === id) || {}; return String(t.geoEm || t.editadoEm || ''); } const pv = pivo(id) || {}; return String(pv.editadoEm || pv.criadoEm || ''); }
/* o retrato de quando o editor abriu: só o que mudar depois dele é guardado */
function desMarcaBase() { try { const a = desAgora(); DES.base = a ? JSON.stringify(a.dados) : null; } catch (e) { DES.base = null; } }
function desGuarda() { try { desGuarda0(); } catch (e) { /* guardar o desenho nunca pode atrapalhar a tela */ } }
function desGuarda0() {
  const a = desAgora();
  if (!a) { if (DES.ativo) desApaga(); DES.base = null; return; } /* saiu do editor: salvou ou descartou */
  if (DES.pendente) return; /* revisor 2: o desenho de antes ainda não foi respondido; não grava por cima */
  const j = JSON.stringify(a.dados); if (DES.base === null) { DES.base = j; return; }
  if (j === DES.base && !DES.ativo) return; /* abriu e não mexeu */
  if (j === DES.ultimo) return; /* revisor 6: grava só o que mudou */
  try { localStorage.setItem(DESENHO, JSON.stringify({ v: 1, em: Date.now(), alvo: a.alvo, id: a.id, nome: a.nome, ref: desRef(a.alvo, a.id), dados: a.dados })); DES.ativo = true; DES.ultimo = j; } catch (e) { /* memória cheia: segue sem guardar */ }
}
setInterval(desGuarda, 1500);
addEventListener('pagehide', desGuarda); document.addEventListener('visibilitychange', () => { if (document.hidden) desGuarda(); });
/* ao abrir o app: a visita em aberto primeiro; o desenho quando não houver outra janela aberta na tela */
function ofereceDesenho(tentativas = 8) {
  const g = desLe(); if (!g) { DES.pendente = false; return; }
  const ocupado = document.querySelector('.sheet.open') || (S.stack[S.stack.length - 1] || {}).t !== 'mapa' || S.stack.length > 1;
  if (ocupado) { if (tentativas > 0) setTimeout(() => ofereceDesenho(tentativas - 1), 1500); return; } /* sem resposta, o guardado continua para a próxima vez */
  DES.confirma = false; DES.tocou = false; const mudou = g.id && (g.ref || '') !== desRef(g.alvo, g.id);
  const nome = g.nome || (g.alvo === 'piv' ? 'pivô novo' : 'talhão novo'), oQue = g.alvo === 'piv' ? (g.id ? 'o editor do ' + nome : 'o ' + nome) : 'o desenho do ' + nome;
  sheet('gsh2', '<div class="grip"></div><div class="sh-h"><h2>Continuar o desenho do ' + esc(nome) + '?</h2></div><div class="sh-b"><div style="color:var(--atx2)" id="des-txt">' +
    'Ficou aberto sem salvar, ' + esc(quandoGuardou(g.em)) + '. Continue de onde parou ou descarte ' + esc(oQue) + '.' + (mudou ? ' Atenção: o ' + esc(nome) + ' foi salvo de novo depois disso (aqui ou em outro aparelho); continuar põe este desenho por cima.' : '') + '</div></div>' +
    '<div class="sh-f" id="des-f"><div class="lin"><button class="btn cr" data-act="desDescarta">Descartar</button><button class="btn pr" data-act="desRetoma">Continuar</button></div></div>');
}
/* Descartar pede a confirmação (a segunda vez apaga) */
function desDescarta() {
  if (DES.tocou) return; const g = desLe(), tx = $('#des-txt'), f = $('#des-f'); if (!g) { if (layers.length) layers.pop()(); return; }
  if (!DES.confirma) { DES.confirma = true; if (tx) tx.textContent = 'Descartar apaga o que não foi salvo do ' + (g.nome || 'desenho') + '. Não dá para desfazer.'; if (f) f.querySelector('[data-act=desDescarta]').textContent = 'Descartar de vez'; return; }
  DES.confirma = false; DES.tocou = true; desApaga(); if (layers.length) layers.pop()(); toast('Desenho descartado');
}
function desRetoma() {
  if (DES.tocou) return; DES.tocou = true; /* revisor 1: dois toques rápidos não abrem duas vezes */
  const g = desLe(); DES.confirma = false; DES.pendente = false; if (layers.length) layers.pop()(); if (!g) return;
  if (g.alvo === 'tal' && g.id && !D.talhoes.some(t => t.id === g.id)) { desApaga(); toast('Esse talhão não existe mais neste celular'); return; }
  if (g.alvo === 'piv' && g.id && !pivo(g.id)) { desApaga(); toast('Esse pivô não existe mais neste celular'); return; }
  DES.ret = g; DES.ativo = true; go(g.alvo, g.id ? { id: g.id, retomar: true } : { retomar: true });
}
/* chamado pelos editores (T.tal e T.piv) depois de montar o estado de sempre: põe o que estava guardado por cima */
function desAplica(F, alvo) {
  const g = DES.ret; if (!g || g.alvo !== alvo) return false; DES.ret = null;
  DES.base = JSON.stringify(desCopia(F)); /* o retrato é o de abrir de novo: o retomado já conta como mudança */
  Object.assign(F, g.dados);
  if (alvo === 'tal' && F.modo === 'setor' && !pivo(F.pivoId)) { F.modo = 'cantos'; F.pivoId = (D.pivos[0] || {}).id || null; } /* revisor 8: o pivô foi apagado */
  return true;
}
/* revisor 5: ao trocar de tela (salvou, descartou, cancelou), confere na hora, sem esperar o próximo 1,5 s */
const _mostrarDes = mostrar; mostrar = function (dir) { const r = _mostrarDes.apply(this, arguments); setTimeout(desGuarda, 0); return r; };

