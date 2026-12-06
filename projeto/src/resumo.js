/* EFCwork · Resumo do envio (v0.6.87, decisão do Elias de 06/12 e protótipo dele "teste-painel-resumo-do-envio.html").
   Os papéis do laboratório (ficha, cadeia de custódia) são preenchidos À MÃO no Vértice. Ao abrir um papel pelo kit, esta janelinha
   fica por cima de tudo (também da janela do Vértice), com os dados da remessa: uma página por análise (material + análise), passar o dedo
   para o lado troca de página, arrastar pelo cabeçalho muda de lugar, o "−" recolhe. Cada dado tem o seu botão de copiar (e tocar no valor
   também copia), para colar na célula da ficha. Não guarda nada: some ao fechar. Esc e o voltar do celular fecham (é uma camada). */
const RS_POS = 'efcwork-rv-pos';
S.rs = null;
const rsData = iso => /^\d{4}-\d{2}-\d{2}/.test(iso || '') ? fmtD(String(iso).slice(0, 10)) : '';
const rsUm = a => { const s = Array.from(new Set(a.filter(Boolean))); return s.length === 1 ? s[0] : ''; };
/* as páginas: uma por grupo de mesmo material e mesma análise (as amostras de cada uma numeradas de novo) */
function rsGrupos(k) {
  const l = typeof remLote === 'function' ? remLote(k) : [];
  return (typeof ptGrupos === 'function' ? ptGrupos(l) : [{ tipo: '', analise: '', l: l }]).map(g => {
    const agua = g.tipo === 'AGUA';
    const am = g.l.map((c, n) => ({ n: n + 1, id: remNomeAm(c) || '—', data: rsData(c.data), hora: /^\d{2}:\d{2}$/.test(c.hora || '') ? c.hora : '', prof: c.prof && c.prof !== 'N/A' ? String(c.prof) : '', frasco: agua ? String(c.frasco || '') : '' }));
    return { tipo: g.tipo, material: typeof ptMaterial === 'function' ? ptMaterial(g.tipo) : g.tipo, analise: g.analise || '', agua: agua, n: g.l.length, am: am,
      data: rsUm(am.map(a => a.data)), hora: rsUm(am.map(a => a.hora)), coletor: Array.from(new Set(g.l.map(c => String(c.coletor || '').trim()).filter(Boolean))).join(', ') };
  });
}
/* abre (ou troca de remessa) a janelinha */
function rsAbrir(k) {
  if (!k) return; const gs = rsGrupos(k); if (!gs.length) return aviso('Esta remessa não tem amostras para o resumo.', 'erro');
  const lab = k.split('|').slice(1).join('|'), env = typeof remEnvio === 'function' ? remEnvio(k) : k.split('|')[0];
  const novo = !S.rs;
  S.rs = { k: k, i: 0, rec: false, gs: gs, lab: (typeof ktInfo === 'function' && (ktInfo(lab) || {}).nome) || lab, env: rsData(env) || env, total: gs.reduce((s, g) => s + g.n, 0) };
  rsDesenha(true);
  /* a camada entra depois que o formulário do kit fechar (o lcFim tira da pilha tudo o que estiver acima dele) */
  if (novo) setTimeout(() => { if (S.rs && !csTemCamada('resumo')) csCamadaAbre('resumo', () => { rsTira(); }); }, 500);
}
function rsTira() { S.rs = null; const el = $('#rv'); if (el) { el.classList.add('rv-sai'); setTimeout(() => el.remove(), 160); } }
function rsFechar() { if (!S.rs) return; if (csTemCamada('resumo')) csCamadaSaiu('resumo'); rsTira(); }
const rsCp = (rot, v, cls) => v === '' || v == null ? '' : '<div class="rv-d' + (cls ? ' ' + cls : '') + '"><span class="rv-l">' + esc(rot) + '</span><button type="button" class="rv-v" data-act="rv-cp" data-v="' + esc(String(v)) + '">' + esc(String(v)) + '</button><button type="button" class="rv-c" data-act="rv-cp" data-v="' + esc(String(v)) + '" aria-label="Copiar ' + esc(rot) + '" title="Copiar">' + ic('copia') + '</button></div>';
const rsChip = (rot, v) => !v ? '' : '<span class="rv-ch"><button type="button" class="rv-v" data-act="rv-cp" data-v="' + esc(v) + '"><small>' + esc(rot) + '</small> ' + esc(v) + '</button><button type="button" class="rv-c" data-act="rv-cp" data-v="' + esc(v) + '" aria-label="Copiar ' + esc(rot) + ' ' + esc(v) + '" title="Copiar">' + ic('copia') + '</button></span>';
function rsPagina(g) {
  const q = g.n + (g.agua ? (g.n === 1 ? ' frasco' : ' frascos') : (g.n === 1 ? ' amostra' : ' amostras'));
  return '<div class="rv-pag"><div class="rv-sec">Esta análise</div>' +
    rsCp('Material', g.material) + rsCp('Análise', g.analise) + rsCp('Quantidade', q, 'rv-gr') + rsCp('Data da coleta', g.data) + rsCp('Hora da coleta', g.hora) +
    '<div class="rv-sec">' + (g.agua ? 'Frascos' : 'Amostras') + '</div><ol class="rv-am">' + g.am.map(a => '<li><span class="rv-n">' + esc(String(a.n)) + '</span><div class="rv-am-c">' +
      '<div class="rv-d rv-id"><button type="button" class="rv-v" data-act="rv-cp" data-v="' + esc(a.id) + '">' + esc(a.id) + '</button><button type="button" class="rv-c" data-act="rv-cp" data-v="' + esc(a.id) + '" aria-label="Copiar ' + esc(a.id) + '" title="Copiar">' + ic('copia') + '</button></div>' +
      '<div class="rv-chs">' + rsChip('Frasco', a.frasco) + (g.data ? '' : rsChip('Data', a.data)) + (g.hora ? '' : rsChip('Hora', a.hora)) + rsChip('Prof.', a.prof) + '</div></div></li>').join('') + '</ol>' +
    '<div class="rv-sec">O envio</div>' + rsCp('Laboratório', S.rs.lab) + rsCp('Data de envio', S.rs.env) + rsCp('Coletor', g.coletor) + rsCp('Total da remessa', String(S.rs.total) + (S.rs.total === 1 ? ' amostra' : ' amostras')) + '</div>';
}
function rsHTML() {
  const r = S.rs, g = r.gs, um = g.length < 2;
  return '<div class="rv-cab" data-rs="cab"><span class="rv-alca" aria-hidden="true">' + ic('arrasta') + '</span><div class="rv-t"><b>Resumo do envio</b><small>' + esc(r.lab) + ' · envio ' + esc(r.env) + ' · ' + esc(String(r.total)) + (r.total === 1 ? ' amostra' : ' amostras') + '</small></div>' +
    '<button type="button" class="rv-b" data-act="rv-rec" aria-label="' + (r.rec ? 'Abrir' : 'Recolher') + '" title="' + (r.rec ? 'Abrir' : 'Recolher') + '">' + ic(r.rec ? 'mais' : 'menos') + '</button>' +
    '<button type="button" class="rv-b" data-act="rv-x" aria-label="Fechar o resumo" title="Fechar">' + ic('x') + '</button></div>' +
    (um ? '' : '<div class="rv-tps"><button type="button" class="rv-b rv-seta" data-act="rv-ant" aria-label="Análise anterior">' + ic('esq') + '</button><div class="rv-abas" role="group" aria-label="Análise">' +
      g.map((x, i) => '<button type="button" class="rv-aba" data-act="rv-ir" data-i="' + esc(String(i)) + '" aria-pressed="' + (i === r.i ? 'true' : 'false') + '">' + esc(x.material) + (x.analise ? ' · ' + esc(x.analise) : '') + ' <small>' + esc(String(x.n)) + '</small></button>').join('') +
      '</div><button type="button" class="rv-b rv-seta" data-act="rv-prox" aria-label="Próxima análise">' + ic('dir') + '</button></div><div class="rv-pts" aria-hidden="true">' + g.map((x, i) => '<i' + (i === r.i ? ' class="on"' : '') + '></i>').join('') + '</div>') +
    '<div class="rv-corpo"><div class="rv-tri" style="transform:translateX(' + (-100 * r.i) + '%)">' + g.map(rsPagina).join('') + '</div></div>';
}
function rsPosLe() { try { const o = JSON.parse(localStorage.getItem(RS_POS) || 'null'); return o && isFinite(o.x) && isFinite(o.y) ? o : null; } catch { return null; } }
function rsPrende(el, x, y) { const w = el.offsetWidth || 340, h = el.offsetHeight || 60; return [Math.min(Math.max(6, x), innerWidth - w - 6), Math.max(38, Math.min(y, innerHeight - h - 6))]; } /* inteira na tela */
function rsPoe(el, x, y) { const [a, b] = rsPrende(el, x, y); el.style.left = a + 'px'; el.style.top = b + 'px'; }
function rsDesenha(inicio) {
  if (!S.rs) return; let el = $('#rv');
  if (!el) { el = document.createElement('aside'); el.id = 'rv'; el.className = 'rv rv-entra'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Resumo do envio'); document.body.appendChild(el); rsLiga(el); setTimeout(() => el.classList.remove('rv-entra'), 260); }
  el.classList.toggle('rv-recolhido', !!S.rs.rec); el.innerHTML = rsHTML();
  if (inicio) { const p = rsPosLe(), w = Math.min(360, innerWidth - 16), cel = innerWidth < 700;
    if (p) rsPoe(el, p.x, p.y); else rsPoe(el, cel ? (innerWidth - w) / 2 : innerWidth - w - 24, cel ? innerHeight : 92); } /* no celular, encostada embaixo; no PC, abaixo da barra do Vértice (impressora à vista) */
  const ab = el.querySelector('.rv-aba[aria-pressed="true"]'); if (ab) ab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
function rsIr(i) {
  const r = S.rs; if (!r) return; r.i = (i + r.gs.length) % r.gs.length; const el = $('#rv'); if (!el) return;
  const tr = el.querySelector('.rv-tri'); if (tr) { tr.style.transition = ''; tr.style.transform = 'translateX(' + (-100 * r.i) + '%)'; }
  el.querySelectorAll('.rv-aba').forEach((b, k) => b.setAttribute('aria-pressed', String(k === r.i))); el.querySelectorAll('.rv-pts i').forEach((p, k) => p.classList.toggle('on', k === r.i));
  const ab = el.querySelector('.rv-aba[aria-pressed="true"]'); if (ab) ab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
/* copiar: a área de cópia do aparelho (o Vértice cola na célula); sem permissão, o jeito antigo */
async function rsCopia(v, bt) {
  let ok = false;
  try { if (navigator.clipboard && navigator.clipboard.writeText) { await navigator.clipboard.writeText(v); ok = true; } } catch {}
  if (!ok) { const t = document.createElement('textarea'); t.value = v; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(t); t.select(); try { ok = document.execCommand('copy'); } catch {} t.remove(); }
  const d = bt && bt.closest('.rv-d,.rv-ch'), c = d && d.querySelector('.rv-c');
  if (c) { c.innerHTML = ic(ok ? 'ok' : 'x'); c.classList.add(ok ? 'rv-ok' : 'rv-erro'); clearTimeout(c._t); c._t = setTimeout(() => { c.innerHTML = ic('copia'); c.classList.remove('rv-ok', 'rv-erro'); }, 1200); }
  if (!ok) aviso('Este aparelho não deixou copiar. Selecione o texto e copie.', 'erro');
}
function rsLiga(el) {
  el.addEventListener('click', e => {
    const t = e.target.closest('[data-act]'); if (!t || !S.rs) return; const a = t.getAttribute('data-act');
    if (a === 'rv-cp') rsCopia(t.getAttribute('data-v') || '', t);
    else if (a === 'rv-x') rsFechar();
    else if (a === 'rv-rec') { S.rs.rec = !S.rs.rec; rsDesenha(); const r = el.getBoundingClientRect(); rsPoe(el, r.left, r.top); }
    else if (a === 'rv-ant') rsIr(S.rs.i - 1);
    else if (a === 'rv-prox') rsIr(S.rs.i + 1);
    else if (a === 'rv-ir') rsIr(Number(t.getAttribute('data-i')) || 0);
  });
  /* arrastar pelo cabeçalho (mouse e dedo); não sai da tela; o lugar fica guardado neste aparelho */
  let px = 0, py = 0, ox = 0, oy = 0, vivo = false;
  el.addEventListener('pointerdown', e => { const cab = e.target.closest('[data-rs="cab"]'); if (!cab || e.target.closest('button')) return; vivo = true; try { cab.setPointerCapture(e.pointerId); } catch {} const r = el.getBoundingClientRect(); px = e.clientX; py = e.clientY; ox = r.left; oy = r.top; el.classList.add('rv-arrasta'); });
  el.addEventListener('pointermove', e => { if (vivo) rsPoe(el, ox + e.clientX - px, oy + e.clientY - py); });
  const solta = () => { if (!vivo) return; vivo = false; el.classList.remove('rv-arrasta'); const r = el.getBoundingClientRect(); try { localStorage.setItem(RS_POS, JSON.stringify({ x: Math.round(r.left), y: Math.round(r.top) })); } catch {} };
  el.addEventListener('pointerup', solta); el.addEventListener('pointercancel', solta);
  /* passar o dedo no corpo para o lado troca de análise */
  let x0 = null, y0 = 0, dx = 0, larg = 1, lado = false;
  el.addEventListener('pointerdown', e => { const c = e.target.closest('.rv-corpo'); if (!c || !S.rs || S.rs.gs.length < 2) return; x0 = e.clientX; y0 = e.clientY; dx = 0; lado = false; larg = c.clientWidth || 1; });
  el.addEventListener('pointermove', e => { if (x0 === null) return; dx = e.clientX - x0; if (!lado && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - y0)) lado = true; if (!lado) return; const tr = el.querySelector('.rv-tri'); if (tr) { tr.style.transition = 'none'; tr.style.transform = 'translateX(calc(' + (-100 * S.rs.i) + '% + ' + dx + 'px))'; } });
  const fim = () => { if (x0 === null) return; x0 = null; if (!lado) return; const tr = el.querySelector('.rv-tri'); if (tr) tr.style.transition = ''; if (Math.abs(dx) > larg * .22) rsIr(S.rs.i + (dx < 0 ? 1 : -1)); else rsIr(S.rs.i); };
  el.addEventListener('pointerup', fim); el.addEventListener('pointercancel', fim);
}
window.addEventListener('resize', () => { const el = $('#rv'); if (el) { const r = el.getBoundingClientRect(); rsPoe(el, r.left, r.top); } });
