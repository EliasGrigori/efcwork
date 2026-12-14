/* ===== telas12.js ===== */
/* Monitoramento · telas12.js — v0.6.16 · editar as áreas depois de cadastradas (pedido do dono, 29/11, 15h56 e 19h30):
   - talhão: alça no meio de cada lado (arrastar cria um canto), tocar num canto para apagar, modos "Mover a área" e
     "Girar a área", aviso de lados que se cruzam (não deixa seguir);
   - pivô inteiro: centro, raio e divisas (a divisa entre dois setores muda os dois juntos), com os nomes de sempre;
   - histórico do desenho (regra 16): o desenho antigo fica guardado com data, quem e motivo; as visitas antigas aparecem
     com o desenho do dia delas. */
const meioIcon = () => L.divIcon({ className: 'mon-meio', html: '<i></i>', iconSize: [44, 44], iconAnchor: [22, 22] });
const ferrIcon = (cls, nome) => L.divIcon({ className: 'mon-ferr ' + cls, html: '<b>' + ico(nome) + '</b>', iconSize: [52, 52], iconAnchor: [26, 26] });
/* recoloca a escolha da lista quando o modo pedido não pode ser usado agora */
function ddMarca(id, v) { const d = $('[data-dd="' + id + '"]'); if (!d) return; const o = d.querySelector('[data-act=ddsel][data-v="' + v + '"]'); if (!o) return; d.querySelector('.ddb b').textContent = o.textContent; d.querySelectorAll('[data-act=ddsel]').forEach(x => x.setAttribute('aria-selected', String(x === o))); }
/* desfazer: foto do desenho antes de cada mudança (canto, meio, apagar, mover, girar); crítico 8 */
function fotoTF() { (TF.pilha = TF.pilha || []).push({ cant: TF.cant.map(p => p.slice()), outros: (TF.outros || []).map(r => r.map(p => p.slice())), ruas: (TF.ruas || []).map(r => ({ pts: r.pts.map(p => p.slice()), larg: r.larg })), giro: TF.giro || 0, giroBase: TF.giroBase || 0, giroRumo: TF.giroRumo, arcos: JSON.parse(JSON.stringify(TF.arcos || {})) }); if (TF.pilha.length > 50) TF.pilha.shift(); }
function desfazTF() { const f = TF.pilha.pop(); if (!f) return; TF.cant = f.cant; TF.outros = f.outros; TF.ruas = f.ruas; TF.giro = f.giro; TF.giroBase = f.giroBase; TF.giroRumo = f.giroRumo; TF.arcos = f.arcos || {}; TF.mexeu = true; TF.extrasMexeu = true; }
/* arrastar com o mouse não seleciona o texto da página (crítico 2) */
function semSel(mk) { mk.on('dragstart', () => document.body.classList.add('arrastando')); mk.on('dragend', () => document.body.classList.remove('arrastando')); return mk; }
const modoEdita = () => TF.modo === 'mover' || TF.modo === 'girar';

/* só redesenha o contorno (as alças continuam vivas durante o arraste) */
function contornoTF(P) {
  const m = S.mapa; if (!m) return; let vivo = null; m.grupo.eachLayer(l => { if (l.options && l.options._tf) { if (!vivo && l instanceof L.Polygon && P.length > 2) vivo = l; else m.grupo.removeLayer(l); } });
  /* durante o arraste, muda os pontos do mesmo contorno (não apaga e recria: fica leve no celular) */
  if (vivo) vivo.setLatLngs(P); else if (P.length > 1) (P.length > 2 ? L.polygon : L.polyline)(P, { color: '#d9b46a', weight: 2.6, fillColor: '#d9b46a', fillOpacity: .24, lineJoin: 'round', interactive: false, _tf: 1 }).addTo(m.grupo);
  const da = $('#da'); if (da) da.textContent = TF.alvo === 'talhao' ? virg(areaTF(), 2) + ' ha' : virg(Geo.areaHa(P)) + ' ha'; /* revisor 8 */
}
/* alças do meio de cada lado: arrastar cria um canto entre os dois vizinhos */
function alcasMeio(m) {
  const P = TF.cant, n = P.length; if (TF.modo === 'curva') { alcasCurva(m); return; } /* v0.6.17 */
  if (n < 3 || TF.modo !== 'cantos' || soPonto() || cruzaTF()) return; /* crítico 2, D2 */
  if (n > 80) { if (!TF.avisou80) { TF.avisou80 = true; toast('Este desenho tem ' + n + ' cantos: as alças aparecem até 80. Use Mover e Girar, ou marque de novo'); } return; } /* revisor D5 */
  const mp = m.map, px = q => mp.latLngToContainerPoint(q);
  for (let i = 0; i < n; i++) {
    const a = px(P[i]), b = px(P[(i + 1) % n]); if (Math.hypot(a.x - b.x, a.y - b.y) < 60) continue; /* revisor D7: lado curto, a alça do meio cobriria os cantos */
    const curvo = !!(TF.arcos || {})[i], mk = L.marker(Edita.meioLado(P[i], P[(i + 1) % n], (TF.arcos || {})[i], pivo), { icon: meioIcon(), draggable: true, keyboard: false, autoPan: false, title: curvo ? 'Arraste para criar um canto (este lado deixa de ser curvo)' : 'Arraste para criar um canto' }).addTo(m.grupo);
    let k = -1; semSel(mk);
    mk.on('dragstart', () => { fotoTF(); k = i + 1; const q = mk.getLatLng(); TF.arcos = Edita.arcosInsere(TF.arcos, k); TF.cant.splice(k, 0, [q.lat, q.lng]); TF.mexeu = true; if (curvo) toast('A curva deste lado saiu (Desfazer volta)'); }); /* revisor 12 */ /* v0.6.17: o lado dividido perde a curva */
    mk.on('drag', () => { if (k < 0) return; const q = mk.getLatLng(); TF.cant[k] = [q.lat, q.lng]; contornoTF(formaTF()); });
    mk.on('dragend', () => { if (k >= 0) { const q = mk.getLatLng(); TF.cant[k] = [q.lat, q.lng]; } desenhoRender(); });
  }
}
/* tocar num canto: escolher apagar (o desenho precisa de pelo menos 3) */
function cantoOp(i) {
  if (TF.modo !== 'cantos' || soPonto()) return; const pode = TF.cant.length > 3; TF.cantoSel = i;
  /* crítico 5: excluir é a lixeira no canto de cima */
  sheet('sh', '<div class="grip"></div><div class="sh-h" style="display:flex;align-items:center;gap:8px"><h2 style="flex:1">Canto ' + (i + 1) + '</h2><button class="ib cr' + (pode ? '' : ' des') + '" data-act="cantoApaga" aria-label="Apagar este canto" aria-disabled="' + !pode + '" title="Apagar este canto">' + ico('lixo') + '</button></div><div class="sh-b"><div style="color:var(--atx2)">' + (pode ? 'Para mudar o lugar, arraste o canto no mapa. Para tirar este canto, toque na lixeira.' : 'O desenho precisa de pelo menos 3 cantos. Para mudar o lugar, arraste o canto no mapa.') + '</div></div>' +
    '<div class="sh-f"><div class="lin"><button class="btn" data-act="fecha" style="flex:1">Fechar</button></div></div>');
}
function cantoApaga() { const i = TF.cantoSel; if (i == null || TF.cant.length <= 3) return; fotoTF(); TF.arcos = Edita.arcosApaga(TF.arcos, i, TF.cant.length); TF.cant.splice(i, 1); TF.cantoSel = null; TF.mexeu = true; if (layers.length) layers.pop()(); desenhoRender(); }
/* "Mover a área": uma alça no centro leva o desenho todo; "Girar a área": uma alça num círculo em volta do centro */
function ferramentasTF(m) {
  if (!modoEdita() || TF.cant.length < 3) return; const cen = Edita.centro(TF.cant);
  if (TF.modo === 'mover') {
    const mk = L.marker(cen, { icon: ferrIcon('mon-mover', 'mover'), draggable: true, keyboard: false, autoPan: false, title: 'Arraste para mover a área' }).addTo(m.grupo);
    let base = null, de = null;
    semSel(mk); mk.on('dragstart', () => { fotoTF(); soltaArcosPivo(); base = TF.cant.map(p => p.slice()); de = cen; extrasBase(); });
    mk.on('drag', () => { if (!base) return; const q = mk.getLatLng(), f = P => Edita.move(P, de, [q.lat, q.lng]); TF.cant = f(base); extrasAplica(f); TF.mexeu = true; contornoTF(formaTF()); });
    mk.on('dragend', () => { base = null; if (TF.fonte === 'pivo') TF.fonte = 'cantos'; desenhoRender(); });
  } else {
    const mp = m.map, sz = mp.getSize(), mpp = 40075016.7 * Math.cos(cen[0] * Math.PI / 180) / Math.pow(2, mp.getZoom() + 8), cabe = Math.max(25, (Math.min(sz.x - 120, sz.y - 300) / 2) * mpp); /* crítico 2, A1: folga de 60 px de cada lado para a alça */ /* crítico 1: o círculo cabe no mapa, acima dos botões */
    const R = Math.min(Math.max(25, Edita.raio(TF.cant, cen) * 1.18), cabe), r0 = TF.giroRumo == null ? 0 : TF.giroRumo;
    L.circle(cen, { radius: R, color: '#fff', weight: 1.2, dashArray: '4 5', fill: false, interactive: false }).addTo(m.grupo);
    const mk = L.marker(Geo.destino(cen, r0, R), { icon: ferrIcon('mon-girar', 'girar'), draggable: true, keyboard: false, autoPan: false, title: 'Arraste em volta para girar a área' }).addTo(m.grupo);
    let base = null, ini = 0;
    semSel(mk); mk.on('dragstart', () => { fotoTF(); soltaArcosPivo(); base = TF.cant.map(p => p.slice()); ini = TF.giroRumo || 0; extrasBase(); });
    mk.on('drag', () => { if (!base) return; const q = mk.getLatLng(), rr = Geo.rumo(cen, [q.lat, q.lng]); let g = rr - ini; g = ((g + 540) % 360) - 180;
      TF.cant = Edita.gira(base, cen, g); extrasAplica(P => Edita.gira(P, cen, g)); TF.giro = Math.round(((TF.giroBase || 0) + g) * 10) / 10; TF.mexeu = true; mk.setLatLng(Geo.destino(cen, rr, R)); contornoTF(formaTF()); const dc = $('#dc'); if (dc) dc.textContent = Math.round(TF.giro) + '°'; });
    mk.on('dragend', () => { if (base) { const q = mk.getLatLng(); TF.giroRumo = Geo.rumo(cen, [q.lat, q.lng]); TF.giroBase = TF.giro || 0; } base = null; if (TF.fonte === 'pivo') TF.fonte = 'cantos'; desenhoRender(); });
  }
}
/* lados que se cruzam: aviso e o Continuar desativado */
const cruzaTF = () => !soPonto() && TF.modo !== 'setor' && Edita.cruza(formaTF()); /* v0.6.17: com as curvas */
function avisoCruzaTF() { const el = $('#dcruz'); if (!el) return; escondeSuave(el, !cruzaTF()); } /* revisor D8: some com movimento */

/* ---- Revisar: motivo da correção ---- */
const motivoHTML = (id, val) => '<label class="fld"><span>Motivo da correção (opcional)</span><input class="inp" id="' + id + '" value="' + esc(val || '') + '" placeholder="Ex.: canto marcado no lugar errado" maxlength="120" autocomplete="off"></label>';

/* ---- Detalhe do talhão: desenhos anteriores ---- */
function histDesenhoHTML(t) {
  const h = Array.isArray(t.geoHist) ? t.geoHist.slice().reverse() : []; if (!h.length) return '';
  const dt = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  return '<div class="hd-l"><b>Desenhos anteriores (' + h.length + ')</b>' + h.map(x => '<div class="hd-i"><span>' + virg(x.geoHa || 0, 2) + ' ha · até ' + esc(dt(x.ate)) + '</span><small>' + esc((x.por || 'Sem nome') + (x.motivo ? ' · ' + x.motivo : '')) + '</small></div>').join('') + '</div>';
}

/* ---- Tela da área: o desenho do dia da visita ---- */
function areaNoDia(a, dia) {
  const t = D.talhoes.find(x => x.id === a.id); if (!t || !dia || !dia.vs || !dia.vs.length) return null;
  /* revisor I2: o contorno é o da última visita do dia; se a primeira foi antes de uma correção, a legenda avisa */
  const h = Edita.versao(t, Edita.quando(dia.vs[dia.vs.length - 1])), h0 = Edita.versao(t, Edita.quando(dia.vs[0])), mudou = h0 !== h;
  if (!h || !h.geo) return mudou ? Object.assign({}, a, { _mudouNoDia: true }) : null;
  const v = areaDeTalhao(Object.assign({}, t, { geo: h.geo, geoHa: h.geoHa, pivoGeo: null, geoRuas: h.geoRuas || null })); v._hist = h; v._mudouNoDia = mudou; return v;
}
const legHist = a => (!a ? '' : a._mudouNoDia ? '<div class="leg-h">O desenho foi corrigido no meio deste dia: o contorno é o de depois</div>' : a._hist ? '<div class="leg-h">Desenho de antes da correção de ' + new Date(a._hist.ate).toLocaleDateString('pt-BR') + '</div>' : '');
/* pedaços além do primeiro e ruas sem cultivo: Mover e Girar levam junto (revisor I4 e I5) */
function extrasBase() { TF._outB = (TF.outros || []).map(r => r.map(p => p.slice())); TF._ruaB = (TF.ruas || []).map(r => ({ pts: r.pts.map(p => p.slice()), larg: r.larg })); }
function extrasAplica(f) { if (TF._outB) TF.outros = TF._outB.map(f); if (TF._ruaB) TF.ruas = TF._ruaB.map(r => ({ pts: f(r.pts), larg: r.larg })); TF.extrasMexeu = true; const m = S.mapa; if (m) extrasDesenha(m); }
function extrasDesenha(m) { m.grupo.eachLayer(l => { if (l.options && l.options._tx) m.grupo.removeLayer(l); }); (TF.outros || []).forEach(r => L.polygon(r, { color: '#d9b46a', weight: 2, dashArray: '5 5', fillColor: '#d9b46a', fillOpacity: .14, interactive: false, _tx: 1 }).addTo(m.grupo)); (TF.ruas || []).forEach(r => L.polyline(r.pts, { color: '#fff', weight: 2, dashArray: '3 4', opacity: .8, interactive: false, _tx: 1 }).addTo(m.grupo)); }

/* ---- Pivô: editar o pivô inteiro ---- */
function pivSetores(id) { return D.talhoes.filter(t => talhaoAtivo(t) && t.pivoGeo && t.pivoGeo.pivoId === id).sort((a, b) => a.pivoGeo.rumo0 - b.pivoGeo.rumo0); }
/* os setores se encostam (o fim de um é o começo do outro, em volta do círculo)? */
function pivContiguo(ss) {
  const n = ss.length; if (!n) return true; /* revisor B1: um setor só também precisa dar a volta inteira */
  const soma = ss.reduce((t, s) => t + ((((s.pivoGeo.rumo1 - s.pivoGeo.rumo0) % 360) + 360) % 360 || 360), 0);
  return Math.abs(soma - 360) < 1 && ss.every((s, k) => { const nx = ss[(k + 1) % n].pivoGeo.rumo0; return Math.abs((((nx - s.pivoGeo.rumo1) % 360) + 540) % 360 - 180) < 0.6; });
}
function pivCarrega(id) {
  const pv = pivo(id), ss = pivSetores(id); if (!pv) return false;
  Object.assign(PF, { id, nome: pv.nome, raio: +(pv.raioM || pv.raio) || 260, n: ss.length || 1, mexeu: false, motivo: '', centro0: pv.centro.slice(), raio0: +(pv.raioM || pv.raio), etapa: 2, cen: pv.centro.slice(), tentou: false, sair: false, cenAntes: null, dvs: [], dv: null,
    pt: ss.map(s => { const c = emPousio(s) ? POUSIO : capital(s.cultura) || 'Acerola', h = haDig(s); return { cod: s.codigo, cult: c, cult0: c, ha: h > 0 ? h : '', ha0: h > 0 ? h : 0, outra: false }; }), /* v0.6.25: cultura e hectares de cada parte */
    setIds: ss.map(s => s.id), cods: ss.map(s => s.codigo), cortes: ss.map(s => s.pivoGeo.rumo0), livres: pivContiguo(ss) ? null : ss.map(s => [s.pivoGeo.rumo0, s.pivoGeo.rumo1]) });
  pivExtrasCarrega(pv, ss); /* v0.6.18 */
  return true;
}
/* setores na edição: a parte k vai da divisa k até a próxima (sentido do relógio); não reordena (cada parte é o mesmo talhão) */
function partesEd(cen, passo) {
  const n = PF.cortes.length;
  return PF.setIds.map((sid, k) => { let r0, r1; if (PF.livres) { [r0, r1] = PF.livres[k]; while (r1 <= r0) r1 += 360; } /* revisor I6: setor que passa pelo norte */ else { r0 = PF.cortes[k]; r1 = n === 1 ? r0 + 360 : PF.cortes[(k + 1) % n]; while (r1 <= r0) r1 += 360; }
    const poly = Geo.setor(cen, PF.raio || 1, r0, r1, passo || PASSO_ARCO); return { rumo0: ((r0 % 360) + 360) % 360, rumo1: ((r0 % 360) + 360) % 360 + (r1 - r0), poly, ha: Geo.areaHa(poly) }; });
}
/* a divisa k não passa das vizinhas (cada setor fica com pelo menos 5°): assim cada parte continua sendo o mesmo talhão */
function pivPrende(k, r) {
  const n = PF.cortes.length; if (n < 2) return r; const prev = PF.cortes[(k - 1 + n) % n], next = PF.cortes[(k + 1) % n], arco = (a, b) => ((b - a) % 360 + 360) % 360;
  const vao = arco(prev, next) || 360, pos = arco(prev, r); let q = pos;
  if (pos < 5 || pos > vao - 5) q = pos > vao - 5 && pos - (vao - 5) < 360 - pos + 5 ? vao - 5 : 5; /* revisor I7: passou da vizinha, fica no limite mais perto (sem pular para o outro lado) */
  return (prev + q) % 360;
}
function salvarPivoEd() {
  const cen = [+PF.cen[0].toFixed(6), +PF.cen[1].toFixed(6)], partes = partesEd(cen, 6), quem = usuario(), agora = new Date().toISOString(), mot = (($('#pf-mot') || {}).value || PF.motivo || '').trim(); /* v0.6.25: o centro é o fixado, não o meio da tela */
  const segue = segueDoPivo(PF.id); /* v0.6.17 · revisor 6: lido antes de o pivô mudar */
  DB.col('pivos').update(PF.id, { centro: cen, raioM: PF.raio, n: PF.n, editadoEm: agora, editadoPor: quem }, 'Pivô ' + PF.nome);
  let n = 0;
  partes.forEach((s, k) => { const t = D.talhoes.find(x => x.id === PF.setIds[k]); if (!t) return; const poly = s.poly.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]), geo = Geo.codifica(poly); if (geo === t.geo) return; n++;
    const hist = (Array.isArray(t.geoHist) ? t.geoHist : []).concat([Edita.registro(t, quem, mot)]);
    DB.col('talhoes').update(t.id, { geo, geoP: 6, geoHa: +Geo.areaHa(poly).toFixed(2), geoFonte: 'pivo', geoEm: agora, geoPor: quem, pivoGeo: { pivoId: PF.id, rumo0: Math.round(s.rumo0 * 10) / 10, rumo1: Math.round(s.rumo1 * 10) / 10 }, geoHist: hist }, 'Lugar do ' + t.codigo); });
  n += refazSegue(segue, PF.id, { centro: cen, raioM: PF.raio }, quem, agora, mot); /* os talhões que seguem a borda vão junto */
  pivExtrasSalva(quem, agora); /* v0.6.18: estradas nas divisas */
  const nDados = pivPartesSalva(quem, agora, mot), nDiv = pivDivideSalva(partes, quem, agora, mot); /* v0.6.26 */ /* v0.6.25: hectares digitados e cultura de cada parte, no próprio talhão (um registro só) */
  PF.mexeu = false; S.stack[S.stack.length - 1].guard = null; S.stack.pop(); mostrar(-1);
  const pvR = pivo(PF.id), temRua = (pvR && Array.isArray(pvR.ruas) && pvR.ruas.length) || PF.setIds.some(id => { const t = D.talhoes.find(x => x.id === id); return t && Array.isArray(t.geoRuas) && t.geoRuas.length; }); /* v0.6.18 · revisor 10: as estradas do pivô também */
  toast((/^piv[ôo]/i.test(PF.nome) ? '' : 'Pivô ') + PF.nome + ' salvo' + (n ? ': ' + n + (n === 1 ? ' área redesenhada' : ' áreas redesenhadas') : '') + (n && temRua ? '. Confira as ruas sem cultivo: o desenho mudou' : '') + (nDados ? (n ? '; ' : ': ') + nDados + (nDados === 1 ? ' parte com dados novos' : ' partes com dados novos') : '') + (nDiv ? (n || nDados ? '; ' : ': ') + nDiv : '')); /* revisor I5 */
}
/* sair da edição do pivô sem salvar pergunta antes */
function pivGuarda() {
  S.stack[S.stack.length - 1].guard = () => { if (!PF.sair && pfVolta()) return true; PF.sair = false; /* v0.6.25 · revisor 2: uma camada por vez */
    const novoCheio = !PF.id && (PF.nome || PF.pt.some(x => x.cod || x.ha !== '' || x.cultTxt)); if (!PF.mexeu && !novoCheio) return false; sheet('sh', '<div class="grip"></div><div class="sh-h"><h2>' + (PF.id ? 'Descartar o que você mudou?' : 'Descartar o que você preencheu?') + '</h2></div><div class="sh-b"><div style="color:var(--atx2)">' + (PF.id ? 'O novo desenho do ' + esc(PF.nome) + ' ainda não foi salvo.' : 'O pivô ' + esc(PF.nome || 'novo') + ' ainda não foi salvo.') + '</div></div><div class="sh-f"><div class="lin"><button class="btn" data-act="fecha">Continuar editando</button><button class="btn cr" data-act="descarta">Descartar</button></div></div>'); return true; };
}

/* v0.6.25 · hectares digitados e cultura de cada parte: vão para o talhão (o mesmo registro do Cwork), com histórico (regra 16) */
function pivPartesSalva(quem, agora, mot) {
  let n = 0;
  PF.setIds.forEach((id, k) => { const t = D.talhoes.find(x => x.id === id), pt = PF.pt[k]; if (!t || !pt) return; const up = {}, ct = pfCultDe(k), h = pfHaNum(k), hNovo = h > 0 ? Math.round(h * 100) / 100 : 0;
    if (Math.abs(hNovo - (+pt.ha0 || 0)) > 1e-9) { up.hectares = hNovo; up.haHist = (Array.isArray(t.haHist) ? t.haHist : []).concat([{ em: agora, quem, antes: +pt.ha0 || 0, depois: hNovo, motivo: mot || '' }]); }
    if (ct && ct !== pt.cult0) { up.cultura = ct.toUpperCase(); up.culturaHist = (Array.isArray(t.culturaHist) ? t.culturaHist : []).concat([{ em: agora, quem, antes: String(t.cultura || ''), depois: ct.toUpperCase(), motivo: mot || '' }]); }
    if (Object.keys(up).length) { n++; Promise.resolve(DB.col('talhoes').update(t.id, up, 'Dados do ' + t.codigo)).catch(() => toast('Não deu para salvar os dados do ' + t.codigo)); } });
  return n;
}

/* v0.6.26 · as partes novas de uma divisão viram talhões (o mesmo registro do Cwork) e a parte antiga fica desativada com o motivo */
function pivDivideSalva(partes, quem, agora, mot) {
  const dv = PF.dvs || []; if (!dv.length) return '';
  const hoje = hojeStr(), feitos = {}, grav = {};
  partes.forEach((s, k) => { if (PF.setIds[k]) return; const pt = PF.pt[k], poly = s.poly.map(p => [+p[0].toFixed(6), +p[1].toFixed(6)]), cod = pfCodigo(k).toUpperCase(), h = pfHaNum(k), ct = pfCultDe(k), velho = D.talhoes.find(t => t.id === pt.de) || {};
    const mesma = Catalogo.canon(ct) === Catalogo.canon(capital(velho.cultura || '')); /* revisor c: variedade e pontos de coleta só passam com a mesma cultura */
    (feitos[pt.de] = feitos[pt.de] || []).push(cod);
    (grav[pt.de] = grav[pt.de] || []).push(Promise.resolve(DB.col('talhoes').add({ codigo: cod, pivo: PF.nome, hectares: h > 0 ? Math.round(h * 100) / 100 : 0, cultura: ct.toUpperCase(), variedade: mesma ? velho.variedade || '' : '', ptsSolo: mesma ? velho.ptsSolo || '' : '', ptsFolha: mesma ? velho.ptsFolha || '' : '', ptsFruta: mesma ? velho.ptsFruta || '' : '', ativo: true,
      geo: Geo.codifica(poly), geoHa: +Geo.areaHa(poly).toFixed(2), geoFonte: 'pivo', geoEm: agora, geoPor: quem, pivoGeo: { pivoId: PF.id, rumo0: Math.round(s.rumo0 * 10) / 10, rumo1: Math.round(s.rumo1 * 10) / 10 }, geoP: 6,
      metodologia: velho.metodologia || 'padrao', prazoDias: velho.prazoDias || 7, inicio: hoje, criadoEm: agora, criadoPor: quem, divididoDe: velho.codigo || '' }, 'Talhão ' + cod))); });
  /* revisor e: a parte antiga só fica desativada depois que as novas foram gravadas */
  dv.forEach(x => { const l = feitos[x.id] || []; Promise.all(grav[x.id] || []).then(() => DB.col('talhoes').update(x.id, { ativo: false, motivoInativo: 'Dividido em ' + l.join(', ') + (mot ? ' · ' + mot : ''), divididoEm: l, desativadoEm: agora, desativadoPor: quem }, 'Divisão do ' + x.cod)).catch(() => toast('Não deu para gravar a divisão do ' + x.cod + ': ele continua ativo')); });
  return dv.map(x => x.cod + ' dividido em ' + (feitos[x.id] || []).length + ' partes (desativado)').join('; ');
}

