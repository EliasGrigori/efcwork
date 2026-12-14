/* ===== telas3.js ===== */
/* Monitoramento · telas3.js — Mais, Sincronização, Novo pivô, Novo talhão (3 passos), Pontos fixos, Pragas. */
const MAIS = [['tals', 'retang', 'Talhões', 'Cadastro, lugar no mapa e hectares'], ['piv', 'pivo', 'Novo pivô', 'Centro, raio e as áreas de cada um, no lugar real'], ['pfx', 'pino', 'Pontos fixos', 'Pluviômetro e pontos genéricos no mapa'], ['prg', 'praga', 'Pragas', 'Cadastro e limites dos indicadores'], ['faz', 'fazenda', 'Fazenda', 'Contorno da fazenda e estruturas (sede, poço...)'], ['amos', 'amostra', 'Pontos da visita', 'Quantos pontos por área e a distância entre eles'], ['sync', 'sync', 'Sincronização', 'Cópia de segurança e conexão'], ['sobre', 'info', 'Sobre', 'Versão e conferência da última visita']];
T.mais = () => '<div class="tela" data-s="mais">' + topoRaiz('Mais') + '<div class="lista">' + MAIS.filter(m => !(m[0] === 'piv' && !nvPodeFazenda()) /* v0.7.3: dentro do Cwork o pivô volta (pivcw.js); o colaborador não vê */ && (nvPodeFazenda() || NV_TELAS_LIDER.indexOf(m[0]) < 0)).map(m => /* v0.7.0: pivô novo cria talhões (v0.7.2) */ '<button class="row" data-act="go" data-v="' + m[0] + '" style="min-height:64px">' + ico(m[1]) + '<div class="g"><b>' + m[2] + '</b><small>' + m[3] + '</small></div>' + ico('dir', 'sp') + '</button>').join('') + vibraLinha() + '</div><p style="text-align:center;color:var(--atx3);font-size:13px;margin:16px 0">Monitoramento · versão ' + VERSAO + '</p><div class="sheet lat" id="sh"></div><div class="lat-fundo" data-act="fecha"></div></div>'; /* v0.7.19 */
/* v0.7.19 (ITEM 655, comentário do dono, 03/12: tela que não enche a tela inteira pode ser janela lateral): "Pontos da visita" e
   "Sobre" abrem por cima do Mais, numa janela na direita; toque fora, Fechar, Esc ou o Voltar do celular fecham. */
const JAN_LAT = ['amos', 'sobre'];
function janelaLat(id) {
  const el = document.createElement('div'); CAB_FORA = true; try { el.innerHTML = T[id]({}); } finally { CAB_FORA = false; } const tela = el.firstElementChild, h1 = tela.querySelector('.mh-nm h1'), ii = tela.querySelector('.mh-i[data-sub]'), corpo = tela.querySelector('.form');
  /* v0.7.25: a janela lateral mantém o cabeçalho de gaveta (nome e o texto pequeno) */
  sheet('sh', '<div class="top"><h1>' + esc(h1.textContent) + (ii ? '<small>' + esc(ii.dataset.sub) + '</small>' : '') + '</h1><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div>' + corpo.outerHTML);
}
/* v0.6.29 · ITEM 467: a chave da vibração */
const vibraLinha = () => { const on = vibrarLigado(); return '<div class="row" style="min-height:64px">' + ico('vibra') + '<div class="g"><b>Vibrar no campo</b><small>' + (podeVibrar() ? 'Ao salvar o ponto, ao entrar ou sair da área e se o GPS sumir' : 'Este celular não deixa o app vibrar') + '</small></div>' + (podeVibrar() ? '<button class="sw2 ' + (on ? 'on' : '') + '" data-act="vibrar" role="switch" aria-checked="' + on + '" aria-label="Vibrar no campo"></button>' : '') + '</div>'; };
/* v0.6.29 · ITEM 468: Sobre, com a conferência da última visita (antes era um botão no Finalizar) */
T.sobre = () => { const cf = conferencia(); return '<div class="tela" data-s="sobre">' + topo('Sobre') + '<div class="form larg"><div class="kv" style="border:1px solid var(--abd);border-radius:var(--r);padding:12px"><span>Versão</span><b>' + esc(VERSAO) + '</b></div>' + (Mon.ponte ? '<div class="aviso C">Dentro do Cwork: os talhões vêm do cadastro do Cwork. Visitas, pragas, anotações e desenhos ficam só neste celular, até a nuvem ser ligada. Faça a cópia de segurança de vez em quando.</div>' : '') + /* v0.7.0 */
  '<div style="border:1px solid var(--abd);border-radius:var(--r);padding:12px;display:flex;flex-direction:column;gap:10px"><div><b>Conferência da última visita</b><small style="display:block;color:var(--atx3);font-size:12.5px">' + (cf ? esc(cf.area) + ' · ' + diaHora(cf.quando) + '. Tempo, distância, pontos e GPS, para conferir com um cronômetro.' : 'Nenhuma visita salva neste celular ainda.') + '</small></div>' +
  (cf ? '<button class="btn" data-act="copiaTeste">' + ico('nota') + 'Copiar o resultado da última visita</button>' : '') + '</div></div><div class="sheet cheia" id="sh"></div></div>'; };

/* ---- Sincronização ---- */
/* com login, "sem sinal" é o do próprio celular; sem login, só o simulado da demonstração (revisor da v0.6.28) */
const temSinal = () => DB.online.get() && (Mon.modoLocal || navigator.onLine !== false);
/* v0.6.24 · ITEM 452: sem login (demonstração e, por enquanto, dentro do Cwork) nada vai para a nuvem: a tela não pode dizer "Conectado" */
const syncSub = () => (Mon.recusou ? 'A nuvem recusou: guardando no celular' : Mon.modoLocal ? (DB.online.get() ? 'Salvo só neste celular' : 'Sem sinal (simulado) · salvo só neste celular') : (temSinal() ? 'Conectado' : 'Sem sinal: guardando no celular'));
T.sync = () => { const on = DB.online.get(), loc = Mon.modoLocal; return '<div class="tela" data-s="sync">' + topo('Sincronização', syncSub()) + '<div class="form larg">' +
  (loc && !Mon.ponte ? '<div style="display:flex;align-items:center;gap:10px;min-height:44px;border:1px solid var(--abd);border-radius:var(--rs);padding:0 12px;background:var(--ab1)"><span style="flex:1"><b>Conexão</b><small style="display:block;color:var(--atx3);font-size:12.5px">Demonstração: simula estar sem sinal no campo</small></span><button class="sw2 ' + (on ? 'on' : '') + '" data-act="onoff" aria-label="Conexão"></button></div>' : '') +
  copiaSecao() + lpLinha() + '<div id="des-s" style="display:none;flex-direction:column;gap:10px"></div><div class="gr" style="padding:0" id="fila-t">Esperando</div><div id="fila" class="caixa" style="border:1px solid var(--abd);border-radius:var(--r);overflow:hidden"></div><div id="esp" class="kv" style="border:1px solid var(--abd);border-radius:var(--r);padding:12px"></div><p style="color:var(--atx3);font-size:12.5px;margin:0">' + (loc ? (Mon.ponte ? 'Dentro do Cwork, por enquanto, só os talhões vêm da nuvem: o resto fica salvo só neste celular. Faça a cópia de segurança de vez em quando.' : 'Sem login, nada sai deste celular: tudo fica salvo só nele. Faça a cópia de segurança de vez em quando.') : 'Tudo o que você grava fica no celular e sai sozinho quando houver sinal.') + ' Os mapas já abertos ficam guardados; na primeira vez em cada fazenda é preciso internet.</p></div></div>'; };
/* v0.4.0 · por que uma visita guardada ainda não saiu; com erro, há "Tentar de novo" */
const MOTIVO = { 'esperando-fotos': 'Esperando as fotos subirem; sai depois delas', grande: 'Fotos demais: fica salva só neste celular', 'permission-denied': 'Não enviada: a nuvem recusou. Fica neste celular', unavailable: 'Sem sinal', 'so-lider': 'Só o Líder ou o Administrador muda isso', 'sem-acesso': 'Sem acesso ao Monitoramento', 'outra-pessoa': 'Outra pessoa entrou no Cwork: sai quando você voltar' };
I.sync = () => { refDes(); refEspaco(); refPersiste(); }; /* v0.7.7: refDes também refaz a lista Esperando */
/* v0.6.3 · quanto o app ocupa no celular e quanto o navegador deixa usar (as fotos da visita em aberto agora usam esse espaço) */
const tamTxt = b => (b >= 1e9 ? virg(b / 1e9, 1) + ' GB' : b >= 1e6 ? virg(b / 1e6, 1) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');
function refEspaco() {
  const e = $('#esp'); if (!e) return; const st = navigator.storage;
  if (!st || !st.estimate) { e.innerHTML = '<span>Espaço no celular</span><b>o navegador não informa</b>'; return; }
  Promise.all([st.estimate(), st.persisted ? st.persisted().catch(() => false) : Promise.resolve(false)]).then(([q, fixo]) => {
    const el = $('#esp'); if (!el) return; const livre = Math.max(0, (q.quota || 0) - (q.usage || 0));
    el.innerHTML = '<span>Usado pelo app</span><b>' + tamTxt(q.usage || 0) + '</b><span>Ainda cabe</span><b>' + tamTxt(livre) + '</b><span>Guardado de vez</span><b>' + (fixo ? 'sim' : 'não: ' + (matchMedia('(display-mode: standalone)').matches ? 'faça a cópia de vez em quando' : 'instale o app na tela inicial')) /* v0.6.28 · ITEM 458: diz o que fazer */ + '</b>';
  }).catch(() => { const el = $('#esp'); if (el) el.innerHTML = '<span>Espaço no celular</span><b>o navegador não informa</b>'; });
}
/* v0.6.28 · ITEM 458: o que ainda espera, numa lista só e com o estado escrito. A visita da caixa de saída também passa pela
   fila de gravação: aparece uma vez (pela caixa, que sabe o erro). Sem login nada vai para a nuvem (ITEM 452). */
const estadoEspera = (fem, indo) => (Mon.modoLocal ? 'Salv' + fem + ' só neste celular' : 'Guardad' + fem + (!temSinal() ? ', sai quando tiver internet' : indo ? ', enviando' : ', ainda não saiu'));
/* hora do celular (a fila guarda em UTC) */
const diaHora = iso => { const d = new Date(iso), z = n => String(n).padStart(2, '0'); return z(d.getDate()) + '/' + z(d.getMonth() + 1) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes()); };
/* "Tentar de novo": com erro, ou parada sem ninguém mandando */
const podeTentar = x => x.erro !== 'grande' && (!!x.erro || (temSinal() && !SAIDA.enviando(x.id)));
function listaEsperaHTML(vis, falhou) {
  const ids = {}; vis.forEach(x => { ids[x.col + '/' + x.id] = 1; });
  const fila = DB.fila.lista().filter(x => !(x.carga && ids[x.carga.col + '/' + x.carga.id]));
  /* v0.7.6: as fotos que esperam (registro próprio) entram na linha da visita ou anotação dona delas: "3 fotos" */
  const FC = typeof Fv !== 'undefined' ? Fv.COL : 'fotos', porDono = {}, nfTxt = n => n === 1 ? '1 foto' : n + ' fotos';
  const erroDe = {}; vis.filter(x => x.col === FC).forEach(x => { const k = (x.doc && x.doc.donoId) || ''; porDono[k] = (porDono[k] || 0) + 1; if (x.erro && !erroDe[k]) erroDe[k] = x; }); /* revisor B: a linha das fotos mostra o motivo e o Tentar de novo */
  const dono = k => vis.find(y => y.col !== FC && y.id === k); /* as fotos de cada visita ou anotação numa linha só, logo depois dela */
  const linhas = vis.filter(x => x.col !== FC).map(x => '<div class="row"><div class="g"><b>' + esc(x.rot) + '</b><small' + (x.erro ? ' class="er"' : '') + '>' + fmtD(x.doc.data || x.em.slice(0, 10)) + ' · ' + esc(x.erro ? MOTIVO[x.erro] || 'Não enviada: ' + x.erro : estadoEspera('a', SAIDA.enviando(x.id))) + '</small></div>' + (podeTentar(x) ? '<button class="btn sm" data-act="caixaTenta" data-v="' + esc(x.id) + '">Tentar de novo</button>' : '') + '</div>')
    .concat(Object.keys(porDono).map(k => { const e = erroDe[k]; return '<div class="row"><div class="g"><b>' + nfTxt(porDono[k]) + '</b><small' + (e ? ' class="er"' : '') + '>' + (dono(k) ? 'de: ' + esc(dono(k).rot) + ' · ' : 'de uma visita já enviada · ') + esc(e ? MOTIVO[e.erro] || 'Não enviadas: ' + e.erro : estadoEspera('a', false)) + '</small></div>' + (e && podeTentar(e) ? '<button class="btn sm" data-act="caixaTenta" data-v="' + esc(e.id) + '">Tentar de novo</button>' : '') + '</div>'; }))
    .concat(desEsperaLinhas()) /* v0.7.7: os desenhos que esperam a nuvem */
    .concat(fila.map(x => '<div class="row"><div class="g"><b>' + esc(x.t) + '</b><small>' + diaHora(x.d) + ' · ' + estadoEspera('o', true) + '</small></div></div>'));
  return { n: linhas.length, html: linhas.join('') || (falhou ? '' : '<div style="padding:16px;color:var(--atx3)">' + (Mon.modoLocal ? 'Nada esperando. Tudo fica salvo só neste celular.' : 'Tudo enviado.') + '</div>') };
}
let esperaVez = 0;
function refCaixa() {
  if (!$('#fila')) return; const vez = ++esperaVez;
  const poe = (vis, falhou) => { const el = $('#fila'), tt = $('#fila-t'); if (!el || !tt || vez !== esperaVez) return; const r = listaEsperaHTML(vis, falhou); el.innerHTML = (falhou ? '<div class="aviso D">Não deu para ler as visitas guardadas no celular.</div>' : '') + r.html; tt.textContent = falhou ? 'Esperando' : 'Esperando · ' + r.n; };
  if (!SAIDA) { poe([]); return; }
  SAIDA.lista().then(l => poe(l.sort((x, y) => (x.em < y.em ? -1 : 1))), () => poe([], true));
}
function tentaCaixa(id) { SAIDA.tentar(id).then(r => { toast(r.ok ? (Mon.modoLocal ? 'Visita salva neste celular' : 'Enviado') : 'Ainda não foi: ' + (MOTIVO[r.erro] || r.erro)); refCaixa(); }); }
function refFila() { const nl = $('#nl'); if (nl) nl.innerHTML = notasLista(); /* revisor R4 */ refCaixa(); refSync(); const t = $('.tela[data-s=sync] .mh-i'); if (t) t.dataset.sub = syncSub(); } /* v0.7.25: o texto pequeno mora no ícone de informação */

/* ---- mapa pequeno de prévia (sem interação) ---- */
function miniMapa(el, poly, extra) { if (Array.isArray(poly[0]) && Array.isArray(poly[0][0]) && poly.length === 1) poly = poly[0]; const varios = Array.isArray(poly[0]) && Array.isArray(poly[0][0]), tudo = varios ? poly.flat() : poly; const m = Mapa.criar(el, { centro: Geo.centro(tudo), zoom: 16 }); m.map.dragging.disable(); m.map.touchZoom.disable(); m.map.doubleClickZoom.disable(); m.map.scrollWheelZoom.disable(); m.map.boxZoom.disable(); m.map.keyboard.disable(); L.polygon(poly, { color: '#fff', weight: 2.2, fillColor: '#d9b46a', fillOpacity: .5, smoothFactor: .5 }).addTo(m.grupo); if (extra) extra(m); m.map.fitBounds(L.latLngBounds(tudo), { padding: [20, 20], animate: false }); return m; }
/* como no EFClaudian: o código não pode repetir nem com talhão desativado */
const nomeUsado = (n, exceto) => D.talhoes.some(t => t.id !== exceto && String(t.codigo || '').toUpperCase() === n.toUpperCase()) || D.pivos.some(p => p.nome.toUpperCase() === n.toUpperCase());
/* o EFClaudian tira a fazenda do começo do código: letras e 2 números (TD13, TD07) */
/* v0.7.24: o aviso de código fora do padrão saiu (Cwork v0.6.85: o código do talhão é livre) */

/* ---- C2 · Talhões: lista e detalhe ----
   O talhão é o cadastro oficial (sv2_talhoes no EFCwork). Aqui ele ganha o lugar real no mapa (desenho codificado) e mostra os
   dois hectares: o do documento (digitado) e o do desenho, com aviso quando passam de 5% de diferença (ITEM 204). */
/* v0.6.18 · ITEM 403: com partes sem cultivo, a diferença é do cultivado contra os hectares digitados */
const haParaDif = t => { if (!t.geo) return t.geoHa; const ar = areaDeTalhao(t); return ar && ar.util ? ar.ha : t.geoHa; };
const difHa = t => { const h = haDig(t); return t.geoHa && h ? (haParaDif(t) - h) / h : 0; };
const FONTE = { gpsp: 'GPS, onde você estava', cantos: 'cantos marcados no mapa', gps: 'caminhando a borda com o GPS', pivo: 'setor de pivô', arquivo: 'arquivo importado' };
const cmpCod = (a, b) => String(a.codigo || '').localeCompare(String(b.codigo || ''), 'pt-BR', { numeric: true });
const pivoNome = id => (pivo(id) || {}).nome || '';
function talsLista() {
  const at = D.talhoes.filter(talhaoAtivo).sort(cmpCod), sv = (D.pousio || []).filter(a => a.semTalhao); /* v0.7.4: partes do pivô sem talhão no Cwork */
  if (!at.length && !sv.length) return '<div style="padding:16px;color:var(--atx3)">Nenhum talhão cadastrado.</div>';
  const semHTML = sv.map(a => '<button class="row" data-act="psAb" data-v="' + esc(a.id) + '">' + miniForma(a, 'var(--atx3)') + '<div class="g"><b>' + esc(a.nome) + '</b><small>Pousio · sem talhão no Cwork</small></div><span class="tal-tag">Ligar</span>' + ico('dir', 'sp') + '</button>').join('');
  return at.map(t => { const sem = !t.geo, d = difHa(t);
    const sel = TS.sel === t.id;
    return '<button class="row' + (sel ? ' sel' : '') + '" data-act="talAb" data-v="' + esc(t.id) + '"' + (sel ? ' aria-current="true"' : '') + '>' + miniForma(sem ? null : areaDeTalhao(t), null) + '<div class="g"><b>' + esc(t.codigo) + '</b><small>' + (sel ? TAL_DICA() : esc([capital(t.cultura), t.pivo].filter(Boolean).join(' · '))) + '</small></div>' +
      (sem ? '<span class="tal-tag sem">Sem lugar no mapa</span>' : Math.abs(d) > .05 ? '<span class="tal-tag dif">Desenho ' + virg(t.geoHa, 1) + ' ha</span>' : '') +
      '<span class="tal-ha">' + virg(haDig(t) || (sem ? 0 : areaDeTalhao(t).ha), 1) + ' ha</span>' /* v0.6.27 · revisor 11: o mesmo número do mapa */ + ico('dir', 'sp') + '</button>'; }).join('') + semHTML + desTalsLinha(); /* v0.7.7 */
}
/* v0.6.6 · lista lateral como na Cropwise: o mapa com todos os talhões (em cima no celular, ao lado no PC); tocar na linha
   leva o mapa até o talhão e destaca; tocar de novo abre o talhão. Tocar no talhão do mapa escolhe a linha. */
const TS = { sel: null };
const TAL_DICA = () => (SO_PC() ? 'Clique de novo para abrir' : 'Toque de novo para abrir');
const talsSub = () => { const at = D.talhoes.filter(talhaoAtivo), sem = at.filter(t => !t.geo).length; return at.length + (at.length === 1 ? ' ativo' : ' ativos') + (sem ? ' · ' + sem + ' sem lugar no mapa' : ''); }; /* v0.6.28 · ITEM 455 */
/* v0.7.25 · ITEM 877: os números dos Talhões e a frase que ficava embaixo da lista vão para o ícone de informação */
CAB_INFO.tals = () => { const at = D.talhoes.filter(talhaoAtivo); return [['Ativos', at.length], ['Sem lugar no mapa', at.filter(t => !t.geo).length]]; };
CAB_TX.tals = () => Mon.ponte ? 'Talhão novo se cadastra no Cwork, em Coletas › Cadastros. ' + (desPode() ? 'Aqui você marca o lugar no mapa.' : DES_SO_LIDER) : '';
T.tals = p => { TS.sel = (p && p.sel) || null; /* revisor 13: voltando do talhão, a escolha e o lugar do mapa continuam */ return '<div class="tela" data-s="tals">' + topo('Talhões', talsSub()) + '<div class="tals-split"><div class="mapa tals-m" id="tsm"><div class="mapael" id="tsmm"></div></div><div class="lista" id="tl">' + talsLista() + '</div></div>' + (Mon.ponte ? '' /* v0.7.0; v0.7.25: a frase foi para o ícone de informação (CAB_TX.tals) */ : '<div class="rodape"><button class="btn" data-act="go" data-v="piv">' + ico('pivo') + 'Novo pivô</button><button class="btn pr" data-act="go" data-v="tal">' + ico('mais') + 'Novo talhão</button></div>') + '</div>'; };
/* a lista aparece primeiro; o mapa é montado quando a tela termina de entrar (250 ms), para a entrada não travar */
I.tals = n => { if (n) n._fim = () => euDesliga(); /* v0.7.3: o GPS do mapa desliga ao sair */ setTimeout(() => { const top = S.stack[S.stack.length - 1]; if (n && n.isConnected && view().lastElementChild === n && top && top.t === 'tals') talsMapa(n); }, REDUZ_MOV() ? 0 : 250); };
function talsMapa(n) { const at = areasDeTalhoes(D.talhoes).concat(pcPousioTodo()); /* revisor 5 · v0.7.4: com as partes sem talhão */ if (!$('#tsmm') || S.mapa) return; S.mapa = Mapa.criar($('#tsmm'), Object.assign(abreInicio(15), { giro: true })); S.mapa.giroBotoes(null, { pos: 'top:8px' }); /* v0.6.21 */ desenhaTals(true);
  const sel = TS.sel && at.find(a => a.id === TS.sel), alvo = sel ? [sel] : at;
  if (alvo.length && (sel || !abreLe())) S.mapa.fit(alvo.flatMap(a => a.aneis && a.aneis.length ? a.aneis.flat() : a.poly), { animar: false, padding: sel ? [28, 28] : [16, 16], maxZoom: 18 });
  if (sel) { const r = $('#tl .row.sel'); if (r) r.scrollIntoView({ block: 'nearest' }); }
  abreEmMim(S.mapa, 16, { nao: () => !!TS.sel }); /* v0.7.3: abre onde a pessoa está (voltando de um talhão escolhido, fica nele) */ }
function desenhaTals(primeiro) {
  const m = S.mapa; if (!m || !$('#tsmm')) return; const at = areasDeTalhoes(D.talhoes).concat(pcPousioTodo()); /* revisor 5 · v0.7.4: com as partes sem talhão */
  if (TS.sel && !at.some(a => a.id === TS.sel)) TS.sel = null; /* revisor 6: o talhão escolhido sumiu (apagado em outro aparelho) */
  m.limpar(!primeiro);
  m.areas(at, { estado: a => ({ nivel: a.id === TS.sel ? 'A' : 'X', rot: a.semTalhao ? 'sem talhão' : virg(a.haDig || a.ha, 1) + ' ha' }), sel: TS.sel, esmaecer: a => TS.sel && a.id !== TS.sel, onClick: a => talEscolhe(a.id, true) });
}
/* marca ou desmarca uma linha no lugar (revisor 4: sem recriar a lista, o fundo e o texto trocam suave) */
function marcaLinha(id, on) {
  const r = id && $('#tl .row[data-v="' + (window.CSS && CSS.escape ? CSS.escape(id) : id) + '"]'); if (!r) return null; const t = D.talhoes.find(x => x.id === id), sm = r.querySelector('.g small');
  r.classList.toggle('sel', on); if (on) r.setAttribute('aria-current', 'true'); else r.removeAttribute('aria-current');
  if (sm && t) { sm.textContent = on ? TAL_DICA() : [capital(t.cultura), t.pivo].filter(Boolean).join(' · '); entra(sm); } return r;
}
/* escolher um talhão: o mapa vai até ele e a linha fica marcada; tocar (ou Enter) de novo na linha abre */
function talEscolhe(id, doMapa) {
  if (/^sem:/.test(id)) { pcLigarAbre(id); return; } /* v0.7.4: parte do pivô sem talhão */
  const t = D.talhoes.find(x => x.id === id); if (!t) return;
  if (!t.geo || !$('#tsmm')) { go('talDet', { id }); return; }
  if (TS.sel === id && !doMapa) { go('talDet', { id }); return; }
  const foco = document.activeElement && document.activeElement.closest && document.activeElement.closest('#tl');
  marcaLinha(TS.sel, false); TS.sel = id; const cur = S.stack[S.stack.length - 1]; if (cur && cur.t === 'tals') cur.p = Object.assign({}, cur.p, { sel: id });
  const r = marcaLinha(id, true); if (r) { r.scrollIntoView({ block: 'nearest', behavior: REDUZ_MOV() ? 'auto' : 'smooth' }); if (foco) r.focus({ preventScroll: true }); }
  if (!S.mapa) return; /* o mapa ainda está sendo montado: ele já abre no talhão escolhido */
  desenhaTals(); const a = areaDeTalhao(t); S.mapa.fit(a.aneis && a.aneis.length ? a.aneis.flat() : a.poly, { padding: [28, 28], maxZoom: 18 });
}
/* dados mudaram: refaz a lista e o mapa, sem perder o foco do teclado (revisor 2) */
function refTals() { const tl = $('#tl'); if (!tl) return; /* v0.7.25: os números dos Talhões são calculados quando o ícone de informação abre (CAB_INFO.tals) */ const foco = document.activeElement && tl.contains(document.activeElement); tl.innerHTML = talsLista(); desenhaTals(); if (foco) { const r = tl.querySelector('.row.sel'); if (r) r.focus({ preventScroll: true }); } }
/* v0.6.12 · resumo das partes sem cultivo de uma área: "2 ruas, centro" */
const scResumo = a => { const rs = a.ruas || [], n = rs.filter(r => !r.div && !r.pv).length, np = rs.filter(r => r.pv).length, nd = rs.some(r => r.div), pv = a.pivoId ? pivo(a.pivoId) : null, c = pv && +pv.centroM > 0;
  return [n ? (n === 1 ? '1 rua' : n + ' ruas') : '', np ? (np === 1 ? '1 estrada do pivô' : np + ' estradas do pivô') : '', nd ? 'divisas' : '', c ? 'centro' : ''].filter(Boolean).join(', '); }; /* v0.6.18: separa as ruas do talhão, as do pivô e as divisas */
T.talDet = p => { const t = D.talhoes.find(x => x.id === p.id); if (!t) return '<div class="tela" data-s="talDet">' + topo('Talhão', '') + '<div class="form larg"><div class="aviso D">Este talhão não existe mais (pode ter sido apagado em outro aparelho).</div></div></div>'; const d = difHa(t), kv = (k, v) => '<span>' + k + '</span><b>' + v + '</b>', ar = t.geo ? areaDeTalhao(t) : null; /* v0.6.12 */
  return '<div class="tela" data-s="talDet">' + topo(t.codigo || '', capital(t.cultura)) + '<div class="form larg' + (t.geo ? ' tdg' : '') /* v0.7.8 · ITEM 644 */ + '">' +
    (t.geo ? '<div id="tdm" style="height:200px;border-radius:var(--r);overflow:hidden;border:1px solid var(--abd);position:relative;flex:none"></div>' : '<div class="aviso D">Este talhão ainda não tem o lugar marcado no mapa. Sem isso, o app não sabe quando a pessoa entra ou sai dele.' + (desPode() ? '' : ' ' + DES_SO_LIDER) + '</div>') +
    '<div class="kv">' + kv('Código', esc(t.codigo)) + kv('Cultura', esc(capital(t.cultura)) + (t.variedade ? ' · ' + esc(capital(t.variedade)) : '')) + (t.pivo ? kv('Pivô', esc(t.pivo)) : '') + (talhaoAtivo(t) ? '' : kv('Situação', 'Desativado' + (t.motivoInativo ? ' · ' + esc(t.motivoInativo) : ''))) + (t.divididoDe ? kv('Veio de', esc(t.divididoDe) + ' (dividido; desativado)') : '') + /* v0.6.26: o talhão dividido diz em quais partes */
    kv('Hectares', virg(haDig(t), 2) + ' ha') + /* v0.6.25: só os hectares digitados (o contrato saiu) */ (t.geo ? kv('Hectares medidos no mapa', virg(t.geoHa, 2) + ' ha') + (ar && ar.util ? kv('Hectares cultivados', virg(ar.ha, 2) + ' ha') : '') + kv(ar && ar.util ? 'Diferença do cultivado' : 'Diferença', (d >= 0 ? '+' : '') + virg(d * 100, 1) + '%') + kv('Lugar marcado por', esc((FONTE[t.geoFonte] || '—') + segueTxt(t.geoArcos, t.geoCantos ? Geo.decodifica(t.geoCantos)[0].length : 0))) : '') +
    (t.inicio ? kv('Desde', fmtD(t.inicio) + '/' + t.inicio.slice(0, 4)) : '') + '</div>' +
    (t.geo && talhaoAtivo(t) ? ptTalHTML(t) : '') + /* v0.7.18 */
    (t.geo ? '<button class="btn" data-act="talSem" data-v="' + esc(t.id) + '" style="width:100%">' + ico('retang') + (ar && ar.util ? 'Partes sem cultivo (' + scResumo(ar) + ')' : 'Ruas' + (t.pivoGeo ? ' e centro do pivô' : '') + ' sem cultivo') + '</button>' : '') +
    ((Mon.ponte ? pePode() && talhaoAtivo(t) : true) && t.geo && t.pivoGeo && pivo(t.pivoGeo.pivoId) ? /* v0.7.9: dentro do Cwork, só o Líder ★ e o Administrador, na fatia ativa */ '<button class="btn" data-act="pivEdita" data-v="' + esc(t.pivoGeo.pivoId) + '" style="width:100%">' + ico('pivo') + 'Editar o ' + esc(pivo(t.pivoGeo.pivoId).nome) + ' inteiro</button>' : '') + /* v0.6.16 */
    (t.geo && Math.abs(d) > .05 ? '<div class="aviso D">' + (ar && ar.util ? 'A área cultivada tem ' : 'O mapa mede ') + virg(Math.abs(d) * 100, 1) + '% ' + (d > 0 ? 'a mais' : 'a menos') + ' que os hectares informados' + '. Confira o contorno ou os hectares.</div>' : '') + histDesenhoHTML(t) + /* crítico 16: o aviso fica perto dos hectares */
    '</div><div class="rodape"' + (!desPode() && !t.geo ? ' hidden' : '') /* v0.7.7: sem nada para fazer, sem rodapé */ + '>' + (t.geo ? '<button class="btn" data-act="talBaixa" data-v="' + esc(t.id) + '">' + ico('baixar') + 'Baixar</button>' : '') + '<button class="btn pr" data-act="talMarca" data-v="' + esc(t.id) + '">' + ico('retang') + (t.geo ? (t.pivoGeo ? 'Editar só o ' + esc(t.codigo) : 'Editar o desenho') : 'Marcar o lugar no mapa') + '</button></div></div>'; /* crítico 2, A3: o mesmo rodapé do editor, meio a meio */ }; /* revisor 7: cabe ao lado de "Baixar" num celular de 360 px */
I.talDet = (n, p) => { const t = D.talhoes.find(x => x.id === p.id), el = n && n.querySelector('#tdm'); if (t && t.geo && el && n.isConnected && !el._leaflet_id) { const ar = areaDeTalhao(t); S.mapa = miniMapa(el, Geo.decodifica(t.geo), m => { const mi = roscaMiolo(ar); /* v0.7.23: a rosca também no detalhe (ITENS 719 a 721) */
    if (mi) m.grupo.eachLayer(l => { if (l.setStyle) l.setStyle({ stroke: false }); });
    (ar.semCult || []).forEach(q => L.polygon(q, { stroke: !mi, color: '#fff', weight: 1, dashArray: '3 4', fillColor: '#2b2a25', fillOpacity: .62, interactive: false }).addTo(m.grupo));
    if (mi) { roscaCorta(roscaAneis(Mapa.forma(ar)), mi.c, mi.r).forEach(ln => L.polyline(ln, { color: '#fff', weight: 2.2, interactive: false, className: 'mon-ros' }).addTo(m.grupo)); roscaCorta(roscaAneis(ar.semCult || []), mi.c, mi.r + Math.max(0.5, mi.r * 0.01)).forEach(ln => L.polyline(ln, { color: '#fff', weight: 1, dashArray: '3 4', interactive: false, className: 'mon-ros' }).addTo(m.grupo)); L.circleMarker(mi.c, { radius: 2.5, stroke: false, fillColor: '#fff', fillOpacity: .9, interactive: false, className: 'mon-ros mon-ros-c' }).addTo(m.grupo); } }); } }; /* v0.6.12: as partes sem cultivo por cima */ /* M60-01: todos os pedaços */

/* ---- C2 · Pivô em 2 etapas (v0.6.25 · ITEM 479; pedido do dono, 30/11, 17h59) ----
   Etapa 1 · pôr no lugar: o centro é o meio da tela (a mira); "Fixar o pivô aqui" guarda o centro.
   Etapa 2 · organizar as partes: o mapa mexe à vontade e o pivô fica parado (antes, arrastar o mapa para chegar numa
   borda levava o pivô junto). Cada parte é um talhão do cadastro do Cwork (um registro só): código digitado, cultura
   (ou "Em pousio", gravado como cultura POUSIO) e hectares digitados à mão (a medida do mapa não vale como hectare). */
const PF = { nome: '', raio: 260, n: 3, cortes: [0, 120, 240], mexeu: false, etapa: 1, pt: [] };
const PF_MAX = 12; /* antes 4: um quadrante pode virar duas partes (JD08.1 e JD08.2) */
const POUSIO = 'POUSIO';
/* as culturas com "Em pousio" antes de "Outra cultura" (que fica sempre no fim) */
const cultItensPousio = atual => { const l = culturasItens(atual); l.splice(l.length - 1, 0, [POUSIO, 'Em pousio']); return l; };
const cortesIguais = n => Array.from({ length: n }, (_, k) => k * 360 / n);
const ptNova = k => { const a = PF.pt[k - 1] || {}; return { cod: '', cult: a.cult || 'Acerola', ha: '', outra: !!a.outra, cultTxt: a.cultTxt || '' }; }; /* revisor 3: a nova parte copia a cultura escrita também */
const pfPtAjusta = () => { while (PF.pt.length < PF.n) PF.pt.push(ptNova(PF.pt.length)); PF.pt.length = PF.n; };
const pfPivoCen = () => (PF.etapa === 1 || !PF.cen ? S.mapa.sob($('#pf-mira')) : PF.cen); /* v0.7.3: o centro é o que está debaixo da mira */
T.piv = p => {
  if (!(p && p.id && pivCarrega(p.id))) Object.assign(PF, { id: null, livres: null, setIds: null, cods: null, nome: '', raio: 260, n: 3, cortes: cortesIguais(3), mexeu: false, etapa: 1, cen: null, pt: [], tentou: false, divM: 0, divM0: 0, divRuim: false, motivo: '', cenAntes: null, sair: false, cwEd: false }); /* revisor 1: nada da edição passa para o novo */
  else PF.cwEd = peLiga(); /* v0.7.9: dentro do Cwork, o editor muda só o raio e o centro */
  afZera(); /* v0.7.23 */
  PF.salvando = false; /* v0.7.9 · revisor A e B: nada de um salvamento anterior passa para esta tela */
  PF.giro = 0; PF.giroRuim = false; PF.div = {}; PF.trocou = false; PF.giroRef = PF.id ? desRef('piv', PF.id) : ''; /* v0.7.11; v0.7.21: divisas */
  if (p && p.retomar) PF.retomado = desAplica(PF, 'piv'); /* v0.6.27 · ITEM 438 */
  PF.giroRuim = false; /* revisor 7: o campo volta mostrando um número válido */
  /* v0.7.11: o giro é somado ao desenho; se o pivô foi salvo depois do rascunho, começar de 0 evita girar duas vezes */
  if (PF.id && PF.retomado && (PF.giro || peTemDiv()) && PF.giroRef !== desRef('piv', PF.id)) { PF.giro = 0; PF.div = {}; PF.giroRef = desRef('piv', PF.id); setTimeout(() => toast('O pivô foi salvo depois do seu rascunho: o giro e as divisas voltaram ao que está salvo'), 400); } /* revisor 1 (v0.7.21): as divisas também */
  pfPtAjusta(); if (pcLiga()) PF.pt.forEach(pt => { if (pt.tal && !pcTal(pt.tal)) pt.tal = ''; }); /* v0.7.4: rascunho retomado com um talhão que saiu do Cwork */
  return '<div class="tela" data-s="piv">' + topo(PF.id ? 'Editar o ' + PF.nome : 'Novo pivô', '', ajBotao()) + /* v0.7.24 · ITEM 730 */ '<div class="passos" id="pf-pas"></div><div class="form larg pv-fx"><div style="position:relative;height:260px;border-radius:var(--r);overflow:hidden;border:1px solid var(--abd);flex:none" id="pvbox"><div class="pv-in" id="pvin"><div id="pvmap" style="position:absolute;inset:0"></div><button type="button" class="pv-volta" data-act="pvVolta" aria-label="Voltar ao mapa"></button><div class="mira" id="pf-mira" style="pointer-events:none"><i></i></div><div class="sobre mon-ctl" style="top:8px;left:8px"><button class="ib" data-act="euVai" aria-label="Onde estou">' + ico('gps') + '</button></div></div></div>' + /* v0.7.24: pv-in (mapa fixo) */ /* v0.7.3 · ITEM 593 (comentário do dono): sai o botão largo "Usar minha posição como centro"; fica o ícone, como nas outras telas */
    '<div id="pf-corpo" style="display:flex;flex-direction:column;gap:12px"></div></div><div class="rodape" id="pf-rod"></div><div class="sheet" id="sh"></div></div>';
};
/* v0.6.13 · ITEM 375: a lista de culturas (culturasItens) mudou para a telas9.js: catálogo + as em uso + "Outra cultura" */
const letra = k => String.fromCharCode(65 + k);
const pfVelha = k => !!(PF.id && PF.setIds && PF.setIds[k]); /* v0.6.26: parte que já é talhão (o código não muda) */
const pfCodigo = k => (pcLiga() ? pcCod(k) : pfVelha(k) ? (PF.cods || [])[k] : (PF.pt[k] || {}).cod) || '';
/* as partes: Código, Cultura e Hectares lado a lado (cabeçalho uma vez só) */
function pfPartesHTML() {
  const linha = (pt, k) => '<div class="pf-pt"><input class="inp" id="pf-c' + k + '" aria-label="Código da parte ' + (k + 1) + '" value="' + esc(pfCodigo(k)) + '" placeholder="' + esc(pt.ph || (PF.nome || 'JD08') + '.' + (k + 1)) + '" autocomplete="off" maxlength="20" style="text-transform:uppercase"' + (pfVelha(k) ? ' disabled' : '') + '>' +
    ddHTML('pfcu' + k, '', cultItensPousio(pt.outra ? '' : pt.cult === POUSIO ? '' : pt.cult), pt.outra ? OUTRA_CULT : pt.cult, { aria: 'Cultura da parte ' + (pfCodigo(k) || k + 1) }) + /* revisor 11 */
    '<input class="inp" id="pf-ha' + k + '" aria-label="Hectares da parte ' + (k + 1) + '" inputmode="decimal" value="' + esc(String(pt.ha === '' || pt.ha == null ? '' : pt.ha).replace('.', ',')) + '" placeholder="ha"></div>' + cultOutraHTML('pf-co' + k, pt.outra);
  return '<div class="pf-pts" role="group" aria-label="Partes do pivô"><div class="pf-pt pf-cab"><span>Código</span><span>Cultura</span><span>Hectares</span></div>' + PF.pt.map(linha).join('') + '</div>';
}
function pfCorpo() {
  const e = PF.etapa, corpo = $('#pf-corpo'), rod = $('#pf-rod'); if (!corpo) return;
  $('#pf-pas').style.display = PF.cwEd ? 'none' : ''; /* v0.7.9: no editor do Cwork não há a etapa das partes */
  $('#pf-pas').innerHTML = PF.cwEd ? '' : ['Pôr no lugar', 'Organizar as partes'].map((t, i) => '<div class="' + (i + 1 === e ? 'on' : i + 1 < e ? 'ok' : '') + '"' + (i + 1 === e ? ' aria-current="step"' : '') + '><i></i>' + (i + 1) + '. ' + t + '</div>').join(''); /* revisor 11 */
  const mira = $('#pf-mira'); if (mira) mira.hidden = e !== 1;
  if (e === 1) {
    corpo.innerHTML = '<p class="dica">Mova o mapa até o centro do pivô e acerte o raio. Depois toque em Fixar: o mapa fica livre e o pivô não sai do lugar.</p>' +
      '<div class="lin">' + (pcLiga() ? pcNomeHTML() : '<label class="fld" style="flex:1"><span>Nome do pivô</span><input class="inp" id="pf-n" placeholder="Ex.: Pivô 3" autocomplete="off" value="' + esc(PF.nome) + '"' + (PF.id ? ' disabled' : '') + '></label>') + (afPode() ? '<div style="flex:1;min-width:0">' + afRaioHTML() + '</div>' : '<label class="fld" style="flex:1"><span>Raio (metros)</span><input class="inp" id="pf-r" inputmode="numeric" value="' + PF.raio + '"></label>') + '</div><div id="pf-av"></div><div class="kv" id="pf-kv"></div>';
    rod.innerHTML = '<button class="btn" data-act="pfCancela">Cancelar</button><button class="btn pr" id="pf-fx" data-act="pfFixa">' + ico('trava') + 'Fixar o pivô aqui</button>';
  } else {
    corpo.innerHTML = PF.cwEd ? peCorpoHTML() : '<div class="pf-fixo"><div class="g"><b>' + esc(PF.nome || 'Pivô') + ' fixo</b><small>Raio de ' + virg(PF.raio, PF.raio % 1 ? 1 : 0) + ' m · o centro e o raio mudam em Mudar o lugar</small></div><button class="btn" data-act="pfSolta">' + ico('mover') + 'Mudar o lugar</button></div>' +
      '<p class="dica">' + (PF.livres ? 'As áreas deste pivô têm espaço entre elas: o ângulo de cada uma muda em Editar o desenho.' : PF.n < 2 ? 'Com uma parte só, não há divisa.' : 'Arraste as alças da borda para pôr cada divisa no lugar real. Para acertar fino, toque numa alça e use − e + ou a faixa do mapa; tocando no mapa, a faixa gira todas as partes.') + '</p>' +
      (afNovo() && PF.n > 1 && !PF.livres ? '<div class="lin gp-lin">' + gpCampoHTML() + '</div><div class="lin gp-lin" id="af-div" hidden></div>' : '') + /* v0.7.23: giro e ajuste fino também no Novo pivô */
      (PF.id ? '' : '<div class="fld"><span>Partes dentro do pivô</span><div class="step"><button data-act="pn" data-d="-1" aria-label="Menos">−</button><b id="pf-c">' + PF.n + '</b><button data-act="pn" data-d="1" aria-label="Mais">+</button></div></div>') +
      (pcLiga() ? pcPartesHTML() : pfPartesHTML()) + (PF.id ? pfDivHTML() : '') + '<p class="dica" id="pf-pou"' + (PF.pt.some(x => x.cult === POUSIO && !x.outra) ? '' : ' hidden') + '>Parte em pousio: fica no mapa, em cinza, e sai das listas de monitorar.</p><div id="pf-av"></div>' + /* revisor, leitor novato */ (PF.id ? pivExtrasHTML() + motivoHTML('pf-mot', PF.motivo || '') : '');
    rod.innerHTML = '<button class="btn" data-act="pfCancela">Cancelar</button><button class="btn pr" id="pf-sv" data-act="salvaPiv">' + ico('check') + 'Salvar pivô</button>';
  }
  pfLiga(); prevPiv();
  ajRecolhe($('#pf-corpo'), PF.id ? 'Editar o ' + (PF.nome || 'pivô') : 'Novo pivô'); /* v0.7.24 · ITEM 730: as explicações ficam atrás do ícone do título */
}
/* liga os campos da etapa (chamado depois de montar o corpo) */
function pfLiga() {
  const n = $('#pf-n'), r = $('#pf-r'), mt = $('#pf-mot');
  if (n && !PF.id) n.oninput = e => { PF.nome = e.target.value.trim().toUpperCase(); prevPiv(); };
  if (r) r.oninput = e => { PF.raio = numBR(e.target.value) || 0; prevPiv(); }; /* v0.7.23: aceita 0,1 m */
  if (mt) mt.oninput = e => { PF.motivo = e.target.value; };
  PF.pt.forEach((pt, k) => {
    const c = $('#pf-c' + k), h = $('#pf-ha' + k), o = $('#pf-co' + k);
    if (c && !pfVelha(k)) c.oninput = () => { pt.cod = c.value.trim().toUpperCase(); PF.tentou = false; prevPiv(); };
    if (h) h.oninput = () => { const v = numBR(h.value); pt.ha = v > 0 ? v : h.value.trim() === '' ? '' : h.value.trim(); if (PF.id) PF.mexeu = true; PF.tentou = false; desenhaKvPiv(); };
    if (o) { o.value = pt.cultTxt || ''; o.oninput = () => { pt.cultTxt = o.value; if (PF.id) PF.mexeu = true; desenhaKvPiv(); }; } /* revisor 3: o texto volta ao redesenhar */
  });
  if (PF.id && !PF.cwEd) pivExtrasLiga();
  if (PF.cwEd || (afNovo() && PF.etapa === 2)) gpLiga(); /* v0.7.11; v0.7.23: também no Novo pivô */
  afLiga();
}
/* escolha da cultura de uma parte (setDD) */
function pfCultEscolhe(k, v) {
  const pt = PF.pt[k]; if (!pt) return; pt.outra = v === OUTRA_CULT; if (!pt.outra) pt.cult = v; if (PF.id) PF.mexeu = true;
  const w = $('#pf-co' + k + '-w'); escondeSuave(w, !pt.outra); if (pt.outra) setTimeout(() => { const i = $('#pf-co' + k); if (i) i.focus(); }, 0);
  const pou = $('#pf-pou'); if (pou) escondeSuave(pou, !PF.pt.some(x => x.cult === POUSIO && !x.outra)); desenhaKvPiv();
}
/* a cultura de uma parte; "pousio" escrito à mão vale como Em pousio (revisor 8); sem o campo na tela, usa o texto guardado (revisor 3) */
const pfCultDe = k => { const pt = PF.pt[k]; if (!pt.outra) return pt.cult; const c = $('#pf-co' + k) ? cultEscrita('pf-co' + k) : (t => (t ? culturasTodas().find(x => Catalogo.canon(x) === Catalogo.canon(t)) || t : ''))(capital(String(pt.cultTxt || '').trim())); return /^pousio$/i.test(c) ? POUSIO : c; };
const pfHaNum = k => { const v = PF.pt[k].ha; return typeof v === 'number' ? v : numBR(v); };
/* o que falta para salvar as partes (código, repetido, já usado, hectares, cultura escrita) */
function pfFalta() {
  if (pcLiga()) return pcFalta(); /* v0.7.3: dentro do Cwork, cada parte é um talhão que já existe */
  for (let k = 0; k < PF.n; k++) {
    const cod = pfCodigo(k).toUpperCase(), ct = pfCultDe(k), h = pfHaNum(k);
    if (!pfVelha(k)) {
      if (!cod) return { k, campo: 'c', txt: 'Digite o código de cada parte (o mesmo do cadastro de talhões do Cwork).' };
      const ant = PF.pt.findIndex((x, j) => j < k && pfCodigo(j).toUpperCase() === cod); if (ant >= 0) return { k, campo: 'c', txt: 'O código ' + cod + ' está repetido em duas partes.' };
      if (nomeUsado(cod)) return { k, campo: 'c', txt: 'Já existe um talhão ' + cod + '.' };
    }
    if (!ct) return { k, campo: 'co', txt: 'Escreva o nome da cultura da parte ' + (cod || k + 1) + '.' };
    const semNada = pfVelha(k) && PF.pt[k].ha === '' && !(+PF.pt[k].ha0 > 0); /* revisor 6: talhão antigo sem hectares não trava a edição */
    if (ct !== POUSIO && !semNada && !(h > 0 && h <= 10000)) return { k, campo: 'ha', txt: 'Digite os hectares da parte ' + (cod || k + 1) + ' (a parte em pousio pode ficar sem).' };
    if (ct === POUSIO && PF.pt[k].ha !== '' && !(h >= 0 && h <= 10000)) return { k, campo: 'ha', txt: 'Os hectares da parte ' + (cod || k + 1) + ' não são um número.' };
  }
  return null;
}
const alca = (k, cls) => L.divIcon({ className: 'mon-alca' + (cls ? ' ' + cls : ''), html: '<i></i>', iconSize: [44, 44], iconAnchor: [22, 22] });
/* o desenho na tela é redondo (1,5°); o que é gravado continua a cada 6°, como sempre (decisão a confirmar com o dono) */
/* revisor 7 (v0.6.25): a parte k vai da divisa k até a próxima, sem reordenar (o código digitado fica sempre na mesma parte) */
const partesPF = (cen, passo = PASSO_ARCO) => { const c = PF.cortes, n = c.length; return c.map((r0, k) => { let r1 = n === 1 ? r0 + 360 : c[(k + 1) % n]; while (r1 <= r0) r1 += 360; const poly = Geo.setor(cen, PF.raio || 1, r0, r1, passo); return { rumo0: ((r0 % 360) + 360) % 360, rumo1: ((r0 % 360) + 360) % 360 + (r1 - r0), poly, ha: Geo.areaHa(poly) }; }); };
function prevPiv() {
  if (PF.cwEd) { pePrev(); return; } /* v0.7.9 */
  const m = S.mapa; if (!m) return; const cen = pfPivoCen(), um = PF.etapa === 1; if (um) PF.cenVivo = cen; m.limpar(); const partes = PF.id ? partesEd(cen) : partesPF(cen), rot = k => pfCodigo(k) || (pcLiga() && PF.nome ? 'Parte ' + (k + 1) : PF.nome ? PF.nome + '.' + (k + 1) : letra(k)); /* v0.7.4: parte sem talhão do Cwork */
  if (PF.id && (Geo.dist(cen, PF.centro0) > 0.5 || PF.raio !== PF.raio0)) PF.mexeu = true; /* v0.6.16: mexeu no centro ou no raio */
  partes.forEach(s => { L.polygon(s.poly, { color: '#fff', weight: 2, fillColor: '#d9b46a', fillOpacity: um ? .3 : .45, interactive: false }).addTo(m.grupo); }); pivSemCultDesenha(m, cen, partes); /* v0.6.18 */
  if (!um) L.circleMarker(cen, { radius: 5, color: '#fff', weight: 2, fillColor: '#2b2a25', fillOpacity: 1, interactive: false }).addTo(m.grupo); /* o centro fixo (a mira só existe na etapa 1) */
  if (!um) partes.forEach((s, k) => { const mid = Geo.destino(cen, (s.rumo0 + s.rumo1) / 2, PF.raio * (s.rumo1 - s.rumo0 < 50 ? .78 : partes.length > 2 ? .6 : .45)); /* v0.6.26: parte estreita, o nome mais perto da borda */ L.marker(mid, { interactive: false, keyboard: false, /* v0.7.39 · ITEM 972: etiqueta não é botão */ icon: L.divIcon({ className: 'mon-rot', html: '<b>' + esc(rot(k)) + '</b>', iconSize: [90, 20], iconAnchor: [45, 10] }) }).addTo(m.grupo); });
  if (!um && PF.livres) PF.livres.forEach((q, k) => { const nx = PF.livres[k + 1]; if (!nx || !PF.pt[k].de || PF.pt[k].de !== PF.pt[k + 1].de) return; /* v0.6.26 · revisor b: com espaço entre as partes, só as divisas novas de uma divisão se arrastam */
    const mk = L.marker(Geo.destino(cen, q[1], PF.raio), { icon: alca(k), draggable: true, keyboard: false, autoPan: false }).addTo(m.grupo);
    mk.on('drag', () => { const p = mk.getLatLng(); let g = Geo.rumo(cen, [p.lat, p.lng]); while (g < q[0]) g += 360; while (g > q[0] + 360) g -= 360; g = Math.round(Math.min(Math.max(g, q[0] + 5), nx[1] - 5 + (nx[0] < q[0] ? 360 : 0)) * 10) / 10; q[1] = g; nx[0] = ((g % 360) + 360) % 360; if (nx[1] <= nx[0]) nx[1] += 360; PF.mexeu = true; mk.setLatLng(Geo.destino(cen, g, PF.raio)); desenhaPartesPiv(cen); });
    mk.on('dragend', () => prevPiv()); });
  if (!um && PF.n > 1 && !PF.livres) PF.cortes.forEach((r, k) => { const mk = L.marker(Geo.destino(cen, r, PF.raio), { icon: alca(k), draggable: true, keyboard: false, autoPan: false }).addTo(m.grupo);
    mk.options._af = k; mk.on('dragstart', () => afEscolhe(k)); mk.on('click', ev => afEscolhe(afPerto(ev, k))); afTeclas(mk, k); /* v0.7.23; v0.7.24 · achado 8 */
    mk.on('drag', () => { const q = mk.getLatLng(), g = gpR1(Geo.rumo(cen, [q.lat, q.lng])); PF.cortes[k] = afN1(pivPrende(k, g)); afDivRender(true); /* v0.7.23: 0,1° (antes de 1 em 1 grau) */ /* revisor 7: no novo também a divisa não passa da vizinha */ PF.mexeu = true; mk.setLatLng(Geo.destino(cen, PF.cortes[k], PF.raio)); desenhaPartesPiv(cen); });
    mk.on('dragend', () => prevPiv()); });
  if (afNovo()) { gpFaixa(); afMarca(); } /* v0.7.23 */
  desenhaKvPiv(partes);
}
/* durante o arraste só redesenha os setores (as alças continuam vivas) */
function desenhaPartesPiv(cen) { const m = S.mapa, pp = () => (PF.id ? partesEd(cen) : partesPF(cen)); m.grupo.eachLayer(l => { if (l instanceof L.Polygon) m.grupo.removeLayer(l); }); pp().forEach(s => L.polygon(s.poly, { color: '#fff', weight: 2, fillColor: '#d9b46a', fillOpacity: .45, interactive: false }).addTo(m.grupo)); desenhaKvPiv(); }
function desenhaKvPiv() {
  if (PF.cwEd) { peKv(); return; } /* v0.7.9 */
  const ha = Geo.areaPivoHa(PF.raio), um = PF.etapa === 1; if ($('#pf-c')) $('#pf-c').textContent = PF.n;
  if (um && $('#pf-kv')) $('#pf-kv').innerHTML = '<span>Área do círculo no mapa</span><b>' + virg(ha) + ' ha</b>';
  const usado = !PF.id && PF.nome && D.pivos.some(p => p.nome.toUpperCase() === PF.nome), raioRuim = !(PF.raio >= 20 && PF.raio <= 1000);
  const fino = !um && PF.n > 1 && (PF.id ? partesEd : partesPF)(PF.cen || [0, 0]).some(s => s.rumo1 - s.rumo0 < 5 || s.rumo1 - s.rumo0 > 355);
  const f = !um && PF.tentou ? pfFalta() : null;
  const av = $('#pf-av'); if (av) av.innerHTML = usado ? '<div class="aviso D">Já existe um pivô com o nome ' + esc(PF.nome) + '.</div>' : raioRuim && (PF.nome || PF.id) ? '<div class="aviso D">Raio entre 20 e 1.000 metros.</div>' : fino ? '<div class="aviso D">Duas divisas estão juntas demais: cada parte precisa de pelo menos 5°.</div>'
    : PF.divRuim ? '<div class="aviso D">A largura da estrada nas divisas precisa de 2 a 50 metros.</div>' /* v0.6.18 · revisor 3 */ : f ? '<div class="aviso D">' + esc(f.txt) + '</div>' : '';
  const fx = $('#pf-fx'); if (fx) { const des = usado || raioRuim; /* revisor 11: sem nome, o Fixar avisa em vez de ficar mudo */ fx.classList.toggle('des', des); fx.setAttribute('aria-disabled', des ? 'true' : 'false'); }
  const b = $('#pf-sv'); if (b) { const des = !PF.nome || usado || fino || raioRuim || !!PF.divRuim || (!!PF.id && !PF.mexeu); b.classList.toggle('des', des); b.setAttribute('aria-disabled', des ? 'true' : 'false'); } /* revisor D12: sem mudança, nada a salvar; v0.6.20 · Grok 112 */
}
I.piv = n => {
  if (n) n._fim = () => { euDesliga(); pvFixoDesliga(); }; /* v0.7.3; v0.7.24: mapa fixo */
  S.mapa = Mapa.criar($('#pvmap'), PF.id ? { centro: PF.centro0, zoom: 16, giro: true } : Object.assign(abreInicio(16), { giro: true })); S.mapa.giroBotoes(null, { pos: 'top:8px' }); /* v0.6.21 */ const ma = S.mapa.map; ma.on('moveend zoomend', prevPiv); ma.on('click', () => { if (PF.etapa === 2) afSolta(); }); /* v0.7.23: tocar no mapa volta a faixa para o giro */
  if (PF.retomado) { PF.retomado = false; PF.mexeu = PF.mexeu || !!PF.id; if (PF.cen) ma.setView(PF.cen, 16, { animate: false }); }
  else if (PF.id) { PF.etapa = 2; PF.cen = PF.centro0.slice(); ma.fitBounds(L.latLngBounds(Geo.fatia(PF.centro0, PF.raio * 1.15, 0, 360)), { animate: false, padding: [26, 26] }); /* crítico 11: alças longe da borda */ ma.setView(PF.centro0, ma.getZoom(), { animate: false }); }
  else if (D.areas.length) { ma.fitBounds(L.latLngBounds(todosPoly()), { animate: false }); ma.setZoom(Math.min(ma.getZoom(), 16), { animate: false }); }
  if (!PF.id && !PF.retomado && !PF.cen) abreEmMim(S.mapa, 16, { nao: () => PF.etapa !== 1 }); /* v0.7.3: o pivô novo abre onde a pessoa está */
  pivGuarda(); pfCorpo(); setTimeout(desMarcaBase, 0); pvFixo(); /* v0.7.24 · ITENS 727 a 729 */
};
/* Fixar: o centro fica guardado; Mudar o lugar: volta para a etapa 1 com o centro na mira */
function pfFixa() {
  if (!S.mapa) return; if (!PF.nome) { const av = $('#pf-av'); if (av) { av.innerHTML = '<div class="aviso D">' + (pcLiga() ? 'Escolha o pivô do Cwork antes de fixar.' : 'Digite o nome do pivô antes de fixar.') + '</div>'; entra(av.firstChild); } const i = $('#pf-n'); if (i) i.focus(); return; }
  const c = pfPivoCen(); PF.cen = PF.cenAntes && Geo.dist(c, PF.cenAntes) < 1 ? PF.cenAntes.slice() : c.slice(); /* revisor 10: Mudar o lugar e Fixar sem mexer não muda o centro */
  PF.cenAntes = null; PF.etapa = 2; if (PF.id && Geo.dist(PF.cen, PF.centro0) > 0.5) PF.mexeu = true; pfCorpo();
}
function pfSolta() { if (!S.mapa) return; PF.etapa = 1; PF.cenAntes = PF.cen ? PF.cen.slice() : null; PF.raioAntes = PF.raio; if (PF.cen) S.mapa.map.setView(PF.cen, S.mapa.map.getZoom(), { animate: false }); pfCorpo(); }
/* Esc e o voltar do celular, uma camada por vez (revisor 2): na etapa 1 de um pivô já fixado, desiste de mudar o lugar;
   na etapa 2 do novo, volta para a etapa 1; com algo digitado, pergunta antes de descartar */
function pfVolta() {
  if (afSolta()) return true; /* v0.7.23: solta a divisa (ou o raio) escolhida primeiro */
  if (PF.etapa === 1 && PF.cenAntes) { PF.cen = PF.cenAntes; PF.cenAntes = null; PF.raio = PF.raioAntes; PF.etapa = 2; if (PF.id) PF.mexeu = Geo.dist(PF.cen, PF.centro0) > 0.5 || PF.raio !== PF.raio0 || PF.mexeu; pfCorpo(); return true; }
  if (PF.etapa === 2 && !PF.id) { pfSolta(); PF.cenAntes = null; return true; } /* volta à etapa 1 de verdade: o próximo Esc pergunta e sai */
  return false;
}
function mudaNPiv(d) { afZera(); const n1 = Math.max(1, Math.min(PF_MAX, PF.n + d)), saiu = pcLiga() ? pcSaiu(n1) : ''; PF.n = n1; PF.cortes = cortesIguais(PF.n).map(r => (r + (PF.cortes[0] || 0)) % 360); pfPtAjusta(); pfCorpo(); if (saiu) toast(saiu); }
function salvarPivo() {
  if (PF.etapa !== 2) return;
  if (PF.cwEd) { peSalva(); return; } /* v0.7.9: dentro do Cwork, só o raio e o centro */
  if (pcLiga()) { pcSalva(); return; } /* v0.7.3: dentro do Cwork grava só o desenho nos talhões escolhidos */
  const f = pfFalta(); if (f) { PF.tentou = true; desenhaKvPiv(); const i = $('#pf-' + (f.campo === 'c' ? 'c' : f.campo === 'co' ? 'co' : 'ha') + f.k); if (i && !i.disabled) i.focus(); return; }
  if (PF.id) { salvarPivoEd(); return; } /* v0.6.16: editar o pivô inteiro */
  const cen = [+PF.cen[0].toFixed(6), +PF.cen[1].toFixed(6)], partes = partesPF(cen, 6), id = DB.novoId(), hoje = hojeStr(), agora = new Date().toISOString(), quem = usuario();
  const culs = PF.pt.map((_, k) => pfCultDe(k)), cultPiv = culs.find(c => c !== POUSIO) || '';
  DB.col('pivos').set(id, { nome: PF.nome, centro: cen, raioM: PF.raio, n: PF.n, cultura: cultPiv, criadoEm: agora, criadoPor: quem }, 'Pivô ' + PF.nome);
  partes.forEach((s, k) => { const poly = s.poly.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]), gha = +Geo.areaHa(poly).toFixed(2), cod = pfCodigo(k).toUpperCase(), h = pfHaNum(k);
    DB.col('talhoes').add({ codigo: cod, pivo: PF.nome, hectares: h > 0 ? Math.round(h * 100) / 100 : 0, cultura: culs[k].toUpperCase(), variedade: '', ptsSolo: '', ptsFolha: '', ptsFruta: '', ativo: true,
      geo: Geo.codifica(poly), geoHa: gha, geoFonte: 'pivo', geoEm: agora, geoPor: quem, pivoGeo: { pivoId: id, rumo0: Math.round(s.rumo0 * 10) / 10, rumo1: Math.round(s.rumo1 * 10) / 10 },
      geoP: 6, metodologia: 'padrao', prazoDias: 7, inicio: hoje, criadoEm: agora, criadoPor: quem }, 'Talhão ' + cod); });
  S.stack.pop(); mostrar(-1); toast('Pivô ' + PF.nome + ' salvo com ' + PF.n + (PF.n === 1 ? ' parte' : ' partes'));
}

/* ---- C2 · Novo talhão / marcar o lugar de um talhão (3 passos) ----
   Modos do passo 2: marcar cantos, caminhar a borda com o GPS, setor de um pivô (alças na borda) e importar arquivo (KML do
   Google Earth ou GeoJSON). Sem forma padrão: o lugar real de cada talhão (ITEM 186). */
const TF = { passo: 0, id: null, nome: '', cult: 'Acerola', variedade: '', ha: '', ps: '', pf: '', pr: '', cant: [], modo: 'cantos', andando: false, trilha: [], gps: null, pivoId: null, r0: 0, r1: 90, fonte: 'cantos' };
const areaTF = () => (TF.alvo === 'talhao' ? formaGravar().ha : TF.cant.length > 2 ? Geo.areaHa(TF.cant) : 0); /* v0.6.17 · ITEM 406, revisor 8 e crítico 2-1: o mapa mostra a mesma conta do que é gravado (com os outros pedaços) */ /* v0.6.17 · ITEM 406: a mesma conta do que é gravado */
/* "4,5" e "4.5" são 4,5 ha; "1.234,5" é 1234,5 (ponto só é milhar quando há vírgula, como no EFClaudian) */
const numBR = v => { v = String(v == null ? '' : v).trim(); if (v.indexOf(',') >= 0) v = v.replace(/\./g, '').replace(',', '.'); return v === '' ? NaN : +v; };
T.tal = p => { if (p && (p.alvo === 'fazenda' || p.alvo === 'estrutura')) { const tit = fazAbreTF(p); return '<div class="tela" data-s="tal">' + topo(tit, '') + '<div class="passos" id="pas"></div><div id="tcorpo" style="flex:1;min-height:0;display:flex;flex-direction:column;position:relative"></div><div class="rodape" id="trod"></div><div class="sheet" id="sh"></div></div>'; } /* v0.6.7: o mesmo editor para a fazenda e as estruturas */
  const t = p && p.id ? D.talhoes.find(x => x.id === p.id) : null;
  Object.assign(TF, { mapaGiro: 0 /* v0.6.19 · revisor 1: talhão aberto de novo começa com o norte para cima */, alvo: 'talhao', eid: null, avisouCod: false, passo: t ? 1 : 0, id: t ? t.id : null, nome: t ? t.codigo : '', cult: t ? capital(t.cultura) || 'Acerola' : 'Acerola', variedade: t ? capital(t.variedade) : '', ha: t ? String(t.hectares || '').replace('.', ',') : '', ps: t ? t.ptsSolo || '' : '', pf: t ? t.ptsFolha || '' : '', pr: t ? t.ptsFruta || '' : '',
    motivo: '', avisou80: false, pilha: [], extrasMexeu: false, outros: t && t.geo ? Geo.decodifica(t.geo).slice(1) : [], ruas: t ? Cultivo.ruasDe(t).filter(r => r.pts.length > 1) : [], /* v0.6.16: revisor I1, I4 e I5 */
    cant: t && t.geo ? Geo.decodifica(t.geo)[0] : [], arcos: {}, ladoSel: null, arcoLarg: null, modo: t && t.pivoGeo ? 'setor' : 'cantos', andando: false, trilha: [], pivoId: t && t.pivoGeo ? t.pivoGeo.pivoId : (D.pivos[0] || {}).id || null, r0: t && t.pivoGeo ? t.pivoGeo.rumo0 : 0, r1: t && t.pivoGeo ? t.pivoGeo.rumo1 : 90, fonte: t && t.geoFonte || 'cantos', voou: false, voouBom: false });
  const ac = arcosLe(t); if (ac && !t.pivoGeo) { TF.cant = ac.cant; TF.arcos = ac.arcos; } /* v0.6.17: os cantos e as curvas guardados */
  TF.retomado = !!(p && p.retomar && desAplica(TF, 'tal')); /* v0.6.27 · ITEM 438 */
  return '<div class="tela" data-s="tal">' + topo(t ? 'Desenho do ' + t.codigo : 'Novo talhão', '') + '<div class="passos" id="pas"></div><div id="tcorpo" style="flex:1;min-height:0;display:flex;flex-direction:column;position:relative"></div><div class="rodape" id="trod"></div><div class="sheet" id="sh"></div></div>'; };
I.tal = n => {
  S.stack[S.stack.length - 1].guard = () => { if (ehEst() ? (TF.mexeu || (!TF.eid && (TF.cant.length || (TF.alvo === 'estrutura' && (($('#t-n') && $('#t-n').value.trim()) || TF.nome))))) : (!TF.id && (TF.nome || TF.cant.length) || TF.id && TF.mexeu)) { sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>Descartar o que você preencheu?</h2></div><div class="sh-b"><div style="color:var(--atx2)">' + (ehEst() ? (TF.eid ? 'O novo lugar ainda não foi salvo.' : 'A estrutura ainda não foi salva.') : TF.id ? 'O novo lugar ainda não foi salvo.' : 'O talhão ainda não foi salvo.') + '</div></div><div class="sh-f"><div class="lin"><button class="btn" data-act="fecha">Continuar editando</button><button class="btn cr" data-act="descarta">Descartar</button></div></div>'); return true; } return false; };
  n._fim = () => { if (TF.gps != null && navigator.geolocation) navigator.geolocation.clearWatch(TF.gps); TF.gps = null; TF.andando = false; euDesliga(); };
  TF.mexeu = !!TF.retomado; TF.retomado = false; tPasso(); setTimeout(desMarcaBase, 0); /* v0.6.27: retomado conta como não salvo */
};
function tPasso() {
  { const tt = $('#toast'); if (tt && tt.classList.contains('on')) { clearTimeout(toastT); tt.classList.remove('on'); } } /* crítico 2-4: o aviso do editor não vai para o Revisar */
  const p = TF.passo, c = $('#tcorpo'); $('#pas').innerHTML = ['Dados', 'Lugar no mapa', 'Revisar'].map((t, i) => '<div class="' + (i === p ? 'on' : i < p ? 'ok' : '') + '"><i></i>' + (i + 1) + '. ' + t + '</div>').join('');
  euDesliga(); if (S.mapa) { try { S.mapa.destroy(); } catch (e) {} S.mapa = null; } if (TF.mini) { try { TF.mini.remove(); } catch (e) {} TF.mini = null; }
  if (p === 0 && ehEst()) c.innerHTML = fazDadosHTML();
  else if (p === 0) { TF.cultOutra = false; c.innerHTML = '<div class="form larg"><label class="fld"><span>Código do talhão</span><input class="inp" id="t-n" value="' + esc(TF.nome) + '" placeholder="Ex.: TD1323456" autocomplete="off" style="text-transform:uppercase"></label><div id="t-av"></div>' + ddHTML('tcult', 'Cultura', cultItensPousio(/^pousio$/i.test(TF.cult) ? '' : TF.cult), /^pousio$/i.test(TF.cult) ? POUSIO : TF.cult) /* v0.6.25 · revisor 4: o talhão em pousio abre como Em pousio */ + cultOutraHTML('t-co', false) +
    '<label class="fld"><span>Variedade (opcional)</span><input class="inp" id="t-v" value="' + esc(TF.variedade) + '"></label><label class="fld"><span>Hectares</span><input class="inp" id="t-h" inputmode="decimal" value="' + esc(TF.ha) + '" placeholder="Ex.: 4,5"></label>' +
    '<div class="fld"><span>Pontos de coleta por hectare (opcional)</span><div class="lin"><label class="fld" style="flex:1"><span>Solo</span><input class="inp" id="t-ps" inputmode="numeric" value="' + esc(TF.ps) + '"></label><label class="fld" style="flex:1"><span>Folha</span><input class="inp" id="t-pf" inputmode="numeric" value="' + esc(TF.pf) + '"></label><label class="fld" style="flex:1"><span>Fruto</span><input class="inp" id="t-pr" inputmode="numeric" value="' + esc(TF.pr) + '"></label></div></div></div>'; }
  else if (p === 1) {
    c.innerHTML = '<div class="mapa" id="dm" style="touch-action:none"><div class="mapael" id="dmm"></div><div class="mira" id="mira"><i></i></div><div class="loupe" id="lp"></div><div class="sobre" style="left:8px;top:8px;width:190px" id="mdd">' + ddHTML('modo', '', soPonto() ? [['cantos', 'Marcar o ponto']] : [['cantos', 'Marcar cantos'], ['andar', 'Caminhar a borda']].concat(ehEst() ? [] : [['setor', 'Setor de pivô']]).concat((TF.alvo === 'talhao' ? [['curva', 'Lado em curva']] : []).concat([['arquivo', 'Importar arquivo'], ['mover', 'Mover a área'], ['girar', 'Girar a área']])), TF.modo) + '</div>' +
      '<div class="sobre" id="msetor" style="left:206px;right:8px;top:8px"></div><div class="sobre mon-ctl" id="deu" style="top:64px"><button class="ib" data-act="euVai" aria-label="Onde estou">' + ico('gps') + '</button></div>' +
      '<div class="sobre" style="left:8px;right:64px;top:62px;display:flex;flex-direction:column;gap:6px"><div class="aviso D" id="dcruz" hidden>Dois lados do desenho se cruzam. Arraste os cantos até as linhas não se cruzarem.</div></div><div class="sobre" style="left:8px;right:8px;bottom:8px;display:flex;flex-direction:column;gap:8px"><div class="mon-dica" id="dcurva" hidden>Puxe a bolinha do meio de um lado para curvar. Toque nela para seguir a borda de um pivô.</div><div class="faixa" style="background:var(--ab1);border:1px solid var(--abd);border-radius:var(--rs);padding:8px 12px;justify-content:space-between;align-items:center;overflow:visible"><div class="cnt"><span>Cantos <b id="dc">0</b></span><span>Área <b id="da">0,0 ha</b></span></div><button class="btn" data-act="desfaz" id="bdesfaz" style="min-height:44px">' + ico('desfaz') + 'Desfazer</button></div><div class="lin"><button class="btn" id="bcanteu" data-act="cantoEu">' + ico('gps') + 'Canto onde estou</button><button class="btn pr" id="bmarca" data-act="marcaC"></button></div></div>' +
      '<input type="file" id="tarq" accept=".kml,.geojson,.json,application/vnd.google-earth.kml+xml,application/geo+json" hidden></div>';
    iniciaDesenho();
  } else if (ehEst()) { c.innerHTML = fazRevisarHTML(); fazRevisarMapa(); }
  else {
    const FG = formaGravar(), gh = FG.ha, h = numBR(TF.ha), t0 = TF.id ? D.talhoes.find(x => x.id === TF.id) : null, pvr = TF.modo === 'setor' ? pivo(TF.pivoId) : null;
    const tr = Object.assign({}, t0 || {}, TF.extrasMexeu && TF.ruas && TF.ruas.length ? { geoRuas: TF.ruas.map(r => ({ geo: Geo.codifica(r.pts), larg: r.larg })) } : {}, { geo: Geo.codifica(FG.outR.length ? [FG.poly].concat(FG.outR) : FG.poly), geoHa: gh, hectares: h, pivoGeo: pvr ? { pivoId: pvr.id, rumo0: Math.round(TF.r0 * 10) / 10, rumo1: Math.round(TF.r1 * 10) / 10 } : null }), arv = areaDeTalhao(tr), d = difHa(Object.assign({}, tr, { haHist: [1] })); /* v0.6.17 · ITEM 406 e v0.6.18: o mesmo número que o detalhe vai mostrar, com as partes sem cultivo */
    c.innerHTML = '<div class="form larg"><div id="rv" style="height:190px;border-radius:var(--r);overflow:hidden;border:1px solid var(--abd);position:relative;flex:none"></div><div class="kv"><span>Código</span><b>' + esc(TF.nome) + '</b><span>Cultura</span><b>' + esc(/^pousio$/i.test(TF.cult) ? 'Em pousio' : TF.cult) + (TF.variedade ? ' · ' + esc(TF.variedade) : '') + '</b>' + (TF.modo === 'setor' && pivo(TF.pivoId) ? '<span>Pivô</span><b>' + esc(pivoNome(TF.pivoId)) + '</b>' : '') +
      '<span>Hectares</span><b>' + virg(h || 0, 2) + ' ha</b>' + '<span>Hectares medidos no mapa</span><b>' + virg(gh, 2) + ' ha</b>' + (arv && arv.util ? '<span>Hectares cultivados</span><b>' + virg(arv.ha, 2) + ' ha</b>' : '') + '<span>' + (arv && arv.util ? 'Diferença do cultivado' : 'Diferença') + '</span><b>' + (d >= 0 ? '+' : '') + virg(d * 100, 1) + '%</b><span>Lugar marcado por</span><b>' + esc((FONTE[TF.fonte] || '') + segueTxt(Edita.arcosLista(TF.modo === 'setor' ? {} : TF.arcos), TF.cant.length)) + '</b></div>' +
      (TF.modo === 'setor' && sobrepoe(TF.pivoId, TF.r0, TF.r1, TF.id).length ? '<div class="aviso D">Este setor cobre parte de: ' + esc(sobrepoe(TF.pivoId, TF.r0, TF.r1, TF.id).join(', ')) + '. Se a área mudou de safra, desative o antigo no cadastro.</div>' : '') +
      (Math.abs(d) > .05 ? '<div class="aviso D">' + (arv && arv.util ? 'A área cultivada tem ' : 'O mapa mede ') + virg(Math.abs(d) * 100, 1) + '% ' + (d > 0 ? 'a mais' : 'a menos') + ' que os hectares informados' + '. Confira o contorno ou os hectares antes de salvar.</div>' : '<div class="aviso C">Os dois hectares batem (diferença até 5%).</div>') + (TF.id ? motivoHTML('t-mot', TF.motivo) : '') + '</div>';
    S.mapa = miniMapa($('#rv'), TF.outros && TF.outros.length ? [formaTF()].concat(TF.outros) : formaTF()); const mo = $('#t-mot'); if (mo) mo.oninput = e => { TF.motivo = e.target.value; }; /* revisor I1 */
  }
  $('#trod').innerHTML = p === 0 ? '<button class="btn" data-act="back">Cancelar</button><button class="btn pr" data-act="tprox">Continuar</button>' : p === 1 ? '<button class="btn" data-act="' + (TF.id && !ehEst() ? 'back' : 'tant') + '">' + (TF.id && !ehEst() ? 'Cancelar' : 'Voltar') + '</button><button class="btn pr ' + (TF.cant.length >= minPontos() && !cruzaTF() ? '' : 'des') + '" data-act="tprox">Continuar</button>' : '<button class="btn" data-act="tant">Voltar</button><button class="btn pr" data-act="salvaTal">' + ico('check') + (TF.alvo === 'fazenda' ? 'Salvar contorno' : TF.alvo === 'estrutura' ? 'Salvar estrutura' : TF.id ? 'Salvar correção' : 'Salvar talhão') + '</button>';
}
function tLeDados() { if (TF.cultOutra) TF.cult = cultEscrita('t-co'); TF.nome = $('#t-n').value.trim().toUpperCase(); TF.variedade = $('#t-v').value.trim(); TF.ha = $('#t-h').value.trim(); TF.ps = $('#t-ps').value.trim(); TF.pf = $('#t-pf').value.trim(); TF.pr = $('#t-pr').value.trim(); }
function tVal() {
  const n = TF.nome.trim(), h = numBR(TF.ha), pt = [TF.ps, TF.pf, TF.pr];
  if (n.length < 2) return 'Escreva o código do talhão'; if (!TF.cult) return 'Escreva o nome da cultura'; if (nomeUsado(n, TF.id)) return 'Já existe um talhão com o código ' + n + ' (mesmo desativado, o código não pode repetir)';
  if (!(h > 0 && h <= 10000)) return 'Informe os hectares (ex.: 4,5)';
  if (pt.some(v => v !== '' && !(+v > 0 && +v < 1000))) return 'Pontos por hectare: use um número de 1 a 999';
  return '';
}
const cantoIcon = i => L.divIcon({ className: 'mon-canto mon-canto44', html: '<b>' + (i + 1) + '</b>', iconSize: [44, 44], iconAnchor: [22, 22] });
function desenhoRender() {
  const m = S.mapa; if (!m) return; m.limpar(); const setorOn = TF.modo === 'setor';
  if (soPonto() && TF.cant.length > 1) TF.cant = TF.cant.slice(-1); /* v0.6.7: estrutura de ponto fica com o último ponto marcado */
  if (setorOn) desenhaSetorTF(m); const P = TF.cant, PF = formaTF(); /* v0.6.17: contorno com as curvas; alças só nos cantos */
  if (P.length > 1) (P.length > 2 ? L.polygon : L.polyline)(PF, { color: '#d9b46a', weight: 2.6, fillColor: '#d9b46a', fillOpacity: .24, lineJoin: 'round', interactive: false, _tf: 1 }).addTo(m.grupo);
  if (!setorOn && P.length <= 80) P.forEach((p, i) => { const mk = L.marker(p, { icon: cantoIcon(i), draggable: !modoEdita(), keyboard: false, interactive: !modoEdita() }).addTo(m.grupo); semSel(mk); mk.on('dragstart', () => fotoTF()); mk.on('dragend', () => { const q = mk.getLatLng(); TF.cant[i] = [q.lat, q.lng]; prendeCantoPivo(i); TF.mexeu = true; desenhoRender(); }); mk.on('click', () => cantoOp(i)); });
  alcasMeio(m); ferramentasTF(m); if ((TF.outros && TF.outros.length) || (TF.ruas && TF.ruas.length)) extrasDesenha(m); /* v0.6.16: canto no meio de cada lado, mover e girar a área; os outros pedaços e as ruas aparecem e acompanham */
  const graus = Math.round(((TF.r1 - TF.r0) % 360 + 360) % 360 || 360), dc = $('#dc'); if (dc) { dc.parentNode.firstChild.textContent = setorOn ? 'Setor ' : soPonto() ? 'Ponto ' : 'Cantos '; dc.textContent = setorOn ? graus + '°' : soPonto() ? (P.length ? 'marcado' : 'falta') : P.length; $('#da').parentNode.style.display = soPonto() ? 'none' : ''; $('#da').textContent = cruzaTF() ? '—' : virg(areaTF(), TF.alvo === 'talhao' ? 2 : 1) + ' ha'; /* crítico 7: 2 casas, como o Revisar */ /* crítico 2, D3 */ const b = $('#trod .btn.pr'); if (b) b.classList.toggle('des', P.length < minPontos() || cruzaTF() || setorOn && (graus < 5 || !pivo(TF.pivoId))); }
  if (dc && TF.modo === 'girar') { dc.parentNode.firstChild.textContent = 'Giro '; dc.textContent = Math.round(TF.giro || 0) + '°'; }
  avisoCruzaTF(); const dcv = $('#dcurva'); if (dcv) escondeSuave(dcv, !(TF.modo === 'curva' && !cruzaTF())); /* v0.6.17 · crítico 1: o modo diz o que fazer */
  const bm = $('#bmarca'); if (bm) { bm.style.display = setorOn || modoEdita() || TF.modo === 'curva' ? 'none' : ''; bm.innerHTML = TF.modo === 'andar' ? (TF.andando ? ico('para') + 'Parar de caminhar' : ico('caminhar') + 'Começar a caminhar') : TF.modo === 'arquivo' ? ico('nota') + 'Escolher arquivo (KML ou GeoJSON)' : ico('pino') + (soPonto() ? 'Ponto na mira' : 'Canto na mira'); }
  const be = $('#bcanteu'); if (be) { be.style.display = TF.modo === 'cantos' ? '' : 'none'; be.innerHTML = ico('gps') + (soPonto() ? 'Ponto onde estou' : 'Canto onde estou'); }
  const de = $('#deu'); if (de) de.style.display = setorOn ? 'none' : ''; /* no setor de pivô a lista de pivôs fica nesse canto */
  const bd = $('#bdesfaz'); if (bd) bd.style.display = setorOn ? 'none' : ''; /* v0.6.16 · crítico 8: Desfazer também em Mover e Girar */
  $('#mira').style.display = TF.modo === 'cantos' ? '' : 'none';
  const ms = $('#msetor'); if (ms) ms.innerHTML = setorOn ? (D.pivos.length ? ddHTML('tpiv', '', D.pivos.map(p => [p.id, p.nome]), TF.pivoId) : '<div class="aviso D">Cadastre o pivô primeiro (Mais › Novo pivô).</div>') : '';
}
/* setor de pivô: o círculo do pivô, os setores dos outros talhões em tom neutro e duas alças (início e fim) na borda */
function desenhaSetorTF(m) {
  const pv = pivo(TF.pivoId); if (!pv) { TF.cant = []; return; } const cen = pv.centro, R = pv.raioM;
  L.circle(cen, { radius: R, color: '#fff', weight: 1.4, fill: false, dashArray: '4 5', interactive: false }).addTo(m.grupo);
  areasGeo().filter(a => a.pivoId === pv.id && a.id !== TF.id).forEach(a => L.polygon(formaArea(a), { color: '#fff', weight: 1.2, fillColor: '#fff', fillOpacity: .12, interactive: false }).addTo(m.grupo));
  TF.cant = Geo.setor(cen, R, TF.r0, TF.r1, PASSO_ARCO); TF.fonte = 'pivo';
  [['r0', 'ini'], ['r1', 'fim']].forEach(([k, cls]) => { const mk = L.marker(Geo.destino(cen, TF[k], R), { icon: alca(k, cls), draggable: true, keyboard: false, autoPan: false }).addTo(m.grupo);
    mk.on('drag', () => { const q = mk.getLatLng(); TF[k] = Math.round(Geo.rumo(cen, [q.lat, q.lng])); TF.mexeu = true; mk.setLatLng(Geo.destino(cen, TF[k], R)); const poly = Geo.setor(cen, R, TF.r0, TF.r1, PASSO_ARCO); TF.cant = poly; m.grupo.eachLayer(l => { if (l.options && l.options._tf) m.grupo.removeLayer(l); }); L.polygon(poly, { color: '#d9b46a', weight: 2.6, fillColor: '#d9b46a', fillOpacity: .24, interactive: false, _tf: 1 }).addTo(m.grupo); $('#da').textContent = virg(areaTF()) + ' ha'; $('#dc').textContent = Math.round(((TF.r1 - TF.r0) % 360 + 360) % 360 || 360) + '°'; });
    mk.on('dragend', () => desenhoRender()); });
}
/* setores do mesmo pivô que este setor cobre (rumos em graus, sentido horário) */
function sobrepoe(pivoId, r0, r1, exceto) {
  const arco = (a, b) => { a = ((a % 360) + 360) % 360; let e = ((b % 360) + 360) % 360; while (e <= a) e += 360; return [a, e]; };
  const comum = (A, B) => Math.max(...[-360, 0, 360].map(k => Math.min(A[1], B[1] + k) - Math.max(A[0], B[0] + k)));
  const A = arco(r0, r1); return areasGeo().filter(a => a.pivoId === pivoId && a.id !== exceto && a.rumo0 != null && comum(A, arco(a.rumo0, a.rumo1)) > 1).map(a => a.nome);
}
/* primeiro setor livre do pivô: começa onde termina o último setor já cadastrado */
function setorLivre(pv) {
  /* a maior faixa livre do pivô (sem setor cadastrado); pivô todo dividido: sugere 90° a partir do norte e o Revisar avisa a sobreposição */
  const arcos = areasGeo().filter(a => a.pivoId === pv.id && a.id !== TF.id && a.rumo0 != null).map(a => { const a0 = ((a.rumo0 % 360) + 360) % 360; let a1 = ((a.rumo1 % 360) + 360) % 360; while (a1 <= a0) a1 += 360; return [a0, a1]; }).sort((x, y) => x[0] - y[0]);
  if (!arcos.length) return [0, 90]; const livre = new Array(360).fill(true); arcos.forEach(([a0, a1]) => { for (let g = Math.ceil(a0); g < Math.floor(a1); g++) livre[g % 360] = false; });
  let melhor = null, ini = null; for (let g = 0; g < 720; g++) { const k = g % 360; if (livre[k]) { if (ini == null) ini = g; if (g - ini + 1 >= 360) break; } else if (ini != null) { if (!melhor || g - ini > melhor[1] - melhor[0]) melhor = [ini, g]; ini = null; } }
  if (ini != null && (!melhor || 720 - ini > melhor[1] - melhor[0])) melhor = [ini, Math.min(720, ini + 360)];
  return melhor && melhor[1] - melhor[0] >= 5 ? [melhor[0] % 360, melhor[1] % 360] : [0, 90];
}
function iniciaDesenho() {
  const ini = TF.cant.length ? { centro: Geo.centro(TF.cant), zoom: 17 } : abreInicio(17); /* v0.7.3: sem o ponto fixo antigo */
  S.mapa = Mapa.criar($('#dmm'), { centro: ini.centro, zoom: ini.zoom, giro: true }); const mp = S.mapa.map; { const m1 = S.mapa; mp.on('moveend', () => abreGuarda(m1)); }
  /* v0.6.19 · ITEM 420: o mapa gira (dois dedos; no PC, Shift + arrastar ou os botões); enquanto o editor está aberto, o giro continua ao voltar de outra etapa */
  if (TF.mapaGiro) Giro.para(mp, TF.mapaGiro); Giro.ouvir(mp, g => { TF.mapaGiro = g; }); S.mapa.giroBotoes($('#deu'));
  if (TF.cant.length > 2) mp.fitBounds(L.latLngBounds(TF.cant), { animate: false, paddingTopLeft: [40, 90], paddingBottomRight: [70, 190] }); /* v0.6.16 · crítico 7: os cantos de baixo não ficam atrás dos botões */ else if (TF.cant.length === 1) mp.setView(TF.cant[0], 18, { animate: false }); /* v0.6.7 revisor 5 */ else if (D.areas.length) { mp.fitBounds(L.latLngBounds(todosPoly()), { animate: false }); mp.setZoom(Math.min(18, mp.getZoom() + 1), { animate: false }); }
  /* contornos que já existem, em tom neutro, para encostar o novo talhão */
  areasGeo().filter(a => a.id !== TF.id).forEach(a => L.polygon(formaArea(a), { color: '#fff', weight: 1.4, fillOpacity: .06, opacity: .7, interactive: false }).addTo(mp));
  $('#tarq').onchange = ev => { const f = ev.target.files[0]; ev.target.value = ''; if (f) lerArquivo(f); };
  desenhoRender();
  /* v0.6.1 · o GPS liga com a tela: ponto azul; talhão novo e vazio abre onde você está */
  /* voa uma vez só, e só se a pessoa ainda não mexeu no mapa nem marcou canto, e com a posição boa (até 100 m) */
  const m0 = S.mapa; TF.mexeuMapa = false; TF.voando = false; TF.voou = false; TF.voouBom = false; /* mapa novo: pode voar de novo */ mp.on('dragstart', () => { TF.mexeuMapa = true; }); mp.on('zoomstart', () => { if (!TF.voando) TF.mexeuMapa = true; }); mp.on('moveend', () => { TF.voando = false; });
  /* v0.6.2 · ITEM 277: no PC (posição pela internet) também abre no lugar, aproximado e sem zoom de rua; quando o sinal melhora, chega mais perto */
  euLiga(m0, () => { if (S.mapa !== m0 || !EU.pos || TF.mexeuMapa || TF.cant.length || TF.modo === 'setor') return; /* v0.7.3: o talhão do Cwork ainda sem desenho também abre onde a pessoa está (relato do dono, 02/12 03:48) */
    const bom = EU.prec <= 100; if (TF.voou && (TF.voouBom || !bom)) return; if (EU.prec > 5000) return; /* mais de 5 km de erro: não adianta ir */
    TF.voou = true; TF.voouBom = bom; TF.voando = true; mp.setView(EU.pos, bom ? 18 : 15, { animate: !REDUZ_MOV() }); if (!bom) toast('Posição aproximada (±' + (EU.prec >= 1000 ? virg(EU.prec / 1000, 1).replace(/,0$/, '') + ' km' : EU.prec + ' m') + '). Ajuste o mapa até ' + (TF.alvo === 'fazenda' ? 'a fazenda' : TF.alvo === 'estrutura' ? 'a estrutura' : 'o talhão')); });
  if (!TF.cant.length) setTimeout(() => { if (S.mapa === m0 && !EU.pos && !TF.voou && !TF.mexeuMapa && !TF.cant.length) toast(EU.erro === 1 ? euErroTxt() : 'Sem sinal do GPS ainda. O mapa abriu no último lugar visto'); }, 8000);
  mp.on('click', ev => { if (TF.modo !== 'cantos' || (S._lupaFim && Date.now() - S._lupaFim < 400)) return; fotoTF(); TF.arcos = Edita.arcosInsere(TF.arcos, TF.cant.length); TF.cant.push([ev.latlng.lat, ev.latlng.lng]); TF.fonte = 'cantos'; TF.mexeu = true; desenhoRender(); });
  /* toque longo: lupa para escolher o ponto com precisão */
  const el = $('#dmm'); let st = null, mini = null;
  const lupaPos = ev => { const lp = $('#lp'), r = $('#dm').getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top; lp.style.left = Math.max(4, Math.min(r.width - 100, x - 48)) + 'px'; lp.style.top = Math.max(60, y - 130) + 'px'; const ll = mp.mouseEventToLatLng(ev); /* v0.6.19: com o mapa girado, o ponto da tela volta para o mapa */ if (mini) { mini.setView(ll, Math.min(21, mp.getZoom() + 2), { animate: false }); Giro.para(mini, Giro.ang(mp)); } return ll; };
  el.addEventListener('pointerdown', ev => { if (TF.modo !== 'cantos' || ev.shiftKey /* v0.6.19 · revisor 3: Shift é girar o mapa */ || ev.target.closest('.leaflet-marker-icon') || ev.target.closest('.sobre')) return; st = { x: ev.clientX, y: ev.clientY, lp: false, t: setTimeout(() => { if (!st) return; st.lp = true; mp.dragging.disable(); const lp = $('#lp'); lp.style.opacity = 1; if (!mini) { mini = TF.mini = L.map(lp, { zoomControl: false, attributionControl: false, dragging: false, touchZoom: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, zoomAnimation: false }); L.tileLayer(Mapa.TILES.url, { maxNativeZoom: Mapa.TILES.maxNativeZoom, maxZoom: 22 }).addTo(mini); Giro.liga(mini, { gestos: false }); /* v0.6.19: a lupa gira junto */ } mini.setView(mp.getCenter(), mp.getZoom() + 2, { animate: false }); mini.invalidateSize(); st.ll = lupaPos(ev); }, 350) }; });
  el.addEventListener('pointermove', ev => { if (!st) return; if (!st.lp) { if (Math.hypot(ev.clientX - st.x, ev.clientY - st.y) > 8) { clearTimeout(st.t); st = null; } return; } st.ll = lupaPos(ev); });
  const fim = ev => { if (!st) return; clearTimeout(st.t); if (st.lp) { fotoTF(); TF.arcos = Edita.arcosInsere(TF.arcos, TF.cant.length); TF.cant.push([st.ll.lat, st.ll.lng]); TF.fonte = 'cantos'; TF.mexeu = true; S._lupaFim = Date.now(); $('#lp').style.opacity = 0; mp.dragging.enable(); desenhoRender(); } st = null; };
  el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', () => { if (st && st.lp) { $('#lp').style.opacity = 0; mp.dragging.enable(); } if (st) clearTimeout(st.t); st = null; });
}
function mudaModoTF(v) {
  if ((v === 'mover' || v === 'girar' || v === 'curva') && (TF.cant.length < 3 || TF.modo === 'setor')) { toast(TF.modo === 'setor' ? 'O setor de pivô se ajusta pelas alças da borda' : 'Marque pelo menos 3 cantos antes'); setTimeout(() => ddMarca('modo', TF.modo), 0); return; } /* v0.6.16 */
  if (v === 'girar') { TF.giroRumo = S.mapa && S.mapa.map._giroLig ? (360 - Giro.ang(S.mapa.map)) % 360 : 0; TF.giroBase = 0; TF.giro = 0; } /* v0.6.19: com o mapa girado, a alça começa no alto da tela, como antes */ /* crítico 9: a alça começa à esquerda, longe dos botões */
  if (TF.andando) caminhar(); const era = TF.modo; TF.modo = v;
  if (v === 'setor') { const pv = pivo(TF.pivoId) || D.pivos[0]; if (pv) { TF.pivoId = pv.id; if (era !== 'setor') { const [a, b] = setorLivre(pv); TF.r0 = a; TF.r1 = b; } S.mapa.map.fitBounds(L.latLngBounds(Geo.fatia(pv.centro, pv.raioM, 0, 360)), { animate: false, padding: [40, 40] }); } }
  else if (era === 'setor') { TF.cant = []; TF.arcos = {}; TF.fonte = v === 'andar' ? 'gps' : 'cantos'; }
  if (v === 'arquivo') $('#tarq').click();
  if ((v === 'mover' || v === 'girar') && TF.cant.length > 2) S.mapa.map.fitBounds(L.latLngBounds(TF.cant), { animate: false, paddingTopLeft: [70, 130], paddingBottomRight: [70, 230] }); /* crítico 1 e 9: a área inteira e a alça na tela */
  desenhoRender();
}
/* importar o contorno de um arquivo: KML (Google Earth, mapas do CAR convertidos) ou GeoJSON. KMZ é zipado: pedir o KML. */
function poligonosDoArquivo(nome, txt) {
  const out = [], fecha = a => (a.length > 3 && a[0][0] === a[a.length - 1][0] && a[0][1] === a[a.length - 1][1] ? a.slice(0, -1) : a);
  if (/\.kml$/i.test(nome) || /^\s*<\?xml|<kml/i.test(txt)) {
    const x = new DOMParser().parseFromString(txt.replace(/,\s+/g, ','), 'application/xml'), tag = (el, n) => [...el.getElementsByTagNameNS('*', n)], pms = tag(x, 'Placemark');
    pms.forEach((pm, k) => { const nm = (tag(pm, 'name')[0] || {}).textContent || 'Polígono ' + (k + 1);
      tag(pm, 'Polygon').forEach(pg => { const ob = tag(pg, 'outerBoundaryIs')[0] || pg, co = tag(ob, 'coordinates')[0]; if (!co) return;
        const a = co.textContent.trim().split(/\s+/).map(t => t.split(',').map(Number)).filter(v => v.length >= 2 && isFinite(v[0]) && isFinite(v[1])).map(v => [v[1], v[0]]); if (a.length > 2) out.push({ nome: nm.trim(), poly: fecha(a), buracos: tag(pg, 'innerBoundaryIs').reduce((q, ib) => q + tag(ib, 'LinearRing').length, 0) }); }); }); /* v0.6.28 · ITEM 456 */
  } else {
    const j = JSON.parse(txt), fs = j.type === 'FeatureCollection' ? j.features : j.type === 'Feature' ? [j] : [{ geometry: j, properties: {} }];
    fs.forEach((f, k) => { const g = f.geometry || {}, nm = (f.properties && (f.properties.name || f.properties.nome || f.properties.codigo)) || 'Polígono ' + (k + 1);
      const geos = g.type === 'GeometryCollection' ? g.geometries || [] : [g];
      geos.forEach(gg => { const pols = gg.type === 'Polygon' ? [gg.coordinates] : gg.type === 'MultiPolygon' ? gg.coordinates : []; pols.forEach(pc => { const a = (pc[0] || []).filter(v => Array.isArray(v) && v[0] != null && v[1] != null).map(v => [+v[1], +v[0]]); if (a.length > 2) out.push({ nome: String(nm), poly: fecha(a), buracos: pc.length - 1 }); }); }); });
  }
  /* descarta o que não pode ser um talhão desta fazenda: coordenada impossível (UTM, lat/lng trocados), mais de 5.000 ha ou longe demais */
  const ref = D.cfg.centro || (D.areas[0] && Geo.centro(D.areas[0].poly));
  return out.filter(o => o.poly.every(p => isFinite(p[0]) && isFinite(p[1]) && Math.abs(p[0]) <= 90 && Math.abs(p[1]) <= 180)).map(o => Object.assign(o, { ha: Geo.areaHa(o.poly), km: ref ? Geo.dist(ref, Geo.centro(o.poly)) / 1000 : 0 })).filter(o => (ehEst() ? o.ha > 0.0005 && o.ha <= 100000 : o.ha > 0.01 && o.ha <= 5000) && o.km <= 300); /* v0.6.7: estrutura pequena (5 m²) e fazenda grande */
}
function lerArquivo(f) {
  if (/\.kmz$/i.test(f.name)) { toast('Arquivo .kmz: no Google Earth, salve como .kml'); return; }
  const r = new FileReader(); r.onload = () => { let ps = []; try { ps = poligonosDoArquivo(f.name, String(r.result)); } catch (e) { ps = []; }
    if (!ps.length) { toast('Nenhum contorno válido perto da fazenda neste arquivo (confira se está em graus, não em UTM)'); return; }
    TF.imp = ps; if (ps.length === 1) usaImportado(0); else sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>' + (ehEst() ? 'Qual destes contornos é ' + esc(TF.nome || estTipo(TF.cat)[1]) : 'Qual contorno é o ' + esc(TF.nome || 'talhão')) + '?</h2></div><div class="sh-b">' + (ps.length > 60 ? '<div style="color:var(--atx2);font-size:12.5px;padding:0 0 8px">Mostrando 60 de ' + ps.length + ' contornos. Para os outros, separe o arquivo no Google Earth.</div>' : '') + '<div class="lista">' + ps.slice(0, 60).map((p, k) => '<button class="row" data-act="impSel" data-v="' + k + '"><div class="g"><b>' + esc(p.nome) + '</b><small>' + virg(p.ha) + ' ha · ' + p.poly.length + ' cantos</small></div>' + ico('dir', 'sp') + '</button>').join('') + '</div></div>'); };
  r.readAsText(f);
}
function usaImportado(k) {
  let P = TF.imp[k].poly; if (P.length > 60) P = Geo.simplificar(P.concat([P[0]]), 1.5).slice(0, -1); if (P.length > 80) P = Geo.simplificar(P.concat([P[0]]), 4).slice(0, -1);
  TF.cant = P.map(p => [p[0], p[1]]); TF.arcos = {}; TF.fonte = 'arquivo'; TF.mexeu = true; TF.modo = 'cantos'; const dd = $('[data-dd=modo] .ddb b'); if (dd) dd.textContent = 'Marcar cantos';
  S.mapa.map.fitBounds(L.latLngBounds(TF.cant), { animate: false, padding: [60, 60] }); desenhoRender(); const bu = TF.imp[k].buracos || 0; toast(bu ? 'Contorno importado. ' + (bu === 1 ? '1 buraco do arquivo não foi usado' : bu + ' buracos do arquivo não foram usados') + ': a área entrou inteira' : 'Contorno importado: arraste os cantos se precisar'); /* v0.6.28 · ITEM 456: só avisa */
}
function caminhar() {
  if (!navigator.geolocation) { toast('Este aparelho não tem GPS'); return; }
  if (TF.andando) { /* para e vira os cantos */
    TF.andando = false; navigator.geolocation.clearWatch(TF.gps); TF.gps = null; const P = Geo.simplificar(TF.trilha, 3); TF.cant = P.length > 24 ? Geo.simplificar(TF.trilha, 6) : P; if (TF.cant.length > 3 && Geo.dist(TF.cant[0], TF.cant[TF.cant.length - 1]) < 15) TF.cant.pop(); TF.fonte = 'gps'; desenhoRender(); if (TF.cant.length > 2) S.mapa.map.fitBounds(L.latLngBounds(TF.cant), { padding: [60, 60] }); return;
  }
  TF.andando = true; TF.trilha = []; TF.cant = []; TF.arcos = {}; TF.mexeu = true;
  TF.gps = navigator.geolocation.watchPosition(pos => { if (pos.coords.accuracy > 20) return; const c = [pos.coords.latitude, pos.coords.longitude], u = TF.trilha[TF.trilha.length - 1]; if (!u || Geo.dist(u, c) >= Math.max(4, pos.coords.accuracy)) { TF.trilha.push(c); TF.cant = TF.trilha.slice(); desenhoRender(); S.mapa.eu(c); S.mapa.map.panTo(c, { animate: !REDUZ_MOV(), duration: .25 }); } }, err => { if (err && err.code === 3) return; toast('Sem GPS agora'); if (TF.gps != null) navigator.geolocation.clearWatch(TF.gps); TF.gps = null; TF.andando = false; desenhoRender(); }, { enableHighAccuracy: true, maximumAge: 0 });
  desenhoRender();
}
function salvarTalhao() {
  if (cruzaTF()) { toast('Dois lados do desenho se cruzam: arrume os cantos antes de salvar'); return; } /* v0.6.16 */
  const mo = $('#t-mot'); if (mo) TF.motivo = mo.value;
  const FG = formaGravar(), poly = FG.poly, outR = FG.outR, pv = TF.modo === 'setor' ? pivo(TF.pivoId) : null, pn = v => (v === '' ? '' : parseInt(v, 10)); /* v0.6.17 · ITEM 406: a mesma conta do Revisar; revisor I4: os outros pedaços continuam */
  const temArco = !pv && TF.arcos && Object.keys(TF.arcos).length > 0;
  const o = { codigo: TF.nome.trim().toUpperCase(), hectares: numBR(TF.ha), cultura: TF.cult.toUpperCase(), variedade: TF.variedade.trim().toUpperCase(), ptsSolo: pn(TF.ps), ptsFolha: pn(TF.pf), ptsFruta: pn(TF.pr),
    geo: Geo.codifica(outR.length ? [poly].concat(outR) : poly), geoHa: FG.ha, geoFonte: TF.fonte, geoEm: new Date().toISOString(), geoPor: usuario(), pivoGeo: pv ? { pivoId: pv.id, rumo0: TF.r0, rumo1: TF.r1 } : null,
    geoCantos: temArco ? Geo.codifica(TF.cant.map(r6)) : null, geoArcos: temArco ? Edita.arcosLista(TF.arcos) : null }; /* v0.6.17: cantos e curvas, para reabrir igual */
  if (pv) o.pivo = pv.nome;
  const nm = o.codigo;
  const so = { geo: o.geo, geoP: 6, geoHa: o.geoHa, geoFonte: o.geoFonte, geoEm: o.geoEm, geoPor: o.geoPor, pivoGeo: o.pivoGeo, geoCantos: o.geoCantos, geoArcos: o.geoArcos };
  /* v0.6.16 · regra 16: o desenho de antes fica guardado (data, quem, motivo) */
  if (TF.id && TF.extrasMexeu && TF.ruas && TF.ruas.length) so.geoRuas = TF.ruas.map(r => ({ geo: Geo.codifica(r.pts.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)])), larg: r.larg })); /* revisor I5: as ruas foram junto */
  const tv = TF.id && D.talhoes.find(x => x.id === TF.id); if (tv && tv.geo && tv.geo !== so.geo) so.geoHist = (Array.isArray(tv.geoHist) ? tv.geoHist : []).concat([Edita.registro(tv, usuario(), TF.motivo)]);
  /* marcar o lugar de um talhão que já existe grava SÓ o desenho: código, hectares, cultura e o resto continuam do jeito que o EFClaudian deixou */
  const p = TF.id ? DB.col('talhoes').update(TF.id, so, 'Lugar do ' + nm) : DB.col('talhoes').add(Object.assign({ pivo: '', ativo: true, metodologia: 'padrao', prazoDias: 7, inicio: hojeStr(), criadoEm: new Date().toISOString(), criadoPor: usuario() }, o, { geoP: 6 }), 'Talhão ' + nm);
  Promise.resolve(p).catch(() => toast('Não deu para salvar o ' + nm + ': ele pode ter sido apagado em outro aparelho'));
  const editou = !!TF.id; TF.idSalvo = TF.id; TF.cant = []; TF.nome = ''; TF.mexeu = false; S.stack[S.stack.length - 1].guard = null; S.stack.pop(); mostrar(-1); const tr = editou && D.talhoes.find(x => x.id === TF.idSalvo); toast(editou ? 'Desenho do ' + nm + ' salvo' + (tr && Array.isArray(tr.geoRuas) && tr.geoRuas.length ? '. Confira as ruas sem cultivo: o desenho mudou' : '') : 'Talhão ' + nm + ' salvo'); /* revisor 7 (v0.6.12) */
}

/* ---- Pontos fixos ---- */
T.pfx = () => '<div class="tela" data-s="pfx">' + topo('Pontos fixos', 'Toque no mapa para marcar um ponto') + '<div class="mapa" id="mp"><div class="mapael" id="mm"></div><div class="sheet" id="sh"></div></div></div>';
let FX = { tipo: 'Pluviômetro', modelo: 'McPhail', tmp: null, mk: null };
/* v0.7.34 · ITEM 952: a folha "Que tipo de ponto é este?" com Pluviômetro, Armadilha e Ponto genérico; a Armadilha pede o modelo; o nome sugerido segue o tipo */
function pfxTipoFolha(m) {
  const b = (v, ic) => '<button class="btn pfsel' + (FX.tipo === v ? ' on' : '') + '" data-act="ptipo" data-v="' + esc(v) + '" style="flex-direction:column;height:76px">' + ico(ic) + esc(v) + '</button>';
  sheetTroca('sh', '<div class="grip"></div><div class="sh-h"><h2>Que tipo de ponto é este?</h2><button class="ib" style="margin:-8px -8px 0 auto" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button></div><div class="sh-b"><div class="lin pf-tres">' + b('Pluviômetro', 'pluv') + b('Armadilha', 'armadilha') + b('Ponto genérico', 'ponto') + '</div><label class="fld"><span>Nome do ponto</span><input class="inp" id="pf-nome" value="' + esc(arSugestao(FX.tipo)) + '" autocomplete="off"></label>' +
    '<label class="fld" id="pf-mod"' + (FX.tipo === 'Armadilha' ? '' : ' hidden') + '><span>Modelo</span><select class="inp" id="pf-modelo">' + AR_MODELOS.map(x => '<option' + (x === FX.modelo ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label></div><div class="sh-f"><button class="btn pr" style="width:100%" data-act="salvaFixo">Salvar ponto</button></div>', () => { if (FX.mk) { m.map.removeLayer(FX.mk); FX.mk = null; } FX.tmp = null; });
}
/* v0.7.30 · ITEM 931: tocar no pluviômetro abre "Chuva" (o dia e os milímetros) */
const PFX_TOCA = Object.assign(f => (f.tipo === 'Armadilha' ? arLeitura(f.id, 'pfx') : evoChuvaForm(f.id, 'pfx')), { pode: f => f.tipo === 'Pluviômetro' || f.tipo === 'Armadilha' }); /* v0.7.34: a armadilha abre a Leitura */
I.pfx = n => { if (n) n._fim = () => euDesliga(); /* v0.7.3 */
  S.mapa = Mapa.criar($('#mm'), Object.assign(abreInicio(15), { giro: true })); const m = S.mapa; m.giroBotoes(null, { pos: 'top:8px' }); /* v0.6.21 · pontos fixos */
  m.areas(D.areas, { estado: a => ({ nivel: 'X', dias: null }), neutro: true, rotulos: false, onClick: () => {} }); m.fixos(D.fixos, iconeFixo, PFX_TOCA); if (D.areas.length && !abreLe()) m.fit(todosPoly(), { animar: false }); abreEmMim(m, 17); /* v0.7.3: sem GPS, o último lugar visto */ /* v0.7.3 */
  m.map.on('click', ev => {
    FX.tmp = [+ev.latlng.lat.toFixed(6), +ev.latlng.lng.toFixed(6)]; if (FX.mk) m.map.removeLayer(FX.mk); FX.mk = L.circleMarker(FX.tmp, { radius: 9, color: '#fff', weight: 2.5, fillColor: '#d9b46a', fillOpacity: 1 }).addTo(m.map);
    FX.tipo = FX.tipo || 'Pluviômetro'; FX.modelo = FX.modelo || AR_MODELOS[0]; pfxTipoFolha(m); /* v0.7.34: três tipos (ITEM 952) */
  });
};

/* v0.6.1 · "Canto onde estou": marca o canto na posição do GPS (só com precisão de até 10 m) */
const PREC_CANTO = 10;
function cantoEu() {
  if (!euFresco()) { toast(EU.erro === 1 ? euErroTxt() : 'Aguardando o GPS'); return; }
  if (EU.prec > PREC_CANTO) { toast('GPS fraco agora (±' + EU.prec + ' m). Espere ficar em até ' + PREC_CANTO + ' m'); return; }
  if (soPonto()) { TF.cant = [EU.pos.slice()]; TF.fonte = 'gpsp'; TF.mexeu = true; desenhoRender(); toast('Ponto marcado onde você está (±' + EU.prec + ' m)'); return; } /* v0.6.7: no ponto, marcar de novo troca o ponto */
  const u = TF.cant[TF.cant.length - 1]; if (u && Geo.dist(u, EU.pos) < Math.max(5, EU.prec)) { toast('Você ainda está no mesmo canto. Ande até o próximo'); return; }
  fotoTF(); TF.arcos = Edita.arcosInsere(TF.arcos, TF.cant.length); TF.cant.push(EU.pos.slice()); TF.fonte = 'cantos'; TF.mexeu = true; desenhoRender(); toast('Canto ' + TF.cant.length + ' marcado (±' + EU.prec + ' m)');
}

/* ---- v0.6.26 · Dividir uma parte do pivô que já existe (dono, 30/11, 19h59: PIVÔ 02C em duas plantadas e a fatia do meio em pousio) ----
   A parte escolhida vira 2 ou 3 partes novas no mesmo lugar (ângulos iguais; as divisas novas se arrastam). Ao salvar, cada parte nova vira um
   talhão (código digitado, cultura, pousio, hectares) e a parte antiga fica desativada com o motivo "Dividido em ..." (as visitas dela continuam). */
const pfDivPode = (m = 2) => PF.n + m - 1 <= PF_MAX;
function pfDivHTML() {
  const dv = PF.dvs || [], txt = dv.map(x => x.cod).join(' e ');
  return (dv.length ? '<div class="pf-fixo" id="pf-dv"><div class="g"><b>' + esc(dv.length === 1 ? dv[0].cod + ' vai ser desativado ao salvar' : txt + ' vão ser desativados ao salvar') + '</b><small>' + esc(dv.length === 1 ? 'Dividido em ' + dv[0].m + ' partes. As visitas dele continuam guardadas.' : 'Cada um dividido em partes. As visitas continuam guardadas.') + '</small></div><button class="btn" data-act="pfDivDesfaz">' + ico('desfaz') + (dv.length === 1 ? 'Desfazer' : 'Desfazer o ' + esc(dv[dv.length - 1].cod)) + '</button></div>' : '') +
    '<button class="btn' + (pfDivPode() ? '' : ' des') + '" data-act="pfDivide"' + (pfDivPode() ? '' : ' aria-disabled="true"') + '>' + ico('pivo') + 'Dividir uma parte</button>';
}
function pfDivAbre() {
  if (!pfDivPode()) { toast('O pivô já tem ' + PF.n + ' partes: o limite é ' + PF_MAX); return; }
  const it = PF.setIds.map((id, k) => (id ? [id, pfCodigo(k)] : null)).filter(Boolean); if (!it.length) return;
  PF.dv = { id: it[0][0], m: '2' };
  sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>Dividir uma parte</h2></div><div class="sh-b" style="display:flex;flex-direction:column;gap:12px">' +
    '<div class="lin"><div style="flex:1">' + ddHTML('pfdp', 'Parte', it, PF.dv.id) + '</div><div style="flex:1">' + ddHTML('pfdn', 'Em', [['2', '2 partes'], ['3', '3 partes']], '2') + '</div></div>' +
    '<p class="dica">A parte vira partes novas no mesmo lugar; depois você arrasta as divisas, digita o código, a cultura (ou Em pousio) e os hectares de cada uma. Ao salvar, a parte antiga fica desativada e as visitas dela continuam guardadas.</p><div id="pf-dva"></div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="fecha">Cancelar</button><button class="btn pr" data-act="pfDivOk">' + ico('check') + 'Dividir</button></div></div>');
}
function pfDivOk() {
  const k = PF.setIds.indexOf(PF.dv && PF.dv.id), m = +((PF.dv || {}).m) || 2; if (k < 0) return;
  if (!pfDivPode(m)) { const a = $('#pf-dva'); if (a) a.innerHTML = '<div class="aviso D">Com ' + m + ' partes, o pivô passaria de ' + PF_MAX + '.</div>'; return; }
  const n = PF.n, velho = PF.pt[k], cod = pfCodigo(k); let r0, r1;
  if (PF.livres) [r0, r1] = PF.livres[k]; else { r0 = PF.cortes[k]; r1 = n === 1 ? r0 + 360 : PF.cortes[(k + 1) % n]; }
  while (r1 <= r0) r1 += 360; if ((r1 - r0) / m < 5) { const a = $('#pf-dva'); if (a) a.innerHTML = '<div class="aviso D">' + esc(cod) + ' é estreita demais para ' + m + ' partes (cada parte precisa de pelo menos 5°).</div>'; return; } /* revisor h */
  const antes = { id: PF.dv.id, cod, m, row: JSON.parse(JSON.stringify(velho)), corte: PF.livres ? null : PF.cortes[k], livre: PF.livres ? PF.livres[k].slice() : null, mexeu: PF.mexeu, foto: pfFoto() }; /* revisor a: o Desfazer volta só esta parte */
  const larg = (r1 - r0) / m, cortes = Array.from({ length: m }, (_, j) => Math.round((r0 + larg * j) * 10) / 10);
  const novos = Array.from({ length: m }, () => null);
  PF.setIds.splice(k, 1, ...novos); PF.cods.splice(k, 1, ...novos.map(() => ''));
  if (PF.livres) PF.livres.splice(k, 1, ...cortes.map((a, j) => [((a % 360) + 360) % 360, ((a % 360) + 360) % 360 + (j + 1 < m ? cortes[j + 1] - a : r1 - a)]));
  else PF.cortes.splice(k, 1, ...cortes.map(a => ((a % 360) + 360) % 360));
  PF.pt.splice(k, 1, ...novos.map((_, j) => ({ cod: '', cult: velho ? velho.cult : 'Acerola', ha: '', outra: !!(velho && velho.outra), cultTxt: velho && velho.cultTxt || '', ph: cod + '.' + (j + 1), de: PF.dv.id }))); /* revisor d: Outra cultura vai junto */
  PF.n += m - 1; PF.dvs = (PF.dvs || []).concat([antes]); PF.mexeu = true; PF.tentou = false;
  if (layers.length) layers.pop()(); pfCorpo(); setTimeout(() => { const i = $('#pf-c' + k); if (i) i.focus(); }, 0);
}
/* o retrato do editor para saber se, depois de desfazer, sobrou alguma mudança */
const pfFoto = () => JSON.stringify({ s: PF.setIds, c: PF.cortes, l: PF.livres, p: PF.pt.map(x => [x.cod, x.cult, x.ha, x.outra, x.cultTxt || '']), r: PF.raio, e: PF.cen, d: PF.divM });
/* Desfazer a última divisão: só as partes dela voltam a ser a parte antiga (as outras mudanças ficam; revisor a) */
function pfDivDesfaz() {
  const dv = PF.dvs || [], x = dv[dv.length - 1]; if (!x) return;
  const k = PF.pt.findIndex(p => p.de === x.id), m = PF.pt.filter(p => p.de === x.id).length; if (k < 0) return;
  PF.setIds.splice(k, m, x.id); PF.cods.splice(k, m, x.cod); PF.pt.splice(k, m, x.row);
  if (PF.livres) { const fim = PF.livres[k + m - 1][1]; PF.livres.splice(k, m, [x.livre[0], fim]); } else PF.cortes.splice(k, m, x.corte);
  PF.n -= m - 1; dv.pop(); PF.tentou = false; PF.mexeu = pfFoto() === x.foto ? x.mexeu : true; pfCorpo();
}
/* v0.7.24 · mapa fixo (ITENS 727 a 729, respostas do dono de 05/12 09:10 e 09:14) na tela do pivô (Novo e Editar):
   - celular (OPÇÃO 5): o mapa rola junto com os campos; quando ele sai da vista, vira uma janelinha flutuante no canto, com o pivô
     inteiro, que acompanha o que muda nos campos; tocar nela volta ao mapa. Nada se mexe no mapa pela janelinha (só o toque para voltar).
   - PC (OPÇÃO 1): mapa grande à esquerda, parado; os campos numa coluna à direita, e só ela rola (CSS .pv-fx, 900 px ou mais).
   As telas "Desenho do talhão" e "Sem cultivo" já têm o mapa ocupando a tela, sem rolar: não precisam. */
const PVF = { ob: null, pip: false, z: null, c: null, mq: null };
const pvPC = () => !!(window.matchMedia && matchMedia('(min-width:900px)').matches);
function pvPip(on) {
  const ii = $('#pvin'), m = S.mapa; if (!ii || !m || on === PVF.pip) return; PVF.pip = on;
  const ma = m.map, ve = PF.etapa === 2 && PF.cen; /* na etapa 1 o centro do pivô é o centro do mapa: só o zoom muda */
  if (on) { PVF.z = ma.getZoom(); PVF.c = ma.getCenter(); const rod = $('#pf-rod'), t = rod ? rod.getBoundingClientRect().top : innerHeight - 72; ii.style.bottom = Math.max(12, Math.round(innerHeight - t + 12)) + 'px'; } else ii.style.bottom = ''; /* acima do Salvar */
  ii.classList.toggle('pip', on); ii.classList.toggle('pip-ent', on && !REDUZ_MOV()); setTimeout(() => ii.classList.remove('pip-ent'), 260);
  ma.invalidateSize({ pan: true, animate: false });
  if (on && PF.cen && PF.raio > 0) { const b = L.latLngBounds(Geo.fatia(PF.cen, PF.raio * 1.08, 0, 360)), z = Math.min(PVF.z, ma.getBoundsZoom(b, false, [6, 6])); if (ve) ma.setView(PF.cen, z, { animate: false }); else ma.setZoom(z, { animate: false }); }
  else if (!on && PVF.z != null) { if (ve) ma.setView(PVF.c, PVF.z, { animate: false }); else ma.setZoom(PVF.z, { animate: false }); }
}
function pvFixo() {
  pvFixoDesliga(); const box = $('#pvbox'), f = box && box.closest('.form'); if (!box || !f || typeof IntersectionObserver === 'undefined') return;
  PVF.ob = new IntersectionObserver(es => { const e = es[es.length - 1]; pvPip(!pvPC() && e.intersectionRatio < 0.3); }, { root: f, threshold: [0, 0.15, 0.3, 0.45, 0.6, 1] }); /* menos de 30% do mapa à vista: janelinha */
  PVF.ob.observe(box);
  if (window.matchMedia) { PVF.mq = matchMedia('(min-width:900px)'); PVF.mqf = () => { pvPip(false); if (S.mapa) S.mapa.map.invalidateSize({ pan: true, animate: false }); }; try { PVF.mq.addEventListener('change', PVF.mqf); } catch (e) {} }
}
function pvFixoDesliga() { if (PVF.ob) { PVF.ob.disconnect(); PVF.ob = null; } if (PVF.mq && PVF.mqf) { try { PVF.mq.removeEventListener('change', PVF.mqf); } catch (e) {} } PVF.mq = null; PVF.pip = false; PVF.z = null; }
/* tocar na janelinha: volta ao mapa (a coluna rola até ele) */
function pvVolta() { const box = $('#pvbox'), f = box && box.closest('.form'); if (f) f.scrollTo({ top: 0, behavior: REDUZ_MOV() ? 'auto' : 'smooth' }); }


