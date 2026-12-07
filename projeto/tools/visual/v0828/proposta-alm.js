/* MAQUETE da varredura versão 2 · Almoxarifado (ITENS 828 a 840). Só nas fotos da página de aprovação; NÃO entra no app.
   pcAlm(['828a','829',...]) liga os itens; um observador refaz as trocas depois de cada desenho da tela. */
(function () {
  let LIG = [];
  const tem = k => LIG.indexOf(k) >= 0;
  const ENG = 'M4.2 4.2l2.1 2.1';
  const MED = '<path d="M3.5 17a8.5 8.5 0 1 1 17 0"/><path d="M12 17l4.2-5"/><circle cx="12" cy="17" r="1.3"/><path d="M6.2 11.4l1 .7M12 8.6v1.3M17.8 11.4l-1 .7"/>';
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;
  const linhaHTML = (rot, val, c, tt) => '<div class="' + (c || '') + (tt ? ' ci-tt' : '') + (val ? '' : ' ci-tx') + '"><span>' + esc(rot) + '</span>' + (val ? '<b class="num">' + esc(val) + '</b>' : '') + '</div>';
  function painelPn(pn) {
    if (pn.dataset.pa) return; const r = alResumo(), cal = r.calV + r.calA;
    pn.innerHTML = linhaHTML(dataLonga(), '') + linhaHTML('Itens ativos', String(r.at.length)) + linhaHTML('Pedem atenção', String(r.aten.length), r.aten.length ? 'wa' : '') +
      linhaHTML('Calibrações vencidas ou a vencer', String(cal), r.calV ? 'cr' : cal ? 'wa' : '') + linhaHTML('Valor em estoque', brl(r.val), '', true);
    pn.dataset.pa = 1;
  }
  function calPn(pn) {
    if (pn.dataset.pa) return; const v = S.almEq.filter(e => ['vencida', 'sem'].indexOf(eqCalSit(e)) >= 0).length, a = S.almEq.filter(e => eqCalSit(e) === 'avencer').length, ab = cbAbertas().length;
    const emSol = {}; cbAbertas().forEach(c => (c.itens || []).forEach(i => { if (!i.aplicado) emSol[i.equipId] = 1; }));
    const fora = S.almEq.filter(e => ['vencida', 'sem', 'avencer'].indexOf(eqCalSit(e)) >= 0 && !emSol[e.id]).length;
    pn.innerHTML = linhaHTML('Vencidas ou sem calibração', String(v), v ? 'cr' : '') + linhaHTML('A vencer em 60 dias', String(a), a ? 'wa' : '') + linhaHTML('Solicitações em andamento', String(ab)) +
      linhaHTML('Precisam e não estão em solicitação', String(fora), fora ? 'wa' : '') + linhaHTML('Solicitada → cotação → agendada → calibrada → compra', '');
    pn.dataset.pa = 1;
  }
  function aplica() {
    const rota = S.rota.area + '/' + S.rota.aba;
    /* 828 */
    if (tem('828b') && rota === 'almox/painel') { const k = document.querySelector('.cs-ct .al-kps'); if (k && !k.previousElementSibling?.classList.contains('pa-lin')) {
      const r = alResumo(), cal = r.calV + r.calA;
      k.insertAdjacentHTML('beforebegin', '<p class="pa-lin"><a href="#"><b class="num">' + r.at.length + '</b><span>itens ativos</span></a><a href="#" class="' + (r.aten.length ? 'wa' : '') + '"><b class="num">' + r.aten.length + '</b><span>pedem atenção</span></a><a href="#"><b class="num">' + esc(brl(r.val)) + '</b><span>em estoque</span></a><a href="#" class="' + (r.calV ? 'cr' : cal ? 'wa' : '') + '"><b class="num">' + cal + '</b><span>calibrações vencidas ou a vencer</span></a></p>'); } }
    if (tem('828a') && rota === 'almox/painel') document.querySelectorAll('.cs-ct .ci-pn').forEach(painelPn);
    if (tem('830') && rota === 'almox/calibracao') document.querySelectorAll('.cs-ct .ci-pn').forEach(calPn);
    /* 839 */
    if (tem('839')) document.querySelectorAll('.ci-pn:not([data-pa]) > div').forEach(d => {
      if (d.dataset.pa39) return; d.dataset.pa39 = 1; const s = d.querySelector('span'), b = d.querySelector('b');
      if (b && / em estoque$/.test(b.textContent)) { s.textContent = 'Valor em estoque'; b.textContent = b.textContent.replace(/ em estoque$/, ''); }
      else if (s) s.textContent = cap(s.textContent);
    });
    /* 831 */
    if (tem('831')) document.querySelectorAll('.cs-ct svg.ic, #gv svg.ic').forEach(sv => { if (sv.innerHTML.indexOf(ENG) >= 0) sv.innerHTML = MED; });
    const gv = document.getElementById('gv');
    if (gv) {
      /* 833 */
      if (tem('833')) { const sm = gv.querySelector('.gv-tx>small'), tx = gv.querySelector('.gv-tx'); if (sm && tx && !tx.querySelector('.pa-det')) { const t = sm.textContent.trim(); if (t) { sm.textContent = ''; tx.insertAdjacentHTML('beforeend', '<span class="pa-det">' + esc(t) + '</span>'); } } }
      /* 835 */
      if (tem('835')) gv.querySelectorAll('.fm-fixo').forEach(f => { if (f.dataset.pa) return; const p = f.textContent.split(' · '), un = (gv.querySelector('.fm-passo .fm-un') || {}).textContent || ''; if (p.length === 3) { f.textContent = p[0] + ' · ' + p[2] + (un ? ' ' + un : ''); const r = f.parentElement.querySelector('.fm-r'); if (r && !r.querySelector('small')) r.insertAdjacentHTML('beforeend', ' <small>' + esc(p[1]) + '</small>'); } f.dataset.pa = 1; });
      /* 836 */
      if (tem('836')) gv.querySelectorAll('.gv-pe .bt.pr').forEach(b => { if (!b.querySelector('svg')) b.insertAdjacentHTML('afterbegin', ic('ok')); });
      /* 837 */
      if (tem('837')) gv.querySelectorAll('section.cv').forEach(cv => {
        const bt = cv.querySelector('[data-act="cv-env"]'); if (bt && !bt.dataset.pa) { bt.dataset.pa = 1; bt.className = 'bt ic-so pr'; bt.innerHTML = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 11.5 19.5 4.5l-5 15-3-6.5z"/><path d="m11.5 13 8-8.5"/></svg>'; bt.setAttribute('aria-label', 'Enviar'); bt.title = 'Enviar'; }
        const h = cv.querySelector('p.gv-h'); if (h && !h.querySelector('.ci-i')) { h.classList.add('pa-cvh'); h.insertAdjacentHTML('beforeend', '<button type="button" class="ci-i" aria-label="Como funciona a conversa">' + ic('info') + '</button>'); }
      });
    }
    /* 840 */
    if (tem('840')) [document.querySelector('.cs-ct'), gv].forEach(raiz => { if (!raiz) return; const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) {
      const t = n.nodeValue; if (!/\((n?s)\)/.test(t)) continue;
      n.nodeValue = t.replace(/(\d+) ([A-Za-zÀ-ú]+)\((n?s)\)/g, (all, q, pal, suf) => q + ' ' + (Number(q) === 1 ? pal : pal + suf)).replace(/item\(ns\)/g, 'itens').replace(/([A-Za-zÀ-ú]+)\(s\)/g, '$1s'); } });
  }
  let agendado = false;
  new MutationObserver(() => { if (agendado || !LIG.length) return; agendado = true; requestAnimationFrame(() => { agendado = false; try { aplica(); } catch (e) { console.error(e); } }); }).observe(document.body, { childList: true, subtree: true });
  window.pcAlm = function (l) {
    document.documentElement.className.split(/\s+/).filter(c => /^pa\d/.test(c)).forEach(c => document.documentElement.classList.remove(c));
    LIG = Array.isArray(l) ? l : []; LIG.forEach(k => document.documentElement.classList.add('pa' + k));
    if (typeof render === 'function') render(); if (S.gv && typeof gvDesenha === 'function') gvDesenha(true); setTimeout(aplica, 50);
  };
  window.pcAlmAplica = aplica;
})();
