/* EFCwork · cabpad.js — v0.6.89: cabeçalho padrão (ITENS 813 a 820) e congelamento em dois níveis (ITENS 821 a 827),
   aprovados pelo Elias em 07/12/2026 ("a legenda sai, os botões ficam todos logo abaixo do nome"; "rolar só mexe do que está abaixo das abas,
   e o título das colunas fica preso"). Os estilos estão em cabpad.css. Prefixos: ci- (ícone de informação), hp (funções e classes do congelamento; cb é da Calibração e cg- da Contagem). */

/* ---------- ITENS 813 a 815 · o que a legenda dizia fica atrás de um ícone de informação ao lado do nome ---------- */
S._ciAberto = '';
/* as linhas do painel: cada número da legenda (a "meta" fica escondida na tela, mas continua sendo montada pelas telas e por tbSobe) */
function hpLinhas(meta) {
  if (!meta) return [];
  const ls = Array.from(meta.children).map(x => {
    if (x.dataset && x.dataset.rot) return { rot: x.dataset.rot, val: x.dataset.val || '0', c: x.classList.contains('cr') ? 'cr' : x.classList.contains('wa') ? 'wa' : '', tot: false }; /* v0.6.93 (ITEM 865): nome e valor dados pela tela */
    const t = (x.textContent || '').replace(/\s+/g, ' ').trim(), c = x.classList.contains('cr') ? 'cr' : x.classList.contains('wa') ? 'wa' : x.classList.contains('ok') ? 'ok' : '', tot = /R\$/.test(t);
    const k = !tot && t.match(/^([\d.,]+)\s+(.*)$/);
    const est = tot && / em estoque$/.test(t), rot = est ? 'Valor em estoque' : tot ? (/filtrado/.test(t) ? 'Total filtrado' : 'Total') : k ? k[2] : t; /* v0.6.90 ITEM 839 */
    return { rot: rot ? rot.charAt(0).toUpperCase() + rot.slice(1) : rot, val: tot ? t.replace(/\s*·?\s*(no total|total filtrado).*$/, '').replace(/ em estoque$/, '') : k ? k[1] : '', c: c, tot: tot };
  }).filter(l => l.rot);
  return ls.filter(l => !l.tot).concat(ls.filter(l => l.tot));
}
function hpCores(ph) { const leg = ph.querySelector('.pg-leg'); return leg ? Array.from(leg.children) : []; } /* a legenda das cores da Programação (o (!) antigo) */
function hpPainelHTML(ph) {
  const ls = hpLinhas(ph.querySelector('.cs-meta')), cs = hpCores(ph);
  return ls.map((l, i) => '<div class="' + l.c + (l.tot && i > 0 ? ' ci-tt' : '') + (l.val ? '' : ' ci-tx') + '"><span>' + esc(l.rot) + '</span>' + (l.val ? '<b class="num">' + esc(l.val) + '</b>' : '') + '</div>').join('') +
    (cs.length ? (ls.length ? '<h4>Cores das áreas</h4>' : '') + '<div class="ci-cor"></div>'.repeat(cs.length) : '');
}
const hpChave = () => S.rota.area + '/' + (S.rota.aba || '');
/* põe o ícone ao lado do nome, só nas telas que têm o que mostrar */
function hpPoe() {
  $$('.cs-ct .cs-ph').forEach(ph => {
    const pht = ph.querySelector('.cs-pht'), h1 = pht && pht.querySelector('h1'); if (!h1) return;
    const meta = ph.querySelector('.cs-meta'), tem = !!(meta && hpLinhas(meta).length) || !!ph.querySelector('.pg-leg');
    let ci = ph.querySelector('.ci');
    if (!tem) { if (ci) ci.remove(); return; }
    if (!ci) {
      let ht = pht.querySelector('.cs-ht'); if (!ht) { ht = document.createElement('div'); ht.className = 'cs-ht'; h1.before(ht); ht.appendChild(h1); }
      ci = document.createElement('span'); ci.className = 'ci';
      ci.innerHTML = '<button type="button" class="ci-i" data-act="ci-i" aria-expanded="false" aria-label="Informações da página" title="Informações da página">' + ic('info') + '</button>';
      ht.appendChild(ci);
    }
    if (S._ciAberto === hpChave() && !ci.querySelector('.ci-pn')) hpAbre(ci.querySelector('.ci-i'), false);
  });
}
/* v0.6.93 (pedido do Elias no ITEM 865): no celular a janelinha passava da borda da direita e os números sumiam; agora ela fica dentro da tela */
function hpDentro(pn) { const ci = pn.parentElement; if (!ci) return; pn.style.left = ''; const l0 = parseFloat(getComputedStyle(pn).left) || 0, r = ci.getBoundingClientRect(), w = pn.offsetWidth, x0 = r.left + l0, sai = x0 + w - (document.documentElement.clientWidth - 8);
  if (sai > 0) pn.style.left = (l0 - Math.min(sai, Math.max(0, x0 - 8))) + 'px'; }
addEventListener('resize', () => $$('.ci-pn').forEach(hpDentro));
function hpAbre(b, anima) {
  const ph = b.closest('.cs-ph'), ci = b.closest('.ci'); if (!ph || !ci || ci.querySelector('.ci-pn')) return;
  const pn = document.createElement('div'); pn.className = 'ci-pn'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Informações da página');
  if (anima === false) pn.style.animation = 'none';
  pn.innerHTML = hpPainelHTML(ph);
  const cs = hpCores(ph); pn.querySelectorAll('.ci-cor').forEach((d, i) => { if (cs[i]) cs[i].childNodes.forEach(n => d.appendChild(n.cloneNode(true))); }); /* as cores vêm copiadas da própria legenda da tela, nó por nó (sem montar HTML) */
  ci.appendChild(pn); b.setAttribute('aria-expanded', 'true'); hpDentro(pn);
  S._ciAberto = hpChave();
  if (!S.camadas.some(c => c.nome === 'topo')) csCamadaAbre('topo', hpFechaSo);
}
function hpFechaSo() {
  S._ciAberto = ''; $$('.ci-pn').forEach(p => p.remove()); $$('.ci-i').forEach(b => b.setAttribute('aria-expanded', 'false'));
  const el = S._ciRepassa; S._ciRepassa = null; if (el) requestAnimationFrame(() => { if (el.isConnected) el.click(); }); /* o toque fora que era num botão segue depois */
}
function hpFecha() { if (S.camadas.length && S.camadas[S.camadas.length - 1].nome === 'topo') csVolta(); else hpFechaSo(); }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="ci-i"]');
  if (b) { e.preventDefault(); e.stopPropagation(); if (b.closest('.ci').querySelector('.ci-pn')) hpFecha(); else hpAbre(b, true); return; }
  if (!S._ciAberto || (e.target.closest && e.target.closest('.ci-pn'))) return;
  /* tocou fora: fecha a janelinha (uma camada) e, se foi num botão ou link, ele roda logo depois */
  const alvo = e.target.closest && e.target.closest('button,a[href],[data-act],input,select,textarea,label');
  if (alvo) { e.preventDefault(); e.stopImmediatePropagation(); S._ciRepassa = alvo; }
  hpFecha();
}, true);
window.addEventListener('hashchange', () => { if (S._ciAberto) { S._ciAberto = ''; S._ciRepassa = null; S.camadas = S.camadas.filter(c => c.nome !== 'topo'); } });

/* ---------- ITENS 821 a 827 · congelamento em dois níveis ----------
   Nível 1: o bloco (caminho, nome, botões e abas) é pegajoso: fica parado logo abaixo da barra de cima enquanto a página rola.
            No celular, ao rolar, o caminho some e o nome fica menor (150 ms); no topo tudo volta.
   Nível 2: o título das colunas de cada tabela fica preso logo abaixo do bloco (uma cópia presa, que acompanha a rolagem
            para o lado; o toque nela vai para o título de verdade). A página rola inteira: a tabela não rola mais por dentro. */
const CG = { rolou: false, sync: 0, seg: 0 };
const hpTopoH = () => { const t = document.querySelector('.cs-topo'); return t && getComputedStyle(t).display !== 'none' ? t.offsetHeight : 0; };
function hpMonta() {
  const ct = document.querySelector('.cs-main > .cs-ct'); if (!ct) return null;
  let cab = ct.querySelector(':scope > .hp-cab');
  if (cab) return cab;
  const ph = ct.querySelector(':scope > .cs-ph'); if (!ph) return null;
  const nx = ph.nextElementSibling, ab = nx && (nx.classList.contains('cs-abas') || nx.classList.contains('cs-abas-l') || nx.querySelector(':scope > .cs-abas')) ? nx : null; /* no PC as abas vêm em .cs-abas-l, junto das ferramentas */
  cab = document.createElement('div'); cab.className = 'hp-cab';
  const dentro = document.createElement('div'); dentro.className = 'hp-in'; cab.appendChild(dentro);
  ph.before(cab); dentro.appendChild(ph); if (ab) dentro.appendChild(ab);
  return cab;
}
/* a altura que o bloco tinha antes (no topo, sem encolher): a página não pula quando o nome encolhe */
function hpGeom(cab) {
  const ct = cab.parentNode, cs = getComputedStyle(ct), pt = parseFloat(cs.paddingTop) || 0, pl = parseFloat(cs.paddingLeft) || 0, pr = parseFloat(cs.paddingRight) || 0, dentro = cab.firstChild, H = document.documentElement;
  cab.style.margin = (-pt) + 'px ' + (-pr) + 'px 0 ' + (-pl) + 'px'; cab.style.paddingTop = pt + 'px'; dentro.style.padding = '0 ' + pr + 'px 12px ' + pl + 'px';
  const encolhido = H.classList.contains('hp-rolou');
  if (encolhido && cab._h) return; /* encolhido: guarda a altura de antes */
  if (encolhido) { H.classList.add('hp-medindo'); H.classList.remove('hp-rolou'); }
  cab._h = dentro.offsetHeight - 12; cab.style.height = (pt + cab._h) + 'px';
  if (encolhido) { H.classList.add('hp-rolou'); void dentro.offsetHeight; requestAnimationFrame(() => H.classList.remove('hp-medindo')); }
}
/* as cópias presas dos títulos das colunas */
function hpCabecas(pesado) {
  const cab = document.querySelector('.hp-cab'), dentro = cab && cab.firstChild, linha = dentro ? dentro.getBoundingClientRect().bottom : hpTopoH();
  const tbs = $$('.cs-ct table.tb-t').filter(t => !t.closest('.gv') && t.tHead && t.tHead.rows.length);
  $$('.hp-th').forEach(c => { if (!tbs.includes(c._de) || !c._de.isConnected) c.remove(); });
  tbs.forEach(t => {
    let c = t._cg;
    /* o título preso só existe enquanto aparece: fora disso não fica cópia nenhuma na página */
    const hr0 = t.tHead.getBoundingClientRect(), r0 = t.getBoundingClientRect();
    if (!(hr0.top < linha && r0.bottom > linha + hr0.height + 8)) { if (c) { c.remove(); t._cg = null; } return; }
    if (pesado || !c || !c.isConnected) {
      const ths = Array.from(t.tHead.rows[0].cells), larg = ths.map(th => th.getBoundingClientRect().width), html = t.tHead.innerHTML + '|' + larg.join(',') + '|' + t.offsetWidth;
      if (!c || !c.isConnected || c._html !== html) {
        if (c) c.remove();
        c = document.createElement('div'); c.className = 'hp-th'; c._de = t; c._html = html; t._cg = c; c._h = t.tHead.getBoundingClientRect().height;
        const tb = document.createElement('table'); tb.className = t.className; tb.style.width = t.offsetWidth + 'px';
        tb.innerHTML = '<colgroup>' + larg.map(x => '<col style="width:' + (+x).toFixed(2) + 'px">').join('') + '</colgroup>'; tb.appendChild(t.tHead.cloneNode(true));
        c.appendChild(tb); (document.querySelector('.cs-main') || document.body).appendChild(c); /* na mesma camada da página: o fundo escuro da folha do menu passa por cima dele */
        c.addEventListener('click', e => { /* o toque vai para o mesmo lugar no título de verdade */
          const th = e.target.closest('th'); if (!th) return; e.preventDefault(); e.stopPropagation();
          const i = Array.from(th.parentNode.cells).indexOf(th), real = t.tHead.rows[0].cells[i]; if (!real) return;
          const cam = []; let n = e.target; while (n && n !== th) { cam.unshift(Array.from(n.parentNode.children).indexOf(n)); n = n.parentNode; }
          let alvo = real; cam.forEach(k => { if (alvo && alvo.children[k]) alvo = alvo.children[k]; });
          /* clique repassado como evento (serve também para o desenho da seta, que é SVG e não tem .click()) */
          alvo.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX: e.clientX, clientY: e.clientY }));
        }, true);
      }
    }
    const w = t.closest('.tb-w') || t.parentNode, r = t.getBoundingClientRect(), hr = t.tHead.getBoundingClientRect(), wr = w.getBoundingClientRect();
    const on = true; c.classList.add('on');
    if (on) { c.style.top = linha + 'px'; c.style.left = (wr.left + w.clientLeft) + 'px'; c.style.width = w.clientWidth + 'px'; c.firstChild.style.transform = 'translateX(' + (-w.scrollLeft) + 'px)'; }
  });
}
/* o título de verdade pode estar escondido atrás do bloco parado: o menu da coluna nasce embaixo do título preso, não do que ficou para cima */
function hpRectTh(th) {
  const r = th.getBoundingClientRect(), cab = document.querySelector('.hp-cab'); if (!cab) return r;
  const linha = cab.firstChild.getBoundingClientRect().bottom, t = th.closest('table'); if (!t || r.top >= linha || t.getBoundingClientRect().bottom < linha + r.height + 8) return r;
  return { left: r.left, right: r.right, width: r.width, height: r.height, top: linha, bottom: linha + r.height };
}
function hpSync() {
  CG.sync = 0; document.documentElement.style.setProperty('--hp-top', hpTopoH() + 'px');
  const cab = hpMonta(); if (cab) hpGeom(cab);
  hpPoe(); hpCabecas(true);
}
function hpAgenda() { if (!CG.sync) CG.sync = requestAnimationFrame(hpSync); }
function hpRola() {
  CG.seg = 0; const H = document.documentElement, y = window.scrollY || 0, antes = CG.rolou;
  if (!CG.rolou && y > 24) CG.rolou = true; else if (CG.rolou && y < 4) CG.rolou = false;
  if (antes !== CG.rolou) { H.classList.toggle('hp-rolou', CG.rolou); const ate = performance.now() + 260; const segue = () => { hpCabecas(false); if (performance.now() < ate) requestAnimationFrame(segue); }; requestAnimationFrame(segue); } /* durante o encolher (150 ms) o título preso acompanha a borda */
  else hpCabecas(false);
}
addEventListener('scroll', e => { if (e.target === document || (e.target.classList && e.target.classList.contains('tb-w'))) { if (!CG.seg) CG.seg = requestAnimationFrame(hpRola); } }, true);
addEventListener('resize', hpAgenda);
{ /* depois de cada desenho (e de cada mudança que tbSobe e as telas fazem) */
  const renderOrig = render;
  render = function () { renderOrig.apply(this, arguments); if (CG.sync) { cancelAnimationFrame(CG.sync); CG.sync = 0; } try { hpSync(); } catch (e) { console.error(e); } }; /* já na hora, para o menu da coluna medir o bloco no tamanho certo */
  const app = document.getElementById('app');
  if (app) new MutationObserver(m => { const so = n => n.nodeType === 1 && n.classList.contains('hp-th'); if (m.every(x => (x.target.closest && x.target.closest('.hp-th, .ci-pn')) || ([...x.addedNodes, ...x.removedNodes].length && [...x.addedNodes, ...x.removedNodes].every(so)))) return; hpAgenda(); }).observe(app, { childList: true, subtree: true });
}
