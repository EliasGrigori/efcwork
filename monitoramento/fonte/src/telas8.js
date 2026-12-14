/* ===== telas8.js ===== */
/* Monitoramento · telas8.js — v0.6.12 · "Partes sem cultivo" de um talhão (pedido do ITEM 344, parte b; como o "cortar" do editor
   de geometria da Cropwise). Riscar as ruas tocando no mapa; largura padrão de 6 m (dois carros médios numa estrada de mão dupla);
   no setor de pivô, o raio do centro sem cultivo vale para o pivô inteiro. Salvar grava geoRuas no talhão (só update, campo geo*)
   e centroM no pivô. Sai sem salvar: pergunta antes de descartar. */
const SC = { id: null, ruas: [], sel: -1, centroM: 0, mexeu: false, cMexeu: false };
const scTal = () => D.talhoes.find(x => x.id === SC.id);
const scNum = v => { const s = String(v == null ? '' : v).trim().replace(',', '.'); return s === '' ? NaN : +s; };
T.semc = p => {
  const t = D.talhoes.find(x => x.id === p.id); if (!t || !t.geo) return '<div class="tela" data-s="semc">' + topo('Partes sem cultivo', '') + '<div class="form larg"><div class="aviso D">Este talhão não tem o lugar marcado no mapa.</div></div></div>';
  const pv = t.pivoGeo ? pivo(t.pivoGeo.pivoId) : null;
  Object.assign(SC, { id: t.id, ruas: Cultivo.ruasDe(t).map(r => ({ pts: r.pts.slice(), larg: r.larg, pv: false })).concat(pv ? Cultivo.ruasDoPivo(pv).map(r => ({ pts: r.pts.slice(), larg: r.larg, pv: true })) : []), pvRuas0: pv ? JSON.stringify(pv.ruas || []) : '', escopo: 't', sel: -1, /* v0.6.18: estradas do pivô inteiro */ centroM: pv && +pv.centroM > 0 ? +pv.centroM : 0, mexeu: false, cMexeu: false });
  return '<div class="tela" data-s="semc">' + topo('Sem cultivo · ' + (t.codigo || ''), pv ? 'Ruas e centro do ' + pv.nome : 'Ruas (carreadores)') +
    '<div class="mapa" id="mp"><div class="mapael" id="mm"></div><div class="sobre sc-dica" id="sc-dica"></div></div>' +
    '<div class="rodape sc-pe"><div class="sc-num" id="sc-num" aria-live="polite"></div>' +
    (pv ? '<div id="sc-v">' + ddHTML('scv', 'A rua vale para', SC_ESC, 't', { sobe: true }) + '</div>' : '') + /* v0.6.18: numa linha só dela · v0.7.8: janela retrátil, como as outras escolhas do app (era o único seletor do navegador) */
    '<div class="lin sc-campos"><label class="fld"><span>Largura da rua (m)</span><input class="inp" id="sc-l" inputmode="decimal" value="' + virg(Cultivo.LARG_PADRAO, 0) + '"></label>' +
    (pv ? '<label class="fld"><span>Raio do centro (m)</span><input class="inp" id="sc-c" inputmode="decimal" placeholder="0" value="' + (SC.centroM ? virg(SC.centroM, SC.centroM % 1 ? 1 : 0) : '') + '"></label>' : '') + '</div>' +
    '<div class="aviso D" id="sc-av" style="display:none"></div>' +
    '<div class="lin sc-bt"><button class="ib" data-act="scDesfaz" aria-label="Desfazer o último ponto" title="Desfazer o último ponto">' + ico('desfaz') + '</button><button class="ib" data-act="scApaga" aria-label="Apagar a rua escolhida" title="Apagar a rua escolhida">' + ico('lixo') + '</button><button class="btn" data-act="scNova">' + ico('mais') + 'Nova rua</button><button class="btn pr" data-act="scSalva">Salvar</button></div>' +
    '</div><div class="sheet" id="sh"></div></div>';
};
/* v0.7.8 · "A rua vale para" (só no setor de pivô): a janela retrátil mostra SC.escopo */
const SC_ESC = [['t', 'Só o talhão'], ['p', 'O pivô inteiro']];
function scVale(v) { SC.escopo = v; const d = document.querySelector('[data-dd=scv]'); if (!d) return; const b = d.querySelector('.ddb b'); if (b) b.textContent = (SC_ESC.find(x => x[0] === v) || SC_ESC[0])[1]; d.querySelectorAll('.ddl>button').forEach(x => x.setAttribute('aria-selected', x.dataset.v === v)); }
I.semc = (n, p) => {
  const t = scTal(); if (!t) return; const an = Geo.decodifica(t.geo);
  S.stack[S.stack.length - 1].guard = () => { if (!SC.mexeu) return false; sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>Descartar as mudanças?</h2></div><div class="sh-b"><div style="color:var(--atx2)">As ruas e o centro ainda não foram salvos.</div></div><div class="sh-f"><div class="lin"><button class="btn" data-act="fecha">Continuar editando</button><button class="btn cr" data-act="descarta">Descartar</button></div></div>'); return true; };
  S.mapa = Mapa.criar($('#mm'), { centro: Geo.centro(an[0]), zoom: 17, giro: true }); const m = S.mapa; m.giroBotoes(null, { pos: 'top:auto;bottom:30px', primeiro: true }); /* v0.6.21: o aviso preto ocupa o alto */
  const pvf = t.pivoGeo ? pivo(t.pivoGeo.pivoId) : null; m.map.fitBounds(L.latLngBounds(pvf && pvf.centro ? Geo.fatia(pvf.centro, (pvf.raioM || pvf.raio) * 1.05, 0, 360) : an.flat()), { padding: [24, 24], animate: false }); /* v0.6.18: no setor, o pivô inteiro à vista */
  SC.g = L.layerGroup().addTo(m.map);
  /* revisor 6: aqui o toque duplo não aproxima (viraria dois pontos no mesmo lugar) */
  m.map.doubleClickZoom.disable();
  m.map.on('click', ev => scToque([ev.latlng.lat, ev.latlng.lng], ev.containerPoint));
  const ci = $('#sc-c'); if (ci) ci.addEventListener('input', () => { const v = scNum(ci.value); SC.cMexeu = true; SC.mexeu = true; if (ci.value.trim() === '' || (v >= 0 && v <= scRaioMax())) { scAviso(''); SC.centroM = ci.value.trim() === '' ? 0 : Math.round(v * 10) / 10; scDesenha(); } else scAviso('O raio do centro precisa de um número de 0 a ' + scRaioMax() + ' metros (metade do raio do pivô).'); }); /* revisor 15 */
  const li = $('#sc-l'); li.addEventListener('input', () => { const v = scNum(li.value); if (!(v >= 2 && v <= 50)) { scAviso('A largura da rua precisa de um número de 2 a 50 metros.'); return; } scAviso(''); if (SC.sel >= 0) { SC.ruas[SC.sel].larg = Math.round(v * 10) / 10; SC.mexeu = true; scDesenha(); } });
  scDesenha(true);
};
const scRaioMax = () => { const t = scTal(), pv = t && t.pivoGeo ? pivo(t.pivoGeo.pivoId) : null; return pv ? Math.floor((pv.raioM || pv.raio || 0) / 2) : 0; };
/* largura digitada (2 a 50 m); NaN quando não serve */
function scLarg() { const v = scNum(($('#sc-l') || {}).value); return v >= 2 && v <= 50 ? Math.round(v * 10) / 10 : NaN; }
function scAviso(txt) { const av = $('#sc-av'); if (!av) return; const novo = av.style.display === 'none' && txt; av.textContent = txt || ''; av.style.display = txt ? '' : 'none'; if (novo) entra(av); }
/* revisor 1 e 5: o toque escolhe uma rua quando cai a até 22 px da linha dela e nenhuma rua está sendo riscada (alvo de 44 px).
   Com uma rua escolhida, todo toque continua essa rua, também em cima de outra (junção em T). Rua com 1 ponto nunca perde a vez. */
function scToque(q, px) {
  if (SC.sel < 0 && px) { const m = S.mapa.map, perto = SC.ruas.findIndex(r => r.pts.length >= 2 && r.pts.slice(1).some((b2, k) => { const a = m.latLngToContainerPoint(r.pts[k]), b = m.latLngToContainerPoint(b2); return L.LineUtil.pointToSegmentDistance(px, a, b) <= 22; }));
    if (perto >= 0) { SC.sel = perto; const li = $('#sc-l'), r = SC.ruas[perto]; if (li) li.value = virg(r.larg, r.larg % 1 ? 1 : 0); if ($('#sc-v')) scVale(r.pv ? 'p' : 't'); scDesenha(); if (r.pv) toast('Estrada do pivô: mudar aqui muda todas as áreas do pivô'); return; } }
  scPonto(q);
}
function scPonto(q) {
  const l = scLarg(); if (isNaN(l)) { scAviso('A largura da rua precisa de um número de 2 a 50 metros.'); return; } scAviso('');
  if (SC.sel >= 0) { const r = SC.ruas[SC.sel], u = r.pts[r.pts.length - 1]; if (u && Geo.dist(u, q) < 1) return; } /* revisor 6: ponto em cima do anterior não entra */
  if (SC.sel < 0) { SC.ruas.push({ pts: [], larg: l, pv: !!$('#sc-v') && SC.escopo === 'p' }); SC.sel = SC.ruas.length - 1; }
  SC.ruas[SC.sel].pts.push(q); SC.mexeu = true; scDesenha();
}
function scDesfaz() { if (SC.sel < 0) { toast('Toque numa rua para escolher'); return; } const r = SC.ruas[SC.sel]; r.pts.pop(); if (!r.pts.length) { SC.ruas.splice(SC.sel, 1); SC.sel = -1; } SC.mexeu = true; scDesenha(); }
function scApaga() { if (SC.sel < 0) { toast('Toque numa rua para escolher'); return; } const doPv = SC.ruas[SC.sel].pv; SC.ruas.splice(SC.sel, 1); SC.sel = -1; SC.mexeu = true; scDesenha(); toast(doPv ? 'Estrada do pivô apagada: sai de todas as áreas do pivô' : 'Rua apagada'); } /* v0.6.18 · revisor 7 */
function scNova() { if (SC.sel >= 0 && SC.ruas[SC.sel].pts.length < 2) { toast('Marque pelo menos 2 pontos na rua'); return; } const tinha = SC.sel >= 0; SC.sel = -1; if ($('#sc-v') && tinha) scVale('t'); scDesenha(); /* revisor 7: rua nova começa só do talhão; v0.6.20 · Grok D8: se nenhuma rua estava escolhida, vale o que a pessoa escolheu antes de tocar em Nova rua */ toast('Toque no mapa, longe das outras ruas, para começar'); }
/* desenha o talhão, as faixas das ruas (a escolhida em dourado), os pontos dela e o centro; atualiza os números */
function scDesenha(primeira) {
  const m = S.mapa, t = scTal(); if (!m || !SC.g || !t) return; const an = Geo.decodifica(t.geo), pv = t.pivoGeo ? pivo(t.pivoGeo.pivoId) : null;
  SC.g.clearLayers();
  if (pv && pv.centro) L.polygon(Geo.fatia(pv.centro, pv.raioM || pv.raio, 0, 360).slice(1), { color: '#fff', weight: 1.4, dashArray: '4 5', fill: false, interactive: false }).addTo(SC.g); /* v0.6.18: a borda do pivô */
  an.forEach(R => L.polygon(R, { color: '#fff', weight: 2.2, fillColor: '#d9b46a', fillOpacity: .42, interactive: false }).addTo(SC.g));
  const ruas = SC.ruas.filter(r => r.pts.length >= 2).concat(pv && +pv.divisaM > 0 ? Cultivo.divisas(pv.centro, pv.raioM || pv.raio, t.pivoGeo.rumo0, t.pivoGeo.rumo1, +pv.divisaM) : []), cen = pv && SC.centroM > 0 ? { c: pv.centro, r: SC.centroM } : null, u = Cultivo.util(an, ruas, cen);
  (u ? u.fora : []).forEach(q => L.polygon(q, { color: '#fff', weight: 1, dashArray: '3 4', fillColor: '#2b2a25', fillOpacity: .62, interactive: false }).addTo(SC.g));
  SC.ruas.forEach((r, i) => { const sel = i === SC.sel;
    if (r.pts.length >= 2) { L.polyline(r.pts, { color: sel ? '#f2c14e' : '#fff', weight: sel ? 3 : 2, opacity: .95, dashArray: r.pv ? '8 5' : null, interactive: false, className: 'sc-rua' }).addTo(SC.g); } /* v0.6.18: a do pivô inteiro tracejada */
    if (sel) r.pts.forEach(q => L.circleMarker(q, { radius: 5, color: '#fff', weight: 2, fillColor: '#f2c14e', fillOpacity: 1, interactive: false }).addTo(SC.g)); });
  const haDes = t.geoHa != null ? t.geoHa : Geo.areaHaAneis(an), ha = u && u.m2.desenho > 0 ? haDes * u.m2.util / u.m2.desenho : haDes, n = SC.ruas.filter(r => r.pts.length >= 2).length;
  const num = $('#sc-num'); if (num) num.innerHTML = '<b>' + virg(ha, 2) + ' ha cultivados</b><span>de ' + virg(haDes, 2) + ' ha medidos no mapa' + (n ? ' · ' + (n === 1 ? '1 rua' : n + ' ruas') : '') + (cen ? ' · centro de ' + virg(SC.centroM, SC.centroM % 1 ? 1 : 0) + ' m' : '') + '</span>';
  const dica = $('#sc-dica'); if (dica) dica.textContent = SC.sel >= 0 ? 'Toque no mapa para continuar a rua' : 'Toque no mapa para riscar uma rua, ou perto de uma rua para escolher';
  /* o desenho troca na hora, acompanhando o toque (como o lápis no papel) */
}
function scSalva() {
  const t = scTal(); if (!t) return; const pv = t.pivoGeo ? pivo(t.pivoGeo.pivoId) : null, ci = $('#sc-c');
  if (SC.ruas.some(r => r.pts.length === 1)) { scAviso('Uma rua tem só 1 ponto: marque o segundo ou desfaça.'); return; }
  const t0 = scTal(); if (!t0) { toast('Este talhão não existe mais'); return; }
  if (ci && SC.cMexeu && ci.value.trim() !== '') { const v = scNum(ci.value); if (!(v >= 0 && v <= scRaioMax())) { scAviso('O raio do centro precisa de um número de 0 a ' + scRaioMax() + ' metros (metade do raio do pivô).'); return; } SC.centroM = Math.round(v * 10) / 10; }
  scAviso('');
  const geoRuas = SC.ruas.filter(r => r.pts.length >= 2 && !r.pv).map(r => ({ geo: Geo.codifica(r.pts), larg: r.larg })), pvRuas = SC.ruas.filter(r => r.pts.length >= 2 && r.pv).map(r => ({ geo: Geo.codifica(r.pts), larg: r.larg })); /* v0.6.18 */
  /* revisor 3: a nuvem pode recusar (só líder ou Principal altera o talhão); revisor 2: o centro só é gravado se o campo foi mexido */
  const falha = () => toast('Não deu para salvar as partes sem cultivo: só líder ou Principal altera o talhão');
  Promise.resolve(DB.col('talhoes').update(t.id, { geoRuas }, 'Ruas do ' + (t.codigo || 'talhão'))).catch(falha);
  if (pv && JSON.stringify(pvRuas) !== SC.pvRuas0) Promise.resolve(DB.col('pivos').update(pv.id, { ruas: pvRuas }, 'Estradas do ' + pv.nome)).catch(falha);
  if (pv && SC.cMexeu && (+pv.centroM || 0) !== SC.centroM) Promise.resolve(DB.col('pivos').update(pv.id, { centroM: SC.centroM }, 'Centro do ' + pv.nome)).catch(falha);
  SC.mexeu = false; S.stack[S.stack.length - 1].guard = null; voltar(); toast('Partes sem cultivo salvas');
}

