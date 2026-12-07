/* MAQUETE da página de aprovação (ITENS 821 em diante) · congelamento em dois níveis (Elias, 07/12/2026 03:17).
   Entra POR CIMA do app montado (e da maquete do cabeçalho padrão), só nas fotos. Uso: window.pcCong(true).
   Nível 1: o bloco do cabeçalho (caminho, nome, botões e abas) fica parado logo abaixo da barra de cima; no celular,
   ao rolar, o caminho some e o nome fica menor. Nível 2: o título das colunas de cada tabela fica preso logo abaixo
   do bloco (uma cópia presa que acompanha a tabela quando ela rola para o lado; o toque vai para o título de verdade). */
(function () {
  let liga = false, rolou = false, pend = false;
  const H = document.documentElement;
  const topoBase = () => { const t = document.querySelector('.cs-topo'); if (!t) return 0; const r = t.getBoundingClientRect(), cs = getComputedStyle(t); return cs.display === 'none' || !r.height ? 0 : Math.max(0, r.bottom); };
  function monta() {
    const ct = document.querySelector('.cs-main > .cs-ct'); if (!ct) return null;
    let cab = ct.querySelector(':scope > .cg-cab');
    if (!cab) {
      const ph = ct.querySelector(':scope > .cs-ph'); if (!ph) return null;
      const nx = ph.nextElementSibling, ab = nx && (nx.classList.contains('cs-abas') || nx.querySelector(':scope > .cs-abas')) ? nx : null; /* no PC as abas vêm dentro de .cs-abas-l, com as ferramentas */
      const lugar = document.createElement('div'); lugar.className = 'cg-lugar';
      cab = document.createElement('div'); cab.className = 'cg-cab';
      ph.before(lugar); lugar.after(cab); cab.appendChild(ph); if (ab) cab.appendChild(ab);
      cab._alto = 0;
    }
    return cab;
  }
  function posiciona() {
    if (!liga) return;
    const cab = monta(); if (!cab) return;
    const main = document.querySelector('.cs-main'), ct = cab.parentNode, m = main.getBoundingClientRect(), cs = getComputedStyle(ct);
    const pt = parseFloat(cs.paddingTop), pl = parseFloat(cs.paddingLeft), pr = parseFloat(cs.paddingRight);
    Object.assign(cab.style, { top: topoBase() + 'px', left: m.left + 'px', width: m.width + 'px', paddingTop: pt + 'px', paddingLeft: pl + 'px', paddingRight: pr + 'px', paddingBottom: '12px' });
    if (!rolou || !cab._alto) cab._alto = cab.offsetHeight;
    const lugar = cab.previousElementSibling; const h = Math.max(0, cab._alto - pt - 12) + 'px'; if (lugar.style.height !== h) lugar.style.height = h;
    cabecas(cab);
  }
  function cabecas(cab) {
    const linha = cab.getBoundingClientRect().bottom;
    const tbs = Array.from(document.querySelectorAll('.cs-ct table.tb-t')).filter(t => !t.closest('.gv') && !t.closest('.cg-th') && t.tHead);
    document.querySelectorAll('.cg-th').forEach(c => { if (!tbs.includes(c._de)) c.remove(); });
    tbs.forEach(t => {
      const w = t.closest('.tb-w') || t.parentNode, ths = Array.from(t.tHead.rows[0].cells), larg = ths.map(th => th.getBoundingClientRect().width), assin = larg.join(',') + '|' + t.offsetWidth;
      let c = t._cg;
      if (!c || !c.isConnected || c._assin !== assin) {
        if (c) c.remove();
        c = document.createElement('div'); c.className = 'cg-th'; c._de = t; c._assin = assin; t._cg = c;
        const tb = document.createElement('table'); tb.className = t.className; tb.style.width = t.offsetWidth + 'px';
        tb.innerHTML = '<colgroup>' + larg.map(x => '<col style="width:' + x + 'px">').join('') + '</colgroup>'; tb.appendChild(t.tHead.cloneNode(true));
        c.appendChild(tb); document.body.appendChild(c);
        c.addEventListener('click', e => { /* o toque vai para o mesmo lugar no título de verdade */
          const th = e.target.closest('th'); if (!th) return; e.preventDefault(); e.stopPropagation();
          const i = Array.from(th.parentNode.cells).indexOf(th), real = t.tHead.rows[0].cells[i]; if (!real) return;
          const cam = []; let n = e.target; while (n && n !== th) { cam.unshift(Array.from(n.parentNode.children).indexOf(n)); n = n.parentNode; }
          let alvo = real; cam.forEach(k => { if (alvo && alvo.children[k]) alvo = alvo.children[k]; }); alvo.click();
        }, true);
      }
      const r = t.getBoundingClientRect(), hr = t.tHead.getBoundingClientRect(), wr = w.getBoundingClientRect();
      const on = hr.top < linha && r.bottom > linha + hr.height + 8;
      c.classList.toggle('on', on);
      if (on) { Object.assign(c.style, { top: linha + 'px', left: (wr.left + w.clientLeft) + 'px', width: w.clientWidth + 'px' }); c.firstChild.style.transform = 'translateX(' + (-w.scrollLeft) + 'px)'; }
    });
  }
  function rola() {
    if (!liga) return;
    const y = scrollY, antes = rolou;
    if (!rolou && y > 24) rolou = true; else if (rolou && y < 4) rolou = false;
    if (antes !== rolou) { H.classList.toggle('cg-rolou', rolou); const ate = performance.now() + 260; const segue = () => { posiciona(); if (performance.now() < ate) requestAnimationFrame(segue); }; requestAnimationFrame(segue); } /* durante o encolher (150 ms) o título preso acompanha a borda */
    posiciona();
  }
  addEventListener('scroll', e => { if (e.target === document || (e.target.classList && e.target.classList.contains('tb-w'))) rola(); }, true);
  addEventListener('resize', () => posiciona());
  new MutationObserver(() => { if (!liga || pend) return; pend = true; requestAnimationFrame(() => { pend = false; posiciona(); }); }).observe(document.body, { childList: true, subtree: true });
  window.pcCong = l => {
    liga = !!l; H.classList.toggle('pc-cong', liga);
    if (liga) { window.tbAltura = () => {}; H.classList.remove('pag-fixa'); posiciona(); rola(); }
    else { H.classList.remove('cg-rolou'); rolou = false; document.querySelectorAll('.cg-th').forEach(c => c.remove()); }
  };
})();
