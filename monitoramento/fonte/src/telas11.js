/* ===== telas11.js ===== */
/* Monitoramento · telas11.js — v0.6.15 · Monitorar mais esperto (só o Ponto), respostas do dono em 29/11, 15h21:
   - "Nada encontrado" (G06): um toque rápido grava a planta com tudo em zero e já salva o ponto;
   - "Não olhei" por praga (G02): os indicadores daquela praga ficam null na planta e saem da média (a planta não conta no divisor);
   - distância desde o último ponto (G07): no mapa da visita; abaixo de 20 m (editável) só avisa, nunca bloqueia;
   - mínimo de pontos (G20): hectares por ponto (editável), arredondado para cima; só avisa: dá para encerrar antes,
     porque o caminho percorrido fica no mapa.
   Os parâmetros usados ficam gravados em cada visita (regra 16: a visita antiga continua com os parâmetros do dia dela). */
const AMOSTRA_PADRAO = { haPorPonto: 1, metrosEntre: 20 };
const PASSOS_HA = [0.25, 0.5, 1, 2, 3, 4, 5, 10];
const PASSOS_M = [0, 10, 15, 20, 25, 30, 40, 50, 75, 100];
/* revisor 9: qualquer valor estranho (do banco, de uma cópia ou de outra versão) volta para o padrão */
function amLimpa(c) {
  c = c || {}; const h = +c.haPorPonto, m = c.metrosEntre == null ? NaN : +c.metrosEntre;
  return { haPorPonto: h > 0 && isFinite(h) ? h : AMOSTRA_PADRAO.haPorPonto, metrosEntre: m >= 0 && isFinite(m) ? m : AMOSTRA_PADRAO.metrosEntre };
}
const amostragem = () => amLimpa(D.cfg);
/* mínimo de pontos de uma área: hectares ÷ hectares por ponto, para cima; pelo menos 1 */
const pontosMin = (a, am) => Math.max(1, Math.ceil((+(a && (a.haDig || a.ha)) || 0) / (am || amostragem()).haPorPonto - 1e-9)); /* v0.6.27: sobre os hectares digitados */
/* os parâmetros da visita em andamento: fixados no começo (mudar a configuração no meio não muda a visita aberta) */
const amVisita = () => M.amostra || (M.amostra = amostragem());
const amDaGuardada = g => (g && g.amostra ? amLimpa(g.amostra) : amostragem());
/* distância (m) da posição até o último ponto marcado; null sem ponto ou sem posição */
const distUltimo = () => { const u = M.pontos[M.pontos.length - 1]; return u && M.pos ? Geo.dist(M.pos, [u.lat, u.lng]) : null; };
/* pontos marcados perto demais do anterior (para o Finalizar) */
const pontosPerto = (pts, lim) => { let n = 0; for (let k = 1; k < pts.length; k++) if (lim > 0 && Geo.dist([pts[k].lat, pts[k].lng], [pts[k - 1].lat, pts[k - 1].lng]) < lim) n++; return n; };
const haTxt = h => String(h).replace('.', ',');

/* ---- etiqueta no mapa da visita: "Último ponto a N m" ---- */
function distMon() {
  const el = $('#mdist'); if (!el) return; const d = distUltimo(), lim = amVisita().metrosEntre;
  if (d == null) { escondeSuave(el, true); return; }
  /* revisor 8: sem GPS, a distância é do lugar tocado no mapa; com a precisão pior que o limite, não acusa "perto" */
  const ruim = M.prec != null && lim > 0 && M.prec > lim, perto = lim > 0 && d < lim && !ruim, t = 'Último ponto a ' + Math.round(d) + ' m';
  if (el.dataset.t !== t) { el.dataset.t = t; el.querySelector('b').textContent = t; }
  el.classList.toggle('perto', perto); el.querySelector('small').textContent = M.semGps ? 'do lugar marcado no mapa' : ruim ? 'GPS ±' + Math.round(M.prec) + ' m, impreciso' : perto ? 'menos de ' + lim + ' m' : '';
  escondeSuave(el, false);
}
/* contador "3 de 15 pontos" na faixa da visita */
function contaMon() {
  const ml = $('#mil'); if (!ml || !M.a) return; const n = M.pontos.length, min = pontosMin(M.a, amVisita());
  ml.textContent = '/' + min + (min === 1 ? ' ponto' : ' pontos'); ml.parentNode.classList.toggle('mon-ok', n >= min);
}

/* ---- "Não olhei" e "Nada encontrado" no Ponto ---- */
const indsPraga = g => (g.indicadores || []);
const naoOlhada = (c, g) => indsPraga(g).length > 0 && indsPraga(g).every(i => c.v[i.id] === null);
function naoAvaliar(pid) {
  const c = M.cur, g = pragasDe(M.a).find(x => x.id === pid); if (!c || !g) return; const desliga = naoOlhada(c, g);
  indsPraga(g).forEach(i => { c.v[i.id] = desliga ? 0 : null; });
  pfBody(); entra($('#pf .pr-g[data-p="' + pid + '"]'));
}
/* tem algo anotado nesta planta (número, Sim ou "Não olhei")? */
const pontoMexido = c => Object.keys(c.v).some(k => c.v[k] != null && c.v[k] !== 0); /* revisor 3: "Não olhei" não é número anotado */
function nadaEncontrado(forca) {
  const c = M.cur; if (!c) return;
  if (M.estadio == null) { salvarPonto(); return; } /* v0.6.29 · ITEM 470: pede o estádio antes (v0.7.36: o da área) */
  if (!forca && pontoMexido(c)) {
    const f = $('#nada'); if (!f) return;
    f.innerHTML = '<div class="aviso C">Esta planta já tem números anotados. "Nada encontrado" põe tudo em zero e salva o ponto.</div><div class="lin"><button class="btn" data-act="nadaVolta">Voltar</button><button class="btn pr" data-act="nadaOk">' + ico('check') + 'Zerar e salvar</button></div>';
    entra(f); return;
  }
  Object.keys(c.v).forEach(k => { if (c.v[k] !== null) c.v[k] = 0; }); c.nada = true; salvarPonto(); /* o que estava em "Não olhei" continua fora da média */
}
const nadaHTML = () => '<div id="nada"><button class="btn nada-b" data-act="nadaEnc">' + ico('check') + 'Nada encontrado nesta planta</button></div>';
/* aviso no alto do Ponto quando ele está perto demais do anterior (só avisa) */
function avisoPerto() {
  const u = M.pontos[M.pontos.length - 1], c = M.cur, d = u && c ? Geo.dist([c.lat, c.lng], [u.lat, u.lng]) : null, lim = amVisita().metrosEntre; if (d == null || !(lim > 0) || d >= lim) return '';
  return '<div class="aviso C pt-perto">Este ponto está a ' + Math.round(d) + ' m do anterior. O combinado é ' + lim + ' m entre pontos, mas dá para salvar assim.</div>';
}
/* cabeçalho de cada praga no Ponto, com o "Não olhei" */
function pragaPontoHTML(g, c) {
  const na = naoOlhada(c, g), fv = ehFav(g.id);
  return '<div class="pr-g' + (na ? ' na' : '') + '" data-p="' + esc(g.id) + '"><div class="pr-gh"><b class="pr-gn">' + esc(g.nome) + '</b><button class="fav-b' + (fv ? ' on' : '') + '" data-act="favPr" data-v="' + esc(g.id) + '" aria-pressed="' + fv + '" aria-label="Favorita: ' + esc(g.nome) + '">' + ico('estrela') + '</button><button class="na-b' + (na ? ' on' : '') + '" data-act="naoAv" data-v="' + esc(g.id) + '" aria-pressed="' + na + '">Não olhei</button></div>' +
    (na ? '<div class="pr-na">Não avaliada nesta planta: fica fora da média</div>' : indsPraga(g).map(i => linhaInd(i, c.v[i.id])).join('')) + '</div>';
}
/* v0.6.30 · revisor R1: fechar o Ponto (X, Voltar do celular, Esc) com números ou fotos pergunta antes de descartar (regra do dono de 05/11) */
const pontoTemAlgo = c => !!c && (pontoMexido(c) || (c.fotos || []).length > 0);
function guardaPonto() {
  const i = layers.length - 1, fecha = layers[i]; if (!fecha || fecha.sheet !== 'sh') return;
  const g = () => { if (M.cur && pontoTemAlgo(M.cur) && !M.descOk) { layers.push(g); setTimeout(syncHist, 0); pontoPergunta(); return; } M.descOk = false; fecha(); };
  g.sheet = 'sh'; layers[i] = g;
}
function pontoPergunta() {
  const pf = $('#pf'); if (!pf || $('#pt-desc')) return;
  pf.insertAdjacentHTML('afterbegin', '<div id="pt-desc"><div class="aviso C">Este ponto tem números ou fotos que ainda não foram salvos. Descartar?</div><div class="lin"><button class="btn" data-act="ptFica">Voltar ao ponto</button><button class="btn" data-act="ptDescarta">' + ico('lixo') + 'Descartar ponto</button></div></div>');
  pf.scrollTop = 0; entra($('#pt-desc'));
}
/* v0.6.30 · ITEM 466: as pragas do dia da cultura abrem; as outras ficam em "Mais pragas", com "Não olhei as outras" */
const doDiaDe = cult => { const d = ((D.cfg || {}).doDia || {})[Catalogo.canon(cult || '')]; return Array.isArray(d) && d.length ? d : null; };
/* v0.7.42 (escolha do dono, 13/12; G08 da Cropwise): favoritas de cada pessoa, guardadas no celular; sobem para o alto da lista aberta */
const FAV_K = 'monitoramento-favoritas' + SUF_LOCAL;
const favs = () => { try { const a = JSON.parse(localStorage.getItem(FAV_K) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
const ehFav = id => favs().indexOf(id) >= 0;
function favTroca(id) { const a = favs(), i = a.indexOf(id); if (i >= 0) a.splice(i, 1); else a.push(id); try { localStorage.setItem(FAV_K, JSON.stringify(a)); } catch (e) { toast('Não deu para guardar a favorita neste celular'); } }
function pontoDivide(a) {
  const todas = pragasDe(a).filter(g => (g.indicadores || []).length), dia = doDiaDe(a && a.cultura), fv = favs();
  const prim0 = dia ? todas.filter(g => dia.indexOf(g.id) >= 0 || fv.indexOf(g.id) >= 0) : todas;
  const prim = prim0.filter(g => fv.indexOf(g.id) >= 0).concat(prim0.filter(g => fv.indexOf(g.id) < 0)); /* as favoritas primeiro */
  return prim.length && prim.length < todas.length ? { prim, outras: todas.filter(g => prim.indexOf(g) < 0) } : { prim, outras: [] };
}
/* v0.7.42: "Buscar praga" no Ponto (a partir de 5 pragas): acha em todas, também nas de "Mais pragas", sem acento */
const buscaNorm = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
function buscaPontoHTML() {
  const n = pragasDe(M.a).filter(g => (g.indicadores || []).length).length; if (n < 5) return '';
  return '<label class="busca pr-busca">' + ico('lupa') + '<input class="inp" id="pf-b" type="search" placeholder="Buscar praga" autocomplete="off" value="' + esc(M.busca || '') + '" aria-label="Buscar praga"></label>';
}
function buscaPontoLiga() { const b = $('#pf-b'); if (b) b.oninput = () => { M.busca = b.value; const l = $('#pf-pr'); if (l && M.cur) { l.innerHTML = pragasPontoHTML(M.cur); entra(l); } }; }
function pragasPontoHTML(c) {
  const q = buscaNorm(M.busca);
  if (q) { const d0 = pontoDivide(M.a), achou = d0.prim.concat(d0.outras).filter(g => buscaNorm(g.nome).indexOf(q) >= 0);
    return achou.length ? achou.map(g => pragaPontoHTML(g, c)).join('') : '<p class="pr-nada">Nenhuma praga desta área com "' + esc(M.busca.trim()) + '"</p>'; }
  const d = pontoDivide(M.a); if (!d.outras.length) return d.prim.map(g => pragaPontoHTML(g, c)).join('');
  const todasNa = outrasFeito(c, d);
  return d.prim.map(g => pragaPontoHTML(g, c)).join('') + '<div class="lin mais-pr"><button class="btn" data-act="maisPragas" aria-expanded="' + !!M.maisAb + '">' + ico('desce') + (M.maisAb ? 'Fechar as outras' : 'Mais pragas · ' + d.outras.length) + '</button>' +
    '<button class="btn' + (todasNa ? ' on' : '') + '" data-act="naoOutras" aria-pressed="' + todasNa + '">' + (todasNa ? 'Olhei as outras' : 'Não olhei as outras') + '</button></div>' + (M.maisAb ? d.outras.map(g => pragaPontoHTML(g, c)).join('') : '');
}
/* marca como "Não olhei" as outras que ainda estão em zero (o que já foi contado fica); de novo, desfaz */
/* revisor R2: "feito" = nenhuma das outras ficou em zero sem ser olhada (as contadas continuam como estão) */
const pragaContada = (c, g) => indsPraga(g).some(i => c.v[i.id]);
const outrasFeito = (c, d) => d.outras.some(g => naoOlhada(c, g)) && d.outras.every(g => naoOlhada(c, g) || pragaContada(c, g));
function naoOutras() {
  const c = M.cur; if (!c) return; const d = pontoDivide(M.a), feito = outrasFeito(c, d); let n = 0;
  d.outras.forEach(g => { if (feito) { if (naoOlhada(c, g)) indsPraga(g).forEach(i => { c.v[i.id] = 0; }); } else if (!pragaContada(c, g) && !naoOlhada(c, g)) { indsPraga(g).forEach(i => { c.v[i.id] = null; }); n++; } });
  pfBody(); if (!feito) toast(n === 1 ? '1 praga ficou fora da média deste ponto' : n + ' pragas ficaram fora da média deste ponto');
}
/* Pragas › (cultura) › "Pragas do dia": quais abrem primeiro no Ponto */
let DDIA = null;
function doDiaLinha() {
  if (PRG.cult === 'Todas') return ''; const l = pragasDe({ cultura: PRG.cult }).filter(g => (g.indicadores || []).length), n = l.length, d = doDiaDe(PRG.cult), m = d ? l.filter(g => d.indexOf(g.id) >= 0).length : 0; /* revisor R3: só as que ainda existem */
  return '<button class="row" data-act="doDiaAbre" style="min-height:64px">' + ico('lista') + '<div class="g"><b>Pragas do dia · ' + esc(PRG.cult) + '</b><small>' + (m ? m + ' de ' + n + ' abrem primeiro no Ponto; as outras ficam em "Mais pragas"' : 'Nenhuma marcada: todas abrem no Ponto') + '</small></div>' + ico('dir', 'sp') + '</button>';
}
function doDiaAbre() {
  const l = pragasDe({ cultura: PRG.cult }).filter(g => (g.indicadores || []).length).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')); DDIA = new Set((doDiaDe(PRG.cult) || []).filter(id => l.some(g => g.id === id)));
  sheet('sh', '<div class="top"><button class="ib" data-act="fecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Pragas do dia<small>' + esc(PRG.cult) + ': as marcadas abrem primeiro no Ponto</small></h1></div><div class="lista">' +
    l.map(g => '<div class="row" style="min-height:56px"><div class="g"><b>' + esc(g.nome) + '</b></div><button class="sw2 ' + (DDIA.has(g.id) ? 'on' : '') + '" data-act="doDiaMarca" data-v="' + esc(g.id) + '" role="switch" aria-checked="' + DDIA.has(g.id) + '" aria-label="' + esc(g.nome) + '"></button></div>').join('') +
    '</div><div class="rodape"><button class="btn" data-act="fecha">Cancelar</button><button class="btn pr" data-act="doDiaOk">' + ico('check') + 'Salvar</button></div>');
}
function doDiaMarca(t) { const id = t.dataset.v; if (DDIA.has(id)) DDIA.delete(id); else DDIA.add(id); t.classList.toggle('on', DDIA.has(id)); t.setAttribute('aria-checked', DDIA.has(id)); }
function doDiaOk() {
  const k = Catalogo.canon(PRG.cult), novo = Object.assign({}, (D.cfg || {}).doDia || {}); if (DDIA.size) novo[k] = [...DDIA]; else delete novo[k];
  const gr = Object.assign({}, D.cfg); delete gr.usuario; delete gr.srv; gr.doDia = novo; D.cfg.doDia = novo; nvCfg(gr, { doDia: novo }, 'Pragas do dia'); /* revisor R4: como em Pontos da visita (set com a cópia) */ voltar(); prgRefaz(true); toast(DDIA.size ? (DDIA.size === 1 ? '1 praga do dia' : DDIA.size + ' pragas do dia') + ' na ' + PRG.cult : 'Todas as pragas abrem no Ponto da ' + PRG.cult);
}
/* resumo da amostragem no Finalizar (só avisa) */
function amostraFinal() {
  const am = amVisita(), n = M.pontos.length, min = pontosMin(M.a, am), perto = pontosPerto(M.pontos, am.metrosEntre), out = [];
  if (n && n < min) out.push('<div class="aviso C">' + (min - n === 1 ? 'Falta 1 ponto' : 'Faltam ' + (min - n) + ' pontos') + ' para o mínimo deste talhão (' + min + ' para ' + virg(M.a.haDig || M.a.ha) + '\u00a0ha, 1 ponto a cada ' + haTxt(am.haPorPonto) + '\u00a0ha). Dá para salvar assim se você percorreu a área inteira: o caminho fica no mapa.</div>');
  if (perto) out.push('<div class="aviso C">' + (perto === 1 ? '1 ponto ficou' : perto + ' pontos ficaram') + ' a menos de ' + am.metrosEntre + ' m do anterior.</div>');
  return out.join('');
}

/* ---- Mais › Amostragem: os dois parâmetros, editáveis ---- */
T.amos = () => '<div class="tela" data-s="amos">' + topo('Pontos da visita', 'Quantos pontos por área e a distância entre eles') + '<div class="form" id="amf">' + amosHTML() + '</div></div>';
function amosHTML() {
  const am = amostragem(), n3 = Math.max(1, Math.ceil(3 / am.haPorPonto - 1e-9)), ex = 'um talhão de 3\u00a0ha pede ' + n3 + (n3 === 1 ? ' ponto' : ' pontos'); /* revisor: exemplo em português simples */
  const passo = (id, txt, sub) => '<div class="am-l"><div class="g"><b>' + txt + '</b><small>' + sub + '</small></div><div class="step am-s"><button data-act="amPasso" data-k="' + id + '" data-d="-1" aria-label="Menos">−</button><b id="am-' + id + '">' + (id === 'ha' ? haTxt(am.haPorPonto) + ' ha' : am.metrosEntre ? am.metrosEntre + ' m' : 'Sem aviso') + '</b><button data-act="amPasso" data-k="' + id + '" data-d="1" aria-label="Mais">+</button></div></div>';
  return passo('ha', 'Um ponto a cada', 'Mínimo de pontos de cada talhão: ' + ex) +
    passo('m', 'Distância entre pontos', 'Abaixo disso o app avisa, mas deixa marcar') +
    amHistHTML() + '<div class="aviso">Os dois só avisam: a visita pode terminar antes do mínimo, porque o caminho percorrido fica no mapa. Cada visita guarda os números que valiam no dia dela.</div>';
}
function amHistHTML() {
  const h = (Array.isArray((D.cfg || {}).amostragemHist) ? D.cfg.amostragemHist : []).slice(-5).reverse(); if (!h.length) return '';
  const tx = x => x.campo === 'haPorPonto' ? haTxt(x.antes) + ' ha → ' + haTxt(x.depois) + ' ha por ponto' : (x.antes || 'sem aviso') + (x.antes ? ' m' : '') + ' → ' + (x.depois ? x.depois + ' m' : 'sem aviso') + ' entre pontos';
  return '<div class="am-h"><b>Mudanças</b>' + h.map(x => '<div class="am-hl"><span>' + esc(tx(x)) + '</span><small>' + esc((x.quem || '') + ' · ' + new Date(x.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + '</small></div>').join('') + '</div>';
}
function amosPasso(k, d) {
  const am = amostragem(), L = k === 'ha' ? PASSOS_HA : PASSOS_M, atual = k === 'ha' ? am.haPorPonto : am.metrosEntre;
  /* revisor 7: valor fora da lista vai para o vizinho de verdade (o próximo maior ou o próximo menor) */
  const i = L.indexOf(atual), n = i >= 0 ? L[Math.max(0, Math.min(L.length - 1, i + d))] : d > 0 ? (L.find(x => x > atual) || L[L.length - 1]) : (L.slice().reverse().find(x => x < atual) || L[0]); if (n === atual) return;
  const g = Object.assign({}, D.cfg); delete g.usuario; delete g.srv;
  if (k === 'ha') { g.haPorPonto = n; D.cfg.haPorPonto = n; } else { g.metrosEntre = n; D.cfg.metrosEntre = n; }
  /* regra 16: toda mudança fica registrada (antes, depois, quem e quando); a lista só cresce */
  const h = (Array.isArray(D.cfg.amostragemHist) ? D.cfg.amostragemHist : []).concat([{ em: new Date().toISOString(), quem: usuario(), campo: k === 'ha' ? 'haPorPonto' : 'metrosEntre', antes: atual, depois: n }]);
  g.amostragemHist = h; D.cfg.amostragemHist = h;
  nvCfg(g, k === 'ha' ? { haPorPonto: n, amostragemHist: h } : { metrosEntre: n, amostragemHist: h }, 'Pontos da visita'); const f = $('#amf'); if (f) f.innerHTML = amosHTML();
}

