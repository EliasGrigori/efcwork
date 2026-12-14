/* ===== app.js ===== */
/* Monitoramento · app.js — eventos, início e ponto de integração. Prefixo: Mon.
   Standalone: abre sozinho no modo local (demonstração). No EFCwork: Monitoramento.iniciar({ fdb, usuario, serverTimestamp, raiz }). */
const Mon = { modoLocal: true, ponte: false, nuvem: false, lider: false, recusou: false };
let SAIDA = null; /* caixa de saída das visitas (saida.js) */
function fecharDDs(salvo) { $$('.dd.open').forEach(d => { if (d !== salvo && !(salvo && d.contains(salvo))) { d.classList.remove('open'); const i = layers.findIndex(f => f.dd === d); if (i >= 0) layers.splice(i, 1); } }); }
function setDD(id, v) {
  const cur = S.stack[S.stack.length - 1].t;
  if (id === 'camPor') { camGuarda(v); refGeral(); return; } /* v0.7.31 · ITEM 937 */
  if (id === 'evoAlvo') { S.evoAlvo = v; return; } /* v0.7.30 · ITEM 930 */
  if (id === 'scv') { SC.escopo = v; if (SC.sel >= 0) { SC.ruas[SC.sel].pv = v === 'p'; SC.mexeu = true; scDesenha(); } return; } /* v0.7.8: Ruas sem cultivo */
  if (id === 'cult') { S.cult = v; refGeral(); }
  else if (id === 'indG') { S.indG = v; if (cur === 'mapa') refGeral(); else if (cur === 'pivo') { desenhaPivo(); if (S.pvSel) $('#sh').innerHTML = resumoHTML(area(S.pvSel)); } }
  else if (id === 'indA') { S.indA = v; desenhaArea(); if (typeof S.pt === 'number') abrirPonto(S.pt); }
  else if (id === 'calor') { S.o.calor = v; desenhaArea(); }
  else if (id === 'viz') { S.viz = v; const a = S.A, dia = diaSel(); if (S.pt === 'res') abrirResumoArea(); else if (S.pt && dia) { const q = dia.pontos.find(x => x.i === S.pt); if (q) $('#ptb').innerHTML = indTab(q.v || {}, a); } }
  else if (id === 'modo') mudaModoTF(v);
  else if (id === 'estcat') { fazLeDados(); const eraPadrao = !TF.nome || TF.nome === estTipo(TF.cat)[1]; TF.cat = v; if (!TF.cant.length && !TF.eid) estTrocaForma(estTipo(v)[2]); if (eraPadrao) TF.nome = ''; tPasso(); } /* v0.6.7 revisor 3: com lugar marcado, o tipo não troca a forma sozinho */
  else if (id === 'estforma') { fazLeDados(); estTrocaForma(v); tPasso(); }
  else if (id === 'tpiv') { const pv = pivo(v); if (pv) { TF.pivoId = v; const [r0, r1] = setorLivre(pv); TF.r0 = r0; TF.r1 = r1; TF.mexeu = true; S.mapa.map.fitBounds(L.latLngBounds(Geo.fatia(pv.centro, pv.raioM, 0, 360)), { animate: false, padding: [40, 40] }); desenhoRender(); } }
  else if (/^pfcu\d+$/.test(id)) pfCultEscolhe(+id.slice(4), v);
  else if (id === 'pfpv') pcEscolhePivo(v); else if (/^pftal\d+$/.test(id)) pcTalEscolhe(+id.slice(5), v); else if (/^petr\d+$/.test(id)) peTroca(+id.slice(4), v); /* v0.7.23 */ else if (id === 'psl') pcLigarEscolhe(v); /* v0.7.3: pivô das áreas do Cwork */
  else if (id === 'pfdp' || id === 'pfdn') { PF.dv = PF.dv || {}; PF.dv[id === 'pfdp' ? 'id' : 'm'] = v; const a = $('#pf-dva'); if (a) a.innerHTML = ''; } /* v0.6.26: Dividir uma parte */ /* v0.6.25: a cultura de cada parte do pivô */
  else if (id === 'tcult') { const F = TF, w = $('#t-co-w'); /* v0.6.25 · revisor 13: o "pcult" do pivô saiu (cultura por parte) */ F.cultOutra = v === OUTRA_CULT; F.cult = F.cultOutra ? '' : v; escondeSuave(w, !F.cultOutra); if (F.cultOutra) setTimeout(() => { const i = w && w.querySelector('input'); if (i) i.focus(); }, 0); } /* v0.6.13 · ITEM 375 */
  else if (id === 'prgCult') { PRG.cult = v; prgRefaz(true); } else if (id === 'prgSit') { PRG.sit = v; prgRefaz(true); } else if (id === 'nloc') { NF.loc = v; NF.mexeu = true; } else if (id === 'pgc') { pgLe(); PG.cat = v; pgInds(); }
  else if (/^pgt\d+$/.test(id)) { pgLe(); PG.inds[+id.slice(3)].tipo = v; pgInds(); }
}
function abrirEscolher() {
  const g = $('#gsh'), L = linhasSemana(), ab = guardada();
  g.innerHTML = '<div class="top"><button class="ib" data-act="gfecha" aria-label="Fechar">' + ico('fecha') + '</button><h1>Monitorar<small>Escolha o talhão ou setor</small></h1></div><div id="gsh-aqui"></div><div class="lista">' + L.map(r => { const v = r.venc, w = r.e.nivel; return '<button class="row" data-act="monit" data-v="' + esc(r.a.id) + '">' + miniForma(r.a, Mapa.HEX[w] || Mapa.HEX.X) + '<div class="g"><b>' + esc(r.a.nome) + '</b><small>' + esc(r.a.cultura) + (r.a.pivoId && pivo(r.a.pivoId) ? ' · ' + esc(pivo(r.a.pivoId).nome) : '') + (ab && ab.areaId === r.a.id ? ' · visita em aberto' : '') + '</small></div><span style="font-size:12.5px;font-weight:600;color:' + (v < 0 ? 'var(--acr)' : 'var(--atx2)') + '">' + (r.e.visita ? prazoTxt(v) : 'sem visita') + '</span></button>'; }).join('') + '</div>';
  g.classList.add('open'); const f = () => g.classList.remove('open'); f.sheet = 'gsh'; layers.push(f);
  /* v0.6.29 · ITEM 469: no alto, o talhão onde a pessoa está */
  const ga = $('#gsh-aqui'), vez = (ga.dataset.vez = String(Date.now()));
  if (!navigator.geolocation || SO_PC()) return; /* revisor R8: o espaço do alto fica reservado enquanto procura, e a lista não pula */
  ga.innerHTML = '<div class="row aqui-n">' + ico('gps') + '<div class="g"><b>Procurando onde você está</b><small>O talhão em que você estiver aparece aqui</small></div></div>';
  posAgora(pos => { const el = $('#gsh-aqui'), a = areaOnde(pos); if (!el || el.dataset.vez !== vez || !g.classList.contains('open')) return;
    if (!a) { el.innerHTML = '<div class="row aqui-n">' + ico('gps') + '<div class="g"><b>Você não está em nenhum talhão</b><small>' + (pos ? 'Escolha abaixo' : 'Sem GPS bom agora: escolha abaixo') + '</small></div></div>'; return; }
    el.innerHTML = '<button class="row aqui" data-act="monit" data-v="' + esc(a.id) + '">' + ico('gps') + '<div class="g"><b>Você está no ' + esc(a.nome) + '</b><small>' + esc(a.cultura) + (a.pivoId && pivo(a.pivoId) ? ' · ' + esc(pivo(a.pivoId).nome) : '') + '</small></div><span class="aqui-b">Monitorar agora</span></button>'; });
}
let fotoCtx = null;
/* v0.5.0 · o número do indicador também pode ser digitado (17 folhas não precisam de 17 toques) */
document.addEventListener('input', e => { const t = e.target; if (!t.classList || !t.classList.contains('stp-n') || !M.cur) return; const x = indDe(t.dataset.i); if (!x) return; const n = parseInt(t.value.trim().replace(/^[^\d-]+/, ''), 10); M.cur.v[x.id] = isNaN(n) ? 0 : Math.max(0, Math.min(maxInd(x), n)); if (!isNaN(n) && n > maxInd(x)) t.value = M.cur.v[x.id]; });
/* o campo só é acertado quando a pessoa sai dele (1,5 vira 1; vazio vira 0), para não mexer no meio da digitação */
document.addEventListener('focusout', e => { const t = e.target; if (t.classList && t.classList.contains('stp-n') && M.cur) { const x = indDe(t.dataset.i); if (x) t.value = M.cur.v[x.id] || 0; } });
document.addEventListener('focusin', e => { if (e.target.classList && e.target.classList.contains('stp-n')) e.target.select(); });
/* v0.6.5 · M40-06: começar, continuar e descartar a visita passam por seLivre() (trava entre abas, telas2.js) */
function monitAcao(v) { const g = guardada(); if (g && g.deixada && g.areaId === v) { $('#gsh').classList.remove('open'); layers.length = 0; S.stack.push({ t: 'monitorar', p: { id: v, retomar: true } }); mostrar(1); return; } if (g && (g.pontos.length || g.deixada)) { $('#gsh').classList.remove('open'); layers.length = 0; ofereceRetomar(false, g.areaId !== v ? v : null); return; } $('#gsh').classList.remove('open'); layers.length = 0; S.stack.push({ t: 'monitorar', p: { id: v } }); mostrar(1); }
function retomaAcao() { const g = guardada(); voltar(); if (g) { layers.length = 0; S.stack.push({ t: 'monitorar', p: { id: g.areaId, retomar: true } }); mostrar(1); } }
function descartaOkAcao() { const outra = S.retOutra && area(S.retOutra); S.retOutra = null; limpaGuarda(); voltar(); avisoAberta(); toast('Visita descartada');
  /* v0.6.2 · M40-13: descartando para começar a de outra área, a outra começa */
  if (outra) { layers.length = 0; S.stack.push({ t: 'monitorar', p: { id: outra.id } }); mostrar(1); } }
function retomaAbAcao() { const g = guardada(); if (g) { layers.length = 0; S.stack.push({ t: 'monitorar', p: { id: g.areaId, retomar: true } }); mostrar(1); } else avisoAberta(); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-act]');
  /* v0.7.2: na nuvem, o que muda a fazenda toda é do Líder ou do Administrador (avisa antes de abrir) */
  if (t && !nvPodeFazenda() && (NV_ACOES_LIDER.indexOf(t.dataset.act) >= 0 || (t.dataset.act === 'go' && NV_TELAS_LIDER.indexOf(t.dataset.v) >= 0))) { e.preventDefault(); toast(NV_SO_LIDER_TXT); return; }
  if (!t) { if (!e.target.closest('.dd')) fecharDDs(); return; }
  const a = t.dataset.act, v = t.dataset.v;
  if (a === 'monit' || a === 'retoma' || a === 'retomaAb' || a === 'retDescartaOk' || a === 'euVai' || a === 'centra') Rumo.pedir(); /* v0.6.6: a bússola do iPhone só liga com permissão, pedida num toque */
  if (a === 'dd') { const d = t.closest('.dd'); if (d.classList.contains('open')) { [d].concat([...d.querySelectorAll('.dd.open')]).forEach(x => { x.classList.remove('open'); const i = layers.findIndex(f => f.dd === x); if (i >= 0) layers.splice(i, 1); }); } else { fecharDDs(d); d.classList.add('open'); const f = () => d.classList.remove('open'); f.dd = d; layers.push(f); } return; }
  if (a === 'ddsel') { const d = t.closest('.dd'); d.classList.remove('open'); const i = layers.findIndex(f => f.dd === d); if (i >= 0) layers.splice(i, 1); const b = d.querySelector('.ddb b'); if (b) b.textContent = t.textContent; d.querySelectorAll('.ddl>button').forEach(x => x.setAttribute('aria-selected', x === t)); setDD(t.dataset.id, t.dataset.v); return; }
  if (a === 'cabInfo') { cabAbre(t); return; } /* v0.7.25 · ITEM 877 */
  if (a === 'back' || a === 'fecha' || a === 'gfecha') { voltar(); return; }
  /* v0.6.2 · M40-01: a barra de baixo não sai de uma tela com coisa por salvar (visita, desenho) sem perguntar; com a trava, não faz nada */
  /* v0.6.5 · revisor A: o botão Sincronização no alto da visita (go) também passa pela pergunta; antes saía sem guardar e, ao voltar, a visita recomeçava do zero */
  if ((a === 'root' || a === 'mon' || a === 'go') && M.trava) return;
  if (a === 'root' || a === 'go' || (a === 'mon' && !SO_PC())) { const cur = S.stack[S.stack.length - 1];
    if (cur && cur.t === 'monitorar' && M.cur && layers.some(f => f.sheet === 'sh')) { toast('Salve ou feche o ponto antes de sair da visita'); return; } /* o ponto aberto não se perde */
    if (cur && cur.guard) { while (layers.length) layers.pop()(); if (cur.guard()) return; } }
  if (a === 'root') { root(v); return; } if (a === 'go') { if (v === 'ativ' && t.closest('#rail')) { if (S.stack[S.stack.length - 1].t === 'ativ') return; S.stack = [S.stack[0]]; } if (JAN_LAT.indexOf(v) >= 0 && S.stack[S.stack.length - 1].t === 'mais' && t.closest('.tela[data-s=mais]')) { if (!layers.length) janelaLat(v); return; } /* v0.7.19 */ go(v); return; } /* v0.6.31 · revisor 2: o botão da barra do PC não empilha Atividades sobre Atividades */
  if (a === 'tema' && temaDoCwork()) return; /* v0.6.23: dentro do Cwork, o tema é o do Cwork */
  if (a === 'tema') { S.tema = S.tema === 'claro' ? 'escuro' : 'claro'; document.documentElement.dataset.t = S.tema; try { localStorage.setItem('monitoramento-tema', S.tema); } catch (e) {} $$('[data-act=tema]').forEach(b => { b.innerHTML = ico(S.tema === 'claro' ? 'lua' : 'sol'); }); return; }
  if ((a === 'mon' || a === 'monit' || a === 'retomaAb') && SO_PC()) { toast('A visita é feita no celular, dentro da área'); return; }
  if (a === 'mon') { abrirEscolher(); return; }
  if (a === 'ldias') { if (t.dataset.i != null) escolheDias(+t.dataset.i); else mudaLimDias(+t.dataset.d); return; } /* v0.7.32: roleta */
  if (a === 'euVai') { euVai(); return; }
  if (a === 'cantoEu') { cantoEu(); return; }
  if (a === 'sw') { const id = t.dataset.id; if (id === 'atr') { S.atr = !S.atr; t.classList.toggle('on', S.atr); refGeral(); } else if (id === 'enc') { S.enc = !S.enc; t.classList.toggle('on', S.enc); refGeral(); } else if (id === 'fz') { S.fz = !S.fz; t.classList.toggle('on', S.fz); refGeral(); } else { S.o[id] = S.o[id] ? 0 : 1; if (id === 'cam') S.camManual = true; t.classList.toggle('on', !!S.o[id]); desenhaArea(); } return; }
  if (a === 'swl') { t.classList.toggle('on'); return; }
  if (a === 'abrir') { $('#gsh').classList.remove('open'); layers.length = 0; S.stack.push({ t: 'area', p: { id: v } }); mostrar(1); return; }
  if (a === 'monit') { seLivre(() => monitAcao(v)); return; }
  if (a === 'retoma') { seLivre(retomaAcao); return; }
  if (a === 'retomaAb') { seLivre(retomaAbAcao); return; }
  if (a === 'retDescarta') { seLivre(confirmaDescarte); return; }
  if (a === 'retDescartaOk') { seLivre(descartaOkAcao); return; }
  if (a === 'resumoA') { abrirResumoArea(); return; }
  /* v0.7.30 · ITENS 929 a 931: evolução, aplicação e chuva */
  if (a === 'evoApl') { evoAplForm(); return; } if (a === 'evoAplSalva') { evoAplSalva(); return; } if (a === 'evoAplVe') { evoAplVe(v); return; } if (a === 'evoAplTira') { evoAplTira(v); return; }
  if (a === 'arSalva') { arSalva(v); return; } if (a === 'arVolta') { arVolta(); return; } /* v0.7.34 · ITEM 952 */
  if (a === 'evoChuva') { evoChuvaForm(null, 'resumo'); return; } if (a === 'evoChuvaSalva') { evoChuvaSalva(v); return; } if (a === 'evoVolta') { evoVolta(); return; }
  if (a === 'ajuda') { ajAbre(); return; } /* v0.7.24 · ITEM 730 */
  if (a === 'pvVolta') { pvVolta(); return; } /* v0.7.24 · mapa fixo */
  /* v0.6.9 · ferramentas do mapa e baixar */
  if (a === 'medir') { medirLiga(); return; }
  if (a === 'medDesfaz') { MED.pts.pop(); medirRender(); return; }
  if (a === 'medLimpa') { MED.pts = []; medirRender(); return; }
  if (a === 'verTodos') { if (S.mapa) { fecharDDs(); if (talhoesPoly().length) enquadraTalhoes(S.mapa, true); else toast('Nenhum talhão desenhado no mapa'); } return; } /* v0.6.11 · ITEM 354 aprovado */
  if (a === 'haloPor') { if (!haloLe(true)) return; haloPorAbre(); return; } /* v0.6.11: ajuste do halo por área */
  if (a === 'haloPorSalva') { if (!haloPorLe()) return; if (HALO_RAS) { HALO.f1 = HALO_RAS.f1; HALO.f2 = HALO_RAS.f2; } guardaHalo(); desenhaHalos(); haloAbre(true); return; }
  if (a === 'haloPorVolta') { haloAbre(true); return; }
  if (a === 'haloAb') { haloAbre(); return; }
  if (a === 'haloMostra') { if (!haloLe()) return; HALO.on = true; guardaHalo(); voltar(); desenhaHalos(true); const n = haloAreas().length; toast(n ? 'Halos ligados em ' + (n === 1 ? '1 área' : n + ' áreas') : 'Nenhuma área no mapa com o filtro atual'); return; }
  if (a === 'haloDesliga') { HALO.on = false; guardaHalo(); voltar(); desenhaHalos(); toast('Halos desligados'); return; }
  if (a === 'haloBaixa') { if (!haloLe()) return; guardaHalo(); desenhaHalos(); /* revisor 3 */ const f = haloFeicoes(); if (!f.length) { toast('Nenhuma área no mapa com o filtro atual'); return; } entregaArq(f, 'halos ' + mNum(HALO.f1) + (HALO.f2 ? ' a ' + mNum(r1(HALO.f1 + HALO.f2)) : '') + ' m', v); return; }
  if (a === 'baixaFmt') { baixaFmt(v); return; }
  if (a === 'talBaixa') { const t = D.talhoes.find(x => x.id === v); if (t) baixarAbre('tal:' + v, 'Baixar o contorno de ' + (t.codigo || 'talhão')); return; }
  if (a === 'fzBaixa') { const e = fazItem(v); if (e) baixarAbre('est:' + v, v === 'fazenda' ? 'Baixar o contorno da fazenda' : 'Baixar: ' + (e.nome || estTipo(e.cat)[1]), true); return; }
  /* v0.6.10 · Atividades: aba, ordem da tabela, abrir a área no dia */
  if (a === 'atAba') { atAba(v); return; }
  if (a === 'atAbre') { $('#gsh').classList.remove('open'); layers.length = 0; S.stack.push({ t: 'area', p: { id: v, dia: t.dataset.d || null } }); mostrar(1); return; }
  if (a === 'fdia') { escolheDia(+v); return; } /* revisor 1: 'dia' é da Semana */
  if (a === 'swp') { S.oculto = S.oculto || {}; S.oculto[v] = !S.oculto[v]; t.classList.toggle('on', !S.oculto[v]); fechaShArea(); S.pt = null; desenhaArea(); return; }
  if (a === 'fotoG') { const dia = diaSel(), p = dia && dia.pontos.find(q => q.i === +v); if (!p) return; const pOrd = p.ordem != null ? p.ordem : p.i, x = indSelA(S.A), val = valPt(p, x.ind); const fv = p.fotos && p.fotos.length ? p.fotos[0] : p.fotoIds && p.fotoIds.length && typeof Fv !== 'undefined' ? Fv.naMemoria(p.fotoIds[0]) : null; /* v0.7.6 */ $('#fg').innerHTML = (fv ? '<img src="' + fv + '" alt="" style="max-width:min(92%,640px);max-height:70%;border-radius:10px">' : fotoSVG(val || 0, +v + S.A.id.length)) + '<div style="font-weight:600">' + esc(S.A.nome) + ' · ponto ' + pOrd + ' · ' + esc(x.ind.nome) + ': ' + esc(valTxt(val, x.ind)) + '</div>' + (fv ? '' : '<div style="font-size:12.5px;opacity:.75">Imagem ilustrativa da demonstração</div>') + '<button class="btn" style="margin-top:6px" data-act="fgfecha">Fechar</button>'; $('#fg').classList.add('on'); const f = () => $('#fg').classList.remove('on'); layers.push(f); return; }
  if (a === 'fgfecha') { voltar(); return; }
  /* monitorar */
  if (a === 'pausa') { pausaMon(); return; }
  if (a === 'travar') { travaMon(true); return; }
  if (a === 'copiaTeste') { copiaTeste(); return; }
  if (a === 'ptFica') { const x = $('#pt-desc'); if (x) x.remove(); return; } if (a === 'ptDescarta') { M.descOk = true; voltar(); return; } /* revisor R1 */
  if (a === 'favPr') { favTroca(v); const l = $('#pf-pr'); if (l && M.cur) { l.innerHTML = pragasPontoHTML(M.cur); entra(l); } return; } /* v0.7.42 */
  if (a === 'maisPragas') { M.maisAb = !M.maisAb; pfBody(); return; } if (a === 'naoOutras') { naoOutras(); return; } /* v0.6.30 · ITEM 466 */
  if (a === 'doDiaAbre') { doDiaAbre(); return; } if (a === 'doDiaMarca') { doDiaMarca(t); return; } if (a === 'doDiaOk') { doDiaOk(); return; }
  if (a === 'vibrar') { const on = !vibrarLigado(); vibrarMuda(on); t.classList.toggle('on', on); t.setAttribute('aria-checked', on); if (on) vibra(60); return; }
  /* v0.6.4 · cópia de segurança e bateria */
  if (a === 'copiaFaz') { copiaPelaSync(); return; }
  if (a === 'copiaAbre') { abrirCopia(); return; }
  if (a === 'copiaDevolve') { devolverCopia(); return; }
  if (a === 'cpTroca') { trocaCopia(); return; } /* v0.6.24 */
  if (a === 'copiaEnvia') { enviarCopia(); return; }
  if (a === 'batCopia') { batCopia(); return; }
  if (a === 'batOk') { batFecha(); return; }
  if (a === 'caixaTenta') { tentaCaixa(v); return; }
  if (a === 'deixaVisita') { deixarMon(); return; }
  if (a === 'centra') { M.seguir = true; if (M.pos) S.mapa.map.panTo(M.pos, { animate: !REDUZ_MOV() }); return; }
  if (a === 'marcar') { marcar(); return; }
  if (a === 'camera') { fotoCtx = M.cur ? 'ponto' : 'nota'; $('#camin').value = ''; $('#camin').click(); return; }
  if (a === 'est') { const antes = M.estadio, k = +v; M.estadio = k; M.estAbre = false; M.pontos.forEach(q => { delete q.estadio; }); pfBody(); entra($('#pf-est')); guardaMon(true); /* v0.7.36 · ITEM 965: o estádio é da visita e vale para todos os pontos; guarda já */
    if (antes !== k && M.pontos.length) toast('Estádio da área: ' + ESTADIOS[k][1] + '. Vale também para ' + (M.pontos.length === 1 ? 'o ponto já marcado' : 'os ' + M.pontos.length + ' pontos já marcados'));
    return; }
  if (a === 'estTroca') { M.estAbre = true; pfBody(); entra($('#pf-est')); return; } /* regra de fluidez: a troca entra com o movimento do app (150 ms) */
  if (a === 'mv') { const x = indDe(t.dataset.i); M.cur.v[x.id] = Math.max(0, Math.min(maxInd(x), (M.cur.v[x.id] || 0) + +t.dataset.d)); pfBody(); return; }
  if (a === 'pres') { const x = indDe(t.dataset.i); M.cur.v[x.id] = +t.dataset.v ? 1 : 0; t.parentNode.querySelectorAll('button').forEach(b => { const on = b === t; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); return; }
  if (a === 'salvarPt') { if (Date.now() - (M.tAbriu || 0) < 320) return; salvarPonto(); return; } /* v0.6.15 · Grok (teste da v0.6.14, passo 13): toque duplo em Marcar ponto salvava um ponto vazio */
  /* v0.6.15 · Nada encontrado, Não olhei e Amostragem */
  if (a === 'nadaEnc') { if (Date.now() - (M.tAbriu || 0) < 320) return; nadaEncontrado(false); return; } if (a === 'nadaOk') { nadaEncontrado(true); return; } if (a === 'nadaVolta') { const f = $('#nada'); if (f) { f.outerHTML = nadaHTML(); entra($('#nada')); } return; }
  if (a === 'naoAv') { naoAvaliar(v); return; }
  if (a === 'amPasso') { amosPasso(t.dataset.k, +t.dataset.d); return; }
  if (a === 'fim') { finalizar(); return; }
  if (a === 'salvaVisita') { salvarVisita(); return; }
  if (a === 'descartaVisita') { confirmaDescarteVisita(); return; }
  if (a === 'descartaVisitaOk') { if (M.salvando) return; M.salvo = true; limpaGuarda(); layers.length = 0; S.stack[S.stack.length - 1].guard = null; S.stack.pop(); mostrar(-1); return; }
  if (a === 'dia') { S.dsel = S.dsel === +v ? -1 : +v; $$('.sem .cols button').forEach((b, i) => b.classList.toggle('on', i === S.dsel)); semRef(); return; }
  if (a === 'novaNota') { formNota(); return; }
  if (a === 'salvaNota') { salvarNota(); return; }
  if (a === 'onoff') { DB.online.set(!DB.online.get()); const s = $('.tela[data-s=sync]'); if (s) { s.querySelector('.sw2').classList.toggle('on', DB.online.get()); } refFila(); if (DB.online.get()) SAIDA.reenviar().then(() => { if ($('.tela[data-s=sync]')) refCaixa(); }); return; } /* M60-05 */
  if (a === 'pn') { mudaNPiv(+t.dataset.d); return; }
  if (a === 'talAb') { talEscolhe(v); return; }
  if (a === 'pcIr') { pcIr(v); return; } if (a === 'psAb') { pcLigarAbre(v); return; } if (a === 'psLiga') { pcLigarOk(); return; } /* v0.7.4 */
  if (a === 'talSem') { go('semc', { id: v }); return; } /* v0.6.12 */
  if (a === 'scDesfaz') { scDesfaz(); return; } if (a === 'scApaga') { scApaga(); return; } if (a === 'scNova') { scNova(); return; } if (a === 'scSalva') { scSalva(); return; }
  if (a === 'talMarca') { go('tal', { id: v }); return; }
  if (a === 'lpSel') { lpSel(t); return; } if (a === 'lpDes') { lpDes(t); return; } if (a === 'lpApaga') { lpApaga(); return; } if (a === 'lpApagaOk') { lpApagaOk(); return; } if (a === 'lpDemo') { lpDemo(); return; } if (a === 'lpDemoOk') { lpDemoOk(); return; } if (a === 'lpCwork') { lpCwork(); return; } /* v0.7.10 */
  if (a === 'desTenta') { desTenta(v); return; } if (a === 'desMarca') { desMarca(t); return; } if (a === 'desManda') { desManda(); return; } /* v0.7.7 */
  if (a === 'arcoPivo') { arcoPivoAplica(v); return; } if (a === 'arcoReto') { if (!t.classList.contains('des')) arcoRetoAplica(); return; } /* v0.6.17 · lado em curva */
  if (a === 'pivEdita') { if (Mon.ponte && !pePode()) { toast(NV_SO_LIDER_TXT); return; } go('piv', { id: v }); return; } /* v0.7.9 */ if (a === 'cantoApaga') { if (!t.classList.contains('des')) cantoApaga(); return; } /* v0.6.16 */
  if (a === 'impSel') { voltar(); usaImportado(+v); return; }
  if (a === 'usaGps') { if (!navigator.geolocation) { toast('Este aparelho não tem GPS'); return; } navigator.geolocation.getCurrentPosition(p => { S.mapa.map.setView([p.coords.latitude, p.coords.longitude], 16); }, () => toast('Sem GPS agora'), { enableHighAccuracy: true, timeout: 15000 }); return; }
  if (a === 'salvaPiv') { if (t.classList.contains('des')) return; salvarPivo(); return; }
  if (a === 'pfDiv') { pivDivAlterna(); return; } /* v0.6.18 */ if (a === 'pfFixa') { if (!t.classList.contains('des')) pfFixa(); return; } if (a === 'pfSolta') { pfSolta(); return; } if (a === 'pfDivide') { if (!t.classList.contains('des')) pfDivAbre(); else toast('O pivô já tem ' + PF.n + ' partes: o limite é ' + PF_MAX); return; } if (a === 'pfDivOk') { pfDivOk(); return; } if (a === 'pfDivDesfaz') { pfDivDesfaz(); return; } /* v0.6.26 */ if (a === 'desRetoma') { desRetoma(); return; } if (a === 'desDescarta') { desDescarta(); return; } /* v0.6.27 */ if (a === 'pfCancela') { PF.sair = true; voltar(); PF.sair = false; return; } /* v0.6.25: Cancelar sai do cadastro (com pergunta); o Esc volta uma etapa */
  if (a === 'tprox') {
    if (TF.passo === 0 && ehEst()) { fazLeDados(); const er = fazVal(); if (er) { $('#t-av').innerHTML = '<div class="aviso D">' + esc(er) + '</div>'; return; } }
    else if (TF.passo === 0) { tLeDados(); const er = tVal(); if (er) { $('#t-av').innerHTML = '<div class="aviso D">' + esc(er) + '</div>'; return; } }
    if (TF.passo === 1 && (TF.cant.length < minPontos() || cruzaTF())) return; /* v0.6.16: lados cruzados não seguem */ if (TF.andando) caminhar(); TF.passo++; tPasso(); return;
  }
  if (a === 'tant') { if (TF.andando) caminhar(); TF.passo--; tPasso(); return; }
  if (a === 'desfaz') { if (TF.modo !== 'andar' && TF.pilha && TF.pilha.length) desfazTF(); else if (TF.cant.length) { TF.arcos = Edita.arcosApaga(TF.arcos, TF.cant.length - 1, TF.cant.length); TF.cant.pop(); TF.mexeu = true; } /* revisor 3: as curvas acompanham */ desenhoRender(); return; } /* v0.6.16: desfaz a última mudança (canto, meio, apagar, mover, girar) */
  if (a === 'marcaC') { if (TF.modo === 'andar') { caminhar(); return; } if (TF.modo === 'arquivo') { $('#tarq').click(); return; } const c = S.mapa.sob($('#mira')); /* v0.7.3: o ponto debaixo da mira desenhada */ fotoTF(); TF.arcos = Edita.arcosInsere(TF.arcos, TF.cant.length); TF.cant.push([c[0], c[1]]); /* v0.6.17 · revisor 1 */ TF.mexeu = true; if (soPonto()) TF.fonte = 'cantos'; desenhoRender(); return; }
  if (a === 'salvaTal') { if (ehEst()) salvarEstrutura(); else salvarTalhao(); return; }
  /* v0.6.7 · Fazenda */
  if (a === 'fzAb') { fazEscolhe(v); return; }
  if (a === 'fzContorno') { go('tal', { alvo: 'fazenda' }); return; }
  if (a === 'fzNova') { go('tal', { alvo: 'estrutura' }); return; }
  if (a === 'fzEdita') { voltar(); go('tal', v === 'fazenda' ? { alvo: 'fazenda' } : { alvo: 'estrutura', eid: v }); return; }
  if (a === 'fzOp') { fazOpcoes(v, true); return; }
  if (a === 'fzApaga') { fazApaga(v); return; }
  if (a === 'fzApagaOk') { fazApaga(v, true); return; }
  if (a === 'descarta') { layers.length = 0; S.stack[S.stack.length - 1].guard = null; S.stack.pop(); mostrar(-1); return; }
  if (a === 'ptipo') { const nm = $('#pf-nome'), ant = arSugestao(FX.tipo); FX.tipo = v; $$('.pfsel').forEach(b => b.classList.toggle('on', b === t)); if (nm && (!nm.value.trim() || nm.value.trim() === ant)) nm.value = arSugestao(v); const md = $('#pf-mod'); if (md) md.hidden = v !== 'Armadilha'; return; } /* v0.7.34: o nome sugerido segue o tipo (se a pessoa não escreveu outro) */
  if (a === 'salvaFixo') { nvGrava('fixos', Object.assign({ tipo: FX.tipo, nome: $('#pf-nome').value.trim() || 'Ponto', pos: FX.tmp }, FX.tipo === 'Armadilha' ? { modelo: (FX.modelo = ($('#pf-modelo') || {}).value || AR_MODELOS[0]) } : {}), 'Ponto fixo ' + ($('#pf-nome').value || '')).catch(() => toast('O ponto fixo não foi guardado: tente de novo')); voltar(); S.mapa.fixos(D.fixos, iconeFixo, PFX_TOCA); toast('Ponto fixo salvo'); return; }
  if (a === 'novaPraga') { formPraga(); return; }
  if (a === 'prgEd') { const pg = D.pragas.find(x => x.id === v); if (pg) formPraga(pg); return; } if (a === 'prgFoto') { prgFoto(v); return; } if (a === 'prgFotoTira') { prgFotoTira(v); return; } /* v0.6.13 */
  if (a === 'pgCult') { pgCultTroca(v); return; } if (a === 'pgCultMais') { PG.todasC = true; const w = $('#pg-cs'); if (w) { w.parentNode.outerHTML = pgCultHTML(); entra($('#pg-cs')); } return; } if (a === 'catAbre') { catAbre(); return; } if (a === 'catCult') { catCultura(v); return; } if (a === 'catTg') { catTroca(+v); return; }
  if (a === 'catTodas') { if (!t.classList.contains('des')) catTodas(); return; } if (a === 'catAdd') { if (!t.classList.contains('des')) catAdiciona(); return; }
  if (a === 'pgMais') { pgLe(); PG.inds.push({ nome: '', tipo: 'media', unidade: '', base: '', c: '', d: '' }); pgInds(); return; }
  if (a === 'pgTira') { pgLe(); PG.inds.splice(+v, 1); pgInds(); return; }
  if (a === 'salvaPraga') { if (t.classList.contains('des')) return; salvarPraga(); return; }
  if (a === 'prgAb') { abrirPraga(v); return; }
  /* v0.6.14 · ITENS 382 a 386: histórico, conferida, sem limite e importar */
  if (a === 'prgHist') { abrirHist(v); return; } if (a === 'prgConf') { prgConfere(v); return; } if (a === 'prgSemLim') { prgSemLim(v); return; }
  if (a === 'impAbre') { impAbre(); return; } if (a === 'impGrava') { if (!t.classList.contains('des')) impGrava(); return; }
});
$('#camin').addEventListener('change', async ev => {
  const f = ev.target.files && ev.target.files[0]; if (!f) return;
  try { const d = await Fotos.reduzir(f); if (fotoCtx === 'ponto' && M.cur) { M.cur.fotos.push(d); pfBody(); toast('Foto guardada (' + Fotos.kb(d) + ' KB)'); } else if (fotoCtx === 'nota') { NF.fotos.push(d); const fx = $('#n-fx'); if (fx) fx.insertAdjacentHTML('afterbegin', '<div class="ft"><img src="' + d + '" alt="" style="width:100%;height:100%;object-fit:cover"></div>'); toast('Foto guardada (' + Fotos.kb(d) + ' KB)'); } } catch (e) { toast('Não consegui ler esta foto'); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') { e.preventDefault(); if (M.trava || BATV.tela) return; voltar(); } });
let _rt; window.addEventListener('resize', () => { clearTimeout(_rt); _rt = setTimeout(() => { if (S.mapa) S.mapa.map.invalidateSize(); }, 120); });

/* atualização das telas quando os dados mudam */
function refTela(n) {
  const cur = S.stack[S.stack.length - 1]; if (!cur) return;
  if (cur.t === 'tals') { refTals(); return; }
  if (cur.t === 'faz') { refFaz(); return; }
  if (cur.t === 'talDet' && (n === 'talhoes' || n === 'pivos')) { const old = $('.tela[data-s=talDet]'); if (!old) return; if (S.mapa) { try { S.mapa.destroy(); } catch (e) {} S.mapa = null; } const el = document.createElement('div'); el.innerHTML = T.talDet(cur.p || {}); const nn = el.firstElementChild; nn.style.animation = 'none'; old.replaceWith(nn); I.talDet(nn, cur.p || {}); return; }
  if (cur.t === 'ativ') { refAtiv(); return; } /* v0.6.10 */
  if (cur.t === 'area' && (n === 'aplicacoes' || n === 'chuva' || n === 'fixos')) { const e = $('#evo'); if (e && S.A) { const x = indSelA(S.A); e.outerHTML = evoCard(S.A, x); } if (n !== 'fixos') return; } /* v0.7.30 */
  if (cur.t === 'mapa') refGeral(); else if (cur.t === 'pivo' && S.mapa) desenhaPivo(); else if (cur.t === 'area' && S.mapa) refArea();
  else if (cur.t === 'semana') { semRef(); /* v0.7.26: a lista, o resumo e o mapa */ } else if (cur.t === 'notas') { const nl = $('#nl'); if (nl) nl.innerHTML = notasLista(); } else if (cur.t === 'prg') { if (!document.activeElement || document.activeElement.id !== 'prg-b') prgFiltroRefaz(); prgRefaz(); } /* v0.6.13: o filtro de cultura acompanha o cadastro */
}
async function iniciar(op) {
  op = op || {}; const nv = op.fdb ? null : nvDaPorta(op.ponte); /* v0.7.2: Cwork novo, a porta grava na nuvem */
  Mon.nuvem = !!nv; Mon.lider = !!op.lider; Mon.modoLocal = !op.fdb && !nv; Mon.ponte = !!op.ponte; Mon.op = op;
  Mon.desenho = !!nv && desDaPorta(op.ponte); Mon.desenha = Mon.desenho && op.desenha === true; /* v0.7.7: o desenho dos talhões na nuvem (Cwork v0.6.73) */ nvMarcaTela(); desMarcaTela();
  DB = Dados.criar(op.fdb ? { fdb: op.fdb, serverTimestamp: op.serverTimestamp } : { ponte: op.ponte || null, nuvem: nv, aoRecusar: nvRecusou, aoAceitar: nvAceitou, uid: op.uid || '', aoAtrasar: () => toast('Os talhões do Cwork ainda não chegaram. Confira a internet: eles aparecem assim que chegarem.'), podeDesenhar: Mon.desenha, quem: op.usuario || '', aoDesenho: () => refDes(), aoRecusarDesenho: desRecusou, guarda: Dados.guardaIDB(op.banco || Dados.BANCO_LOCAL) /* v0.5.0: demonstração nova; v0.6.24: nome fixo (ITEM 453) */ });
  if (op.usuario) D.cfg.usuario = op.usuario;
  /* v0.6.24 · ITEM 452: "como novo" = a demonstração acabou de nascer neste aparelho e nada foi gravado depois (ao abrir uma cópia, a troca já vem ligada) */
  if (Mon.modoLocal && !Mon.ponte) { const semeou = await Seed.aplicar(DB, hojeStr()); try { if (semeou) localStorage.setItem(CEL_NOVO, '1'); } catch (e) {} DB.quandoMudar(() => { try { localStorage.removeItem(CEL_NOVO); } catch (e) {} }); }
  await Promise.all(Dados.COLECOES.map(n => new Promise(res => { let primeiro = true; DB.col(n).watch(l => { if (n === 'config') { const g = l.find(x => x.id === 'geral'); D.cfg = Object.assign({}, g || {}, op.usuario ? { usuario: op.usuario } : {}); D.cfgTem = !!g; /* v0.7.2: nvCfg */ } else if (n === 'talhoes' || n === 'pivos') { D[n] = l; D.areas = areasDeTalhoes(D.talhoes); D.encerradas = areasEncerradas(D.talhoes); D.pousio = pcPousioTodo(); if (Mon.ponte) setTimeout(pcAutoLiga, 0); /* v0.6.25 · v0.7.4: com as partes do pivô sem talhão */ } /* v0.6.12: o centro do pivô muda a área dos setores */ else D[n] = l; if (n === 'pragas' || n === 'historico') Hist.liga(D.pragas, D.historico); /* v0.6.14 · ITEM 382: cada indicador sabe o que valia em cada data */ if (primeiro) { primeiro = false; res(); } else refTela(n); }); })));
  DB.fila.watch(refFila);
  $('#nav').innerHTML = navHTML(); $('#rail').innerHTML = railHTML(); root('mapa'); if (Mon.ponte) setTimeout(pcOuveAlvo, 300); /* v0.7.5 */ tiraAbertura(); setTimeout(async () => { try { await ofereceRetomar(true); } finally { setTimeout(() => ofereceDesenho(), 600); } }, 400); /* v0.6.27 · ITEM 438: o desenho depois da visita (revisor 4) */
  /* caixa de saída: o que ficou sem confirmação (sem sinal, app fechado, nuvem recusou) é enviado de novo, com o mesmo número */
  const gs = Saida.guardaIDB(op.fdb ? 'monitoramento-caixa-nuvem' : (op.banco || Dados.BANCO_LOCAL) + '-caixa');
  SAIDA = Saida.criar({ db: DB, guarda: gs || Saida.memoria(), saiu: () => refCaixa() });
  /* v0.7.5: o que a v0.7.2 deixou na caixa com as fotos dentro é separado antes de mandar de novo */
  (Mon.nuvem ? Fv.migraCaixa().catch(() => 0) : Promise.resolve(0)).then(() => SAIDA.reenviar()).then(() => refCaixa());
  if (Mon.nuvem) setTimeout(() => { nvSobeCelular(op.banco).catch(e => console.warn('subir', e)); }, 1500); /* v0.7.2: o que estava só neste celular sobe uma vez */
  if (Mon.desenha) setTimeout(desAvisaAntigos, 2600); /* v0.7.7: os desenhos de antes, só neste celular: o Líder escolhe quais sobem */
  /* v0.4.1 · pede ao navegador para não apagar sozinho o que está guardado (visitas em aberto e caixa) quando o celular fica sem espaço */
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persisted().then(j => { if (!j) navigator.storage.persist().catch(() => {}); }).catch(() => {}); } catch (e) {}
  /* manda de novo quando o sinal volta; e o aviso do mapa acompanha o que outra aba guardou */
  window.addEventListener('online', () => { refFila(); SAIDA.reenviar().then(refCaixa); if (Mon.desenha) desTentaTodos(); });
  window.addEventListener('offline', () => refFila());
  window.addEventListener('storage', ev => { if (ev.key === GUARDA) avisoAberta(); });
  /* v0.6.4 · cópia de segurança: arquivo escolhido em "Abrir uma cópia"; regra da bateria (só onde o navegador informa) */
  $('#copin').addEventListener('change', ev => copiaEscolhida(ev.target.files && ev.target.files[0]));
  DB.fila.watch(() => { if (BATV.tela) batAvalia(); }); batLigar();
}
window.Monitoramento = { iniciar, versao: typeof VERSAO !== 'undefined' ? VERSAO : '', _estado: { S, D, M, TF } };
/* v0.7.0 · a Ligação: aberto dentro do Cwork (quadro do mesmo site), pergunta pela porta quem entrou, igual ao Vértice.
   Com alguém que pode: os talhões do Cwork e um banco do aparelho só desta pessoa (separado da demonstração).
   Porta sem ninguém: pede para entrar no Cwork. Sem porta (aberto sozinho): a demonstração de sempre. */
const portaCwork = () => { try { return (window.parent !== window && window.parent.CworkPonteMonitoramento) || null; } catch (e) { return null; } };
const uidPorta = pc => { try { const u = pc.usuario(); return u && u.uid ? { uid: String(u.uid), nome: String(u.nome || ''), lider: u.lider === true, desenha: u.desenha === true, adm: u.adm === true } : null; } catch (e) { return null; } };
/* v0.7.1 · a abertura da família sai quando o app está pronto (some em 250 ms; se o app ficou pronto antes, o movimento é pulado) */
function tiraAbertura() { const ab = document.getElementById('ab'); if (!ab) return; ab.classList.add('sai'); setTimeout(() => ab.remove(), REDUZ_MOV() ? 0 : 250); }
function semCwork(txt) { tiraAbertura(); $('#app').innerHTML = '<div style="flex:1;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:var(--atx2);grid-column:1/-1">' + esc(txt) + '</div>'; }
/* revisor 4: num quadro do Cwork (mesmo site, em /efcwork/) sem a porta = Cwork antigo guardado no aparelho: não abre a demonstração lá dentro */
const noCworkAntigo = () => { try { return window.parent !== window && /\/efcwork\/(index\.html)?$/.test(window.parent.location.pathname); } catch (e) { return false; } };
function abrir() {
  const pc = portaCwork(); if (!pc) return noCworkAntigo() ? semCwork('Atualize o Cwork para abrir o Monitoramento: feche e abra o Cwork de novo.') : iniciar();
  const u = uidPorta(pc); if (!u) { semCwork('Entre no Cwork para abrir o Monitoramento.'); setInterval(() => { if (uidPorta(pc)) location.reload(); }, 3000); return; } /* revisor 10: quando a pessoa entra, abre sozinho */
  iniciar({ ponte: pc, usuario: u.nome, lider: u.lider, desenha: u.desenha, adm: u.adm === true, uid: u.uid, banco: 'monitoramento-cwork-' + u.uid.replace(/[^\w-]/g, '') });
  /* trocou a pessoa no Cwork (ou saiu) sem fechar a janela: abre de novo, com o banco de quem entrou */
  setInterval(() => { const n = uidPorta(pc); if (!n || n.uid !== u.uid || n.lider !== u.lider || n.desenha !== u.desenha) location.reload(); }, 3000); /* v0.7.2: virou ou deixou de ser Líder · v0.7.7: ou deixou de poder desenhar */
}
if (!window.MONITORAMENTO_MANUAL) abrir();

