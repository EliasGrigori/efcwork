/* EFCwork · relevo.js — v0.6.88, varredura "sem cara de IA" aprovada pelo Elias em 06/12/2026 (ITENS 768 a 796).
   Aqui ficam os movimentos e o topo da página: o topo com o total inteiro e a janelinha dos números (ITEM 792),
   o destaque que escorrega nas listas de escolha (ITENS 775/787) e o segurar para confirmar com as ondinhas (ITEM 796).
   Os estilos estão em relevo.css. Tudo para com "movimento reduzido". Prefixos: tp-, dd-hl, sg-. */

/* ---------- ITEM 792 · topo: só o total inteiro (sem centavos) e a setinha que abre a janelinha com cada número ---------- */
S._tpAberto = '';
function tpInteiro(t) { const m = String(t).match(/R\$\s*([\d.]+)(,\d+)?/); return m ? 'R$ ' + m[1] : t; }
function tpLinhas(meta) {
  return Array.from(meta.children).filter(x => !x.classList.contains('tp-tot') && !x.classList.contains('tp-seta') && !x.classList.contains('tp-pn')).map(x => {
    const t = (x.textContent || '').replace(/\s+/g, ' ').trim(), c = x.classList.contains('cr') ? 'cr' : x.classList.contains('wa') ? 'wa' : '', tot = /R\$/.test(t);
    const k = !tot && t.match(/^([\d.,]+)\s+(.*)$/);
    return { rot: tot ? (/filtrado/.test(t) ? 'Total filtrado' : 'Total') : k ? k[2] : t, val: tot ? t.replace(/\s*·?\s*(no total|total filtrado).*$/, '') : k ? k[1] : '', c: c, tot: tot };
  }).filter(l => l.rot);
}
function tpResume() {
  $$('.cs-ct .cs-meta').forEach(m => {
    if (m.classList.contains('tp-res')) return;
    const tot = Array.from(m.children).find(x => /R\$/.test(x.textContent || '')); if (!tot) return;
    const ls = tpLinhas(m); if (!ls.length) return;
    const chave = S.rota.area + '/' + (S.rota.aba || '');
    m.classList.add('tp-res');
    const s = document.createElement('span'); s.className = 'tp-tot num'; s.textContent = tpInteiro(tot.textContent); s.title = tot.textContent.replace(/\s+/g, ' ').trim(); m.insertBefore(s, m.firstChild);
    const b = document.createElement('button'); b.type = 'button'; b.className = 'tp-seta'; b.setAttribute('data-act', 'tp-seta'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-label', 'Ver os números'); b.title = 'Ver os números';
    b.innerHTML = ic('seta') + (ls.some(l => l.c === 'cr') ? '<i aria-hidden="true"></i>' : ''); s.after(b);
    if (S._tpAberto === chave) tpAbre(m, false);
  });
}
function tpAbre(m, anima) {
  const b = m.querySelector('.tp-seta'); if (!b || m.querySelector('.tp-pn')) return;
  const ls = tpLinhas(m), outros = ls.filter(l => !l.tot), tots = ls.filter(l => l.tot);
  const pn = document.createElement('div'); pn.className = 'tp-pn'; pn.setAttribute('role', 'dialog'); pn.setAttribute('aria-label', 'Números da página');
  if (anima === false) pn.style.animation = 'none';
  pn.innerHTML = outros.concat(tots).map((l, i) => '<div class="' + l.c + (l.tot && i > 0 ? ' tp-tt' : '') + '"><span>' + esc(l.rot) + '</span><b class="num">' + esc(l.val) + '</b></div>').join('');
  m.appendChild(pn); b.setAttribute('aria-expanded', 'true');
  S._tpAberto = S.rota.area + '/' + (S.rota.aba || '');
  if (!S.camadas.some(c => c.nome === 'topo')) csCamadaAbre('topo', tpFechaSo);
}
function tpFechaSo() {
  S._tpAberto = ''; $$('.tp-pn').forEach(p => p.remove()); $$('.tp-seta').forEach(b => b.setAttribute('aria-expanded', 'false'));
  const el = S._tpRepassa; S._tpRepassa = null; if (el) requestAnimationFrame(() => { if (el.isConnected) el.click(); }); /* o toque fora que era num botão segue depois */
}
function tpFecha() { if (S.camadas.length && S.camadas[S.camadas.length - 1].nome === 'topo') csVolta(); else tpFechaSo(); }
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-act="tp-seta"]');
  if (b) { e.preventDefault(); e.stopPropagation(); const m = b.closest('.cs-meta'); if (m.querySelector('.tp-pn')) tpFecha(); else tpAbre(m, true); return; }
  if (!S._tpAberto || (e.target.closest && e.target.closest('.tp-pn'))) return;
  /* tocou fora: fecha a janelinha (uma camada) e, se foi num botão ou link, ele roda logo depois, como no menu da coluna */
  const alvo = e.target.closest && e.target.closest('button,a[href],[data-act],input,select,textarea,label');
  if (alvo) { e.preventDefault(); e.stopImmediatePropagation(); S._tpRepassa = alvo; }
  tpFecha();
}, true);
window.addEventListener('hashchange', () => { if (S._tpAberto) { S._tpAberto = ''; S._tpRepassa = null; S.camadas = S.camadas.filter(c => c.nome !== 'topo'); } });

/* ---------- ITENS 775/787 · lista de escolha: o destaque é um quadradinho com relevo que escorrega de um item para o outro ---------- */
/* o destaque é o ::before da própria lista (nenhum elemento a mais dentro dela: a contagem dos itens não muda) */
function ddHl(li) {
  const ul = li && li.closest('.dd-l'); if (!ul || ul.classList.contains('dd-fant') || li.classList.contains('dd-dica')) return;
  const novo = !ul.classList.contains('dd-hl'); if (novo) ul.classList.add('dd-hl0');
  ul.style.setProperty('--hl-y', li.offsetTop + 'px'); ul.style.setProperty('--hl-h', li.offsetHeight + 'px'); ul.classList.add('dd-hl');
  if (novo) { void ul.offsetWidth; ul.classList.remove('dd-hl0'); }
}
document.addEventListener('pointerover', e => { const li = e.target.closest && e.target.closest('.dd-l li'); if (li) ddHl(li); });
document.addEventListener('focusin', e => { const li = e.target.closest && e.target.closest('.dd-l li'); if (li) ddHl(li); });

/* ---------- ITEM 796 · segurar para confirmar (o que não se desfaz) ----------
   Como no vídeo 2 do Elias: ao apertar o botão afunda; a cor enche da esquerda em 1 s com a PONTA ONDULADA QUE MEXE
   (ondinhas crescendo), o texto troca de cor por cima da parte cheia e a sombra cresce; ao completar, um anel claro se abre
   e some, o botão sobe e fica um pouco maior e o texto troca com desfoque. Soltou antes: a cor volta e nada acontece.
   Uso: sgBotao(ação, 'Segure para cancelar', 'Cancelada', 'Cancelar a coleta'). Teclado: segurar Espaço ou Enter. */
const SG_MS = 1000;
const sgTx = txt => '<span class="sg-tx">' + esc(txt) + '</span>';
function sgBotao(act, txt, feito, titulo) {
  return '<button type="button" class="bt sg" data-act="' + esc(act) + '" data-sg-feito="' + esc(feito) + '" title="' + esc(titulo || txt) + '" aria-label="' + esc((titulo ? titulo + ': ' : '') + txt.toLowerCase()) + '">' + sgTx(txt) +
    '<span class="sg-cor" aria-hidden="true">' + sgTx(txt) + '</span></button>';
}
let sgAt = null;
function sgOnda(b, p, t) { /* a borda da cor: uma onda que corre de cima para baixo e cresce enquanto enche */
  const o = b.querySelector('.sg-cor'); if (!o) return; const W = b.offsetWidth + 2, H = b.offsetHeight + 2;
  const Amax = Math.max(3, H * .14), A = Amax * Math.min(1, p * 3.5) * (1 - .45 * p), lam = H * 1.15, fase = t / 1000 * Math.PI * 2 * 1.8;
  const base = p * (W + 2 * Amax) - Amax, pts = ['0px 0px'];
  for (let y = 0; y <= H; y += 2) pts.push((base + A * Math.sin(y / lam * Math.PI * 2 - fase)).toFixed(1) + 'px ' + y + 'px');
  pts.push('0px ' + H + 'px'); o.style.clipPath = 'polygon(' + pts.join(',') + ')';
  b.style.setProperty('--p', p.toFixed(3));
}
function sgComeca(b) {
  if (sgAt || b.classList.contains('sg-ok') || b.disabled) return;
  const lento = !Mov.reduzido(); b.classList.add('sg-aperta');
  const at = sgAt = { b: b, t0: performance.now(), p: 0, raf: 0 };
  const passo = agora => {
    if (sgAt !== at) return; at.p = Math.min(1, (agora - at.t0) / SG_MS); sgOnda(b, at.p, agora);
    if (at.p < 1) at.raf = requestAnimationFrame(passo); else { sgAt = null; sgConfirma(b, lento); }
  };
  at.raf = requestAnimationFrame(passo);
}
function sgSolta() {
  const at = sgAt; if (!at) return; sgAt = null; cancelAnimationFrame(at.raf); const b = at.b; b.classList.remove('sg-aperta');
  if (Mov.reduzido()) { sgOnda(b, 0, 0); return; }
  const p0 = at.p, t0 = performance.now(), volta = agora => { const k = Math.min(1, (agora - t0) / 250), p = p0 * (1 - k) * (1 - k); sgOnda(b, p, agora); if (k < 1 && !sgAt) requestAnimationFrame(volta); };
  requestAnimationFrame(volta);
}
function sgConfirma(b, anima) {
  b.classList.remove('sg-aperta'); b.classList.add('sg-ok'); b.style.setProperty('--p', 1);
  const fim = () => { b.dataset.sgArmado = '1'; b.click(); delete b.dataset.sgArmado;
    /* deu erro (ex.: faltou o motivo) e o botão continua na tela: volta ao começo */
    setTimeout(() => { if (b.isConnected && document.querySelector('#gv .fm-msg:not(:empty)')) sgVolta(b); }, 60); };
  if (!anima) { b.querySelector('.sg-tx').textContent = b.getAttribute('data-sg-feito'); fim(); return; }
  b.querySelectorAll('.sg-tx').forEach(x => x.classList.add('sg-borra'));
  setTimeout(() => {
    if (!b.isConnected) return; const novo = '<span class="sg-tx sg-borra">' + ic('ok') + esc(b.getAttribute('data-sg-feito')) + '</span>';
    const o = b.querySelector('.sg-cor'), tx = b.querySelector(':scope>.sg-tx');
    if (tx) tx.outerHTML = novo; /* o de baixo troca também (fica escondido pela cor): o botão não muda de tamanho */
    if (o) o.innerHTML = novo;
    void b.offsetWidth; b.querySelectorAll('.sg-tx').forEach(n => n.classList.remove('sg-borra'));
    setTimeout(fim, 250);
  }, 150);
}
function sgVolta(b) {
  const txt = b.getAttribute('data-sg-txt'); b.classList.remove('sg-ok', 'sg-aperta');
  b.querySelectorAll('.sg-tx').forEach(x => { x.textContent = txt; x.classList.remove('sg-borra'); }); sgOnda(b, 0, 0);
}
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('.bt.sg'); if (!b || (e.pointerType === 'mouse' && e.button !== 0)) return;
  if (!b.getAttribute('data-sg-txt')) b.setAttribute('data-sg-txt', (b.querySelector('.sg-tx') || b).textContent.trim());
  e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (er) {} sgComeca(b);
}, true);
document.addEventListener('pointerup', sgSolta, true);
document.addEventListener('pointercancel', sgSolta, true);
document.addEventListener('keydown', e => {
  if ((e.key !== ' ' && e.key !== 'Enter') || !e.target.classList || !e.target.classList.contains('sg')) return;
  e.preventDefault(); if (e.repeat) return; const b = e.target; if (!b.getAttribute('data-sg-txt')) b.setAttribute('data-sg-txt', (b.querySelector('.sg-tx') || b).textContent.trim()); sgComeca(b);
}, true);
document.addEventListener('keyup', e => { if ((e.key === ' ' || e.key === 'Enter') && sgAt && sgAt.b === e.target) sgSolta(); }, true);
/* um toque ou clique sem segurar não faz nada (só quando a cor encheu) */
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.bt.sg'); if (b && b.dataset.sgArmado !== '1') { e.preventDefault(); e.stopImmediatePropagation(); } }, true);

/* ---------- depois de cada desenho da tela ---------- */
(function () {
  const renderOrig = render;
  render = function () {
    renderOrig.apply(this, arguments);
    try { tpResume(); } catch (e) { console.error(e); }
  };
})();
