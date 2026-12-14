/* ===== desnv.js ===== */
/* Monitoramento · desnv.js — v0.7.7 · o desenho dos talhões na nuvem (com o Cwork v0.6.73). Prefixo: des.
   Questionário de 03/12/2026 14:4x (as três recomendadas):
   - o desenho vai para o próprio cadastro do talhão no Cwork (sv2_talhoes: geo*, pivoGeo), sem regra nova no Firebase;
   - só o Líder ou o Administrador desenha e muda; quem tem o Monitoramento vê o desenho em qualquer aparelho;
   - os desenhos de antes desta versão, que estão só no celular, o Líder marca quais sobem (os de teste nunca sobem sozinhos).
   A parte de dados (o que sobe, o que fica, o histórico) está em dados.js (ponteTalhoes). Aqui: a tela Sincronização, os avisos e
   os botões de desenho que somem para quem não pode desenhar. */
const DES_ACOES = ['talMarca', 'talSem', 'psAb', 'psLiga']; /* desenhar, ruas sem cultivo e ligar uma parte do pivô */
const desDaPorta = pc => { try { return !!(pc && typeof pc.desenho === 'function' && Array.prototype.indexOf.call(pc.recursos || [], 'desenho') >= 0); } catch (e) { return false; } };
/* pode marcar o lugar no mapa: fora do Cwork novo, todos (como antes); dentro dele, só o Líder ou o Administrador */
const desPode = () => !Mon.desenho || !!Mon.desenha;
const DES_SO_LIDER = 'Só o Líder ou o Administrador marca o lugar no mapa.';
const MOTIVO_DES = { 'permission-denied': 'a nuvem recusou (as regras do Firebase ainda não foram coladas, ou esta conta não pode mudar este talhão)', 'mais-novo': 'outro aparelho desenhou este talhão depois; o seu ficou só neste celular, para você escolher', 'so-lider': 'só o Líder ou o Administrador muda o desenho', 'sem-acesso': 'sem acesso ao Monitoramento', 'outra-pessoa': 'outra pessoa entrou no Cwork', 'not-found': 'o talhão não existe mais no Cwork', grande: 'o desenho ficou grande demais para a nuvem', 'campo-fora': 'o Cwork não aceitou o desenho', unavailable: 'sem sinal' };
const desMotivo = c => MOTIVO_DES[c] || 'não foi (' + c + ')';
const desLista = () => { try { const c = DB && DB.col('talhoes'); return Mon.desenho && c && typeof c.desenhos === 'function' ? c.desenhos() : []; } catch (e) { return []; } };
/* os botões que somem (regra de 09/11: o que não tem permissão some) */
function desMarcaTela() {
  try {
    document.documentElement.classList.toggle('nv-semdes', !desPode());
    if (!document.getElementById('des-css')) { const st = document.createElement('style'); st.id = 'des-css'; st.textContent = DES_ACOES.map(a => '.nv-semdes [data-act="' + a + '"]').join(',') + '{display:none!important}'; document.head.appendChild(st); }
  } catch (e) {}
}
/* ---- avisos ---- */
const DESAV = {};
function desRecusou(id, cod) {
  if (DESAV[id + '|' + cod]) return; DESAV[id + '|' + cod] = 1; /* uma vez por talhão e motivo, enquanto o app está aberto */
  const t = D.talhoes.find(x => x.id === id);
  toast('O desenho do ' + ((t && t.codigo) || 'talhão') + ' não foi para a nuvem: ' + desMotivo(cod) + '. Ele fica neste celular; veja em Sincronização.');
}
function desAvisaAntigos() {
  const n = desLista().filter(d => !d.sobe && !d.fica).length; if (!n) return;
  toast((n === 1 ? '1 desenho de talhão está' : n + ' desenhos de talhão estão') + ' só neste celular. Em Sincronização você escolhe quais vão para a nuvem.');
}
function desTentaTodos() { desLista().filter(d => d.sobe && !d.indo).forEach(d => { DB.col('talhoes').tentar(d.id); }); }
/* ---- Sincronização: o que espera entra na lista "Esperando" (uma lista só, ITEM 458); a escolha dos antigos é um bloco à parte ---- */
function desEsperaLinhas() {
  if (!Mon.desenha) return []; /* revisor I4: quem deixou de poder desenhar não tem o que mandar */
  return desLista().filter(d => d.sobe).map(d => '<div class="row"><div class="g"><b>Desenho do ' + esc(d.codigo) + '</b><small' + (d.erro && !d.indo ? ' class="er"' : '') + '>' +
    (d.indo ? 'Enviando' : d.erro ? 'Não foi: ' + esc(desMotivo(d.erro)) + '. Fica neste celular' : 'Guardado, ainda não saiu') + '</small></div>' +
    (!d.indo ? '<button class="btn sm" data-act="desTenta" data-v="' + esc(d.id) + '">Tentar de novo</button>' : '') + '</div>');
}
const DESM = new Set();
function desEscolhaHTML() {
  if (!Mon.desenha) return ''; const l = desLista().filter(d => !d.sobe); if (!l.length) return '';
  [...DESM].forEach(id => { if (!l.some(x => x.id === id)) DESM.delete(id); }); /* revisor: o que saiu da lista sai da marcação */
  const txt = d => (d.fica ? 'Você deixou só neste celular' : d.nuvemTem ? 'Diferente do desenho que está na nuvem' : 'A nuvem ainda não tem desenho deste talhão');
  return '<div class="gr" style="padding:0">Desenhos só neste celular · ' + l.length + '</div><div class="caixa" style="border:1px solid var(--abd);border-radius:var(--r);overflow:hidden">' +
    l.map(d => '<div class="row" style="min-height:56px">' + miniForma(areaDeTalhao(d.local), null) + '<div class="g"><b>' + esc(d.codigo) + '</b><small>' + esc(txt(d)) + '</small></div><button class="sw2 ' + (DESM.has(d.id) ? 'on' : '') + '" data-act="desMarca" data-v="' + esc(d.id) + '" role="switch" aria-checked="' + DESM.has(d.id) + '" aria-label="Mandar o ' + esc(d.codigo) + ' para a nuvem"></button></div>').join('') +
    '</div><p style="color:var(--atx3);font-size:12.5px;margin:0">Marque os que são de verdade. Os outros continuam só neste celular e não aparecem nos outros aparelhos.</p>' +
    (DESM.size ? '<button class="btn pr" data-act="desManda" style="width:100%">' + ico('nuvem') + (DESM.size === 1 ? 'Mandar 1 desenho para a nuvem' : 'Mandar ' + DESM.size + ' desenhos para a nuvem') + '</button>'
      /* revisor: sem nenhum marcado, dá para dizer "nenhum é de verdade" (o aviso da abertura para de aparecer) */
      : l.some(d => !d.fica) ? '<button class="btn" data-act="desManda" style="width:100%">' + (l.filter(d => !d.fica).length === 1 ? 'Deixar o desenho só neste celular' : 'Deixar os ' + l.filter(d => !d.fica).length + ' só neste celular') + '</button>' : '');
}
function refDes() {
  const el = $('#des-s'); if (el) { const h = desEscolhaHTML(); el.innerHTML = h; el.style.display = h ? 'flex' : 'none'; }
  try { refCaixa(); } catch (e) {}
}
function desMarca(t) { const id = t.dataset.v; if (DESM.has(id)) DESM.delete(id); else DESM.add(id); refDes(); }
function desManda() {
  const ids = [...DESM]; DESM.clear();
  DB.col('talhoes').escolhe(ids).then(n => { toast(n ? (n === 1 ? '1 desenho indo para a nuvem' : n + ' desenhos indo para a nuvem') : 'Os desenhos ficaram só neste celular'); refDes(); }, () => toast('Não deu para guardar a escolha: tente de novo'));
}
function desTenta(id) { DB.col('talhoes').tentar(id).then(ok => { if (ok) toast('Desenho enviado'); refDes(); }); refDes(); }
/* Talhões: o Líder vê quantos desenhos estão só neste celular e vai à escolha */
function desTalsLinha() {
  if (!Mon.desenha) return ''; const n = desLista().filter(d => !d.sobe && !d.fica).length; if (!n) return '';
  return '<button class="row" data-act="go" data-v="sync"><i class="mini-f">' + ico('nuvem') + '</i><div class="g"><b>' + (n === 1 ? '1 desenho só neste celular' : n + ' desenhos só neste celular') + '</b><small>Escolha quais vão para a nuvem</small></div>' + ico('dir', 'sp') + '</button>';
}

