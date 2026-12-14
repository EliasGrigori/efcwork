/* ===== pivgiro.js ===== */
/* Monitoramento · pivgiro.js — v0.7.11 · girar o pivô no editor (só no editor de um pivô já salvo, dentro do Cwork). Prefixo: gp.
   Pedido do dono (03/12 21:05): uma faixa de puxar ao lado do mapa, para cima e para baixo; devagar gira décimos de grau, rápido gira
   muito (como o touchpad do notebook); e o ângulo em número que se digita. Questionários (03/12 21:1x e 22:0x): para cima = sentido do
   relógio, faixa à direita; o número é "quanto girei" (começa em 0); só no Editar; as fatias e as partes em pousio giram juntas; ruas
   sem cultivo só com aviso.
   O giro é somado aos ângulos de cada fatia (pivoGeo.rumo0/rumo1) e das partes do pivô (partes, semTalhao). O raio e o centro não
   dependem dele, e talhão desenhado à mão não muda (a borda do pivô é a mesma).
   Salvamento pela metade: o pivô guarda em giroUlt o antes e o depois de cada fatia; fatia que ainda está com o "antes" (e com desenho
   mais velho que o giro) é pendência, e o próximo Salvar termina sem girar de novo as que já foram. */
const gpN = a => ((a % 360) + 360) % 360;
const gpR1 = a => Math.round(a * 10) / 10;
/* de -180 (fora) a 180 */
const gpVolta = g => { const v = gpR1(gpN(g)); return v > 180 ? gpR1(v - 360) : v; };
const gpIgual = (a, b) => Math.abs(((gpN(+a - +b) + 180) % 360) - 180) < 0.05;
const gpFimDe = (r0, r1) => { r0 = +r0; r1 = +r1; while (r1 <= r0) r1 += 360; return r1; };
/* um arco girado g graus; sem giro, os números ficam exatamente como estavam */
function gpGira(r0, r1, g) {
  if (!g) return [+r0, +r1];
  const um = a => { const v = gpR1(gpN(a + g)); return v >= 360 ? gpR1(v - 360) : v; }, n0 = um(+r0); let n1 = um(+r1);
  while (n1 <= n0) n1 = gpR1(n1 + 360); /* revisor 6: cada divisa é arredondada sozinha, para as vizinhas continuarem encostadas */
  return [n0, n1];
}
/* a fatia ficou para trás num giro que parou no meio? devolve o item de giroUlt */
function gpPende(t) {
  const p = pivo(PF.id), g = p && p.giroUlt, it = g && Array.isArray(g.itens) && g.itens.find(x => x.tal === t.id);
  if (!it || !t.pivoGeo || String(t.geoEm || '') !== String(it.ge || '')) return null; /* revisor 5: desenho mexido depois do giro (carimbo diferente do que o giro viu) não se refaz */
  return gpIgual(t.pivoGeo.rumo0, it.de0) && gpIgual(t.pivoGeo.rumo1, it.de1) && !(gpIgual(it.de0, it.para0) && gpIgual(it.de1, it.para1)) ? it : null;
}
/* revisor 3: o desativado com fatia deste pivô gira junto (a parte dele gira); senão voltaria atrás ao ser reativado */
const gpDesativados = () => D.talhoes.filter(t => !talhaoAtivo(t) && t.pivoGeo && t.pivoGeo.pivoId === PF.id);
const gpPendentes = () => pivSetores(PF.id).concat(gpDesativados()).filter(t => gpPende(t));
/* revisor 2: o que muda no pivô quando outro aparelho o salva ou liga uma parte */
const gpMarca = p => JSON.stringify([(p && p.editadoEm) || '', (p && p.giroUlt && p.giroUlt.em) || '', ((p && (p.partes || p.semTalhao)) || []).map(x => [x.k, +x.rumo0, +x.rumo1, x.tal || ''])]);
/* revisor 4: fatia com mais de um pedaço: o pedaço mais perto do centro é a fatia; os outros ficam como estão */
function gpOutros(t) {
  const an = Geo.decodifica(t.geo || ''); if (an.length < 2) return [];
  const m = an.map(r => r.reduce((s, q) => s + Geo.dist(PF.centro0, q), 0) / r.length), i = m.indexOf(Math.min.apply(null, m));
  return an.filter((r, k) => k !== i);
}
/* os ângulos de onde a fatia parte (os do giro anterior, se ele parou no meio) e os que o Salvar grava */
const gpBase = t => { const it = gpPende(t); return it ? [+it.para0, +it.para1] : [+t.pivoGeo.rumo0, +t.pivoGeo.rumo1]; };
const gpAng = t => { const b = gpBase(t); return gpGira(b[0], b[1], PF.giro || 0); };
const gpPartes = l => l.map(x => { const [rumo0, rumo1] = gpGira(x.rumo0, x.rumo1, PF.giro || 0); return Object.assign({}, x, { rumo0, rumo1 }); });
const gpTexto = g => 'girado ' + String(Math.abs(g)).replace('.', ',') + '° ' + (g > 0 ? 'no sentido do relógio' : 'ao contrário do relógio');
const gpNum = g => String(g || 0).replace('.', ',');
/* o campo: "2,5", "-3", "−0,1". Vazio ou só o sinal vale 0; fora de -180 a 180 é erro */
function gpLe(txt) {
  const s = String(txt).trim().replace('−', '-').replace(',', '.');
  if (s === '' || s === '-' || s === '+') return 0;
  if (!/^[+-]?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
  const v = +s; return Math.abs(v) <= 180 ? gpR1(v) : null;
}
/* quanto cada ponto de tela puxado vale, em graus, conforme a velocidade (pontos por milissegundo): devagar 0,02; rápido até 1,2 */
const gpGanho = v => { const t = Math.max(0, Math.min(1, (v - 0.08) / 1.5)); return 0.02 + 1.18 * t * t; };

/* ---------- a tela ---------- */
const gpCampoHTML = () => '<div class="fld"><span id="gp-lb">Giro (graus)</span><div class="gp-cx"><input class="inp" id="gp-g" inputmode="decimal" autocomplete="off" aria-labelledby="gp-lb" value="' + gpNum(PF.giro) + '"><button type="button" class="btn" id="gp-inv" aria-label="Inverter o sentido do giro" title="Inverter o sentido">±</button></div></div>';
/* um número novo (da faixa, do campo, do ±): redesenha as partes e acende o Salvar */
function gpMuda(g, doCampo) {
  if (afNovo() && Array.isArray(PF.cortes)) { const d = g - (PF.giro || 0); if (d) PF.cortes = PF.cortes.map(c => afN1(c + d)); } /* v0.7.23: no Novo pivô o giro gira as divisas direto */
  PF.giro = g; PF.giroRuim = false;
  const i = $('#gp-g'); if (i && !doCampo) i.value = gpNum(g);
  const v = $('#gp-v'); if (v) v.textContent = (g > 0 ? '+' : '') + gpNum(g) + '°';
  const fx = $('#gp-fx'); if (fx) { fx.setAttribute('aria-valuenow', g); fx.setAttribute('aria-valuetext', g ? gpTexto(g) : 'sem giro'); }
  GP.pinta();
}
const GP = { quadro: 0, pux: null, fecha: 0,
  /* redesenho no máximo uma vez por quadro (a faixa manda dezenas de valores por segundo) */
  pinta() { if (GP.quadro) return; GP.quadro = requestAnimationFrame(() => { GP.quadro = 0; if (!afPode() || !S.mapa || !$('#gp-fx')) return; if (!PF.cwEd) { PF.mexeu = true; prevPiv(); afSaida(); return; } /* v0.7.23: Novo pivô */ peMexeu(); if (PF.etapa === 2) { peDesenhaPartes(PF.cen); peMoveAlca(); peAlcasDiv(PF.cen); } peKv(); }); },
};
function gpLiga() {
  const i = $('#gp-g'), inv = $('#gp-inv');
  if (i) {
    i.oninput = () => { if (PF.salvando) { i.value = gpNum(PF.giro); return; } /* revisor 8 */ const v = gpLe(i.value); if (v === null) { PF.giroRuim = true; GP.pinta(); return; } gpMuda(v, true); };
    i.onblur = () => { if (!PF.giroRuim) i.value = gpNum(PF.giro); };
  }
  if (inv) inv.onclick = () => { if (PF.salvando) return; gpMuda(gpVolta(-(PF.giro || 0)) || 0); };
}
/* a faixa mora dentro da caixa do mapa, à direita; só aparece com o pivô fixo */
function gpFaixa() {
  const cx = $('#pvbox'); if (!cx || !afPode()) return; /* v0.7.23: também no Novo pivô */
  let fx = $('#gp-fx');
  if (!fx) {
    cx.style.height = '320px';
    fx = document.createElement('div'); fx.id = 'gp-fx'; fx.className = 'sobre gp-fx'; fx.tabIndex = 0;
    fx.setAttribute('role', 'slider'); fx.setAttribute('aria-label', 'Girar o pivô: puxe para cima ou para baixo'); fx.setAttribute('aria-orientation', 'vertical');
    fx.setAttribute('aria-valuemin', '-180'); fx.setAttribute('aria-valuemax', '180');
    fx.innerHTML = ico('girarD') + '<i id="gp-riscos"></i>' + ico('girarE');
    const v = document.createElement('output'); v.id = 'gp-v'; v.className = 'sobre gp-v';
    cx.appendChild(fx); cx.appendChild(v);
    let andou = 0;
    const rola = d => { andou += d; const r = $('#gp-riscos'); if (r) r.style.backgroundPositionY = (andou % 8) + 'px'; };
    /* v0.7.13: abre ao toque e fecha 1,5 s depois de soltar (ou de perder o foco do teclado) */
    const abre = () => { clearTimeout(GP.fecha); fx.classList.add('gp-ab'); };
    const fechaDepois = () => { clearTimeout(GP.fecha); GP.fecha = setTimeout(() => { if (!GP.pux && document.activeElement !== fx) fx.classList.remove('gp-ab'); }, 1500); };
    const solta = () => { if (!GP.pux) return; GP.pux = null; fx.classList.remove('on'); v.classList.remove('on'); fechaDepois(); };
    fx.addEventListener('focus', abre); fx.addEventListener('blur', fechaDepois);
    fx.addEventListener('pointerdown', e => {
      if (PF.salvando || e.button > 0) return; e.preventDefault(); e.stopPropagation();
      try { fx.setPointerCapture(e.pointerId); } catch (x) { /* sem captura: segue enquanto o ponteiro estiver na faixa */ }
      const al = afAlvo(); GP.pux = { id: e.pointerId, y: e.clientY, t: e.timeStamp, ac: afValor(al), v: 0, al }; abre(); fx.classList.add('on'); v.classList.add('on'); afSaida(al); /* v0.7.23: a faixa ajusta o que está escolhido (giro, divisa ou raio) */
    });
    fx.addEventListener('pointermove', e => {
      const s = GP.pux; if (!s || e.pointerId !== s.id) return; e.preventDefault();
      const dy = s.y - e.clientY, dt = Math.max(8, e.timeStamp - s.t); if (!dy) return; /* para cima é positivo */
      s.v = s.v * 0.4 + (Math.abs(dy) / dt) * 0.6; s.y = e.clientY; s.t = e.timeStamp; s.ac += dy * gpGanho(s.v) * (s.al === 'raio' ? 5 : 1); rola(-dy); /* raio: devagar 0,1 m, rápido até 6 m por ponto de tela */
      if (s.al === 'raio') { s.ac = Math.min(1000, Math.max(20, s.ac)); afRaio(s.ac); return; }
      if (s.al === 'div') { afPoeDiv(s.ac); const real = afValor('div'); if (Math.abs(((afN1(s.ac) - real + 540) % 360) - 180) > 0.15) s.ac = real; return; } /* presa na vizinha, a faixa não acumula além do limite */
      while (s.ac > 180) s.ac -= 360; while (s.ac <= -180) s.ac += 360;
      gpMuda(gpVolta(s.ac) || 0);
    });
    fx.addEventListener('pointerup', solta); fx.addEventListener('pointercancel', solta); fx.addEventListener('lostpointercapture', solta);
    /* teclado (PC): setas 0,1°; com Shift 1°; Page Up e Down 5°; Home volta a 0 */
    fx.addEventListener('keydown', e => {
      const passo = { ArrowUp: 0.1, ArrowRight: 0.1, ArrowDown: -0.1, ArrowLeft: -0.1, PageUp: 5, PageDown: -5 }[e.key];
      if (PF.salvando || (passo === undefined && e.key !== 'Home')) return; e.preventDefault(); e.stopPropagation();
      const al = afAlvo(); if (al !== 'giro') { if (passo !== undefined) afPoe(al, afValor(al) + passo * (e.shiftKey && Math.abs(passo) < 1 ? 10 : 1)); return; } /* v0.7.23: a divisa (graus) e o raio (metros) */
      gpMuda(e.key === 'Home' ? 0 : gpVolta((PF.giro || 0) + passo * (e.shiftKey && Math.abs(passo) < 1 ? 10 : 1)) || 0);
    });
  }
  const um = PF.cwEd && PF.etapa === 1; fx.hidden = um; const v = $('#gp-v'); if (v) v.hidden = um; /* v0.7.23: no Novo pivô a etapa 1 usa a faixa para o raio */
  afSaida();
}

