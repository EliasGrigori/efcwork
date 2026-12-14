/* ===== pivcwed.js ===== */
/* Monitoramento · pivcwed.js — v0.7.9 · editar o pivô inteiro dentro do Cwork. Prefixo: pe.
   Pedido do dono (03/12 17:17, print do PIVO 05 desenhado menor que o real): dentro do Cwork um pivô salvo não se editava (o botão
   "Editar o … inteiro" estava escondido, porque o editor de fora do Cwork também muda código, cultura, hectares e divisões, que são do Cwork).
   Questionários de 03/12 17:4x e 18:0x (todas as recomendadas):
   - muda só o RAIO e o CENTRO; as partes e as divisas continuam nos mesmos ângulos;
   - as fatias do pivô (talhões ativos com pivoGeo deste pivô) ganham o desenho novo sozinhas; o de antes vai para "Desenhos anteriores";
   - talhão desenhado pelos cantos com um lado colado na borda do pivô: só esse lado acompanha (refazSegue, como fora do Cwork);
     o resto do desenho à mão não muda; as ruas sem cultivo não andam (só o aviso, como fora do Cwork);
   - as partes em pousio (sem talhão) acompanham sozinhas: nascem do próprio pivô (areasSemTalhao);
   - só o Líder ★ e o Administrador, sem regra nova (o pivô já é só do Líder, [R10]; o desenho, só de quem desenha, v0.7.7);
   - o botão fica no detalhe de cada fatia; o raio muda no campo ou na alça da borda.
   Ordem ao salvar (como o pivô novo, pcSalva): primeiro o pivô; se a nuvem recusar, nada é gravado nos talhões e a tela continua. */
const peLiga = () => !!Mon.ponte && !!PF.id;
let peAlca = null, peRumoAlca = 0; /* v0.7.11: a alça do raio acompanha o giro */
const pePode = () => !!Mon.ponte && !!Mon.lider && !!Mon.desenho && desPode(); /* revisor D: sem o desenho na nuvem (Cwork antigo), as fatias ficariam só neste aparelho */
const peR6 = p => [+p[0].toFixed(6), +p[1].toFixed(6)];
/* o que o desenho mostra é o que será salvo (revisor F): as fatias com os próprios ângulos e as partes em pousio como no mapa
   (pcLigada: parte com talhão desativado ou desenhado à mão não é fatia nem pousio, e não aparece) */
function pePartes(cen) {
  const p = pivo(PF.id), seg = (b, t, k) => { const g = gpGira(b[0], b[1], PF.giro || 0); let r0 = +g[0], r1 = +g[1]; while (r1 <= r0) r1 += 360; return { r0, r1, t, k, poly: Geo.setor(cen, PF.raio || 1, r0, r1, PASSO_ARCO) }; };
  return pivSetores(PF.id).map(t => seg(peAj('t:' + t.id, gpBase(t)), t, null)).concat(p ? pcPartesPivo(p).filter(x => !pcLigada(p, x)).map(x => seg(peAj('k:' + x.k, [+x.rumo0, +x.rumo1]), null, x.k)) : []);
}
/* v0.7.21 · ITEM 716 (pedido do dono, 04/12 22:40): no Editar, as divisas também se arrastam. PF.div guarda, por parte ('t:' talhão,
   'k:' parte em pousio), o começo (r0) e/ou o fim (r1) novos, SEM o giro (o giro continua somado por cima). A divisa entre duas partes
   muda as duas juntas; cada parte fica com pelo menos 5°. Ao salvar, as fatias e as partes do pivô (partes, semTalhao) recebem os ângulos novos. */
const peTemDiv = () => !!PF.div && Object.keys(PF.div).length > 0;
function peAj(key, b) {
  const a = PF.div && PF.div[key]; let r0 = +b[0], r1 = +b[1]; if (!a) return [r0, r1];
  if (a.r0 != null) r0 = a.r0; if (a.r1 != null) r1 = a.r1; r0 = gpR1(gpN(r0)); r1 = gpR1(r1); while (r1 <= r0) r1 = gpR1(r1 + 360); while (r1 > r0 + 360) r1 = gpR1(r1 - 360); return [r0, r1];
}
const peAng = t => { const b = peAj('t:' + t.id, gpBase(t)); return gpGira(b[0], b[1], PF.giro || 0); };
const peChave = s => s.t ? 't:' + s.t.id : 'k:' + s.k;
/* as divisas: o fim de uma parte encostado no começo da seguinte (em volta do círculo) */
function peDivisas(cen) {
  const pp = pePartes(cen).map(s => Object.assign(s, { n0: gpN(s.r0) })).sort((a, b) => a.n0 - b.n0), n = pp.length, r = [];
  if (n < 2) return r;
  pp.forEach((A, i) => { const B = pp[(i + 1) % n]; if (gpIgual(A.r1, B.r0)) r.push({ A, B, g: gpN(B.r0) }); });
  return r;
}
/* o ângulo arrastado fica entre o começo de A e o fim de B, com 5° para cada lado */
function pePrendeDiv(A, B, g) {
  const arco = (a, b) => ((b - a) % 360 + 360) % 360, a0 = A.r0, vao = arco(a0, B.r1) || 360, pos = arco(a0, g);
  let q = pos; if (pos < 5 || pos > vao - 5) q = pos > vao - 5 && pos - (vao - 5) < 360 - pos + 5 ? vao - 5 : 5;
  return gpR1(gpN(a0 + q));
}
/* revisor 1: antes de gravar, nenhuma parte pode passar por cima de outra, cada uma com pelo menos 5°, e a soma no máximo uma volta */
function peDivOk() {
  const pp = pePartes(PF.cen).map(s => ({ a: gpN(s.r0), w: s.r1 - s.r0 })).sort((x, y) => x.a - y.a); if (!pp.length) return true;
  if (pp.some(s => !(s.w >= 4.99 && s.w <= 360.01)) || pp.reduce((t, s) => t + s.w, 0) > 360.01) return false;
  return pp.every((s, i) => { if (pp.length < 2) return true; const nx = pp[(i + 1) % pp.length], d = ((nx.a - s.a) % 360 + 360) % 360 || 360; return d >= s.w - 0.01; });
}
/* grava a divisa (sem o giro) e tira o que voltou ao lugar de antes */
function peMudaDiv(A, B, g) {
  let base = gpR1(gpN(g - (PF.giro || 0))); const ka = peChave(A), kb = peChave(B); PF.div = PF.div || {};
  /* v0.7.22 (pedido do dono, 05/12 06:18): sem ímã. A divisa fica exatamente onde soltar; só voltando ao ângulo igual ao de antes o Salvar se apaga (abaixo). */
  (PF.div[ka] = PF.div[ka] || {}).r1 = base; (PF.div[kb] = PF.div[kb] || {}).r0 = base;
  const p = pivo(PF.id), orig = k => { if (k[0] === 't') { const t = D.talhoes.find(x => x.id === k.slice(2)); return t ? gpBase(t) : null; } const x = p && pcPartesPivo(p).find(y => 'k:' + y.k === k); return x ? [+x.rumo0, +x.rumo1] : null; };
  [ka, kb].forEach(k => { const o = orig(k), a = PF.div[k]; if (!o) return; if (a.r0 != null && gpIgual(a.r0, o[0])) delete a.r0; if (a.r1 != null && gpIgual(a.r1, o[1])) delete a.r1; if (a.r0 == null && a.r1 == null) delete PF.div[k]; });
}
/* v0.7.23 · trocar o talhão de uma parte no Editar (pedido do dono, 05/12 07:00, com print do Novo pivô; questionário 07:2x, opção A).
   Depois de salvo, às vezes um talhão fica no lugar do outro; girar não resolve. Cada parte ganha a mesma lista do Novo pivô; escolher um
   talhão (ou uma parte em pousio) que está em outra parte TROCA OS DOIS de lugar. A troca é feita com os ângulos: cada um fica com os
   ângulos de antes do outro (em PF.div, como as divisas arrastadas), então o desenho das divisas não muda e nada grava antes do Salvar. */
function peBase(key) { const p = pivo(PF.id); if (key[0] === 't') { const t = D.talhoes.find(x => x.id === key.slice(2)); return t ? gpBase(t) : null; } const x = p && pcPartesPivo(p).find(y => 'k:' + y.k === key); return x ? [+x.rumo0, +x.rumo1] : null; }
const peNomeParte = s => (s.t ? s.t.codigo : 'Em pousio · parte ' + (s.k + 1));
const peSlots = () => pePartes(PF.cen).map(s => Object.assign(s, { n0: gpN(s.r0) })).sort((a, b) => a.n0 - b.n0);
function peTrocaHTML() {
  if (!PF.cen || PF.etapa !== 2) return ''; const ss = peSlots(); if (ss.length < 2) return '';
  const it = ss.map(s => [peChave(s), peNomeParte(s)]), inf = s => s.t ? esc(capital(String(s.t.cultura || '').toLowerCase()) || 'Sem cultura') + ' · ' + (+s.t.hectares > 0 ? virg(+s.t.hectares) + ' ha' : 'sem hectares') : 'Sem talhão no Cwork';
  return '<div class="pf-pts" role="group" aria-label="Talhão de cada parte"><div class="pf-pt pf-pc pf-cab"><span>Talhão de cada parte</span><span>Cultura e hectares (do Cwork)</span></div>' +
    ss.map((s, i) => '<div class="pf-pt pf-pc">' + ddHTML('petr' + i, '', it, peChave(s), { aria: 'Talhão da parte onde está ' + peNomeParte(s) }) + '<small class="pf-inf">' + inf(s) + '</small></div>').join('') + '</div>' +
    '<p class="dica">Talhão no lugar do outro: na linha dele, escolha o talhão certo; os dois trocam de lugar no mapa. Só grava no Salvar pivô.</p>';
}
function peTroca(i, v) {
  if (PF.salvando) return; const ss = peSlots(), X = ss[i]; if (!X) return; const kx = peChave(X); if (!v || v === kx) return;
  const Y = ss.find(s => peChave(s) === v); if (!Y) return;
  const bx = peAj(kx, peBase(kx)), by = peAj(v, peBase(v)); PF.div = PF.div || {};
  PF.div[kx] = { r0: by[0], r1: by[1] }; PF.div[v] = { r0: bx[0], r1: bx[1] };
  [kx, v].forEach(k => { const o = peBase(k), a = PF.div[k]; if (o && gpIgual(a.r0, o[0]) && gpIgual(a.r1, o[1])) delete PF.div[k]; }); /* trocar de volta apaga o Salvar */
  PF.trocou = peTemDiv(); afZera(); peMexeu(); pePrev(); const tr = $('#pe-tr'); if (tr) tr.innerHTML = peTrocaHTML(); const s = $('#pe-sub'); if (s) s.textContent = peSub();
  toast(peNomeParte(X) + ' e ' + peNomeParte(Y) + ' trocaram de lugar');
}
/* para gravar no pivô: cada item de partes/semTalhao recebe os ângulos novos da parte dele (a fatia ligada ou a própria parte em pousio) */
function peParteNova(p, x) {
  let key = 'k:' + x.k;
  if (pcLigada(p, x)) { const t = (x.tal && D.talhoes.find(y => y.id === x.tal)) || D.talhoes.find(y => (y.monParte && y.monParte.pivoId === p.id && +y.monParte.k === +x.k) || (y.pivoGeo && y.pivoGeo.pivoId === p.id && pcMesmoCorte(gpBase(y)[0], x.rumo0))); key = t ? 't:' + t.id : ''; }
  const b = key ? peAj(key, [+x.rumo0, +x.rumo1]) : [+x.rumo0, +x.rumo1], g = gpGira(b[0], b[1], PF.giro || 0);
  return Object.assign({}, x, { rumo0: g[0], rumo1: g[1] });
}
/* revisor C: fatias que não estão no círculo do pivô (um salvamento que parou no meio): o Salvar fica aceso para terminar */
/* com folga de 1 m: o ponto do centro tem de estar no centro e o mais longe, na borda (fatias antigas foram gravadas por caminhos
   um pouco diferentes; comparar o texto do desenho daria falso "fora do lugar") */
const peNoLugar = (t, cen, R) => { const q = (Geo.decodifica(t.geo || '')[0] || []).map(x => Geo.dist(cen, x)); return q.length > 2 && Math.min.apply(null, q) < 1 && Math.abs(Math.max.apply(null, q) - R) < 1; };
const peAtrasadas = () => { const p = pivo(PF.id); return p && p.centro ? pivSetores(PF.id).filter(t => !peNoLugar(t, p.centro, +(p.raioM || p.raio))) : []; };
const peRaioOk = () => PF.raio >= 20 && PF.raio <= 1000;
const peSub = () => 'Raio de ' + (peRaioOk() ? virg(PF.raio, PF.raio % 1 ? 1 : 0) + ' m · ' + virg(Geo.areaPivoHa(PF.raio)) + ' ha no círculo' : '?') + (PF.raio !== PF.raio0 ? ' (antes ' + virg(PF.raio0, PF.raio0 % 1 ? 1 : 0) + ' m)' : '') + (PF.giro ? ' · ' + gpTexto(PF.giro) : '') + (peTemDiv() ? (PF.trocou ? ' · talhões trocados' : ' · divisas mudadas') : '');
/* v0.7.12: o centro sem cultivo maior que a metade do raio (ao diminuir o raio) passava sem aviso */
const peCentro = () => { const p = pivo(PF.id), c = p ? +p.centroM || 0 : 0; return c > 0 && PF.raio > 0 && c > PF.raio / 2 + 0.05 ? c : 0; };
const peCentroTxt = c => 'O centro sem cultivo (' + virg(c, c % 1 ? 1 : 0) + ' m) passa da metade deste raio (' + virg(PF.raio / 2, PF.raio % 2 ? 1 : 0) + ' m): depois de salvar, confira em Ruas e centro do pivô sem cultivo.';
const peCentroRef = () => { const e = $('#pf-centro'); if (!e) return; const c = peCentro(); e.hidden = !c; e.textContent = c ? peCentroTxt(c) : ''; };
const peMexeu = () => { peCentroRef(); PF.mexeu = Geo.dist(PF.etapa === 1 && PF.cenAntes ? PF.cenAntes : PF.etapa === 1 ? PF.cenVivo || PF.centro0 : PF.cen, PF.centro0) > 0.5 || PF.raio !== PF.raio0 || !!PF.giro || peTemDiv() || !!PF.atras; };
/* v0.7.24 · achado 6: a gravação parada era só de divisa (sem giro) */
const peSoDiv = () => { const p = pivo(PF.id), g = p && p.giroUlt; return !!g && !(+g.graus); };
const peRuas = () => { const p = pivo(PF.id); return !!((p && Array.isArray(p.ruas) && p.ruas.length) || pivSetores(PF.id).some(t => Array.isArray(t.geoRuas) && t.geoRuas.length)); };
/* o corpo da etapa 2: o pivô fixo, o raio, o que acompanha e o motivo */
function peCorpoHTML() {
  const ss = pivSetores(PF.id), cola = segueDoPivo(PF.id).map(x => x.t.codigo).filter(Boolean), at = peAtrasadas(), gp = gpPendentes(); PF.atras = at.length > 0 || gp.length > 0;
  return '<div class="pf-fixo"><div class="g"><b>' + esc(PF.nome) + ' fixo</b><small id="pe-sub">' + esc(peSub()) + '</small></div><button class="btn" data-act="pfSolta">' + ico('mover') + 'Mudar o lugar</button></div>' +
    '<div class="lin gp-lin">' + afRaioHTML() + gpCampoHTML() + '</div><div class="lin gp-lin" id="af-div" hidden></div>' + /* v0.7.23: raio com − e +; a linha da divisa escolhida */
    '<div class="aviso C" id="pf-centro"' + (peCentro() ? '>' + esc(peCentroTxt(peCentro())) : ' hidden>') + '</div>' + /* logo embaixo do raio: é ali que se digita */
    '<div id="pe-tr">' + peTrocaHTML() + '</div>' + /* v0.7.23: trocar o talhão de uma parte */
    '<p class="dica">Raio: arraste a alça grande da borda, use − e + ou digite. ' + (peDivisas(PF.cen).length ? 'Divisas: arraste as bolinhas nas linhas brancas para mudar o tamanho de cada parte; para acertar fino, toque numa bolinha e use − e + ou a faixa. ' : '') + 'Giro: toque na faixa do canto de baixo do mapa e puxe (devagar para acertar fino) ou digite; as partes giram juntas. A faixa ajusta o que estiver escolhido (a divisa, a alça do raio ou, tocando no mapa, o giro). ' + (ss.length ? esc(ss.map(t => t.codigo).join(', ')) + (ss.length > 1 ? ' acompanham' : ' acompanha') + ' o pivô; o desenho de antes fica em Desenhos anteriores.' : '') + '</p>' +
    (cola.length ? '<p class="dica">' + esc(cola.join(', ')) + (cola.length > 1 ? ' têm' : ' tem') + ' um lado colado na borda do pivô: só esse lado acompanha.</p>' : '') +
    (at.length ? '<div class="aviso C">' + esc(at.map(t => t.codigo).join(', ')) + (at.length > 1 ? ' ainda não estão' : ' ainda não está') + ' no círculo do pivô (um salvamento parou no meio). Toque em Salvar pivô para terminar.</div>' : '') +
    (gp.length ? '<div class="aviso C">' + esc(gp.map(t => t.codigo).join(', ')) + (peSoDiv() ? (gp.length > 1 ? ' ainda não foram para o lugar novo' : ' ainda não foi para o lugar novo') : (gp.length > 1 ? ' ainda não giraram' : ' ainda não girou')) + ' (um salvamento parou no meio). Toque em Salvar pivô para terminar.</div>' : '') + /* v0.7.24 · achado 6: só divisa não é giro */
    (peRuas() ? '<p class="dica" id="gp-ruas"' + (PF.giro || peTemDiv() ? '' : ' hidden') + '>As ruas sem cultivo riscadas não acompanham o giro nem as divisas: confira depois de salvar.</p>' : '') + /* v0.7.24 · achado 6 */
    '<div id="pf-av"></div>' + motivoHTML('pf-mot', PF.motivo || '');
}
/* o desenho: o círculo de antes tracejado, as partes no lugar novo, o centro e a alça do raio */
function pePrev() {
  const m = S.mapa; if (!m) return; const um = PF.etapa === 1, cen = pfPivoCen(); if (um) PF.cenVivo = cen; m.limpar();
  PF.mexeu = Geo.dist(PF.etapa === 1 && PF.cenAntes ? PF.cenAntes : cen, PF.centro0) > 0.5 || PF.raio !== PF.raio0 || !!PF.giro || peTemDiv() || !!PF.atras; /* voltar ao lugar de antes apaga o Salvar de novo */
  peAlca = null; gpFaixa(); peCentroRef();
  L.polygon(Geo.setor(PF.centro0, PF.raio0, 0, 360, PASSO_ARCO), { color: '#fff', weight: 1.5, dashArray: '5 5', fill: false, interactive: false, smoothFactor: 0.2 }).addTo(m.grupo);
  peDesenhaPartes(cen);
  if (!um) {
    L.circleMarker(cen, { radius: 5, color: '#fff', weight: 2, fillColor: '#2b2a25', fillOpacity: 1, interactive: false }).addTo(m.grupo);
    const rumo = peRumoDaAlca(cen); peRumoAlca = rumo; /* a alça no meio da maior parte, longe das divisas */
    const mk = L.marker(Geo.destino(cen, rumo, PF.raio || 20), { icon: alca(0, 'raio'), draggable: true, keyboard: false, autoPan: false, title: 'Raio' }).addTo(m.grupo);
    mk.options._af = 'raio'; mk.on('dragstart click', () => afEscolhe(null, true)); /* v0.7.23: a faixa e os botões passam a ajustar o raio */
    peAlca = mk; mk.on('drag', () => { const q = mk.getLatLng(); peRaioPara(Math.min(1000, Math.max(20, Math.round(Geo.dist(cen, [q.lat, q.lng]) * 10) / 10))); afSaida('raio'); });
    mk.on('dragend', () => pePrev());
    peAlcasDiv(cen); /* v0.7.21 · ITEM 716 */
  }
  peKv();
}
/* v0.7.21 · ITEM 716: uma alça em cada divisa (refeitas quando o giro ou o raio mudam) */
function peAlcasDiv(cen) {
  const m = S.mapa; if (!m) return; m.grupo.eachLayer(l => { if (l.options && l.options.title === 'Divisa') m.grupo.removeLayer(l); });
  peDivisas(cen).forEach(d => {
    const dv = L.marker(Geo.destino(cen, d.g, PF.raio || 20), { icon: alca(0, 'dv'), draggable: true, keyboard: false, autoPan: false, title: 'Divisa' }).addTo(m.grupo);
    dv.options._af = peChave(d.A); dv.on('dragstart', () => afEscolhe(peChave(d.A))); dv.on('click', ev => afEscolhe(afPerto(ev, peChave(d.A)))); afTeclas(dv, peChave(d.A)); /* v0.7.23: escolhe a divisa para o ajuste fino; v0.7.24 · achado 8: a mais perto do dedo e pelo teclado */
    dv.on('drag', () => { if (PF.salvando) return; const q = dv.getLatLng(), g = pePrendeDiv(d.A, d.B, Geo.rumo(cen, [q.lat, q.lng])); peMudaDiv(d.A, d.B, g); peMexeu(); dv.setLatLng(Geo.destino(cen, g, PF.raio || 20)); peDesenhaPartes(cen); peMoveAlca(); peKv(); afDivRender(true); });
    dv.on('dragend', () => pePrev());
  });
  afMarca();
}
/* v0.7.23: muda o raio (da alça, dos botões ou da faixa) e redesenha */
function peRaioPara(r) { const cen = PF.cen; if (!cen) return; PF.raio = r; peMexeu(); if (peAlca) peAlca.setLatLng(Geo.destino(cen, peRumoAlca, PF.raio)); const i = $('#pf-r'); if (i && document.activeElement !== i) i.value = virg(PF.raio, PF.raio % 1 ? 1 : 0); peDesenhaPartes(cen); peAlcasDiv(cen); peKv(); const s = $('#pe-sub'); if (s) s.textContent = peSub(); }
const peRumoDaAlca = cen => { const pp = pePartes(cen), m = pp.reduce((a, s) => (s.r1 - s.r0 > a.r1 - a.r0 + 0.5 /* v0.7.11: empate fica na mesma parte; sem isso a alça pulava ao girar */ ? s : a), pp[0] || { r0: 0, r1: 90 }); return (m.r0 + m.r1) / 2; };
function peMoveAlca() { if (!peAlca || !PF.cen) return; peRumoAlca = peRumoDaAlca(PF.cen); peAlca.setLatLng(Geo.destino(PF.cen, peRumoAlca, PF.raio || 20)); }
/* durante o arraste só as partes e os nomes são redesenhados (a alça continua viva) */
function peDesenhaPartes(cen) {
  const m = S.mapa; m.grupo.eachLayer(l => { if (l.options && l.options._pe) m.grupo.removeLayer(l); }); const um = PF.etapa === 1;
  const antes = PF.giro || peTemDiv() ? peAntes() : []; /* v0.7.11: as divisas de antes do giro, tracejadas (v0.7.21: e de antes de arrastar) */
  pePartes(cen).forEach(s => {
    L.polygon(s.poly, { color: '#fff', weight: 2, fillColor: s.t ? '#d9b46a' : '#8d8a80', fillOpacity: um ? .3 : .45, interactive: false, smoothFactor: 0.2, _pe: 1 }).addTo(m.grupo);
    if (!um) { const mid = Geo.destino(cen, (s.r0 + s.r1) / 2, (PF.raio || 20) * (s.r1 - s.r0 < 50 ? .78 : .55)); L.marker(mid, { interactive: false, keyboard: false, /* v0.7.39 · ITEM 972: etiqueta não é botão */ _pe: 1, icon: L.divIcon({ className: 'mon-rot', html: '<b>' + esc(s.t ? s.t.codigo : 'Em pousio') + '</b>', iconSize: [90, 20], iconAnchor: [45, 10] }) }).addTo(m.grupo); }
  });
  antes.forEach(r => L.polyline([cen, Geo.destino(cen, r, PF.raio || 1)], { color: '#fff', weight: 1.5, dashArray: '5 5', interactive: false, _pe: 1 }).addTo(m.grupo));
}
/* v0.7.21: as divisas como estavam ao abrir (sem giro e sem arrastar) */
const peAntes = () => { const p = pivo(PF.id); return pivSetores(PF.id).map(t => gpN(gpBase(t)[0])).concat(p ? pcPartesPivo(p).filter(x => !pcLigada(p, x)).map(x => gpN(+x.rumo0)) : []); };
/* os números e o botão Salvar */
function peKv() {
  const um = PF.etapa === 1, sub = $('#pe-sub'); if (sub) sub.textContent = peSub();
  if (um && $('#pf-kv')) $('#pf-kv').innerHTML = '<span>Área do círculo no mapa</span><b>' + virg(Geo.areaPivoHa(PF.raio)) + ' ha</b>';
  const av = $('#pf-av'); if (av && !PF.salvando) av.innerHTML = !peRaioOk() ? '<div class="aviso D">Raio entre 20 e 1.000 metros.</div>' : PF.giroRuim ? '<div class="aviso D">Giro: um número entre -180 e 180.</div>' : '';
  const ru = $('#gp-ruas'); if (ru) ru.hidden = !PF.giro && !peTemDiv(); /* v0.7.24 · achado 6 */
  const fx = $('#pf-fx'); if (fx) { fx.classList.toggle('des', !peRaioOk()); fx.setAttribute('aria-disabled', peRaioOk() ? 'false' : 'true'); }
  const b = $('#pf-sv'); if (b && !PF.salvando) { const des = !PF.mexeu || !peRaioOk() || !!PF.giroRuim; b.classList.toggle('des', des); b.setAttribute('aria-disabled', des ? 'true' : 'false'); }
}
/* salvar: o pivô primeiro; depois as fatias (uma por vez, cada uma com o desenho de antes no histórico) e o lado colado dos vizinhos */
async function peSalva() {
  if (PF.salvando || !PF.mexeu || !peRaioOk() || PF.giroRuim) return;
  if (!pePode()) { toast(NV_SO_LIDER_TXT); return; }
  const giro = PF.giro || 0, refAgora = desRef('piv', PF.id);
  if (PF.giroRef !== undefined && refAgora !== PF.giroRef && (giro || peTemDiv())) { /* revisor 1 (v0.7.21): as divisas também */ PF.giroRef = refAgora; peDesenhaPartes(PF.cen); const av = $('#pf-av'); if (av) { av.innerHTML = '<div class="aviso C">Este pivô foi salvo em outro aparelho enquanto você editava. Confira o desenho no mapa e toque em Salvar de novo.</div>'; entra(av.firstChild); } return; }
  const tela = S.stack[S.stack.length - 1], guarda0 = tela && tela.guard; if (tela) tela.guard = () => true; /* revisor B: durante o "Salvando", Esc e voltar esperam */
  PF.salvando = true; const b = $('#pf-sv'); if (b) { b.classList.add('des'); b.lastChild.textContent = 'Salvando'; }
  const volta = txt => { if (tela) tela.guard = guarda0; PF.salvando = false; if (b) { b.classList.remove('des'); b.lastChild.textContent = 'Salvar pivô'; } const av = $('#pf-av'); if (av) { av.innerHTML = '<div class="aviso D">' + esc(txt) + '</div>'; entra(av.firstChild); } };
  const cen = peR6(PF.cen), R = Math.round(PF.raio * 10) / 10, /* v0.7.23: 0,1 m */ quem = usuario(), agora = new Date().toISOString(), mot = (($('#pf-mot') || {}).value || PF.motivo || '').trim(), nome = PF.nome, id = PF.id;
  const ss = pivSetores(id), p0 = pivo(id) || {}, segue = Geo.dist(cen, PF.centro0) > 0.5 || R !== PF.raio0 || pivSetores(id).some(t => !peNoLugar(t, cen, R)) ? segueDoPivo(id) : []; /* lidos antes de o pivô mudar; só o giro não mexe na borda */
  /* v0.7.11: os ângulos de cada fatia são calculados antes de o pivô mudar (giroUlt muda o que é pendência) */
  /* revisor 2: antes de somar o giro, o pivô é lido de novo; mudou em outro aparelho e ainda não chegou aqui = não grava */
  let fresco = null;
  if (giro || peTemDiv() || gpPendentes().length) {
    try { fresco = await Promise.race([DB.col('pivos').get(id), new Promise(ok => setTimeout(() => ok(null), 2500))]); } catch (e) { /* sem sinal: segue com o que está no aparelho */ }
    if (fresco && gpMarca(fresco) !== gpMarca(pivo(id) || {})) { volta('Este pivô mudou em outro aparelho e a mudança ainda está chegando. Nada foi salvo: feche, espere um pouco e abra de novo.'); return; }
  }
  if (peTemDiv() && !peDivOk()) { volta('As partes ficariam umas por cima das outras: nada foi salvo. Feche e abra o pivô de novo.'); return; } /* revisor 1 (v0.7.21) */
  const desat = giro || gpPendentes().length ? gpDesativados() : []; /* revisor 3 */
  const alvos = ss.concat(desat).map(t => { const g = peAng(t); /* v0.7.21: com as divisas arrastadas */ return { t, r0: g[0], r1: g[1], ge: t.geoEm || '', outros: gpOutros(t) /* agora: depois de fechar a tela o PF é de outro pivô */, mudou: !(gpIgual(g[0], t.pivoGeo.rumo0) && gpIgual(g[1], t.pivoGeo.rumo1)) }; });
  const dados = { centro: cen, raioM: R, editadoEm: agora, editadoPor: quem };
  const div = peTemDiv(), girou = !!giro || alvos.some(a => a.mudou);
  if (girou) {
    dados.giroUlt = { em: agora, quem, graus: giro, itens: alvos.map(a => ({ tal: a.t.id, de0: +a.t.pivoGeo.rumo0, de1: +a.t.pivoGeo.rumo1, para0: a.r0, para1: a.r1, ge: a.ge })) };
  }
  if (giro || div) {
    /* as partes do pivô na nuvem giram junto (a leitura nova de cima, ou o que está no aparelho); v0.7.21: e recebem as divisas novas
       (também quando só partes em pousio mudaram, sem nenhuma fatia) */
    const f = Object.assign({ id }, fresco || p0);
    ['partes', 'semTalhao'].forEach(k => { if (Array.isArray(f[k])) dados[k] = f[k].filter(x => x && x.rumo0 != null && x.rumo1 != null).map(x => peParteNova(f, x)); });
    /* v0.7.24 · achado 7: as partes do pivô (inclusive a divisa entre duas partes em pousio, que não tem talhão nem geoHist) guardam o desenho de antes */
    const ant = {}; ['partes', 'semTalhao'].forEach(k => { if (Array.isArray(f[k])) ant[k] = f[k].map(x => x && { k: x.k, rumo0: x.rumo0, rumo1: x.rumo1, tal: x.tal || '' }); });
    if (Object.keys(ant).length) dados.partesHist = (Array.isArray(f.partesHist) ? f.partesHist : []).concat([Object.assign({ em: agora, quem, motivo: mot || '', giro: +giro || 0 }, ant)]).slice(-20);
  }
  const pv = Promise.resolve(DB.col('pivos').update(id, dados, 'Pivô ' + nome));
  const r = await Promise.race([pv.then(() => 'ok', e => e || new Error('recusou')), new Promise(ok => setTimeout(() => ok('espera'), 6000))]);
  if (r === 'espera' && !girou) pv.catch(e => toast('A nuvem recusou o ' + nome + ((e && e.code) === 'permission-denied' ? ' (falta colar as regras no Firebase)' : '') + '. As áreas ficaram com o desenho novo; abra o pivô e salve de novo.'));
  if (r !== 'ok' && r !== 'espera') { const c = (r && r.code) || ''; volta(c === 'permission-denied' ? 'A nuvem recusou o pivô: falta colar as regras do Monitoramento no Firebase. Nada foi salvo.' : c === 'so-lider' ? NV_SO_LIDER_TXT + '. Nada foi salvo.' : 'O pivô não foi salvo: ' + ((r && r.message) || 'tente de novo') + '.'); return; }
  const pulou = []; /* v0.7.24 · achado 9 */
  const areas = async () => {
    let n = 0, falhou = 0;
    for (const { t, r0, r1, mudou, ge, outros } of alvos) {
      const atual = D.talhoes.find(x => x.id === t.id); if ((mudou || r === 'espera') && atual && ((atual.geoEm || '') !== ge || !atual.pivoGeo || atual.pivoGeo.pivoId !== id)) { pulou.push(t.codigo + (atual.pivoGeo && atual.pivoGeo.pivoId !== id ? ' (foi ligado a outro pivô)' : ' (o desenho dele mudou em outro aparelho enquanto o pivô subia)')); continue; } /* revisor 1: mexeram nela enquanto o pivô subia; v0.7.24 · achado 9: avisa qual e por quê */
      const poly = Geo.setor(cen, R, r0, gpFimDe(r0, r1), 6).map(peR6), geo = Geo.codifica(outros.length ? [poly].concat(outros) : poly); if (geo === t.geo && !mudou) continue; /* a que já está no lugar fica */
      try { await DB.col('talhoes').update(t.id, { geo, geoP: 6, geoHa: +(outros.length ? Geo.areaHaAneis([poly].concat(outros)) : Geo.areaHa(poly)).toFixed(2), geoFonte: 'pivo', geoEm: agora, geoPor: quem, pivoGeo: { pivoId: id, rumo0: r0, rumo1: r1 }, geoHist: (Array.isArray(t.geoHist) ? t.geoHist : []).concat([Edita.registro(t, quem, mot)]) }, 'Lugar do ' + t.codigo); n++; } catch (e) { falhou++; }
    }
    return { n: n + refazSegue(segue, id, { centro: cen, raioM: R }, quem, agora, mot), falhou };
  };
  const fecha = () => { PF.salvando = false; PF.mexeu = false; PF.atras = false; PF.giro = 0; PF.div = {}; if (tela && S.stack[S.stack.length - 1] === tela) { tela.guard = null; S.stack.pop(); mostrar(-1); } };
  /* revisor 1: com giro, nenhuma área muda antes de a nuvem confirmar o pivô (se ela recusar, nada fica torto). Sem confirmação agora,
     as áreas giram quando ele subir; se o app fechar antes, o giroUlt marca a pendência e o próximo Salvar termina */
  if (r === 'espera' && girou) {
    fecha(); toast(nome + ': a nuvem ainda não confirmou. As áreas ' + (giro ? 'giram' : 'vão para o lugar novo') + ' quando o pivô subir; se fechar o app antes, abra o pivô e toque em Salvar.'); /* v0.7.24 · achado 6 */
    pv.then(areas).then(x => toast(nome + ' subiu: ' + plural(x.n, 'área redesenhada', 'áreas redesenhadas') + (x.falhou ? '; ' + plural(x.falhou, 'área ficou', 'áreas ficaram') + ' com o desenho de antes' : '') + (pulou.length ? '. Ficou de fora: ' + pulou.join('; ') : '')), /* v0.7.24 · achado 9 */
      e => toast('A nuvem recusou o ' + nome + ((e && e.code) === 'permission-denied' ? ' (falta colar as regras no Firebase)' : '') + '. Nada mudou.'));
    return;
  }
  const { n, falhou } = await areas();
  const pvR = pivo(id), temRua = (pvR && Array.isArray(pvR.ruas) && pvR.ruas.length) || ss.some(t => Array.isArray(t.geoRuas) && t.geoRuas.length);
  fecha();
  toast(nome + ' salvo' + (n ? ': ' + plural(n, 'área redesenhada', 'áreas redesenhadas') : '') + (falhou ? '; ' + plural(falhou, 'área ficou', 'áreas ficaram') + ' com o desenho de antes' : '') + (n && temRua ? '. Confira as ruas sem cultivo: o desenho mudou' : '') + (r === 'espera' ? ' (o pivô sobe para a nuvem quando houver internet)' : '') + (pulou.length ? '. Ficou de fora: ' + pulou.join('; ') : '')); /* v0.7.24 · achado 9 */
}

