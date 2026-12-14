/* ===== telas2.js ===== */
/* Monitoramento · telas2.js — Monitorar (GPS, pontos, fotos), Semana e Anotações. */
const usuario = () => (D.cfg && D.cfg.usuario) || (Mon.ponte ? 'Monitor' : 'Monitor da demonstração'); /* v0.6.20 · auditoria: sem nome de pessoa real no código */
const ESTADIOS = [['vegetativo', 'Vegetativo'], ['floracao', 'Floração'], ['frutificacao', 'Frutificação'], ['colheita', 'Colheita']];
/* v0.7.36 · ITEM 965 (regra do dono, 11/12: "o estádio fenológico não é por planta, é por área"): o estádio é da área, um por visita
   (M.estadio; vai na visita como `estadio`). Sem estádio (primeiro ponto) ou ao tocar em Trocar: os quatro botões; depois, uma linha
   só, com Trocar. Trocar vale para a visita toda, também para os pontos já marcados (resposta do dono, 13/12). Trazido da linha
   paralela (v0.6.27, ITEM 518 de lá). */
/* o rascunho de antes desta versão tem estPadrao (o estádio do último ponto): só vira o da visita se todos os pontos já marcados
   tiverem esse mesmo estádio; senão a pessoa escolhe de novo */
function estDoRascunho(g) {
  if (g.estadio != null) return g.estadio; const ps = (g.pontos || []).map(q => q.estadio).filter(e => e != null);
  const k = g.estPadrao != null ? g.estPadrao : ps.length ? ps[ps.length - 1] : null; if (k == null) return null; /* sem estPadrao: o do último ponto, como antes */
  return ps.every(e => e === k) ? k : null;
}
function estHTML() {
  const k = M.estadio;
  if (k == null || M.estAbre) return '<div class="fld" id="pf-est"><span>Estádio da área<small class="est-sub">' + (k == null ? 'Toque em um. ' : '') + 'Vale para todos os pontos desta visita.</small></span><div class="est">' + ESTADIOS.map((e, i) => '<button class="' + (k === i ? 'on' : '') + '" data-act="est" data-v="' + i + '">' + ico(e[0]) + e[1] + '</button>').join('') + '</div></div>';
  return '<div class="fld" id="pf-est"><span>Estádio da área<small class="est-sub">Vale para todos os pontos desta visita.</small></span><div class="est-l"><b>' + ico(ESTADIOS[k][0]) + ESTADIOS[k][1] + '</b><button class="btn sm" data-act="estTroca">Trocar</button></div></div>';
}
/* o estádio que vale para um ponto: o do próprio ponto (visita antiga), senão o da visita; sem os dois (visita antiga sem ponto
   escolhido), o mais anotado nos pontos. Sem nenhum: null */
function estVisita(v, p) {
  if (p && p.estadio != null) return p.estadio; if (v && v.estadio != null) return v.estadio;
  const n = {}; ((v && v.pontos) || []).forEach(q => { if (q && q.estadio != null) n[q.estadio] = (n[q.estadio] || 0) + 1; });
  const k = Object.keys(n).sort((a, b) => n[b] - n[a])[0]; return k == null ? null : +k;
}
function nivelPtTodas(p, a) { let r = null; INDS().forEach(x => { r = Sev.pior(r, Sev.nivelPonto(p, x.ind, a.metodologia)); }); return r || 'X'; }

/* ---- Monitorar ---- (C1: o motor de entrada e saída cuida do tempo, da distância e do dentro/fora; a tela só mostra) */
const M = { a: null, pontos: [], caminho: [], pos: null, prec: null, d: 0, run: true, tm: null, gps: null, semGps: false, seguir: true, cur: null, salvo: false, mo: null, wake: null, trava: false, inicio: null, ultGuarda: 0, ativa: false, pedindo: false };
const GUARDA = 'monitoramento-atividade' + SUF_LOCAL;
/* a trilha do motor vira trechos: depois de pausa, lacuna ou salto aceito começa um trecho novo (o mapa não liga a reta) */
const trechosDe = tr => { const out = []; tr.forEach(q => { if (q[3] || !out.length) out.push([]); out[out.length - 1].push([q[0], q[1]]); }); return out; };
const hm = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s % 60).padStart(2, '0'); };
T.monitorar = p => { const a = area(p.id); return '<div class="tela" data-s="mon">' + topo('Monitorando ' + a.nome, a.cultura + ' · ' + virg(a.haDig || a.ha) + ' ha', '<button class="ib" data-act="fim" aria-label="Finalizar">' + ico('check') + '</button>') +
  '<div class="faixa-sync mon-fx"><div class="mon-l1"><i class="dot" id="gdot"></i><b id="gst">Procurando o GPS</b><span class="cnt"><span><b id="mi">0</b><i id="mil"> pontos</i></span><span><b id="md">0</b> m</span><span><b id="mtm">00:00</b> dentro</span></span></div>' +
  '<div class="mon-l2" id="gsub">GPS ligado, gravando · tela acesa até Finalizar</div></div>' +
  '<div class="mapa" id="mp"><div class="mapael" id="mm"></div><div class="sobre mon-dist" id="mdist" hidden><b></b><small></small></div><div class="sobre mon-ctl"><button class="ib" data-act="centra" aria-label="Centralizar em mim">' + ico('gps') + '</button><button class="ib" data-act="travar" aria-label="Travar a tela">' + ico('trava') + '</button></div>' +
  '<div class="sobre" style="left:8px;right:8px;bottom:8px;display:flex;gap:8px"><button class="btn" style="flex:1;background:var(--ab1)" data-act="pausa" id="bpa">' + ico('pausa') + 'Pausar</button><button class="btn pr" style="flex:2" data-act="marcar">' + ico('pino') + 'Marcar ponto</button></div><div class="sheet cheia" id="sh"></div></div>' +
  '<div class="mon-trava" id="mtrava" hidden><div class="mon-tv-c">' + ico('trava') + '<b>Tela travada</b><span>A gravação continua. Segure o botão para destravar.</span><button class="btn mon-tv-b" id="mtvb"><i class="mon-tv-p"></i><span>Segure para destravar</span></button></div></div></div>'; };
function refMon() {
  const a = M.a, m = S.mapa; if (!m) return; m.limpar(); m.areas([a], { estado: () => ({ nivel: 'X' }), rotulos: false, neutro: true, onClick: () => {} });
  (M.trechos || [M.caminho]).forEach(tr => m.caminho(tr)); m.pinos(M.pontos, { nivelDe: pt => nivelPtTodas(pt, a), cor: true, num: true, onClick: () => {} });
  $('#mi').textContent = M.pontos.length; $('#md').textContent = Math.round(M.d); contaMon(); distMon();
}
/* barra: dentro/fora, pausa, sem sinal e o tempo dentro, sempre a partir do estado do motor */
/* v0.6.5 · M60-13: mede uma vez se "Dentro do <nome>" cabe ao lado dos números; se não, a faixa fica com duas linhas */
function faixaLinhas() {
  const l = $('.mon-l1'), g = $('#gst'); if (!l || !g || !M.a) return; const t = g.textContent;
  /* mede com números já grandes (como no fim de uma visita longa), para não mudar de linha no meio */
  const nums = [['#mi', '99'], ['#md', '9999'], ['#mtm', '9:59:59']].map(([s, v]) => { const e = $(s); const a = e ? e.textContent : ''; if (e) e.textContent = v; return [e, a]; });
  l.classList.remove('mon-2l'); g.textContent = 'Na borda do ' + M.a.nome; /* v0.7.38: mede com o texto mais longo */ const corta = g.scrollWidth > g.clientWidth + 1; g.textContent = t; nums.forEach(([e, a]) => { if (e) e.textContent = a; });
  l.classList.toggle('mon-2l', corta);
}
/* v0.6.28 · ITEM 471: a MESMA regra na faixa e na trava do ponto: o motor confirmou a entrada, ou a posição está no desenho
   ou até a folga (10 m) para fora dele. O tempo "dentro" continua sendo o do motor. */
/* v0.7.38 · ITEM 968: dentro do desenho de verdade (sem a folga); fora dele mas dentro da folga, a faixa diz "Na borda do" */
function noDesenhoMon() { if (!M.pos || !M.a) return false; const aneis = M.a.aneis && M.a.aneis.length ? M.a.aneis : [M.a.poly]; return aneis.some(P => Geo.dentro(M.pos, P)); }
function naAreaMon() {
  if (M.mo && M.mo.estado().dentro) return true; if (!M.pos || !M.a) return false;
  const aneis = M.a.aneis && M.a.aneis.length ? M.a.aneis : [M.a.poly], folga = Motor.PADRAO.folga || 10;
  return aneis.some(P => Geo.dentro(M.pos, P) || Motor.aBorda(M.pos, P) <= folga);
}
function barraMon() {
  if (!M.mo || !$('#gst')) return; const e = M.mo.estado(), st = $('#gst'), sub = $('#gsub'), dot = $('#gdot');
  const agora = Date.now(), velha = e.ultLeitura && agora - e.ultLeitura > 60000 ? Math.round((agora - e.ultLeitura) / 60000) : 0;
  st.textContent = !M.run ? 'Gravação pausada' : M.semGps ? (M.pos ? 'Sem GPS: lugar marcado no mapa' : 'Sem GPS: toque no mapa onde você está') : !M.pos ? 'Procurando o GPS' : (naAreaMon() ? (noDesenhoMon() ? 'Dentro do ' : 'Na borda do ') : 'Fora do ') + M.a.nome; /* v0.7.38 · ITEM 968 */
  const fora = M.run && !M.semGps && !!M.pos && !naAreaMon(); st.classList.toggle('fora', fora);
  /* v0.6.29 · ITEM 467: vibração dupla quando muda entre Dentro e Fora (no máximo uma a cada 15 s, para a borda não ficar vibrando) */
  if (M.run && !M.semGps && M.pos) { const dentro = !fora; if (M.dentroAnt !== undefined && dentro !== M.dentroAnt && Date.now() - (M.tVibraArea || 0) > 15000) { M.tVibraArea = Date.now(); vibra([90, 80, 90]); } M.dentroAnt = dentro; }
  if (dot) { dot.classList.toggle('off', M.semGps || !M.run); dot.classList.toggle('fora', fora); }
  sub.textContent = !M.run ? 'O tempo pausado não conta' : M.semGps ? 'Mais de 2 min sem sinal fica fora da conta' :
    'GPS ligado, gravando' + (velha ? ' · última leitura há ' + velha + ' min' : M.prec ? ' · ±' + Math.round(M.prec) + ' m' : '') + (M.wake ? ' · tela acesa' : '');
  $('#mtm').textContent = hm(e.msDentro); $('#md').textContent = Math.round(e.distM); $('#mi').textContent = M.pontos.length; contaMon(); distMon(); /* v0.6.15 · "3 de 4 pontos" e a distância do último ponto */
}
/* o GPS parou de responder: vibração longa uma vez, se continuar sem sinal por 8 s (ITEM 467; o celular avisa falhas de um instante) */
const GPS_VIBRA_MS = 8000;
function gpsErro(err) { if (err && err.code === 3) return; const antes = M.semGps; M.semGps = true; if (M.mo) M.mo.semSinal(Date.now()); if (!antes && M.pos) { clearTimeout(M.tVibraGps); M.tVibraGps = setTimeout(() => { if (M.semGps && visitaViva()) vibra(500); }, GPS_VIBRA_MS); } /* revisor R5 */ barraMon(); }
function gpsPos(c, prec) {
  const t = Date.now(); M.pos = c; M.prec = prec; M.semGps = false; S.mapa && S.mapa.eu(c, prec);
  if (M.mo) {
    const r = M.mo.leitura({ lat: c[0], lng: c[1], prec: prec || 0, t }), e = M.mo.estado();
    if (r === 'ok' && e.nTrilha !== M.nTr) { trilhaMon(); S.mapa && S.mapa.limpar && refMon(); }
    guardaMon(false);
  }
  barraMon();
  if (M.seguir && S.mapa) S.mapa.map.panTo(c, { animate: !REDUZ_MOV(), duration: .4 });
}
/* sem GPS: o toque no mapa só diz onde marcar o ponto; não entra no tempo nem na distância (o tempo sem sinal vira lacuna) */
function gpsManual(c) { M.pos = c; M.prec = null; S.mapa && S.mapa.eu(c); barraMon(); }
function trilhaMon() { const tr = M.mo.trilha(); M.nTr = tr.length; M.trechos = trechosDe(tr); M.caminho = tr.map(q => [q[0], q[1]]); M.d = M.mo.estado().distM; }
/* guarda a atividade no aparelho (no máximo a cada 5 s; sempre ao marcar ponto) para não perder nada se a aba fechar */
function guardaMon(forca) {
  if (!M.mo || M.salvo) return; const t = Date.now(); if (!forca && t - M.ultGuarda < 5000) return; M.ultGuarda = t;
  const o = { v: 1, areaId: M.a.id, inicio: M.inicio, estadio: M.estadio, run: M.run, deixada: !!M.deixada, vid: M.vid, executor: M.executor, amostra: amVisita(), pontos: M.pontos.map(p => { const o = Object.assign({}, p, { fotos: [], nf: p.fotosOk ? (p.fotos.length || p.nf || 0) : (p.nf || 0), fp: p.fotos.length && !p.fotosOk ? p.fotos.length : 0 }); delete o.fotosOk; return o; }), /* nf só conta foto já guardada; fp = fotos ainda gravando (se o app cair agora, o aviso diz) */ semFotos: !!M.semFotos, motor: M.mo.exportar(), em: t };
  try { localStorage.setItem(GUARDA, JSON.stringify(o)); M.guardaFalhou = false; } catch (e) { if (!M.guardaFalhou) toast('A memória do celular está cheia: a visita não está sendo guardada'); M.guardaFalhou = true; }
}
/* as fotos de cada ponto são guardadas uma vez só, à parte */
/* v0.6.3 · as fotos da visita em aberto ficam no banco grande do navegador (IndexedDB), e não mais no localStorage,
   que só aceita uns 5 MB por site. O rascunho da visita (pequeno, sem fotos) continua no localStorage, que se lê na hora.
   Fotos guardadas por uma versão antiga, no localStorage, ainda são lidas (e passam para o banco na próxima gravação). */
const FOTOS_IDB = (typeof window !== 'undefined' && window.MONITORAMENTO_SEM_IDB) ? undefined : Dados.guardaIDB('monitoramento-fotos-abertas' + SUF_LOCAL);
/* chave no localStorage (versões antigas e o caminho sem banco) e no banco (com o id da visita: fotos de outra visita nunca se misturam) */
const chaveFoto = i => GUARDA + '-f' + i, chaveFotoIDB = (vid, i) => GUARDA + '-' + vid + '-f' + i;
function guardaLS(k, fotos) { try { localStorage.setItem(k, JSON.stringify(fotos)); return true; } catch (e) { return false; } }
/* grava as fotos de um ponto; p.fotosOk = já estão guardadas (o rascunho só diz que o ponto tem foto depois disso) */
function guardaFotos(p) {
  if (!p.fotos.length || p.fotosOk) return Promise.resolve(true); const k = chaveFoto(p.i), vid = M.vid;
  const fim = ok => { if (ok) { p.fotosOk = true; if (!M.salvo) guardaMon(true); } else M.semFotos = true; return ok; };
  if (FOTOS_IDB) return FOTOS_IDB.gravar(chaveFotoIDB(vid, p.i), p.fotos).then(r => { if (r != null) { try { localStorage.removeItem(k); } catch (e) {} return fim(true); } return fim(guardaLS(k, p.fotos)); /* banco falhou: tenta o jeito antigo */ });
  return Promise.resolve(fim(guardaLS(k, p.fotos)));
}
function fotosGuardadas(p, vid) {
  if (!p.nf) return Promise.resolve([]); const k = chaveFoto(p.i), ls = () => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
  if (!FOTOS_IDB) return Promise.resolve(ls());
  return FOTOS_IDB.ler(chaveFotoIDB(vid, p.i)).then(v => { if (Array.isArray(v) && v.length) return v; const a = ls();
    /* foto de versão antiga (localStorage): passa para o banco agora, para liberar o localStorage */
    if (a.length) FOTOS_IDB.gravar(chaveFotoIDB(vid, p.i), a).then(r => { if (r != null) { try { localStorage.removeItem(k); } catch (e) {} } });
    return a; });
}
/* v0.6.5 · M40-06: só uma visita aberta por vez entre abas e janelas do app. A aba que está com a visita segura uma trava
   do navegador (Web Locks), que se solta sozinha quando a visita acaba ou a aba fecha (mesmo com o app no fundo). Antes de
   começar, continuar ou descartar, o app pergunta se outra aba está com a trava. Sem a Web Locks (navegador antigo), fica como antes. */
/* revisor D: a demonstração e o app da fazenda (mesmo endereço) têm travas separadas */
const travaNome = () => 'monitoramento-visita:' + (Mon.modoLocal || Mon.ponte ? ((Mon.op && Mon.op.banco) || 'demo') : 'nuvem');
const temLocks = () => typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function';
let TRAVA_SEGURA = false; /* revisor C: seLivre já pegou a trava e está abrindo a visita */
/* pega a trava para a visita aberta agora (I.monitorar). Revisor B: se a concessão chega depois de a pessoa já ter saído
   (ou entrado noutra visita), a trava é devolvida na hora */
function pegaTrava() {
  if (!temLocks() || M.soltaTrava || TRAVA_SEGURA) return Promise.resolve(true);
  const vid = M.vid;
  return new Promise(ok => { navigator.locks.request(travaNome(), { ifAvailable: true }, l => { if (!l) { ok(false); return null; } if (!M.ativa || M.salvo || M.vid !== vid || M.soltaTrava) { ok(true); return null; } ok(true); return new Promise(solta => { M.soltaTrava = () => { M.soltaTrava = null; solta(); }; }); }).catch(() => ok(true)); });
}
const soltaTrava = () => { if (M.soltaTrava) M.soltaTrava(); };
/* true = outra aba está com uma visita aberta agora (só para decidir o que mostrar; quem age usa seLivre) */
function outraAbaComVisita() {
  if (!temLocks() || M.soltaTrava) return Promise.resolve(false);
  return navigator.locks.query().then(q => (q.held || []).some(x => x.name === travaNome()), () => false);
}
function avisoOutraAba() {
  const g = guardada(), a = g && area(g.areaId);
  sheet('gsh2', '<div class="grip"></div><div class="sh-h"><h2>' + (a ? 'A visita do ' + esc(a.nome) + ' está aberta em outra aba' : 'Há uma visita aberta em outra aba') + '</h2></div><div class="sh-b"><div style="color:var(--atx2)">Só uma visita fica aberta por vez. Ela está aberta em outra aba ou janela do Monitoramento neste celular (ou no app instalado). Continue por lá; ou feche aquela aba (no app instalado, tire-o da lista de apps recentes) e tente de novo.</div></div><div class="sh-f"><div class="lin"><button class="btn pr" data-act="fecha">Entendi</button></div></div>');
}
/* revisor C e H: começar, continuar e descartar acontecem DENTRO da trava (pergunta e ação de uma vez só), e um toque
   duplo não roda duas vezes. Se a ação abriu a visita, a trava fica com ela até a visita acabar; senão, é devolvida. */
let SE_LIVRE_OCUPADO = false;
function seLivre(fn) {
  if (SE_LIVRE_OCUPADO) return; if (!temLocks() || M.soltaTrava) { fn(); return; }
  SE_LIVRE_OCUPADO = true;
  navigator.locks.request(travaNome(), { ifAvailable: true }, l => {
    SE_LIVRE_OCUPADO = false; if (!l) { avisoOutraAba(); return null; }
    TRAVA_SEGURA = true; try { fn(); } finally { TRAVA_SEGURA = false; }
    /* a tela da visita começa no próximo quadro (I.monitorar): se a ação abriu a visita, a trava fica guardada para ela;
       se a tela não chegar a começar (Voltar na hora), a trava é devolvida em 2 s */
    const top = S.stack[S.stack.length - 1];
    if (top && top.t === 'monitorar' && !M.soltaTrava) return new Promise(solta => { M.soltaTrava = () => { M.soltaTrava = null; solta(); }; setTimeout(() => { const t2 = S.stack[S.stack.length - 1]; if (!(M.ativa && !M.salvo && t2 && t2.t === 'monitorar')) soltaTrava(); }, 2000); });
    return null;
  }).catch(() => { SE_LIVRE_OCUPADO = false; fn(); });
}
const guardada = () => { try { const o = JSON.parse(localStorage.getItem(GUARDA) || 'null'); return o && o.v === 1 && area(o.areaId) && (o.deixada || Date.now() - o.em < 24 * 3600e3) ? o : null; } catch (e) { return null; } };
const limpaGuarda = () => { if (FOTOS_IDB) FOTOS_IDB.limpar(); try { Object.keys(localStorage).filter(k => k === GUARDA || k.indexOf(GUARDA + '-f') === 0).forEach(k => localStorage.removeItem(k)); } catch (e) {} };
async function telaAcesa() {
  if (!('wakeLock' in navigator) || document.visibilityState !== 'visible' || M.wake || M.pedindo || !M.ativa) { barraMon(); return; }
  M.pedindo = true;
  try { const w = await navigator.wakeLock.request('screen'); if (!M.ativa || M.wake) w.release().catch(() => {}); else { M.wake = w; w.addEventListener('release', () => { if (M.wake === w) M.wake = null; barraMon(); }); } } catch (e) {}
  M.pedindo = false; barraMon();
}
function visMon() { if (!M.mo || M.salvo) return; const t = Date.now(); if (document.visibilityState === 'hidden') { M.mo.oculto(t); guardaMon(true); } else { M.mo.visivel(t); telaAcesa(); barraMon(); } }
I.monitorar = (n, p) => {
  const a = area(p.id), g = p.retomar ? guardada() : null;
  Object.assign(M, { a, pontos: g ? g.pontos.map(q => Object.assign({}, q, { fotos: [] })) : [], semFotos: g ? !!g.semFotos : false, trechos: [], nTr: 0, ativa: true, caminho: [], pos: null, prec: null, d: 0, run: g ? g.run !== false : true, semGps: false, seguir: true, cur: null, salvo: false, inicio: g ? g.inicio : new Date().toISOString(), ultGuarda: 0, estadio: g ? estDoRascunho(g) : null, estAbre: false, /* v0.7.36 · ITEM 965: a visita nova começa sem estádio */ dentroAnt: undefined, tVibraArea: 0, deixada: false, salvando: false, vid: (g && g.vid) || DB.novoId(), executor: (g && g.executor) || usuario(), amostra: amDaGuardada(g) }); if (M.estadio != null) M.pontos.forEach(q => { delete q.estadio; }); /* v0.7.36 (revisor, achado 4): o estádio passou para a visita */
  /* v0.6.3 · as fotos voltam do banco do navegador sem travar a tela; salvar a visita espera por elas */
  M.fotosProntas = Promise.all(M.pontos.map(q => fotosGuardadas(q, M.vid).then(f => { q.fotos = f; q.fotosOk = !!f.length; }))).then(() => {
    /* foto que não chegou a ser guardada (o app caiu logo depois de salvar o ponto): avisa, em vez de sumir calado */
    const perdeu = M.pontos.filter(q => (q.fp || (q.nf && !q.fotos.length))).length; M.pontos.forEach(q => { delete q.fp; });
    if (perdeu && M.ativa) setTimeout(() => toast(perdeu === 1 ? 'A foto de 1 ponto não chegou a ser guardada' : 'As fotos de ' + perdeu + ' pontos não chegaram a ser guardadas'), 700);
  });
  M.cfgMotor = (window.MONITORAMENTO_TESTE || {}).motor;
  M.mo = Motor.criar({ poly: a.poly, aneis: a.aneis, de: g ? g.motor : null, cfg: (window.MONITORAMENTO_TESTE || {}).motor }); /* MONITORAMENTO_TESTE só existe nos testes */
  if (g) { M.mo.retomar(g.em, Date.now()); if (g.deixada && !M.run) { M.mo.continuar(Date.now()); M.run = true; } trilhaMon(); }
  S.mapa = Mapa.criar($('#mm'), { centro: Geo.centro(a.poly), zoom: 18, giro: true }); S.mapa.giroBotoes($('#mp .mon-ctl')); /* v0.6.21 · ITEM 442 */ refMon(); S.mapa.fit(a.aneis && a.aneis.length > 1 ? a.aneis.flat() : a.poly, { animar: false, padding: [50, 50] });
  S.mapa.map.on('dragstart', () => { M.seguir = false; });
  S.mapa.map.on('click', ev => { if (M.semGps) gpsManual([ev.latlng.lat, ev.latlng.lng]); });
  $('#bpa').innerHTML = M.run ? ico('pausa') + 'Pausar' : ico('play') + 'Continuar';
  M.tm = setInterval(() => { if (!$('#mtm') || !M.mo) return; M.mo.batida(Date.now()); barraMon(); }, 1000);
  /* sem timeout: celular parado pode ficar sem leitura nova, e isso não é falta de sinal */
  if (navigator.geolocation) M.gps = navigator.geolocation.watchPosition(pos => { try { Rumo.gps(pos.coords); } catch (e) {} gpsPos([pos.coords.latitude, pos.coords.longitude], pos.coords.accuracy); }, gpsErro, { enableHighAccuracy: true, maximumAge: 0 });
  else { M.semGps = true; }
  pegaTrava().then(ok => { if (!ok && M.ativa && !M.salvo) { M.salvo = true; S.stack[S.stack.length - 1].guard = null; S.stack.pop(); mostrar(-1); setTimeout(avisoOutraAba, 300); } });
  document.addEventListener('visibilitychange', visMon); telaAcesa(); barraMon(); faixaLinhas(); if (g) { guardaMon(true); toast(g.deixada ? 'Visita retomada. O tempo fora contou como pausa' : 'Atividade retomada: ' + a.nome); } else guardaMon(true);
  window.addEventListener('resize', faixaLinhas);
  n._fim = () => { M.ativa = false; clearTimeout(M.tVibraGps); soltaTrava(); window.removeEventListener('resize', faixaLinhas); window.removeEventListener('beforeunload', M.antesFechar); if (!M.salvo && !M.deixada && !M.pontos.length) limpaGuarda(); clearInterval(M.tm); document.removeEventListener('visibilitychange', visMon); if (M.gps != null && navigator.geolocation) navigator.geolocation.clearWatch(M.gps); M.gps = null; try { if (M.wake) M.wake.release(); } catch (e) {} M.wake = null; };
  /* ITEM 209 (22/11): depois que a pessoa entrou na área, sair da atividade sempre pede confirmação */
  S.stack[S.stack.length - 1].guard = () => {
    if (M.salvo) return false; const e = M.mo ? M.mo.estado() : null, entrou = !!(e && e.entradas.length), n = M.pontos.length; if (!n && !entrou) return false;
    const oq = [n ? (n === 1 ? '1 ponto marcado' : n + ' pontos marcados') : '', entrou ? hm(e.msDentro) + ' dentro da área' : ''].filter(Boolean).join(' e ');
    sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>Sair da visita do ' + esc(M.a.nome) + '?</h2></div><div class="sh-b"><div style="color:var(--atx2)">Ainda não foi salva: ' + oq + '. Para sair agora e voltar depois (almoço, outra tarefa), guarde no celular: o tempo fora conta como pausa.</div></div><div class="sh-f"><div class="lin"><button class="btn pr" data-act="deixaVisita">' + ico('pausa') + 'Guardar e continuar depois</button></div><div class="lin"><button class="btn" data-act="fecha">Voltar à visita</button><button class="btn cr" data-act="descartaVisita">Descartar</button></div></div>'); return true;
  };
  M.antesFechar = ev => { const e = M.mo && M.mo.estado(); if (!M.salvo && e && (e.entradas.length || M.pontos.length)) { guardaMon(true); ev.preventDefault(); ev.returnValue = ''; } };
  window.addEventListener('beforeunload', M.antesFechar);
};
function pausaMon() { const t = Date.now(); M.run = !M.run; if (M.run) M.mo.continuar(t); else M.mo.pausar(t); $('#bpa').innerHTML = M.run ? ico('pausa') + 'Pausar' : ico('play') + 'Continuar'; guardaMon(true); barraMon(); }
/* trava contra toque no bolso: segurar 500 ms destrava */
function travaMon(on) {
  const el = $('#mtrava'); if (!el) return; M.trava = on; clearTimeout(M.tvSai); if (!on) { el.classList.add('fecha'); M.tvSai = setTimeout(() => { el.hidden = true; el.classList.remove('fecha'); }, 150); return; } el.classList.remove('fecha'); el.hidden = false;
  const b = $('#mtvb'); let tm = null; const solta = () => { clearTimeout(tm); b.classList.remove('seg'); };
  b.onpointerdown = ev => { ev.preventDefault(); b.classList.add('seg'); tm = setTimeout(() => { solta(); travaMon(false); toast('Tela destravada'); }, 500); };
  b.onpointerup = b.onpointerleave = b.onpointercancel = solta;
}
function marcar() {
  /* v0.6.2 · M60-02: o segundo toque de um toque duplo não abre outro ponto nem empilha a gaveta */
  if (M.salvando || layers.some(f => f.sheet === 'sh') || Date.now() - (M.tSalvo || 0) < 600) return;
  if (!M.pos) { toast(M.semGps ? 'Toque no mapa para marcar onde você está' : 'Aguardando o GPS'); return; }
  /* v0.6.0 · ITEM 251: só marca ponto quem está dentro da área (o motor confirmou a entrada, ou a posição está dentro do desenho) */
  if (!naAreaMon()) { toast('Você está fora do ' + M.a.nome + '. Entre na área para marcar o ponto'); return; }
  const i = M.pontos.length + 1; M.cur = { i, lat: +M.pos[0].toFixed(6), lng: +M.pos[1].toFixed(6), hora: new Date().toTimeString().slice(0, 5), fotos: [], v: {} }; M.estAbre = false; M.busca = ''; /* v0.7.42: cada ponto começa sem busca */ /* v0.7.36 · ITEM 965: o ponto não tem estádio próprio; vale o da visita (M.estadio) */ pragasDe(M.a).forEach(g => (g.indicadores || []).forEach(i => { M.cur.v[i.id] = 0; })); /* v0.6.13 · ITEM 373: só as pragas da cultura da área */
  M.tAbriu = Date.now(); sheet('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Ponto ' + i + '<small>' + esc(M.a.nome) + ' · agora</small></h1></div><div class="form larg" id="pf"></div><div class="rodape"><button class="btn" data-act="camera">' + ico('cam') + 'Câmera</button><button class="btn pr" data-act="salvarPt">' + ico('check') + 'Salvar ponto</button></div>', () => { M.cur = null; }); M.maisAb = false; M.descOk = false; guardaPonto(); pfBody(); /* v0.6.30: fechar no X descarta o ponto aberto (a bateria não salva depois) */
}
/* v0.5.0 · uma linha por indicador, do jeito da Cropwise: cada amostra é uma planta.
   média → quantas unidades atacadas na planta (sem teto, dá para digitar); porcentagem → quantas de `base` avaliadas;
   presença → Não ou Sim. */
const maxInd = i => (Sev.tipoDe(i) === 'porcentagem' && !Sev.semBase(i) ? Sev.baseDe(i) : Sev.tipoDe(i) === 'presenca' ? 1 : 999); /* v0.6.14 · ITEM 384: sem a base, conta os atacados sem teto */
function linhaInd(i, v) {
  const t = Sev.tipoDe(i), un = i.unidade || '', sub = t === 'porcentagem' ? (Sev.semBase(i) ? (un || 'atacados') + ' nesta planta (falta a base)' : 'de ' + Sev.baseDe(i) + ' ' + (un || 'avaliados')) : t === 'presenca' ? 'tem nesta planta?' : (un ? un + ' nesta planta' : 'quantos nesta planta');
  const nome = '<div class="g"><span class="pr-in">' + esc(i.nome) + '</span><small>' + esc(sub) + '</small></div>';
  if (t === 'presenca') return '<div class="pr-l">' + nome + '<div class="seg2" role="group" aria-label="' + esc(i.nome) + '"><button data-act="pres" data-i="' + esc(i.id) + '" data-v="0" class="' + (v ? '' : 'on') + '" aria-pressed="' + !v + '">Não</button><button data-act="pres" data-i="' + esc(i.id) + '" data-v="1" class="' + (v ? 'on' : '') + '" aria-pressed="' + !!v + '">Sim</button></div></div>';
  return '<div class="pr-l">' + nome + '<div class="step"><button data-act="mv" data-i="' + esc(i.id) + '" data-d="-1" aria-label="Menos ' + esc(i.nome) + '">−</button><input class="stp-n" data-i="' + esc(i.id) + '" inputmode="numeric" pattern="[0-9]*" value="' + (v || 0) + '" aria-label="' + esc(i.nome) + '"><button data-act="mv" data-i="' + esc(i.id) + '" data-d="1" aria-label="Mais ' + esc(i.nome) + '">+</button></div></div>';
}
function pfBody() {
  const c = M.cur, sc = $('#pf').scrollTop;
  $('#pf').innerHTML = avisoPerto() + nadaHTML() + '<div class="faixa" id="fx">' + c.fotos.map(f => '<div class="ft"><img src="' + f + '" alt="" style="width:100%;height:100%;object-fit:cover"></div>').join('') + '<button class="ft add" data-act="camera">' + ico('cam') + '<span>Adicionar<br>foto</span></button></div>' +
    estHTML() + /* v0.7.36 · ITEM 965 */
    '<div class="fld"><span>Nesta planta</span>' + pontoAvisoCult(M.a) + buscaPontoHTML() + '<div id="pf-pr">' + pragasPontoHTML(c) + '</div></div>'; /* v0.6.15 · "Não olhei" por praga · v0.7.42: busca */
  $('#pf').scrollTop = sc; buscaPontoLiga();
}
function salvarPonto(forcado) {
  if (!M.cur) return;
  /* v0.6.29 · ITEM 470: sem estádio não salva (só a bateria a 5% salva como está) */
  if (M.estadio == null && !forcado) { const e = $('#pf .est'); if (e) { e.classList.add('falta'); e.scrollIntoView({ block: 'center', behavior: REDUZ_MOV() ? 'auto' : 'smooth' }); } toast('Toque no estádio da área antes de salvar'); return false; } M.tSalvo = Date.now(); const semAntes = M.semFotos, nf = M.cur.fotos.length;
  const p = M.cur, n = M.pontos.length + 1; M.pontos.push(p); M.cur = null; voltar(); refMon(); barraMon(); guardaMon(true); vibra(60); /* v0.6.29 · ITEM 467 */
  /* v0.6.2 · M40-03: o aviso de memória cheia não fica escondido atrás do "Ponto salvo" */
  toast('Ponto ' + n + ' salvo' + (M.guardaFalhou ? ', mas a memória do celular está cheia: a visita não está sendo guardada' : ''));
  if (nf) guardaFotos(p).then(ok => { if (!ok && !semAntes && !M.salvo) toast('Ponto ' + n + ' salvo, mas as fotos não couberam na memória do celular'); });
}
/* resumo da atividade (o mesmo do relatório): tempo dentro, total, distância, pontos, e o que mais houver */
function resumoMon() {
  const e = M.mo.estado(), extra = [];
  if (e.msPausa >= 1000) extra.push('pausa ' + Motor.fmtMs(e.msPausa));
  if (e.lacunas.length) { const f = e.lacunas.filter(x => x[2] !== 'sinal').length, sn = e.lacunas.length - f; extra.push(Motor.fmtMs(e.msLacuna) + ' fora da conta (' + [f ? (f === 1 ? '1 vez' : f + ' vezes') + ' com o app fechado' : '', sn ? (sn === 1 ? '1 vez' : sn + ' vezes') + ' sem sinal' : ''].filter(Boolean).join(', ') + ')'); }
  if (e.entradas.length > 1) extra.push(e.entradas.length + ' entradas na área');
  if (e.precMedia != null) extra.push('GPS ±' + Math.round(e.precMedia) + ' m em média');
  if (e.descPrec + e.descSalto) extra.push((e.descPrec + e.descSalto) + (e.descPrec + e.descSalto === 1 ? ' leitura descartada' : ' leituras descartadas'));
  return { e, extra };
}
function textoTeste() {
  const { e, extra } = resumoMon(), hh = ms => ms ? new Date(ms).toTimeString().slice(0, 8) : '—';
  return ['Teste do motor · ' + M.a.nome + ' · ' + hojeStr(), 'Início ' + hh(e.ini) + ' · agora ' + hh(Date.now()), 'Tempo dentro: ' + hm(e.msDentro), 'Tempo total: ' + hm(e.msTotal), 'Pausa: ' + hm(e.msPausa) + ' · fora da conta: ' + hm(e.msLacuna) + (e.lacunas.length ? ' (' + e.lacunas.map(x => hh(x[0]) + '–' + hh(x[1]) + (x[2] === 'sinal' ? ' sem sinal' : ' app fechado')).join(', ') + ')' : ''),
    'Distância: ' + Math.round(e.distM) + ' m', 'Pontos marcados: ' + M.pontos.length, 'Entradas e saídas: ' + (e.entradas.map(x => hh(x[0]) + '–' + (x[1] ? hh(x[1]) : 'agora')).join(', ') || 'nenhuma'),
    'Leituras aceitas: ' + e.aceitas + ' · descartadas por precisão: ' + e.descPrec + ' · por salto: ' + e.descSalto + (e.precMedia != null ? ' · precisão média ±' + Math.round(e.precMedia) + ' m' : ''), 'Versão ' + (typeof VERSAO !== 'undefined' ? VERSAO : '')].join('\n');
}
function finalizar() {
  M.mo.batida(Date.now()); const n = M.pontos.length, { e, extra } = resumoMon(), big = (v, l) => '<span class="mon-n"><b>' + v + '</b><small>' + l + '</small></span>';
  sheet('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Finalizar visita<small>' + esc(M.a.nome) + '</small></h1></div><div class="form larg">' +
    '<div class="mon-res">' + big(hm(e.msDentro), 'dentro da área') + big(hm(e.msTotal), 'tempo total') + big(Math.round(e.distM) + ' m', 'distância') + big(n, n === 1 ? 'ponto' : 'pontos') + '</div>' +
    (extra.length ? '<div class="mon-ext">' + esc(extra.join(' · ')) + '</div>' : '') +
    amostraFinal() + (n ? '<div class="aviso C">Depois de salvar, a visita aparece no mapa e na Semana.</div>' : '<div class="aviso D">Marque pelo menos um ponto antes de salvar.</div>') + '</div>' +
    '<div class="rodape"><button class="btn" data-act="fecha">Continuar</button><button class="btn pr ' + (n ? '' : 'des') + '" data-act="salvaVisita">' + ico('check') + 'Salvar visita</button></div>');
}
const CONF_K = 'monitoramento-conferencia' + SUF_LOCAL; let confMem = null; const conferencia = () => { if (confMem) return confMem; try { return JSON.parse(localStorage.getItem(CONF_K) || 'null'); } catch (e) { return null; } };
async function copiaTeste() { const cf = conferencia(); if (!cf) { toast('Nenhuma visita salva neste celular ainda'); return; } const t = cf.texto; try { await navigator.clipboard.writeText(t); toast('Resultado copiado'); } catch (e) { sheetTroca('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Resultado do teste</h1></div><div class="form larg"><textarea class="inp" style="min-height:260px" readonly>' + esc(t) + '</textarea></div>'); } }
/* v0.4.0: a visita vai primeiro para a caixa de saída do aparelho (Saida) e só depois para a nuvem; o guardado da
   atividade só é apagado quando a caixa confirma que guardou. A conta sai de uma cópia do motor: se não der para
   guardar, a visita continua aberta como estava. */
async function salvarVisita() {
  if (M.salvando || M.salvo) return; M.salvando = true; const bt = $('#sh [data-act=salvaVisita]'); if (bt) { bt.classList.add('des'); bt.lastChild.textContent = 'Salvando'; }
  if (M.fotosProntas) await M.fotosProntas; /* v0.6.3: as fotos de uma visita retomada já voltaram do banco */
  const a = M.a, fim = Motor.criar({ poly: a.poly, aneis: a.aneis, de: M.mo.exportar(), cfg: M.cfgMotor }).encerrar(Date.now()), tr = M.mo.trilha(), k = Math.max(1, Math.ceil(tr.length / 400)), cam = [], cortes = [];
  tr.forEach((q, i) => { if (q[3] || i % k === 0 || i === tr.length - 1) { if (q[3] && cam.length) cortes.push(cam.length); cam.push(q); } });
  const min = ms => Math.round(ms / 6000) / 10;
  /* a data é a do começo da visita (uma visita guardada de um dia para o outro não vira visita de hoje) */
  const dia = ms => new Date(ms - new Date(ms).getTimezoneOffset() * 60000).toISOString().slice(0, 10), dIni = dia(fim.ini || Date.now());
  const doc = { areaId: a.id, data: dIni === dia(Date.now()) ? hojeStr() : dIni, executor: M.executor || usuario(), inicio: new Date(fim.ini || Date.now()).toISOString(), fim: new Date(fim.fim).toISOString(),
    distM: Math.round(fim.distM), minutos: Math.max(1, Math.round(fim.msTotal / 60000)), minDentro: min(fim.msDentro), minTotal: min(fim.msTotal), minPausa: min(fim.msPausa), minLacuna: min(fim.msLacuna),
    entradas: fim.entradas.map(x => ({ e: new Date(x[0]).toISOString(), s: x[1] ? new Date(x[1]).toISOString() : null })),
    gps: { precMedia: fim.precMedia == null ? null : Math.round(fim.precMedia), aceitas: fim.aceitas, descPrec: fim.descPrec, descSalto: fim.descSalto }, motor: 'c1',
    /* o caminho vai como texto (o Firestore recusa lista dentro de lista); cortes = onde começa cada trecho */
    pontos: M.pontos, estadio: M.estadio, /* v0.7.36 · ITEM 965: o estádio da área fica na visita */ amostragem: Object.assign({ minimo: pontosMin(a, amVisita()) }, amVisita()), caminho: Geo.codifica(cam.map(c => [+c[0].toFixed(6), +c[1].toFixed(6)])), cortes };
  let r;
  try { r = await Fv.guardar(M.vid, 'visitas', doc, 'Visita ' + a.nome); /* v0.7.6: na nuvem, cada foto num registro */ } catch (e) { M.salvando = false; if (bt) { bt.classList.remove('des'); bt.lastChild.textContent = 'Salvar visita'; } toast(e && e.code === 'grande' ? e.message : 'Não deu para guardar a visita no celular. Ela continua aberta: tente de novo'); return; }
  confMem = { area: a.nome, quando: new Date().toISOString(), texto: textoTeste() }; try { localStorage.setItem(CONF_K, JSON.stringify(confMem)); } catch (e) {} /* revisor R6: se não couber, vale nesta sessão */ /* v0.6.29 · ITEM 468: a conferência fica em Mais › Sobre */
  M.mo.encerrar(fim.fim); M.salvo = true; limpaGuarda(); layers.length = 0; S.stack = [{ t: 'mapa' }]; mostrar(-1);
  /* o aviso sai depois da troca de tela; se a nuvem recusar, esse aviso vem por último (não pode ser coberto) */
  let mostrou = false; const recusa = 'Não deu para enviar a visita do ' + a.nome + '. Ela fica no celular: veja em Sincronização';
  if (r.grande) { setTimeout(() => toast('A visita ficou grande demais (fotos demais). Ela fica no celular: veja em Sincronização'), 300); return; }
  setTimeout(() => { mostrou = true; if (!M.recusada) toast(!temSinal() ? 'Visita guardada. Sai quando houver sinal' : Mon.modoLocal ? 'Visita salva neste celular' : 'Visita guardada e enviando') /* v0.6.24 · ITEM 452: sem login nada vai para a nuvem (o "sem sinal" da demonstração continua simulando o campo) */; }, 300);
  M.recusada = false; r.enviada.then(x => { if (x.ok || x.erro === 'esperando-fotos') return; /* v0.7.6: esperando as fotos não é recusa (a Sincronização mostra) */ M.recusada = true; if (mostrou) toast(recusa); else setTimeout(() => toast(recusa), 320); });
}
/* sair agora e continuar depois (almoço): pausa, guarda no aparelho e volta ao mapa, que mostra o aviso da visita em aberto */
/* v0.6.4 · forcado = a bateria chegou a 5%: guarda sem a pergunta (com um ponto aberto não sai, para o ponto não se perder) */
async function deixarMon(forcado) {
  if (!M.mo || M.salvo || M.salvando || M.deixando) return false; M.deixando = true;
  const bt = $('#sh [data-act=deixaVisita]'); if (bt) { bt.classList.add('des'); bt.lastChild.textContent = 'Guardando'; } /* v0.6.3: a espera aparece na tela */
  /* v0.6.2 · M40-02: primeiro garante as fotos (só as que ainda não estão guardadas); se não couberem, não sai (elas sumiriam) */
  M.semFotos = false; if (M.fotosProntas) await M.fotosProntas; await Promise.all(M.pontos.map(guardaFotos)); M.deixando = false;
  if (!M.mo || M.salvo || M.salvando) return false;
  /* se, enquanto guardava, a pessoa voltou à visita ou abriu um ponto, não sai (o ponto em andamento não se perde) */
  if (M.cur || (!forcado && (!layers.some(f => f.sheet === 'sh') || !$('#sh [data-act=deixaVisita]')))) return false; const t = Date.now(), antes = M.mo.exportar(), run = M.run;
  M.run = false; M.mo.deixar(t); M.deixada = true; clearTimeout(M.tVibraGps); guardaMon(true);
  /* confere que o que ficou no aparelho é ESTA gravação (com a memória cheia sobraria o rascunho antigo) */
  const gg = guardada();
  if (!gg || !gg.deixada || gg.em !== M.ultGuarda || M.semFotos) {
    M.mo = Motor.criar({ poly: M.a.poly, aneis: M.a.aneis, de: antes, cfg: M.cfgMotor }); M.run = run; M.deixada = false; guardaMon(true); /* o rascunho volta a ser o da visita em andamento */
    $('#bpa').innerHTML = M.run ? ico('pausa') + 'Pausar' : ico('play') + 'Continuar'; if (!forcado) voltar(); toast(M.semFotos ? 'A memória do celular está cheia: as fotos não cabem. Salve a visita agora ou libere espaço' : 'A memória do celular está cheia: não deu para guardar a visita'); return false;
  }
  layers.length = 0; const cur = S.stack[S.stack.length - 1]; cur.guard = null; S.stack = [{ t: 'mapa' }]; mostrar(-1);
  if (!forcado) setTimeout(() => toast('Visita guardada no celular. Continue pelo aviso no mapa'), 300);
  return true;
}
/* ao abrir o app: se ficou uma atividade pela metade (aba fechada, celular reiniciou), oferece continuar */
/* "às 12:03", "ontem às 17:00" ou "em 19/11 às 17:00" (aviso no mapa e pergunta de continuar) */
function quandoGuardou(ms) {
  const dia = x => new Date(x - new Date(x).getTimezoneOffset() * 60000).toISOString().slice(0, 10), h = ' às ' + new Date(ms).toTimeString().slice(0, 5), d = dia(ms);
  return d === dia(Date.now()) ? h.slice(1) : d === dia(Date.now() - 864e5) ? 'ontem' + h : 'em ' + fmtD(d) + h;
}
async function ofereceRetomar(abrindo, outraId) {
  const g0 = guardada(); if (!g0 || (abrindo && g0.deixada) || SO_PC()) return;
  if (!TRAVA_SEGURA && await outraAbaComVisita()) { if (!abrindo) avisoOutraAba(); return; } /* v0.6.5 · M40-06: a outra aba está com ela (dentro de seLivre a trava já é desta aba) */
  const g = guardada(); if (!g) return; S.retOutra = outraId || null; const a = area(g.areaId), n = (g.pontos || []).length, outra = outraId && area(outraId);
  const de = g.executor && g.executor !== usuario() ? ' Começada por ' + g.executor + '.' : '';
  sheet('gsh2', '<div class="grip"></div><div class="sh-h"><h2>Continuar a visita do ' + esc(a.nome) + '?</h2></div><div class="sh-b"><div style="color:var(--atx2)" id="ret-txt">' +
    (outra ? 'Só uma visita fica aberta por vez no celular. Continue a do ' + esc(a.nome) + ' ou descarte para começar a do ' + esc(outra.nome) + '. ' : '') +
    'Ela ficou aberta' + (n ? ' com ' + n + (n === 1 ? ' ponto marcado' : ' pontos marcados') : '') + '. ' + (g.deixada ? 'Guardada ' + quandoGuardou(g.em) + ' para continuar depois; o tempo fora conta como pausa.' : 'O tempo em que o app ficou fechado não entra na conta.') + esc(de) + (g.semFotos ? ' As fotos não couberam na memória do celular e ficaram de fora.' : '') +
    '</div></div><div class="sh-f" id="ret-f"><div class="lin"><button class="btn cr" data-act="retDescarta">Descartar</button><button class="btn pr" data-act="retoma">Continuar</button></div></div>');
}
/* descartar pede uma segunda confirmação (apaga a manhã inteira) */
function confirmaDescarte() {
  const g = guardada(), f = $('#ret-f'), tx = $('#ret-txt'); if (!g || !f) return; const n = (g.pontos || []).length;
  tx.textContent = 'Descartar apaga a visita do ' + area(g.areaId).nome + (n ? ', com ' + n + (n === 1 ? ' ponto marcado' : ' pontos marcados') : '') + ' e todo o tempo gravado. Não dá para desfazer.';
  f.innerHTML = '<div class="lin"><button class="btn" data-act="retoma">Continuar a visita</button><button class="btn cr" data-act="retDescartaOk">Descartar mesmo</button></div>';
}
/* v0.6.2 · M60-04: "Descartar" na pergunta "Sair da visita" também pede a segunda confirmação */
function confirmaDescarteVisita() {
  const f = $('#sh .sh-f'), b = $('#sh .sh-b'); if (!f || !b) return; const n = M.pontos.length;
  b.innerHTML = '<div style="color:var(--atx2)">Descartar apaga a visita do ' + esc(M.a.nome) + (n ? ', com ' + n + (n === 1 ? ' ponto marcado' : ' pontos marcados') : '') + ' e todo o tempo gravado. Não dá para desfazer.</div>';
  f.innerHTML = '<div class="lin"><button class="btn" data-act="fecha">Voltar à visita</button><button class="btn cr" data-act="descartaVisitaOk">Descartar mesmo</button></div>';
}

/* ---- Semana ---- */
const NS = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
const linhasSemana = () => D.areas.map(a => { const e = estado(a); return { a, e, venc: e.visita ? e.venc : -99 }; }).sort((x, y) => x.venc - y.venc);
/* v0.7.25 · ITEM 877: Atrasados, Hoje e Próximos dias no ícone de informação (os mesmos números dos grupos da lista) */
/* v0.7.38 · ITEM 967: o prazo de verdade de cada área no ícone de informação da Semana (o padrão é 7 dias; o talhão pode ter outro) */
CAB_TX.semana = () => { const ps = [...new Set(D.areas.map(a => +a.prazoDias || Sev.PRAZO_PADRAO_DIAS))]; return ps.length === 1 ? 'Cada área é visitada a cada ' + ps[0] + ' dias' : 'Cada área no seu prazo (' + ps.sort((x, y) => x - y).join(', ') + ' dias)'; };
CAB_INFO.semana = tl => [...tl.querySelectorAll('#sl .gr')].map(g => /^(.*) · (\d+)$/.exec(g.textContent.trim())).filter(Boolean).map(m => [m[1], m[2], /Atrasad/.test(m[1])]);
T.semana = () => {
  const L = linhasSemana(), dias = Array.from({ length: 7 }, (_, i) => addDias(hojeStr(), i)), cont = dias.map((_, i) => L.filter(r => i === 0 ? r.venc <= 0 : r.venc === i).length), mx = Math.max(1, ...cont);
  return '<div class="tela" data-s="semana">' + topoRaiz('Semana', 'Próximos 7 dias, pela prioridade') + /* v0.7.26: no PC, a lista à esquerda e o mapa e o resumo à direita (semanapc.js) */ '<div class="sem-pc"><div class="sem-esq"><div class="sem"><div class="cols">' + cont.map((c, i) => '<button class="' + (S.dsel === i ? 'on' : '') + '" data-act="dia" data-v="' + i + '" aria-label="' + c + (c === 1 ? ' área' : ' áreas') + '"><span>' + c + '</span><i style="height:' + Math.max(4, c / mx * 46) + 'px"></i></button>').join('') + '</div><div class="esc">' + dias.map((d, i) => '<div class="' + (i === 0 ? 'hoje' : '') + '">' + (i === 0 ? 'hoje' : NS[new Date(d + 'T12:00:00Z').getUTCDay()]) + '<b>' + d.slice(8) + '</b></div>').join('') + '</div></div><div class="lista" id="sl">' + semLista() + '</div></div><div class="sem-lado" id="sem-lado">' + semLadoHTML() + '</div></div></div>';
};
function semGrupos() {
  const L = linhasSemana(), d = S.dsel;
  return d >= 0 ? [[d === 0 ? 'Atrasados e de hoje' : 'Vencem neste dia', semOrdena(L.filter(r => d === 0 ? r.venc <= 0 : r.venc === d))]] : [['Atrasados', semOrdena(L.filter(r => r.venc < 0))], ['Hoje', semOrdena(L.filter(r => r.venc === 0))], ['Próximos dias', semOrdena(L.filter(r => r.venc > 0))]];
}
function semLista() {
  const L = linhasSemana(), d = S.dsel;
  const g = (t, arr) => arr.length ? '<div class="gr">' + t + ' · ' + arr.length + '</div>' + arr.map(r => { const v = r.venc, w = r.e.nivel; return '<button class="row" data-act="abrir" data-v="' + esc(r.a.id) + '"><i class="sw ' + (w === 'X' ? '' : w) + '" style="width:12px;height:12px;border-radius:4px;' + (w === 'X' ? 'background:var(--mX)' : '') + '"></i><div class="g"><b>' + esc(r.a.nome) + '</b><small>' + esc(r.a.cultura) + ' · <b class="sit ' + w + '">' + (NOMESEV[w] || 'Sem visita') + '</b>' + (r.e.visita ? ' · última visita ' + haDias(r.e.dias) : '') + '</small></div><span style="font-size:12.5px;font-weight:600;color:' + (v < 0 ? 'var(--acr)' : 'var(--atx2)') + '">' + (r.e.visita ? prazoTxt(v) : 'agora') + '</span>' + ico('dir', 'sp') + '</button>'; }).join('') : '';
  /* v0.7.26 · ITEM 889: dentro de cada grupo, a ordem por prioridade; ITEM 885: no PC, a mesma lista em colunas (v0.7.27: a tabela da Cwork) */
  const grupos = semGrupos();
  if (!grupos.some(x => x[1].length)) return (d >= 0 ? '<div style="padding:30px;text-align:center;color:var(--atx3)">Nenhuma área vence neste dia.</div>' : '');
  return '<div class="sem-rows">' + grupos.map(x => g(x[0], x[1])).join('') + '</div><div class="sem-tw">' + semTabela(grupos) + '</div>';
}

/* ---- Anotações ---- */
const notasOrd = () => D.notas.slice().sort((a, b) => (a.data < b.data ? 1 : -1));
/* v0.6.29 · ITEM 475: o estado escrito, no lugar do ícone da nuvem. Sem login nada sai do celular (ITEM 452). */
const notaEspera = n => DB.fila.lista().some(x => x.carga && x.carga.col === 'notas' && x.carga.id === n.id);
const notaEstado = n => (Mon.modoLocal ? 'salva só neste celular' + (n.avisar ? (Mon.ponte ? ' (o aviso à equipe sai quando a nuvem estiver ligada)' : ' (o aviso à equipe precisa de login)') : '') /* v0.7.0 · revisor 11 */ : notaEspera(n) ? 'esperando internet' : 'enviada' + (n.avisar ? ' · equipe avisada' : ''));
const notasLista = () => notasOrd().map(n => '<div class="row"><div class="g"><b>' + esc(n.assunto) + '</b><small>' + [fmtD(n.data), esc(n.areaId ? (area(n.areaId) || {}).nome || n.areaId : ''), notaEstado(n)].filter(Boolean).join(' · ') /* v0.7.2 · crítico: sem dois pontos seguidos sem local */ + '</small></div></div>').join('') || '<div style="padding:30px;text-align:center;color:var(--atx3)">Nenhuma anotação ainda.</div>';
CAB_INFO.notas = () => [['Anotações', D.notas.length]]; /* v0.7.25 · ITEM 877 */
T.notas = () => '<div class="tela" data-s="notas">' + topoRaiz('Anotações', 'Ocorrências com assunto e aviso') + '<div class="lista" id="nl">' + notasLista() + '</div><div class="rodape"><button class="btn pr" data-act="novaNota">' + ico('mais') + 'Nova anotação</button></div><div class="sheet cheia" id="sh"></div></div>';
let NF = { fotos: [], loc: null };
function formNota() {
  /* v0.6.29 · ITEM 475: começa na área onde a pessoa está; longe de todas, na última área aberta */
  const ult = S.A && area(S.A.id) ? S.A.id : null, ini = visitaViva() && M.a ? M.a.id : ult;
  NF = { fotos: [], loc: ini || (D.areas[0] && D.areas[0].id), mexeu: false };
  sheet('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Nova anotação</h1></div><div class="form larg"><label class="fld"><span>Assunto</span><input class="inp" id="n-ass" placeholder="Ex.: Cigarrinha na borda do TD02" autocomplete="off"></label><div id="n-loc">' + ddHTML('nloc', 'Local', D.areas.map(a => [a.id, a.nome]), NF.loc) + '</div><label class="fld"><span>O que você viu</span><textarea class="inp" id="n-txt" placeholder="Descreva rapidamente"></textarea></label><div class="faixa" id="n-fx"><button class="ft add" data-act="camera">' + ico('cam') + '<span>Foto</span></button></div><div style="display:flex;align-items:center;gap:10px;min-height:44px;border:1px solid var(--abd);border-radius:var(--rs);padding:0 12px;background:var(--ab1)"><span style="flex:1"><b>Avisar a equipe</b><small style="display:block;color:var(--atx3);font-size:12.5px">' + (Mon.modoLocal ? 'Avisa só quando a nuvem estiver ligada. Por enquanto fica só marcado na anotação' : 'Quem monitora este local recebe o aviso') + '</small></span><button class="sw2 on" id="n-av" data-act="swl" aria-label="Avisar a equipe"></button></div></div><div class="rodape"><button class="btn" data-act="fecha">Cancelar</button><button class="btn pr" data-act="salvaNota">Salvar anotação</button></div>');
  posAgora(pos => { const a = areaOnde(pos), el = $('#n-loc'); if (!a || NF.mexeu || !el || !$('#n-ass')) return; NF.loc = a.id; el.innerHTML = ddHTML('nloc', 'Local', D.areas.map(x => [x.id, x.nome]), NF.loc); }); /* revisor R2: depois que a gaveta existe */
}
function salvarNota() {
  const as = $('#n-ass').value.trim(); if (!as) { toast('Escreva o assunto da anotação'); $('#n-ass').focus(); return; }
  const doc = { assunto: as, areaId: NF.loc, data: hojeStr(), avisar: $('#n-av').classList.contains('on'), texto: $('#n-txt').value.trim(), fotos: NF.fotos, autor: usuario() };
  nvGrava('notas', doc, 'Anotação: ' + as).catch(() => toast('A anotação não foi guardada: tente de novo')); voltar(); toast('Anotação salva'); /* v0.7.2: na nuvem, pela caixa */
}

