/* ===== pivfino.js ===== */
/* Monitoramento · pivfino.js — v0.7.23 · ajuste fino no Novo pivô e no Editar o pivô. Prefixo: af.
   Pedidos do dono (05/12 07:00, print do PIVÔ 02 com 460 m; questionários 07:2x e 08:2x):
   - no pivô grande a divisa "dá pulos muito grandes" e ele não acerta o lugar; o giro fino só existia no Editar;
   - quer a precisão pela velocidade (a faixa de puxar, como no giro) e botões menos e mais, para a DIVISA e para o RAIO do círculo.
   Como fica:
   - a faixa de puxar do mapa ajusta o que está escolhido: tocar (ou arrastar) a bolinha de uma divisa escolhe a divisa; tocar a alça
     grande escolhe o raio; tocar no mapa (fora das alças) volta ao giro de todas as partes. No Novo pivô, na etapa 1, a faixa ajusta o raio.
   - com uma divisa escolhida aparece a linha "Divisa entre A e B" com − e + (0,1° por toque; segurado, repete e acelera) e o ângulo,
     que também se digita. O raio ganha − e + (1 m por toque; a faixa devagar anda 0,1 m) e aceita 0,1 m digitado.
   - Esc e o voltar do celular soltam a escolha primeiro (uma camada por vez).
   Nada grava sozinho: tudo vale só no Salvar pivô, como antes. */
const AF = { sel: null, raio: false, rep: 0, repT: 0 };
const afNovo = () => !PF.cwEd && !PF.id;
const afPode = () => PF.cwEd || afNovo();
const afN1 = a => { const v = gpR1(gpN(+a)); return v >= 360 ? gpR1(v - 360) : v; };
const afGrau = g => String(gpR1(+g)).replace('.', ',') + '°';
const afMetro = r => virg(+r, +r % 1 ? 1 : 0) + ' m';
/* o que a faixa ajusta agora: 'raio', 'div' ou 'giro' */
function afAlvo() {
  if (afNovo() && PF.etapa === 1) return 'raio';
  if (AF.sel != null && afDiv()) return 'div';
  if (AF.raio && PF.cwEd) return 'raio';
  return 'giro';
}
/* a divisa escolhida: { g (ângulo na tela, com o giro), a, b (nomes das partes dos dois lados) } ou null */
function afDiv() {
  if (AF.sel == null || PF.etapa !== 2) return null;
  if (PF.cwEd) {
    const d = peDivisas(PF.cen).find(x => peChave(x.A) === AF.sel); if (!d) return null;
    const nm = s => (s.t ? s.t.codigo : 'pousio');
    return { g: d.g, a: nm(d.A), b: nm(d.B), d };
  }
  const n = PF.cortes.length, k = AF.sel; if (n < 2 || k < 0 || k >= n || PF.livres) return null;
  const nm = j => (typeof pfCodigo === 'function' && pfCodigo(j)) || (pcLiga() && PF.nome ? 'Parte ' + (j + 1) : letra(j));
  return { g: PF.cortes[k], a: nm((k - 1 + n) % n), b: nm(k) };
}
const afValor = al => (al === 'raio' ? +PF.raio || 0 : al === 'div' ? (afDiv() || {}).g || 0 : PF.giro || 0);
/* muda o raio (20 a 1.000 m, 0,1 m) */
function afRaio(v) {
  const r = Math.min(1000, Math.max(20, Math.round(+v * 10) / 10)); if (!isFinite(r)) return;
  PF.raio = r; const i = $('#pf-r'); if (i && document.activeElement !== i) i.value = virg(r, r % 1 ? 1 : 0);
  if (PF.cwEd) peRaioPara(r); else prevPiv();
  afSaida('raio');
}
/* põe a divisa escolhida num ângulo (não passa das vizinhas: 5° de cada lado) */
function afPoeDiv(g) {
  const x = afDiv(); if (!x) return;
  if (PF.cwEd) { const d = x.d, g2 = pePrendeDiv(d.A, d.B, afN1(g)); peMudaDiv(d.A, d.B, g2); peMexeu(); const cen = PF.cen; peDesenhaPartes(cen); peAlcasDiv(cen); peMoveAlca(); peKv(); }
  else { PF.cortes[AF.sel] = afN1(pivPrende(AF.sel, afN1(g))); PF.mexeu = true; prevPiv(); }
  afDivRender(true); afSaida('div');
}
/* aplica um valor no que a faixa ajusta */
function afPoe(al, v) { if (al === 'raio') afRaio(v); else if (al === 'div') afPoeDiv(v); else gpMuda(gpVolta(v) || 0); }
/* o número que aparece ao lado da faixa enquanto ela é puxada */
function afSaida(al) {
  const v = $('#gp-v'); if (!v) return; al = al || afAlvo();
  v.textContent = al === 'raio' ? afMetro(PF.raio) : al === 'div' ? afGrau(afValor('div')) : (PF.giro > 0 ? '+' : '') + gpNum(PF.giro) + '°';
  const fx = $('#gp-fx'); if (fx) fx.setAttribute('aria-label', al === 'raio' ? 'Mudar o raio: puxe para cima (maior) ou para baixo (menor)' : al === 'div' ? 'Mover a divisa escolhida: puxe para cima ou para baixo' : 'Girar o pivô: puxe para cima ou para baixo');
}
/* escolher uma divisa (k no Novo, a chave da parte de antes no Editar), o raio, ou nada (volta ao giro) */
function afEscolhe(sel, raio) {
  const mudou = AF.sel !== sel || AF.raio !== !!raio; AF.sel = sel; AF.raio = !!raio && sel == null;
  if (!mudou) return;
  afMarca(); afDivRender(); afSaida();
  const v = $('#gp-v'); if (v && (sel != null || raio)) { v.classList.add('on'); clearTimeout(AF.vT); AF.vT = setTimeout(() => { if (!GP.pux) v.classList.remove('on'); }, 1200); }
}
const afSolta = () => { if (AF.sel == null && !AF.raio) return false; afEscolhe(null, false); return true; };
/* a bolinha escolhida fica marcada (classe 'af-sel' no ícone) */
function afMarca() {
  const m = S.mapa; if (!m) return;
  m.grupo.eachLayer(l => { const el = l.getElement && l.getElement(); if (!el || !l.options || l.options._af == null) return; const on = l.options._af === 'raio' ? AF.raio : l.options._af === AF.sel; el.classList.toggle('af-sel', !!on); });
  afHa(); /* v0.7.24: o mapa redesenhado mantém os hectares da divisa escolhida */
}
/* a linha da divisa escolhida (aparece só com uma divisa escolhida) */
function afDivHTML() {
  const x = afDiv(); if (!x) return '';
  return '<div class="fld"><span id="af-dl">Divisa entre ' + esc(x.a) + ' e ' + esc(x.b) + '</span><div class="step af-st"><button type="button" id="af-dm" aria-label="Voltar a divisa 0,1 grau">−</button>' +
    '<input class="stp-n" id="af-g" inputmode="decimal" autocomplete="off" aria-labelledby="af-dl" value="' + esc(String(gpR1(x.g)).replace('.', ',')) + '"><button type="button" id="af-dp" aria-label="Avançar a divisa 0,1 grau">+</button></div></div>';
}
/* v0.7.24 · achado 5 do revisor da v0.7.21, ITEM 738 OPÇÃO 2 (dono, 05/12 11:0x): com uma divisa escolhida (arrastando ou no − e +), as
   duas partes dos lados dela mostram os próprios hectares no meio delas, e mudam na hora. Hectares do círculo no mapa (como "Área do círculo"). */
function afHa() {
  const m = S.mapa; if (!m || !m.grupo) return; m.grupo.eachLayer(l => { if (l.options && l.options._afha) m.grupo.removeLayer(l); });
  const x = afDiv(), cen = PF.cen, R = +PF.raio || 0; if (!x || !cen || !(R > 0)) return;
  let lados;
  if (PF.cwEd) lados = [[x.d.A.r0, x.d.A.r1], [x.d.B.r0, x.d.B.r1]];
  else { const pp = partesPF(cen), n = pp.length, k = AF.sel; if (n < 2) return; lados = [pp[(k - 1 + n) % n], pp[k]].map(q => [q.rumo0, q.rumo1]); }
  lados.forEach(([r0, r1]) => { let w = r1 - r0; while (w <= 0) w += 360; const ha = Geo.areaPivoHa(R) * Math.min(w, 360) / 360;
    L.marker(Geo.destino(cen, r0 + w / 2, R * (w < 50 ? .58 : .3)), { interactive: false, keyboard: false, _afha: 1, icon: L.divIcon({ className: 'mon-rot af-ha', html: '<b>' + virg(ha) + ' ha</b>', iconSize: [90, 20], iconAnchor: [45, 10] }) }).addTo(m.grupo); });
}
function afDivRender(soNumero) {
  afHa();
  const box = $('#af-div'); if (!box) return;
  if (soNumero) { const i = $('#af-g'), x = afDiv(); if (i && x && document.activeElement !== i) i.value = String(gpR1(x.g)).replace('.', ','); return; }
  const h = afDivHTML(); box.innerHTML = h; box.hidden = !h; afLigaDiv();
}
/* segurar o botão repete: começa depois de 0,4 s e acelera */
function afRepete(bt, fn) {
  if (!bt) return; const para = () => { clearTimeout(AF.repT); AF.rep = 0; };
  bt.addEventListener('pointerdown', e => { if (e.button > 0 || PF.salvando) return; e.preventDefault(); para(); fn(1); let n = 0; const vai = () => { n++; fn(n > 25 ? 10 : n > 10 ? 3 : 1); AF.repT = setTimeout(vai, n > 4 ? 60 : 110); }; AF.repT = setTimeout(vai, 400); });
  ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(t => bt.addEventListener(t, para));
  bt.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); fn(1); } });
}
function afLigaDiv() {
  afRepete($('#af-dm'), x => afPoeDiv(afValor('div') - 0.1 * x)); afRepete($('#af-dp'), x => afPoeDiv(afValor('div') + 0.1 * x));
  const i = $('#af-g'); if (i) { i.oninput = () => { const v = numBR(i.value); if (i.value.trim() !== '' && isFinite(v)) afPoeDiv(v); }; i.onblur = () => afDivRender(true); }
}
/* liga os botões do raio e a linha da divisa (chamado depois de montar o corpo) */
function afLiga() {
  if (!afPode()) return;
  afRepete($('#af-rm'), x => afRaio((+PF.raio || 0) - x)); afRepete($('#af-rp'), x => afRaio((+PF.raio || 0) + x));
  if (AF.sel != null && !afDiv()) AF.sel = null;
  afDivRender(); afMarca(); afSaida();
}
/* o campo do raio com − e + (Novo pivô, etapa 1, e Editar o pivô) */
const afRaioHTML = () => '<div class="fld"><span id="af-rl">Raio (metros)</span><div class="step af-st"><button type="button" id="af-rm" aria-label="Diminuir o raio 1 metro">−</button>' +
  '<input class="stp-n" id="pf-r" inputmode="decimal" autocomplete="off" aria-labelledby="af-rl" value="' + esc(virg(+PF.raio || 0, +PF.raio % 1 ? 1 : 0)) + '"><button type="button" id="af-rp" aria-label="Aumentar o raio 1 metro">+</button></div></div>';
/* tela nova do pivô: começa sem escolha */
const afZera = () => { AF.sel = null; AF.raio = false; };
/* v0.7.24 · achado 8 do revisor da v0.7.21: a bolinha da divisa pelo teclado (Tab chega nela e a escolhe; as setas mexem 1°) e, com duas
   divisas perto (5°), o toque escolhe a bolinha mais perto do dedo, não a que está por cima. */
function afPerto(ev, sel) {
  const m = S.mapa, oe = ev && ev.originalEvent; if (!m || !oe || oe.clientX == null) return sel;
  const q = m.map.mouseEventToContainerPoint(oe); let best = sel, bd = Infinity;
  m.grupo.eachLayer(l => { if (!l.options || l.options._af == null || l.options._af === 'raio' || !l.getLatLng) return; const d = m.map.latLngToContainerPoint(l.getLatLng()).distanceTo(q); if (d < bd) { bd = d; best = l.options._af; } });
  return best;
}
function afTeclas(mk, sel) {
  const el = mk.getElement && mk.getElement(); if (!el) return;
  el.tabIndex = 0; el.setAttribute('role', 'slider'); el.setAttribute('aria-label', 'Divisa: setas mexem 1 grau');
  el.addEventListener('focus', () => afEscolhe(sel));
  el.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d || PF.salvando) return; e.preventDefault(); e.stopPropagation();
    afEscolhe(sel); afPoeDiv(afValor('div') + d);
    setTimeout(() => { const m = S.mapa; if (m) m.grupo.eachLayer(l => { if (l.options && l.options._af === sel && l.getElement) { const x = l.getElement(); if (x && document.activeElement !== x) x.focus({ preventScroll: true }); } }); }, 0); });
}


