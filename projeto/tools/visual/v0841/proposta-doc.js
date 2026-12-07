/* MAQUETE da varredura versão 2 · Documentos (ITENS 841 a 852). Só nas fotos; NÃO entra no app. */
(function () {
  let LIG = []; const tem = k => LIG.indexOf(k) >= 0;
  const linha = (rot, val, c) => '<div class="' + (c || '') + '"><span>' + esc(rot) + '</span><b class="num">' + esc(val) + '</b></div>';
  function aplica() {
    const ct = document.querySelector('.cs-ct'), gv = document.getElementById('gv');
    /* 841 e 842: a janelinha do ícone */
    const pn = ct && ct.querySelector('.ci-pn');
    if (pn && !pn.dataset.pd && (tem('841') || tem('842'))) {
      pn.dataset.pd = 1; const rows = [];
      [...pn.children].forEach(d => { const s = d.querySelector('span'), b = d.querySelector('b'), t = s ? s.textContent : '';
        const m = t.match(/^(.*?) · (\d+) (.*)$/); if (tem('842') && m && b) { rows.push(linha(m[1], b.textContent, d.className)); rows.push(linha(m[3].charAt(0).toUpperCase() + m[3].slice(1), m[2], '')); }
        else if (!(tem('841') && /^Vencid/.test(t))) rows.push(d.outerHTML); });
      if (tem('841')) [...document.querySelectorAll('.dc-kps .kp')].forEach(k => { const v = k.querySelector('b').textContent, r = k.querySelector('span').textContent, c = k.classList.contains('cr') ? 'cr' : k.classList.contains('wa') ? 'wa' : ''; rows.push(linha(r, v, c)); });
      pn.innerHTML = rows.join('');
    }
    if (gv) {
      /* 851 */
      if (tem('851')) gv.querySelectorAll('.fm-r').forEach(r => { if (r.firstChild && r.firstChild.nodeValue === 'Data do último preenchimento') r.firstChild.nodeValue = 'Preenchido em'; });
      /* 852 */
      if (tem('852')) gv.querySelectorAll('.gv-det').forEach(d => { d.textContent = d.textContent.replace(/\s*·\s*$/, ''); });
    }
  }
  let ag = false;
  new MutationObserver(() => { if (ag || !LIG.length) return; ag = true; requestAnimationFrame(() => { ag = false; try { aplica(); } catch (e) { console.error(e); } }); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  window.pcDoc = function (l) {
    document.documentElement.className.split(/\s+/).filter(c => /^pd\d/.test(c)).forEach(c => document.documentElement.classList.remove(c));
    LIG = Array.isArray(l) ? l : []; LIG.forEach(k => document.documentElement.classList.add('pd' + k));
    if (typeof render === 'function') render(); if (S.gv && typeof gvDesenha === 'function') gvDesenha(true); setTimeout(aplica, 50);
  };
})();
