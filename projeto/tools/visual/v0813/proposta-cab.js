/* MAQUETE da página de aprovação (ITENS 813 em diante) · cabeçalho padrão (Elias, 07/12/2026 02:11).
   Entra POR CIMA do app montado, só nas fotos. Uso: page.addScriptTag({ path }) e depois window.pcCab(true).
   - a legenda (cs-meta) fica escondida; o que ela dizia vai para um ícone de informação ao lado do nome;
   - a legenda das cores da Programação (o (!)) entra no mesmo ícone, para ser um ícone só, igual em todas as telas;
   - os botões vão para a linha de baixo do nome (o CSS faz). */
(function () {
  const linhas = meta => {
    if (!meta) return [];
    const ls = (typeof tpLinhas === 'function' ? tpLinhas(meta) : []).filter(l => l.rot);
    return ls.filter(l => !l.tot).concat(ls.filter(l => l.tot));
  };
  const cores = ph => { const leg = ph.querySelector('.pg-leg'); return leg ? Array.from(leg.children).map(s => s.innerHTML) : []; };
  function conteudo(ph) {
    const meta = ph.querySelector('.cs-meta'), ls = linhas(meta), cs = cores(ph); let h = '';
    h += ls.map((l, i) => '<div class="' + (l.c || '') + (l.tot && i > 0 ? ' ci-tt' : '') + (l.val ? '' : ' ci-tx') + '"><span>' + esc(l.rot) + '</span>' + (l.val ? '<b class="num">' + esc(l.val) + '</b>' : '') + '</div>').join('');
    if (cs.length) h += (ls.length ? '<h4>Cores das áreas</h4>' : '') + cs.map(c => '<div class="ci-cor">' + c + '</div>').join('');
    return h;
  }
  function poe() {
    if (!document.documentElement.classList.contains('pc-cab')) return;
    document.querySelectorAll('.cs-ct .cs-ph').forEach(ph => {
      const tem = !!conteudo(ph), pht = ph.querySelector('.cs-pht'); if (!pht) return;
      const lg = ph.querySelector('.pg-lg'); if (lg) lg.style.display = 'none';
      let ci = ph.querySelector('.ci');
      if (!tem) { if (ci) ci.remove(); return; }
      if (ci) return;
      let ht = pht.querySelector('.cs-ht'); const h1 = pht.querySelector('h1');
      if (!ht) { ht = document.createElement('div'); ht.className = 'cs-ht'; h1.before(ht); ht.appendChild(h1); }
      ci = document.createElement('span'); ci.className = 'ci';
      ci.innerHTML = '<button type="button" class="ci-i" aria-expanded="false" aria-label="Informações da página" title="Informações da página">' + ic('info') + '</button>';
      ht.appendChild(ci);
    });
  }
  function abre(b, anima) {
    const ph = b.closest('.cs-ph'), ci = b.closest('.ci'); if (ci.querySelector('.ci-pn')) return;
    const pn = document.createElement('div'); pn.className = 'ci-pn'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Informações da página');
    if (anima === false) pn.style.animation = 'none';
    pn.innerHTML = conteudo(ph); ci.appendChild(pn); b.setAttribute('aria-expanded', 'true');
  }
  function fecha() { document.querySelectorAll('.ci-pn').forEach(p => p.remove()); document.querySelectorAll('.ci-i').forEach(b => b.setAttribute('aria-expanded', 'false')); }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.ci-i');
    if (b) { e.preventDefault(); e.stopPropagation(); if (b.getAttribute('aria-expanded') === 'true') fecha(); else { fecha(); abre(b, true); } return; }
    if (!(e.target.closest && e.target.closest('.ci-pn'))) fecha();
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.querySelector('.ci-pn')) { e.stopPropagation(); fecha(); } }, true);
  let pend = false;
  new MutationObserver(() => { if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; poe(); }); }).observe(document.body, { childList: true, subtree: true });
  window.pcCab = liga => { document.documentElement.classList.toggle('pc-cab', !!liga); if (!liga) { fecha(); document.querySelectorAll('.ci').forEach(c => c.remove()); document.querySelectorAll('.pg-lg').forEach(l => l.style.display = ''); } else poe(); };
  window.pcCabAbre = () => { const b = document.querySelector('.cs-ct .ci-i'); if (b) abre(b, false); return !!b; };
})();
