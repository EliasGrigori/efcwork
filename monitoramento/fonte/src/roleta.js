/* ===== roleta.js ===== */
/* Monitoramento · roleta.js · v0.7.32 · ITEM 945 OPÇÃO 2 (dono, 08/12): no "Cor mostra visitas de até", uma roleta deitada no lugar do − +.
   Arrasta para o lado e o valor que parar no meio vale; tocar num valor também escolhe. Setas do teclado andam um passo.
   Os valores são os mesmos de antes (PASSOS_DIAS, em telas1.js) e a escolha passa por mudaLimDias (grava igual ao − +). */
const rolTxt = n => n ? n + ' dias' : 'Sem limite';
const rolIdx = () => { const k = PASSOS_DIAS.indexOf(limDias()); return k < 0 ? 0 : k; };
function rolHTML() {
  const at = rolIdx();
  return '<div class="rol" role="listbox" aria-label="Cor mostra visitas de até"><div class="rol-l"><i class="rol-pad"></i>' +
    PASSOS_DIAS.map((n, i) => '<button class="rol-i' + (i === at ? ' on' : '') + '" role="option" aria-selected="' + (i === at) + '" data-act="ldias" data-i="' + i + '"><span>' + rolTxt(n) + '</span></button>').join('') +
    '<i class="rol-pad"></i></div><i class="rol-m"></i></div>';
}
const rolSuave = () => !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
/* põe o valor escolhido no meio (com "reduzir movimento", vai direto) */
function rolCentra(r, suave) {
  const l = r && r.querySelector('.rol-l'); if (!l || !l.clientWidth) return; const b = l.querySelectorAll('.rol-i')[rolIdx()]; if (!b) return;
  const x = b.offsetLeft - (l.clientWidth - b.offsetWidth) / 2; if (Math.abs(l.scrollLeft - x) < 1) return;
  l.scrollTo({ left: x, behavior: suave && rolSuave() ? 'smooth' : 'auto' });
}
function rolAcende(r, at) { r.querySelectorAll('.rol-i').forEach((x, k) => x.classList.toggle('on', k === at)); }
function rolMarca(r) { const at = rolIdx(); r.querySelectorAll('.rol-i').forEach((x, k) => { x.classList.toggle('on', k === at); x.setAttribute('aria-selected', k === at); }); }
function rolPerto(l) { const c = l.scrollLeft + l.clientWidth / 2; let m = 0, d = 1e9; l.querySelectorAll('.rol-i').forEach((b, k) => { const e = Math.abs(b.offsetLeft + b.offsetWidth / 2 - c); if (e < d) { d = e; m = k; } }); return m; }
function escolheDias(i) { mudaLimDias(i - rolIdx()); }
function rolLiga(r) {
  if (r._lig) return; r._lig = 1; const l = r.querySelector('.rol-l'); let t = 0;
  /* quando a roleta para (150 ms sem rolar), vale o valor do meio */
  /* com o dedo ainda na roleta não escolhe nada (mesmo parado): só depois de soltar */
  const confere = () => { clearTimeout(t); t = setTimeout(() => { if (l._dedo || !l.clientWidth) return; const k = rolPerto(l); if (PASSOS_DIAS[k] !== limDias()) escolheDias(k); }, 150); };
  /* enquanto gira, o valor que passa pelo meio acende (só a cor; vale ao parar); a última posição fica guardada para a roleta voltar dela */
  let raf = 0; l.addEventListener('scroll', () => { if (!l.isConnected) return; l._sx = l.scrollLeft; if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (l.clientWidth) rolAcende(r, rolPerto(l)); }); confere(); }, { passive: true });
  l.addEventListener('touchstart', () => { l._dedo = true; }, { passive: true });
  ['touchend', 'touchcancel'].forEach(ev => l.addEventListener(ev, () => { l._dedo = false; confere(); }, { passive: true }));
  r.addEventListener('keydown', e => { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); mudaLimDias(e.key === 'ArrowRight' ? 1 : -1); });
  /* a gaveta do filtro abre depois de montada: quando a roleta ganha largura, centra sem movimento */
  if (window.ResizeObserver) new ResizeObserver(() => rolCentra(r, false)).observe(l);
}
/* chamada por filtroGeral depois de remontar a legenda: a roleta que já estava na tela fica (não pisca nem perde a posição) */
function rolPoe(velha, foco) {
  const nova = $('#f-leg .rol'); if (!nova) return;
  if (velha) { nova.replaceWith(velha); const l = velha.querySelector('.rol-l'); if (l._sx != null) l.scrollLeft = l._sx; /* tirar e pôr de volta zera a rolagem: volta de onde estava, sem pulo */ rolMarca(velha); rolCentra(velha, true); if (foco) { const b = velha.querySelector('.rol-i.on'); if (b) b.focus({ preventScroll: true }); } } else { rolLiga(nova); rolCentra(nova, false); }
}

