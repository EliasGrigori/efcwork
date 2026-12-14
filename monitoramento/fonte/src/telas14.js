/* ===== telas14.js ===== */
/* Monitoramento · telas14.js — v0.6.18 · estradas no pivô (pedido do ITEM 403; respostas do dono de 29/11, 21h38).
   No editor do pivô inteiro:
   - "Estradas nas divisas": liga e desliga; ao ligar, 6 m (regra 13), editável; gravado no pivô (divisaM) com histórico (divisaHist, regra 16).
   - v0.6.25: os "hectares do contrato" e o "Ajustar as divisas aos contratos" saíram (dono, 30/11, 17h59): vale o hectare digitado
     em cada parte, gravado no próprio talhão (telas12, pivPartesSalva).
   As estradas livres do pivô são riscadas no "Sem cultivo" de qualquer setor (telas8: "A rua vale para o pivô inteiro"). */
const r6p = p => [+p[0].toFixed(6), +p[1].toFixed(6)];
/* o que entra no editor do pivô além do centro, do raio e das divisas */
function pivExtrasCarrega(pv, ss) { Object.assign(PF, { divM: +pv.divisaM > 0 ? +pv.divisaM : 0, divM0: +pv.divisaM > 0 ? +pv.divisaM : 0, divLarg: +pv.divisaM > 0 ? +pv.divisaM : ESTRADA_M, divRuim: false }); }
/* v0.6.25: os hectares do contrato e o "Ajustar as divisas aos contratos" saíram (pedido do dono, 30/11, 17h59): vale o hectare digitado em cada parte */
function pivExtrasHTML() {
  if (!PF.id) return '';
  const on = PF.divM > 0;
  return '<div class="lin" style="align-items:flex-end"><div class="fld" style="flex:1"><span>Estradas nas divisas</span><button class="btn" data-act="pfDiv" aria-pressed="' + on + '">' + ico(on ? 'check' : 'retang') + (on ? 'Com estrada' : 'Sem estrada') + '</button></div>' + /* o botão e o campo na mesma linha */
    '<label class="fld" id="pf-dlw" style="flex:1' + (on ? '' : ';visibility:hidden') + '"><span>Largura (m)</span><input class="inp" id="pf-dl" inputmode="decimal" aria-label="Largura da estrada nas divisas (m)" value="' + esc(String(Math.round((on ? PF.divM : PF.divLarg) * 10) / 10).replace('.', ',')) + '"></label></div>';
}
/* liga os campos novos (chamado depois de montar a tela) */
function pivExtrasLiga() {
  const dl = $('#pf-dl'); if (dl) dl.oninput = () => { const v = numBR(dl.value); PF.mexeu = true; if (v >= 2 && v <= 50) { PF.divRuim = false; PF.divM = Math.round(v * 10) / 10; PF.divLarg = PF.divM; } else PF.divRuim = true; prevPiv(); }; /* revisor 3: fora de 2 a 50 m avisa e não deixa salvar */
}
function pivDivAlterna() {
  PF.divM = PF.divM > 0 ? 0 : PF.divLarg || ESTRADA_M; PF.mexeu = true; PF.divRuim = false; const b = $('[data-act=pfDiv]'), w = $('#pf-dlw'), dl = $('#pf-dl');
  if (b) { b.setAttribute('aria-pressed', String(PF.divM > 0)); b.innerHTML = ico(PF.divM > 0 ? 'check' : 'retang') + (PF.divM > 0 ? 'Com estrada' : 'Sem estrada'); }
  if (w) w.style.visibility = PF.divM > 0 ? '' : 'hidden'; if (dl && PF.divM > 0) dl.value = String(PF.divM).replace('.', ','); prevPiv();
}
/* gravar: a largura das estradas nas divisas (com histórico) */
function pivExtrasSalva(quem, agora) {
  const pv = pivo(PF.id); if (!pv) return;
  if (PF.divM !== PF.divM0) Promise.resolve(DB.col('pivos').update(PF.id, { divisaM: PF.divM || 0, divisaHist: (Array.isArray(pv.divisaHist) ? pv.divisaHist : []).concat([{ em: agora, quem, antes: PF.divM0 || 0, depois: PF.divM || 0 }]) }, 'Estradas do ' + PF.nome)).catch(() => toast('Não deu para salvar as estradas nas divisas'));
}
/* as partes sem cultivo de cada área no mapa do editor (estradas e centro), escuras por cima */
function pivSemCultDesenha(m, cen, partes) {
  if (!PF.id) return; const pv = pivo(PF.id); if (!pv) return; const R = PF.raio || 1;
  partes.forEach((q, k) => { const t = D.talhoes.find(x => x.id === PF.setIds[k]), ruas = (t ? Cultivo.ruasDe(t) : []).concat(Cultivo.ruasDoPivo(pv), PF.divM > 0 ? Cultivo.divisas(cen, R, q.rumo0, q.rumo1, PF.divM) : []), cn = +pv.centroM > 0 ? { c: cen, r: +pv.centroM } : null;
    if (!ruas.length && !cn) return; const u = Cultivo.util([q.poly], ruas, cn); (u ? u.fora : []).forEach(f => L.polygon(f, { color: '#fff', weight: 1, dashArray: '3 4', fillColor: '#2b2a25', fillOpacity: .62, interactive: false }).addTo(m.grupo)); });
}

