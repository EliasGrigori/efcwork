/* MAQUETE da lista suspensa das partes (ITENS 854 em diante). Só nas fotos; NÃO entra no app.
   pcPartes({ parte: 'Formulários' | 'Todos', aberto: true|false, hover: 'Regulatórios', semNome: 'Ativas' }) mostra só a parte escolhida da
   tabela da tela (a que tem as linhas de grupo tb-gr), troca o nome da aba ativa pelo nome da parte com a setinha e, se aberto, mostra a lista. */
(function () {
  let O = null;
  function partes(tb, semNome) {
    const ps = [], rows = [...tb.querySelectorAll('tbody tr')]; let cur = null;
    rows.forEach(r => { if (r.classList.contains('tb-gr')) { cur = { nome: r.querySelector('b').textContent, n: Number((r.querySelector('span') || {}).textContent || 0), rows: [], gr: r, cr: false }; ps.push(cur); return; }
      if (!cur) { cur = { nome: semNome || 'Sem grupo', n: 0, rows: [], gr: null, cr: false }; ps.push(cur); }
      cur.rows.push(r); if (!cur.gr) cur.n++; if (r.querySelector('.pill.cr')) cur.cr = true; });
    return ps;
  }
  let mo; const alvo = () => document.querySelector('#app') || document.body;
  function aplica() { if (mo) mo.disconnect(); try { faz(); } finally { if (mo) mo.observe(alvo(), { childList: true, subtree: true }); } }
  function faz() {
    document.querySelectorAll('.pp-dd').forEach(x => x.remove()); if (!O) return;
    const tb = [...document.querySelectorAll('.cs-ct .tb')].find(t => t.querySelector('tr.tb-gr')) || (O.semNome && document.querySelector('.cs-ct .tb')); if (!tb) return;
    const ps = partes(tb, O.semNome); if (O.extra) O.extra.forEach(e => { if (!ps.some(p => p.nome === e)) ps.push({ nome: e, n: 0, rows: [], gr: null, cr: false }); });
    const todos = O.parte === 'Todos';
    ps.forEach(p => { const v = todos || p.nome === O.parte; p.rows.forEach(r => { r.style.display = v ? '' : 'none'; }); if (p.gr) p.gr.style.display = todos ? '' : 'none'; });
    const ab = document.querySelector('.cs-ct .cs-abas a.on'); if (!ab) return;
    if (!ab.dataset.ppOrig) ab.dataset.ppOrig = ab.textContent;
    ab.innerHTML = esc(O.parte) + ic('seta', 'pp-s'); ab.classList.toggle('pp-ab', !!O.aberto); try { ab.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    if (!O.aberto) return;
    const r = ab.getBoundingClientRect(), tot = ps.reduce((s, p) => s + p.n, 0);
    const li = (nome, n, cr, cls) => '<li role="option" class="' + (cls || '') + (O.hover === nome ? ' pp-hv' : '') + '" aria-selected="' + (O.parte === nome) + '"><span>' + esc(nome) + '</span>' + (cr ? '<span class="pp-bl" aria-label="tem vencido"></span>' : '') + '<span class="pp-n num">' + n + '</span>' + (O.parte === nome ? ic('ok') : '') + '</li>';
    const d = document.createElement('div'); d.className = 'dd pp-dd'; d.style.left = Math.max(8, Math.min(r.left, innerWidth - 240)) + 'px'; d.style.top = (r.bottom + 6) + 'px';
    d.innerHTML = '<ul class="dd-l" role="listbox">' + ps.map(p => li(p.nome, p.n, p.cr)).join('') + li('Todos', tot, false, 'pp-tod') + '</ul>';
    document.body.appendChild(d);
  }
  let ag = false;
  mo = new MutationObserver(() => { if (ag || !O) return; ag = true; requestAnimationFrame(() => { ag = false; aplica(); }); }); mo.observe(alvo(), { childList: true, subtree: true });
  window.pcPartes = function (o) { O = o || null; if (!O) { const ab = document.querySelector('.cs-ct .cs-abas a.on'); if (ab && ab.dataset.ppOrig) ab.textContent = ab.dataset.ppOrig; document.querySelectorAll('.pp-dd').forEach(x => x.remove()); if (typeof render === 'function') render(); return; } aplica(); };
})();
